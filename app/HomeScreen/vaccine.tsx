import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface VaccineRecord {
  id: string;
  name: string;
  date: string;
  place: string;
  doctor: string;
  notes?: string;
}

export default function Vaccine() {
  const [showForm, setShowForm] = useState(false);

  const [vaccineName, setVaccineName] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [doctor, setDoctor] = useState("");
  const [notes, setNotes] = useState("");

  const [records, setRecords] = useState<VaccineRecord[]>([]);

  // Load saved records
  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await AsyncStorage.getItem("vaccineRecords");
      if (data) setRecords(JSON.parse(data));
    } catch (err) {
      console.warn("Failed to load vaccine records", err);
    }
  };

  const saveRecords = async (newRecords: VaccineRecord[]) => {
    try {
      await AsyncStorage.setItem(
        "vaccineRecords",
        JSON.stringify(newRecords)
      );
    } catch (err) {
      console.warn("Failed to save vaccine records", err);
    }
  };

  const addVaccine = () => {
    if (!vaccineName || !date || !place || !doctor) {
      Alert.alert("Validation", "Please fill in all required fields");
      return;
    }

    const newRecord: VaccineRecord = {
      id: Date.now().toString(),
      name: vaccineName,
      date,
      place,
      doctor,
      notes,
    };

    const newRecords = [newRecord, ...records];
    setRecords(newRecords);
    saveRecords(newRecords);

    // Clear form
    setVaccineName("");
    setDate("");
    setPlace("");
    setDoctor("");
    setNotes("");

    // Hide form after save
    setShowForm(false);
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
        <Text style={styles.header}>Vaccine Records</Text>

        {/* ADD BUTTON (when form hidden) */}
        {!showForm && (
          <Button title="➕ Add Vaccine" onPress={() => setShowForm(true)} />
        )}

        {/* FORM */}
        {showForm && (
          <View style={styles.form}>
            <TextInput
              placeholder="Vaccine Name"
              value={vaccineName}
              onChangeText={setVaccineName}
              style={styles.input}
            />

            <TextInput
              placeholder="Date (YYYY-MM-DD)"
              value={date}
              onChangeText={setDate}
              style={styles.input}
            />

            <TextInput
              placeholder="Place / Clinic"
              value={place}
              onChangeText={setPlace}
              style={styles.input}
            />

            <TextInput
              placeholder="Doctor / Nurse"
              value={doctor}
              onChangeText={setDoctor}
              style={styles.input}
            />

            <TextInput
              placeholder="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              style={styles.input}
            />

            <Button title="Save Vaccine" onPress={addVaccine} />

            <View style={{ height: 10 }} />

            <Button
              title="Cancel"
              color="gray"
              onPress={() => setShowForm(false)}
            />
          </View>
        )}

        <View style={{ height: 20 }} />

        {/* RECORDS LIST */}
        {records.length === 0 ? (
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            No vaccine records yet.
          </Text>
        ) : (
          <FlatList
            data={records}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.title}>{item.name}</Text>
                <Text>Date: {item.date}</Text>
                <Text>Place: {item.place}</Text>
                <Text>Doctor: {item.doctor}</Text>
                {item.notes ? <Text>Notes: {item.notes}</Text> : null}
              </View>
            )}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  form: {
    marginTop: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  card: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
});
