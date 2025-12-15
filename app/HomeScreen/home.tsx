import { View, Text, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import React from "react";

export default function Home() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20, textAlign: "center" }}>
        Get emergency of any issues on time with daley
      </Text>
       <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {/* Insurance */}
        <TouchableOpacity
          onPress={() => router.push("/HomeScreen/insurance")}
          style={{
            flex: 1,
            borderWidth: 2,
            borderColor: "black",
            padding: 10,
            borderRadius: 10,
            height: 80,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 5, // small spacing between cards
          }}
        >
          <Image
            source={require("../../assets/images/insurance.png")}
            style={{ width: 50, height: 50 }}
          />
          <Text>Insurance</Text>
        </TouchableOpacity>

        {/* Vaccine */}
        <TouchableOpacity
          onPress={() => router.push("/HomeScreen/vaccine")}
          style={{
            flex: 1,
            borderWidth: 2,
            borderColor: "black",
            padding: 10,
            borderRadius: 10,
            height: 80,
            alignItems: "center",
            justifyContent: "center",
            marginHorizontal: 5, // spacing between cards
          }}
        >
          <Image
            source={require("../../assets/images/vaccine.png")}
            style={{ width: 50, height: 50 }}
          />
          <Text>Vaccine</Text>
        </TouchableOpacity>

        {/* Test */}
        <TouchableOpacity
          onPress={() => router.push("/HomeScreen/test")}
          style={{
            flex: 1,
            borderWidth: 2,
            borderColor: "black",
            padding: 10,
            borderRadius: 10,
            height: 80,
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 5, 
          }}
        >
          <Image
            source={require("../../assets/images/test.jpg")}
            style={{ width: 50, height: 50 }}
          />
          <Text>Medical Test</Text>
        </TouchableOpacity>
        </View>
          <TouchableOpacity
          onPress={() => router.push("/HomeScreen/medicine")}
          style={{
            flex: 1,
            borderWidth: 2,
            borderColor: "black",
            padding: 10,
            borderRadius: 10,
            height: 80,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 5, // small spacing between cards
          }}
        >
          <Image
            source={require("../../assets/images/drugs.png")}
            style={{ width: 50, height: 50 }}
          />
          <Text>medicine</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
