import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet } from 'react-native';

import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { fetchProviderSuggestions } from '@/lib/api';
import type { ProviderSuggestion } from '@/lib/types';

export default function CareScreen() {
  const scheme = useColorScheme() ?? 'light';
  const muted = Colors[scheme].muted;
  const tint = Colors[scheme].tint;

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ProviderSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usedLocation, setUsedLocation] = useState(false);

  const load = useCallback(async (withLocation: boolean) => {
    setLoading(true);
    setError(null);
    try {
      let lat: number | undefined;
      let lng: number | undefined;
      if (withLocation) {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm.status !== 'granted') {
          setError('Location permission denied — showing general suggestions.');
          setUsedLocation(false);
        } else {
          const pos = await Location.getCurrentPositionAsync({});
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
          setUsedLocation(true);
        }
      } else {
        setUsedLocation(false);
      }
      const list = await fetchProviderSuggestions(lat, lng);
      setItems(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load suggestions');
      setItems(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.title}>Find care</Text>
        <Text style={[styles.sub, { color: muted }]}>
          Mock listings for the hackathon base. Replace with Google Places, Apple MapKit, or a
          curated directory.
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Use my location" onPress={() => load(true)} disabled={loading} />
        <PrimaryButton
          title="General suggestions"
          variant="ghost"
          onPress={() => load(false)}
          disabled={loading}
        />
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={tint} size="large" />
        </View>
      ) : null}

      {error ? <Text style={styles.err}>{error}</Text> : null}

      {usedLocation && items ? (
        <Text style={[styles.hint, { color: muted }]}>Location sent to API (demo coordinates).</Text>
      ) : null}

      {items?.map((p, i) => (
        <Card key={`${p.name}-${i}`} style={styles.card}>
          <Text style={styles.name}>{p.name}</Text>
          {p.address ? (
            <Pressable onPress={() => p.address?.startsWith('http') && Linking.openURL(p.address)}>
              <Text style={[styles.addr, { color: tint }]}>{p.address}</Text>
            </Pressable>
          ) : null}
          {p.note ? <Text style={[styles.note, { color: muted }]}>{p.note}</Text> : null}
        </Card>
      ))}

      {!loading && items === null && !error ? (
        <Text style={[styles.placeholder, { color: muted }]}>
          Tap a button above to load placeholder gynecologist hints from the API.
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40, gap: 12 },
  header: { gap: 8, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { fontSize: 14, lineHeight: 20 },
  actions: { gap: 10, marginBottom: 8 },
  loading: { paddingVertical: 16, alignItems: 'center' },
  err: { color: '#b00020', fontSize: 14 },
  hint: { fontSize: 13 },
  card: { gap: 6 },
  name: { fontSize: 17, fontWeight: '700' },
  addr: { fontSize: 15, textDecorationLine: 'underline' },
  note: { fontSize: 14, lineHeight: 20 },
  placeholder: { fontSize: 14, lineHeight: 20, marginTop: 8 },
});
