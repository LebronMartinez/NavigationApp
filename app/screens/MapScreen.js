import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, TextInput, Alert, Platform, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

const { height } = Dimensions.get('window');
const TOPBAR_HEIGHT = 60;
const BOTTOMBAR_HEIGHT = 70;
const MAP_HEIGHT = height - TOPBAR_HEIGHT - BOTTOMBAR_HEIGHT - 40;

const DARK_GREEN = '#2d4233';
const LIGHT_GREEN = '#a6ce93';
const LIGHT_GRAY = '#e0e3e0';
const WHITE = '#fff';

export default function MapScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerAnim = useState(new Animated.Value(-260))[0];
  const [region, setRegion] = useState({
    latitude: -37.732856,
    longitude: 176.148570,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [marker, setMarker] = useState({
    latitude: -37.732856,
    longitude: 176.148570,
  });

  // Side drawer handlers
  const handleMenu = () => {
    setDrawerOpen(true);
    Animated.timing(drawerAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  };
  const handleCloseDrawer = () => {
    Animated.timing(drawerAnim, {
      toValue: -260,
      duration: 200,
      useNativeDriver: false,
    }).start(() => setDrawerOpen(false));
  };
  const handleProfile = () => navigation.replace('Login');

  // Bottom bar handlers
  const handleCancel = () => {
    Alert.alert('Navigation cancelled');
    setMarker({ latitude: -37.732856, longitude: 176.148570 });
    setRegion({
      latitude: -37.732856,
      longitude: 176.148570,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };
  const handleCenter = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required to center the map.');
      return;
    }
    let location = await Location.getCurrentPositionAsync({});
    setRegion({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
    setMarker({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
  };
  const handleMap = () => {
    Alert.alert('Reroute', 'Rerouting to a new destination!');
    // Example: move marker to a new location (simulate reroute)
    setMarker({ latitude: -37.74, longitude: 176.16 });
    setRegion({
      latitude: -37.74,
      longitude: 176.16,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  // Search bar handler (simulate search by moving marker)
  const handleSearch = () => {
    if (search.trim().toLowerCase() === 'toi ohomai') {
      setRegion({
        latitude: -37.732856,
        longitude: 176.148570,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      setMarker({ latitude: -37.732856, longitude: 176.148570 });
    } else if (search.trim().toLowerCase() === 'rotorua') {
      setRegion({
        latitude: -38.1368,
        longitude: 176.2497,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
      setMarker({ latitude: -38.1368, longitude: 176.2497 });
    } else {
      Alert.alert('Not found', 'Location not recognized. Try "Toi Ohomai" or "Rotorua".');
    }
  };


  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Side Drawer */}
        {drawerOpen && (
          <TouchableOpacity style={styles.drawerOverlay} activeOpacity={1} onPress={handleCloseDrawer} />
        )}
        <Animated.View style={[styles.drawer, { left: drawerAnim }]}> 
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>Menu</Text>
            <TouchableOpacity onPress={handleCloseDrawer} style={styles.drawerCloseBtn} accessibilityLabel="Close Menu">
              <Ionicons name="close" size={28} color={DARK_GREEN} />
            </TouchableOpacity>
          </View>
          {/* Add drawer items here */}
          <TouchableOpacity style={styles.drawerItem} onPress={() => { handleCloseDrawer(); navigation.navigate('Details'); }}>
            <Ionicons name="information-circle-outline" size={22} color={DARK_GREEN} style={{ marginRight: 10 }} />
            <Text style={styles.drawerItemText}>Details</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleMenu} style={styles.iconButton} accessibilityLabel="Menu">
            <Ionicons name="menu" size={28} color={WHITE} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>TOI OHOMAI</Text>
          <TouchableOpacity onPress={handleProfile} style={styles.iconButton} accessibilityLabel="Profile">
            <Ionicons name="person-circle" size={28} color={WHITE} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '90%' }}>
            <TextInput
              style={[styles.searchBar, { flex: 1 }]}
              placeholder="Search location..."
              placeholderTextColor="#888"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <TouchableOpacity onPress={handleSearch} style={{ marginLeft: 8 }} accessibilityLabel="Search">
              <Ionicons name="search" size={22} color={DARK_GREEN} />
            </TouchableOpacity>
          </View>
        </View>

        {Platform.OS !== 'web' && (
          <View style={styles.mapWrapper}>
            <MapView
              style={StyleSheet.absoluteFill}
              region={region}
              customMapStyle={[]}
            >
              <Marker
                coordinate={marker}
                title="You are here"
                description="Welcome to Pathfinder!"
                pinColor={DARK_GREEN}
              />
            </MapView>
          </View>
        )}

        {/* Bottom Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bottomButton} onPress={handleCancel} accessibilityLabel="Cancel">
            <MaterialCommunityIcons name="close" size={32} color={WHITE} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.bottomButton, styles.centerButton]} onPress={handleCenter} accessibilityLabel="Center">
            <MaterialCommunityIcons name="map-marker" size={32} color={DARK_GREEN} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomButton} onPress={handleMap} accessibilityLabel="Map">
            <MaterialCommunityIcons name="map-outline" size={32} color={WHITE} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  drawerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    zIndex: 10,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 260,
    backgroundColor: WHITE,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: LIGHT_GRAY,
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: DARK_GREEN,
  },
  drawerCloseBtn: {
    padding: 4,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  drawerItemText: {
    fontSize: 16,
    color: DARK_GREEN,
    fontWeight: '500',
  },
  safeArea: {
    flex: 1,
    backgroundColor: LIGHT_GRAY,
  },
  container: {
    flex: 1,
    backgroundColor: LIGHT_GRAY,
    paddingTop: 0,
  },
  topBar: {
    height: 60,
    backgroundColor: DARK_GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: DARK_GREEN,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: WHITE,
    letterSpacing: 1,
  },
  iconButton: {
    padding: 4,
  },
  searchBarContainer: {
    alignItems: 'center',
    marginVertical: 12,
  },
  searchBar: {
    width: '90%',
    maxWidth: 350,
    height: 38,
    backgroundColor: WHITE,
    borderRadius: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: LIGHT_GRAY,
    fontSize: 16,
    color: DARK_GREEN,
    elevation: 2,
  },
  mapWrapper: {
    flex: 1,
    width: '100%',
    minHeight: 200,
    borderRadius: 16,
    overflow: 'hidden',
    alignSelf: 'center',
    marginBottom: 0,
    backgroundColor: LIGHT_GREEN,
  },
  bottomBar: {
    height: 70,
    backgroundColor: DARK_GREEN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: DARK_GREEN,
    paddingBottom: Platform.OS === 'ios' ? 18 : 8,
    paddingTop: 4,
  },
  bottomButton: {
    backgroundColor: LIGHT_GRAY,
    borderRadius: 32,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    marginHorizontal: 8,
  },
  centerButton: {
    backgroundColor: WHITE,
    borderWidth: 2,
    borderColor: DARK_GREEN,
    elevation: 4,
  },
});