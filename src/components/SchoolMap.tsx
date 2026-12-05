import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useAppTheme } from '@/theme/useAppTheme';
import { useI18n } from '@/i18n/translations';
import { pickText } from '@/utils/schoolHelpers';
import type { School } from '@/types/school';

const HK_DEFAULT_REGION: Region = {
  latitude: 22.3193,
  longitude: 114.1694,
  latitudeDelta: 0.22,
  longitudeDelta: 0.22,
};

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
  onSelectSchool,
  height = 240,
  interactive = true,
}: SchoolMapProps) {
  const mapRef = useRef<MapView>(null);
  const { colors, isDark } = useAppTheme();
  const { lang } = useI18n();

  const mappableSchools = schools.filter(
    (s): s is School & { latitude: number; longitude: number } =>
      s.latitude !== null && s.longitude !== null
  );

  const focusTarget =
    selectedSchool && selectedSchool.latitude !== null && selectedSchool.longitude !== null
      ? selectedSchool
      : mappableSchools.length === 1
        ? mappableSchools[0]
        : null;

  const initialRegion: Region = focusTarget && focusTarget.latitude !== null && focusTarget.longitude !== null
    ? {
        latitude: focusTarget.latitude,
        longitude: focusTarget.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }
    : mappableSchools.length > 0
      ? {
          latitude: mappableSchools[0].latitude,
          longitude: mappableSchools[0].longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }
      : HK_DEFAULT_REGION;

  useEffect(() => {
    if (
      focusTarget &&
      focusTarget.latitude !== null &&
      focusTarget.longitude !== null &&
      mapRef.current
    ) {
      mapRef.current.animateToRegion(
        {
          latitude: focusTarget.latitude,
          longitude: focusTarget.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        350
      );
    }
  }, [focusTarget?.id, focusTarget?.latitude, focusTarget?.longitude]);

  return (
    <View style={[styles.container, { height, backgroundColor: colors.surfaceAlt }]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
      >
        {mappableSchools.map((school) => {
          const isSelected = selectedSchool?.id === school.id;
          return (
            <Marker
              key={school.id}
              coordinate={{
                latitude: school.latitude,
                longitude: school.longitude,
              }}
              title={pickText(school.name, lang)}
              description={pickText(school.address, lang)}
              pinColor={isSelected ? '#E11D48' : '#2563EB'}
              onPress={() => onSelectSchool?.(school)}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
});
