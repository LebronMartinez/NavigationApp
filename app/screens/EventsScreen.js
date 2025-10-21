import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const ACCENT = '#294133';
const CARD_BG = '#f7faf7';
const BORDER = '#e0e3e0';
const MUTED = '#7a8b7a';

const EVENTS = [
  {
    id: '1',
    title: 'Orientation Day',
    date: 'Oct 28, 2025',
    time: '10:00 AM',
    location: 'J Block Atrium',
    summary: 'Welcome session, campus tour and student services expo.',
    details:
      'Kick off the term with a welcome from faculty, a guided campus tour, and a services expo covering clubs, support, and facilities.',
  },
  {
    id: '2',
    title: 'Careers Workshop',
    date: 'Nov 2, 2025',
    time: '1:00 PM',
    location: 'R Block 2.14',
    summary: 'CV tips, interview practice and internship options.',
    details:
      'Bring your CV for feedback, get interview practice, and learn about local internship opportunities with partner companies.',
  },
  {
    id: '3',
    title: 'Gym Open Night',
    date: 'Nov 6, 2025',
    time: '5:30 PM',
    location: 'Windermere Gym',
    summary: 'Free access, classes showcase and membership deals.',
    details:
      'Try out the facilities for free, sample group classes, meet trainers, and grab discounted membership offers.',
  },
];

export default function EventsScreen({ navigation }) {
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>{item.date} · {item.time}</Text>
      <Text style={styles.meta}>{item.location}</Text>
      <Text style={styles.summary}>{item.summary}</Text>
      <TouchableOpacity
        style={styles.cta}
        onPress={() => navigation.navigate('Event', { event: item })}
      >
        <Text style={styles.ctaText}>View details</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}> 
        <View style={styles.headerSide}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            delayPressIn={0}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={22} color={ACCENT} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerCenter}>
          <Text style={styles.headerText}>Events</Text>
        </View>
        <View style={styles.headerSide} />
      </View>
      <FlatList
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        data={EVENTS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: {
    height: 72,
    backgroundColor: CARD_BG,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 6,
  },
  headerText: { fontSize: 18, fontWeight: '700', color: '#111' },
  headerSide: { width: 64, alignItems: 'flex-start', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backBtn: { padding: 8 },
  card: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    borderRadius: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: ACCENT, marginBottom: 4 },
  meta: { fontSize: 12, color: MUTED },
  summary: { marginTop: 8, color: '#333' },
  cta: {
    marginTop: 12,
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  ctaText: { color: ACCENT, fontWeight: '700' },
});
