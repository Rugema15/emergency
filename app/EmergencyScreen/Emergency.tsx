import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { getJSON, postJSON } from "../api";

export default function Emergency() {
  const [location, setLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(false);

  // 1️⃣ Fetch GPS location when screen opens
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Please allow location access.");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const addressArray = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (addressArray.length > 0) {
        const addr = addressArray[0];
        const formatted = `${addr.subregion || "Unknown Cell"}, ${addr.region ||
          "Unknown Sector"}, ${addr.city || addr.district || "Unknown District"}`;
        setLocation(formatted);
      } else {
        setLocation(`${loc.coords.latitude}, ${loc.coords.longitude}`);
      }
    })();
  }, []);

  // 2️⃣ Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const raw = await AsyncStorage.getItem("user");
      if (!raw) {
        Alert.alert("No user", "Please login first.");
        return null;
      }

      const stored = JSON.parse(raw);
      const email = stored.email;

      const res = await getJSON(`${API.profile}?email=${encodeURIComponent(email)}`);

      if (res?.success && res.data) {
        setUserData(res.data);
        return res.data;
      } else {
        Alert.alert("Error", res?.message || "No profile found");
        return null;
      }
    } catch (err: any) {
      console.warn("fetchUserProfile error:", err);
      return null;
    }
  };

  // 3️⃣ Notify admin (optional API)
  const notifyAdmin = async (data: any) => {
    try {
      await postJSON(API.sendEmergencyToAdmin, data);
    } catch (e) {
      console.warn("Admin notification failed", e);
    }
  };

  // 4️⃣ Handle EMERGENCY button
  const handleEmergency = async () => {
    if (!location) {
      Alert.alert("Location not ready", "Please wait...");
      return;
    }

    setLoading(true);

    try {
      const profile = await fetchUserProfile();
      const src = profile || userData;

      const emergencyData = {
        fullName: src?.fullName,
        phone: src?.phone,
        bloodGroup: src?.bloodGroup,
        age: src?.age,
        email: src?.email,
        address: src?.address,
        location,
      };

      const result = await postJSON(API.emergency, emergencyData);

      if (result?.success) {
        Alert.alert("Emergency Alert Sent", "Admin has been notified.");

        await notifyAdmin(emergencyData);

        setShowInfo(true);
      } else {
        Alert.alert("Error", result?.message || "Failed to send emergency");
      }
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency</Text>

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.6 }]}
        onPress={handleEmergency}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Sending..." : "EMERGENCY"}
        </Text>
      </TouchableOpacity>

      {location && <Text style={styles.location}>📍 {location}</Text>}

      {showInfo && userData && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>Name: {userData.fullName}</Text>
          <Text style={styles.infoText}>Phone: {userData.phone || "-"}</Text>
          <Text style={styles.infoText}>Email: {userData.email}</Text>
          <Text style={styles.infoText}>Blood Group: {userData.bloodGroup || "-"}</Text>
          <Text style={styles.infoText}>Age: {userData.age ?? "-"}</Text>
          <Text style={styles.infoText}>Address: {userData.address || "-"}</Text>
          <Text style={styles.infoText}>📍 Location: {location}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 24, marginBottom: 20 },
  button: {
    backgroundColor: "red",
    padding: 20,
    borderRadius: 15,
    width: "80%",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: { color: "white", fontSize: 22, fontWeight: "bold" },
  location: { fontSize: 16, marginBottom: 20, textAlign: "center" },
  infoContainer: { marginTop: 20, alignItems: "flex-start" },
  infoText: { fontSize: 16, marginBottom: 5 },
});
