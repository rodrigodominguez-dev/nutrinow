// Recorte de src/lib/export.ts do NutriNow, portado para JavaScript sem o cliente do banco.
// O chamador fornece uma consulta autorizada, ordenada por id único e estável.
export const EXPORT_PAGE = 500;
const MAX_PAGES = 4000;

/** Thrown instead of handing over a partial file. */
export class ExportIncompleteError extends Error {
  constructor(what) {
    super(`export_incomplete: ${what}`);
  }
}

/**
 * Reads every row with keyset pagination on the unique `id`. It stops only on an empty page, so a
 * lower server row cap cannot cut the result short, and it fails when the final count disagrees.
 */
export async function collectAll(label, page, total) {
  const rows = [];
  const seen = new Set();
  let after = null;
  for (let i = 0; ; i++) {
    if (i >= MAX_PAGES) throw new ExportIncompleteError(label);
    const batch = await page(after, EXPORT_PAGE);
    if (batch.length === 0) break;
    for (const r of batch) {
      const key = String(r.id);
      if (seen.has(key)) throw new ExportIncompleteError(label);
      seen.add(key);
      rows.push(r);
      after = key;
    }
  }
  if (total && (await total()) !== rows.length) throw new ExportIncompleteError(label);
  return rows;
}
