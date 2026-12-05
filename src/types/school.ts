export type Language = 'EN' | 'ZH';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface RawEdbSchool {
  'SCHOOL NO.'?: string | number;
  'ENGLISH CATEGORY'?: string;
  '中文類別'?: string;
  'ENGLISH NAME'?: string;
  '中文名稱'?: string;
  'ENGLISH ADDRESS'?: string;
  '中文地址'?: string;
  'LONGITUDE'?: number | string;
  '經度'?: number | string;
  'LATITUDE'?: number | string;
  '緯度'?: number | string;
  'STUDENTS GENDER'?: string;
  '就讀學生性別'?: string;
  'SESSION'?: string;
  '學校授課時間'?: string;
  'DISTRICT'?: string;
  '分區'?: string;
  'FINANCE TYPE'?: string;
  '資助種類'?: string;
  'SCHOOL LEVEL'?: string;
  '學校類型'?: string;
  'TELEPHONE'?: string | number;
  '聯絡電話'?: string | number;
  'FAX NUMBER'?: string | number;
  '傳真號碼'?: string | number;
  'WEBSITE'?: string;
  '網頁'?: string;
  'RELIGION'?: string;
  '宗教'?: string;
}

export interface BilingualText {
  en: string;
  zh: string;
}

export interface School {
  /** Guaranteed unique deterministic ID across the dataset */
  id: string;
  /** Official EDB SCHOOL NO. as string */
  schoolNo: string;
  name: BilingualText;
  category: BilingualText;
  address: BilingualText;
  district: BilingualText;
  financeType: BilingualText;
  level: BilingualText;
  religion: BilingualText;
  gender: BilingualText;
  session: BilingualText;
  telephone: string | null;
  fax: string | null;
  website: string | null;
  latitude: number | null;
  longitude: number | null;
  /** Precomputed lowercase search text for fast bilingual filtering */
  searchIndex: string;
}

export interface SchoolFilters {
  query: string;
  level: string | null;
  district: string | null;
  financeType: string | null;
  religion: string | null;
  gender: string | null;
  session: string | null;
}

export interface FilterOption {
  value: string;
  label: BilingualText;
  count: number;
}

export interface SchoolFacets {
  levels: FilterOption[];
  districts: FilterOption[];
  financeTypes: FilterOption[];
  religions: FilterOption[];
  genders: FilterOption[];
  sessions: FilterOption[];
}

export const EMPTY_FILTERS: SchoolFilters = {
  query: '',
  level: null,
  district: null,
  financeType: null,
  religion: null,
  gender: null,
  session: null,
};
