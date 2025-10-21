import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const ACCENT = '#294133';
const CARD_BG = '#f7faf7';
const BORDER = '#e0e3e0';
const MUTED = '#7a8b7a';

export default function EventScreen({ route, navigation }) {
    const event = route?.params?.event;

    if (!event) {
        return (
            <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}> 
                <Text style={{ color: '#333' }}>No event selected.</Text>
            </View>
        );
    }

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
                        <Text style={styles.headerText}>{event.title}</Text>
                    </View>
                    <View style={styles.headerSide} />
                </View>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
                <View style={styles.section}>
                    <Text style={styles.meta}>{event.date} · {event.time}</Text>
                    <Text style={styles.meta}>{event.location}</Text>
                </View>
                <View style={styles.section}> 
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.body}>{event.details || event.summary}</Text>
                </View>
            </ScrollView>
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
            paddingHorizontal: 8,
            paddingTop: 6,
            flexDirection: 'row',
    },
        headerText: { fontSize: 18, fontWeight: '700', color: '#111', textAlign: 'center' },
        headerSide: { width: 64, alignItems: 'flex-start', justifyContent: 'center' },
        headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
        backBtn: { padding: 8 },
    section: {
        backgroundColor: CARD_BG,
        borderWidth: 1,
        borderColor: BORDER,
        padding: 14,
        borderRadius: 12,
        marginBottom: 12,
    },
    meta: { fontSize: 13, color: MUTED },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: ACCENT, marginBottom: 8 },
    body: { fontSize: 14, color: '#333', lineHeight: 20 },
});
