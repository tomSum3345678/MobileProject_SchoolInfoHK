import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { useSchoolStore } from '@/store/useSchoolStore';
import { EDB_DATA_URL } from '@/services/edbApi';
import { openExternalUrl } from '@/utils/schoolHelpers';
import { RADII, SPACING } from '@/theme/tokens';
import type { Language, ThemeMode } from '@/types/school';

export default function SettingsScreen() {
  const { colors } = useAppTheme();
  const { lang, t, setLanguage } = useI18n();

  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  const schoolsCount = useSchoolStore((s) => s.schools.length);
  const lastUpdated = useSchoolStore((s) => s.lastUpdated);
  const loading = useSchoolStore((s) => s.loading);
  const refreshing = useSchoolStore((s) => s.refreshing);
  const fetchSchools = useSchoolStore((s) => s.fetchSchools);
  const clearCacheAndReload = useSchoolStore((s) => s.clearCacheAndReload);

  const isBusy = loading || refreshing;
  const appVersion = Constants.expoConfig?.version ?? '2.0.0';

  const formattedUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleString(lang === 'EN' ? 'en-HK' : 'zh-HK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : t.settings.never;

  const themeOptions: Array<{ mode: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
    { mode: 'system', label: t.settings.themeSystem, icon: 'phone-portrait-outline' },
    { mode: 'light', label: t.settings.themeLight, icon: 'sunny-outline' },
    { mode: 'dark', label: t.settings.themeDark, icon: 'moon-outline' },
  ];

  const langOptions: Array<{ code: Language; label: string }> = [
    { code: 'EN', label: 'English' },
    { code: 'ZH', label: '繁體中文' },
  ];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.settings.title}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Appearance & Language */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          {t.settings.appearanceSection}
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.settingBlock}>
            <View style={styles.settingLabelRow}>
              <Ionicons name="contrast-outline" size={18} color={colors.primary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                {t.settings.theme}
              </Text>
            </View>
            <View
              style={[styles.segmented, { backgroundColor: colors.surfaceAlt }]}
            >
              {themeOptions.map((opt) => {
                const active = themeMode === opt.mode;
                return (
                  <TouchableOpacity
                    key={opt.mode}
                    activeOpacity={0.8}
                    onPress={() => setThemeMode(opt.mode)}
                    style={[
                      styles.segmentItem,
                      active && {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={14}
                      color={active ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? colors.text : colors.textMuted },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.settingBlock}>
            <View style={styles.settingLabelRow}>
              <Ionicons name="language-outline" size={18} color={colors.primary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                {t.settings.language}
              </Text>
            </View>
            <View
              style={[styles.segmented, { backgroundColor: colors.surfaceAlt }]}
            >
              {langOptions.map((opt) => {
                const active = lang === opt.code;
                return (
                  <TouchableOpacity
                    key={opt.code}
                    activeOpacity={0.8}
                    onPress={() => setLanguage(opt.code)}
                    style={[
                      styles.segmentItem,
                      active && {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        { color: active ? colors.text : colors.textMuted },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Data & Cache */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          {t.settings.dataSection}
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => void openExternalUrl(EDB_DATA_URL)}
            style={styles.infoRow}
          >
            <Text style={[styles.infoKey, { color: colors.textSecondary }]}>
              {t.settings.dataSource}
            </Text>
            <View style={styles.linkRow}>
              <Text style={[styles.infoVal, { color: colors.primary }]}>
                {t.settings.dataSourceValue}
              </Text>
              <Ionicons name="open-outline" size={14} color={colors.primary} />
            </View>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textSecondary }]}>
              {t.settings.cachedSchools}
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              {t.common.schoolsCount(schoolsCount)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textSecondary }]}>
              {t.settings.lastUpdated}
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              {formattedUpdated}
            </Text>
          </View>

          <View style={styles.dataActions}>
            <TouchableOpacity
              disabled={isBusy}
              activeOpacity={0.85}
              onPress={() => void fetchSchools(true)}
              style={[
                styles.primaryActionBtn,
                { backgroundColor: colors.primary, opacity: isBusy ? 0.65 : 1 },
              ]}
            >
              {isBusy ? (
                <ActivityIndicator size="small" color={colors.primaryText} />
              ) : (
                <Ionicons name="refresh" size={16} color={colors.primaryText} />
              )}
              <Text style={[styles.primaryActionText, { color: colors.primaryText }]}>
                {isBusy ? t.settings.refreshing : t.settings.refreshData}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={isBusy}
              activeOpacity={0.8}
              onPress={() => void clearCacheAndReload()}
              style={[
                styles.secondaryActionBtn,
                { borderColor: colors.border, opacity: isBusy ? 0.65 : 1 },
              ]}
            >
              <Ionicons name="trash-outline" size={15} color={colors.danger} />
              <Text style={[styles.secondaryActionText, { color: colors.danger }]}>
                {t.settings.clearCache}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          {t.settings.aboutSection}
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textSecondary }]}>
              {t.settings.version}
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>v{appVersion}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
          <Text style={[styles.aboutDesc, { color: colors.textSecondary }]}>
            {t.settings.aboutDesc}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
    paddingHorizontal: 4,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  settingBlock: {
    gap: SPACING.sm,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: RADII.md,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: RADII.sm,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  infoKey: {
    fontSize: 14,
  },
  infoVal: {
    fontSize: 14,
    fontWeight: '600',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dataActions: {
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: 12,
    borderRadius: RADII.md,
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  aboutDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
});
