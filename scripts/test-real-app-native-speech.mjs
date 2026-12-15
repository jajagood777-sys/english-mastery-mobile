import {chromium} from 'playwright-core';
import {accessSync,constants} from 'node:fs';
import assert from 'node:assert/strict';
const bin=['/usr/bin/chromium','/usr/bin/google-chrome','/opt/google/chrome/chrome'].find(p=>{try{accessSync(p,constants.X_OK);return true;}catch{return false;}});
if(!bin)throw Error('No Chromium executable');
const browser=await chromium.launch({headless:true,executablePath:bin,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];
page.on('pageerror',e=>errors.push('PAGE '+e.message));
await page.addInitScript(()=>{
 const calls=[];
 window.__nativeSpeechCalls=calls;
 class TestUtterance{constructor(text){this.text=text;this.lang='';this.voice=null;this.rate=1;this.onend=null;this.onerror=null;}}
 Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:TestUtterance});
 let voicesReady=false;const voices=[{name:'iPhone English',lang:'en-US',localService:true,voiceURI:'iphone-en-us'},{name:'Alex',lang:'en-US',localService:true,voiceURI:'alex-en-us'}];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voicesReady?voices:[],addEventListener:(event,callback)=>{if(event==='voiceschanged')queueMicrotask(()=>{voicesReady=true;callback();});},speak:utter=>{calls.push({text:utter.text,lang:utter.lang,rate:utter.rate,voiceURI:utter.voice?.voiceURI||null});queueMicrotask(()=>utter.onend?.());},cancel:()=>calls.push({action:'cancel'}),pause:()=>calls.push({action:'pause'}),resume:()=>calls.push({action:'resume'}),speaking:false,paused:false}});
 const key='central-english-mastery.v2';localStorage.setItem(key,JSON.stringify({version:4.3,items:[{id:'w:native-regression',kind:'word',target:'clarity',example:'Clarity helps people understand each other.',status:'K',attempts:1},{id:'w:reading-native',kind:'word',readingId:'reading:native-regression',sourceTitle:'A quiet morning',target:'rhythm',context:'A quiet morning can change the rhythm of an entire day.',status:'UNTESTED',learningStage:'new',createdAt:'2026-11-02T01:00:00Z'}],attempts:[{id:'attempt:native-regression',itemId:'w:native-regression',status:'K'}],sessions:[],reports:[],readings:[{id:'reading:native-regression',title:'A quiet morning',text:'A quiet morning can change the rhythm of an entire day.'}],readingMarks:[{readingId:'reading:native-regression',normalizedWord:'rhythm',wordText:'rhythm',paragraphIndex:0,position:27,savedItemId:'w:reading-native',savedStatus:'SAVED',originalSentence:'A quiet morning can change the rhythm of an entire day.',markedAt:'2026-11-02T01:00:00Z'}],readingChecks:[],weaknesses:[],transferAttempts:[],dailyPack:null,dailyJourney:null,packHistory:[],activeSession:null,settings:{duration:40,speechRate:0.9}}));
});
try{
 await page.goto('http://127.0.0.1:4175/',{waitUntil:'domcontentloaded'});
 for(const width of [320,375,390,430]){
  await page.setViewportSize({width,height:844});
  const layout=await page.locator('nav.mobile-nav').evaluate(nav=>{
   const navBox=nav.getBoundingClientRect(),styles=getComputedStyle(nav),children=[...nav.querySelectorAll('button')].map(button=>button.getBoundingClientRect());
   return {display:styles.display,columns:styles.gridTemplateColumns.trim().split(' ').filter(Boolean).length,navRight:navBox.right,paddingRight:parseFloat(styles.paddingRight),children:children.map(box=>({width:box.width,right:box.right,left:box.left}))};
  });
  assert.equal(layout.display,'grid','Mobile bottom navigation should use grid layout at '+width+'px');
  assert.equal(layout.columns,4,'Bottom tabs should occupy exactly four columns at '+width+'px');
  assert.equal(layout.children.length,4,'Expected exactly four navigation buttons');
  assert.ok(layout.children.every(box=>Math.abs(box.width-layout.children[0].width)<1.5),'Tabs not equally wide at '+width+'px');
  assert.ok(Math.abs(layout.children.at(-1).right-(layout.navRight-layout.paddingRight))<2,'Unexpected empty slot on right at '+width+'px');
 }
 await page.setViewportSize({width:390,height:844});
 console.log('FOUR EQUAL MOBILE NAV COLUMNS PASS');
 await page.locator('nav button[data-page="more"]').click();
 await page.getByRole('button',{name:/Open Settings & Data Safety/}).click();
 await page.getByRole('heading',{name:'Study Settings'}).waitFor();
 const selector=page.locator('#gemini-voice-select');assert.equal(await selector.count(),1);const optionCount=await selector.locator('option').count();assert.ok(optionCount>=2);await page.getByRole('button',{name:/Preview Gemini Voice/}).click();await page.waitForFunction(()=>window.__nativeSpeechCalls?.some(row=>row.text),{timeout:3000});const first=await page.evaluate(()=>window.__nativeSpeechCalls.find(row=>row.text));assert.ok(first.text.includes('Hello!'));assert.ok(first.text.includes('practice English'));
 await page.getByRole('button',{name:'Stop Audio'}).click();
 await page.locator('nav button[data-page="reading"]').click();await page.getByRole('heading',{name:/Read English/}).waitFor();await page.getByRole('button',{name:/Read English passage|Read Aloud/}).click();
 await page.waitForFunction(()=>window.__nativeSpeechCalls.filter(row=>row.text).length>=2);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2')||'{}'));assert.equal(saved.items[0].id,'w:native-regression');assert.equal(saved.readings[0].id,'reading:native-regression');
 await page.locator('nav button[data-page="more"]').click();
 await page.getByRole('button',{name:/Saved Reading Words/}).click();
 await page.getByRole('heading',{name:'Saved Reading Words'}).waitFor();
 assert.ok(await page.getByRole('textbox',{name:'Manually copyable reading word handoff text'}).count(),'Reading vocab page missing export: '+(await page.locator('#app').innerText()).slice(-1300)+'; errors='+errors.join(' | '));
 assert.match(await page.getByRole('textbox',{name:'Manually copyable reading word handoff text'}).inputValue(),/rhythm/);
 assert.match(await page.getByRole('textbox',{name:'Manually copyable reading word handoff text'}).inputValue(),/A quiet morning/);
 assert.match(await page.getByRole('textbox',{name:'Manually copyable reading word handoff text'}).inputValue(),/UNTESTED/);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__readingVocabCopied=text;}}}));
 await page.getByRole('button',{name:'Copy All Words'}).click();
 await page.waitForFunction(()=>Boolean(window.__readingVocabCopied));
 const copied=await page.evaluate(()=>window.__readingVocabCopied);
 assert.match(copied,/The rhythm of an entire day|the rhythm of an entire day/);
 assert.match(copied,/Card ID: w:reading-native/);
 const afterShare=await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2')));
 assert.equal(afterShare.items.find(item=>item.id==='w:reading-native').status,'UNTESTED');
 assert.equal(afterShare.items.find(item=>item.id==='w:native-regression').status,'K');
 console.log('READING VOCABULARY COPY HANDOFF PASS');
 await page.locator('nav button[data-page="more"]').click();
 await page.getByRole('heading',{name:'Materials & Settings'}).waitFor();
 await page.getByRole('button',{name:/Copy Latest Study Evidence/}).click();
 await page.waitForFunction(()=>Boolean(window.__readingVocabCopied?.includes('Central Immortal Aperture | English Study Handover')));
 const handoff=await page.evaluate(()=>window.__readingVocabCopied);
 assert.match(handoff,/rhythm/);
 assert.match(handoff,/No battle report generated on this device yet\./);
 assert.match(handoff,/UNTESTED/);
 await page.getByRole('button',{name:/Open Settings & Data Safety/}).click();
 await page.getByRole('heading',{name:'Local Data Safety Check'}).waitFor();
 assert.match(await page.locator('#app').innerText(),/JSON backups contain structured study data only—IndexedDB/);
 assert.match(await page.locator('#app').innerText(),/Last manual JSON backup: No record yet/);
 await page.getByRole('button',{name:'Check Browser Local Storage Status'}).click();
 await page.waitForFunction(()=>{const t=document.querySelector('#app')?.innerText||'';return t.includes('Estimated site usage')||t.includes('StorageManager API is not exposed')||t.includes('Storage check failed');});
 const afterAudit=await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2')));
 assert.equal(afterAudit.items.find(item=>item.id==='w:reading-native').status,'UNTESTED');
 assert.equal(afterAudit.items.find(item=>item.id==='w:native-regression').status,'K');
 console.log('CENTRAL HANDOFF AND NON-DESTRUCTIVE DATA SAFETY PASS');
 assert.deepEqual(errors,[]);console.log('REAL APP NATIVE SPEECH WIRING PASS');console.log('LEARNER DATA PERSISTENCE PASS');
}finally{await browser.close();}
