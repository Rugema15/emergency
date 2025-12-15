import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList } from "react-native";
import * as DocumentPicker from "expo-document-picker";

export default function InsuranceUpload() {
  const [insuranceName, setInsuranceName] = useState("");
  const [uploadedList, setUploadedList] = useState([]);

  const handleUpload = async () => {
    if (!insuranceName.trim()) {
      alert("Please enter insurance name");
      return;
    }

    const result = await DocumentPicker.getDocumentAsync({ multiple: false });

    if (!result.canceled) {
    const newItem = {
      id: Date.now().toString(),
      name: insuranceName,
        file: result.assets[0]
    };

    setUploadedList([...uploadedList, newItem]);
      setInsuranceName(""); // clear input text
    }
  };

  const handleDelete = (id) => {
    setUploadedList(uploadedList.filter((item) => item.id !== id));
  };

  return (
    <View style={{ padding: 20 }}>

      {/* Input Text for Insurance Name */}
      <TextInput
        placeholder="Enter Insurance Name"
        value={insuranceName}
        onChangeText={setInsuranceName}
        style={{
          borderWidth: 1,
          borderColor: "#000",
          padding: 10,
          marginBottom: 10,
          borderRadius: 8
        }}
      />

      {/* Upload Button */}
      <TouchableOpacity
        onPress={handleUpload}
        style={{
          backgroundColor: "coral",
          padding: 12,
          borderRadius: 8,
          marginBottom: 20
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
          Upload Insurance
        </Text>
      </TouchableOpacity>

      {/* Uploaded List */}
      <FlatList
        data={uploadedList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderColor: "#ddd",
              padding: 10,
              borderRadius: 8,
              marginBottom: 10,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <View>
              <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
              <Text>{item.file.name}</Text>
            </View>

            {/* Delete Button */}
            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              style={{
                backgroundColor: "red",
                padding: 8,
                borderRadius: 5
              }}
            >
              <Text style={{ color: "#fff" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      
    </View>
  );
}
