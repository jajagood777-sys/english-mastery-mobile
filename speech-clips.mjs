import { createAudioLeveler } from './audio-leveler.mjs';
// V5.5 public/local pre-generated speech clips. Audio is isolated from learner records.
const DB_NAME='english-cultivation-audio-v1', STORE='clips';
const PUBLIC_MANIFEST='./speech-assets/speech-manifest.json';
let remoteManifestPromise=null;
export function normalizeSpeechText(value){return String(value??'').normalize('NFKC').replace(/\s+/g,' ').trim();}
export function stripSpeechMarkdown(value){return normalizeSpeechText(String(value??'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1'));}
export function splitSpeechSegments(text,max=260){const clean=String(text??'').normalize('NFKC').replace(/\r/g,'').trim();if(!clean)return [];const out=[];for(const paragraph of clean.split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean)){const sentences=paragraph.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g)||[paragraph];let segment='';for(const sentence of sentences){const part=sentence.trim();if(!part)continue;if(segment&&segment.length+part.length+1>max){out.push(segment);segment='';}if(part.length<=max)segment=segment?`${segment} ${part}`:part;else for(const word of part.split(/\s+/)){if(segment&&segment.length+word.length+1>max){out.push(segment);segment='';}segment=segment?`${segment} ${word}`:word;}}if(segment)out.push(segment);}return out;}
function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
export async function speechTextHash(text){const bytes=new TextEncoder().encode(normalizeSpeechText(text));const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');}
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'key'});};req.onsuccess=()=>{const d=req.result;if(d)d.onversionchange=()=>{try{d.close();}catch{}};resolve(d);};req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Speech clip DB blocked by another tab.'));});}
async function putClip(row){let nextRow=row;if(row?.blob&&!row?.bytes&&typeof row.blob.arrayBuffer==='function'){try{const buf=await row.blob.arrayBuffer();if(buf&&buf.byteLength>=64){nextRow={...row,bytes:buf,mimeType:row.mimeType||row.blob.type||'audio/mpeg',blob:null};}}catch{}}const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readwrite');tx.objectStore(STORE).put(nextRow);tx.oncomplete=()=>{database.close();resolve();};tx.onerror=()=>{database.close();reject(tx.error);};tx.onabort=()=>{database.close();reject(tx.error);};});}
export async function hasLocalSpeechClip(text,voice='af_heart'){if(!text||typeof indexedDB==='undefined')return false;try{const key=voice+':'+await speechTextHash(text);const database=await db();const count=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).count(key);req.onsuccess=()=>resolve(req.result||0);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();tx.onabort=()=>{database.close();resolve(0);};});return count>0;}catch{return false;}}
export async function deleteSpeechClip(text,voice='af_heart'){if(!text||typeof indexedDB==='undefined')return false;try{const key=voice+':'+await speechTextHash(text);const database=await db();return await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(key);tx.oncomplete=()=>{database.close();resolve(true);};tx.onerror=()=>{database.close();resolve(false);};tx.onabort=()=>{database.close();resolve(false);};});}catch{return false;}}
export async function speechCoverage(tasks,{voice='af_heart'}={}){const list=Array.isArray(tasks)?tasks.filter(x=>x?.text):[];let remote=new Set(),local=new Set();try{const manifest=await findRemoteManifest();remote=new Set((manifest?.clips||[]).filter(x=>x.voice===voice).map(x=>x.sha256));}catch{}try{const database=await db();local=new Set(await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).getAllKeys();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();tx.onabort=()=>{database.close();resolve([]);};}));}catch{}const byCategory={};let available=0;for(const row of list){const hash=await speechTextHash(row.text),ok=remote.has(hash)||local.has(`${voice}:${hash}`);if(ok)available++;const category=row.category||'other';byCategory[category]??={total:0,available:0};byCategory[category].total++;if(ok)byCategory[category].available++;}return {total:list.length,available,missing:list.length-available,byCategory};}
async function findRemoteManifest(){if(!remoteManifestPromise)remoteManifestPromise=fetch(PUBLIC_MANIFEST,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(`Public audio manifest request failed (HTTP ${r.status}).`);return r.json();}).catch(()=>null);return remoteManifestPromise;}
function rowToAudioBlob(row){if(row?.bytes&&row.bytes.byteLength>=64)return new Blob([row.bytes],{type:row.mimeType||'audio/mpeg'});if(row?.blob?.size>=64)return row.blob;return null;}
async function getLocalClipByKey(key){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});}
async function findLocalClipByStrippedMarkdown(text,voice){const clean=stripSpeechMarkdown(text);if(!clean)return null;const database=await db();const rows=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).getAll();req.onsuccess=()=>resolve(Array.isArray(req.result)?req.result:[]);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});for(const row of rows){if(voice&&row?.voice&&row.voice!==voice)continue;if(stripSpeechMarkdown(row?.text||'')===clean)return row;}return null;}
export async function getSpeechClip(text,voice){const key=voice+':'+await speechTextHash(text);const local=await getLocalClipByKey(key);const exactBlob=rowToAudioBlob(local);if(exactBlob)return exactBlob;
  const stripped=stripSpeechMarkdown(text);
  if(stripped&&stripped!==normalizeSpeechText(text)){const cleanKey=voice+':'+await speechTextHash(stripped);const cleanLocal=await getLocalClipByKey(cleanKey);const cleanBlob=rowToAudioBlob(cleanLocal);if(cleanBlob)return cleanBlob;}
  const fuzzyLocal=await findLocalClipByStrippedMarkdown(text,voice);const fuzzyBlob=rowToAudioBlob(fuzzyLocal);if(fuzzyBlob)return fuzzyBlob;
  const remote=await findRemoteClip(text,voice);if(!remote)return null;const response=await fetch(new URL(remote.file,new URL(PUBLIC_MANIFEST,location.href)),{cache:'no-cache'});if(!response.ok)throw Error(`Public audio request failed (HTTP ${response.status}).`);const blob=await response.blob();if(!blob.size||blob.size>25*1024*1024)throw Error('Invalid public audio size.');if(remote.bytes&&blob.size!==Number(remote.bytes))throw Error('Public audio size verification failed.');if(remote.fileSha256){const digest=await speechBlobHash(blob);if(digest!==remote.fileSha256)throw Error('Public audio checksum verification failed.');}await putClip({key,blob,text:normalizeSpeechText(text),voice,created:Date.now(),source:'public-pages',manifest:PUBLIC_MANIFEST});return blob;}
