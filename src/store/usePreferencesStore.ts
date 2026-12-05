import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Language, ThemeMode } from '@/types/school';

const STORAGE_KEY = '@schoolinfohk/preferences_v2';
const LEGACY_MIGRATED_KEY = '@schoolinfohk/legacy_migrated_v2';

export type CompareToggleResult = 'added' | 'removed' | 'full';

interface PreferencesState {
  language: Language;
  themeMode: ThemeMode;
  favoriteIds: string[];
  compareIds: string[];
  hasHydrated: boolean;

  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleFavorite: (schoolId: string) => boolean;
  clearFavorites: () => void;
  toggleCompare: (schoolId: string) => CompareToggleResult;
  replaceCompareSlot: (slotIndex: 0 | 1, schoolId: string) => void;
  removeCompare: (schoolId: string) => void;
  swapCompare: () => void;
  clearCompare: () => void;
  setHasHydrated: (value: boolean) => void;
  migrateLegacyStorage: () => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      language: 'EN',
      themeMode: 'system',
      favoriteIds: [],
      compareIds: [],
      hasHydrated: false,

      setLanguage: (language) => set({ language }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'EN' ? 'ZH' : 'EN' })),

      setThemeMode: (themeMode) => set({ themeMode }),

      toggleFavorite: (schoolId) => {
        const current = get().favoriteIds;
        if (current.includes(schoolId)) {
          set({ favoriteIds: current.filter((id) => id !== schoolId) });
          return false;
        }
        set({ favoriteIds: [schoolId, ...current] });
        return true;
      },

      clearFavorites: () => set({ favoriteIds: [] }),

      toggleCompare: (schoolId) => {
        const current = get().compareIds;
        if (current.includes(schoolId)) {
          set({ compareIds: current.filter((id) => id !== schoolId) });
          return 'removed';
        }
        if (current.length >= 2) {
          return 'full';
        }
        set({ compareIds: [...current, schoolId] });
        return 'added';
      },

      replaceCompareSlot: (slotIndex, schoolId) => {
        const current = [...get().compareIds];
        if (current.includes(schoolId)) return;
        current[slotIndex] = schoolId;
        set({ compareIds: current.slice(0, 2) });
      },

      removeCompare: (schoolId) =>
        set((state) => ({
          compareIds: state.compareIds.filter((id) => id !== schoolId),
        })),

      swapCompare: () =>
        set((state) =>
          state.compareIds.length === 2
            ? { compareIds: [state.compareIds[1], state.compareIds[0]] }
            : state
        ),

      clearCompare: () => set({ compareIds: [] }),

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      migrateLegacyStorage: async () => {
        try {
          const alreadyMigrated = await AsyncStorage.getItem(LEGACY_MIGRATED_KEY);
          if (alreadyMigrated === '1') return;

          const [legacyFavs, legacyLang, legacyDark] = await Promise.all([
            AsyncStorage.getItem('@favorites'),
            AsyncStorage.getItem('Language'),
            AsyncStorage.getItem('darkMode'),
          ]);

          const patch: Partial<PreferencesState> = {};

          if (legacyLang === 'EN' || legacyLang === 'ZH') {
            patch.language = legacyLang;
          }
          if (legacyDark === 'true') {
            patch.themeMode = 'dark';
          } else if (legacyDark === 'false') {
            patch.themeMode = 'light';
          }
          if (legacyFavs) {
            try {
              const parsed = JSON.parse(legacyFavs) as Array<{ 'SCHOOL NO.'?: string | number }>;
              if (Array.isArray(parsed)) {
                const ids = parsed
                  .map((item) => item?.['SCHOOL NO.'])
                  .filter((id): id is string | number => id !== undefined && id !== null)
                  .map((id) => String(id));
                if (ids.length > 0) {
                  patch.favoriteIds = Array.from(new Set([...get().favoriteIds, ...ids]));
                }
              }
            } catch {
              // Ignore corrupt legacy data
            }
          }

          if (Object.keys(patch).length > 0) {
            set(patch);
          }
          await AsyncStorage.setItem(LEGACY_MIGRATED_KEY, '1');
        } catch {
          // Non-fatal migration error
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        language: state.language,
        themeMode: state.themeMode,
        favoriteIds: state.favoriteIds,
        compareIds: state.compareIds,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        void state?.migrateLegacyStorage();
      },
    }
  )
);
