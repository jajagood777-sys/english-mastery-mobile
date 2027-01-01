import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';

const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('v22.52.0: APP_VERSION is 22.52.0 and global practice UI strips verbose instruction clutter', () => {
  assert.equal(APP_VERSION, '22.52.0');

  // 1. Recorder controls: no privacy/instruction wall or raw MIME string
  assert.equal(appJs.includes('录音只在你点击开始后请求麦克风权限；不提供发音分数。文字答案始终可用。'), false);
  assert.equal(appJs.includes('先听参考，再录下自己的版本。录音只保存在本机，不提供发音分数。'), false);
  assert.equal(appJs.includes('${capability.mimeType}'), false);

  // 2. Vocab stage: no 题目要求 bar, v20Bar tucked into toolsBody, clean rehearsal header
  assert.equal(appJs.includes("'题目要求','vocab-instruction-badge'"), false);
  assert.equal(appJs.includes('错词快速回想，已防泄题并重排选项，可随时跳过。'), false);
  assert.ok(appJs.includes('toolsBody.append(v20Bar);'));
  assert.ok(appJs.includes('if(promptBody.childNodes.length)promptCard.append(promptBody);'));

  // 3. Spelling Forge: no redundant eyebrows or subtitle
  assert.equal(appJs.includes('今日综合学习 · 炼字｜SPELLING FORGE'), false);
  assert.equal(appJs.includes('首次独立拼写不会显示答案。'), false);
  assert.equal(appJs.includes('释义提示 · MEANING CLUE'), false);
  assert.equal(appJs.includes('语境填空 · COMPLETE THE SENTENCE'), false);

  // 4. Listening Studio & Practice: concise P2 label and no diagnostic disclaimer walls
  assert.ok(appJs.includes('🔤 P2 Oral Warmup'));
  assert.equal(appJs.includes('首次回答前不显示原文；困难类别是你的自我诊断，不是自动语音分析。'), false);
  assert.equal(appJs.includes('先盲听，再定位困难；录音只保存在本机，不进行未经验证的机器语音分析。'), false);

  // 5. Reading & Reading Check: no 3-line instruction wall or optional quiz subtitle
  assert.equal(appJs.includes('阅读 7.0 转化提示：读得懂 ≠ 说得出'), false);
  assert.equal(appJs.includes('可选小测，提交或跳过均可。'), false);

  // 6. Transfer Challenge: no grit quote banner or redundant eyebrow
  assert.equal(appJs.includes("renderGritQuoteBanner('transfer'"), false);
  assert.equal(appJs.includes('今日综合学习 · 综合输出'), false);

  // 7. CSS breathing room & instruction-bar hide rule
  assert.ok(css.includes('.vocab-prompt-instruction{display:none !important}'));
});
