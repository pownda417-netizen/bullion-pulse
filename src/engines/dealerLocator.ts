import { sanitizeHttpUrl } from '../utils/security';

export type DealerTier = 'verified_desk' | 'bullion' | 'costco' | 'gold_jewelry' | 'pawn';

export interface DealerLocation {
  lat: number;
  lon: number;
  label: string;
}

export interface LocalDealer {
  id: string;
  name: string;
  tier: DealerTier;
  categoryLabel: string;
  lat: number;
  lon: number;
  distanceMi: number;
  distanceKm: number;
  bearing: string;
  address: string;
  phone: string | null;
  website: string | null;
  hours: string | null;
  mapsUrl: string;
  osmUrl: string;
}

interface VerifiedDeskSeed {
  id: string;
  name: string;
  lat: number;
  lon: number;
  address: string;
  phone?: string;
  website: string;
}

/**
 * Curated major physical brick-and-mortar bullion desks & coin exchanges across US metros & global hubs.
 * Merged seamlessly with live OpenStreetMap Photon local shop search around the user's coordinates.
 */
const VERIFIED_BULLION_DESKS: readonly VerifiedDeskSeed[] = [
  { id: 'desk-austin-rare', name: 'Austin Rare Coins & Bullion', lat: 30.3915, lon: -97.7466, address: '10435 Burnet Rd, Austin, TX 78758', phone: '+1 (800) 928-6468', website: 'https://www.austincoins.com' },
  { id: 'desk-cap-coin-atx', name: 'Capital Coin & Bullion', lat: 30.3672, lon: -97.7285, address: '8868 Research Blvd, Austin, TX 78758', phone: '+1 (512) 451-5055', website: 'https://www.capitalcoinbullion.com' },
  { id: 'desk-tx-pm', name: 'Texas Precious Metals', lat: 29.4316, lon: -97.1705, address: '959 State Hwy 95 N, Shiner, TX 77984', phone: '+1 (361) 594-3624', website: 'https://www.texmetals.com' },
  { id: 'desk-dgse', name: 'Dallas Gold & Silver Exchange', lat: 32.9277, lon: -96.8391, address: '2817 Forest Ln, Dallas, TX 75234', phone: '+1 (972) 484-3662', website: 'https://www.dgse.com' },
  { id: 'desk-jm-bullion', name: 'JM Bullion (HQ)', lat: 32.7831, lon: -96.8017, address: '11700 Preston Rd, Dallas, TX 75230', phone: '+1 (800) 276-6508', website: 'https://www.jmbullion.com' },
  { id: 'desk-hero', name: 'Hero Bullion', lat: 33.1801, lon: -96.4980, address: 'Princeton, TX 75407', phone: '+1 (214) 210-0806', website: 'https://www.herobullion.com' },
  { id: 'desk-houston-num', name: 'Houston Numismatic Exchange', lat: 29.7186, lon: -95.4158, address: '2486 Times Blvd, Houston, TX 77005', phone: '+1 (713) 528-2135', website: 'https://www.houstoncoin.com' },
  { id: 'desk-bullion-ex', name: 'Bullion Exchanges (NYC)', lat: 40.7571, lon: -73.9804, address: '30 W 47th St, New York, NY 10036', phone: '+1 (800) 852-6884', website: 'https://bullionexchanges.com' },
  { id: 'desk-manfra-nyc', name: 'Manfra, Tordella & Brookes (MTB)', lat: 40.7580, lon: -73.9787, address: '50 W 47th St, New York, NY 10036', website: 'https://www.mtbmetals.com' },
  { id: 'desk-apmex', name: 'APMEX (HQ)', lat: 35.4689, lon: -97.5195, address: '226 Dean A McGee Ave, Oklahoma City, OK 73102', phone: '+1 (800) 375-9006', website: 'https://www.apmex.com' },
  { id: 'desk-tulsa-gs', name: 'Tulsa Gold & Silver', lat: 36.1044, lon: -95.9118, address: '6357 E 41st St, Tulsa, OK 74135', phone: '+1 (918) 664-1808', website: 'https://www.tulsacoins.com' },
  { id: 'desk-tulsa-gg', name: 'Tulsa Gold & Gems', lat: 35.9645, lon: -95.9224, address: '9014 S Yale Ave, Suite 200, Tulsa, OK 74137', phone: '+1 (918) 743-2274', website: 'https://www.tulsagold.com' },
  { id: 'desk-tulsa-cs', name: 'Tulsa Coin & Stamp', lat: 36.1197, lon: -95.9046, address: '2606 S Sheridan Rd, Suite I, Tulsa, OK 74129', phone: '+1 (918) 836-8999', website: 'https://www.google.com/maps/search/?api=1&query=Tulsa+Coin+%26+Stamp+2606+S+Sheridan+Rd+Tulsa+OK' },
  { id: 'desk-sd-bullion', name: 'SD Bullion', lat: 41.7370, lon: -83.6880, address: 'Ottawa Lake, MI 49267', phone: '+1 (800) 294-8732', website: 'https://sdbullion.com' },
  { id: 'desk-monument', name: 'Monument Metals', lat: 39.4143, lon: -77.4105, address: 'Frederick, MD 21701', phone: '+1 (800) 974-3121', website: 'https://monumentmetals.com' },
  { id: 'desk-gainesville', name: 'Gainesville Coins', lat: 28.1511, lon: -82.4615, address: '17860 N US Hwy 41, Lutz, FL 33549', phone: '+1 (813) 482-9300', website: 'https://www.gainesvillecoins.com' },
  { id: 'desk-miami-gold', name: 'Republic Metals / Miami Gold Exchange', lat: 25.7743, lon: -80.1937, address: 'Downtown Miami, FL 33131', website: 'https://findbullionprices.com' },
  { id: 'desk-chi-coin', name: 'Harlan J. Berk (Chicago Coin & Bullion)', lat: 41.8832, lon: -87.6305, address: '31 N Clark St, Chicago, IL 60602', phone: '+1 (312) 609-0016', website: 'https://www.hjbltd.com' },
  { id: 'desk-bellevue', name: 'Bellevue Rare Coins', lat: 47.6148, lon: -122.1998, address: '10500 NE 8th St, Bellevue, WA 98004', phone: '+1 (425) 454-2244', website: 'https://www.bellevuerarecoins.com' },
  { id: 'desk-la-bhpm', name: 'Beverly Hills Precious Metals', lat: 34.0674, lon: -118.4004, address: 'Beverly Hills, CA 90212', website: 'https://findbullionprices.com' },
  { id: 'desk-sf-oxbridge', name: 'Witter Coin (San Francisco)', lat: 37.7897, lon: -122.4044, address: '2299 Lombard St, San Francisco, CA 94123', phone: '+1 (415) 781-5690', website: 'https://wittercoin.com' },
  { id: 'desk-sd-coin', name: 'San Diego Coin & Bullion', lat: 32.7712, lon: -117.1319, address: '7420 Clairemont Mesa Blvd, San Diego, CA 92111', phone: '+1 (858) 569-5222', website: 'https://www.sandiegocoin.com' },
  { id: 'desk-scottsdale', name: 'Scottsdale Mint', lat: 33.4942, lon: -111.9261, address: 'Scottsdale, AZ 85251', phone: '+1 (888) 745-2279', website: 'https://www.scottsdalemint.com' },
  { id: 'desk-denver-gold', name: 'Rocky Mountain Coin (Denver)', lat: 39.7112, lon: -104.9876, address: '538 S Broadway, Denver, CO 80209', phone: '+1 (303) 777-4653', website: 'https://www.rockymountaincoin.com' },
  { id: 'desk-vegas-sahara', name: 'Sahara Coins & Precious Metals', lat: 36.1447, lon: -115.2435, address: '7175 W Sahara Ave, Las Vegas, NV 89117', phone: '+1 (702) 367-4360', website: 'https://www.saharacoins.com' },
  { id: 'desk-atlanta-gold', name: 'Atlanta Gold & Coin Buyers', lat: 33.9212, lon: -84.3374, address: '400 Perimeter Center Ter, Atlanta, GA 30346', phone: '+1 (404) 236-9744', website: 'https://www.atlantagoldandcoin.com' },
  { id: 'desk-miles-franklin', name: 'Miles Franklin Precious Metals', lat: 44.9744, lon: -93.5066, address: 'Wayzata, MN 55391', phone: '+1 (800) 822-8080', website: 'https://www.milesfranklin.com' },
  { id: 'desk-money-metals', name: 'Money Metals Exchange', lat: 43.6954, lon: -116.3540, address: 'Eagle, ID 83616', phone: '+1 (800) 800-1865', website: 'https://www.moneymetals.com' },
  { id: 'desk-kitco-mtl', name: 'Kitco Metals (Montreal)', lat: 45.5023, lon: -73.5701, address: '620 Cathcart St, Montreal, QC H3B 1M1', phone: '+1 (877) 775-4826', website: 'https://www.kitco.com' },
  { id: 'desk-sgb-calgary', name: 'Silver Gold Bull (Calgary)', lat: 51.0447, lon: -114.0719, address: 'Calgary, AB T2P 3C5', phone: '+1 (877) 646-5303', website: 'https://silvergoldbull.com' },
  { id: 'desk-border-van', name: 'Border Gold Corp (Vancouver)', lat: 49.0297, lon: -122.8012, address: 'Surrey / White Rock, BC', phone: '+1 (888) 312-2288', website: 'https://www.bordergold.com' },
  { id: 'desk-baird-lon', name: 'Baird & Co. Bullion Merchants (London)', lat: 51.5205, lon: -0.1079, address: '48 Hatton Garden, London EC1N 8EX', phone: '+44 20 7474 1000', website: 'https://www.bairdmint.com' },
  { id: 'desk-sharps-lon', name: 'Sharps Pixley (London)', lat: 51.5065, lon: -0.1394, address: '54 St James’s St, London SW1A 1JT', website: 'https://www.sharpspixley.com' },
  { id: 'desk-degussa-zur', name: 'Degussa Goldhandel (Zurich)', lat: 47.3717, lon: 8.5386, address: 'Bleicherweg 41, 8002 Zürich', website: 'https://www.degussa-goldhandel.ch' },
  { id: 'desk-bullionstar-sg', name: 'BullionStar (Singapore)', lat: 1.2877, lon: 103.8473, address: '45 New Bridge Rd, Singapore 059398', phone: '+65 6284 4653', website: 'https://www.bullionstar.com' },
  { id: 'desk-hsh-bkk', name: 'Hua Seng Heng Gold (Yaowarat, Bangkok)', lat: 13.7410, lon: 100.5086, address: '401 Yaowarat Rd, Samphanthawong, Bangkok 10100', website: 'https://www.huasengheng.com' },
  { id: 'desk-ylg-bkk', name: 'YLG Bullion International (Bangkok)', lat: 13.7195, lon: 100.5312, address: '653/14 Naradhiwas Rajanagarindra Rd, Bangkok', website: 'https://www.ylgbullion.co.th' },
  { id: 'desk-lpm-hk', name: 'LPM Group (Hong Kong)', lat: 22.2819, lon: 114.1560, address: '33 Queen’s Rd Central, Hong Kong', website: 'https://www.lpm.hk' },
  { id: 'desk-tanaka-tyo', name: 'Tanaka Kikinzoku (Ginza, Tokyo)', lat: 35.6749, lon: 139.7681, address: '1-7-7 Ginza, Chuo-ku, Tokyo', website: 'https://gold.tanaka.co.jp' },
  { id: 'desk-abc-syd', name: 'ABC Bullion (Sydney)', lat: 33.8678, lon: 151.2093, address: '38 Martin Place, Sydney NSW 2000', website: 'https://www.abcbullion.com.au' },
  { id: 'desk-perth-mint', name: 'The Perth Mint Bullion Shop', lat: -31.9565, lon: 115.8692, address: '310 Hay St, East Perth WA 6004', website: 'https://www.perthmint.com' },
];

