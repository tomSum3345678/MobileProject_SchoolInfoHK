import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { RADII, SPACING } from '@/theme/tokens';
import { formatLevelShort, pickText } from '@/utils/schoolHelpers';
import type { School } from '@/types/school';

interface SchoolCardProps {
  school: School;
  isFavorite: boolean;
  isCompared: boolean;
  onPress: (school: School) => void;
  onToggleFavorite: (school: School) => void;
  onToggleCompare: (school: School) => void;
}

export const SchoolCard = React.memo(function SchoolCard({
  school,
  isFavorite,
  isCompared,
  onPress,
  onToggleFavorite,
  onToggleCompare,
}: SchoolCardProps) {
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();
  const heartScale = useRef(new Animated.Value(1)).current;

  const handleFavoritePress = () => {
    heartScale.setValue(0.85);
    Animated.sequence([
      Animated.timing(heartScale, {
        toValue: 1.35,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
    onToggleFavorite(school);
  };

  const name = pickText(school.name, lang);
  const category = pickText(school.category, lang);
  const district = pickText(school.district, lang);
  const finance = pickText(school.financeType, lang);
  const levelLabel = formatLevelShort(school.level.en, lang);

  return (
    <Pressable
      onPress={() => onPress(school)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: isCompared ? colors.compare : colors.border,
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      {/* Top badges */}
      <View style={styles.badgeRow}>
        <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]} numberOfLines={1}>
            {levelLabel}
          </Text>
        </View>
        {finance ? (
          <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.badgeText, { color: colors.textSecondary }]} numberOfLines={1}>
              {finance}
            </Text>
          </View>
        ) : null}
      </View>

      {/* School name */}
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
        {name}
      </Text>

      {/* Meta lines */}
      <View style={styles.metaGroup}>
        <View style={styles.metaRow}>
          <Ionicons name="pricetag-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
            {category}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
            {district}
          </Text>
        </View>
      </View>

      {/* Divider + Action bar */}
      <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

      <View style={styles.actionsRow}>
        <Pressable
          onPress={handleFavoritePress}
          hitSlop={8}
          style={({ pressed }) => [
            styles.actionPill,
            {
              backgroundColor: isFavorite ? colors.heartSoft : colors.surfaceAlt,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={16}
              color={isFavorite ? colors.heart : colors.textSecondary}
            />
          </Animated.View>
          <Text
            style={[
              styles.actionText,
              { color: isFavorite ? colors.heart : colors.textSecondary },
            ]}
          >
            {isFavorite ? t.explore.removeFavorite : t.explore.addFavorite}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onToggleCompare(school)}
          hitSlop={8}
          style={({ pressed }) => [
            styles.actionPill,
            {
              backgroundColor: isCompared ? colors.compareSoft : colors.surfaceAlt,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Ionicons
            name={isCompared ? 'git-compare' : 'git-compare-outline'}
            size={16}
            color={isCompared ? colors.compare : colors.textSecondary}
          />
          <Text
            style={[
              styles.actionText,
              { color: isCompared ? colors.compare : colors.textSecondary },
            ]}
          >
            {isCompared ? t.explore.comparing : t.explore.compare}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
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
    maxWidth: '70%',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  metaGroup: {
    gap: 4,
    marginBottom: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    flex: 1,
  },
  divider: {
    height: 1,
    marginBottom: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
