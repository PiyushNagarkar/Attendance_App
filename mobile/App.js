import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Crypto from 'expo-crypto';
import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { getAttendanceAppCheckToken, initializeAttendanceAppCheck } from './appCheck';

const API = Constants.expoConfig?.extra?.apiUrl || 'https://attendance-app-backend-l075.onrender.com';
const SESSION_KEY = 'attendly_access_token';
const DEVICE_KEY = 'attendly_device_binding_id';

export default function App() {
  const [authToken, setAuthToken] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [scanLocked, setScanLocked] = useState(false);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState('info');
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const lastScanAt = useRef(0);

  useEffect(() => {
    let mounted = true;
    SecureStore.getItemAsync(SESSION_KEY).then((saved) => {
      if (mounted && saved) setAuthToken(saved);
    });
    try {
      initializeAttendanceAppCheck();
    } catch (error) {
      setMessage(`App security setup is incomplete: ${error.message}`);
      setMessageKind('error');
    }
    return () => { mounted = false; };
  }, []);

  const notify = (text, kind = 'info') => {
    setMessage(text);
    setMessageKind(kind);
  };

  const api = async (path, { token = authToken, headers = {}, ...options } = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
    return data;
  };

  const signIn = async () => {
    if (!email.trim() || !password) return notify('Enter your email and password.', 'error');
    setBusy(true);
    try {
      const result = await api('/auth/login', {
        token: null,
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (result.role !== 'student') throw new Error('This mobile app is for student check-ins. Admins and teachers should use the website.');
      await SecureStore.setItemAsync(SESSION_KEY, result.access_token);
      setAuthToken(result.access_token);
      setPassword('');
      notify(`Signed in as ${result.name}. Device verification will be checked at your first scan.`, 'success');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setAuthToken(null);
    setCameraOpen(false);
    notify('Signed out. Your device registration stays on this phone.', 'info');
  };

  const getDeviceBindingId = async () => {
    let id = await SecureStore.getItemAsync(DEVICE_KEY);
    if (!id) {
      id = await Crypto.randomUUID();
      await SecureStore.setItemAsync(DEVICE_KEY, id);
    }
    return id;
  };

  const getLocationEvidence = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) throw new Error('Location permission is required for attendance check-in.');
    const fix = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest, mayShowUserSettingsDialog: true });
    return {
      latitude: fix.coords.latitude,
      longitude: fix.coords.longitude,
      gps_accuracy_m: fix.coords.accuracy,
      location_time_ms: Math.max(0, Date.now() - fix.timestamp),
      sample_count: 1,
      sample_spread_m: 0,
    };
  };

  const submitScannedToken = async (qrToken) => {
    if (busy) return;
    setCameraOpen(false);
    setBusy(true);
    setScanLocked(true);
    notify('Checking device integrity and classroom location…');
    const scanTime = Date.now() - lastScanAt.current;

    try {
      const [appCheckToken, deviceId] = await Promise.all([
        getAttendanceAppCheckToken(),
        getDeviceBindingId(),
      ]);
      let location;
      let reviewRequested = false;
      let reviewReason = null;
      try {
        location = await getLocationEvidence();
      } catch (error) {
        location = { latitude: null, longitude: null, gps_accuracy_m: null, location_time_ms: null, sample_count: 0, sample_spread_m: 0 };
        reviewRequested = true;
        reviewReason = error.message;
      }

      const result = await api('/student/check-in', {
        method: 'POST',
        headers: { 'X-Firebase-AppCheck': appCheckToken },
        body: JSON.stringify({
          token: qrToken,
          ...location,
          device_id: deviceId,
          scan_time_ms: scanTime,
          review_requested: reviewRequested,
          review_reason: reviewReason,
        }),
      });
      notify(result.message || 'Attendance check-in received.', result.status === 'present' ? 'success' : 'info');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
      setTimeout(() => setScanLocked(false), 1500);
    }
  };

  const openScanner = async () => {
    if (!cameraPermission?.granted) {
      const permission = await requestCameraPermission();
      if (!permission.granted) return notify('Allow camera access to scan the classroom QR code.', 'error');
    }
    setMessage('');
    lastScanAt.current = Date.now();
    setCameraOpen(true);
  };

  if (!authToken) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loginCard}>
          <Text style={styles.brand}>Attendly Campus</Text>
          <Text style={styles.subtitle}>Secure student attendance</Text>
          <Text style={styles.label}>Institutional email</Text>
          <TextInput autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} placeholder="student@university.edu" />
          <Text style={styles.label}>Password</Text>
          <TextInput secureTextEntry value={password} onChangeText={setPassword} style={styles.input} placeholder="Your account password" />
          {message ? <Text style={[styles.message, styles[messageKind]]}>{message}</Text> : null}
          <TouchableOpacity style={styles.primaryButton} onPress={signIn} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Sign in</Text>}
          </TouchableOpacity>
          <Text style={styles.hint}>Administrators and teachers continue to use the campus website.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View><Text style={styles.brand}>Attendly Campus</Text><Text style={styles.subtitle}>Student check-in</Text></View>
          <TouchableOpacity onPress={signOut}><Text style={styles.signOut}>Sign out</Text></TouchableOpacity>
        </View>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>CAMPUS CHECK-IN STATION</Text>
          <Text style={styles.heading}>Mark classroom attendance</Text>
          <Text style={styles.body}>Scan the rotating QR code projected by your professor while inside the lecture hall.</Text>
          {cameraOpen ? (
            <View style={styles.cameraBox}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={scanLocked || busy ? undefined : ({ data }) => {
                  setScanLocked(true);
                  submitScannedToken(data);
                }}
              />
              <Text style={styles.cameraHint}>Center the classroom QR code in the frame</Text>
              <TouchableOpacity style={styles.secondaryButton} onPress={() => setCameraOpen(false)}><Text style={styles.secondaryText}>Close camera</Text></TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.primaryButton} onPress={openScanner} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Open QR scanner</Text>}
            </TouchableOpacity>
          )}
          {message ? <Text style={[styles.message, styles[messageKind]]}>{message}</Text> : null}
          <Text style={styles.hint}>Each check-in verifies this official app and the registered phone. Your QR token is sent directly for verification and is not displayed.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eef3fa' },
  page: { flexGrow: 1, padding: 20, paddingTop: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  loginCard: { margin: 20, marginTop: 60, padding: 24, backgroundColor: '#fff', borderRadius: 22, elevation: 3 },
  card: { padding: 22, backgroundColor: '#fff', borderRadius: 22, elevation: 2 },
  brand: { fontSize: 23, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 4, color: '#637692' },
  eyebrow: { color: '#2563eb', fontWeight: '800', letterSpacing: 1, marginBottom: 12 },
  heading: { fontSize: 25, fontWeight: '800', color: '#101828', marginBottom: 8 },
  body: { color: '#637692', lineHeight: 22, marginBottom: 18 },
  label: { marginTop: 16, marginBottom: 7, fontWeight: '700', color: '#34445d' },
  input: { borderWidth: 1, borderColor: '#d7e1ef', borderRadius: 12, padding: 14, backgroundColor: '#fff', fontSize: 16 },
  primaryButton: { minHeight: 52, backgroundColor: '#2563eb', borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingHorizontal: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  secondaryButton: { backgroundColor: '#fff', borderRadius: 12, alignSelf: 'center', margin: 14, paddingHorizontal: 18, paddingVertical: 12 },
  secondaryText: { color: '#111827', fontWeight: '700' },
  signOut: { color: '#2563eb', fontWeight: '700' },
  cameraBox: { overflow: 'hidden', borderRadius: 16, backgroundColor: '#101828', marginTop: 6 },
  camera: { width: '100%', height: 390 },
  cameraHint: { color: '#fff', textAlign: 'center', paddingTop: 12 },
  message: { padding: 12, borderRadius: 10, marginTop: 16, lineHeight: 20, overflow: 'hidden' },
  info: { color: '#1d4ed8', backgroundColor: '#eff6ff' },
  success: { color: '#047857', backgroundColor: '#ecfdf5' },
  error: { color: '#b91c1c', backgroundColor: '#fef2f2' },
  hint: { color: '#64748b', lineHeight: 19, marginTop: 18, fontSize: 13 },
});
