// @ts-check
import fs from 'node:fs';
import path from 'node:path';

function ann(test, type) {
  return test.annotations?.find((a) => a.type === type)?.description || '';
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readAttachmentBuffer(att) {
  if (!att) return null;
  if (att.body) {
    if (Buffer.isBuffer(att.body)) return att.body;
    if (typeof att.body === 'string') return Buffer.from(att.body, 'base64');
  }
  if (att.path) {
    const p = path.isAbsolute(att.path) ? att.path : path.resolve(process.cwd(), att.path);
    if (fs.existsSync(p)) return fs.readFileSync(p);
  }
  return null;
}

function safeEvidenceSlug(qaId) {
  return String(qaId).replace(/[^\w-]/g, '_');
}

/**
 * @implements {import('@playwright/test/reporter').Reporter}
 */
export default class ProfessionalQaReporter {
  constructor(options = {}) {
    const rel = options.outputFile || path.join('playwright-report', 'HireHub-QA-Phase1.html');
    this.outputFile = path.resolve(process.cwd(), rel);
    this.evidenceRoot = path.join(path.dirname(this.outputFile), 'evidence');
    this.rows = [];
    this.phase = options.phase ? String(options.phase) : null;
    this.reportTitle =
      options.reportTitle ||
      (this.phase === '2' ? 'Phase 2 E2E Test Report' : 'Phase 1 E2E Test Report');
    this.started = Date.now();
    this.runMeta = {
      headed: process.env.HEADED === '1' || process.env.HEADED === 'true',
      channel: process.env.PLAYWRIGHT_CHANNEL || 'bundled chromium',
      baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
      apiURL: process.env.PLAYWRIGHT_API_URL || 'http://localhost:8000',
    };
  }

  onTestEnd(test, result) {
    const testPhase = ann(test, 'qa-phase') || '1';
    if (this.phase && testPhase !== this.phase) {
      return;
    }
    const qaId = ann(test, 'qa-id') || test.title;
    const evidenceDir = path.join(this.evidenceRoot, safeEvidenceSlug(qaId));
    fs.mkdirSync(evidenceDir, { recursive: true });

    const shots = [];
    const jsonProofs = [];
    let i = 0;

    const attachments = (result.attachments || []).filter(
      (a) => a.name?.startsWith('proof:') || a.contentType === 'image/png'
    );

    for (const att of attachments) {
      if (att.contentType === 'application/json') {
        const buf = readAttachmentBuffer(att);
        if (buf) jsonProofs.push({ name: att.name, body: buf.toString('utf8') });
        continue;
      }
      if (att.contentType !== 'image/png') continue;

      const buf = readAttachmentBuffer(att);
      if (!buf || buf.length < 100) continue;

      const fileName = `step-${++i}.png`;
      const outPath = path.join(evidenceDir, fileName);
      fs.writeFileSync(outPath, buf);
      const dataUri = `data:image/png;base64,${buf.toString('base64')}`;
      shots.push({
        name: att.name || fileName,
        dataUri,
        file: path.relative(path.dirname(this.outputFile), outPath).split(path.sep).join('/'),
      });
    }

    const steps = (result.steps || [])
      .filter((s) => s.category === 'test.step')
      .map((s) => ({
        title: s.title,
        durationMs: s.duration,
        error: s.error?.message,
      }));

    this.rows.push({
      qaId,
      title: test.title,
      file: test.location?.file ? path.basename(test.location.file) : '',
      area: ann(test, 'area'),
      hireHubFlow: ann(test, 'hirehub-flow'),
      purpose: ann(test, 'purpose'),
      why: ann(test, 'why'),
      expected: ann(test, 'expected'),
      preconditions: ann(test, 'preconditions'),
      status: result.status,
      durationMs: result.duration,
      error: result.error?.message,
      steps,
      shots,
      jsonProofs,
    });
  }

  onEnd() {
    const passed = this.rows.filter((r) => r.status === 'passed').length;
    const failed = this.rows.filter((r) => r.status === 'failed').length;
    const skipped = this.rows.filter((r) => r.status === 'skipped').length;
    const durationSec = ((Date.now() - this.started) / 1000).toFixed(1);
    const generatedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const navLinks = this.rows
      .map(
        (r) =>
          `<a href="#${escapeHtml(safeEvidenceSlug(r.qaId))}" class="nav-pill">${escapeHtml(r.qaId)}</a>`
      )
      .join('');

    const cards = this.rows
      .map((r, idx) => {
        const stepRows = r.steps
          .map(
            (s) =>
              `<tr><td>${escapeHtml(s.title)}</td><td>${s.durationMs ?? '—'} ms</td><td class="${s.error ? 'err' : 'ok'}">${s.error ? escapeHtml(s.error) : '—'}</td></tr>`
          )
          .join('');
        const jsonHtml = (r.jsonProofs || [])
          .map(
            (j) =>
              `<pre class="json-proof">${escapeHtml(j.body)}</pre>`
          )
          .join('');
        const shotHtml = r.shots.length
          ? r.shots
              .map(
                (s, si) =>
                  `<figure class="evidence-item" style="animation-delay:${si * 80}ms">
  <figcaption>${escapeHtml(s.name)}</figcaption>
  <a href="${s.dataUri}" target="_blank" rel="noopener" class="shot-link">
    <img src="${s.dataUri}" alt="${escapeHtml(s.name)}" loading="lazy"/>
  </a>
  <span class="file-hint">Also saved: ${escapeHtml(s.file)}</span>
</figure>`
              )
              .join('')
          : jsonHtml ||
            '<p class="muted">No screenshot evidence (API-only or skipped).</p>';

        const statusClass = r.status === 'passed' ? 'status-pass' : r.status === 'failed' ? 'status-fail' : 'status-skip';

        return `
<article class="case" id="${escapeHtml(safeEvidenceSlug(r.qaId))}" style="animation-delay:${idx * 60}ms">
  <div class="case-hero">
    <div>
      <span class="qa-id">${escapeHtml(r.qaId)}</span>
      <h2>${escapeHtml(r.title)}</h2>
      <p class="case-meta">${escapeHtml(r.file)} · ${r.durationMs} ms</p>
    </div>
    <span class="status-badge ${statusClass}">${escapeHtml(r.status).toUpperCase()}</span>
  </div>
  <dl class="meta-grid">
    <div><dt>Area</dt><dd>${escapeHtml(r.area)}</dd></div>
    <div><dt>HireHub flow</dt><dd>${escapeHtml(r.hireHubFlow)}</dd></div>
    <div><dt>Preconditions</dt><dd>${escapeHtml(r.preconditions)}</dd></div>
    <div class="full"><dt>Purpose</dt><dd>${escapeHtml(r.purpose)}</dd></div>
    <div class="full"><dt>Why it matters</dt><dd>${escapeHtml(r.why)}</dd></div>
    <div><dt>Expected</dt><dd>${escapeHtml(r.expected)}</dd></div>
    <div><dt>Actual</dt><dd>${r.status === 'passed' ? 'All assertions passed.' : escapeHtml(r.error || r.status)}</dd></div>
  </dl>
  <details class="panel" open>
    <summary>Execution steps</summary>
    <table class="steps"><thead><tr><th>Step</th><th>Duration</th><th>Error</th></tr></thead><tbody>${stepRows || '<tr><td colspan="3">—</td></tr>'}</tbody></table>
  </details>
  <details class="panel" open>
    <summary>Evidence (screenshots)</summary>
    <div class="evidence-grid">${shotHtml}</div>
  </details>
</article>`;
      })
      .join('\n');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>HireHub · Phase 1 QA Report</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <style>
    :root {
      --hh-navy: #1B365D;
      --hh-blue: #2C5F8D;
      --hh-bg: #f5f7fa;
      --hh-card: #ffffff;
      --hh-text: #1a2332;
      --hh-muted: #5c6b7a;
      --hh-border: #e2e8f0;
      --hh-pass: #198754;
      --hh-fail: #dc3545;
      --hh-skip: #6c757d;
      --hh-radius: 12px;
      --hh-shadow: 0 8px 32px rgba(27, 54, 93, 0.12);
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background: var(--hh-bg);
      color: var(--hh-text);
      line-height: 1.55;
    }
    .top-hero {
      background: linear-gradient(135deg, var(--hh-navy) 0%, var(--hh-blue) 100%);
      color: #fff;
      padding: 2.5rem 1.5rem 2rem;
      position: relative;
      overflow: hidden;
    }
    .top-hero::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.12) 0%, transparent 55%);
      pointer-events: none;
    }
    .top-hero-inner { max-width: 1100px; margin: 0 auto; position: relative; z-index: 1; }
    .brand { font-size: .75rem; letter-spacing: .12em; text-transform: uppercase; opacity: .85; margin-bottom: .35rem; }
    .top-hero h1 { margin: 0 0 .5rem; font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 800; }
    .top-hero .sub { max-width: 42rem; opacity: .92; margin: 0 0 1.25rem; font-size: .95rem; }
    .stats { display: flex; flex-wrap: wrap; gap: .6rem; }
    .stat {
      background: rgba(255,255,255,.14);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,.2);
      padding: .45rem .85rem;
      border-radius: 999px;
      font-size: .8rem;
      font-weight: 600;
      animation: fadeIn .5s ease both;
    }
    .sticky-nav {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255,255,255,.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--hh-border);
      padding: .65rem 1rem;
      overflow-x: auto;
      white-space: nowrap;
    }
    .sticky-nav-inner { max-width: 1100px; margin: 0 auto; display: flex; gap: .4rem; }
    .nav-pill {
      display: inline-block;
      padding: .35rem .7rem;
      border-radius: 999px;
      font-size: .72rem;
      font-weight: 600;
      color: var(--hh-navy);
      background: #eef2f7;
      text-decoration: none;
      transition: transform .2s ease, background .2s ease, box-shadow .2s ease;
    }
    .nav-pill:hover { transform: translateY(-1px); background: #e2ebf5; box-shadow: 0 4px 12px rgba(27,54,93,.12); }
    .wrap { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
    .method {
      background: var(--hh-card);
      border-radius: var(--hh-radius);
      padding: 1.25rem 1.35rem;
      margin-bottom: 1.5rem;
      border: 1px solid var(--hh-border);
      box-shadow: var(--hh-shadow);
      animation: fadeInUp .45s ease both;
    }
    .method h2 { margin: 0 0 .75rem; font-size: 1.05rem; color: var(--hh-navy); }
    .method ol { margin: 0; padding-left: 1.2rem; color: var(--hh-muted); font-size: .9rem; }
    .method code { background: #f0f4f8; padding: .1rem .35rem; border-radius: 4px; font-size: .82rem; }
    .case {
      background: var(--hh-card);
      border-radius: var(--hh-radius);
      margin-bottom: 1.25rem;
      border: 1px solid var(--hh-border);
      box-shadow: var(--hh-shadow);
      overflow: hidden;
      animation: fadeInUp .5s ease both;
      transition: box-shadow .25s ease, transform .25s ease;
    }
    .case:hover { box-shadow: 0 12px 40px rgba(27, 54, 93, 0.16); }
    .case-hero {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.1rem 1.25rem;
      background: linear-gradient(135deg, rgba(27,54,93,.06) 0%, rgba(44,95,141,.04) 100%);
      border-bottom: 1px solid var(--hh-border);
    }
    .qa-id { font-size: .7rem; font-weight: 700; letter-spacing: .08em; color: var(--hh-blue); text-transform: uppercase; }
    .case h2 { margin: .25rem 0; font-size: 1.05rem; font-weight: 700; color: var(--hh-navy); }
    .case-meta { margin: 0; font-size: .78rem; color: var(--hh-muted); }
    .status-badge {
      flex-shrink: 0;
      padding: .35rem .75rem;
      border-radius: 8px;
      font-size: .7rem;
      font-weight: 700;
      letter-spacing: .04em;
    }
    .status-pass { background: #d1e7dd; color: #0f5132; }
    .status-fail { background: #f8d7da; color: #842029; }
    .status-skip { background: #e2e3e5; color: #41464b; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: .75rem 1.25rem;
      padding: 1rem 1.25rem;
      margin: 0;
      font-size: .88rem;
    }
    .meta-grid .full { grid-column: 1 / -1; }
    .meta-grid dt { font-weight: 600; color: var(--hh-navy); font-size: .75rem; text-transform: uppercase; letter-spacing: .04em; margin-bottom: .2rem; }
    .meta-grid dd { margin: 0; color: var(--hh-text); }
    .panel { border-top: 1px solid var(--hh-border); padding: 0 1.25rem .9rem; }
    .panel summary {
      cursor: pointer;
      font-weight: 700;
      color: var(--hh-navy);
      padding: .85rem 0 .5rem;
      list-style: none;
    }
    .panel summary::-webkit-details-marker { display: none; }
    .panel summary::before { content: "▸ "; transition: transform .2s; display: inline-block; }
    .panel[open] summary::before { transform: rotate(90deg); }
    table.steps { width: 100%; border-collapse: collapse; font-size: .82rem; }
    table.steps th, table.steps td { border: 1px solid var(--hh-border); padding: .5rem .65rem; text-align: left; }
    table.steps th { background: #f8fafc; color: var(--hh-navy); }
    td.ok { color: var(--hh-muted); }
    td.err { color: var(--hh-fail); font-size: .78rem; }
    .evidence-grid { display: grid; gap: 1rem; }
    .evidence-item {
      animation: fadeIn .4s ease both;
      margin: 0;
    }
    .evidence-item figcaption { font-size: .82rem; font-weight: 600; color: var(--hh-muted); margin-bottom: .4rem; }
    .shot-link { display: block; border-radius: 10px; overflow: hidden; border: 1px solid var(--hh-border); transition: transform .25s ease, box-shadow .25s ease; }
    .shot-link:hover { transform: scale(1.01); box-shadow: 0 8px 24px rgba(27,54,93,.15); }
    .shot-link img { width: 100%; display: block; vertical-align: middle; }
    .file-hint { font-size: .7rem; color: var(--hh-muted); margin-top: .35rem; display: block; }
    .json-proof { background: #f6f8fa; padding: .75rem; border-radius: 8px; font-size: .75rem; overflow: auto; border: 1px solid var(--hh-border); }
    .muted { color: var(--hh-muted); font-size: .85rem; }
    footer {
      text-align: center;
      font-size: .75rem;
      color: var(--hh-muted);
      padding: 2rem 1rem;
      border-top: 1px solid var(--hh-border);
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (max-width: 640px) {
      .meta-grid { grid-template-columns: 1fr; }
      .case-hero { flex-direction: column; }
    }
  </style>
</head>
<body>
  <header class="top-hero">
    <div class="top-hero-inner">
      <div class="brand">Hire Hub | VVIT · QA</div>
      <h1>${escapeHtml(this.reportTitle)}</h1>
      <p class="sub">Precision in Placement — documented objectives, HireHub flows, expected vs actual results, and inline screenshot proof (works offline / file://).</p>
      <p class="sub" style="margin-bottom:.75rem;font-size:.85rem;">Generated ${escapeHtml(generatedAt)} (IST) · Run ${durationSec}s</p>
      <div class="stats">
        <span class="stat">Passed ${passed}</span>
        <span class="stat">Failed ${failed}</span>
        <span class="stat">Skipped ${skipped}</span>
        <span class="stat">${escapeHtml(this.runMeta.channel)}${this.runMeta.headed ? ' · visible' : ''}</span>
        <span class="stat">${escapeHtml(this.runMeta.baseURL)}</span>
      </div>
    </div>
  </header>
  <nav class="sticky-nav" aria-label="Test cases"><div class="sticky-nav-inner">${navLinks}</div></nav>
  <main class="wrap">
    <section class="method">
      <h2>Testing methodology (3 gates)</h2>
      <ol>
        <li><code>./scripts/run_tests.sh</code> — unit, contract, smoke</li>
        <li><code>pytest -m "api or integration"</code> — Mongo-backed APIs</li>
        <li>Playwright Phase 1 — this report; live run: <code>npm run test:live</code></li>
      </ol>
    </section>
    ${cards}
  </main>
  <footer>HireHub VVIT · Phase 1 QA · Screenshots embedded in HTML + copies under <code>playwright-report/evidence/</code></footer>
</body>
</html>`;

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(this.outputFile, html, 'utf8');
    // eslint-disable-next-line no-console
    console.log(`\n[professional-qa] Wrote ${this.outputFile} (${shotsCount(this.rows)} screenshots embedded)\n`);
  }
}

function shotsCount(rows) {
  return rows.reduce((n, r) => n + (r.shots?.length || 0), 0);
}