const COSTCO_RE = /\bcostco\b/i;
const COSTCO_SUBDEPT_RE = /\b(tire|tyre|gas|fuel|optical|pharmacy|hearing|car\s*wash|food\s*court|liquor|auto)\b/i;
const COSTCO_EXCLUDED_SHOPS = new Set(['tyres', 'car', 'car_repair', 'fuel', 'optician', 'pharmacy', 'alcohol']);
const COSTCO_BULLION_URL = 'https://www.costco.com/precious-metals.html';

const BULLION_NAME_RE =
  /\b(bullion|coin|coins|numismat|precious\s*metal|gold\s*exchange|silver\s*exchange|gold\s*buyer|gold\s*dealer|mint|refiner|gold\s*bar|bullion\s*bank|gold\s*shop|pmx|apmex|kitco|jm\s*bullion)\b|ห้างทอง|ร้านทอง|ทองคำ|ร้านขายทอง|ຮ້ານຄຳ/i;

const GOLD_SILVER_NAME_RE = /\b(gold|silver|platinum|palladium|metals|estate\s*buyer|cash\s*for\s*gold|jewel)/i;
const EXCLUDE_NOISE_RE =
  /\b(laundromat|laundrymat|laundry|coinless|wishing\s*well|car\s*wash|arcade|vending|video\s*game|gaming|casino|hotel|motel|restaurant|cafe|coffee|bakery|pizza|barber|salon|nail|tattoo|auto|tire|storage|goose|bones|spoon|clothing|apparel|boutique|apartment|apartments|lofts|park|bridge|outpost|challenge\s*coin)\b/i;

