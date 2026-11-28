import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
import { isSupabaseConfigured, getSupabaseConfigMessage } from "./supabase";
import {
  saveOfflineMeasurement,
  getAllOfflineMeasurements,
} from "./offlineDB";

const measurementFields = {
  Men: [
    "chest",
    "waist",
    "shoulder",
    "neck",
    "sleeve",
    "shirt_length",
    "thigh",
    "knee",
    "ankle",
    "inseam",
    "trouser_length",
  ],
  Women: [
    "bust",
    "underbust",
    "waist",
    "hip",
    "shoulder",
    "sleeve",
    "blouse_length",
    "skirt_length",
    "inseam",
    "dress_length",
  ],
  Children: [
    "chest",
    "waist",
    "shoulder",
    "sleeve",
    "neck",
    "height",
    "shirt_length",
    "trouser_length",
    "hip",
  ],
};

function App() {
  const [page, setPage] = useState("Dashboard");
  const [category, setCategory] = useState("Men");
  const [customerName, setCustomerName] = useState("");
  const [measurements, setMeasurements] = useState({});
  const [savedMeasurements, setSavedMeasurements] = useState([]);
  const [message, setMessage] = useState("");

  async function loadMeasurements() {
    try {
      const records = await getAllOfflineMeasurements();
      setSavedMeasurements(records);
    } catch (error) {
      console.error("Could not load measurements:", error);
    }
  }

  useEffect(() => {
    loadMeasurements();
  }, []);

  function updateMeasurement(field, value) {
    setMeasurements((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSaveMeasurement(event) {
    event.preventDefault();

    if (!customerName.trim()) {
      setMessage("Please enter the customer's name.");
      return;
    }

    const record = {
      customerName: customerName.trim(),
      measurementCategory: category,
      ...Object.fromEntries(
        Object.entries(measurements).map(([key, value]) => [
          key,
          value === "" || value === undefined ? null : Number(value),
        ])
      ),
    };

    try {
      await saveOfflineMeasurement(record);
      setCustomerName("");
      setMeasurements({});
      setMessage("Measurement saved on this device!");
      await loadMeasurements();
    } catch (error) {
      console.error(error);
      setMessage("Could not save measurement. Please try again.");
    }
  }

  const menu = ["Dashboard", "Customers", "Measurements", "Orders", "Settings"];

  const configMessage = getSupabaseConfigMessage();

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <div className="brand-name">ZACHARIAH STITCHES</div>
          <div className="gold-text">EZRA ZACHARIAH</div>
        </div>
      </header>

      <main className="dashboard">
        <nav className="dashboard-grid">
          {menu.map((item) => (
            <button
              key={item}
              className="primary-button"
              onClick={() => {
                setPage(item);
                setMessage("");
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <section style={{ marginTop: 40 }}>
          <p className="gold-text">WELCOME BACK</p>
          <h1 className="section-title">{page}</h1>
          <p>Manage your fashion business with elegance.</p>
        </section>

        {configMessage && (
          <div className="dashboard-card" style={{ marginTop: 24 }}>
            <h3>Cloud Sync</h3>
            <p className="gold-text">{configMessage}</p>
            <p>
              Everything you save stays on this device and keeps working. Add the
              two Supabase values to a <code>.env</code> file to turn cloud sync on.
            </p>
          </div>
        )}

        {page === "Dashboard" && (
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Total Customers</h3>
              <h1>0</h1>
              <p>Registered customers</p>
            </div>

            <div className="dashboard-card">
              <h3>Active Orders</h3>
              <h1>0</h1>
              <p>Orders in progress</p>
            </div>

            <div className="dashboard-card">
              <h3>Measurements</h3>
              <h1>{savedMeasurements.length}</h1>
              <p>Saved on this device</p>
            </div>
          </div>
        )}

        {page === "Customers" && (
          <div className="dashboard-card">
            <h3>Register New Customer</h3>
            <label>Full Name</label>
            <input placeholder="Enter customer name" />
            <label>Phone Number</label>
            <input placeholder="Enter phone number" />
            <label>Email Address</label>
            <input placeholder="Enter email address" />
            <button className="primary-button">Save Customer</button>
          </div>
        )}

        {page === "Measurements" && (
          <div className="dashboard-card">
            <h3>New Customer Measurement</h3>
            <p>Measurements are recorded in inches.</p>

            <form onSubmit={handleSaveMeasurement}>
              <label>Customer Name</label>
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Enter customer name"
                required
              />

              <label>Measurement Category</label>
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setMeasurements({});
                }}
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Children">Children</option>
              </select>

              <h3>{category} Measurements (Inches)</h3>

              <div className="dashboard-grid">
                {measurementFields[category].map((field) => (
                  <div key={field}>
                    <label>{field.replaceAll("_", " ")}</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Enter inches"
                      value={measurements[field] || ""}
                      onChange={(event) =>
                        updateMeasurement(field, event.target.value)
                      }
                    />
                  </div>
                ))}
              </div>

              <button type="submit" className="primary-button">
                Save Measurement Offline
              </button>
            </form>

            {message && <p className="gold-text">{message}</p>}

            <h3>Saved Measurements</h3>

            {savedMeasurements.length === 0 ? (
              <p>No measurements saved yet.</p>
            ) : (
              savedMeasurements.map((record) => (
                <div className="dashboard-card" key={record.id}>
                  <h3>{record.customerName}</h3>
                  <p>{record.measurementCategory}</p>
                  <p>Unit: {record.unit}</p>
                  <p>{record.synced ? "Synced" : "Waiting to sync"}</p>
                </div>
              ))
            )}
          </div>
        )}

        {page === "Orders" && (
          <div className="dashboard-card">
            <h3>Orders</h3>
            <p>Your customer orders will appear here.</p>
          </div>
        )}

        {page === "Settings" && (
          <div className="dashboard-card">
            <h3>Settings</h3>
            <p>ZACHARIAH STITCHES</p>
            <p>Measurement unit: Inches</p>
            <p>Offline measurement storage: Enabled</p>
            <p>
              Cloud sync: {isSupabaseConfigured ? "Connected" : "Not configured"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
