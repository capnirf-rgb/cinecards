// NAVIPUB — datos verificados el 2026-12-09.
// Regla del Plan Maestro: no inventar números. Cada producto lleva la página donde se comprobó.
// check = true → el número existe, pero falta confirmar que corresponde a esta zona o volumen.
// Las ediciones no se guardan: cambian con frecuencia. Confírmalas en el catálogo NP131 o con el distribuidor.

export const VERIFIED_ON = '2026-12-09'

export type RegionId = 'GOM' | 'FLA' | 'NATL' | 'CAN' | 'IBW' | 'BIS' | 'CHW' | 'DOV' | 'NSE'
export interface Region { id: RegionId; es: string; en: string }
export const REGIONS: Region[] = [
  { id: 'GOM', es: 'Golfo de México', en: 'Gulf of Mexico' },
  { id: 'FLA', es: 'Estrecho de Florida', en: 'Straits of Florida' },
  { id: 'NATL', es: 'Atlántico Norte (travesía oceánica)', en: 'North Atlantic (ocean passage)' },
  { id: 'CAN', es: 'Islas Canarias', en: 'Canary Islands' },
  { id: 'IBW', es: 'Costa oeste de Portugal y España', en: 'West coasts of Portugal and Spain' },
  { id: 'BIS', es: 'Golfo de Vizcaya y Ouessant', en: 'Bay of Biscay and Ushant' },
  { id: 'CHW', es: 'Canal de la Mancha', en: 'English Channel' },
  { id: 'DOV', es: 'Estrecho de Dover', en: 'Dover Strait' },
  { id: 'NSE', es: 'Mar del Norte sur (Países Bajos)', en: 'Southern North Sea (Netherlands)' },
]

export interface Port { id: string; name: string; country: string; locode: string; lat: number; lon: number; region: RegionId; us?: boolean }
// Coordenadas de la entrada del puerto (aproximadas, para planificación).
export const PORTS: Port[] = [
  { id: 'veracruz', name: 'Veracruz', country: 'México', locode: 'MX VER', lat: 19.21, lon: -96.13, region: 'GOM' },
  { id: 'houston', name: 'Houston (Galveston Bay Entrance)', country: 'EE. UU.', locode: 'US HOU', lat: 29.33, lon: -94.70, region: 'GOM', us: true },
  { id: 'laspalmas', name: 'Las Palmas de Gran Canaria', country: 'España', locode: 'ES LPA', lat: 28.14, lon: -15.40, region: 'CAN' },
  { id: 'rotterdam', name: 'Rotterdam (Maasmond)', country: 'Países Bajos', locode: 'NL RTM', lat: 51.98, lon: 4.05, region: 'NSE' },
]

// Conexiones entre zonas y puntos de paso aproximados (para estimar la distancia).
export const EDGES: { a: RegionId; b: RegionId; via: [number, number][] }[] = [
  { a: 'GOM', b: 'FLA', via: [[23.6, -88.0], [24.1, -83.5]] },
  { a: 'FLA', b: 'NATL', via: [[25.5, -79.9], [28.0, -79.6]] },
  { a: 'NATL', b: 'CAN', via: [[28.8, -16.2]] },
  { a: 'CAN', b: 'IBW', via: [[36.8, -10.0]] },
  { a: 'IBW', b: 'BIS', via: [[43.3, -9.9]] },
  { a: 'BIS', b: 'CHW', via: [[48.7, -5.7]] },
  { a: 'CHW', b: 'DOV', via: [[50.5, 0.3]] },
  { a: 'DOV', b: 'NSE', via: [[51.4, 2.0]] },
]

export type Kind = 'paper' | 'sd' | 'all' | 'alrs' | 'tides' | 'routeing' | 'general' | 'us'
export interface Product {
  id: string; kind: Kind; number: string; title: string; issuer: string
  scale?: string; regions?: RegionId[]; ports?: string[]; always?: boolean; usOnly?: boolean
  level: 'req' | 'rec'; check?: boolean; note?: { es: string; en: string }
  url: string; source: string
}

