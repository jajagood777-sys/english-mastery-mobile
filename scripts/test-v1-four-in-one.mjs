import {chromium} from 'playwright-core';
import {accessSync,constants} from 'node:fs';
import assert from 'node:assert/strict';
const bin=['/usr/bin/chromium','/usr/bin/google-chrome','/opt/google/chrome/chrome'].find(path=>{try{accessSync(path,constants.X_OK);return true;}catch{return false;}});if(!bin)throw Error('No Chromium executable');
const browser=await chromium.launch({headless:true,executablePath:bin,args:['--no-sandbox','--disable-dev-shm-usage']});const page=await browser.newPage({viewport:{width:390,height:844}});
await page.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],addEventListener:()=>{},speak:()=>{},cancel:()=>{},pause:()=>{},resume:()=>{},speaking:false,paused:false}});class U{constructor(text){this.text=text;}}Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:U});const reading={id:'reading:pack-v1:story',title:'The Quiet Room',text:'This synthetic story passage is long enough for a normal reading lesson. She struggled to maintain her composure during the meeting.',source:'Synthetic',packId:'pack-v1',storyId:'quiet-room',storyTitle:'The Quiet Room',sectionId:'03',sectionOrder:3,sectionTitle:'A Difficult Meeting'};const state={version:4.3,items:[],attempts:[],sessions:[],reports:[],readings:[reading],readingMarks:[{id:'mark:composure',readingId:reading.id,wordText:'composure',normalizedWord:'composure',originalSentence:'She struggled to maintain her composure during the meeting.',position:44,paragraphIndex:0,markedAt:new Date().toISOString(),savedStatus:'UNSAVED',packId:'pack-v1'}],readingChecks:[],weaknesses:[],transferAttempts:[],dailyPack:{packId:'pack-v1',title:'Synthetic V1 pack',itemIds:[],readingIds:[reading.id],transferTasks:[{id:'exit-1',taskType:'exit_ticket',prompt:'After a stressful day, how would you use composure in a new situation?',referenceAnswer:'I would maintain my composure and think carefully.',hints:['Answer independently before viewing the reference.']}],recommendedMinutes:5},dailyJourney:null,packHistory:[],activeSession:null,settings:{duration:5,speechRate:.9,theme:'system',onboardingSeen:true,retryAfterError:true,newLimit:10,reviewLimit:20}};localStorage.setItem('central-english-mastery.v2',JSON.stringify(state));});
try{
 await page.goto('http://127.0.0.1:4175/',{waitUntil:'domcontentloaded'});page.on('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:"Start / Resume Today's Session",exact:true}).click();await page.getByRole('heading',{name:/Read English/}).waitFor({timeout:10000});
 await page.getByRole('button',{name:'Finish Reading & Next Stage'}).click();await page.getByRole('textbox',{name:'Your recall'}).fill('composure');await page.getByRole('button',{name:'Submit Recall'}).click();await page.getByRole('button',{name:/K · Know/}).click();
 await page.getByRole('heading',{name:'Exit Ticket · End-of-Session Check'}).waitFor({timeout:10000});await page.getByRole('textbox',{name:'Text support response'}).fill('I would maintain my composure and think carefully.');await page.getByRole('button',{name:'Submit Attempt'}).click();await page.getByRole('button',{name:/K/}).last().click();await page.getByRole('heading',{name:'Session Complete'}).waitFor({timeout:10000});
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2'))),report=stored.reports.at(-1);assert.equal(report.reading_analysis.immediate_recall.length,1);assert.equal(report.reading_analysis.immediate_recall[0].word,'composure');assert.equal(report.transfer_attempts[0].taskType,'exit_ticket');assert.equal(report.reading_analysis.articles[0].sectionId,'03');
 const actions=page.locator('.report-primary-actions');
 assert.equal(await actions.locator('button').count(),2,'only two buttons visible by default');
 assert.equal(await page.locator('.report-export-options').evaluate(node=>node.open),false);
 assert.equal(await page.locator('.report-export-options button').first().isVisible(),false);
 const saveBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2')).reports.length);
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download Full Handoff ZIP'}).click()]);
 assert.match(download.suggestedFilename(),/english-cultivation-central-handover-.*\.zip/);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('central-english-mastery.v2')).reports.length),saveBefore);
 await page.locator('details.report-export-options summary').click();
 assert.equal(await page.locator('.report-export-options').evaluate(node=>node.open),true);
 assert.equal(await page.locator('.report-export-options button').count(),7);
 assert.equal(await page.getByRole('button',{name:'Handoff ZIP (No Audio)'}).isVisible(),true);
 assert.equal(await page.getByRole('button',{name:'Copy Text Report'}).isVisible(),true);
 await page.locator('details.report-export-options summary').click();
 assert.equal(await page.locator('.report-export-options button').first().isVisible(),false);
 console.log('SUMMARY TWO PRIMARY BUTTONS, HIDDEN ADVANCED EXPORTS, ZIP DOWNLOAD & DATA PRESERVATION PASS');
 console.log('V1 FOUR-IN-ONE JOURNEY PASS');
}finally{await browser.close();}
