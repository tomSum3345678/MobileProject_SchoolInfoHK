import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { RADII, SPACING } from '@/theme/tokens';
import { pickText } from '@/utils/schoolHelpers';
import type { School } from '@/types/school';

interface CompareReplaceModalProps {
  visible: boolean;
  existingSchools: School[];
  onReplace: (slotIndex: 0 | 1) => void;
  onClose: () => void;
}

export function CompareReplaceModal({
  visible,
  existingSchools,
  onReplace,
  onClose,
}: CompareReplaceModalProps) {
  const { colors } = useAppTheme();
  const { lang, t } = useI18n();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.headerRow}>
            <Ionicons name="git-compare" size={20} color={colors.compare} />
            <Text style={[styles.title, { color: colors.text }]}>
              {t.explore.compareFullTitle}
            </Text>
          </View>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {t.explore.compareFullMessage}
          </Text>

          <View style={styles.slotList}>
            {existingSchools.slice(0, 2).map((school, idx) => (
              <TouchableOpacity
                key={school.id}
                activeOpacity={0.8}
                onPress={() => onReplace(idx as 0 | 1)}
                style={[
                  styles.slotBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <View style={styles.slotInfo}>
                  <Text style={[styles.slotName, { color: colors.text }]} numberOfLines={2}>
                    {pickText(school.name, lang)}
                  </Text>
                  <Text style={[styles.slotMeta, { color: colors.textMuted }]} numberOfLines={1}>
                    {pickText(school.district, lang)} · {pickText(school.category, lang)}
                  </Text>
                </View>
                <Ionicons name="swap-horizontal" size={18} color={colors.compare} />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onClose}
            style={[styles.cancelBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
              {t.common.cancel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
  slotList: {
    gap: SPACING.sm,
    marginVertical: SPACING.xs,
  },
  slotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  slotInfo: {
    flex: 1,
    gap: 2,
  },
  slotName: {
    fontSize: 14,
    fontWeight: '600',
  },
  slotMeta: {
    fontSize: 12,
  },
  cancelBtn: {
    paddingVertical: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
