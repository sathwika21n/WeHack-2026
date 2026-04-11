import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { Card } from '@/components/Card';
import { Text, View } from '@/components/Themed';
import { useSummary } from '@/context/SummaryContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function SummaryScreen() {
  const { summary } = useSummary();
  const scheme = useColorScheme() ?? 'light';
  const text = Colors[scheme].text;
  const muted = Colors[scheme].muted;
  const tint = Colors[scheme].tint;

  const mdStyles = useMemo(
    () => ({
      body: { color: text, fontSize: 16, lineHeight: 24 },
      heading1: { color: text, fontSize: 24, fontWeight: '700' as const, marginBottom: 8 },
      heading2: { color: text, fontSize: 18, fontWeight: '700' as const, marginTop: 16, marginBottom: 8 },
      bullet_list: { marginBottom: 8 },
      list_item: { color: text, fontSize: 15, lineHeight: 22 },
      em: { color: muted, fontStyle: 'italic' as const },
      strong: { color: text, fontWeight: '700' as const },
      link: { color: tint },
    }),
    [text, muted, tint]
  );

  if (!summary.summaryMarkdown) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No summary yet</Text>
        <Text style={[styles.emptyBody, { color: muted }]}>
          Complete the check-in on the Survey tab to generate documentation-style notes here.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.flex}>
      {summary.suggestProviders ? (
        <Card style={styles.banner}>
          <Text style={styles.bannerTitle}>Consider follow-up</Text>
          <Text style={[styles.bannerBody, { color: muted }]}>{summary.providerNote}</Text>
        </Card>
      ) : (
        <Card style={styles.bannerMuted}>
          <Text style={styles.bannerTitle}>General guidance</Text>
          <Text style={[styles.bannerBody, { color: muted }]}>{summary.providerNote}</Text>
        </Card>
      )}

      <View style={styles.doc}>
        <Markdown style={mdStyles}>{summary.summaryMarkdown}</Markdown>
      </View>

      <Text style={[styles.footer, { color: muted }]}>
        Response id: {summary.responseId ?? '—'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  empty: { flex: 1, padding: 24, justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptyBody: { fontSize: 15, lineHeight: 22 },
  banner: { marginBottom: 16 },
  bannerMuted: { marginBottom: 16, opacity: 0.95 },
  bannerTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  bannerBody: { fontSize: 14, lineHeight: 20 },
  doc: { marginBottom: 24 },
  footer: { fontSize: 12 },
});
