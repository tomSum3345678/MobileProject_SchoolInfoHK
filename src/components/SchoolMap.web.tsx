import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { RADII, SPACING } from '@/theme/tokens';
import { openDirections, pickText } from '@/utils/schoolHelpers';
import type { School } from '@/types/school';

export interface SchoolMapProps {
  schools: School[];
  selectedSchool?: School | null;
  onSelectSchool?: (school: School) => void;
  height?: number;
  interactive?: boolean;
}

export function SchoolMap({
  schools,
  selectedSchool,
  height = 240,
}: SchoolMapProps) {
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  const focus =
    selectedSchool && selectedSchool.latitude !== null && selectedSchool.longitude !== null
      ? selectedSchool
      : schools.find((s) => s.latitude !== null && s.longitude !== null) ?? null;

  const lat = focus?.latitude ?? 22.3193;
  const lng = focus?.longitude ?? 114.1694;
  const delta = focus ? 0.008 : 0.12;

  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const markerParam = focus ? `&marker=${lat},${lng}` : '';
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${markerParam}`;

  return (
    <View style={[styles.container, { height, backgroundColor: colors.surfaceAlt }]}>
      <iframe
        title={focus ? pickText(focus.name, lang) : 'Hong Kong Schools Map'}
        src={osmUrl}
        style={{
          width: '100%',
          height: '100%',
          border: 0,
        }}
        loading="lazy"
      />
      {focus ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => void openDirections(focus, lang)}
          style={[
            styles.floatingBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="navigate-outline" size={14} color={colors.primary} />
          <Text style={[styles.floatingBtnText, { color: colors.text }]}>
            {t.detail.openInMaps}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  floatingBtn: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  floatingBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