async function speechBlobHash(blob){const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');}
async function findRemoteClip(text,voice){const manifest=await findRemoteManifest();if(!manifest||manifest.version!==1||!Array.isArray(manifest.clips))return null;const hash=await speechTextHash(text);return manifest.clips.find(item=>item.voice===voice&&item.sha256===hash&&typeof item.file==='string'&&/^[A-Za-z0-9._-]+\.mp3$/i.test(item.file))||null;}
function inferZipEntryMime(name){
 if(/\.json$/i.test(name))return 'application/json';
 if(/\.webp$/i.test(name))return 'image/webp';
 if(/\.jpe?g$/i.test(name))return 'image/jpeg';
 if(/\.png$/i.test(name))return 'image/png';
 return 'audio/mpeg';
}
function inferImageMime(filename,fallback='image/webp'){
 if(/\.webp$/i.test(filename))return 'image/webp';
 if(/\.jpe?g$/i.test(filename))return 'image/jpeg';
 if(/\.png$/i.test(filename))return 'image/png';
 return fallback;
}
export async function unpackSpeechZip(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let eocd=-1,totalUncompressed=0;const names=new Set();
 for(let i=bytes.length-22;i>=0&&i>bytes.length-22-65535;i--)if(view.getUint32(i,true)===0x06054b50){eocd=i;break;}
 if(eocd<0)throw Error('ZIP archive is missing a valid directory.');const count=view.getUint16(eocd+10,true),central=view.getUint32(eocd+16,true),out=[];if(count>5000)throw Error('ZIP file count exceeds the safety limit.');let at=central;
 for(let i=0;i<count;i++){if(view.getUint32(at,true)!==0x02014b50)throw Error('Corrupted ZIP directory.');const method=view.getUint16(at+10,true),expectedCrc=view.getUint32(at+16,true),compressed=view.getUint32(at+20,true),uncompressed=view.getUint32(at+24,true),nameLen=view.getUint16(at+28,true),extraLen=view.getUint16(at+30,true),commentLen=view.getUint16(at+32,true),local=view.getUint32(at+42,true);const name=new TextDecoder().decode(bytes.slice(at+46,at+46+nameLen));at+=46+nameLen+extraLen+commentLen;if(!name||name.endsWith('/')||name.startsWith('__MACOSX/')||name.split('/').pop().startsWith('._'))continue;if(name.includes('..')||name.includes('\\')||name.startsWith('/')||/^[A-Za-z]:/.test(name))throw Error('ZIP archive contains an unsafe path.');const base=name.split('/').pop();if(names.has(base))throw Error('ZIP archive contains duplicate filenames.');names.add(base);if(view.getUint32(local,true)!==0x04034b50)throw Error('Corrupted ZIP entry.');const localName=view.getUint16(local+26,true),localExtra=view.getUint16(local+28,true),start=local+30+localName+localExtra;if(start+compressed>bytes.length)throw Error('Truncated ZIP entry.');if(uncompressed>25*1024*1024||totalUncompressed+uncompressed>100*1024*1024)throw Error('Extracted ZIP size exceeds the safety limit.');const packed=bytes.slice(start,start+compressed);let data;if(method===0)data=packed;else if(method===8){if(typeof DecompressionStream==='undefined')throw Error('This browser does not support ZIP extraction. Please select the JSON and audio files directly.');const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));data=new Uint8Array(await new Response(stream).arrayBuffer());}else continue;if(uncompressed&&data.byteLength!==uncompressed)throw Error('ZIP entry size verification failed.');if(crc32(data)!==expectedCrc)throw Error(`ZIP integrity check failed: ${base}`);totalUncompressed+=data.byteLength;const type=inferZipEntryMime(name);out.push(new File([data],base,{type}));}
 return out;
}
async function expandFiles(input){const list=Array.from(input||[]);if(list.length===1&&/\.zip$/i.test(list[0].name))return unpackSpeechZip(list[0]);return list;}
export function normalizeSpeechManifestPayload(parsed){
  if(Array.isArray(parsed))return {version:1,clips:parsed};
  if(parsed&&typeof parsed==='object'&&Array.isArray(parsed.clips)&&(parsed.version===1||parsed.version==='1'||parsed.version===undefined))return {...parsed,version:1,clips:parsed.clips};
  return null;
}
export async function importSpeechClips(files,{onProgress=()=>{}}={}){
  const list=await expandFiles(files),manifest=list.find(f=>f.name==='speech-manifest.json'||f.name==='manifest.json');
  if(!manifest)throw Error('Please select an audio bundle containing speech-manifest.json.');
  const normalizedManifest=normalizeSpeechManifestPayload(JSON.parse(await manifest.text()));
  if(!normalizedManifest)throw Error('Unsupported audio manifest format.');
  const byName=new Map(list.map(f=>[f.name,f])),total=normalizedManifest.clips.length,manifestNames=new Set(),byCategory={};
  let imported=0,skipped=0,missing=0,totalDurationSec=0,totalBytes=0;
  const staged=[];
  for(const item of normalizedManifest.clips){
    const category=String(item.category||'other');
    const coverage=byCategory[category]??={total:0,imported:0,missing:0};
    coverage.total++;
    const voice=item.voice||'af_heart';
    if(typeof voice!=='string'||!/^[A-Za-z0-9._+-]{2,64}$/.test(voice)||typeof item.text!=='string'||!item.text.trim())throw Error('Audio manifest contains invalid text or voice.');
    const rawFile=String(item.file||'').trim();
    if(rawFile.includes('..')||rawFile.includes('\\'))throw Error(`Audio manifest contains an unsafe filename: ${rawFile}`);
    const filename=rawFile.split('/').pop()||'';
    if(!/^[A-Za-z0-9._-]+\.(mp3|wav|m4a|aac)$/i.test(filename))throw Error(`Audio manifest contains an unsafe filename: ${filename}`);
    if(manifestNames.has(filename))throw Error(`Audio manifest contains a duplicate filename: ${filename}`);
    manifestNames.add(filename);
    const file=byName.get(filename);
    if(!file){missing++;coverage.missing++;continue;}
    if(file.size>25*1024*1024)throw Error(`Audio file is too large: ${filename}`);
    if(file.size<64)throw Error(`Audio file is too small or corrupted: ${filename}`);
    const hash=await speechTextHash(item.text);
    if(item.sha256!==hash)throw Error(`Audio text hash mismatch: ${filename}`);
    if(item.bytes&&Number(item.bytes)!==file.size)throw Error(`Audio size mismatch: ${filename}`);
    const actualFileSha=await speechBlobHash(file);
    if(item.fileSha256&&actualFileSha!==item.fileSha256)throw Error(`Audio content checksum mismatch: ${filename}`);
    const key=voice+':'+hash;
    let alreadySame=false;
    try{const prev=await getSpeechClipRecord(item.text,voice);if(prev&&prev.fileSha256&&prev.fileSha256===actualFileSha)alreadySame=true;}catch{}
    if(alreadySame){
      skipped++;coverage.skipped=(coverage.skipped||0)+1;totalDurationSec+=Number(item.durationSeconds||0);totalBytes+=file.size;
      continue;
    }
    staged.push({
      category,coverage,item,file,actualFileSha,
      record:{
        key,blob:file,text:normalizeSpeechText(item.text),voice,created:Date.now(),
        source:item.source||'daily_pack',packId:item.packId||normalizedManifest.pack_id||'',manifest:manifest.name,
        durationSeconds:Number(item.durationSeconds||0),
        segments:Array.isArray(item.segments)?item.segments:[],
        episodeId:item.episodeId||null,segmentIds:Array.isArray(item.segmentIds)?item.segmentIds:[],
        engine:item.engine||normalizedManifest.engine||'',title:item.title||'',fileSha256:actualFileSha
      }
    });
  }
  for(const entry of staged){
    await putClip(entry.record);
    imported++;entry.coverage.imported++;totalDurationSec+=Number(entry.item.durationSeconds||0);totalBytes+=entry.file.size;
    onProgress({imported,skipped,total});
  }
  return {imported,skipped,missing,total,totalDurationSec,totalBytes,byCategory};
}
export function createClipPlayer(options={}){
 const {onStatus=()=>{},onStateChange=()=>{},getPlaybackRate=null}=options||{};
 let audio=null,url=null,token=0,paused=false,active=false,waitingResolve=null;
 const leveler=createAudioLeveler();
 function applyPlaybackRate(el=audio){if(!el)return;try{if('preservesPitch' in el)el.preservesPitch=true;else if('webkitPreservesPitch' in el)el.webkitPreservesPitch=true;}catch{}if(typeof getPlaybackRate!=='function')return;try{el.playbackRate=Math.max(0.5,Math.min(1.5,Number(getPlaybackRate())||1));}catch{}}
 function emitState(){try{onStateChange({playing:isPlaying(),paused:isPaused()});}catch{}}
 function isPlaying(){return Boolean(active&&audio&&!audio.paused&&!audio.ended&&!paused);}
 function isPaused(){return Boolean(active&&audio&&audio.paused&&!audio.ended&&paused);}
 function clearAudio(){active=false;if(audio){audio.pause();audio.removeAttribute('src');audio.load();}if(url){URL.revokeObjectURL(url);url=null;}const tray=document.getElementById('imported-speech-tray');if(tray)tray.hidden=true;emitState();}
 function stop(){token++;paused=false;waitingResolve?.('cancelled');waitingResolve=null;clearAudio();}
 function mount(blob){try{if(typeof navigator!=='undefined'&&navigator.audioSession&&'type' in navigator.audioSession)navigator.audioSession.type='playback';}catch{}clearAudio();if(!audio){audio=document.createElement('audio');audio.controls=true;audio.className='neural-audio-player';audio.setAttribute('aria-label','Natural American English voice audio');audio.addEventListener('loadedmetadata',()=>{applyPlaybackRate(audio);});audio.addEventListener('play',()=>{applyPlaybackRate(audio);paused=false;emitState();});audio.addEventListener('pause',()=>{emitState();});audio.addEventListener('ended',()=>{active=false;emitState();});let tray=document.getElementById('imported-speech-tray');if(!tray){tray=document.createElement('section');tray.id='imported-speech-tray';tray.className='neural-audio-tray';document.body.append(tray);}tray.replaceChildren(audio);}url=URL.createObjectURL(blob);audio.src=url;audio.load();applyPlaybackRate(audio);active=true;const tray=document.getElementById('imported-speech-tray');if(tray)tray.hidden=false;return audio;}
 async function playBlob(blob,wait=false,cacheKey=''){const player=mount(blob);applyPlaybackRate(player);if(paused){emitState();return 'paused';}try{await leveler.levelForBlob(player,blob,cacheKey);}catch{}if(!wait){try{await player.play();emitState();}catch{active=false;emitState();onStatus('Audio ready — tap ▶ on the player to play.');return 'ready';}return 'playing';}const ended=new Promise(resolve=>{let done=false;const finish=status=>{if(done)return;done=true;waitingResolve=null;player.removeEventListener('error',onError);if(status!=='paused')active=false;emitState();resolve(status);};const onError=()=>finish('error');waitingResolve=finish;player.addEventListener('ended',()=>finish('playing'),{once:true});player.addEventListener('error',onError,{once:true});});try{await player.play();emitState();}catch{waitingResolve=null;active=false;emitState();onStatus('Audio ready — tap ▶ on the player to play.');return 'ready';}return ended;}
 return {stop,isPlaying,isPaused,pause(){paused=true;audio?.pause();emitState();},resume(){paused=false;if(audio){applyPlaybackRate(audio);void audio.play().then(()=>emitState()).catch(()=>onStatus('Tap the audio player to resume manually.'));}},async speak(text,voice){leveler.unlock?.();const id=++token;const blob=await getSpeechClip(text,voice);if(id!==token)return 'cancelled';if(!blob)return 'missing';return playBlob(blob,false,`${voice||'af_heart'}:${normalizeSpeechText(text)}`);},async speakSegments(segments,voice){leveler.unlock?.();const list=Array.from(segments||[]).filter(Boolean),id=++token;if(!list.length)return false;for(let index=0;index<list.length;index++){if(id!==token)return 'cancelled';const blob=await getSpeechClip(list[index],voice);if(id!==token)return 'cancelled';if(!blob)return 'missing';onStatus(`Playing natural voice segment ${index+1} / ${list.length}`);const result=await playBlob(blob,true,`${voice||'af_heart'}:${normalizeSpeechText(list[index])}`);if(result==='cancelled'||id!==token)return 'cancelled';if(result==='paused')return 'paused';if(result!=='playing')return result;}return 'playing';}};
}


