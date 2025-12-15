// import React, { useEffect, useState } from 'react';
// import { View, Text, Button, ActivityIndicator, Alert, StyleSheet } from 'react-native';
// import { BarCodeScanner } from 'expo-barcode-scanner';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useRouter } from 'expo-router';
// import API, { getJSON } from './api';

// export default function ScanScreen() {
//   const router = useRouter();
//   const [hasPermission, setHasPermission] = useState<boolean | null>(null);
//   const [scanned, setScanned] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [result, setResult] = useState<any>(null);

//   useEffect(() => {
//     (async () => {
//       const { status } = await BarCodeScanner.requestPermissionsAsync();
//       setHasPermission(status === 'granted');
//     })();
//   }, []);

//   const handleBarCodeScanned = async ({ data }: { data: string }) => {
//     setScanned(true);
//     setLoading(true);
//     setResult(null);

//     // try to parse JSON first
//     let emailOrId = data;
//     try {
//       const parsed = JSON.parse(data);
//       // common payloads may include { email: 'a@b.com' } or { id: '...' }
//       if (parsed && parsed.email) emailOrId = parsed.email;
//       else if (parsed && parsed.id) emailOrId = parsed.id;
//     } catch (e) {
//       // not JSON, use raw data
//     }

//     try {
//       // We assume the scanned value is an email for the profile endpoint.
//       // If your QR encodes an id, change the request accordingly.
//       const res = await getJSON(`${API.profile}?email=${encodeURIComponent(emailOrId)}`);
//       if (res && res.success && res.data) {
//         setResult(res.data);
//       } else {
//         Alert.alert('Not found', res?.message || 'No profile found for scanned value');
//       }
//     } catch (err: any) {
//       console.warn('Fetch error', err);
//       Alert.alert('Error', err?.message || 'Failed to fetch profile');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const saveToStorage = async () => {
//     if (!result) return;
//     try {
//       await AsyncStorage.setItem('user', JSON.stringify(result));
//       Alert.alert('Saved', 'Profile saved to local storage');
//     } catch (e) {
//       console.warn('Save failed', e);
//       Alert.alert('Error', 'Failed to save profile');
//     }
//   };

//   if (hasPermission === null) return <View style={styles.center}><Text>Requesting camera permission...</Text></View>;
//   if (hasPermission === false) return <View style={styles.center}><Text>No access to camera. Please enable camera permissions.</Text></View>;

//   return (
//     <View style={{ flex: 1 }}>
//       <View style={{ flex: 1 }}>
//         {!scanned && (
//           <BarCodeScanner
//             onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
//             style={{ flex: 1 }}
//           />
//         )}

//         {scanned && (
//           <View style={styles.center}>
//             {loading ? (
//               <ActivityIndicator size="large" />
//             ) : (
//               <>
//                 {result ? (
//                   <View style={{ padding: 16, width: '100%' }}>
//                     <Text style={styles.title}>Profile Found</Text>
//                     <Text style={styles.label}>Email: <Text style={styles.value}>{result.email}</Text></Text>
//                     <Text style={styles.label}>Full Name: <Text style={styles.value}>{result.fullName || '-'}</Text></Text>
//                     <Text style={styles.label}>Phone: <Text style={styles.value}>{result.phone || '-'}</Text></Text>
//                     <Text style={styles.label}>Blood Group: <Text style={styles.value}>{result.bloodGroup || '-'}</Text></Text>
//                     <Text style={styles.label}>Age: <Text style={styles.value}>{result.age ?? '-'}</Text></Text>
//                     <Text style={styles.label}>Address: <Text style={styles.value}>{result.address || '-'}</Text></Text>

//                     <View style={{ height: 12 }} />
//                     <Button title="Save to Device" onPress={saveToStorage} />
//                     <View style={{ height: 8 }} />
//                     <Button title="Open Profile" onPress={() => router.push('/profileScreen/profile')} />
//                     <View style={{ height: 8 }} />
//                     <Button title="Scan Again" onPress={() => { setScanned(false); setResult(null); }} />
//                   </View>
//                 ) : (
//                   <>
//                     <Text>No profile data</Text>
//                     <View style={{ height: 8 }} />
//                     <Button title="Scan Again" onPress={() => { setScanned(false); setResult(null); }} />
//                   </>
//                 )}
//               </>
//             )}
//           </View>
//         )}
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
//   title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
//   label: { fontWeight: '600', marginTop: 6 },
//   value: { fontWeight: '400' },
// });
