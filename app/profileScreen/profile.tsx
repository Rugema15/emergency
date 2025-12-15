import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { MaterialIcons } from "@expo/vector-icons";
import API, { putJSON } from "../api";

interface User {
  email: string;
  fullName?: string;
  phone?: string;
  bloodGroup?: string;
  age?: number;
  address?: string;
  role?: string;
  photo?: string;
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [fields, setFields] = useState({
    fullName: "",
    phone: "",
    bloodGroup: "",
    age: "",
    address: "",
  });
  const [editingField, setEditingField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadFromStorage();
  }, []);

  const loadFromStorage = async () => {
    try {
      setLoading(true);
      const raw = await AsyncStorage.getItem("user");
      if (!raw) return setUser(null);
      const parsed: User = JSON.parse(raw);
      setUser(parsed);
      setFields({
        fullName: parsed.fullName || "",
        phone: parsed.phone || "",
        bloodGroup: parsed.bloodGroup || "",
        age: parsed.age?.toString() || "",
        address: parsed.address || "",
      });
    } catch (e) {
      console.warn("Failed loading user from storage", e);
    } finally {
      setLoading(false);
    }
  };

  // ------------------------
  // Save profile info
  // ------------------------
  const saveProfile = async () => {
    if (!user?.email) return Alert.alert("Error", "No user logged in");
    try {
      setLoading(true);
      const payload = {
        email: user.email, // include email for backend
        fullName: fields.fullName,
        phone: fields.phone,
        bloodGroup: fields.bloodGroup,
        age: fields.age ? Number(fields.age) : undefined,
        address: fields.address,
      };

      const res = await putJSON(`${API.profile}`, payload);

      if (res?.success) {
        setUser(res.data);
        await AsyncStorage.setItem("user", JSON.stringify(res.data));
        Alert.alert("Saved", "Profile updated successfully");
      } else {
        Alert.alert("Failed", res?.message || "Error updating profile");
      }
    } catch (err: any) {
      console.warn("Save error", err);
      Alert.alert("Error", err?.message || "Failed to save profile");
    } finally {
      setLoading(false);
      setEditingField(null);
    }
  };

  // ------------------------
  // Pick photo
  // ------------------------
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        await uploadPhoto(result.assets[0].uri);
      }
    } catch (err) {
      console.warn("Image pick error:", err);
    }
  };

  // ------------------------
  // Upload photo to server
  // ------------------------
  const uploadPhoto = async (uri: string) => {
    if (!user?.email) return Alert.alert("Error", "No user");

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("photo", {
        uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
        name: "profile.jpg",
        type: "image/jpeg",
      } as any);
      formData.append("email", user.email);

      const response = await fetch(`${API.profile}/upload-photo`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.data);
        await AsyncStorage.setItem("user", JSON.stringify(data.data));
        Alert.alert("Updated", "Profile photo updated");
      } else {
        Alert.alert("Failed", data.message || "Could not upload image");
      }
    } catch (err) {
      console.warn("Upload error:", err);
      Alert.alert("Error", "Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  if (loading || uploading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );

  if (!user)
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 18, marginBottom: 10 }}>
          No profile found. Please login.
        </Text>
      </View>
    );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Profile Image */}
        <View style={{ alignSelf: "center", marginBottom: 20 }}>
          <TouchableOpacity onPress={pickImage}>
            <Image
              source={{
                uri:
                  user.photo ||
                  "https://cdn-icons-png.flaticon.com/512/847/847969.png",
              }}
              style={styles.profileImage}
            />
            <View style={styles.cameraIcon}>
              <MaterialIcons name="camera-alt" size={24} color="#000" />
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Profile</Text>

        <Text style={styles.inputLabel}>Email (read-only)</Text>
        <Text style={styles.readonly}>{user.email}</Text>

        {/* Dynamic input fields */}
        {["fullName", "phone", "bloodGroup", "age", "address"].map((field) => (
          <View key={field} style={{ width: "100%" }}>
            <Text style={styles.inputLabel}>
              {field.charAt(0).toUpperCase() + field.slice(1)}
            </Text>
            {editingField === field ? (
              <View>
                <TextInput
                  value={fields[field as keyof typeof fields]}
                  onChangeText={(v) =>
                    setFields((prev) => ({ ...prev, [field]: v }))
                  }
                  style={styles.textInput}
                  keyboardType={field === "age" ? "numeric" : "default"}
                />
                <View style={{ flexDirection: "row", marginTop: 8 }}>
                  <Button title="Save" onPress={saveProfile} />
                  <View style={{ width: 8 }} />
                  <Button
                    title="Cancel"
                    onPress={() => setEditingField(null)}
                    color="gray"
                  />
                </View>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={styles.readonly}>
                  {fields[field as keyof typeof fields] || "-"}
                </Text>
                <Button title="Edit" onPress={() => setEditingField(field)} />
              </View>
            )}
          </View>
        ))}

        <View style={{ height: 16 }} />
        <Button title="Save All Changes" onPress={saveProfile} />
        <View style={{ height: 10 }} />

        {user.role === "Admin" && (
          <Button
            title="Open Admin Dashboard"
            onPress={() => {}}
            color="teal"
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "flex-start",
    width: "100%",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 10,
  },
  inputLabel: {
    width: "100%",
    fontWeight: "700",
    marginTop: 12,
    fontSize: 18,
  },
  textInput: {
    width: "100%",
    borderWidth: 2,
    borderColor: "#aaa",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    fontSize: 16,
  },
  readonly: {
    width: "100%",
    padding: 12,
    color: "#333",
    marginBottom: 8,
    fontSize: 16,
  },
  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "#aaa",
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 4,
  },
});
