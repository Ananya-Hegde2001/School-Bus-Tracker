import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from 'socket.io-client';
import axios from 'axios';

const TASK_NAME = 'background-location-task';

let socket;

TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
  if (error) return;
  const { locations } = data;
  if (!locations || !locations.length) return;
  const latest = locations[0];
  const coords = { lat: latest.coords.latitude, lng: latest.coords.longitude };
  try {
    const pending = JSON.parse((await AsyncStorage.getItem('pendingEvents')) || '[]');
    for (const evt of pending) {
      socket?.emit('location:update', evt);
    }
    await AsyncStorage.removeItem('pendingEvents');
    const cached = JSON.parse((await AsyncStorage.getItem('driverState')) || '{}');
    const payload = { busId: cached.busId, tripId: cached.tripId, coords, speed: latest.coords.speed || 0 };
    if (socket && socket.connected) {
      socket.emit('location:update', payload);
    } else {
      pending.push(payload);
      await AsyncStorage.setItem('pendingEvents', JSON.stringify(pending));
    }
  } catch (e) {
    // swallow errors in background
  }
});

export default function App() {
  const [apiBase, setApiBase] = useState('http://localhost:4000');
  const [socketPath, setSocketPath] = useState('/socket.io');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [busId, setBusId] = useState('');
  const [tripId, setTripId] = useState('');
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (token) {
      socket = io(apiBase, { path: socketPath, auth: { token } });
    }
    return () => socket?.disconnect();
  }, [token, apiBase, socketPath]);

  const login = async () => {
    const { data } = await axios.post(apiBase + '/api/auth/login', { email, password });
    setToken(data.token);
  };

  const startTrip = async () => {
    await AsyncStorage.setItem('driverState', JSON.stringify({ busId, tripId }));
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') return;
    await Location.startLocationUpdatesAsync(TASK_NAME, {
      accuracy: Location.Accuracy.Balanced,
      showsBackgroundLocationIndicator: true,
      distanceInterval: 0,
      timeInterval: 5000,
      pausesUpdatesAutomatically: true,
      foregroundService: { notificationTitle: 'Trip in progress', notificationBody: 'Sharing location' }
    });
    setStatus('on-trip');
  };

  const endTrip = async () => {
    try { await Location.stopLocationUpdatesAsync(TASK_NAME); } catch {}
    setStatus('idle');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driver App</Text>
      <View style={styles.card}>
        <TextInput placeholder="Backend URL (e.g., http://10.0.2.2:4000)" value={apiBase} onChangeText={setApiBase} style={styles.input} />
        <TextInput placeholder="Socket Path (e.g., /socket.io)" value={socketPath} onChangeText={setSocketPath} style={styles.input} />
      </View>
      {!token ? (
        <View style={styles.card}>
          <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} />
          <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
          <Button title="Login" onPress={login} />
        </View>
      ) : (
        <View style={styles.card}>
          <Text>Trip Status: {status}</Text>
          <TextInput placeholder="Bus ID" value={busId} onChangeText={setBusId} style={styles.input} />
          <TextInput placeholder="Trip ID" value={tripId} onChangeText={setTripId} style={styles.input} />
          <Button title="Start Trip" onPress={startTrip} />
          <View style={{ height: 8 }} />
          <Button title="End Trip" color="#c00" onPress={endTrip} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  card: { gap: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 6 }
});
