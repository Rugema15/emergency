import {
  View,
  Text,
  Alert,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Button,
  TextInput,
  StyleSheet,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import * as Notifications from "expo-notifications";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { getJSON, postJSON, putJSON } from "../api";
import { Audio } from "expo-av";

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const STORAGE_KEY = "medicines_v1";

interface MedicineType {
  id: string;
  name: string;
  dosage?: string;
  doctor?: string;
  notes?: string;
  expiry?: string;
  notificationId?: string | null;
  // notificationIds for each slot
  notificationIds?: {
    morning?: string | null;
    noon?: string | null;
    evening?: string | null;
  } | null;
  slots?: { morning?: boolean; noon?: boolean; evening?: boolean } | null;
}

const defaultMedicines: MedicineType[] = [
  {
    id: "1",
    name: "Paracetamol",
    dosage: "500mg",
    doctor: "Dr. Rugema",
    notes: "Take after meal",
    expiry: "2025-12-31",
    notificationId: null,
  },
];

const Medicine = () => {
  const [medicines, setMedicines] = useState<MedicineType[]>(defaultMedicines);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDosage, setNewDosage] = useState("");
  const [newDoctor, setNewDoctor] = useState("");
  const [newTime, setNewTime] = useState<Date | null>(null);
  const [slotMorning, setSlotMorning] = useState(false);
  const [slotNoon, setSlotNoon] = useState(false);
  const [slotEvening, setSlotEvening] = useState(false);

  useEffect(() => {
    // request permissions and load stored medicines
    (async () => {
      try {
        await Notifications.requestPermissionsAsync();
      } catch (e) {
        console.warn("Notification permission failed", e);
      }
      await loadMedicines();
    })();
  }, []);

  useEffect(() => {
    // persist medicines whenever they change
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(medicines)).catch((e) =>
      console.warn("Failed to save medicines", e)
    );
  }, [medicines]);

  const loadMedicines = async () => {
    try {
      // prefer server-stored medicines when user is logged in
      const rawUser = await AsyncStorage.getItem('user');
      if (!rawUser) {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        setMedicines(parsed);
        return;
      }
      const user = JSON.parse(rawUser);
      try {
        const res = await getJSON(`${API.medicine.list}?email=${encodeURIComponent(user.email)}`);
        if (res && res.success && Array.isArray(res.data)) {
          // map server docs to client MedicineType shape
          const mapped = res.data.map((d: any) => ({
            id: d._id,
            name: d.name,
            dosage: d.dosage,
            doctor: d.doctor,
            notificationIds: d.notificationIds || null,
            
            slots: d.slots || { morning: false, noon: false, evening: false },
          }));
          setMedicines(mapped);

          
          for (const doc of mapped) {
            if (doc.slots) {
              const missingSlots = [];
              if (doc.slots.morning && !(doc.notificationIds && doc.notificationIds.morning)) missingSlots.push('morning');
              if (doc.slots.noon && !(doc.notificationIds && doc.notificationIds.noon)) missingSlots.push('noon');
              if (doc.slots.evening && !(doc.notificationIds && doc.notificationIds.evening)) missingSlots.push('evening');
              if (missingSlots.length) {
                
                for (const slot of missingSlots) {
                  const { hour, minute } = ({ morning: { hour: 8, minute: 0 }, noon: { hour: 13, minute: 0 }, evening: { hour: 20, minute: 0 } } as any)[slot];
                  try {
                    const nid = await scheduleMedicineReminder({ id: doc.id, name: doc.name, dosage: doc.dosage } as MedicineType, hour, minute);
                   
                    const updatePayload = { notificationIds: { ...(doc.notificationIds || {}), [slot]: nid } };
                    await putJSON(API.medicine.update(doc.id) + `?email=${encodeURIComponent(user.email)}`, updatePayload);
                    
                    setMedicines((prev) => prev.map((m) => (m.id === doc.id ? { ...m, notificationIds: { ...(m.notificationIds || {}), [slot]: nid } } : m)));
                  } catch (e) {
                    console.warn('Failed to schedule missing slot', e);
                  }
                }
              }
            }
          }
        }
      } catch (e) {
        console.warn('Failed loading medicines from server, falling back to local', e);
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        setMedicines(parsed);
      }
    } catch (e) {
      console.warn("Failed to load medicines", e);
    }
  };

  const playReminderSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require("../../assets/alert.mp3")
      );
      await sound.playAsync();
    } catch (e) {
      
      console.warn("Could not play sound", e);
    }
  };

  
  const SLOT_TIMES: Record<string, { hour: number; minute: number }> = {
    morning: { hour: 8, minute: 0 },
    noon: { hour: 13, minute: 0 },
    evening: { hour: 20, minute: 0 },
  };

 
  const scheduleMedicineReminder = async (medicine: MedicineType, hour: number, minute: number): Promise<string> => {
    try {
      const trigger: any = { hour, minute, repeats: true };
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "⏰ Medicine Reminder",
          body: `Time to take: ${medicine.name} (${medicine.dosage || ""})`,
          sound: "default",
        },
        trigger,
      });
      await playReminderSound();
      return id;
    } catch (e) {
      console.warn("schedule error", e);
      throw e;
    }
  };

  const scheduleSlotReminder = async (medicine: MedicineType, slot: 'morning'|'noon'|'evening') => {
    try {
      const { hour, minute } = SLOT_TIMES[slot];
      const nid = await scheduleMedicineReminder(medicine, hour, minute);
      
      setMedicines((prev) => prev.map((m) => m.id === medicine.id ? { ...m, notificationIds: { ...(m.notificationIds || {}), [slot]: nid } } : m));
     
      const rawUser = await AsyncStorage.getItem('user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        await putJSON(API.medicine.update(medicine.id) + `?email=${encodeURIComponent(user.email)}`, { notificationIds: { ...(medicine.notificationIds || {}), [slot]: nid } });
      }
    } catch (e) {
      console.warn('scheduleSlotReminder error', e);
    }
  };

  const cancelSlotReminder = async (medicine: MedicineType, slot: 'morning'|'noon'|'evening') => {
    try {
      const nid = medicine.notificationIds?.[slot];
      if (!nid) return;
      await Notifications.cancelScheduledNotificationAsync(nid);
      
      setMedicines((prev) => prev.map((m) => m.id === medicine.id ? { ...m, notificationIds: { ...(m.notificationIds || {}), [slot]: null } } : m));
      
      const rawUser = await AsyncStorage.getItem('user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        await putJSON(API.medicine.update(medicine.id) + `?email=${encodeURIComponent(user.email)}`, { notificationIds: { ...(medicine.notificationIds || {}), [slot]: null } });
      }
    } catch (e) {
      console.warn('cancelSlotReminder error', e);
    }
  };

  
  const cancelAllReminders = async (medicine: MedicineType) => {
    try {
      const ids = medicine.notificationIds || {};
      for (const slot of ['morning','noon','evening'] as Array<'morning'|'noon'|'evening'>) {
        const nid = (ids as any)[slot];
        if (nid) {
          try { await Notifications.cancelScheduledNotificationAsync(nid); } catch(e){ console.warn('cancel single failed', e); }
        }
      }
      // update local
      setMedicines((prev) => prev.map((m) => m.id === medicine.id ? { ...m, notificationIds: { morning: null, noon: null, evening: null } } : m));
      // update server if user
      const rawUser = await AsyncStorage.getItem('user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        await putJSON(API.medicine.update(medicine.id) + `?email=${encodeURIComponent(user.email)}`, { notificationIds: { morning: null, noon: null, evening: null } });
      }
      Alert.alert('Cancelled', `${medicine.name} reminders cleared`);
    } catch (e) {
      console.warn('cancelAllReminders error', e);
      Alert.alert('Error', 'Failed to cancel reminders');
    }
  };

  const cancelMedicineReminder = async (medicine: MedicineType) => {
    try {
      if (medicine.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(medicine.notificationId);
        setMedicines((prev) => prev.map((m) => (m.id === medicine.id ? { ...m, notificationId: null } : m)));
        Alert.alert("Cancelled", `${medicine.name} reminder cancelled`);
      }
    } catch (e) {
      console.warn("cancel error", e);
    }
  };

  const onTimeSelected = (event: any, selectedTime?: Date) => {
    setShowPicker(false);
    if (!selectedTime) return;

    const dt = new Date(selectedTime);
    const hour = dt.getHours();
    const minute = dt.getMinutes();
    if (selectedMedicine) scheduleMedicineReminder(selectedMedicine as MedicineType, hour, minute);
    else if (newTime === null) {
      // used for add form
      setNewTime(dt);
    }
  };

  const addMedicine = async () => {
    if (!newName) return Alert.alert("Validation", "Please enter medicine name");
    const id = Date.now().toString();
    const m: MedicineType = { id, name: newName, dosage: newDosage || "", doctor: newDoctor || undefined, notificationIds: null, slots: { morning: slotMorning, noon: slotNoon, evening: slotEvening } };
    // Optimistically add to list
    setMedicines((prev) => [m, ...prev]);
    setShowAddForm(false);
    setNewName("");
    setNewDosage("");
    setNewDoctor("");

    // schedule selected slots and store notification ids
    const update: Partial<MedicineType> = { notificationIds: {} };
    try {
      if (slotMorning) {
        const { hour, minute } = SLOT_TIMES.morning;
        const nid = await scheduleMedicineReminder(m, hour, minute);
        (update.notificationIds as any).morning = nid;
      }
      if (slotNoon) {
        const { hour, minute } = SLOT_TIMES.noon;
        const nid = await scheduleMedicineReminder(m, hour, minute);
        (update.notificationIds as any).noon = nid;
      }
      if (slotEvening) {
        const { hour, minute } = SLOT_TIMES.evening;
        const nid = await scheduleMedicineReminder(m, hour, minute);
        (update.notificationIds as any).evening = nid;
      }
      if (Object.keys(update.notificationIds || {}).length) {
        setMedicines((prev) => prev.map((it) => (it.id === m.id ? { ...it, ...(update as MedicineType) } : it)));
      }
    } catch (e) {
      console.warn('Failed scheduling one or more slots', e);
    }

    // persist to server if user logged in
    try {
      const rawUser = await AsyncStorage.getItem('user');
      if (rawUser) {
        const user = JSON.parse(rawUser);
        const payload = {
          name: m.name,
          dosage: m.dosage,
          doctor: m.doctor,
          slots: { morning: slotMorning, noon: slotNoon, evening: slotEvening },
          notificationIds: update.notificationIds || {},
        };
        const saved = await postJSON(API.medicine.create + `?email=${encodeURIComponent(user.email)}`, payload);
        if (saved && saved.success && saved.data) {
          // replace local optimistic item id with server id
          setMedicines((prev) => prev.map((it) => (it.id === m.id ? { ...it, id: saved.data._id } : it)));
        }
      }
    } catch (e) {
      console.warn('Failed to persist medicine to server', e);
    }

    // reset slots
    setSlotMorning(false);
    setSlotNoon(false);
    setSlotEvening(false);
    setNewTime(null);
  };

  const renderMedicine = ({ item }: { item: MedicineType }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.name}</Text>
      <Text>Dosage: {item.dosage}</Text>
      {item.doctor ? <Text>Doctor: {item.doctor}</Text> : null}
      <View style={{ flexDirection: 'row', marginTop: 8, gap: 8, alignItems: 'center' }}>
        <Text style={{ fontWeight: '600' }}>Slots:</Text>
        <Text style={{ color: item.notificationIds?.morning ? 'green' : 'gray', marginLeft: 8 }}>Morning</Text>
        <Text style={{ color: item.notificationIds?.noon ? 'green' : 'gray', marginLeft: 8 }}>Noon</Text>
        <Text style={{ color: item.notificationIds?.evening ? 'green' : 'gray', marginLeft: 8 }}>Evening</Text>
      </View>

      <View style={{ flexDirection: "row", marginTop: 10, gap: 8 }}>
        {item.notificationIds?.morning ? (
          <Button title="Cancel Morning" onPress={() => cancelSlotReminder(item, 'morning')} />
        ) : (
          <Button title="Set Morning" onPress={() => scheduleSlotReminder(item, 'morning')} />
        )}
        {item.notificationIds?.noon ? (
          <Button title="Cancel Noon" onPress={() => cancelSlotReminder(item, 'noon')} />
        ) : (
          <Button title="Set Noon" onPress={() => scheduleSlotReminder(item, 'noon')} />
        )}
        {item.notificationIds?.evening ? (
          <Button title="Cancel Evening" onPress={() => cancelSlotReminder(item, 'evening')} />
        ) : (
          <Button title="Set Evening" onPress={() => scheduleSlotReminder(item, 'evening')} />
        )}
      </View>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, padding: 20 }}>
      <Text style={styles.header}>Medicine Reminder</Text>

      <View style={{ marginBottom: 12 }}>
        <Button title={showAddForm ? "Close" : "+ Add Medicine"} onPress={() => setShowAddForm((s) => !s)} />
      </View>

      {showAddForm && (
        <View style={styles.form}>
          <TextInput placeholder="Medicine name" value={newName} onChangeText={setNewName} style={styles.input} />
          <TextInput placeholder="Dosage (e.g. 500mg)" value={newDosage} onChangeText={setNewDosage} style={styles.input} />
          <TextInput placeholder="Doctor name" value={newDoctor} onChangeText={setNewDoctor} style={styles.input} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <TouchableOpacity onPress={() => setSlotMorning((s) => !s)} style={{ padding: 8, backgroundColor: slotMorning ? '#cde' : '#eee', borderRadius: 6 }}>
              <Text>Morning (08:00)</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSlotNoon((s) => !s)} style={{ padding: 8, backgroundColor: slotNoon ? '#cde' : '#eee', borderRadius: 6 }}>
              <Text>Noon (13:00)</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSlotEvening((s) => !s)} style={{ padding: 8, backgroundColor: slotEvening ? '#cde' : '#eee', borderRadius: 6 }}>
              <Text>Evening (20:00)</Text>
            </TouchableOpacity>
          </View>

          <View style={{ marginTop: 8 }}>
            <Button title="Add" onPress={addMedicine} />
          </View>
        </View>
      )}

      <FlatList data={medicines} renderItem={renderMedicine} keyExtractor={(item) => item.id} contentContainerStyle={{ paddingBottom: 40 }} />

      {showPicker && (
        <DateTimePicker
          mode="time"
          value={new Date()}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={onTimeSelected}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 12, textAlign: "center" },
  card: { padding: 10, marginVertical: 6, borderWidth: 1, borderColor: "#b6acacff", borderRadius: 8 },
  title: { fontSize: 18, fontWeight: "600" },
  form: { marginBottom: 12, padding: 8, borderWidth: 1, borderColor: "#ddd", borderRadius: 8 },
  input: { borderWidth: 1, borderColor: "#CCC", padding: 8, borderRadius: 6, marginTop: 8 },
});

export default Medicine;
