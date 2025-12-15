import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import API, { getJSON } from '../api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AdminHome() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) return;
        const me = JSON.parse(raw);
        const res = await getJSON(`${API.admin.dashboard}?email=${encodeURIComponent(me.email)}`);
        if (res && res.success) setUsers(res.data || []);
      } catch (e) {
        console.warn('Admin fetch failed', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 12 }}>Admin Dashboard</Text>
      <Button title="Logout" onPress={() => router.replace('/login')} />
      <View style={{ height: 12 }} />
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.email}>{item.email}</Text>
            <Text style={styles.small}>{item.fullName || '-'}</Text>
            <Text style={styles.small}>{item.role}</Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  row: { padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8 },
  email: { fontWeight: '600' },
  small: { color: '#555', marginTop: 4 },
});
