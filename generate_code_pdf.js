const fs = require('fs');
const path = require('path');
const puppeteer = require('C:/Users/SHASHI/.gemini/antigravity/scratch/node_modules/puppeteer');

const PROJECT_DIR = __dirname;
const FILES = [
  'package.json',
  'server.js',
  'index.html',
  'css/lamp-login.css',
  'css/app.css',
  'js/data.js',
  'js/charts.js',
  'js/lamp.js',
  'js/videocall.js',
  'js/views.js',
  'js/app.js'
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

(async () => {
  const logoPath = path.join(PROJECT_DIR, 'assets', 'deskmate-logo.png');
  const logoDataUri = fs.existsSync(logoPath)
    ? `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`
    : '';

  const sections = FILES.map((relPath, index) => {
    const absPath = path.join(PROJECT_DIR, relPath);
    const content = fs.readFileSync(absPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const numbered = lines
      .map((line, i) => `<div class="code-line"><span class="ln">${i + 1}</span><span class="lc">${escapeHtml(line) || ' '}</span></div>`)
      .join('');

    return {
      index: index + 1,
      relPath,
      lineCount: lines.length,
      html: `
        <section class="file-section">
          <div class="file-header">
            <span class="file-num">${index + 1}.</span>
            <span class="file-name">${escapeHtml(relPath)}</span>
            <span class="file-meta">${lines.length} lines</span>
          </div>
          <div class="code-block">${numbered}</div>
        </section>
      `
    };
  });

  const tocRows = sections
    .map((s) => `<tr><td>${s.index}</td><td><code>${escapeHtml(s.relPath)}</code></td><td style="text-align:right;">${s.lineCount} lines</td></tr>`)
    .join('');

  const fullHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          color: #0f172a;
          margin: 0;
          padding: 0;
          line-height: 1.45;
        }
        .cover-page {
          page-break-after: always;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          min-height: 92vh;
          padding: 36px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: linear-gradient(180deg, #ffffff 0%, #f5f3ff 100%);
        }
        .cover-logo {
          width: 240px;
          margin-bottom: 18px;
        }
        .cover-title {
          font-size: 26px;
          font-weight: 800;
          color: #11163b;
          margin: 0 0 10px;
        }
        .cover-sub {
          font-size: 14px;
          color: #475569;
          max-width: 540px;
          margin: 0 0 24px;
        }
        .team-box {
          background: #ffffff;
          border: 1px solid #ddd6fe;
          border-radius: 12px;
          padding: 16px 28px;
          margin-bottom: 24px;
          text-align: left;
          width: 100%;
          max-width: 460px;
        }
        .team-box h3 {
          margin: 0 0 8px;
          color: #5b21b6;
          font-size: 14px;
          text-transform: uppercase;
        }
        .team-box ul {
          margin: 0;
          padding-left: 18px;
          font-size: 13.5px;
        }
        .toc-box {
          width: 100%;
          max-width: 540px;
          text-align: left;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px 20px;
        }
        .toc-box h3 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #11163b;
        }
        .toc-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .toc-table td {
          padding: 4px 6px;
          border-bottom: 1px solid #f1f5f9;
        }
        .file-section {
          page-break-before: always;
        }
        .file-header {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #11163b;
          color: #ffffff;
          padding: 9px 14px;
          border-radius: 8px 8px 0 0;
          font-size: 13px;
          font-weight: 700;
        }
        .file-num {
          color: #c4b5fd;
        }
        .file-meta {
          margin-left: auto;
          font-size: 11px;
          color: #cbd5e1;
          font-weight: 600;
        }
        .code-block {
          border: 1px solid #cbd5e1;
          border-top: none;
          border-radius: 0 0 8px 8px;
          background: #f8fafc;
          padding: 8px 0;
          font-family: 'Consolas', 'Courier New', monospace;
          font-size: 8.8px;
          line-height: 1.38;
        }
        .code-line {
          display: flex;
          padding: 0 10px;
          white-space: pre-wrap;
          word-break: break-all;
        }
        .code-line:nth-child(even) {
          background: rgba(241, 245, 249, 0.7);
        }
        .ln {
          width: 34px;
          flex-shrink: 0;
          color: #94a3b8;
          user-select: none;
          text-align: right;
          padding-right: 10px;
        }
        .lc {
          flex: 1;
          color: #0f172a;
        }
      </style>
    </head>
    <body>
      <div class="cover-page">
        ${logoDataUri ? `<img class="cover-logo" src="${logoDataUri}" alt="Deskmate Logo" />` : ''}
        <h1 class="cover-title">Deskmate: Complete Source Code</h1>
        <p class="cover-sub">
          A Serverless Subject-Based Study Room Platform with Interactive Lamp Login, Shared Pomodoro Focus Timers, Preset Reactions, Analytics, and WebRTC Video Call.
        </p>
        <div class="team-box">
          <h3>Project Team Members</h3>
          <ul>
            <li><strong>Vinod</strong> — 111724043040</li>
            <li><strong>Harsh</strong> — 111724043027</li>
            <li><strong>Shashi</strong> — 111724043039</li>
          </ul>
        </div>
        <div class="toc-box">
          <h3>Source Files Index (${sections.length} files)</h3>
          <table class="toc-table">
            <tbody>${tocRows}</tbody>
          </table>
        </div>
      </div>
      ${sections.map((s) => s.html).join('\n')}
    </body>
    </html>
  `;

  const outPdf = path.join(PROJECT_DIR, 'Deskmate_Source_Code.pdf');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(fullHtml, { waitUntil: 'load' });
  await page.pdf({
    path: outPdf,
    format: 'A4',
    margin: { top: '1.4cm', right: '1.2cm', bottom: '1.4cm', left: '1.2cm' },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:8px; width:100%; text-align:center; color:#64748b;">Deskmate — Final Year Project Source Code</div>',
    footerTemplate: '<div style="font-size:8px; width:100%; text-align:center; color:#64748b;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'
  });
  await browser.close();
  console.log('Generated PDF:', outPdf);
})();
