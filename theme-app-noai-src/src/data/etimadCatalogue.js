// Sample of the Etimad E-Market catalogue the app searches. In production the
// catalogue (product name, details, value, supplier and more) is copied from
// Etimad once a week; every match says which weekly copy it came from.
export const CATALOGUE_AS_OF = '7 Dec 2026';
export const CATALOGUE_NOTE = `Etimad catalogue as of ${CATALOGUE_AS_OF} · refreshed weekly`;

export const CATALOGUE = [
  { id: 'ET-LP-5450', words: ['laptop', 'notebook'], name: 'Dell Latitude 5450 laptop', details: 'Intel Core i7, 16 GB RAM, 512 GB SSD, 14" display, 3-year warranty', value: 4650, unit: 'Each', supplier: 'Al-Falak Electronics' },
  { id: 'ET-DT-7020', words: ['desktop', 'workstation'], name: 'HP Elite Tower 800 G9 desktop', details: 'Intel Core i7, 16 GB RAM, 512 GB SSD, 3-year warranty', value: 3900, unit: 'Each', supplier: 'Saudi Business Machines' },
  { id: 'ET-MN-2723', words: ['monitor', 'display', 'screen'], name: 'Dell P2723D 27" monitor', details: 'QHD 2560×1440, height adjustable, USB-C', value: 1450, unit: 'Each', supplier: 'Al-Falak Electronics' },
  { id: 'ET-PR-M480', words: ['printer', 'toner'], name: 'HP LaserJet Enterprise M480 printer', details: 'Colour, duplex, network, toner included', value: 5200, unit: 'Each', supplier: 'Al-Jazirah Office Solutions' },
  { id: 'ET-NW-9300', words: ['switch'], name: 'Cisco Catalyst 9300 48-port switch', details: '48 × 1G PoE+, 4 × 10G uplinks, 5-year support', value: 38500, unit: 'Each', supplier: 'Saudi Business Machines' },
  { id: 'ET-NW-ISR', words: ['router', 'firewall'], name: 'Cisco ISR 4451 router', details: 'Enterprise branch router, 3-year support', value: 41200, unit: 'Each', supplier: 'Saudi Business Machines' },
  { id: 'ET-SV-R760', words: ['server'], name: 'Dell PowerEdge R760 rack server', details: '2 × Xeon Silver, 256 GB RAM, 8 × 1.92 TB SSD, 5-year support', value: 96000, unit: 'Each', supplier: 'Al-Falak Electronics' },
  { id: 'ET-ST-PS', words: ['storage', 'backup', 'san', 'nas'], name: 'Dell PowerStore 1200T storage', details: '50 TB usable, all-flash, 5-year support', value: 410000, unit: 'Each', supplier: 'Al-Falak Electronics' },
  { id: 'ET-SW-M365', words: ['license', 'licence', 'subscription', 'microsoft', 'office'], name: 'Microsoft 365 E3 — annual licence', details: 'Per user per year, includes Office apps, Exchange, Teams', value: 1380, unit: 'User / year', supplier: 'Saudi Business Machines' },
  { id: 'ET-SW-ACC1', words: ['adobe', 'creative', 'software'], name: 'Adobe Creative Cloud — annual licence', details: 'All apps, per named user per year', value: 3100, unit: 'User / year', supplier: 'Saudi Business Machines' },
  { id: 'ET-FN-CH01', words: ['chair', 'seating', 'furniture'], name: 'Ergonomic task chair', details: 'Mesh back, adjustable arms and lumbar support, 5-year warranty', value: 1250, unit: 'Each', supplier: 'Rafal Office Furniture' },
  { id: 'ET-FN-DK01', words: ['desk', 'workstation desk', 'table'], name: 'Height-adjustable desk 160 × 80 cm', details: 'Electric, dual motor, memory presets', value: 2350, unit: 'Each', supplier: 'Rafal Office Furniture' },
  { id: 'ET-SP-A4', words: ['paper', 'supplies', 'stationery'], name: 'A4 copy paper 80 gsm', details: 'Box of 5 reams', value: 95, unit: 'Box', supplier: 'Al-Jazirah Office Solutions' },
  { id: 'ET-DV-IPD', words: ['tablet', 'ipad', 'device'], name: 'Apple iPad 10.9" Wi-Fi 256 GB', details: 'With case and 2-year warranty', value: 2400, unit: 'Each', supplier: 'Al-Falak Electronics' },
  { id: 'ET-HW-UPS', words: ['ups', 'hardware', 'equipment'], name: 'APC Smart-UPS 3000 VA', details: 'Rack mount, 3-year warranty', value: 7800, unit: 'Each', supplier: 'Saudi Business Machines' },
];

const norm = (s) => String(s || '').toLowerCase();

/** Search the catalogue by item name first, then by the description. Returns the best product or null. */
export function searchCatalogue(name, details = '') {
  const n = norm(name), d = norm(details);
  const hit = (txt) => CATALOGUE.find((p) => p.words.some((w) => new RegExp(`\\b${w}`).test(txt)));
  return hit(n) || hit(d) || null;
}
