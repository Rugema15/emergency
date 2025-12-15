import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Button,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import API, { postJSON } from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Register = () => {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      return Alert.alert("Validation", "Email and password are required");
    }

    setLoading(true);

    try {
      const payload = {
        fullName,
        email,
        password,
        phone,
        bloodGroup,
        age: age ? Number(age) : undefined,
        address,
        adminCode,
      };

      console.log("Register payload:", payload);

      // Send data to backend
      const res = await postJSON(API.auth.register, payload);

      console.log("Register response:", res);

      if (!res?.success) {
        Alert.alert("Registration failed", res?.message || "Unknown error");
        return;
      }

      // Auto-login after successful registration
      const loginRes = await postJSON(API.auth.login, { email, password });
      console.log("Login response:", loginRes);

      if (loginRes?.success) {
        await AsyncStorage.setItem("user", JSON.stringify(loginRes.data));
        Alert.alert("Success", "Registered and logged in successfully", [
          { text: "OK", onPress: () => router.replace("/profileScreen/profile") },
        ]);
      } else {
        Alert.alert(
          "Registered",
          "Registration successful. Please login manually.",
          [{ text: "OK", onPress: () => router.replace("/login") }]
        );
      }
    } catch (err: any) {
      console.error("Error during registration:", err);
      Alert.alert("Error", err?.message || "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Register</Text>

        <TextInput
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />
        <TextInput
          placeholder="Phone Number"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
        />
        <TextInput
          placeholder="Blood Group"
          value={bloodGroup}
          onChangeText={setBloodGroup}
          style={styles.input}
        />
        <TextInput
          placeholder="Age"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          style={styles.input}
        />
        <TextInput
          placeholder="Address"
          value={address}
          onChangeText={setAddress}
          style={styles.input}
        />
        <TextInput
          placeholder="Admin Code (optional)"
          value={adminCode}
          onChangeText={setAdminCode}
          style={styles.input}
        />

        {loading ? (
          <ActivityIndicator size="large" style={{ marginTop: 10 }} />
        ) : (
          <Button title="Register" onPress={handleRegister} />
        )}

        <TouchableOpacity
          style={{ marginTop: 20 }}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.loginText}>Already have an account? Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#aaa",
    marginBottom: 15,
    padding: 10,
    borderRadius: 8,
  },
  loginText: {
    color: "blue",
    marginTop: 10,
    textAlign: "center",
  },
});
