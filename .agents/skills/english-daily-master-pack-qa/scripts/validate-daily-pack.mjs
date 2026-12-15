#!/usr/bin/env node
// No network access or writes. Calls the website's real JSON pack parser.
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {inflateRawSync} from 'node:zlib';
import {recordsFromLearningPack} from '../../../../core.mjs';

const VALID_COMIC_MODES=new Set(['missing_panel','aperture_gambit','silent_chain','boss_remix']);
const COMIC_IMAGE_FILE_RE=/^[A-Za-z0-9._-]+\.(webp|jpg|jpeg|png)$/i;
const ZIP_IMAGE_ENTRY_RE=/^images\/[A-Za-z0-9._-]+\.(webp|jpg|jpeg|png)$/i;
const COMIC_MAX_IMAGE_BYTES=350*1024;
const CJK_RE=/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3000-\u303F\uFF00-\uFFEF]/;
const SHA256_HEX_RE=/^[0-9a-f]{64}$/i;

export function validateZipImageEntries(zipEntries,comicTheater=[],zipEntrySizes=null){
  const errors=[],warnings=[],imageEntries=[];
  const entrySet=new Set();
  const sizeOf=(name)=>{
    if(!zipEntrySizes)return null;
    if(zipEntrySizes instanceof Map)return zipEntrySizes.has(name)?zipEntrySizes.get(name):null;
    return Object.prototype.hasOwnProperty.call(zipEntrySizes,name)?zipEntrySizes[name]:null;
  };
  for(const raw of zipEntries||[]){
    const name=String(raw||'').replace(/^\/+/,'');
    if(!name||name.endsWith('/'))continue;
    entrySet.add(name);
    if(name.startsWith('images/')){
      if(!ZIP_IMAGE_ENTRY_RE.test(name)){
        errors.push(`Invalid ZIP image entry path: ${name} (must match images/<safe-name>.webp|jpg|jpeg|png).`);
      }else{
        imageEntries.push(name);
        const bytes=sizeOf(name);
        if(typeof bytes==='number'&&(bytes<=0||bytes>COMIC_MAX_IMAGE_BYTES)){
          errors.push(`ZIP image entry ${name} size (${bytes} bytes) exceeds 350 KB limit.`);
        }
      }
    }
  }
  if(Array.isArray(comicTheater)){
    comicTheater.forEach((item,i)=>{
      if(!item||typeof item!=='object')return;
      const imgFile=String(item.image_file||'').trim();
      if(!imgFile||!COMIC_IMAGE_FILE_RE.test(imgFile))return;
      const expected=`images/${imgFile}`;
      if(!entrySet.has(expected)&&!entrySet.has(imgFile)){
        errors.push(`comic_theater[${i}]: image_file "${imgFile}" is missing from ZIP (expected ${expected}).`);
      }
    });
  }
  return {errors,warnings,imageEntries};
}

function readZipPackEntries(zipBuffer){
  let eocdOffset=-1;
  const minOffset=Math.max(0,zipBuffer.length-65557);
  for(let i=zipBuffer.length-22;i>=minOffset;i--){
    if(zipBuffer.readUInt32LE(i)===0x06054b50){eocdOffset=i;break;}
  }
  if(eocdOffset<0)throw Error('Invalid ZIP archive: EOCD header not found.');
  const totalEntries=zipBuffer.readUInt16LE(eocdOffset+10);
  const cdOffset=zipBuffer.readUInt32LE(eocdOffset+16);
  const zipEntries=[];
  const zipEntrySizes=new Map();
  let packJson=null;
  let offset=cdOffset;
  for(let i=0;i<totalEntries;i++){
    if(offset+46>zipBuffer.length||zipBuffer.readUInt32LE(offset)!==0x02014b50)break;
    const method=zipBuffer.readUInt16LE(offset+10);
    const compSize=zipBuffer.readUInt32LE(offset+20);
    const uncompSize=zipBuffer.readUInt32LE(offset+24);
    const nameLen=zipBuffer.readUInt16LE(offset+28);
    const extraLen=zipBuffer.readUInt16LE(offset+30);
    const commentLen=zipBuffer.readUInt16LE(offset+32);
    const localHeaderOffset=zipBuffer.readUInt32LE(offset+42);
    const name=zipBuffer.subarray(offset+46,offset+46+nameLen).toString('utf8');
    zipEntries.push(name);
    zipEntrySizes.set(name,uncompSize);
    if(name==='learning-pack.json'){
      if(uncompSize>1024*1024)throw Error('learning-pack.json inside ZIP exceeds 1 MiB quality-review limit.');
      const lhNameLen=zipBuffer.readUInt16LE(localHeaderOffset+26);
      const lhExtraLen=zipBuffer.readUInt16LE(localHeaderOffset+28);
      const dataStart=localHeaderOffset+30+lhNameLen+lhExtraLen;
      const rawData=zipBuffer.subarray(dataStart,dataStart+compSize);
      const plain=method===0?rawData:method===8?inflateRawSync(rawData):null;
      if(!plain)throw Error(`Unsupported ZIP compression method ${method} for learning-pack.json.`);
      packJson=JSON.parse(plain.toString('utf8'));
    }
    offset+=46+nameLen+extraLen+commentLen;
  }
  if(!packJson)throw Error('ZIP archive does not contain learning-pack.json.');
  return {packJson,zipEntries,zipEntrySizes};
}

