import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue } from "firebase/database";
import { Activity, Zap, Wifi, AlertCircle, CheckCircle2 } from 'lucide-react';

// --- INGA UNGA FIREBASE DETAILS-AH KUDUNGA ---
const firebaseConfig = {
  apiKey: " 1:247842162985:web:badc7b892155a1a049cf38",
  authDomain: "smart-spine-b398e.firebaseapp.com",
  databaseURL: "https://smart-spine-b398e-default-rtdb.firebaseio.com",
  projectId: "smart-spine-b398e",
  storageBucket: "smart-spine-b398e.appspot.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

function App() {
  const [tilt, setTilt] = useState(0);
  const [flex, setFlex] = useState(0);

  // Real-time Data Fetching
  useEffect(() => {
    const sensorRef = ref(db, 'sensor');
    onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setTilt(data.tilt || 0);
        setFlex(data.flex || 0);
      }
    });
  }, []);

  const isSlouching = tilt > 25; // Example threshold

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#2563eb' }}>SmartSpine LIVE Dashboard</h1>
        <p>Your Real Sensor Data</p>
      </header>

      {/* Alert Status */}
      <div style={{ 
        padding: '15px', borderRadius: '12px', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px',
        backgroundColor: isSlouching ? '#fee2e2' : '#dcfce7', color: isSlouching ? '#991b1b' : '#166534'
      }}>
        {isSlouching ? <AlertCircle /> : <CheckCircle2 />}
        <strong>{isSlouching ? "Warning: Slouching Detected!" : "Status: Perfect Posture"}</strong>
      </div>

      {/* Live Sensor Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <Activity color="#2563eb" />
          <h3>Back Tilt: {tilt}°</h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <Zap color="#eab308" />
          <h3>Flexion: {flex}%</h3>
        </div>
      </div>
    </div>
  );
}

export default App;