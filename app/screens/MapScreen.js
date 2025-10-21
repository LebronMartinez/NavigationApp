import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, TextInput, Alert, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';

const { height } = Dimensions.get('window');
const TOPBAR_HEIGHT = 56;
// Login palette (from SignUpScreen/LoginScreen)
const ACCENT = '#294133'; // deep green
const CARD_BG = '#f7faf7';
const BORDER = '#e0e3e0';
const MUTED = '#7a8b7a';
const MAP_BG = ACCENT; // use login background as main color on Map screen
const ACTIONS_WIDTH = 132; // fixed width for left/right action areas to keep title centered
const LIGHT_PIN = '#7CFC00'; // light green for markers

// Search overrides: map specific queries directly to known coordinates
const SEARCH_OVERRIDES = {
  'mokia': { latitude: -38.16624, longitude: 176.243816, title: 'Mokia' },
  'mokia island': { latitude: -38.16624, longitude: 176.243816, title: 'Mokia' },
};

export default function MapScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState({ latitude: -37.732856, longitude: 176.14857, latitudeDelta: 0.05, longitudeDelta: 0.05 });
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [mapType, setMapType] = useState('standard'); // 'standard' | 'satellite' | 'hybrid' | 'terrain'
  const [gymMarker, setGymMarker] = useState(null);
  const mapRef = useRef(null);
  const { isAdmin } = useAuth?.() || { isAdmin: false };

  const fixedMarker = { latitude: -37.732867, longitude: 176.148597, title: 'Toi Ohomai' };
  const windermereBuildings = [
    { id: 'j-block', name: 'J Block', lat: -37.73199, lon: 176.14601 },
    { id: 'r-block', name: 'R Block', lat: -37.7323, lon: 176.14783 },
    { id: 'canteen', name: 'Canteen', lat: -37.73243, lon: 176.14766 },
    { id: 'h-block', name: 'H Block', lat: -37.73249, lon: 176.14716 },
    { id: 'm-block', name: 'M Block', lat: -37.73264, lon: 176.14804 },
    { id: 'c-block', name: 'C Block', lat: -37.73305, lon: 176.14811 },
  ];

  const [routeCoords, setRouteCoords] = useState([]);
  const [routeSteps, setRouteSteps] = useState([]);
  const [routeSummary, setRouteSummary] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const goToMyLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow location to center the map on you.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = pos.coords;
      const next = { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
      setRegion(next);
      if (mapRef.current) {
        mapRef.current.animateToRegion(next, 600);
      }
    } catch (e) {
      console.warn('goToMyLocation', e);
      Alert.alert('Location error', 'Could not get your current location.');
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        // We intentionally do not recenter the map on mount; keep campus in view.
      } catch (e) {
        console.warn('Location init error', e);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Ensure all campus markers are visible on load
  useEffect(() => {
    const t = setTimeout(() => {
      try { fitToMarkers(); } catch {}
    }, 350);
    return () => clearTimeout(t);
  }, []);

  const fitToMarkers = () => {
    const coords = windermereBuildings.map(b => ({ latitude: b.lat, longitude: b.lon }));
    coords.push({ latitude: fixedMarker.latitude, longitude: fixedMarker.longitude });
    if (gymMarker) coords.push({ latitude: gymMarker.latitude, longitude: gymMarker.longitude });
    if (mapRef.current && coords.length) {
      setTimeout(() => {
        mapRef.current.fitToCoordinates(coords, { edgePadding: { top: 80, right: 40, bottom: 160, left: 40 }, animated: true });
      }, 200);
    }
  };
  // Fetch Gym coordinates once (non-blocking)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const q = 'Toi Ohomai Windermere Gym';
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`;
        const resp = await fetch(url, { headers: { 'User-Agent': 'PathfinderApp/1.0' } });
        const data = await resp.json();
        if (!cancelled && Array.isArray(data) && data.length) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
            setGymMarker({ latitude: lat, longitude: lon, title: 'Gym' });
          }
        }
      } catch (e) {
        console.warn('Gym lookup failed', e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const geocodeAddress = async (address) => {
    if (!address) return;
    // Check overrides first (case-insensitive)
    const key = String(address).trim().toLowerCase();
    if (SEARCH_OVERRIDES[key]) {
      const { latitude, longitude, title } = SEARCH_OVERRIDES[key];
      const nextRegion = { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
      setRegion(nextRegion);
      setSelectedMarker({ latitude, longitude, title: title || 'Selected', source: 'custom' });
      return;
    }
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
      const resp = await fetch(url, { headers: { 'User-Agent': 'PathfinderApp/1.0' } });
      const data = await resp.json();
      if (!data || !data.length) throw new Error('No results');
      const first = data[0];
      const lat = parseFloat(first.lat);
      const lon = parseFloat(first.lon);
  setRegion({ latitude: lat, longitude: lon, latitudeDelta: 0.01, longitudeDelta: 0.01 });
  setSelectedMarker({ latitude: lat, longitude: lon, source: 'custom' });
    } catch (e) {
      Alert.alert('Not found', 'Could not find that location. Try "Toi Ohomai".');
      console.warn('geocode error', e);
    }
  };

  const computeRouteTo = async (destArg) => {
    try {
      setIsRouting(true);
      let originLat = null;
      let originLng = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({});
          originLat = pos.coords.latitude;
          originLng = pos.coords.longitude;
        }
      } catch {}
      // Fallback to current map region if no permission or error
      if (originLat == null || originLng == null) {
        originLat = region?.latitude ?? fixedMarker.latitude;
        originLng = region?.longitude ?? fixedMarker.longitude;
      }
      let dest = destArg || selectedMarker || fixedMarker;
      if (!dest) {
        Alert.alert('No destination', 'Please select a destination marker first.');
        setIsRouting(false);
        return;
      }
      const destLat = dest.latitude;
      const destLng = dest.longitude;
  // Increase snapping radius so campus points off-road still snap to the nearest road
  const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true&radiuses=300;300`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (!data || !data.routes || !data.routes.length) {
        Alert.alert('Route error', 'Could not compute a route.');
        setIsRouting(false);
        return;
      }
      const route = data.routes[0];
      const coords = route.geometry.coordinates.map(c => ({ latitude: c[1], longitude: c[0] }));
      setRouteCoords(coords);
      setRouteSummary({ distance: route.distance, duration: route.duration });
      const steps = [];
      if (route.legs && route.legs.length) {
        route.legs.forEach(leg => {
          if (leg.steps && leg.steps.length) {
            leg.steps.forEach(s => {
              steps.push({ distance: s.distance, duration: s.duration, instruction: s.maneuver && s.maneuver.instruction ? s.maneuver.instruction : s.name });
            });
          }
        });
      }
      setRouteSteps(steps);
      if (mapRef.current && coords.length) {
        setTimeout(() => mapRef.current.fitToCoordinates(coords, { edgePadding: { top: 80, right: 40, bottom: 160, left: 40 }, animated: true }), 200);
      }
    } catch (e) {
      console.warn('computeRouteTo', e);
      Alert.alert('Routing failed', e.message || String(e));
    } finally {
      setIsRouting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top bar: light grey, centered title */}
        <View style={styles.topBarGrey}>
          <View style={styles.sideActions}>
            <TouchableOpacity
              onPressIn={() => setShowMenu((v) => !v)}
              delayPressIn={0}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.iconBtn}
            >
              <Ionicons name="menu" size={22} color={ACCENT} />
            </TouchableOpacity>
          </View>
          <View style={styles.topBarCenter} pointerEvents="none">
            <Text style={styles.topBarTitle}>TOI OHOMAI</Text>
          </View>
          <View style={styles.rightActions}>
            <TouchableOpacity
              onPress={fitToMarkers}
              delayPressIn={0}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={[styles.iconBtn, { marginRight: 6 }]}
            >
              <MaterialCommunityIcons name="image-filter-center-focus" size={22} color={ACCENT} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              delayPressIn={0}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.iconBtn}
            >
              <Ionicons name="person-circle" size={22} color={ACCENT} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Map area with green background to emulate wireframe */}
        <View style={styles.mapWrapper}>
          <MapView
            ref={mapRef}
            style={styles.map}
            region={region}
            mapType={mapType}
            showsUserLocation={true}
            onRegionChangeComplete={(r) => setRegion(r)}
            onPress={undefined}
            onLongPress={(e) => {
              const { latitude, longitude } = e.nativeEvent.coordinate;
              setSelectedMarker({ latitude, longitude, source: 'custom' });
            }}
          >
            {selectedMarker?.source === 'custom' && (
              <Marker
                coordinate={{ latitude: selectedMarker.latitude, longitude: selectedMarker.longitude }}
                title="Selected"
                pinColor={LIGHT_PIN}
              />
            )}
            {/* Toi Ohomai marker (scales larger when zooming out) */}
            <Marker
              coordinate={fixedMarker}
              title={fixedMarker.title}
              anchor={{ x: 0.5, y: 1 }}
              tracksViewChanges={false}
              zIndex={1000}
              onPress={() => setSelectedMarker({ latitude: fixedMarker.latitude, longitude: fixedMarker.longitude, title: fixedMarker.title, source: 'marker' })}
            >
              {(() => {
                const d = region?.latitudeDelta ?? 0.01;
                const minD = 0.005;
                const maxD = 0.25;
                const t = Math.max(0, Math.min(1, (d - minD) / (maxD - minD)));
                const size = Math.round(28 + t * 18); // 28px near, up to 46px when zoomed out
                return (
                  <View pointerEvents="none">
                    <MaterialCommunityIcons name="map-marker" size={size} color={ACCENT} />
                  </View>
                );
              })()}
            </Marker>
            {gymMarker && (
              <Marker
                key="gym"
                coordinate={{ latitude: gymMarker.latitude, longitude: gymMarker.longitude }}
                title={gymMarker.title || 'Gym'}
                pinColor={LIGHT_PIN}
                onPress={() => setSelectedMarker({ latitude: gymMarker.latitude, longitude: gymMarker.longitude, title: gymMarker.title || 'Gym', source: 'marker' })}
              />
            )}
            {windermereBuildings.map(b => (
              <Marker
                key={b.id}
                coordinate={{ latitude: b.lat, longitude: b.lon }}
                title={b.name}
                pinColor={LIGHT_PIN}
                onPress={() => setSelectedMarker({ latitude: b.lat, longitude: b.lon, title: b.name, source: 'marker' })}
              />
            ))}
            {routeCoords && routeCoords.length > 0 && (
              <Polyline
                coordinates={routeCoords}
                strokeWidth={5}
                strokeColor="#32CD32"
              />
            )}
          </MapView>

          {/* Floating Satellite toggle */}
          <TouchableOpacity
            onPress={() => setMapType((t) => (t === 'standard' ? 'satellite' : 'standard'))}
            activeOpacity={0.8}
            style={styles.fabSatellite}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialCommunityIcons
              name={mapType === 'standard' ? 'satellite-variant' : 'map-outline'}
              size={22}
              color={ACCENT}
            />
          </TouchableOpacity>

          {/* Floating centered search bar */}
          <View style={styles.searchBarContainer} pointerEvents="auto">
            <View style={styles.searchBar}>
              <TextInput value={search} onChangeText={setSearch} placeholder="Search (e.g. Toi Ohomai)" placeholderTextColor={MUTED} style={{ height: 40, color: ACCENT }} onSubmitEditing={() => geocodeAddress(search)} />
            </View>
          </View>

          {/* Floating center marker above bottom bar */}
          <View style={styles.userMarkerOuter} pointerEvents="none">
            <View style={styles.userMarkerInner} />
          </View>
        </View>

  {/* Light bottom bar with center round marker and side buttons */}
        <View style={styles.bottomBar}>
          <View style={styles.bottomItem}>
            <TouchableOpacity
              style={styles.bottomSideBtn}
              onPress={() => { setRouteCoords([]); setRouteSteps([]); setRouteSummary(null); }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={26} color={ACCENT} />
            </TouchableOpacity>
            <Text style={styles.bottomLabel}>Clear</Text>
          </View>

          <View style={styles.bottomItemCenter}>
            <TouchableOpacity
              style={styles.bottomCenterBtn}
              onPress={goToMyLocation}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="locate" size={26} color={ACCENT} />
            </TouchableOpacity>
            <Text style={styles.bottomLabel}>My Location</Text>
          </View>

          <View style={styles.bottomItem}>
            <TouchableOpacity
              style={styles.bottomSideBtn}
              onPress={() => computeRouteTo(selectedMarker || fixedMarker)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialCommunityIcons name="navigation-variant" size={26} color={ACCENT} />
            </TouchableOpacity>
            <Text style={styles.bottomLabel}>Directions</Text>
          </View>
        </View>
        {/* Small route summary chip */}
        {routeSummary && (
          <View style={styles.summaryChip}>
            <Text style={styles.summaryChipText}>
              {(routeSummary.distance / 1000).toFixed(1)} km · {Math.round(routeSummary.duration / 60)} min
            </Text>
          </View>
        )}
      </View>
      {/* Simple overlay menu to emulate burger drawer */}
      {showMenu && (
        <>
          <TouchableOpacity
            style={styles.menuBackdrop}
            activeOpacity={1}
            onPress={() => setShowMenu(false)}
          />
          <View style={styles.menuPanel} pointerEvents="auto">
            <TouchableOpacity
              style={styles.menuItem}
              delayPressIn={0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => { setShowMenu(false); navigation.navigate('Profile'); }}
            >
              <Ionicons name="person" size={18} color={ACCENT} />
              <Text style={styles.menuItemText}>Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              delayPressIn={0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => { setShowMenu(false); navigation.navigate('Buildings'); }}
            >
              <MaterialCommunityIcons name="office-building" size={18} color={ACCENT} />
              <Text style={styles.menuItemText}>Buildings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              delayPressIn={0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => { setShowMenu(false); navigation.navigate('Events'); }}
            >
              <MaterialCommunityIcons name="calendar-month" size={18} color={ACCENT} />
              <Text style={styles.menuItemText}>Events</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              delayPressIn={0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => { setShowMenu(false); navigation.navigate('Details'); }}
            >
              <Ionicons name="information-circle-outline" size={18} color={ACCENT} />
              <Text style={styles.menuItemText}>Details</Text>
            </TouchableOpacity>
            {isAdmin && (
              <TouchableOpacity
                style={styles.menuItem}
                delayPressIn={0}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={() => { setShowMenu(false); navigation.navigate('Admin'); }}
              >
                <MaterialCommunityIcons name="shield-account" size={18} color={ACCENT} />
                <Text style={styles.menuItemText}>Admin</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.menuItem, { justifyContent: 'center' }]}
              delayPressIn={0}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => setShowMenu(false)}
            >
              <Text style={[styles.menuItemText, { color: '#b00' }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: MAP_BG },
  container: { flex: 1, backgroundColor: MAP_BG },
  topBar: { height: TOPBAR_HEIGHT, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderBottomWidth: 1, borderColor: '#eee' },
  iconBtn: { padding: 10, marginHorizontal: 6 },
  // If 'gap' isn't supported on your RN version, the marginHorizontal above ensures spacing
  title: { fontSize: 18, fontWeight: '700', color: '#0b8f3d' },
  map: { flex: 1, height: height - TOPBAR_HEIGHT - 100 },
  searchRow: { flexDirection: 'row', padding: 10, alignItems: 'center' },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, paddingHorizontal: 10, height: 40, marginRight: 8 },
  routeBtn: { backgroundColor: '#1e90ff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  summaryCard: { position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: '#fff', borderRadius: 8, padding: 10, shadowColor: '#000', shadowOpacity: 0.1, elevation: 3, maxHeight: 220 },
  summaryText: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  stepIndex: { width: 20, fontWeight: '700' },
  stepText: { flex: 1 },
  clearBtn: { backgroundColor: '#d9534f', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginLeft: 8 },
  summaryChip: {
    position: 'absolute',
    top: 74,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e3e0',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  summaryChipText: {
    color: '#111',
    fontWeight: '700',
    fontSize: 12,
  },
  bottomBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 24,
    height: 68,
    backgroundColor: '#f7faf7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 20,
    paddingBottom: 8,
    paddingTop: 6,
    zIndex: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 14,
    borderWidth: 1,
    borderColor: '#e0e3e0',
  },
  bottomSideBtn: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomItemCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  bottomCenterBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
  }
  ,
  bottomLabel: {
    marginTop: 4,
    fontSize: 11,
    color: '#294133',
    fontWeight: '600',
  },
  topBarGrey: {
    height: 64,
    backgroundColor: '#f7faf7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e3e0',
    zIndex: 60,
    elevation: 8,
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
  },
  topBarTitle: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
  },
  sideActions: {
    width: ACTIONS_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
    width: ACTIONS_WIDTH,
    justifyContent: 'flex-end',
  },
  searchBarContainer: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 30,
  },
  searchBar: {
    width: '70%',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    justifyContent: 'center',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e3e0',
  },
  mapWrapper: {
    flex: 1,
    backgroundColor: MAP_BG,
  },
  fabSatellite: {
    position: 'absolute',
    top: 12,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: BORDER,
    zIndex: 50,
  },
  userMarkerOuter: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 92,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMarkerInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#294133',
  },
  fixedMarkerOuter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e6e9eb',
  },
  fixedMarkerInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#294133',
  },
  menuBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.15)',
    zIndex: 95,
  },
  menuPanel: {
    position: 'absolute',
    top: 64,
    left: 0,
    width: 240,
    backgroundColor: CARD_BG,
    borderRightWidth: 1,
    borderRightColor: BORDER,
    paddingVertical: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    zIndex: 120,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
  },
  menuItemText: {
    color: ACCENT,
    fontWeight: '600',
  },
});