export function inspectMasterPack(source,options={}) {
  const errors=[],warnings=[];
  if(!source||typeof source!=='object'||Array.isArray(source))return {valid:false,errors:['Pack must be a JSON object.'],warnings,counts:{}};
  if(source.schema_version!=='2.0')errors.push('schema_version must be "2.0".');
  if(typeof source.pack_id!=='string'||!source.pack_id.trim())errors.push('pack_id must be a stable nonempty string.');
  if(typeof source.title!=='string'||!source.title.trim())errors.push('title is required.');
  if(typeof source.source!=='string'||!source.source.trim())warnings.push('The top-level source is missing or blank; ensure every exercise has a truthful source.');
  if(source.language!=='en')warnings.push('Expected language: "en".');
  if(!Array.isArray(source.items))errors.push('items must be an array.');
  if(!Array.isArray(source.readings))errors.push('readings must be an array.');
  const minutes=Number(source.recommended_minutes);
  if(!Number.isFinite(minutes)||minutes<=0||minutes>180)errors.push('recommended_minutes must be >0 and <=180.');
  const ids=new Set();
  for(const [category,list] of [['items',source.items],['readings',source.readings]]) {
    if(!Array.isArray(list))continue;
    list.forEach((item,i)=>{
      if(!item||typeof item!=='object')return;
      const id=typeof item.id==='string'?item.id.trim():'';
      if(!id){warnings.push(`${category}[${i}] has no stable id.`);return;}
      if(ids.has(id))errors.push(`Duplicate id: ${id}`);
      ids.add(id);
      if(category==='items'&&item.type==='word'&&item.target&&item.example&&!String(item.example).toLocaleLowerCase('en').includes(String(item.target).toLocaleLowerCase('en')))warnings.push(`word ${id}: target does not occur verbatim in example (may be inflected).`);
      if(category==='items'&&item.type==='sentence'){
        const target=item.cloze_target||item.cloze_answer;
        if(target&&!String(item.text||'').toLocaleLowerCase('en').includes(String(target).toLocaleLowerCase('en')))errors.push(`sentence ${id}: cloze target is absent from text.`);
      }
    });
  }

  // Optional v21.6.0 Comic Theater validation (100% backward-compatible when omitted or empty)
  const rawComicTheater=source.comic_theater;
  if(rawComicTheater!==undefined&&rawComicTheater!==null){
    if(!Array.isArray(rawComicTheater)){
      errors.push('comic_theater must be an array when provided.');
    }else if(rawComicTheater.length>0){
      if(rawComicTheater.length>1)errors.push(`comic_theater exceeds anti-snowball cap (max 1 per daily pack, got ${rawComicTheater.length}).`);
      const checkDiskAssets=Boolean(
        options.packDir&&(
          options.requireImageFiles||
          existsSync(join(options.packDir,'images'))||
          existsSync(join(options.packDir,'speech-manifest.json'))
        )
      );
      rawComicTheater.forEach((item,i)=>{
        if(!item||typeof item!=='object'||Array.isArray(item)){
          errors.push(`comic_theater[${i}] must be an object.`);
          return;
        }
        const id=typeof item.id==='string'?item.id.trim():'';
        if(!id)warnings.push(`comic_theater[${i}] has no stable id.`);
        else if(ids.has(id))errors.push(`Duplicate id: ${id}`);
        else ids.add(id);
        const label=id||`comic_theater[${i}]`;

        if(item.panel_count!==3&&item.panel_count!==4)errors.push(`comic_theater ${label}: panel_count must be 3 or 4.`);
        if(!VALID_COMIC_MODES.has(item.mode))errors.push(`comic_theater ${label}: invalid mode "${item.mode}".`);

        const obWords=item.obligatory_words;
        if(!Array.isArray(obWords)||obWords.length<3||obWords.length>4){
          errors.push(`comic_theater ${label}: obligatory_words must contain 3 to 4 items.`);
        }else{
          obWords.forEach((ow,j)=>{
            const w=typeof ow?.word==='string'?ow.word.trim():'';
            const h=typeof ow?.hint_en==='string'?ow.hint_en.trim():'';
            if(!w)errors.push(`comic_theater ${label}: obligatory_words[${j}] missing non-empty word.`);
            if(!h)errors.push(`comic_theater ${label}: obligatory_words[${j}] missing non-empty hint_en.`);
            if(CJK_RE.test(w))errors.push(`comic_theater ${label}: obligatory_words[${j}] word contains CJK.`);
            if(CJK_RE.test(h))errors.push(`comic_theater ${label}: obligatory_words[${j}] hint_en contains CJK spoiler.`);
          });
        }

        const mission=typeof item.mission_en==='string'?item.mission_en.trim():'';
        if(!mission)errors.push(`comic_theater ${label}: mission_en is required.`);
        else if(CJK_RE.test(mission))errors.push(`comic_theater ${label}: mission_en contains CJK spoiler.`);
        if(item.scene_cue_en!==undefined&&item.scene_cue_en!==null&&CJK_RE.test(String(item.scene_cue_en))){
          errors.push(`comic_theater ${label}: scene_cue_en contains CJK spoiler.`);
        }
        if(item.model_narration_en!==undefined&&item.model_narration_en!==null&&CJK_RE.test(String(item.model_narration_en))){
          errors.push(`comic_theater ${label}: model_narration_en contains CJK spoiler.`);
        }

        const imgFile=typeof item.image_file==='string'?item.image_file.trim():'';
        if(!COMIC_IMAGE_FILE_RE.test(imgFile)){
          errors.push(`comic_theater ${label}: image_file "${imgFile}" must be a safe .webp/.jpg/.jpeg/.png filename.`);
        }else if(checkDiskAssets){
          const p1=join(options.packDir,'images',imgFile);
          const p2=join(options.packDir,imgFile);
          const resolved=existsSync(p1)?p1:existsSync(p2)?p2:null;
          if(!resolved){
            errors.push(`comic_theater ${label}: image_file "${imgFile}" not found in pack directory.`);
          }else{
            const bytes=readFileSync(resolved);
            if(bytes.length===0||bytes.length>COMIC_MAX_IMAGE_BYTES){
              errors.push(`comic_theater ${label}: image "${imgFile}" size (${bytes.length} bytes) exceeds 350 KB limit.`);
            }
            if(item.image_sha256&&SHA256_HEX_RE.test(String(item.image_sha256).trim())){
              const actual=createHash('sha256').update(bytes).digest('hex');
              if(actual!==String(item.image_sha256).trim().toLowerCase()){
                errors.push(`comic_theater ${label}: image_sha256 mismatch for "${imgFile}".`);
              }
            }
          }
        }
        if(item.image_sha256!==undefined&&item.image_sha256!==null&&String(item.image_sha256).trim()!==''&&!SHA256_HEX_RE.test(String(item.image_sha256).trim())){
          errors.push(`comic_theater ${label}: image_sha256 must be a 64-character hex digest.`);
        }
      });
    }
  }

  if(options.zipEntries){
    const zipCheck=validateZipImageEntries(options.zipEntries,Array.isArray(rawComicTheater)?rawComicTheater:[],options.zipEntrySizes||null);
    errors.push(...zipCheck.errors);
    warnings.push(...zipCheck.warnings);
  }

  let parsed=null;
  try{parsed=recordsFromLearningPack(source);}catch(e){errors.push(`Website parser rejected file: ${e.message}`);}
  if(parsed&&parsed.errors.length)errors.push(...parsed.errors.map(x=>`Website parser: ${x}`));
  const items=parsed?.items||[];
  const counts={words:items.filter(x=>x.kind==='word').length,sentences:items.filter(x=>x.kind==='sentence'&&x.module!=='listening').length,readings:parsed?.readings?.length||0,listening:items.filter(x=>x.module==='listening').length,transfer:parsed?.transferTasks?.length||0,reading_questions:(parsed?.readings||[]).reduce((sum,reading)=>sum+(reading.questions?.length||0),0)};
  for(const [type,count] of Object.entries(counts))if(!count)warnings.push(`No ${type} module content; app must mark this stage missing, not completed.`);
  if(Array.isArray(rawComicTheater)&&rawComicTheater.length>0)counts.comic_theater=rawComicTheater.length;
  return {valid:errors.length===0,pack_id:source.pack_id||null,minutes:Number.isFinite(minutes)?minutes:null,counts,errors,warnings};
}

if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
  const path=process.argv[2];
  if(!path){console.error('Usage: node .agents/skills/english-daily-master-pack-qa/scripts/validate-daily-pack.mjs <pack.json|pack.zip>');process.exit(2);}
  try{
    let summary;
    if(/\.zip$/i.test(path)){
      const {packJson,zipEntries,zipEntrySizes}=readZipPackEntries(readFileSync(path));
      summary=inspectMasterPack(packJson,{zipEntries,zipEntrySizes});
    }else{
      if(statSync(path).size>1024*1024)throw Error('File exceeds 1 MiB quality-review limit.');
      const data=JSON.parse(readFileSync(path,'utf8'));
      summary=inspectMasterPack(data,{packDir:dirname(resolve(path))});
    }
    console.log(JSON.stringify(summary,null,2));
    if(!summary.valid)process.exitCode=1;
  }catch(error){console.error('Validation failed: '+error.message);process.exitCode=1;}
}