export async function getSpeechClipRecord(text,voice='af_heart'){
  if(!text||typeof indexedDB==='undefined')return null;
  try{
    const key=voice+':'+await speechTextHash(text);
    const database=await db();
    const local=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});
    if(!local)return null;
    const blob=(local.bytes&&local.bytes.byteLength>=64)?new Blob([local.bytes],{type:local.mimeType||'audio/mpeg'}):(local.blob?.size>=64?local.blob:null);
    if(!blob)return null;
    return {
      blob,
      bytesLen:local.bytes?.byteLength||local.blob?.size||0,
      durationSeconds:Number(local.durationSeconds||0),
      segments:Array.isArray(local.segments)?local.segments:[],
      episodeId:local.episodeId||null,
      segmentIds:Array.isArray(local.segmentIds)?local.segmentIds:[],
      engine:local.engine||'onnxruntime-q8-cmudict-ipa',
      voice:local.voice||voice,
      source:local.source||'import',
      title:local.title||'',
      fileSha256:local.fileSha256||''
    };
  }catch{return null;}
}
export async function putRawAudioBlob(audioSha256,bytesOrBlob,mimeType='audio/mpeg',meta={}){
  if(!audioSha256||typeof indexedDB==='undefined')return false;
  let buf=null;
  if(bytesOrBlob instanceof ArrayBuffer)buf=bytesOrBlob;
  else if(ArrayBuffer.isView(bytesOrBlob))buf=bytesOrBlob.buffer.slice(bytesOrBlob.byteOffset,bytesOrBlob.byteOffset+bytesOrBlob.byteLength);
  else if(bytesOrBlob&&typeof bytesOrBlob.arrayBuffer==='function')buf=await bytesOrBlob.arrayBuffer();
  if(!buf||buf.byteLength<64)throw Error('Audio file is too small or corrupted.');
  const segments=Array.isArray(meta?.segments)?meta.segments:[];
  await putClip({key:'raw:'+audioSha256,bytes:buf,mimeType:mimeType||'audio/mpeg',blob:null,voice:'original',source:meta?.channel||'my_audio',segments,subtitleName:meta?.subtitleName||'',created:Date.now()});
  return true;
}
export async function getRawAudioRecord(audioSha256){
  if(!audioSha256||typeof indexedDB==='undefined')return null;
  try{
    const database=await db();
    const local=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get('raw:'+audioSha256);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});
    const blob=local?.bytes&&local.bytes.byteLength>=64?new Blob([local.bytes],{type:local.mimeType||'audio/mpeg'}):(local?.blob?.size>=64?local.blob:null);
    if(!blob)return null;
    return {blob,segments:Array.isArray(local.segments)?local.segments:[],mimeType:local.mimeType||'audio/mpeg',subtitleName:local.subtitleName||''};
  }catch{return null;}
}
export async function updateRawAudioSegments(audioSha256,segments=[],subtitleName=''){
  if(!audioSha256||typeof indexedDB==='undefined')return false;
  try{
    const database=await db();
    const local=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get('raw:'+audioSha256);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});
    if(!local)return false;
    await putClip({...local,segments:Array.isArray(segments)?segments:[],subtitleName:String(subtitleName||local.subtitleName||''),updatedAt:Date.now()});
    return true;
  }catch{return false;}
}
export async function getRawAudioBlob(audioSha256){
  if(!audioSha256||typeof indexedDB==='undefined')return null;
  try{
    const database=await db();
    const local=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get('raw:'+audioSha256);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});
    if(local?.bytes&&local.bytes.byteLength>=64)return new Blob([local.bytes],{type:local.mimeType||'audio/mpeg'});
    if(local?.blob?.size>=64)return local.blob;
    return null;
  }catch{return null;}
}
export async function deleteRawAudioBlob(audioSha256){
  if(!audioSha256||typeof indexedDB==='undefined')return false;
  try{
    const database=await db();
    return await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readwrite');tx.objectStore(STORE).delete('raw:'+audioSha256);tx.oncomplete=()=>{database.close();resolve(true);};tx.onerror=()=>{database.close();resolve(false);};});
  }catch{return false;}
}
export async function hasRawAudioBlob(audioSha256){
  if(!audioSha256||typeof indexedDB==='undefined')return false;
  try{
    const database=await db();
    const count=await new Promise((resolve,reject)=>{const tx=database.transaction(STORE,'readonly'),req=tx.objectStore(STORE).count('raw:'+audioSha256);req.onsuccess=()=>resolve(req.result||0);req.onerror=()=>reject(req.error);tx.oncomplete=()=>database.close();tx.onerror=()=>database.close();});
    return count>0;
  }catch{return false;}
}

