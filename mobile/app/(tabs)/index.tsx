import { Link } from 'expo-router';
import { StyleSheet, ScrollView } from 'react-native';

import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function HomeScreen() {
  const scheme = useColorScheme() ?? 'light';
  const muted = Colors[scheme].muted;

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.flex}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Private check-in</Text>
        <Text style={styles.title}>EndoTrack</Text>
        <Text style={[styles.subtitle, { color: muted }]}>
          Log how you feel, get a clear summary for your visit, and find care resources.
        </Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>How it works</Text>
        <Text style={[styles.cardBody, { color: muted }]}>
          1. Complete a short survey{'\n'}
          2. Receive documentation-style notes (not a diagnosis){'\n'}
          3. Explore gynecologist suggestions — wire real search when ready
        </Text>
        <Link href="/survey" asChild>
          <PrimaryButton title="Start check-in" style={styles.cta} />
        </Link>
      </Card>

      <Text style={[styles.disclaimer, { color: muted }]}>
        This app does not diagnose or treat any condition. For urgent pain or bleeding, seek
        emergency care.
      </Text>

      <Link href="/modal" asChild>
        <PrimaryButton title="About & disclaimer" variant="ghost" />
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    padding: 24,
    paddingBottom: 40,
    gap: 20,
  },
  hero: { gap: 8, marginBottom: 8 },
  kicker: { fontSize: 13, fontWeight: '600', letterSpacing: 0.5, opacity: 0.85 },
  title: { fontSize: 34, fontWeight: '700' },
  subtitle: { fontSize: 17, lineHeight: 24 },
  card: { gap: 12 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  cardBody: { fontSize: 15, lineHeight: 22 },
  cta: { marginTop: 8 },
  disclaimer: { fontSize: 13, lineHeight: 18 },
});
