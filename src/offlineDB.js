import Dexie from "dexie";

export const db = new Dexie("ZachariahStitchesDB");

db.version(1).stores({
  measurements: "id, customerId, measurementCategory, synced, createdAt",
});

/**
 * Generate a unique id.
 *
 * crypto.randomUUID() only exists in a "secure context" (https:// or
 * localhost). When you test from your phone over http://192.168.x.x it is
 * undefined and saving would throw. This falls back to a random string so
 * offline saving keeps working everywhere.
 */
function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      // fall through to the manual generator
    }
  }

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function saveOfflineMeasurement(measurement) {
  const id = createId();

  await db.measurements.add({
    ...measurement,
    id,
    unit: "inches",
    synced: 0,
    createdAt: new Date().toISOString(),
  });

  return id;
}

export async function getPendingMeasurements() {
  return db.measurements.where("synced").equals(0).toArray();
}

export async function markMeasurementSynced(id, serverId) {
  await db.measurements.update(id, {
    synced: 1,
    serverId: serverId,
  });
}

export async function getAllOfflineMeasurements() {
  return db.measurements.orderBy("createdAt").reverse().toArray();
}
