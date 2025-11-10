import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { io } from 'socket.io-client';

export default function App() {
  const [apiBase, setApiBase] = useState('http://localhost:4000');
  const [socketPath, setSocketPath] = useState('/socket.io');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [tripId, setTripId] = useState('');
  const [busLocation, setBusLocation] = useState(null);
  const [eta, setEta] = useState(null);

  useEffect(() => {
    if (!token || !tripId) return;
    const socket = io(apiBase, { path: socketPath, auth: { token } });
    socket.emit('join', { tripId });
    socket.on('bus:location', (loc) => {
      setBusLocation(loc);
    });
    socket.on('bus:geofence', (evt) => {
      // In real app, trigger local notification
      console.log('Geofence event', evt);
    });
    return () => socket.disconnect();
  }, [token, tripId, apiBase, socketPath]);

  useEffect(() => {
    const fetchEta = async () => {
      if (token && tripId) {
        try {
          const { data } = await axios.get(apiBase + '/api/trips/' + tripId + '/eta', { headers: { Authorization: 'Bearer ' + token } });
          setEta(data);
        } catch (e) {}
      }
    };
    const interval = setInterval(fetchEta, 30000);
    fetchEta();
    return () => clearInterval(interval);
  }, [token, tripId, apiBase]);

  const login = async () => {
    const { data } = await axios.post(apiBase + '/api/auth/login', { email, password });
    setToken(data.token);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Parent App</Text>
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
        <View style={{ flex: 1 }}>
          <View style={styles.card}>
            <TextInput placeholder="Trip ID" value={tripId} onChangeText={setTripId} style={styles.input} />
            {eta?.etaSeconds && <Text>ETA: {Math.round(eta.etaSeconds/60)} min to {eta.nextStop}</Text>}
          </View>
          <MapView style={{ flex: 1 }} initialRegion={{ latitude: 37.7749, longitude: -122.4194, latitudeDelta: 0.05, longitudeDelta: 0.05 }}>
            {busLocation && (
              <Marker coordinate={{ latitude: busLocation.coords.lat, longitude: busLocation.coords.lng }} />
            )}
          </MapView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  card: { gap: 12, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 6 }
});
