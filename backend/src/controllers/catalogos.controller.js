import { CATALOGOS } from '../config/catalogos.js';

/**
 * Returns domain catalogs with value/label pairs for frontend filters and selects.
 */
export function getCatalogos(_req, res) {
  res.json({ data: CATALOGOS });
}
