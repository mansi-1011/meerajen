import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fetchProducts, getApiBase } from './src/api';

const Tab = createBottomTabNavigator();

function HomeScreen() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const params: Record<string, string> = { limit: '20', sortBy: 'createdAt', sortOrder: 'desc' };
    if (q.trim()) params.search = q.trim();
    const rows = await fetchProducts(params);
    setItems(rows);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await load();
      } catch (e: any) {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.h1}>Browse</Text>
      <Text style={styles.muted}>API: {getApiBase()}</Text>
      <TextInput
        placeholder="Search"
        value={q}
        onChangeText={setQ}
        style={styles.input}
        returnKeyType="search"
        onSubmitEditing={() => load()}
      />
      <Pressable style={styles.btn} onPress={() => load()}>
        <Text style={styles.btnText}>Search</Text>
      </Pressable>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingVertical: 12, gap: 12 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.images?.[0] ? (
                <Image source={{ uri: item.images[0] }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPh]} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.price}>₹{Number(item.price).toFixed(2)}</Text>
                <Text style={styles.muted}>{item.shop?.name}</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.muted}>No products. Check API URL on device.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

function CartScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.h1}>Cart</Text>
      <ScrollView contentContainerStyle={{ paddingTop: 8 }}>
        <Text style={styles.body}>
          The website uses a shared cart in localStorage. For the native app, add AsyncStorage (or Redux) and mirror the
          same checkout API calls used in web checkout (`POST /orders`, then `POST /orders/:id/confirm-payment`).
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function AccountScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.h1}>Account</Text>
      <ScrollView contentContainerStyle={{ paddingTop: 8 }}>
        <Text style={styles.body}>
          Wire up login against <Text style={{ fontWeight: '700' }}>POST /api/auth/login</Text> with SecureStore for the
          JWT. Roles: CUSTOMER (shop), SELLER (seller dashboard), SUPER_ADMIN (ops console on web).
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: '#0f172a' },
          tabBarActiveTintColor: '#fbbf24',
          tabBarInactiveTintColor: '#94a3b8',
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Cart" component={CartScreen} />
        <Tab.Screen name="Account" component={AccountScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc', paddingHorizontal: 16 },
  h1: { fontSize: 22, fontWeight: '800', color: '#0f172a', marginTop: 8 },
  muted: { color: '#64748b', fontSize: 12, marginTop: 4 },
  body: { color: '#334155', lineHeight: 22, marginTop: 8 },
  input: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  btn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#d97706',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnText: { color: '#fff', fontWeight: '700' },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  thumb: { width: 72, height: 72, borderRadius: 8, backgroundColor: '#e2e8f0' },
  thumbPh: { alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '700', color: '#0f172a' },
  price: { marginTop: 4, fontWeight: '800', color: '#0f172a' },
});
