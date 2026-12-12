import { Platform, Share } from 'react-native';

import type { Receipt } from '@/data';
import { EIGHTY_G_CONFIRMED, formatRupees, fullDate } from './format';

/**
 * Saves donation receipts so the "Download receipt" buttons work in the alpha (S57.04, S60.03).
 * Web downloads an HTML file; a phone opens the share sheet with the receipt text.
 * Every receipt says it is a sample: the real receipt comes from the payment provider after a verified payment.
 */
const SAMPLE = 'Sample receipt for alpha testing. Not a valid donation or tax receipt.';

function lines(r: Receipt): [string, string][] {
  return [
    ['Receipt no.', r.ref],
    ['Date', fullDate(r.date)],
    ['Amount', formatRupees(r.amount)],
    ['To', `Mahagathe Foundation, for ${r.causeName}`],
    ['Type', r.repeat ? 'Monthly donation' : 'One-time donation'],
    ...(EIGHTY_G_CONFIRMED && r.has80G && r.panLast4 ? [['PAN', `ending ${r.panLast4}`] as [string, string]] : []),
  ];
}

export function receiptText(receipts: Receipt[]) {
  const body = receipts.map(r => lines(r).map(([k, v]) => `${k}: ${v}`).join('\n')).join('\n\n');
  return `Donation receipt${receipts.length > 1 ? 's' : ''}\nMahagathe Foundation\n\n${body}\n\n${SAMPLE}`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
function receiptHtml(receipts: Receipt[]) {
  const blocks = receipts.map(r => `<table>${lines(r).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Donation receipts</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{text-align:left;padding:8px 0;border-bottom:1px solid #ddd}th{width:40%;font-weight:600}p{color:#666}</style></head><body><h1>Donation receipt${receipts.length > 1 ? 's' : ''}</h1><div>Mahagathe Foundation</div>${blocks}<p>${SAMPLE}</p></body></html>`;
}

export async function saveReceipts(receipts: Receipt[]): Promise<boolean> {
  if (!receipts.length) return false;
  const name = receipts.length === 1 ? `receipt-${receipts[0].ref}` : 'donation-receipts';
  if (Platform.OS === 'web') {
    const doc = (globalThis as { document?: Document }).document;
    if (!doc) return false;
    const url = URL.createObjectURL(new Blob([receiptHtml(receipts)], { type: 'text/html' }));
    const link = doc.createElement('a');
    link.href = url; link.download = `${name}.html`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }
  try { await Share.share({ title: name, message: receiptText(receipts) }); return true; } catch { return false; }
}
