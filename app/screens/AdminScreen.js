import React, { useEffect, useState, useMemo } from 'react';
import { SafeAreaView, View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, ActivityIndicator, TextInput, RefreshControl, Modal, Clipboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export default function AdminScreen({ navigation }) {
  const { user, isAdmin } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [showEvents, setShowEvents] = useState(false);
  const [query, setQuery] = useState('');
  const [filterAdmins, setFilterAdmins] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [page, setPage] = useState(0);
  const pageSize = 30;
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');

  const fetchProfiles = async ({ reset = true } = {}) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(0);
        setHasMore(true);
      } else {
        setLoadingMore(true);
      }

      const offset = reset ? 0 : (page + 1) * pageSize;
      const from = offset;
      const to = offset + pageSize - 1;

      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, is_admin, created_at, last_sign_in_at')
        .order(sortBy, { ascending: sortDir === 'asc' })
        .range(from, to);

      if (error) {
        console.error(error);
      } else {
        const arr = data || [];
        if (reset) setProfiles(arr);
        else setProfiles(p => [...p, ...arr]);
        setHasMore(arr.length === pageSize);
        if (!reset) setPage(prev => prev + 1);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfiles({ reset: true });
    setRefreshing(false);
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    await fetchProfiles({ reset: false });
  };

  useEffect(() => {
    if (!isAdmin) return;
    fetchProfiles();

    // load recent events
    const fetchEvents = async () => {
      const { data } = await supabase.from('auth_events').select('id, user_id, email, event_type, created_at').order('created_at', { ascending: false }).limit(50);
      setEvents(data || []);
    };
    fetchEvents();

    const channelProfiles = supabase
      .channel('public:profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchProfiles())
      .subscribe();

    const channelEvents = supabase
      .channel('public:auth_events')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'auth_events' }, (payload) => {
        setEvents(e => [payload.new, ...e].slice(0, 50));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channelProfiles);
      supabase.removeChannel(channelEvents);
    };
  }, [isAdmin]);

  const toggleAdmin = async (p) => {
    const makeAdmin = !p.is_admin;
    Alert.alert(
      `${makeAdmin ? 'Make' : 'Remove'} admin`,
      `${makeAdmin ? 'Grant' : 'Revoke'} admin to ${p.email}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'OK',
          onPress: async () => {
            const { error } = await supabase.from('profiles').update({ is_admin: makeAdmin }).eq('id', p.id);
            if (error) Alert.alert('Error', error.message);
            else fetchProfiles();
          },
        },
      ]
    );
  };

  const exportCsv = async () => {
    if (!profiles || profiles.length === 0) {
      Alert.alert('No profiles', 'No profiles to export');
      return;
    }
    const rows = profiles.map(p => [p.id, p.email, p.full_name || '', p.is_admin ? 'true' : 'false', p.created_at || '', p.last_sign_in_at || ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const header = 'id,email,full_name,is_admin,created_at,last_sign_in_at';
    const csv = [header, ...rows].join('\n');
    // copy to clipboard
    try {
      await Clipboard.setString(csv);
      Alert.alert('Exported', 'CSV copied to clipboard. Paste it into a file.');
    } catch (e) {
      console.warn('exportCsv error', e);
      Alert.alert('Export failed', 'Could not copy to clipboard');
    }
  };

  const filtered = useMemo(() => {
    let list = profiles || [];
    if (filterAdmins) list = list.filter(p => p.is_admin);
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(p => (p.email || '').toLowerCase().includes(q) || (p.full_name || '').toLowerCase().includes(q));
    }
    return list;
  }, [profiles, query, filterAdmins]);

  if (!isAdmin) return (
    <SafeAreaView style={styles.center}>
      <Text style={{ fontSize: 16 }}>Admin access required</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRowTop}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={20} color="#294133" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, styles.headerTitleCentered]} numberOfLines={1} ellipsizeMode="tail">Admin — Profiles</Text>
        <View style={{ width: 36 }} />
      </View>
      {loading ? <ActivityIndicator style={{ marginTop: 20 }} /> : (
        <View style={styles.content}>
          <View style={styles.controlsRow}>
            <TextInput
              placeholder="Search by name or email"
              value={query}
              onChangeText={setQuery}
              style={styles.searchInput}
              returnKeyType="search"
            />
            <TouchableOpacity style={[styles.filterBtn, filterAdmins ? styles.filterOn : null]} onPress={() => setFilterAdmins(f => !f)}>
              <Text style={styles.filterText}>{filterAdmins ? 'Admins' : 'All'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.exportBtn} onPress={exportCsv}>
              <Text style={styles.exportText}>Export</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={filtered}
            style={styles.profilesList}
            keyExtractor={i => i.id ?? i.email}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            onEndReachedThreshold={0.5}
            onEndReached={loadMore}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={loadingMore ? <ActivityIndicator style={{ margin: 12 }} /> : null}
            
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => setSelectedProfile(item)}>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.profileName} numberOfLines={1} ellipsizeMode="tail">{item.full_name ?? item.email}</Text>
                    <Text style={styles.profileEmail} numberOfLines={1} ellipsizeMode="tail">{item.email}</Text>
                  </View>
                  <TouchableOpacity style={[styles.adminButton, item.is_admin ? styles.adminOn : null, styles.adminButtonAlign]} onPress={() => toggleAdmin(item)}>
                    <Text style={[styles.adminButtonText, item.is_admin ? { color: '#fff' } : null]}>{item.is_admin ? 'Admin' : 'Make Admin'}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContainer}
          />

          <TouchableOpacity style={{ marginTop: 12 }} onPress={() => setShowEvents(s => !s)}>
            <Text style={styles.toggleEventsText}>{showEvents ? 'Hide' : 'Show'} recent auth events</Text>
          </TouchableOpacity>

          {showEvents && (
            <FlatList
              style={styles.eventsList}
              data={events}
              keyExtractor={i => String(i.id)}
              renderItem={({ item }) => (
                <View style={styles.eventRow}>
                  <Text style={styles.eventEmail}>{item.email ?? item.user_id}</Text>
                  <Text style={styles.eventMeta}>{item.event_type} — {new Date(item.created_at).toLocaleString()}</Text>
                </View>
              )}
            />
          )}

          <Modal visible={!!selectedProfile} animationType="slide" transparent>
            <SafeAreaView style={styles.modalWrap}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>{selectedProfile?.full_name ?? selectedProfile?.email}</Text>
                <Text style={styles.modalText}>Email: {selectedProfile?.email}</Text>
                <Text style={styles.modalText}>ID: {selectedProfile?.id}</Text>
                <Text style={styles.modalText}>Created: {selectedProfile?.created_at ? new Date(selectedProfile.created_at).toLocaleString() : '—'}</Text>
                <Text style={styles.modalText}>Last sign-in: {selectedProfile?.last_sign_in_at ? new Date(selectedProfile.last_sign_in_at).toLocaleString() : '—'}</Text>
                <View style={{ flexDirection: 'row', marginTop: 12 }}>
                  <TouchableOpacity style={[styles.adminButton, selectedProfile?.is_admin ? styles.adminOn : null, { marginRight: 8 }]} onPress={() => { toggleAdmin(selectedProfile); setSelectedProfile(null); }}>
                    <Text style={[styles.adminButtonText, selectedProfile?.is_admin ? { color: '#fff' } : null]}>{selectedProfile?.is_admin ? 'Revoke' : 'Make Admin'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedProfile(null)}>
                    <Text style={{ color: '#294133', fontWeight: '700' }}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </SafeAreaView>
          </Modal>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 6, backgroundColor: '#fff' },
  headerTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4, color: '#294133' },
  headerTitleCentered: { textAlign: 'center', flex: 1, marginHorizontal: 6 },
  headerRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  backBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: '#eef6ee' },
  listContainer: { paddingBottom: 14 },
  flatContent: { paddingBottom: 14 },
  row: { flexDirection: 'row', paddingVertical: 6, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
  profileName: { fontWeight: '700', fontSize: 13, color: '#233' },
  profileEmail: { color: '#666', fontSize: 11 },
  adminButton: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#294133', backgroundColor: '#e6f2e6', minWidth: 56, alignItems: 'center' },
  adminButtonText: { color: '#294133', fontWeight: '700', fontSize: 12 },
  adminOn: { backgroundColor: '#294133', borderColor: '#294133' },
  adminButtonAlign: { marginLeft: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toggleEventsText: { color: '#294133', fontWeight: '700' },
  eventRow: { paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#eee' },
  eventEmail: { fontWeight: '700', fontSize: 12 },
  eventMeta: { color: '#666', fontSize: 11 },
  content: { flex: 1 },
  profilesList: { flex: 1 },
  eventsList: { maxHeight: 180 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 },
  searchInput: { flex: 1, backgroundColor: '#f5f9f5', paddingHorizontal: 6, paddingVertical: 5, borderRadius: 8, marginRight: 6, borderWidth: 1, borderColor: '#eef6ee', fontSize: 12 },
  filterBtn: { paddingHorizontal: 6, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#294133', backgroundColor: '#fff', marginRight: 6, minWidth: 48, alignItems: 'center' },
  filterOn: { backgroundColor: '#294133' },
  filterText: { color: '#294133', fontWeight: '700', fontSize: 13 },
  exportBtn: { paddingHorizontal: 6, paddingVertical: 5, borderRadius: 8, backgroundColor: '#dfefe0', minWidth: 48, alignItems: 'center' },
  exportText: { color: '#294133', fontWeight: '700', fontSize: 12 },
  modalWrap: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', padding: 8 },
  modalCard: { backgroundColor: '#fff', borderRadius: 8, padding: 10, marginHorizontal: 18, maxHeight: '78%', minWidth: 220 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6, color: '#233' },
  modalText: { color: '#444', marginBottom: 6, fontSize: 13 },
  closeBtn: { backgroundColor: '#eef6ee', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, justifyContent: 'center' },
  adminButtonAlign: { marginLeft: 8 },
});
