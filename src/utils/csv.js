export const SHEET_ID = '1_o1_TdM5Tb1T8R69Nw3eTkLr5xklt0X5PCqJzByqphE';

export const STATUS_OPTIONS = [
  'To Contact',
  'Sent',
  'Replied',
  'Demo Shared',
  'Closed',
  'Not Interested',
];

export function gvizCsvUrl(sheetName) {
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
}

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export function normalizeWaDigits(rawDigits, fallbackPhone) {
  let d = String(rawDigits || fallbackPhone || '').replace(/\D/g, '');
  if (d.length === 10) d = '91' + d;
  else if (d.length === 11 && d.startsWith('0')) d = '91' + d.slice(1);
  return d;
}

export function normalizeStatus(raw) {
  const s = String(raw || '').trim();
  const match = STATUS_OPTIONS.find((o) => o.toLowerCase() === s.toLowerCase());
  return match || 'To Contact';
}

export function normalizeMessageBranding(msg) {
  if (!msg) return msg;
  return String(msg)
    .replace(
      /I['’]m\s+\*?Sajid(?:\s+Noorani)?\*?\s+from\s+\*?(?:Vebbly\.in|VEBBLY(?:\s*\(vebbly\.in\))?)\*?\./gi,
      "I'm *Sajid* from VEBBLY® *vebbly.in*."
    )
    .replace(
      /\*Sajid(?:\s+Noorani)?\*\s*\|\s*(?:Vebbly\.in|VEBBLY(?:\s*\(vebbly\.in\))?)/gi,
      '*Sajid* | VEBBLY® *vebbly.in*'
    )
    .replace(
      /(?:Call\/WhatsApp|Email\s*\/\s*WhatsApp):\s*(?:sajid@vebbly\.in\s*[\/|]\s*)?\+91\s*9967881994/gi,
      'sajid@vebbly.in | +91 9967881994'
    );
}

export function rowsToLeads(csvText, source) {
  const rows = parseCSV(csvText);
  if (rows.length <= 1) return [];
  const out = [];

  rows.slice(1).forEach((cols, idx) => {
    const businessName = (cols[0] || '').trim();
    const rawNiche = (cols[1] || '').trim();
    if (!businessName) return;
    if (/^(summary|total|count|breakdown)\b/i.test(businessName)) return;
    if (/^\d+$/.test(rawNiche) || /^count$/i.test(rawNiche)) return;
    if (!String(cols[5] || '').trim() && !String(cols[6] || '').trim()) return;

    const waDigits = normalizeWaDigits(cols[6], cols[5]);
    const id = `${source}_${waDigits || idx}_${businessName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20)}`;

    out.push({
      id,
      source,
      businessName,
      niche: rawNiche || 'General',
      area: (cols[2] || '').trim(),
      ratingRaw: (cols[3] || '').trim(),
      websiteStatus: (cols[4] || '').trim() || 'No Website',
      phone: (cols[5] || '').trim(),
      waDigits,
      sheetMessage: normalizeMessageBranding((cols[7] || '').trim()),
      mapsLink: (cols[9] || '').trim(),
      sheetStatus: normalizeStatus(cols[10]),
    });
  });

  return out;
}

export function rowsToLogs(csvText) {
  const rows = parseCSV(csvText);
  const out = [];
  for (let i = rows.length - 1; i >= 1; i--) {
    const r = rows[i];
    const ts = (r[0] || '').trim();
    const ev = (r[1] || '').trim().toLowerCase();
    const ph = String(r[2] || '').replace(/\D/g, '');
    const tx = (r[3] || '').trim();
    if (!ts && !ev && !ph && !tx) continue;
    const isReply = ev === 'message' || ev === 'sentmessagereplied';
    out.push({
      ts,
      ev: ev || 'event',
      ph,
      tx,
      isReply,
      isDemo: isReply && /\b(demo|sample|website|price|interested|call|yes)\b/i.test(tx),
    });
  }
  return out;
}
