import { StatusBar } from 'expo-status-bar';
import { Platform, ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function ModalScreen() {
  const scheme = useColorScheme() ?? 'light';
  const muted = Colors[scheme].muted;

  return (
    <ScrollView contentContainerStyle={styles.scroll} style={styles.flex}>
      <View style={styles.block}>
        <Text style={styles.title}>About EndoTrack</Text>
        <Text style={[styles.body, { color: muted }]}>
          EndoTrack is a hackathon starter for tracking symptoms and preparing for conversations
          with clinicians. It combines a React Native (Expo) app with a Python (FastAPI) backend.
        </Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.title}>Medical disclaimer</Text>
        <Text style={[styles.body, { color: muted }]}>
          This application is not a medical device and does not provide diagnosis or treatment.
          Information is for educational and organizational purposes only. Always consult a
          qualified health professional for medical advice. If you have severe pain, heavy
          bleeding, or other emergency symptoms, call your local emergency number.
        </Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.title}>Privacy</Text>
        <Text style={[styles.body, { color: muted }]}>
          This base project does not include authentication or persistent storage. Anything you
          enter is sent to your own backend when you submit the survey. Before real users, add a
          privacy policy, encryption, and compliance review appropriate to your region.
        </Text>
      </View>

      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, paddingBottom: 40 },
  block: { marginBottom: 24, gap: 10 },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 22 },
});
