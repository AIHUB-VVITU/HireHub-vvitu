import { QA_PHASE1_CATALOG } from './qaPhase1Catalog.js';
import { QA_PHASE2_CATALOG } from './qaPhase2Catalog.js';

export function getCatalogEntry(qaId) {
  return QA_PHASE1_CATALOG[qaId] || QA_PHASE2_CATALOG[qaId] || null;
}

export { QA_PHASE1_CATALOG, QA_PHASE2_CATALOG };
