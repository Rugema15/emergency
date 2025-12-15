import Constants from "expo-constants";
import { Platform } from "react-native";

// -------------------------
// BASE URL CONFIGURATION
// -------------------------
let BASE = "http://10.232.20.79:3000"; // default to your PC local IP

// Try to auto-detect debugger host (Expo dev client)
try {
  const dbg =
    (Constants.manifest?.debuggerHost ||
      Constants.manifest?.packagerOpts?.devServerHost ||
      Constants.manifest2?.debuggerHost) ?? null;

  const host = dbg ? String(dbg).split(":")[0] : null;
  if (host && host !== "localhost" && host !== "127.0.0.1") {
    BASE = `http://${host}:3000`;
  }
} catch (e) {
  console.warn("Failed to auto-detect BASE host", e);
}

// Override for Android emulator
if (Platform.OS === "android" && !Constants.isDevice) {
  BASE = "http://10.0.2.2:3000";
}

// -------------------------
// API ROUTES
// -------------------------
export const API = {
  vaccine: `${BASE}/vaccine`,
  insurance: `${BASE}/insurance`,
  test: `${BASE}/test`,

  // EMERGENCY ROUTES
  emergency: `${BASE}/emergency`,
  sendEmergencyToAdmin: `${BASE}/sendAdminNotification`,
  profile: `${BASE}/profile`,
  medicine: {
    list: `${BASE}/medicine`,
    create: `${BASE}/medicine`,
    update: (id) => `${BASE}/medicine/${id}`,
    delete: (id) => `${BASE}/medicine/${id}`,
  },
  admin: {
    dashboard: `${BASE}/admin/dashboard`,
  },

  auth: {
    register: `${BASE}/auth/register`,
    login: `${BASE}/auth/login`,
  },
};

// -------------------------
// COMMON RESPONSE CHECKER
// -------------------------
async function checkRes(res) {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`);
  }
  return res;
}

// -------------------------
// GET REQUEST
// -------------------------
export const getJSON = async (url) => {
  const res = await fetch(url);
  await checkRes(res);
  console.log("GET 👉", url);
  return res.json();
};

// -------------------------
// POST REQUEST
// -------------------------
export const postJSON = async (url, data) => {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  console.log("POST 👉", url, data);
  await checkRes(res);
  return res.json();
};

// -------------------------
// PUT REQUEST
// -------------------------
export const putJSON = async (url, data) => {
  const res = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  console.log("PUT 👉", url, data);
  await checkRes(res);
  return res.json();
};

// -------------------------
// DELETE REQUEST
// -------------------------
export const deleteReq = async (url) => {
  const res = await fetch(url, { method: "DELETE" });
  console.log("DELETE 👉", url);
  await checkRes(res);
  return res;
};

// Alias for updates
export const updateReq = putJSON;

export default API;
