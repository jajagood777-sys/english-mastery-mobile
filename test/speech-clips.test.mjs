import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('natural speech covers words, examples, sentences and stories with native fallback',()=>{
 const app=read('app.js');
 assert.match(app,/function speakEnglish\(/);
 assert.match(app,/function speakNaturalOrDevice\(/);
 assert.match(app,/createClipPlayer/);
 assert.match(app,/result==='missing'/);
 assert.match(app,/naturalSpeechPlayer\?\.pause\(\)/);
 assert.match(app,/naturalSpeechPlayer\?\.resume\(\)/);
 assert.match(app,/speechButton\(item\.target\)/);
 assert.match(app,/speechButton\(item\.example\)/);
 assert.match(app,/speechControls\(reading\.text/);
 assert.match(app,/window\.speechSynthesis/);assert.match(app,/gemini-voice-select/);assert.match(app,/speechVoiceLabel/);assert.match(app,/voiceSelect\.addEventListener/);
 assert.doesNotMatch(app,/KOKORO|neuralSpeech|createPrivateTTSClient/);
});

test('native speech keeps asynchronous voices and device fallback',()=>{
 const app=read('app.js');
 assert.match(app,/voiceschanged/);
 assert.match(app,/pageshow/);
 assert.match(app,/visibilitychange/);
 assert.match(app,/if\(!control\.id\)control\.id=/);
 assert.match(app,/availableVoices\.find\(voice=>voice\.localService\)/);
 assert.match(app,/voice\?\.lang\|\|'en-US'/);
 assert.match(app,/device TTS|local TTS|offline TTS/i);
});

test('learning package import remains local and independent of speech',()=>{
 const app=read('app.js');
 assert.match(app,/recordsFromLearningPack/);
 assert.match(app,/function chooseImport/);
 assert.match(app,/central-english-mastery\.v2/);
 assert.doesNotMatch(app,/GEMINI_API_KEY|TTS_PAIRING_CODE/);
});
