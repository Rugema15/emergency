import React, { useState } from "react";
import { View, Text, TextInput, Button, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { AntDesign } from '@expo/vector-icons';
import UserHome from "./HomeScreen/home";
import Profile from "./profileScreen/profile";
import Emergency from "./EmergencyScreen/Emergency"; 


export default function login() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentScreen, setCurrentScreen] = useState("home");

  // Login form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Simple login function
  const handleLogin = () => {
    // Replace this with real authentication
    if ((email === "admin@gmail.com" && password === "admin") || 
    (email === "user@gmail.com" && password === "user123")) {
      setLoggedIn(true);
      setCurrentScreen("home");
    } else {
      alert("Invalid credentials");
    }

  };
  const router = useRouter();

  if (!loggedIn) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 26, marginBottom: 20 }}>Login</Text>
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />
        <View style={{ marginBottom: 20, flexDirection: "row", alignItems: "center" }}>
          <Text>Not registered? Create Account </Text>
          <TouchableOpacity onPress={() => router.push("/register") }>
            <Text style={{ color: "blue" }}>Sign up</Text>
          </TouchableOpacity>
        </View>
                      
					
        <Button title="Login" onPress={handleLogin} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Screen Content */}
      <View style={styles.screenContent}>
     
        {currentScreen === "home" && <UserHome/>}
        {currentScreen === "profile" && <Profile/>}
        {currentScreen === "emergency" && <Emergency/>}

      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.navBar}>
        <NavButton
          title="Home"
          iconName="home"
          onPress={() => setCurrentScreen("home")}
          active={currentScreen === "home"}
        />
        <NavButton
          title="Profile"
          iconName="user"
          onPress={() => setCurrentScreen("profile")}
          active={currentScreen === "profile"}
        />
       <NavButton
          title="Emergency"
          iconName="alert"
          onPress={() => setCurrentScreen("emergency")}
          active={currentScreen === "emergency"}
        />


        <NavButton
          title="Logout"
          iconName="logout"
          onPress={() => setLoggedIn(false)}
          active={false}
        />
      </View>
    </View>
  );
}

// Navigation Button Component
function NavButton({ title, onPress, active = false, iconName }: { title: string; onPress: () => void; active?: boolean; iconName?: any }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.navButton, active && styles.activeButton]}>
      {iconName && (
        <AntDesign
          name={iconName}
          size={24}
          color={active ? "#114781ff" : "#555"}
        />
      )}
      <Text style={[styles.navText, active && styles.activeText]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
  },
  screenContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  navBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    backgroundColor: "#f9f9f9",
  },
  
  navButton: {
  padding: 10,
  
  alignItems: "center",
  borderRadius: 8, // rounded background for active
},
activeButton: {
  width:"30%",
  backgroundColor: "coral", // active background
},
navText: {
  fontSize: 12,
  color: "#555",
  marginTop: 2,
},
activeText: {
  color: "#fff", // text white on active
  fontWeight: "bold",
},
});
