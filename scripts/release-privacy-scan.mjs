#!/usr/bin/env node
// scripts/release-privacy-scan.mjs — Wave 3 Track 10 (G_RELEASE_PRIVACY_SCAN)
// Fail-closed privacy, secret, sandbox-path, kids-isolation & version-sync gate for YanDao releases.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SCAN_EXTS = new Set(['.js', '.mjs', '.html', '.css', '.json', '.webmanifest']);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'test', 'docs', '.agents']);
const SKIP_FILES = new Set(['SHA256SUMS.txt', 'CODEX_CHECKPOINT.md', 'PR_92_CI_REPORT.json']);

export const PRIVACY_RULES = [
  { id: 'G_PRIV_GEMINI_KEY', re: /AIzaSy[0-9A-Za-z_-]{30,}/g, msg: 'Hardcoded Google/Gemini API key detected' },
  { id: 'G_PRIV_OPENAI_KEY', re: /\bsk-(?:proj-)?[0-9A-Za-z_-]{24,}\b/g, msg: 'Hardcoded OpenAI/OpenRouter secret key detected' },
  { id: 'G_PRIV_GITHUB_PAT', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[0-9A-Za-z]{30,}\b/g, msg: 'Hardcoded GitHub token detected' },
  { id: 'G_PRIV_SANDBOX_PATH', re: /\/working_dir\/c_[0-9a-f]+|\/Users\/[A-Za-z0-9._-]+\//g, msg: 'Local sandbox or workstation path leak detected' },
  { id: 'G_PRIV_KIDS_ISOLATION', re: /CELE_G7_KIDS|\[TEACHING-KIDS\]/g, msg: 'Kids teaching isolation marker leaked into adult YanDao WebApp' },
  { id: 'G_PRIV_PERSONAL_EMAIL', re: /[A-Za-z0-9._%+-]+@gmail\.com\b/gi, msg: 'Personal Gmail address leaked into public release bundle' },
];

export function scanTextForPrivacyLeaks(text, filename = '<memory>') {
  const findings = [];
  for (const rule of PRIVACY_RULES) {
    rule.re.lastIndex = 0;
    const match = rule.re.exec(text);
    if (match) {
      findings.push({ rule: rule.id, file: filename, message: rule.msg, sample: match[0].slice(0, 24) });
    }
  }
  return findings;
}

export function scanReleaseDirectory(rootDir = ROOT) {
  const findings = [];
  let filesScanned = 0;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootDir, full);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
        continue;
      }
      if (SKIP_FILES.has(entry.name)) continue;
      if (!SCAN_EXTS.has(path.extname(entry.name).toLowerCase())) continue;
      if (rel === path.join('scripts', 'release-privacy-scan.mjs')) continue;
      filesScanned += 1;
      const text = fs.readFileSync(full, 'utf8');
      findings.push(...scanTextForPrivacyLeaks(text, rel));
    }
  }

  walk(rootDir);

  // Version parity check across package.json, core.mjs, and sw.js
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    const core = fs.readFileSync(path.join(rootDir, 'core.mjs'), 'utf8');
    const sw = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
    const coreVer = (core.match(/APP_VERSION\s*=\s*['"]([^'"]+)['"]/) || [])[1] || '';
    const swVer = (sw.match(/english-cultivation-static-v([^'"]+)/) || [])[1] || '';
    if (!pkg.version || pkg.version !== coreVer || pkg.version !== swVer) {
      findings.push({
        rule: 'G_PRIV_VERSION_PARITY',
        file: 'package.json/core.mjs/sw.js',
        message: `Version mismatch: package.json=${pkg.version}, core.mjs=${coreVer}, sw.js=${swVer}`,
        sample: `${pkg.version}/${coreVer}/${swVer}`,
      });
    }
  } catch (err) {
    findings.push({ rule: 'G_PRIV_VERSION_PARITY', file: 'core.mjs', message: String(err.message || err), sample: '' });
  }

  return { passed: findings.length === 0, filesScanned, findings };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = scanReleaseDirectory(ROOT);
  console.log(JSON.stringify(result, null, 2));
  if (!result.passed) process.exit(1);
}
