import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { Language } from '@/types/school';

const EN = {
  appName: 'HK School Info',
  appSubtitle: 'Official EDB Directory',

  tabs: {
    explore: 'Explore',
    map: 'Map',
    compare: 'Compare',
    favorites: 'Saved',
    settings: 'Settings',
  },

  common: {
    all: 'All',
    cancel: 'Cancel',
    clear: 'Clear',
    reset: 'Reset',
    apply: 'Apply',
    retry: 'Retry',
    close: 'Close',
    notAvailable: 'N/A',
    loadingSchools: 'Loading Hong Kong school directory...',
    offlineBanner: 'Showing cached offline data',
    loadErrorTitle: 'Unable to load school data',
    loadErrorDesc: 'Please check your internet connection and try again.',
    schoolsCount: (n: number) => `${n.toLocaleString()} schools`,
    resultsCount: (shown: number, total: number) =>
      shown === total
        ? `${total.toLocaleString()} schools`
        : `${shown.toLocaleString()} of ${total.toLocaleString()} schools`,
  },

  explore: {
    searchPlaceholder: 'Search name, district, address (EN / 中文)...',
    filters: 'Filters',
    clearFilters: 'Clear Filters',
    noResultsTitle: 'No matching schools',
    noResultsDesc: 'Try a different keyword or adjust your active filters.',
    addFavorite: 'Save',
    removeFavorite: 'Saved',
    compare: 'Compare',
    comparing: 'Comparing',
    compareFullTitle: 'Comparison Full (2/2)',
    compareFullMessage: 'Select a school below to replace, or cancel.',
  },

  filters: {
    title: 'Filter Schools',
    level: 'School Level',
    district: 'District',
    financeType: 'Finance Type',
    religion: 'Religion',
    gender: 'Students Gender',
    session: 'Session',
    showResults: (n: number) => `Show ${n.toLocaleString()} Schools`,
  },

  detail: {
    title: 'School Details',
    notFoundTitle: 'School not found',
    notFoundDesc: 'This school record could not be located in the current dataset.',
    call: 'Call',
    website: 'Website',
    directions: 'Directions',
    share: 'Share',
    schoolNo: 'School No.',
    category: 'Category',
    level: 'School Level',
    district: 'District',
    address: 'Address',
    financeType: 'Finance Type',
    religion: 'Religion',
    gender: 'Gender',
    session: 'Session',
    telephone: 'Telephone',
    fax: 'Fax',
    location: 'Location Map',
    noCoordinates: 'Map coordinates are not available for this school.',
    openInMaps: 'Open in Maps',
    copiedWebShare: 'School details copied to clipboard',
  },

  map: {
    title: 'School Map',
    districtPicker: 'District',
    allDistricts: 'All Districts',
    showingPins: (shown: number, total: number) =>
      shown < total
        ? `Showing ${shown} of ${total} mapped schools (pick a district to narrow down)`
        : `${shown} mapped schools`,
    viewDetails: 'View Details',
    tapPinHint: 'Tap a pin on the map to preview school details',
    webMapHint: 'Interactive map preview powered by OpenStreetMap. Select any school below to focus on its location.',
  },

  compare: {
    title: 'Compare Schools',
    emptyTitle: 'Compare two schools side by side',
    emptyDesc: 'Pick two schools from Explore or Saved to compare category, district, finance type, religion, gender, session, and location.',
    oneSelectedHint: '1 of 2 schools selected — pick one more school to start comparing.',
    browseSchools: 'Browse Schools',
    swap: 'Swap',
    clearAll: 'Clear',
    highlightDiff: 'Highlight differences',
    pickFromSaved: 'Quick pick from Saved',
    mapsRow: 'Location',
    removeSlot: 'Remove',
  },

  favorites: {
    title: 'Saved Schools',
    emptyTitle: 'No saved schools yet',
    emptyDesc: 'Tap the heart icon on any school to build your offline shortlist.',
    browseSchools: 'Explore Schools',
    clearAllTitle: 'Clear all saved schools?',
    clearAllDesc: 'This will remove all schools from your saved list.',
    clearAllAction: 'Clear All',
    searchPlaceholder: 'Filter saved schools...',
  },

  settings: {
    title: 'Settings',
    appearanceSection: 'Appearance & Language',
    theme: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    language: 'Language',
    dataSection: 'EDB Data & Offline Cache',
    dataSource: 'Data Source',
    dataSourceValue: 'Hong Kong EDB Open Data',
    cachedSchools: 'Loaded Schools',
    lastUpdated: 'Last Synced',
    never: 'Not yet synced',
    refreshData: 'Refresh EDB Data Now',
    refreshing: 'Refreshing...',
    clearCache: 'Clear Cache & Reload',
    aboutSection: 'About',
    version: 'Version',
    aboutDesc: 'Bilingual Hong Kong school directory built with Expo Router, TypeScript & official Education Bureau open data.',
  },
};

