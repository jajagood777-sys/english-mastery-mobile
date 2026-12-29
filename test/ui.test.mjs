import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const core = fs.readFileSync(new URL('../core.mjs', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const visuals = fs.readFileSync(new URL('../visuals.mjs', import.meta.url), 'utf8');
const visualReadme = fs.readFileSync(new URL('../assets/visuals/README.md', import.meta.url), 'utf8');

test('VNext shell exposes four clear Chinese mobile destinations', () => {
  for (const label of ['Home', 'Reading', 'Progress', 'Me']) assert.match(index, new RegExp(`>${label}<`));
  assert.doesNotMatch(index, /data-page="training"/);
  assert.match(index, /class="mobile-nav"/);
  assert.match(app, /function renderTrainingHub/);
  assert.match(app, /function renderMore/);
});

test('four-item iPhone bottom navigation occupies four equal columns, not a stale fifth slot',()=>{
  assert.equal((index.match(/data-page="(?:home|reading|progress|more)"/g)||[]).length,4);
  assert.doesNotMatch(index,/data-page="training"/);
  assert.match(css,/\.mobile-nav\{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.doesNotMatch(css,/\.mobile-nav\{position:fixed;[^}]*grid-template-columns:repeat\(5,/);
});

test('V4.5 navigation uses a consistent inline SVG icon system',()=>{
  assert.equal((index.match(/class="nav-icon"/g)||[]).length,4);
  assert.equal((index.match(/<svg[^>]+viewBox="0 0 24 24"/g)||[]).length,4);
  assert.match(index,/aria-label="Main Navigation"/);
});

test('V4.5 night theme protects helper contrast and desktop nav clearance',()=>{
  assert.match(css,/html\[data-theme=\"night\"\] \.mode-card span/);
  assert.match(css,/html\[data-theme=\"night\"\] \.question-label/);
  assert.match(css,/@media\(min-width:860px\)\{[^}]*\.site-wrap\{padding-bottom:calc\(128px/);
});

test('V4.1 design tokens include touch-safe mobile navigation and keyboard spacing', () => {
  assert.match(css, /--space-/);
  assert.match(css, /\.mobile-nav/);
  assert.match(css, /scroll-margin-bottom:.*env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media\(max-width:640px\)/);
});

test('legacy UNTESTED cards still enter the new-content learning stage',()=>{
  assert.match(app,/s\.journeyStage!=='listening'&&\(item\.learningStage==='new'\|\|\(!item\.learningStage&&item\.status==='UNTESTED'\)\)\)\{buildLearnCard/);
});

test('home listening entry passes its requested sentence style into the session',()=>{
  assert.match(app,/sentenceStyle:options\.sentenceStyle\|\|'cloze'/);
});

test('V4.2 migration and critical mutations use save-result guards',()=>{
  assert.match(app,/migrated\.settings=\{retryAfterError:true/);
  assert.doesNotMatch(app,/data\.settings=\{retryAfterError:true,newLimit:10,reviewLimit:20/);
  assert.match(app,/if\(!save\(\)\)return;setPage\('practice'\)/);
  assert.match(app,/if\(!save\(\)\)return false;render\(\);return true/);
});

test('V4.2 answer provenance and sentence-cloze references stay separate',()=>{
  assert.match(app,/s\.viewedAnswer=Boolean\(s\.viewedAnswer\)\|\|Boolean\(skipped\)/);
  assert.match(app,/const reference=s\.referenceAnswer\|\|/);
  assert.match(app,/if\(s\.promptUsed\)item\.promptCount/);
  assert.match(app,/sentenceStyle==='cloze'\?'missing_words'/);
});

test('V4.2 reading and card-management paths preserve context and history',()=>{
  assert.match(app,/readingSelectionContext\(selectedParagraphText/);
  assert.match(app,/readingCardId\(\{readingId:reading\.id/);
  assert.match(app,/context:contextInfo\.context/);
  assert.match(app,/function showCardDialog/);
  assert.match(app,/function showEditDialog/);
  assert.match(app,/x\.archived=!x\.archived/);
  assert.match(app,/setPage\('settings'\)/);
});

test('V4.2 compact answer controls use a real single-line input',()=>{
  assert.match(app,/function textInput\(/);
  assert.match(app,/const input=textInput\(s\.draft,'Type the target word or expression in English…'\)/);
  assert.match(app,/const input=textInput\(s\.draft,"Type the missing English word/);
});

test('V4.2 settings page owns duration, backup and theme controls',()=>{
  assert.match(app,/function renderSettings/);
  assert.match(app,/Target study minutes \(count-up timer, no forced stop\)/);
  assert.match(app,/Restore JSON Backup \(Preview & Merge\)/);
  assert.match(app,/if\(page==='settings'\)return renderSettings/);
});

test('V5 PWA cache marker is versioned for safe resource refresh',()=>{
 assert.match(sw,/english-cultivation-static-v22\.22\.2/);
});

test('V18.0.1 Gemini TTS voice settings replace system voice picker while keeping offline fallback',()=>{
 assert.match(app,/speechSynthesis\.getVoices\(\)/);
 assert.match(app,/voiceschanged/);
 assert.match(app,/voiceSettingsPanel/);
 assert.match(app,/speakEnglish/);
 assert.match(app,/speakWithGeminiOrFallback/);
 assert.match(app,/gemini-voice-select/);
 assert.match(app,/Google Gemini Voice/);
 assert.match(app,/Hello! Let's practice English together/);
 assert.doesNotMatch(app,/设备英语语音|native-voice-select|刷新设备语音列表/);
});

test('V4.3 one-file daily journey has all four stages and positive active time',()=>{
 assert.match(app,/function startDailyJourney/);
 assert.match(app,/function beginJourneyStage/);
 assert.match(app,/function completeJourneyReading/);
 assert.match(app,/function finishDailyJourney/);
 assert.match(app,/journeyElapsedMs/);
 assert.match(app,/recommendedMinutes/);
 assert.match(app,/Today's Plan · Stage 3/);
 assert.match(app,/no forced stop/);
});

test('V4.3 keeps full backup restore separate from daily pack import',()=>{
 assert.match(app,/isFullBackup\(parsed\)/);
 assert.match(app,/full backup file\. Import it via Settings → Restore JSON Backup/);
});

test('V4.3 marks the last journey module as the combined-report handoff',()=>{
 assert.match(app,/Finish & View Report/);
 assert.match(app,/if\(!s\.journeyStage\)\{data\.reports/);
});

test('real-user repair keeps journey attempts and listening evidence in the combined report',()=>{
 assert.match(app,/allowedSessionIds:ids/);
 assert.match(core,/session_id: attempt\.sessionId/);
 assert.match(core,/unrated_attempts/);
});

test('English-first new cards hide Chinese until a per-card action records the hint',()=>{
 assert.match(app,/Show Meaning/);
 assert.match(app,/s\.viewedChinese=true/);
 assert.match(app,/promptEvents/);
 assert.match(app,/s\.meaningShown=false/);
});

test('reading vocabulary marks support double-click selection, persistence and batch save',()=>{
 assert.match(app,/function toggleReadingMark/);
 assert.match(app,/function saveMarkedReadingWords/);
 assert.match(app,/Save Words \(\$/);
 assert.match(app,/readingMarkId/);
 assert.match(app,/article\.addEventListener\('dblclick'/);
 assert.match(core,/mergeReadingMarks/);
});

test('V4.3.1 visual layer is optional, lazy, and does not enter the reading surface',()=>{
 assert.match(app,/visualAsset\('09'\)/);
 assert.match(app,/function visualFrame/);
 assert.match(app,/loading=asset\.id==='09'\?'eager':'lazy'/);
 assert.doesNotMatch(app,/展开修炼画卷/);
 assert.match(visualReadme,/explicitly authorized public use/);
 assert.match(css,/\.home-hero-visual/);
 assert.match(css,/\.visual-gallery/);
 assert.match(css,/\.reading-article/);
});

test('V5 authorized visual bundle contains all nine WebP resources',()=>{
 const files=['calligraphy-01.webp','calligraphy-02.webp','archive-03.webp','calligraphy-04.webp','quote-05.webp','archive-06.webp','portrait-07.webp','portrait-08.webp','hero-09.webp'];
 for(const file of files){const path=new URL(`../assets/visuals/${file}`,import.meta.url);assert.ok(fs.existsSync(path),`missing ${file}`);assert.ok(fs.statSync(path).size>1000,`empty ${file}`);assert.match(visuals,new RegExp(file.replace('.','\\.')));}
 assert.match(sw,/english-cultivation-static-v22\.22\.2/);assert.match(sw,/assets\/visuals\/hero-09\.webp/);
});

test('V6.2 visual polish keeps the existing asset layer and mobile-safe rhythm',()=>{
 assert.match(css,/--quiet-line-strong/);assert.match(css,/text-wrap:balance/);assert.match(css,/scroll-margin-block:120px/);assert.match(css,/reading-toolbar \.btn\{min-height:44px\}/);
 assert.match(visuals,/Authorized visual layer/);assert.match(visualReadme,/explicitly authorized public use/);
});

test('V4.4 transfer and optional reading comprehension paths preserve evidence',()=>{
 assert.match(app,/function renderTransferChallenge/);
 assert.match(app,/transferAttempts/);
 assert.match(app,/evidence_type/);
 assert.match(app,/function renderReadingCheck/);
 assert.match(app,/readingChecks/);
 assert.match(core,/transfer_tasks/);
 assert.match(core,/questions/);
});
test('V10 reading completion keeps unfinished comprehension partial',()=>{
 assert.match(app,/readingPartialIds/);assert.match(app,/check\?\.status!=='completed'/);assert.match(app,/status:partial\?'partial':'completed'/);
});
test('V10 reading checks reject blank submissions and allow explicit skip/resume',()=>{
 assert.match(app,/Enter an answer or explicitly tap Skip/);assert.match(app,/btn\('Skip',\(\)=>submitReadingCheck/);assert.match(app,/status==='partial'/);assert.match(app,/prior&&prior.status==='partial'/);
});
test('V10 Journey schedules bounded delayed correction attempts and preserves linkage',()=>{
 assert.match(app,/baseQueueLength/);assert.match(app,/correctionIds/);assert.match(app,/Math\.min\(5/);assert.match(app,/correction_attempt/);assert.match(app,/correction_of/);
});

test('V5 training exposes a single transfer room route and local recording fallback',()=>{
 assert.match(app,/function renderTransferHub/);assert.match(app,/Transfer Output Studio/);assert.match(app,/recordingCapability/);assert.match(app,/getUserMedia/);assert.match(app,/IndexedDB/);
});

test('V5 source links use safe external navigation and do not execute imported text',()=>{
 assert.match(app,/safeSourceUrl/);assert.match(app,/rel='noopener noreferrer'/);assert.match(app,/source_url|sourceUrl/);assert.doesNotMatch(app,/innerHTML=.*source/);
});

test('V5 journey report recovery passes transfer evidence locally',()=>{
 const block=app.slice(app.indexOf('function rebuildJourneyReport'),app.indexOf('function renderSummary'));
 assert.match(block,/const journeyTransferAttempts=journeyTransferAttemptsForReport/);
 assert.match(block,/transferAttempts:journeyTransferAttempts/);
 assert.match(block,/recovered_without_overwriting_original/);
 assert.match(app,/firstAnswer:j\.transferDraft/);
 assert.doesNotMatch(app,/暂不修改，保留初稿/);
});

test('VNext hides manual weak-room navigation while retaining the daily journey route',()=>{
 assert.doesNotMatch(app,/打开弱项迁移训练舱/);
 assert.match(app,/function renderTransferHub/);
 assert.match(app,/function renderPractice/);
 assert.match(app,/if\(page==='training'\)page='home'/);
});

test('V5.0 real audio listening exposes HTML audio and AB loop controls',()=>{
 assert.match(app,/function audioControls\(url\)/);
 assert.match(app,/audio\.currentTime/);
 assert.match(app,/Start A–B Loop/);
 assert.match(app,/audio\.playbackRate/);
 assert.match(app,/audioControls\(item\.audioUrl\)/);
});

test('V5.1 external audio CSP and player validation stay HTTPS-only',()=>{
 assert.match(index,/media-src 'self' blob: https:/);
 assert.doesNotMatch(index,/media-src[^>]*data:/);
 assert.match(core,/safeAudioUrl/);
 assert.match(app,/isValidAudioLoop/);
 assert.match(app,/Set valid A\/B points first/);
});

test('V5.1 daily overview exposes independent pack modules and task-specific writing/recording UI',()=>{
 assert.match(app,/function renderDailyOverview/);assert.match(app,/Speaking/);assert.match(app,/Writing/);assert.match(app,/Grammar/);assert.match(app,/Save Recording & Submit Attempt/);assert.match(app,/optional 80–100 words/);assert.match(app,/Reading Check/);
});

test('V6 listening follow-along keeps reference and local recording evidence separate',()=>{
 assert.match(app,/function followAlongRecordingControls/);
 assert.match(app,/Play Reference Audio|Play Device TTS/);
 assert.match(app,/Play My 1st Attempt/);
 assert.match(app,/Play My Retry/);
 assert.match(app,/recording_ids/);
 assert.match(app,/stopActiveRecording\(\{renderAfter:false\}\)/);
 assert.match(app,/Record Shadowing/);
 assert.match(app,/Recordings stay in local IndexedDB/);
});

test('V7 Listening & Speaking Studio stays inside the existing listening Journey',()=>{
 assert.match(app,/function renderListeningStudio/);assert.match(app,/splitStudioSegments/);assert.match(app,/studio-source-text/);assert.match(css,/\.listening-speaking-studio/);
});

test('V7 progress page exposes evidence analytics without changing the existing trend view',()=>{
 assert.match(app,/function renderMasteryAnalytics/);assert.match(app,/buildMasteryAnalytics/);assert.match(app,/Mastery Evidence/);assert.match(css,/\.mastery-evidence-panel/);
});

test('V10.0.1 finished-summary prioritizes only two visible actions while retaining advanced exports',()=>{
 const summary=app.slice(app.indexOf('function renderSummary(){'),app.indexOf('function renderReports(){'));
 assert.match(summary,/report-primary-actions/);
 assert.match(summary,/btn\("Download Full Handoff ZIP",\(\)=>exportCentralHandover\(true\)/);
 assert.match(summary,/btn\('Back Home',\(\)=>setPage\('home'\)/);
 assert.match(summary,/report-export-options/);
 assert.match(summary,/el\('summary',"Other Export Options \(Fallback\)"\)/);
 for(const label of ['Handoff ZIP (No Audio)','Copy Text Report','Next-Session Feedback JSON','Export JSON','Share Text Report','Download Markdown','Download JSON']){
   assert.ok(summary.includes(label),label);
 }
 assert.doesNotMatch(summary,/btn\('复制战报给中央仙窍'/);
 assert.match(app,/function exportCentralHandover/);
 assert.match(app,/Nothing is uploaded automatically|never uploaded/);
 assert.match(app,/checked\.actual_packaged_count\?\?0/);
});

test('V6 central feedback export is distinct from daily-pack import and legacy handoff',()=>{
 assert.match(core,/buildCentralLearningFeedback/);
 assert.match(core,/feedback_schema_version/);
 assert.match(app,/function exportCentralFeedback/);
 assert.match(app,/central-english-feedback-/);
 assert.match(app,/Next-Session Feedback JSON/);
 assert.match(app,/Export JSON/);
});

test('V6 reading marks are scoped to the current Journey and copied with the report',()=>{
 assert.match(core,/collectReadingMarkEvidence/);
 assert.match(core,/reading_vocabulary_evidence/);
 assert.match(core,/Words marked during reading/);
 assert.match(app,/function journeyReadingMarksForReport/);
 assert.match(app,/readingMarks:journeyReadingMarksForReport/);
 assert.match(app,/copyReport\(x\)/);
});

test('V1.0 Journey includes reading recall, Exit Ticket and story Section interfaces',()=>{
 assert.match(app,/function readingRecallQueueFor/);
 assert.match(app,/function renderReadingRecall/);
 assert.match(app,/readingRecallAttempts/);
 assert.match(app,/Exit Ticket/);
 assert.match(app,/Reference: /);
 assert.match(app,/sectionTitle/);
 assert.match(core,/storyId/);
 assert.match(core,/exit_ticket/);
});
test('paper-first story practice stays inside the existing training shell without forcing digital rereading',()=>{
 assert.match(app,/storyPractice/);
 assert.match(app,/function renderPaperStoryEntry/);
 assert.match(app,/function renderPaperStoryPractice/);
 assert.match(app,/paper_reading_time_measured:false/);
 assert.match(app,/spoken_phrase_limit:10/);
 assert.match(app,/Practice this Section/);
 assert.match(app,/no_automatic_ielts_or_pronunciation_score:true/);
});
test('V20 dialogue and listening diagnostics reuse existing transfer and studio surfaces',()=>{
 assert.match(core,/normalizeDialogueScenarios/);assert.match(core,/normalizeListeningDiagnostics/);
 assert.match(app,/Scenario dialogue · Round/);assert.match(app,/Listening Blind Spots/);assert.match(app,/listeningDiagnosticAttempts/);assert.match(app,/referenceViewed:false/);
});
test('V20.1 word hints avoid repeating the main context and sentence mode remains selectable',()=>{
 assert.match(app,/additionalContexts/);assert.match(app,/No additional context was supplied/);assert.match(app,/s\.sentenceStyle=value/);assert.doesNotMatch(app,/if\(s\.journeyStage==='listening'\)s\.sentenceStyle='listening'/);
});
test('V10.3.9 adds one-question retrieval and paper-safe reading retelling without scoring speech',()=>{
 assert.match(app,/Quick Retrieval/);assert.match(app,/English Retelling/);assert.match(app,/readingRetellingAttempts/);assert.match(core,/retelling_attempts/);assert.match(app,/speech_transfer/);assert.doesNotMatch(app,/IELTS.*pronunciation.*score/);
});

test('transfer recording submission is idempotent after the first tap',()=>{
 const fn=app.match(/function submitTransferRecordingOnly\(\)\{([\s\S]*?)\n\}/)?.[1]||'';
 assert.match(fn,/j\.transferState==='revealed'/);
});


test('reading vocabulary offers a dedicated saved-card view and copy-to-chat export without automatic upload',()=>{
 assert.match(app,/function renderReadingVocabulary/);
 assert.match(app,/page==='readingVocabulary'/);
 assert.match(app,/Saved Reading Words/);
 assert.match(app,/Copy Filtered List/);
 assert.match(app,/readingVocabularyHandoff/);
 assert.match(app,/collectSavedReadingWords\(data\.items,data\.readingMarks,data\.readings\)/);
 assert.match(app,/navigator\.clipboard\?\.writeText/);
 assert.match(app,/Copyable Reading Word List/);
 assert.doesNotMatch(app,/function renderReadingVocabulary[\s\S]*?function renderReading\(\)[\s\S]*?upload.*readingWords/i);
});


test('V5.8 offers explicit local-only handoff and separates JSON from IndexedDB recordings',()=>{
 assert.match(app,/function copyCentralLearningHandoff/);
 assert.match(app,/function exportCentralLearningHandoff/);
 assert.match(app,/centralLearningHandoff\(\{report,readingWords:words/);
 assert.match(app,/function dataSafetyPanel/);
 assert.match(app,/listRecordings\(\)\.then\(rows/);
 assert.match(app,/btn\('Export Audio',\(\)=>exportLocalRecording\(row\.id\)/);
 assert.match(app,/JSON backups contain structured study data only—IndexedDB/);
 assert.match(app,/lastBackupExportAttemptAt/);
 assert.match(app,/navigator\.storage\.estimate\(\)/);
 assert.match(app,/never auto-uploaded|never uploaded/);
 assert.match(app,/voiceSettingsPanel\(\),buildSettingsPanel\(\),dataSafetyPanel\(\)/);
});


test('new-content card retains recall but removes mastered direct-test shortcut',()=>{
  assert.match(app,/btn\("Start Recall",\(\)=>\{item\.learningStage='learning'/);
  assert.doesNotMatch(app,/我已经掌握，直接测试/);
});

test('V10.3.9 multi-paragraph listening stays segmented but does not force verbatim writing or recording',()=>{
  assert.match(app,/if\(s\.sentenceStyle==='listening'&&isExtendedListening\(item\.text\)\)\{renderExtendedListeningQuestion\(container,item,s\);return;\}/);
  const start=app.indexOf('function renderExtendedListeningQuestion(');
  const end=app.indexOf('function buildSentenceQuestion(',start);
  assert.ok(start>=0&&end>start);
  const compact=app.slice(start,end);
  assert.match(compact,/renderListeningStudio\(item,\{/);
  assert.match(compact,/Log Comprehension & Next/);
  assert.match(compact,/One-sentence summary \(optional\)/);
  assert.match(compact,/Skip to Next/);
  assert.doesNotMatch(compact,/followAlongRecordingControls|开始听写|请写出完整英文句子|rateControls\(/);
  assert.match(app,/if\(diagnostic&&!compact\)/);
  assert.match(app,/splitStudioSegments\(item\.text\)/);
});
test('V10.3.9 passage-level self-report advances without assigning false K/V/N due schedule',()=>{
  const from=app.indexOf('function finishExtendedListening(');
  const to=app.indexOf('function renderExtendedListeningQuestion(',from);
  assert.ok(from>=0&&to>from);
  const finish=app.slice(from,to);
  assert.match(finish,/status:null/);
  assert.match(finish,/evidence_type:skipped\?'skipped':'user_self_reported_comprehension'/);
  assert.match(finish,/comprehensionSelfReport/);
  assert.match(finish,/s\.index\+\+/);
  assert.doesNotMatch(finish,/scheduleReview|item\.dueAt=|item\.status=|grade\(item/);
});