const SAFE_PHONE_RE = /^[+0-9()\-\s.]{7,28}$/;

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0088;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

export function compassBearing(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export function classifyDealerTags(tags: Record<string, string> = {}): {
  tier: DealerTier;
  categoryLabel: string;
} | null {
  const name = String(tags.name || '').trim();
  const shop = String(tags.shop || '').toLowerCase();
  if (!name) return null;

  // Costco Wholesale warehouses (famous for 1 oz Gold bars & Silver coin tubes near spot)
  if (COSTCO_RE.test(name)) {
    if (COSTCO_SUBDEPT_RE.test(name) || COSTCO_EXCLUDED_SHOPS.has(shop)) return null;
    if (shop && shop !== 'wholesale' && shop !== 'supermarket' && shop !== 'department_store' && shop !== 'retail' && shop !== 'yes') {
      return null;
    }
    return { tier: 'costco', categoryLabel: 'Costco Bullion Warehouse' };
  }

  if (EXCLUDE_NOISE_RE.test(name)) return null;

  if (
    shop === 'bullion' ||
    shop === 'gold' ||
    shop === 'gold_buyer' ||
    shop === 'coins' ||
    BULLION_NAME_RE.test(name)
  ) {
    return { tier: 'bullion', categoryLabel: 'Bullion & Coin Dealer' };
  }
  if (shop === 'pawnbroker') {
    return { tier: 'pawn', categoryLabel: 'Pawn & Gold Buyer' };
  }
  if (shop === 'jewelry' || shop === 'watches') {
    return { tier: 'gold_jewelry', categoryLabel: 'Gold & Jewelry Shop' };
  }
  if (shop === 'collector' || shop === 'antiques') {
    if (BULLION_NAME_RE.test(name) || GOLD_SILVER_NAME_RE.test(name)) {
      return { tier: 'bullion', categoryLabel: 'Coin & Collector Shop' };
    }
    return null;
  }
  if (GOLD_SILVER_NAME_RE.test(name) && shop !== 'clothes' && shop !== 'beauty' && shop !== 'optician') {
    return { tier: 'gold_jewelry', categoryLabel: 'Gold / Silver Buyer' };
  }
  return null;
}

function buildAddress(tags: Record<string, string>): string {
  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ').trim();
  const cityState = [tags['addr:city'], tags['addr:state'], tags['addr:postcode']]
    .filter(Boolean)
    .join(', ')
    .trim();
  const full = [street, cityState].filter(Boolean).join(', ');
  return full || tags['addr:full'] || 'View exact pin on map';
}

function sanitizePhone(raw?: string): string | null {
  if (!raw) return null;
  const clean = String(raw).trim().slice(0, 28);
  return SAFE_PHONE_RE.test(clean) ? clean : null;
}

export function rankAndDedupeDealers(items: LocalDealer[], maxCount = 36): LocalDealer[] {
  const tierRank: Record<DealerTier, number> = {
    verified_desk: 0,
    bullion: 1,
    costco: 2,
    gold_jewelry: 3,
    pawn: 4,
  };
  const sorted = [...items].sort((a, b) => {
    if (tierRank[a.tier] !== tierRank[b.tier]) return tierRank[a.tier] - tierRank[b.tier];
    return a.distanceMi - b.distanceMi;
  });

  const deduped: LocalDealer[] = [];
  for (const item of sorted) {
    const key = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const dup = deduped.some(
      (d) =>
        d.name.toLowerCase().replace(/[^a-z0-9]/g, '') === key &&
        haversineKm(d.lat, d.lon, item.lat, item.lon) < 0.6
    );
    if (!dup) deduped.push(item);
    if (deduped.length >= maxCount) break;
  }
  return deduped;
}

export function parseOverpassDealers(
  elements: Array<Record<string, unknown>>,
  originLat: number,
  originLon: number
): LocalDealer[] {
  const raw: LocalDealer[] = [];

  for (const el of elements) {
    const tags = (el.tags || {}) as Record<string, string>;
    const cls = classifyDealerTags(tags);
    if (!cls) continue;

    const center = (el.center || {}) as { lat?: number; lon?: number };
    const lat = Number(el.lat ?? center.lat);
    const lon = Number(el.lon ?? center.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const distanceKm = haversineKm(originLat, originLon, lat, lon);
    const distanceMi = distanceKm * 0.621371;
    const name = String(tags.name || '').trim().slice(0, 120);
    const address = buildAddress(tags);
    const queryStr =
      address !== 'View exact pin on map'
        ? `${name}, ${address}`
        : `${name} ${lat.toFixed(5)},${lon.toFixed(5)}`;
    const websiteRaw = tags.website || tags['contact:website'] || '';
    const website = websiteRaw
      ? sanitizeHttpUrl(websiteRaw.startsWith('http') ? websiteRaw : `https://${websiteRaw}`)
      : null;
    const phone = sanitizePhone(tags.phone || tags['contact:phone']);
    const hours = tags.opening_hours ? String(tags.opening_hours).trim().slice(0, 90) : null;
    const elType = el.type === 'way' || el.type === 'relation' ? el.type : 'node';
    const elId = String(el.id ?? `${lat.toFixed(5)}_${lon.toFixed(5)}`);

    raw.push({
      id: `${elType}-${elId}`,
      name,
      tier: cls.tier,
      categoryLabel: cls.categoryLabel,
      lat,
      lon,
      distanceMi: +distanceMi.toFixed(1),
      distanceKm: +distanceKm.toFixed(1),
      bearing: compassBearing(originLat, originLon, lat, lon),
      address,
      phone,
      website,
      hours,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryStr)}`,
      osmUrl: `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=16/${lat.toFixed(5)}/${lon.toFixed(5)}`,
    });
  }

  return rankAndDedupeDealers(raw);
}

function parsePhotonFeatures(
  features: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: Record<string, string | number | undefined>;
  }>,
  originLat: number,
  originLon: number,
  maxRadiusMi: number
): LocalDealer[] {
  const out: LocalDealer[] = [];
  for (const f of features) {
    const coords = f.geometry?.coordinates;
    const p = f.properties || {};
    if (!coords || coords.length < 2) continue;
    const lon = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const distanceKm = haversineKm(originLat, originLon, lat, lon);
    const distanceMi = distanceKm * 0.621371;
    if (distanceMi > maxRadiusMi * 1.08) continue;

    const tags: Record<string, string> = {
      name: String(p.name || ''),
      shop: p.osm_key === 'shop' ? String(p.osm_value || '') : '',
      'addr:housenumber': String(p.housenumber || ''),
      'addr:street': String(p.street || ''),
      'addr:city': String(p.city || p.district || ''),
      'addr:state': String(p.state || ''),
      'addr:postcode': String(p.postcode || ''),
    };
    const cls = classifyDealerTags(tags);
    if (!cls) continue;

    const name = tags.name.trim().slice(0, 120);
    const address = buildAddress(tags);
    const queryStr =
      address !== 'View exact pin on map'
        ? `${name}, ${address}`
        : `${name} ${lat.toFixed(5)},${lon.toFixed(5)}`;
    const osmId = String(p.osm_id || `${lat.toFixed(5)}_${lon.toFixed(5)}`);

    out.push({
      id: `osm-${osmId}`,
      name: cls.tier === 'costco' && /^costco$/i.test(name) ? 'Costco Wholesale' : name,
      tier: cls.tier,
      categoryLabel: cls.categoryLabel,
      lat,
      lon,
      distanceMi: +distanceMi.toFixed(1),
      distanceKm: +distanceKm.toFixed(1),
      bearing: compassBearing(originLat, originLon, lat, lon),
      address,
      phone: null,
      website: cls.tier === 'costco' ? COSTCO_BULLION_URL : null,
      hours: null,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryStr)}`,
      osmUrl: `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=16/${lat.toFixed(5)}/${lon.toFixed(5)}`,
    });
  }
  return out;
}

