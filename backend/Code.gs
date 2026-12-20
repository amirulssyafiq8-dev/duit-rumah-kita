/**
 * Duit Rumah Kita — backend Google Sheet.
 * Pasang: buat Google Sheet baharu (peribadi) > Extensions > Apps Script > tampal fail ini
 * > jalankan setup() sekali (beri kebenaran) > baca "Kunci app" dalam Execution log
 * > Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone)
 * > salin URL Web app ke config.js dalam repo.
 *
 * Semua data disimpan dalam tab "Data": satu baris bagi setiap rekod (Path, JSON).
 * Tanpa kunci app yang betul, backend tidak memberi atau menerima apa-apa data.
 */

const TAB = 'Data';
const PATH_SAH = /^[a-z]+\/[\w-]{1,64}$/;
const SAIZ_MAX = 20000; // aksara JSON bagi satu rekod

/** Jalankan sekali: cipta tab Data dan kunci app rawak. Jalankan semula untuk tukar kunci. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Path', 'JSON', 'Dikemas kini']);
    sh.setFrozenRows(1);
  }
  const kunci = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  PropertiesService.getScriptProperties().setProperty('APP_KEY', kunci);
  Logger.log('Kunci app: %s  (masukkan sekali dalam app pada setiap telefon; jangan kongsi di tempat awam)', kunci);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** GET tidak memberi data: hanya untuk semak backend hidup. */
function doGet() {
  return json_({ ok: true, app: 'Duit Rumah Kita' });
}

/** POST (text/plain JSON): {key, action:'all'|'set'|'delete', path, data} */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, ralat: 'Data tidak sah' }); }
  const kunci = PropertiesService.getScriptProperties().getProperty('APP_KEY');
  if (!kunci || String(d.key || '') !== kunci) return json_({ ok: false, code: 'kunci', ralat: 'Kunci app salah' });

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB);
  if (!sh) return json_({ ok: false, ralat: 'Jalankan setup() dahulu' });

  if (d.action === 'all') {
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues() : [];
    const docs = {};
    rows.forEach((r) => { try { if (r[0]) docs[String(r[0])] = JSON.parse(r[1]); } catch (err) { /* baris rosak dilangkau */ } });
    return json_({ ok: true, docs: docs });
  }

  const path = String(d.path || '');
  if (!PATH_SAH.test(path)) return json_({ ok: false, ralat: 'Path tidak sah' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const n = sh.getLastRow();
    const paths = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map((r) => String(r[0])) : [];
    const i = paths.indexOf(path);
    if (d.action === 'set') {
      const teks = JSON.stringify(d.data || {});
      if (teks.length > SAIZ_MAX) return json_({ ok: false, ralat: 'Rekod terlalu besar' });
      if (i >= 0) sh.getRange(i + 2, 2, 1, 2).setValues([[teks, new Date()]]);
      else sh.appendRow([path, teks, new Date()]);
      return json_({ ok: true });
    }
    if (d.action === 'delete') {
      if (i >= 0) sh.deleteRow(i + 2);
      return json_({ ok: true });
    }
    return json_({ ok: false, ralat: 'Tindakan tidak dikenali' });
  } finally {
    lock.releaseLock();
  }
}
