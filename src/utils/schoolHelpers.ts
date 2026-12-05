import { Linking, Platform, Share } from 'react-native';
import type {
  BilingualText,
  FilterOption,
  Language,
  School,
  SchoolFacets,
  SchoolFilters,
} from '@/types/school';

export function pickText(text: BilingualText, lang: Language): string {
  return lang === 'EN' ? text.en : text.zh;
}

export function countActiveFilters(filters: SchoolFilters): number {
  let count = 0;
  if (filters.level) count += 1;
  if (filters.district) count += 1;
  if (filters.financeType) count += 1;
  if (filters.religion) count += 1;
  if (filters.gender) count += 1;
  if (filters.session) count += 1;
  return count;
}

export function filterSchools(schools: School[], filters: SchoolFilters): School[] {
  const trimmed = filters.query.trim().toLowerCase();
  const tokens = trimmed ? trimmed.split(/\s+/) : [];

  return schools.filter((s) => {
    if (filters.level && s.level.en !== filters.level) return false;
    if (filters.district && s.district.en !== filters.district) return false;
    if (filters.financeType && s.financeType.en !== filters.financeType) return false;
    if (filters.religion && s.religion.en !== filters.religion) return false;
    if (filters.gender && s.gender.en !== filters.gender) return false;
    if (filters.session && s.session.en !== filters.session) return false;

    if (tokens.length > 0) {
      for (const token of tokens) {
        if (!s.searchIndex.includes(token)) return false;
      }
    }
    return true;
  });
}

function buildFacet(
  schools: School[],
  getter: (s: School) => BilingualText
): FilterOption[] {
  const map = new Map<string, FilterOption>();
  for (const s of schools) {
    const field = getter(s);
    if (!field.en) continue;
    const existing = map.get(field.en);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(field.en, { value: field.en, label: field, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.label.en.localeCompare(b.label.en));
}

export function buildSchoolFacets(schools: School[]): SchoolFacets {
  return {
    levels: buildFacet(schools, (s) => s.level),
    districts: buildFacet(schools, (s) => s.district),
    financeTypes: buildFacet(schools, (s) => s.financeType),
    religions: buildFacet(schools, (s) => s.religion),
    genders: buildFacet(schools, (s) => s.gender),
    sessions: buildFacet(schools, (s) => s.session),
  };
}

export async function openExternalUrl(url: string): Promise<boolean> {
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) return false;
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function callPhoneNumber(phone: string): Promise<boolean> {
  const digits = phone.replace(/[^\d+]/g, '');
  if (!digits) return false;
  return openExternalUrl(`tel:${digits}`);
}

export async function openDirections(school: School, lang: Language): Promise<boolean> {
  const label = encodeURIComponent(pickText(school.name, lang));
  if (school.latitude !== null && school.longitude !== null) {
    const { latitude, longitude } = school;
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${label}@${latitude},${longitude}`
        : Platform.OS === 'android'
          ? `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`
          : `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    return openExternalUrl(url);
  }
  const addressQuery = encodeURIComponent(
    `${pickText(school.name, lang)} ${pickText(school.address, lang)}`
  );
  return openExternalUrl(`https://www.google.com/maps/search/?api=1&query=${addressQuery}`);
}

export async function shareSchool(school: School, lang: Language): Promise<void> {
  const name = pickText(school.name, lang);
  const category = pickText(school.category, lang);
  const address = pickText(school.address, lang);
  const lines = [
    name,
    category,
    address,
    school.telephone ? `${lang === 'EN' ? 'Tel' : '電話'}: ${school.telephone}` : null,
    school.website ? school.website : null,
  ].filter(Boolean);

  const message = lines.join('\n');

  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title: name, text: message });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(message);
    }
    return;
  }

  await Share.share({
    title: name,
    message,
  });
}

export function formatLevelShort(levelEn: string, lang: Language): string {
  switch (levelEn) {
    case 'PRIMARY':
      return lang === 'EN' ? 'Primary' : '小學';
    case 'SECONDARY':
      return lang === 'EN' ? 'Secondary' : '中學';
    case 'KINDERGARTEN':
      return lang === 'EN' ? 'Kindergarten' : '幼稚園';
    case 'KINDERGARTEN-CUM-CHILD CARE CENTRES':
      return lang === 'EN' ? 'KG-cum-CCC' : '幼稚園暨幼兒中心';
    default:
      return levelEn;
  }
}
