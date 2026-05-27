import type { CatalogDevice } from '../types/rack';

export const DEVICE_CATALOG: CatalogDevice[] = [
  { id: 'dev-sw-1', name: 'Switch Core', type: 'switch', units: 1, color: '#3b82f6' },
  { id: 'dev-fw-1', name: 'Firewall', type: 'firewall', units: 1, color: '#ef4444' },
  { id: 'dev-pp-1', name: 'Patch Panel', type: 'patch_panel', units: 1, color: '#eab308' },
  { id: 'dev-rt-1', name: 'Router', type: 'router', units: 1, color: '#22c55e' },
  { id: 'dev-st-1', name: 'Storage Array', type: 'storage', units: 2, color: '#8b5cf6' },
  { id: 'dev-up-1', name: 'UPS System', type: 'ups', units: 3, color: '#f97316' },
];
