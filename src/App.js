import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue } from "firebase/database";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, AreaChart, Area 
} from 'recharts';
import { Activity, Download, AlertTriangle, CheckCircle, Database } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';

// 1. UNGA FIREBASE CONFIG-AH INGA MATHTHUNGAL
const firebaseConfig = {
  apiKey: "AIzaSyA4Sca7PtlmD_GdSVoMuV2NGAZcCbeAZC0",
  authDomain: "smart-spine-b398e.firebaseapp.com",
  databaseURL: "https://smart-spine-b398e-default-rtdb.firebaseio.com",
  projectId: "smart-spine-b398e",
  storageBucket: "smart-spine-b398e.appspot.com",
  messagingSenderId: "247842162985",
  appId: "1:247842162985:web:badc7b892155a1a049cf38"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

function App() {
  const [sensorData, setSensorData] = useState({ tilt: 0, flex: 0 });
  const [history, setHistory] = useState([]);

  // 2. Real-time Firebase Sync & Graph History
  useEffect(() => {
    const sensorRef = ref(database, 'sensor');
    const unsubscribe = onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData(data);
        
        const timestamp = new Date().toLocaleTimeString().split(' ')[0];
        const newEntry = {
          time: timestamp,
          tilt: Number(data.tilt) || 0,
          flex: Number(data.flex) || 0
        };
        
        // Kadaisi 20 points-ah graph-kaga maintain pannuvom
        setHistory(prev => {
          const updated = [...prev, newEntry];
          return updated.slice(-20); 
        });
      }
    });

    return () => unsubscribe();
  }, []);

  // 3. CSV Download Logic
  const downloadCSV = () => {
    if (history.length === 0) {
      alert("No data collected yet!");
      return;
    }
    const headers = "Timestamp,Tilt Angle (deg),Flexion Intensity (%)\n";
    const csvContent = history.map(d => `${d.time},${d.tilt},${d.flex}`).join("\n");
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SmartSpine_Data_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <Activity className="text-blue-600 w-8 h-8" /> SmartSpine <span className="text-blue-600">IoT</span>
            </h1>
            <p className="text-slate-500 font-medium">Real-time Posture Analysis Dashboard</p>
          </div>
          
          <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-slate-800 transition-all shadow-lg active:scale-95"
          >
            <Download size={18} /> Download CSV Report
          </button>
        </header>

        {/* Posture Alert Banner */}
        <div className={`mb-8 p-5 rounded-2xl border-2 flex items-center gap-4 transition-all duration-500 ${
          sensorData.tilt > 25 
          ? 'bg-red-50 border-red-200 text-red-700 animate-pulse' 
          : 'bg-emerald-50 border-emerald-200 text-emerald-700'
        }`}>
          {sensorData.tilt > 25 ? <AlertTriangle size={28} /> : <CheckCircle size={28} />}
          <div>
            <p className="font-bold text-xl leading-tight">
              {sensorData.tilt > 25 ? "Poor Posture Detected!" : "Your Posture is Excellent"}
            </p>
            <p className="text-sm opacity-90">
              {sensorData.tilt > 25 ? "Please sit straight to avoid spinal strain." : "Keep up the good work!"}
            </p>
          </div>
        </div>

        {/* Real-time Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity size={80} />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">Back Tilt Angle</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-6xl font-black text-slate-900">{sensorData.tilt}</span>
              <span className="text-2xl font-bold text-slate-400">°</span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-orange-500">
              <Database size={80} />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">Flexion Intensity</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-6xl font-black text-orange-500">{sensorData.flex}</span>
              <span className="text-2xl font-bold text-slate-400">%</span>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-8 text-slate-800">Movement History (Last 20 Samples)</h2>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorTilt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                />
                <Legend iconType="circle" />
                <Area 
                  type="monotone" 
                  dataKey="tilt" 
                  name="Tilt Angle" 
                  stroke="#2563eb" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorTilt)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="flex" 
                  name="Flexion" 
                  stroke="#f97316" 
                  strokeWidth={3} 
                  dot={false} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
      </div>
      <SpeedInsights />
    </div>
  );
}

export default App;