export async function putPackImageBlob(packId, filename, blob) {
  const safePackId = String(packId || '').trim();
  const safeFile = String(filename || '').trim().split('/').pop() || '';
  if (!safePackId || !safeFile || !blob || typeof indexedDB === 'undefined') return false;
  let buf = null;
  if (blob instanceof ArrayBuffer) buf = blob;
  else if (ArrayBuffer.isView(blob)) buf = blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength);
  else if (typeof blob.arrayBuffer === 'function') buf = await blob.arrayBuffer();
  if (!buf || buf.byteLength < 16) return false;
  const mimeType = (typeof blob.type === 'string' && blob.type.startsWith('image/'))
    ? blob.type
    : inferImageMime(safeFile);
  await putClip({
    key: `img:${safePackId}:${safeFile}`,
    bytes: buf,
    mimeType,
    blob: null,
    voice: 'image',
    source: 'pack_image',
    packId: safePackId,
    filename: safeFile,
    created: Date.now()
  });
  return true;
}

export async function getPackImageBlob(packId, filename) {
  const safePackId = String(packId || '').trim();
  const safeFile = String(filename || '').trim().split('/').pop() || '';
  if (!safePackId || !safeFile || typeof indexedDB === 'undefined') return null;
  try {
    const local = await getLocalClipByKey(`img:${safePackId}:${safeFile}`);
    if (local?.bytes && local.bytes.byteLength > 0) {
      return new Blob([local.bytes], { type: local.mimeType || inferImageMime(safeFile) });
    }
    if (local?.blob?.size > 0) return local.blob;
    return null;
  } catch {
    return null;
  }
}

