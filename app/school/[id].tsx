import React, { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { useSchoolStore } from '@/store/useSchoolStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { RADII, SPACING } from '@/theme/tokens';
import {
  callPhoneNumber,
  formatLevelShort,
  openDirections,
  openExternalUrl,
  pickText,
  shareSchool,
} from '@/utils/schoolHelpers';
import { SchoolMap } from '@/components/SchoolMap';
import { EmptyState } from '@/components/EmptyState';
import { CompareReplaceModal } from '@/components/CompareReplaceModal';
import type { School } from '@/types/school';

export default function SchoolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  const schoolById = useSchoolStore((s) => s.schoolById);
  const favoriteIds = usePreferencesStore((s) => s.favoriteIds);
  const compareIds = usePreferencesStore((s) => s.compareIds);
  const toggleFavorite = usePreferencesStore((s) => s.toggleFavorite);
  const toggleCompare = usePreferencesStore((s) => s.toggleCompare);
  const replaceCompareSlot = usePreferencesStore((s) => s.replaceCompareSlot);

  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [webCopiedToast, setWebCopiedToast] = useState(false);

  const school = id ? schoolById[id] : undefined;
  const isFavorite = school ? favoriteIds.includes(school.id) : false;
  const isCompared = school ? compareIds.includes(school.id) : false;

  const existingCompareSchools = useMemo(
    () => compareIds.map((cid) => schoolById[cid]).filter((s): s is School => Boolean(s)),
    [compareIds, schoolById]
  );

  if (!school) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: t.detail.title }} />
        <EmptyState
          icon="alert-circle-outline"
          title={t.detail.notFoundTitle}
          description={t.detail.notFoundDesc}
          actionLabel={t.compare.browseSchools}
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const primaryName = pickText(school.name, lang);
  const secondaryName = lang === 'EN' ? school.name.zh : school.name.en;
  const hasDistinctSecondary = secondaryName && secondaryName !== primaryName;

  const handleComparePress = () => {
    const res = toggleCompare(school.id);
    if (res === 'full') {
      setShowReplaceModal(true);
    }
  };

  const handleShare = async () => {
    await shareSchool(school, lang);
    if (Platform.OS === 'web') {
      setWebCopiedToast(true);
      setTimeout(() => setWebCopiedToast(false), 2200);
    }
  };

  const infoRows: Array<{
    label: string;
    value: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress?: () => void;
    isLink?: boolean;
  }> = [
    {
      label: t.detail.category,
      value: pickText(school.category, lang) || t.common.notAvailable,
      icon: 'pricetag-outline',
    },
    {
      label: t.detail.district,
      value: pickText(school.district, lang) || t.common.notAvailable,
      icon: 'map-outline',
    },
    {
      label: t.detail.address,
      value: pickText(school.address, lang) || t.common.notAvailable,
      icon: 'location-outline',
    },
    {
      label: t.detail.financeType,
      value: pickText(school.financeType, lang) || t.common.notAvailable,
      icon: 'business-outline',
    },
    {
      label: t.detail.gender,
      value: pickText(school.gender, lang) || t.common.notAvailable,
      icon: 'people-outline',
    },
    {
      label: t.detail.session,
      value: pickText(school.session, lang) || t.common.notAvailable,
      icon: 'time-outline',
    },
    {
      label: t.detail.religion,
      value: pickText(school.religion, lang) || t.common.notAvailable,
      icon: 'sparkles-outline',
    },
    {
      label: t.detail.telephone,
      value: school.telephone ?? t.common.notAvailable,
      icon: 'call-outline',
      onPress: school.telephone
        ? () => void callPhoneNumber(school.telephone!)
        : undefined,
      isLink: Boolean(school.telephone),
    },
    {
      label: t.detail.fax,
      value: school.fax ?? t.common.notAvailable,
      icon: 'print-outline',
    },
    {
      label: t.detail.website,
      value: school.website ?? t.common.notAvailable,
      icon: 'globe-outline',
      onPress: school.website
        ? () => void openExternalUrl(school.website!)
        : undefined,
      isLink: Boolean(school.website),
    },
    {
      label: t.detail.schoolNo,
      value: school.schoolNo,
      icon: 'barcode-outline',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: t.detail.title,
          headerRight: () => (
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={() => void handleShare()} hitSlop={8}>
                <Ionicons name="share-outline" size={22} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => toggleFavorite(school.id)}
                hitSlop={8}
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={23}
                  color={isFavorite ? colors.heart : colors.text}
                />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {webCopiedToast ? (
          <View style={[styles.toast, { backgroundColor: colors.successSoft }]}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={[styles.toastText, { color: colors.success }]}>
              {t.detail.copiedWebShare}
            </Text>
          </View>
        ) : null}

        {/* Hero Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {formatLevelShort(school.level.en, lang)}
              </Text>
            </View>
            {school.financeType.en ? (
              <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
                <Text style={[styles.badgeText, { color: colors.textSecondary }]}>
                  {pickText(school.financeType, lang)}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.schoolName, { color: colors.text }]}>{primaryName}</Text>
          {hasDistinctSecondary ? (
            <Text style={[styles.secondaryName, { color: colors.textSecondary }]}>
              {secondaryName}
            </Text>
          ) : null}

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              disabled={!school.telephone}
              activeOpacity={0.75}
              onPress={() => school.telephone && void callPhoneNumber(school.telephone)}
              style={[
                styles.quickActionBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  opacity: school.telephone ? 1 : 0.45,
                },
              ]}
            >
              <Ionicons name="call-outline" size={20} color={colors.primary} />
              <Text style={[styles.quickActionLabel, { color: colors.text }]}>
                {t.detail.call}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={!school.website}
              activeOpacity={0.75}
              onPress={() => school.website && void openExternalUrl(school.website)}
              style={[
                styles.quickActionBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  opacity: school.website ? 1 : 0.45,
                },
              ]}
            >
              <Ionicons name="globe-outline" size={20} color={colors.primary} />
              <Text style={[styles.quickActionLabel, { color: colors.text }]}>
                {t.detail.website}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => void openDirections(school, lang)}
              style={[styles.quickActionBtn, { backgroundColor: colors.surfaceAlt }]}
            >
              <Ionicons name="navigate-outline" size={20} color={colors.primary} />
              <Text style={[styles.quickActionLabel, { color: colors.text }]}>
                {t.detail.directions}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleComparePress}
              style={[
                styles.quickActionBtn,
                {
                  backgroundColor: isCompared ? colors.compareSoft : colors.surfaceAlt,
                },
              ]}
            >
              <Ionicons
                name={isCompared ? 'git-compare' : 'git-compare-outline'}
                size={20}
                color={isCompared ? colors.compare : colors.primary}
              />
              <Text
                style={[
                  styles.quickActionLabel,
                  { color: isCompared ? colors.compare : colors.text },
                ]}
              >
                {isCompared ? t.explore.comparing : t.explore.compare}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Grid Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {infoRows.map((row, idx) => (
            <View
              key={row.label}
              style={[
                styles.infoRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
              ]}
            >
              <View style={styles.infoLabelWrap}>
                <Ionicons name={row.icon} size={16} color={colors.textMuted} />
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  {row.label}
                </Text>
              </View>
              {row.onPress ? (
                <TouchableOpacity onPress={row.onPress} style={styles.infoValueWrap}>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: colors.primary, textDecorationLine: 'underline' },
                    ]}
                  >
                    {row.value}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.infoValueWrap}>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    {row.value}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Map Card */}
        <View
          style={[
            styles.mapCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.mapHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.detail.location}
            </Text>
            <TouchableOpacity
              onPress={() => void openDirections(school, lang)}
              style={styles.mapOpenLink}
            >
              <Text style={[styles.mapOpenText, { color: colors.primary }]}>
                {t.detail.openInMaps}
              </Text>
              <Ionicons name="open-outline" size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {school.latitude !== null && school.longitude !== null ? (
            <SchoolMap schools={[school]} selectedSchool={school} height={240} />
          ) : (
            <View style={[styles.noMapBox, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name="location-outline" size={24} color={colors.textMuted} />
              <Text style={[styles.noMapText, { color: colors.textMuted }]}>
                {t.detail.noCoordinates}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <CompareReplaceModal
        visible={showReplaceModal}
        existingSchools={existingCompareSchools}
        onReplace={(slot) => {
          replaceCompareSlot(slot, school.id);
          setShowReplaceModal(false);
        }}
        onClose={() => setShowReplaceModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    marginRight: SPACING.xs,
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: 40,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  schoolName: {
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 28,
  },
  secondaryName: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 4,
    lineHeight: 21,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: SPACING.md,
    borderRadius: RADII.md,
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  infoLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 112,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoValueWrap: {
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  mapCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  mapOpenLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mapOpenText: {
    fontSize: 13,
    fontWeight: '600',
  },
  noMapBox: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.lg,
  },
  noMapText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