const ZH: typeof EN = {
  appName: '香港學校資訊',
  appSubtitle: '教育局官方資料目錄',

  tabs: {
    explore: '探索',
    map: '地圖',
    compare: '對比',
    favorites: '收藏',
    settings: '設定',
  },

  common: {
    all: '全部',
    cancel: '取消',
    clear: '清除',
    reset: '重設',
    apply: '套用',
    retry: '重試',
    close: '關閉',
    notAvailable: '不適用',
    loadingSchools: '正在載入香港學校資料…',
    offlineBanner: '正顯示離線快取資料',
    loadErrorTitle: '無法載入學校資料',
    loadErrorDesc: '請檢查網絡連線後再試一次。',
    schoolsCount: (n: number) => `${n.toLocaleString()} 間學校`,
    resultsCount: (shown: number, total: number) =>
      shown === total
        ? `共 ${total.toLocaleString()} 間學校`
        : `顯示 ${shown.toLocaleString()} / ${total.toLocaleString()} 間學校`,
  },

  explore: {
    searchPlaceholder: '搜尋校名、地區、地址（支援中英文）…',
    filters: '篩選',
    clearFilters: '清除篩選',
    noResultsTitle: '找不到符合條件的學校',
    noResultsDesc: '請嘗試其他關鍵字或調整篩選條件。',
    addFavorite: '收藏',
    removeFavorite: '已收藏',
    compare: '對比',
    comparing: '已選對比',
    compareFullTitle: '對比名額已滿（2/2）',
    compareFullMessage: '請選擇要替換的學校，或按取消。',
  },

  filters: {
    title: '篩選學校',
    level: '學校類型',
    district: '分區',
    financeType: '資助種類',
    religion: '宗教',
    gender: '就讀學生性別',
    session: '授課時間',
    showResults: (n: number) => `顯示 ${n.toLocaleString()} 間學校`,
  },

  detail: {
    title: '學校詳情',
    notFoundTitle: '找不到該學校資料',
    notFoundDesc: '目前的資料集中找不到這間學校的紀錄。',
    call: '致電',
    website: '網頁',
    directions: '導航',
    share: '分享',
    schoolNo: '學校編號',
    category: '學校類別',
    level: '學校類型',
    district: '分區',
    address: '地址',
    financeType: '資助種類',
    religion: '宗教',
    gender: '學生性別',
    session: '授課時間',
    telephone: '聯絡電話',
    fax: '傳真號碼',
    location: '位置地圖',
    noCoordinates: '此學校暫無地圖座標資料。',
    openInMaps: '在地圖開啟',
    copiedWebShare: '已複製學校資訊到剪貼簿',
  },

  map: {
    title: '學校地圖',
    districtPicker: '分區',
    allDistricts: '全港各區',
    showingPins: (shown: number, total: number) =>
      shown < total
        ? `地圖顯示 ${shown} / ${total} 間學校（選擇分區可檢視更完整結果）`
        : `共 ${shown} 間學校座標`,
    viewDetails: '查看詳情',
    tapPinHint: '點擊地圖標記即可預覽學校資訊',
    webMapHint: '網頁版採用 OpenStreetMap 預覽，點選下方學校可即時定位。',
  },

  compare: {
    title: '學校對比',
    emptyTitle: '並排對比兩間學校',
    emptyDesc: '在「探索」或「收藏」頁面選擇兩間學校，即可比較學校類別、分區、資助種類、宗教、性別、授課時間與位置。',
    oneSelectedHint: '已選擇 1 / 2 間學校，請再選一間即可開始並排對比。',
    browseSchools: '前往探索學校',
    swap: '互換位置',
    clearAll: '清空',
    highlightDiff: '標示差異項目',
    pickFromSaved: '從收藏快速選擇',
    mapsRow: '地圖位置',
    removeSlot: '移除',
  },

  favorites: {
    title: '我的收藏',
    emptyTitle: '尚未收藏任何學校',
    emptyDesc: '點擊學校卡片上的愛心按鈕，即可建立離線收藏清單。',
    browseSchools: '探索學校',
    clearAllTitle: '清空全部收藏？',
    clearAllDesc: '這將會移除你清單中的所有已收藏學校。',
    clearAllAction: '全部清除',
    searchPlaceholder: '搜尋已收藏的學校…',
  },

  settings: {
    title: '設定',
    appearanceSection: '外觀與語言',
    theme: '主題模式',
    themeSystem: '跟隨系統',
    themeLight: '淺色',
    themeDark: '深色',
    language: '語言',
    dataSection: '教育局資料與離線快取',
    dataSource: '資料來源',
    dataSourceValue: '香港教育局開放數據',
    cachedSchools: '已載入學校數目',
    lastUpdated: '最後同步時間',
    never: '尚未同步',
    refreshData: '立即更新教育局資料',
    refreshing: '正在更新…',
    clearCache: '清除快取並重新載入',
    aboutSection: '關於',
    version: '版本',
    aboutDesc: '以 Expo Router、TypeScript 及香港教育局官方開放數據打造的雙語香港學校查詢應用程式。',
  },
};

export type Translations = typeof EN;

export function getTranslations(lang: Language): Translations {
  return lang === 'EN' ? EN : ZH;
}

export function useI18n() {
  const language = usePreferencesStore((s) => s.language);
  const setLanguage = usePreferencesStore((s) => s.setLanguage);
  const toggleLanguage = usePreferencesStore((s) => s.toggleLanguage);

  return {
    lang: language,
    t: getTranslations(language),
    setLanguage,
    toggleLanguage,
  };
}
