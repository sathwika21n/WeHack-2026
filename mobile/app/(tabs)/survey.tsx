import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';

import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Text, View } from '@/components/Themed';
import { useSummary } from '@/context/SummaryContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { fetchSurveySchema, submitSurveyResponses } from '@/lib/api';
import type { SurveyQuestion, SurveySchema } from '@/lib/types';

export default function SurveyScreen() {
  const router = useRouter();
  const { setSummary } = useSummary();
  const scheme = useColorScheme() ?? 'light';
  const muted = Colors[scheme].muted;
  const tint = Colors[scheme].tint;

  const [schema, setSchema] = useState<SurveySchema | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const s = await fetchSurveySchema();
        if (!cancelled) setSchema(s);
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : 'Could not load survey');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setAnswer = useCallback((id: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const validationMessage = useMemo(() => {
    if (!schema) return null;
    for (const section of schema.sections) {
      for (const q of section.questions) {
        if (!q.required) continue;
        const v = answers[q.id];
        if (v === undefined || v === null || v === '') {
          return `Please answer: ${q.prompt}`;
        }
      }
    }
    return null;
  }, [schema, answers]);

  const onSubmit = useCallback(async () => {
    if (validationMessage) {
      setSubmitError(validationMessage);
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await submitSurveyResponses(answers);
      setSummary({
        responseId: res.response_id,
        summaryMarkdown: res.summary_markdown,
        suggestProviders: res.suggest_providers,
        providerNote: res.provider_note,
      });
      router.push('/summary');
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Submit failed');
    } finally {
      setSubmitting(false);
    }
  }, [answers, validationMessage, router, setSummary]);

  if (loadError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Offline or server unreachable</Text>
        <Text style={[styles.errorBody, { color: muted }]}>{loadError}</Text>
        <Text style={[styles.errorBody, { color: muted }]}>
          Start the API:{'\n'}cd backend && uvicorn app.main:app --reload
        </Text>
      </View>
    );
  }

  if (!schema) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={tint} />
        <Text style={{ marginTop: 12, color: muted }}>Loading survey…</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.h1}>{schema.title}</Text>
        <Text style={[styles.desc, { color: muted }]}>{schema.description}</Text>
      </View>

      {schema.sections.map((section) => (
        <View key={section.id} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.description ? (
            <Text style={[styles.sectionDesc, { color: muted }]}>{section.description}</Text>
          ) : null}
          {section.questions.map((q) => (
            <QuestionBlock
              key={q.id}
              question={q}
              value={answers[q.id]}
              onChange={setAnswer}
              mutedColor={muted}
              tint={tint}
            />
          ))}
        </View>
      ))}

      {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}

      <PrimaryButton
        title={submitting ? 'Submitting…' : 'Generate summary'}
        onPress={onSubmit}
        disabled={submitting}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
}

function QuestionBlock({
  question: q,
  value,
  onChange,
  mutedColor,
  tint,
}: {
  question: SurveyQuestion;
  value: unknown;
  onChange: (id: string, v: unknown) => void;
  mutedColor: string;
  tint: string;
}) {
  const scheme = useColorScheme() ?? 'light';
  const textColor = Colors[scheme].text;

  return (
    <Card style={styles.qCard}>
      <Text style={styles.prompt}>
        {q.prompt}
        {q.required ? <Text style={{ color: tint }}> *</Text> : null}
      </Text>
      {q.help_text ? (
        <Text style={[styles.help, { color: mutedColor }]}>{q.help_text}</Text>
      ) : null}

      {q.type === 'single_select' && q.options ? (
        <View style={styles.options}>
          {q.options.map((opt) => {
            const selected = value === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => onChange(q.id, opt.id)}
                style={[styles.optionRow, selected && { borderColor: tint }]}>
                <View
                  style={[
                    styles.radioOuter,
                    { borderColor: selected ? tint : mutedColor },
                  ]}>
                  {selected ? <View style={[styles.radioInner, { backgroundColor: tint }]} /> : null}
                </View>
                <Text style={styles.optionLabel}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {q.type === 'scale_1_10' ? (
        <View style={styles.scaleRow}>
          {Array.from({ length: 11 }, (_, n) => {
            const selected = value === n;
            return (
              <Pressable
                key={n}
                onPress={() => onChange(q.id, n)}
                style={[
                  styles.scaleChip,
                  selected && { backgroundColor: tint, borderColor: tint },
                ]}>
                <Text style={[styles.scaleText, selected && { color: '#fff' }]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {q.type === 'text_short' ? (
        <TextInput
          value={typeof value === 'string' ? value : ''}
          onChangeText={(t) => onChange(q.id, t)}
          placeholder="Type here…"
          placeholderTextColor={mutedColor}
          multiline
          style={[styles.input, { color: textColor, borderColor: mutedColor }]}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48, gap: 8 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  header: { marginBottom: 12, gap: 8 },
  h1: { fontSize: 22, fontWeight: '700' },
  desc: { fontSize: 15, lineHeight: 22 },
  section: { marginTop: 16, gap: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  sectionDesc: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  qCard: { marginBottom: 4, gap: 10 },
  prompt: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  help: { fontSize: 13, lineHeight: 18 },
  options: { gap: 8 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  optionLabel: { flex: 1, fontSize: 15, lineHeight: 20 },
  scaleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scaleChip: {
    minWidth: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleText: { fontSize: 14, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  submitError: { color: '#b00020', fontSize: 14, marginTop: 8 },
  submitBtn: { marginTop: 16 },
  errorTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  errorBody: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
});