export async function importPackImages(files, packId, comicItems = []) {
  const safePackId = String(packId || '').trim();
  const items = Array.isArray(comicItems) ? comicItems : [];
  if (!safePackId || !items.length) return { imported: 0, missing: 0 };
  const list = await expandFiles(files);
  const byName = new Map();
  for (const f of list) {
    const base = String(f?.name || '').trim().split('/').pop() || '';
    if (base && !byName.has(base)) byName.set(base, f);
  }
  const seen = new Set();
  let imported = 0, missing = 0;
  for (const item of items) {
    const rawName = String(item?.imageFile || item?.image_file || '').trim();
    const filename = rawName.split('/').pop() || '';
    if (!filename || seen.has(filename)) continue;
    seen.add(filename);
    const file = byName.get(filename);
    if (!file) {
      missing++;
      continue;
    }
    const ok = await putPackImageBlob(safePackId, filename, file);
    if (ok) imported++;
    else missing++;
  }
  return { imported, missing };
}

export function isPrunablePackClipRow(row, activePackId = '') {
  if (!row || typeof row !== 'object') return false;
  const key = String(row.key || row.id || '');
  if (!key || key.startsWith('raw:')) return false;
  if (key.startsWith('img:')) {
    const rest = key.slice(4);
    const lastColon = rest.lastIndexOf(':');
    const keyPack = String(row.packId || '').trim() || (lastColon > 0 ? rest.slice(0, lastColon) : '');
    if (!keyPack) return false;
    if (activePackId && keyPack === activePackId) return false;
    return true;
  }
  const src = String(row.source || '');
  if (src === 'my_audio' || src === 'speaking_qa' || src === 'custom_offline') return false;
  const rowPack = String(row.packId || '').trim();
  if (!rowPack) return false;
  if (activePackId && rowPack === activePackId) return false;
  return true;
}

export async function pruneOldPackSpeechClips(activePackId = '') {
  if (typeof indexedDB === 'undefined') return { deleted: 0, preserved: 0 };
  const database = await db();
  try {
    const rows = await new Promise((resolve, reject) => {
      const tx = database.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
    const toDelete = rows.filter(r => isPrunablePackClipRow(r, activePackId)).map(r => r.key || r.sha256 || r.id).filter(Boolean);
    if (toDelete.length) {
      await new Promise((resolve, reject) => {
        const tx = database.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        for (const k of toDelete) store.delete(k);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }
    return { deleted: toDelete.length, preserved: rows.length - toDelete.length };
  } finally {
    database.close();
  }
}
