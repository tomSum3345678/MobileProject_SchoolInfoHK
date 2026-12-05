import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { RADII, SPACING } from '@/theme/tokens';
import { pickText } from '@/utils/schoolHelpers';
import type { FilterOption, SchoolFacets, SchoolFilters } from '@/types/school';

interface FilterSheetProps {
  visible: boolean;
  filters: SchoolFilters;
  facets: SchoolFacets;
  matchedCount: number;
  onChange: (next: SchoolFilters) => void;
  onReset: () => void;
  onClose: () => void;
}

interface FilterGroupProps {
  title: string;
  options: FilterOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
}

function FilterGroup({ title, options, selected, onSelect }: FilterGroupProps) {
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  if (options.length === 0) return null;

  return (
    <View style={styles.group}>
      <Text style={[styles.groupTitle, { color: colors.text }]}>{title}</Text>
      <View style={styles.chipWrap}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => onSelect(null)}
          style={[
            styles.chip,
            {
              backgroundColor: selected === null ? colors.primary : colors.surfaceAlt,
              borderColor: selected === null ? colors.primary : colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.chipText,
              { color: selected === null ? colors.primaryText : colors.textSecondary },
            ]}
          >
            {t.common.all}
          </Text>
        </TouchableOpacity>
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.75}
              onPress={() => onSelect(isSelected ? null : opt.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surfaceAlt,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? colors.primaryText : colors.textSecondary },
                ]}
              >
                {pickText(opt.label, lang)} ({opt.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export function FilterSheet({
  visible,
  filters,
  facets,
  matchedCount,
  onChange,
  onReset,
  onClose,
}: FilterSheetProps) {
  const { colors } = useAppTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              paddingBottom: Math.max(insets.bottom, SPACING.lg),
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]}>{t.filters.title}</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={onReset} hitSlop={8}>
                <Text style={[styles.resetText, { color: colors.primary }]}>
                  {t.common.reset}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <FilterGroup
              title={t.filters.level}
              options={facets.levels}
              selected={filters.level}
              onSelect={(level) => onChange({ ...filters, level })}
            />
            <FilterGroup
              title={t.filters.district}
              options={facets.districts}
              selected={filters.district}
              onSelect={(district) => onChange({ ...filters, district })}
            />
            <FilterGroup
              title={t.filters.financeType}
              options={facets.financeTypes}
              selected={filters.financeType}
              onSelect={(financeType) => onChange({ ...filters, financeType })}
            />
            <FilterGroup
              title={t.filters.gender}
              options={facets.genders}
              selected={filters.gender}
              onSelect={(gender) => onChange({ ...filters, gender })}
            />
            <FilterGroup
              title={t.filters.session}
              options={facets.sessions}
              selected={filters.session}
              onSelect={(session) => onChange({ ...filters, session })}
            />
            <FilterGroup
              title={t.filters.religion}
              options={facets.religions}
              selected={filters.religion}
              onSelect={(religion) => onChange({ ...filters, religion })}
            />
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onClose}
              style={[styles.applyBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.applyBtnText, { color: colors.primaryText }]}>
                {t.filters.showResults(matchedCount)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scroll: {
    maxHeight: 520,
  },
  scrollContent: {
    padding: SPACING.xl,
    gap: SPACING.xl,
  },
  group: {
    gap: SPACING.sm,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  applyBtn: {
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