const NOMINATIM_ALLOWED_CATEGORIES = new Set(['shop', 'office', 'building']);

function parseNominatimDealers(
  rows: Array<{
    place_id?: number;
    lat?: string;
    lon?: string;
    name?: string;
    category?: string;
    type?: string;
    display_name?: string;
    address?: Record<string, string>;
  }>,
  originLat: number,
  originLon: number,
  maxRadiusMi: number
): LocalDealer[] {
  const out: LocalDealer[] = [];
  for (const row of rows) {
    const lat = Number(row.lat);
    const lon = Number(row.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const distanceKm = haversineKm(originLat, originLon, lat, lon);
    const distanceMi = distanceKm * 0.621371;
    if (distanceMi > maxRadiusMi * 1.08) continue;

    const category = String(row.category || '').toLowerCase();
    const shopType = String(row.type || '').toLowerCase();
    if (!NOMINATIM_ALLOWED_CATEGORIES.has(category)) continue;
    if (category === 'building' && shopType !== 'retail' && shopType !== 'commercial') continue;

    const rawName = String(row.name || '').trim();
    if (!rawName) continue;
    const cls = classifyDealerTags({ name: rawName, shop: category === 'shop' ? shopType : '' });
    if (!cls) continue;

    const a = row.address || {};
    const address = buildAddress({
      'addr:housenumber': a.house_number || '',
      'addr:street': a.road || '',
      'addr:city': a.city || a.town || a.village || a.suburb || '',
      'addr:state': a.state || '',
      'addr:postcode': a.postcode || '',
      'addr:full': String(row.display_name || '').split(',').slice(1, 5).join(',').trim(),
    });
    const displayName =
      cls.tier === 'costco' && /^costco$/i.test(rawName) ? 'Costco Wholesale' : rawName.slice(0, 120);
    const queryStr =
      address !== 'View exact pin on map'
        ? `${displayName}, ${address}`
        : `${displayName} ${lat.toFixed(5)},${lon.toFixed(5)}`;

    out.push({
      id: `nom-${row.place_id ?? `${lat.toFixed(4)}_${lon.toFixed(4)}`}`,
      name: displayName,
      tier: cls.tier,
      categoryLabel: cls.categoryLabel,
      lat,
      lon,
      distanceMi: +distanceMi.toFixed(1),
      distanceKm: +distanceKm.toFixed(1),
      bearing: compassBearing(originLat, originLon, lat, lon),
      address,
      phone: null,
      website: cls.tier === 'costco' ? COSTCO_BULLION_URL : null,
      hours: null,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryStr)}`,
      osmUrl: `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=16/${lat.toFixed(5)}/${lon.toFixed(5)}`,
    });
  }
  return out;
}

export function findVerifiedDesksInRadius(
  originLat: number,
  originLon: number,
  radiusMiles: number
): LocalDealer[] {
  const found: LocalDealer[] = [];
  for (const desk of VERIFIED_BULLION_DESKS) {
    const distanceKm = haversineKm(originLat, originLon, desk.lat, desk.lon);
    const distanceMi = distanceKm * 0.621371;
    if (distanceMi > radiusMiles) continue;
    found.push({
      id: desk.id,
      name: desk.name,
      tier: 'verified_desk',
      categoryLabel: '★ Verified Bullion Desk',
      lat: desk.lat,
      lon: desk.lon,
      distanceMi: +distanceMi.toFixed(1),
      distanceKm: +distanceKm.toFixed(1),
      bearing: compassBearing(originLat, originLon, desk.lat, desk.lon),
      address: desk.address,
      phone: sanitizePhone(desk.phone),
      website: sanitizeHttpUrl(desk.website),
      hours: null,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${desk.name}, ${desk.address}`)}`,
      osmUrl: `https://www.openstreetmap.org/?mlat=${desk.lat.toFixed(5)}&mlon=${desk.lon.toFixed(5)}#map=16/${desk.lat.toFixed(5)}/${desk.lon.toFixed(5)}`,
    });
  }
  return found.sort((a, b) => a.distanceMi - b.distanceMi);
}

