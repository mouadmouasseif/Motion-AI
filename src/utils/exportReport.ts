function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = `\uFEFF${lines.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface PrintableReportSection {
  heading: string;
  metrics?: { label: string; value: string }[];
  table?: {
    headers: string[];
    rows: (string | number)[][];
  };
  note?: string;
}

export interface PrintableReportPayload {
  title: string;
  subtitle: string;
  appTag: string;
  generatedAt?: string;
  sections: PrintableReportSection[];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildReportHtml(payload: PrintableReportPayload): string {
  const timestamp = payload.generatedAt ?? new Date().toLocaleString();
  const sectionsHtml = payload.sections
    .map((sec) => {
      const metricsHtml = sec.metrics
        ? `<div class="metrics">${sec.metrics
            .map(
              (m) =>
                `<div class="metric"><span class="label">${escapeHtml(m.label)}</span><span class="val">${escapeHtml(m.value)}</span></div>`
            )
            .join('')}</div>`
        : '';

      const tableHtml = sec.table
        ? `<table><thead><tr>${sec.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map(
              (r) =>
                `<tr>${r.map((cell) => `<td>${escapeHtml(String(cell))}</td>`).join('')}</tr>`
            )
            .join('')}</tbody></table>`
        : '';

      const noteHtml = sec.note
        ? `<p class="note">${escapeHtml(sec.note)}</p>`
        : '';

      return `<section><h2>${escapeHtml(sec.heading)}</h2>${metricsHtml}${tableHtml}${noteHtml}</section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(payload.title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 36px;
      line-height: 1.5;
    }
    header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 16px;
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
    }
    .brand {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #6d28d9;
      margin-bottom: 4px;
    }
    h1 {
      font-size: 26px;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .sub {
      font-size: 13px;
      color: #475569;
      margin: 6px 0 0;
    }
    .meta {
      text-align: right;
      font-size: 11px;
      color: #475569;
      font-family: ui-monospace, SFMono-Regular, monospace;
      white-space: nowrap;
    }
    section {
      margin-bottom: 26px;
      page-break-inside: avoid;
    }
    h2 {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #0f172a;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin: 0 0 12px;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .metric {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 12px 14px;
      background: #f8fafc;
    }
    .metric .label {
      display: block;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #475569;
    }
    .metric .val {
      display: block;
      font-size: 20px;
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, monospace;
      color: #0f172a;
      margin-top: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .note {
      font-size: 12px;
      color: #334155;
      background: #f8fafc;
      border-left: 3px solid #06b6d4;
      padding: 10px 12px;
      margin-top: 10px;
    }
    footer {
      margin-top: 32px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 16px; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">MOTION AI · ${escapeHtml(payload.appTag)}</div>
      <h1>${escapeHtml(payload.title)}</h1>
      <p class="sub">${escapeHtml(payload.subtitle)}</p>
    </div>
    <div class="meta">Generated<br/>${escapeHtml(timestamp)}</div>
  </header>
  ${sectionsHtml}
  <footer>
    <span>MOTION AI — ANALYZE. IMPROVE. WIN.</span>
    <span>Founded &amp; Developed by Mouad Mouasseif</span>
  </footer>
</body>
</html>`;
}

/**
 * Prints a formatted report using a hidden same-origin iframe (avoids window.open popups).
 * Falls back cleanly to downloading the standalone HTML report if iframe printing is blocked.
 */
export function printFormattedReport(
  payload: PrintableReportPayload,
  fallbackFilename = 'motion-ai-report.html'
): void {
  const html = buildReportHtml(payload);

  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    iframe.srcdoc = html;

    document.body.appendChild(iframe);

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Download fallback when sandboxed iframe blocks print
        const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fallbackFilename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } finally {
        window.setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1500);
      }
    };
  } catch {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fallbackFilename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
