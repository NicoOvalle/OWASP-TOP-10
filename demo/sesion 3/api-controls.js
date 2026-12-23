'use strict';

class ControlPendingError extends Error {}

function parseInvoiceId(value) {
  
  if (typeof value !== 'string') return null;
  if (!/^[1-9][0-9]{0,3}$/.test(value)) return null;
  return Number(value);
}

const INVOICE_SQL =
  'SELECT id, amount_cents AS amountCents FROM invoices WHERE id = ? AND owner = ?';

function findInvoice(db, id, principal) {
  
  const row = db.prepare(INVOICE_SQL).get(id, principal);
  if (!row) return null;
  return { id: row.id, amountCents: row.amountCents };
}

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u;

function parseProfileUpdate(body) {
  // Acepta un objeto con la única propiedad nombre. Rechaza tipos y campos extra.
  // Recorta el nombre y valida de 1 a 60 caracteres y los separadores internos.
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== 'nombre') return null;
  if (typeof body.nombre !== 'string') return null;
  const nombre = body.nombre.trim();
  if (nombre.length < 1 || nombre.length > 60) return null;
  if (!NAME_PATTERN.test(nombre)) return null;
  return { nombre };
}

const SAFE_CODES = new Set(['SQLITE_BUSY', 'SQLITE_LOCKED', 'SQLITE_READONLY', 'SQLITE_IOERR']);
const GENERIC_CODE = 'UNEXPECTED_ERROR';

function logUnexpectedError(logError, ref, operation, error) {

  const code =
    typeof error?.code === 'string' && SAFE_CODES.has(error.code)
      ? error.code
      : GENERIC_CODE;
  logError({ ref, operation, code });
}

module.exports = {
  ControlPendingError,
  parseInvoiceId,
  findInvoice,
  parseProfileUpdate,
  logUnexpectedError,
};

// Skills framework by: INDESAP SAS V1.0.0