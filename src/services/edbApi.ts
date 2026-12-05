import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RawEdbSchool, School } from '@/types/school';

export const EDB_DATA_URL =
  'https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json';

const CACHE_DATA_KEY = '@schoolinfohk/edb_cache_v2';
const CACHE_META_KEY = '@schoolinfohk/edb_cache_meta_v2';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const FETCH_TIMEOUT_MS = 15_000;

interface CacheMeta {
  updatedAt: number;
  count: number;
}

export interface FetchSchoolsResult {
  schools: School[];
  updatedAt: number;
  fromCache: boolean;
}

function cleanString(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function cleanOptionalField(value: string | number | undefined | null): string | null {
  const cleaned = cleanString(value);
  if (!cleaned) return null;
  const upper = cleaned.toUpperCase();
  if (upper === 'N.A.' || upper === 'N/A' || upper === 'NIL' || upper === '-' || cleaned === '不適用') {
    return null;
  }
  return cleaned;
}

function normalizeWebsite(value: string | undefined): string | null {
  const cleaned = cleanOptionalField(value);
  if (!cleaned) return null;
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned;
  }
  return `https://${cleaned}`;
}

function parseCoordinate(value: number | string | undefined): number | null {
  if (value === undefined || value === null || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num === 0) return null;
  return num;
}

export function normalizeRawSchools(rawList: RawEdbSchool[]): School[] {
  const seenIds = new Map<string, number>();

  return rawList
    .filter((item) => item && (item['ENGLISH NAME'] || item['中文名稱']))
    .map((item, index) => {
      const schoolNo = cleanString(item['SCHOOL NO.']) || `unknown-${index}`;
      const seenCount = seenIds.get(schoolNo) ?? 0;
      seenIds.set(schoolNo, seenCount + 1);
      const id = seenCount === 0 ? schoolNo : `${schoolNo}-${seenCount}`;

      const nameEn = cleanString(item['ENGLISH NAME']) || cleanString(item['中文名稱']);
      const nameZh = cleanString(item['中文名稱']) || nameEn;

      const categoryEn = cleanString(item['ENGLISH CATEGORY']);
      const categoryZh = cleanString(item['中文類別']) || categoryEn;

      const addressEn = cleanString(item['ENGLISH ADDRESS']);
      const addressZh = cleanString(item['中文地址']) || addressEn;

      const districtEn = cleanString(item['DISTRICT']);
      const districtZh = cleanString(item['分區']) || districtEn;

      const financeEn = cleanString(item['FINANCE TYPE']);
      const financeZh = cleanString(item['資助種類']) || financeEn;

      const levelEn = cleanString(item['SCHOOL LEVEL']);
      const levelZh = cleanString(item['學校類型']) || levelEn;

      const religionEn = cleanString(item['RELIGION']);
      const religionZh = cleanString(item['宗教']) || religionEn;

      const genderEn = cleanString(item['STUDENTS GENDER']);
      const genderZh = cleanString(item['就讀學生性別']) || genderEn;

      const sessionEn = cleanString(item['SESSION']);
      const sessionZh = cleanString(item['學校授課時間']) || sessionEn;

      const latitude = parseCoordinate(item['LATITUDE'] ?? item['緯度']);
      const longitude = parseCoordinate(item['LONGITUDE'] ?? item['經度']);

      // Validate HK bounding box roughly (lat 22.1..22.6, lng 113.8..114.5)
      const validLat = latitude !== null && latitude >= 22.0 && latitude <= 22.7 ? latitude : null;
      const validLng = longitude !== null && longitude >= 113.7 && longitude <= 114.6 ? longitude : null;

      const searchIndex = [
        nameEn,
        nameZh,
        districtEn,
        districtZh,
        categoryEn,
        categoryZh,
        addressEn,
        addressZh,
        schoolNo,
      ]
        .join(' ')
        .toLowerCase();

      return {
        id,
        schoolNo,
        name: { en: nameEn, zh: nameZh },
        category: { en: categoryEn, zh: categoryZh },
        address: { en: addressEn, zh: addressZh },
        district: { en: districtEn, zh: districtZh },
        financeType: { en: financeEn, zh: financeZh },
        level: { en: levelEn, zh: levelZh },
        religion: { en: religionEn, zh: religionZh },
        gender: { en: genderEn, zh: genderZh },
        session: { en: sessionEn, zh: sessionZh },
        telephone: cleanOptionalField(item['TELEPHONE'] ?? item['聯絡電話']),
        fax: cleanOptionalField(item['FAX NUMBER'] ?? item['傳真號碼']),
        website: normalizeWebsite(item['WEBSITE'] ?? item['網頁']),
        latitude: validLat,
        longitude: validLng,
        searchIndex,
      };
    });
}

async function readCachedSchools(): Promise<FetchSchoolsResult | null> {
  try {
    const [rawMeta, rawData] = await Promise.all([
      AsyncStorage.getItem(CACHE_META_KEY),
      AsyncStorage.getItem(CACHE_DATA_KEY),
    ]);
    if (!rawMeta || !rawData) return null;

    const meta = JSON.parse(rawMeta) as CacheMeta;
    const parsed = JSON.parse(rawData) as RawEdbSchool[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    return {
      schools: normalizeRawSchools(parsed),
      updatedAt: meta.updatedAt,
      fromCache: true,
    };
  } catch {
    return null;
  }
}

async function writeCachedSchools(rawList: RawEdbSchool[], updatedAt: number): Promise<void> {
  try {
    const meta: CacheMeta = { updatedAt, count: rawList.length };
    await Promise.all([
      AsyncStorage.setItem(CACHE_DATA_KEY, JSON.stringify(rawList)),
      AsyncStorage.setItem(CACHE_META_KEY, JSON.stringify(meta)),
    ]);
  } catch {
    // Cache write failure (e.g. Web localStorage quota) should never break the app
  }
}

async function fetchFromNetwork(): Promise<RawEdbSchool[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(EDB_DATA_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data: unknown = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected EDB payload format');
    }
    return data as RawEdbSchool[];
  } finally {
    clearTimeout(timeout);
  }
}

export async function loadEdbSchools(forceRefresh = false): Promise<FetchSchoolsResult> {
  const cached = await readCachedSchools();
  const isCacheFresh = cached !== null && Date.now() - cached.updatedAt < CACHE_TTL_MS;

  if (!forceRefresh && isCacheFresh) {
    return cached;
  }

  try {
    const rawList = await fetchFromNetwork();
    const updatedAt = Date.now();
    const schools = normalizeRawSchools(rawList);
    // Fire-and-forget cache persistence
    void writeCachedSchools(rawList, updatedAt);
    return {
      schools,
      updatedAt,
      fromCache: false,
    };
  } catch (err) {
    // Fall back to stale cache if offline or EDB server is unreachable
    if (cached) {
      return cached;
    }
    throw err;
  }
}

export async function clearEdbCache(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(CACHE_DATA_KEY),
    AsyncStorage.removeItem(CACHE_META_KEY),
  ]);
}