export async function geocodeLocationQuery(query: string): Promise<DealerLocation | null> {
  const trimmed = String(query || '').trim().slice(0, 120);
  if (!trimmed) return null;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Geocode HTTP ${res.status}`);
  const data = (await res.json()) as Array<{
    lat?: string;
    lon?: string;
    display_name?: string;
  }>;
  if (!Array.isArray(data) || !data.length) return null;
  const lat = Number(data[0].lat);
  const lon = Number(data[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const parts = String(data[0].display_name || trimmed).split(',').map((s) => s.trim());
  const label = parts.slice(0, 3).join(', ') || trimmed;
  return { lat, lon, label };
}

export async function fetchNearbyBullionDealers(
  lat: number,
  lon: number,
  radiusMiles = 25
): Promise<LocalDealer[]> {
  const safeLat = Math.max(-90, Math.min(90, Number(lat)));
  const safeLon = Math.max(-180, Math.min(180, Number(lon)));
  const safeRadiusMi = Math.max(5, Math.min(120, Number(radiusMiles) || 25));

  // 1. Always include verified major bullion desks within radius (instant!)
  const verifiedLocal = findVerifiedDesksInRadius(safeLat, safeLon, safeRadiusMi);

  // 2. Compute geographic bounding box for ultra-fast indexed OpenStreetMap Photon POI queries
  const dLat = safeRadiusMi / 69.054;
  const cosLat = Math.max(0.2, Math.cos((safeLat * Math.PI) / 180));
  const dLon = safeRadiusMi / (69.054 * cosLat);
  const minLat = Math.max(-89.9, safeLat - dLat).toFixed(4);
  const maxLat = Math.min(89.9, safeLat + dLat).toFixed(4);
  const minLon = Math.max(-179.9, safeLon - dLon).toFixed(4);
  const maxLon = Math.min(179.9, safeLon + dLon).toFixed(4);
  const bbox = `${minLon},${minLat},${maxLon},${maxLat}`;
  const viewbox = `${minLon},${maxLat},${maxLon},${minLat}`;

  const queries = ['coin', 'bullion', 'gold', 'jewelry', 'pawn'];
  const photonTasks = queries.map(async (q) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&bbox=${bbox}&osm_tag=shop&limit=20`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) return [];
      const json = (await res.json()) as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: Record<string, string | number | undefined>;
        }>;
      };
      return parsePhotonFeatures(Array.isArray(json.features) ? json.features : [], safeLat, safeLon, safeRadiusMi);
    } finally {
      clearTimeout(timer);
    }
  });

  // Sequential Nominatim bounded search for coin shops, bullion dealers & Costco warehouses
  // (catches shop=collector / shop=coins dealers nationwide that Photon's prefix index misses!)
  const nominatimTask = (async () => {
    const nomResults: LocalDealer[] = [];
    for (const nq of ['coin', 'coins', 'bullion', 'Costco']) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&viewbox=${viewbox}&limit=15&addressdetails=1&q=${encodeURIComponent(nq)}`;
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (res.ok) {
          const json = await res.json();
          nomResults.push(
            ...parseNominatimDealers(Array.isArray(json) ? json : [], safeLat, safeLon, safeRadiusMi)
          );
        }
      } catch {
        // Ignore individual query timeouts so remaining sources still populate
      } finally {
        clearTimeout(timer);
      }
    }
    return nomResults;
  })();

  const settled = await Promise.allSettled([...photonTasks, nominatimTask]);

  const osmDealers: LocalDealer[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') osmDealers.push(...r.value);
  }

  return rankAndDedupeDealers([...verifiedLocal, ...osmDealers], 36);
}

export function buildExternalDirectoryUrls(loc: DealerLocation | null): {
  googleMapsUrl: string;
  costcoOnlineUrl: string;
  pcgsUrl: string;
  ngcUrl: string;
  findBullionUrl: string;
} {
  const nearQuery = loc
    ? `coin and bullion dealers near ${loc.label}`
    : 'coin and bullion dealers near me';
  return {
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nearQuery)}`,
    costcoOnlineUrl: COSTCO_BULLION_URL,
    pcgsUrl: 'https://www.pcgs.com/dealers',
    ngcUrl: 'https://www.ngccoin.com/coin-dealer-locator/',
    findBullionUrl: 'https://findbullionprices.com/',
  };
}
