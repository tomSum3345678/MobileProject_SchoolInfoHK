import { create } from 'zustand';
import { clearEdbCache, loadEdbSchools } from '@/services/edbApi';
import { buildSchoolFacets } from '@/utils/schoolHelpers';
import type { School, SchoolFacets } from '@/types/school';

const EMPTY_FACETS: SchoolFacets = {
  levels: [],
  districts: [],
  financeTypes: [],
  religions: [],
  genders: [],
  sessions: [],
};

interface SchoolState {
  schools: School[];
  schoolById: Record<string, School>;
  facets: SchoolFacets;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdated: number | null;
  fromCache: boolean;

  fetchSchools: (forceRefresh?: boolean) => Promise<void>;
  clearCacheAndReload: () => Promise<void>;
}

export const useSchoolStore = create<SchoolState>((set, get) => ({
  schools: [],
  schoolById: {},
  facets: EMPTY_FACETS,
  loading: false,
  refreshing: false,
  error: null,
  lastUpdated: null,
  fromCache: false,

  fetchSchools: async (forceRefresh = false) => {
    const hasData = get().schools.length > 0;
    if (get().loading || get().refreshing) return;

    set({
      loading: !hasData,
      refreshing: hasData,
      error: null,
    });

    try {
      const result = await loadEdbSchools(forceRefresh);
      const schoolById: Record<string, School> = {};
      for (const school of result.schools) {
        schoolById[school.id] = school;
      }
      const facets = buildSchoolFacets(result.schools);

      set({
        schools: result.schools,
        schoolById,
        facets,
        lastUpdated: result.updatedAt,
        fromCache: result.fromCache,
        loading: false,
        refreshing: false,
        error: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown network error';
      set({
        loading: false,
        refreshing: false,
        error: message,
      });
    }
  },

  clearCacheAndReload: async () => {
    await clearEdbCache();
    set({ schools: [], schoolById: {}, facets: EMPTY_FACETS, lastUpdated: null });
    await get().fetchSchools(true);
  },
}));
