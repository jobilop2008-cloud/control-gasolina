// ─────────────────────────────────────────────
//  DEPÓSITO GASOLINA — Google Apps Script
//  Pega este código en Extensions > Apps Script
//  Luego: Deploy > New deployment > Web App
//    Execute as: Me
//    Who has access: Anyone
//  Copia la URL y pégala en el HTML (APPS_SCRIPT_URL)
// ─────────────────────────────────────────────

const SHEET_NAME = "MOVIMIENTOS";
const RESUMEN_SHEET = "RESUMEN";
const CAPACIDAD_MAX = 6150;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);

    const data = JSON.parse(e.postData.contents);
    const tipo    = data.tipo    || "";
    const vehiculo = data.vehiculo || "";
    const litros  = parseFloat(data.litros) || 0;
    const oper    = data.oper    || "";
    const obs     = data.observaciones || "";

    // Timestamp en zona horaria de España
    const now = new Date();

    // Añadir fila: Fecha y hora | Tipo | Litros | Vehiculo | Albarán | Cliente | Oper | Km o H | observaciones
    sheet.appendRow([now, tipo, litros, vehiculo, "", "", oper, "", obs]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Para leer el nivel actual del depósito
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const resumen = ss.getSheetByName(RESUMEN_SHEET);
    // El nivel actual está en B1 (celda "Litros actuales")
    const nivel = resumen.getRange("B1").getValue();

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, nivel: nivel, max: CAPACIDAD_MAX }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