const AM = 'AM Nautical (distribuidor)', IMR = 'Imray (distribuidor)', MD = 'MD Nautical (distribuidor)', UKHO = 'ADMIRALTY / UKHO (oficial)'

export const PRODUCTS: Product[] = [
  // ── Cartas de papel ADMIRALTY ──
  { id: 'c375', kind: 'paper', number: 'BA 375', title: 'Mexico – East Coast, Approaches to Veracruz', issuer: 'UKHO', scale: '1:50 000 (Veracruz 1:12 500)', ports: ['veracruz'], level: 'req',
    url: 'https://www.amnautical.com/products/british-admiralty-nautical-chart-375-mexico-east-coast-approaches-to-veracruz', source: AM },
  { id: 'c376', kind: 'paper', number: 'BA 376', title: 'Mexico – East Coast, Veracruz to Altamira', issuer: 'UKHO', ports: ['veracruz'], level: 'rec',
    note: { es: 'Costa al norte de Veracruz. Útil si sales hacia el norte o el noreste.', en: 'Coast north of Veracruz. Useful when leaving northwards or north-eastwards.' },
    url: 'https://www.amnautical.com/collections/ukho-approach-charts/products/british-admiralty-nautical-chart-376-veracruz', source: AM },
  { id: 'c4401', kind: 'paper', number: 'BA 4401', title: 'Gulf of Mexico', issuer: 'UKHO', regions: ['GOM'], level: 'req',
    url: 'https://www.amnautical.com/collections/all/products/british-admiralty-nautical-chart-4401-gulf-of-mexico', source: AM },
  { id: 'c2863', kind: 'paper', number: 'BA 2863', title: 'United States – Bahamas – Cuba, Straits of Florida', issuer: 'UKHO', regions: ['FLA'], level: 'req',
    url: 'https://www.amnautical.com/collections/nautical-charts/products/british-admiralty-nautical-chart-2863-united-states-bahamas-cuba-straits-of-florida', source: AM },
  { id: 'c4013', kind: 'paper', number: 'BA 4013', title: 'North Atlantic Ocean, Western Part', issuer: 'UKHO', scale: '1:10 000 000', regions: ['NATL'], level: 'req',
    url: 'https://mdnautical.com/v-arctic-regions/9445-ba-4013-north-atlantic-ocean-western-part.html', source: MD },
  { id: 'c4014', kind: 'paper', number: 'BA 4014', title: 'North Atlantic Ocean, Eastern Part', issuer: 'UKHO', scale: '1:10 000 000', regions: ['NATL'], level: 'req',
    url: 'https://www.amnautical.com/products/british-admiralty-nautical-chart-4014-north-atlantic-ocean-eastern-part', source: AM },
  { id: 'c4012', kind: 'paper', number: 'BA 4012', title: 'North Atlantic Ocean, Southern Part', issuer: 'UKHO', scale: '1:10 000 000', regions: ['NATL'], level: 'rec', check: true,
    note: { es: 'Confirma sus límites: puede cubrir la travesía en una sola hoja.', en: 'Confirm its limits: it may cover the passage on a single sheet.' },
    url: 'https://www.mdnautical.com/np131-admiralty-catalog-a/9444-british-admiralty-nautical-chart-4012-north-atlantic-oceansouthern-part.html', source: MD },
  { id: 'c4104', kind: 'paper', number: 'BA 4104', title: 'Lisboa to Freetown', issuer: 'UKHO', scale: '1:3 500 000', regions: ['CAN', 'IBW'], level: 'req',
    url: 'https://www.amnautical.com/products/british-admiralty-nautical-chart-4104-lisboa-to-freetown', source: AM },
  { id: 'c4103', kind: 'paper', number: 'BA 4103', title: 'North Atlantic Ocean, English Channel to the Strait of Gibraltar and the Arquipélago dos Açores', issuer: 'UKHO', regions: ['IBW', 'BIS'], level: 'req',
    url: 'https://www.amnautical.com/collections/all/products/british-admiralty-nautical-chart-4103-north-atlantic-ocean-english-channel-to-the-strait-of-gibraltar-and-the-arquipelago-dos-acores', source: AM },
  { id: 'c1856', kind: 'paper', number: 'BA 1856', title: 'Islas Canarias, Gran Canaria, Approaches to Puerto de la Luz (Las Palmas)', issuer: 'UKHO', ports: ['laspalmas'], level: 'req',
    url: 'https://www.amnautical.com/products/british-admiralty-nautical-chart-1856-approaches-to-puerto-de-la-luz-las-palmas', source: AM },
  { id: 'c1861', kind: 'paper', number: 'BA 1861', title: 'Islas Canarias, Gran Canaria to El Hierro', issuer: 'UKHO', ports: ['laspalmas'], level: 'rec',
    url: 'https://mdnautical.com/amp/product/e-biscay-iberian-pen-morocco-canaries-madeira-arquipel/7813-british-admiralty-nautical-chart-1869-gran-canaria-to-hierro.amphtml', source: MD,
    note: { es: 'Sustituye a la antigua BA 1869.', en: 'Replaces the former BA 1869.' } },
  { id: 'c2655', kind: 'paper', number: 'BA 2655', title: 'English Channel, Western Entrance', issuer: 'UKHO', scale: '1:325 000', regions: ['CHW'], level: 'req',
    url: 'https://www.amnautical.com/collections/all/products/british-admiralty-nautical-chart-2655-english-channel-western-entrance', source: AM },
  { id: 'c2656', kind: 'paper', number: 'BA 2656', title: 'English Channel, Central Part', issuer: 'UKHO', scale: '1:325 000', regions: ['CHW'], level: 'req',
    url: 'https://amnautical.com/collections/british-admiralty-nautical-charts/english-channel?page=2', source: AM },
  { id: 'c2675', kind: 'paper', number: 'BA 2675', title: 'English Channel', issuer: 'UKHO', scale: '1:500 000', regions: ['CHW'], level: 'rec',
    url: 'https://www.landfallnavigation.com/british-admiralty-2675-english-channel.html', source: 'Landfall Navigation (distribuidor)' },
  { id: 'c1892', kind: 'paper', number: 'BA 1892', title: 'English Channel, Dover Strait, Western Part', issuer: 'UKHO', regions: ['DOV'], level: 'req',
    url: 'https://www.amnautical.com/collections/ukho-approach-charts/products/british-admiralty-nautical-chart-1892-dover-strait-western-part', source: AM },
  { id: 'c1406', kind: 'paper', number: 'BA 1406', title: 'Dover and Calais to Orford Ness and Scheveningen', issuer: 'UKHO', scale: '1:250 000', regions: ['DOV', 'NSE'], level: 'req',
    url: 'https://www.mdnautical.com/amp/product/b3-irish-sea-east-england/7426-british-admiralty-nautical-chart-1406-dover-and-calais-to-orford-ness-and-scheveningen.amphtml', source: MD },
  { id: 'c122', kind: 'paper', number: 'BA 122', title: 'Approaches to Europoort and Hoek van Holland', issuer: 'UKHO', scale: '1:50 000', ports: ['rotterdam'], level: 'req',
    url: 'https://store.imray.com/products/admiralty-chart-122-approaches-to-europoort-and-hoek-van-holland-ac122', source: IMR },
  { id: 'c207', kind: 'paper', number: 'BA 207', title: 'Hoek van Holland to Vlaardingen (Part A Nieuwe Waterweg and Europoort, Part B)', issuer: 'UKHO', scale: '1:20 000', ports: ['rotterdam'], level: 'req',
    url: 'https://store.imray.com/products/admiralty-chart-207-hoek-van-holland-to-vlaardingen-part-a-nieuwe-waterweg-and-europoort-ac207', source: IMR },

  // ── Sailing Directions (derroteros) ──
  { id: 'np69a', kind: 'sd', number: 'NP69A', title: 'East Coasts of Central America and Gulf of Mexico Pilot', issuer: 'UKHO', regions: ['GOM'], level: 'req',
    url: 'https://www.amnautical.com/collections/british-admiralty-nautical-publications/products/admiralty-sailing-directions-np69a-2020', source: AM },
  { id: 'np70', kind: 'sd', number: 'NP70', title: 'West Indies Pilot, Volume 1', issuer: 'UKHO', regions: ['FLA'], level: 'req',
    note: { es: 'Incluye el estrecho de Florida y los cayos.', en: 'Includes the Florida Strait and Cays.' },
    url: 'https://www.amnautical.com/products/ba-sailing-directions-np70-west-indies-pilot-vol-1', source: AM },
  { id: 'np1', kind: 'sd', number: 'NP1', title: 'Africa Pilot, Volume 1', issuer: 'UKHO', regions: ['CAN'], level: 'req', check: true,
    note: { es: 'Confirma que incluye las Islas Canarias.', en: 'Confirm that it covers the Canary Islands.' },
    url: 'https://assets.admiralty.co.uk/public/documents/2023-01/Current%20SD%20status%2004_23.pdf', source: UKHO },
  { id: 'np67', kind: 'sd', number: 'NP67', title: 'West Coasts of Spain and Portugal Pilot', issuer: 'UKHO', regions: ['IBW'], level: 'req',
    note: { es: 'De Cabo Ortegal a Gibraltar, más las Azores.', en: 'Cabo Ortegal to Gibraltar, plus the Azores.' },
    url: 'https://store.imray.com/collections/admiralty-sailing-directions/products/np67-west-coasts-of-spain-and-portugal-pilot-abnp067', source: IMR },
  { id: 'np22', kind: 'sd', number: 'NP22', title: 'Bay of Biscay Pilot', issuer: 'UKHO', regions: ['BIS'], level: 'rec',
    note: { es: 'Recomendado si la derrota se acerca a la costa del golfo de Vizcaya.', en: 'Recommended if the track closes the Biscay coast.' },
    url: 'https://www.amnautical.com/collections/british-admiralty-nautical-publications/admiralty-sailing-directions-pilots', source: AM },
  { id: 'np27', kind: 'sd', number: 'NP27', title: 'Channel Pilot', issuer: 'UKHO', regions: ['CHW', 'BIS'], level: 'req',
    url: 'https://www.amnautical.com/collections/british-admiralty-nautical-publications/admiralty-sailing-directions-pilots', source: AM },
  { id: 'np28', kind: 'sd', number: 'NP28', title: 'Dover Strait Pilot', issuer: 'UKHO', regions: ['DOV', 'NSE'], level: 'req',
    note: { es: 'Llega hasta Scheveningen, así que incluye Hoek van Holland y Rotterdam.', en: 'Extends to Scheveningen, so it includes Hoek van Holland and Rotterdam.' },
    url: 'https://store.imray.com/collections/admiralty-sailing-directions/products/np28-dover-strait-pilot-abnp028', source: IMR },

  // ── List of Lights (libro de faros) ──
  { id: 'np82', kind: 'all', number: 'NP82 (Vol. J)', title: 'List of Lights and Fog Signals – Western Side of North Atlantic Ocean', issuer: 'UKHO', regions: ['GOM', 'FLA'], level: 'req',
    note: { es: 'De Maine a Cabo Orange, con el golfo de México y el Caribe.', en: 'Maine to Cabo Orange, including the Gulf of Mexico and Caribbean.' },
    url: 'https://www.amnautical.com/products/admiralty-list-of-lights-np82', source: AM },
  { id: 'np77', kind: 'all', number: 'NP77 (Vol. D)', title: 'List of Lights and Fog Signals – Eastern Side of Atlantic Ocean', issuer: 'UKHO', regions: ['CAN', 'IBW', 'BIS'], level: 'req', check: true,
    note: { es: 'Confirma en la tabla «Limits of Volumes» qué tramo de la costa francesa del golfo de Vizcaya incluye.', en: 'Check the “Limits of Volumes” table for which part of the French Biscay coast it covers.' },
    url: 'https://elcome.com/?p=12927', source: 'Elcome (distribuidor)' },
  { id: 'np74', kind: 'all', number: 'NP74 (Vol. A)', title: 'List of Lights and Fog Signals – British Isles and North Coast of France', issuer: 'UKHO', regions: ['CHW', 'DOV'], level: 'req',
    url: 'https://store.imray.com/products/np74-vol-a-admiralty-list-of-lights-and-fog-signals-british-isles-northern-france-abnp074', source: IMR },
  { id: 'np75', kind: 'all', number: 'NP75 (Vol. B)', title: 'List of Lights and Fog Signals – Southern and Eastern Sides of the North Sea', issuer: 'UKHO', regions: ['NSE'], level: 'req',
    url: 'https://www.amnautical.com/collections/united-kingdom-hydrographic-office/admiralty-list-of-lights-and-fog-signals', source: AM },

  // ── ADMIRALTY List of Radio Signals ──
  { id: 'np281', kind: 'alrs', number: 'NP281 (1) y (2)', title: 'ALRS Vol. 1 – Maritime Radio Stations (Part 1 Europe, Africa, Asia; Part 2 Americas, Far East, Oceania)', issuer: 'UKHO', always: true, level: 'req',
    note: { es: 'Esta ruta une América y Europa: hacen falta las dos partes.', en: 'This route joins the Americas and Europe: both parts are needed.' },
    url: 'https://admiralty.co.uk/publications/paper-publications/admiralty-list-of-radio-signals', source: UKHO },
  { id: 'np282', kind: 'alrs', number: 'NP282 (1) y (2)', title: 'ALRS Vol. 2 – Radio Aids to Navigation, Satellite Navigation Systems, Legal Time, Radio Time Signals', issuer: 'UKHO', always: true, level: 'req', check: true,
    note: { es: 'Confirma qué parte cubre cada zona.', en: 'Confirm which part covers each area.' },
    url: 'https://admiralty.co.uk/publications/paper-publications/admiralty-list-of-radio-signals', source: UKHO },
  { id: 'np283', kind: 'alrs', number: 'NP283 (1) y (2)', title: 'ALRS Vol. 3 – Maritime Safety Information Services', issuer: 'UKHO', always: true, level: 'req', check: true,
    note: { es: 'Confirma qué parte cubre cada zona.', en: 'Confirm which part covers each area.' },
    url: 'https://admiralty.co.uk/publications/paper-publications/admiralty-list-of-radio-signals', source: UKHO },
  { id: 'np285', kind: 'alrs', number: 'NP285', title: 'ALRS Vol. 5 – Global Maritime Distress and Safety System (GMDSS)', issuer: 'UKHO', always: true, level: 'req',
    url: 'https://admiralty.co.uk/publications/paper-publications/admiralty-list-of-radio-signals', source: UKHO },
  { id: 'np286-7', kind: 'alrs', number: 'NP286 (7)', title: 'ALRS Vol. 6 Part 7 – Pilot Services, VTS and Port Operations: Central and South America and the Caribbean', issuer: 'UKHO', regions: ['GOM'], level: 'req', check: true,
    note: { es: 'Confirma que incluye los puertos de México (podría estar en la parte de Norteamérica).', en: 'Confirm it includes Mexican ports (they might be in the North America part).' },
    url: 'https://elcome.com/?p=12957', source: 'Elcome (distribuidor)' },
  { id: 'np286-2', kind: 'alrs', number: 'NP286 (2)', title: 'ALRS Vol. 6 Part 2 – Pilot Services, VTS and Port Operations: Europe (excluding UK, Ireland, Channel Ports and Mediterranean)', issuer: 'UKHO', ports: ['laspalmas', 'rotterdam'], level: 'req', check: true,
    note: { es: 'Rotterdam podría estar en la parte 1 («European Channel Ports») y Canarias en la parte 8 (África). Confirma.', en: 'Rotterdam might be in Part 1 (“European Channel Ports”) and the Canaries in Part 8 (Africa). Confirm.' },
    url: 'https://www.amnautical.com/collections/radio-signals/admiralty-list-of-radio-signals-vol-6', source: AM },

  // ── Mareas ──
  { id: 'np201a', kind: 'tides', number: 'NP201A', title: 'ADMIRALTY Tide Tables Vol. 1A – English Channel to River Humber (European Channel Ports)', issuer: 'UKHO', ports: ['rotterdam'], level: 'req', check: true,
    note: { es: 'Confirma que incluye Hoek van Holland en el índice de puertos.', en: 'Confirm Hoek van Holland is in the port index.' },
    url: 'https://store.imray.com/products/np201a-24-admiralty-tide-tables-vol-1a-english-channel-to-river-humber-copy', source: IMR },
  { id: 'np202', kind: 'tides', number: 'NP202', title: 'ADMIRALTY Tide Tables Vol. 2 – North Atlantic Ocean and Arctic Regions', issuer: 'UKHO', ports: ['veracruz', 'houston'], level: 'req', check: true,
    note: { es: 'Confirma que incluye Veracruz en el índice de puertos.', en: 'Confirm Veracruz is in the port index.' },
    url: 'https://www.amnautical.com/collections/admiralty-tide-tables', source: AM },
  { id: 'np208', kind: 'tides', number: 'NP208', title: 'ADMIRALTY Tide Tables Vol. 8 – South East Atlantic Ocean, West Africa and Mediterranean', issuer: 'UKHO', ports: ['laspalmas'], level: 'req', check: true,
    note: { es: 'Confirma que incluye Las Palmas en el índice de puertos.', en: 'Confirm Las Palmas is in the port index.' },
    url: 'https://www.amnautical.com/collections/admiralty-tide-tables', source: AM },

  // ── Routeing ──
  { id: 'r5124', kind: 'routeing', number: 'BA 5124 (1–12)', title: 'Routeing Chart – North Atlantic Ocean (one sheet per month)', issuer: 'UKHO', scale: '1:20 000 000', regions: ['NATL'], level: 'req',
    note: { es: 'Pide la hoja del mes de la travesía, p. ej. 5124(8) para agosto.', en: 'Order the sheet for the month of the passage, e.g. 5124(8) for August.' },
    url: 'https://www.amnautical.com/collections/all/products/ba-chart-5124-12-routeing-chart-n-atlantic-december', source: AM },
  { id: 'r5520', kind: 'routeing', number: 'BA 5520', title: "Mariners' Routeing Guide – Gulf of Mexico", issuer: 'UKHO', scale: '1:1 000 000', regions: ['GOM'], level: 'rec',
    url: 'https://mdnautical.com/admiralty-mariners-routeing-guides/20649-british-admiralty-nautical-chart-5503-mariners-routeing-guide.html', source: MD },

  // ── Generales ──
  { id: 'np136', kind: 'general', number: 'NP136 (1)', title: 'Ocean Passages for the World – Atlantic Ocean', issuer: 'UKHO', regions: ['NATL'], level: 'req',
    url: 'https://www.admiralty.co.uk/publications/publications-and-reference-guides/ocean-passages-for-the-world', source: UKHO },
  { id: 'np131', kind: 'general', number: 'NP131', title: 'Catalogue of ADMIRALTY Charts and Publications', issuer: 'UKHO', always: true, level: 'req',
    note: { es: 'Úsalo para confirmar ediciones vigentes antes de pedir.', en: 'Use it to confirm current editions before ordering.' },
    url: 'https://www.admiralty.co.uk/publications/publications-and-reference-guides/general-publications-and-reference-guides', source: UKHO },
  { id: 'np100', kind: 'general', number: 'NP100', title: "The Mariner's Handbook", issuer: 'UKHO', always: true, level: 'rec',
    url: 'https://www.admiralty.co.uk/publications/publications-and-reference-guides/admiralty-mariners-handbook', source: UKHO },
  { id: 'np5011', kind: 'general', number: 'NP5011', title: 'Symbols and Abbreviations used on ADMIRALTY Paper Charts', issuer: 'UKHO', always: true, level: 'rec',
    url: 'https://discover.admiralty.co.uk/publications/publications-and-reference-guides/general-publications-and-reference-guides', source: UKHO },

  // ── Estados Unidos (solo si la ruta toca un puerto de EE. UU.) ──
  { id: 'cfr164', kind: 'us', number: '33 CFR 164.33', title: 'Navigation Safety Regulations – Charts and publications required on board', issuer: 'USCG / eCFR', usOnly: true, level: 'req', check: true,
    note: { es: 'Exige cartas, Coast Pilot, Light List, tablas de mareas y corrientes y avisos a los navegantes vigentes.', en: 'Requires current charts, Coast Pilot, Light List, tide and current tables and notices to mariners.' },
    url: 'https://www.ecfr.gov/current/title-33/chapter-I/subchapter-P/part-164/subpart-A/section-164.33', source: 'eCFR (oficial)' },
  { id: 'cfr160', kind: 'us', number: '33 CFR 160, Subpart C', title: 'Notification of Arrival, Hazardous Conditions, and Certain Dangerous Cargoes', issuer: 'USCG / eCFR', usOnly: true, level: 'req', check: true,
    url: 'https://www.ecfr.gov/current/title-33/chapter-I/subchapter-P/part-160/subpart-C', source: 'eCFR (oficial)' },
  { id: 'cp5', kind: 'us', number: 'U.S. Coast Pilot 5', title: 'Gulf of Mexico, Puerto Rico and U.S. Virgin Islands', issuer: 'NOAA', usOnly: true, level: 'req', check: true,
    url: 'https://nauticalcharts.noaa.gov/publications/coast-pilot/index.html', source: 'NOAA (oficial)' },
  { id: 'll4', kind: 'us', number: 'USCG Light List Vol. IV', title: 'Gulf of Mexico', issuer: 'USCG', usOnly: true, level: 'req', check: true,
    url: 'https://www.navcen.uscg.gov/light-list', source: 'USCG NAVCEN (oficial)' },
]

// Lo que falta: zonas donde aún no hay número verificado. Se muestran como pendientes, nunca se inventan.
export const GAPS: { regions?: RegionId[]; ports?: string[]; es: string; en: string }[] = [
  { regions: ['IBW'], es: 'Carta costera del dispositivo de separación de tráfico de Finisterre', en: 'Coastal chart of the Off Finisterre traffic separation scheme' },
  { regions: ['BIS'], es: 'Carta costera del dispositivo de separación de tráfico de Ouessant', en: 'Coastal chart of the Off Ushant traffic separation scheme' },
  { regions: ['DOV'], es: 'Carta del estrecho de Dover, parte este', en: 'Dover Strait, Eastern Part chart' },
  { ports: ['houston'], es: 'Cartas NOAA y ADMIRALTY de Galveston Bay y del Houston Ship Channel', en: 'NOAA and ADMIRALTY charts of Galveston Bay and the Houston Ship Channel' },
]
