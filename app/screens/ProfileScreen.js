import React from 'react';
import { View, Text, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { normalizeUid } from '../utils/uid';

export default function ProfileScreen({ navigation }) {
  const { user, signOut, isAdmin, refreshIsAdmin } = useAuth();

  const confirmSignOut = () => {
    // eslint-disable-next-line no-alert
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => await signOut() },
    ]);
  };

  const displayName = user?.user_metadata?.full_name ?? user?.email ?? (user?.id === 'guest' ? 'Guest User' : 'User');
  const userId = user?.id ?? '—';
  const normalizedId = normalizeUid(userId);
  const role = user?.role ?? (user?.id === 'guest' ? 'Guest' : 'Member');
  const displayRole = isAdmin ? 'Admin' : role;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.avatarWrap}>
            <Ionicons name="person-circle" size={78} color="#e6f2e6" />
          </View>
          <View style={styles.headerText}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} ellipsizeMode="tail" style={styles.title}>{displayName}</Text>
              {isAdmin && (
                <View style={styles.adminPill}>
                  <Text style={styles.adminPillText}>Admin</Text>
                </View>
              )}
            </View>
            <Text style={styles.sub}>{user?.email ?? 'No email'}</Text>
            {user?.id === 'guest' && <Text style={styles.guestBadge}>Signed in as Guest</Text>}
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>User ID</Text>
          <Text style={styles.infoValue}>{userId}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Role</Text>
          <Text style={[styles.infoValue, isAdmin ? styles.adminRoleText : null]}>{displayRole}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Member since</Text>
          <Text style={styles.infoValue}>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</Text>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.editButton} onPress={() => Alert.alert('Edit Profile', 'Profile editing is not implemented yet.')}> 
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>

          {isAdmin ? (
            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={styles.refreshButton}
                onPress={async () => {
                  const ok = await refreshIsAdmin();
                  Alert.alert('Role refreshed', ok ? 'You are an admin' : 'You are not an admin');
                }}
              >
                <Text style={styles.refreshText}>Refresh role</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.refreshButton} onPress={() => Alert.alert('Normalized ID', normalizedId ?? '—')}>
                <Text style={styles.refreshText}>Show normalized ID</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.signOutButton} onPress={confirmSignOut}>
                <Text style={styles.signOutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.buttonsRow}>
              <TouchableOpacity style={styles.signOutButton} onPress={confirmSignOut}>
                <Text style={styles.signOutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.backRow}>
          <Button title="Back" onPress={() => navigation.goBack()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#f0f6f0', alignItems: 'stretch', paddingTop: 18 },
  card: { flex: 1, width: '100%', maxWidth: 540, backgroundColor: '#fff', borderRadius: 16, padding: 18, elevation: 6, marginTop: 6, justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#294133', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerText: { flex: 1 },
  title: { fontSize: 20, fontWeight: '700', color: '#294133' },
  sub: { color: '#7a8b7a', marginTop: 2 },
  guestBadge: { marginTop: 6, color: '#294133', fontWeight: '600' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#294133', flexShrink: 1 },
  adminPill: { backgroundColor: '#2ecc71', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginLeft: 8, alignSelf: 'center' },
  adminPillText: { color: '#fff', fontWeight: '700' },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#eef3ee' },
  infoLabel: { color: '#7a8b7a' },
  infoValue: { color: '#233', fontWeight: '600' },
  adminRoleText: { color: '#2ecc71' },

  actionsRow: { flexDirection: 'column', justifyContent: 'flex-start', marginTop: 14 },
  editButton: { backgroundColor: '#e6f2e6', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, marginBottom: 10, alignSelf: 'stretch', alignItems: 'center' },
  editButtonText: { color: '#294133', fontWeight: '700' },
  signOutButton: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: '#f2d7d7', marginBottom: 8 },
  signOutText: { color: '#c0392b', fontWeight: '700' },


  backRow: { marginTop: 12, alignItems: 'center' },
  buttonsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-start' },
  refreshButton: { backgroundColor: '#dfefe0', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, marginRight: 8, marginBottom: 8 },
  refreshText: { color: '#294133', fontWeight: '700' },
  adminBadge: { marginTop: 6, color: '#fff', backgroundColor: '#2ecc71', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', overflow: 'hidden' },
});
