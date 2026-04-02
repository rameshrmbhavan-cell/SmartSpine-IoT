import streamlit as st
import firebase_admin
from firebase_admin import credentials, db
import time

# 1. Firebase Setup
if not firebase_admin._apps:
    # UNGA JSON FILE NAME-AH INGA CORRECT-AH KUDUNGA
    cred = credentials.Certificate('smart-spine-b398e-firebase-adminsdk-xxxxx.json') 
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://smart-spine-b398e-default-rtdb.firebaseio.com/'
    })

st.set_page_config(page_title="SmartSpine Dashboard", layout="wide")

st.title("🛡️ SmartSpine: Real-time Posture Monitor")
st.write("Live data from ESP32 Sensors")

# Container create pannuvom (Ithu thaan values-ah refresh pannum)
placeholder = st.empty()

while True:
    # Firebase-la irunthu data edukkom
    ref = db.reference('sensor')
    data = ref.get()
    
    with placeholder.container():
        if data:
            tilt = data.get('tilt', 0)
            flex = data.get('flex', 0)
            
            # Layout Columns
            col1, col2, col3 = st.columns(3)
            
            with col1:
                st.metric("Back Tilt Angle", f"{tilt}°")
            with col2:
                st.metric("Flexion Intensity", f"{flex}%")
            with col3:
                status = "🚨 Slouching" if tilt > 25 else "✅ Good Posture"
                st.metric("Current Status", status)

            # Alert Message
            if tilt > 25:
                st.error("Please sit straight! Bad posture detected.")
            else:
                st.success("Your posture is perfect!")

            # Simple Line Chart for Tilt History
            # Note: Ithu oru simple indicator thaan
            st.subheader("Live Tilt Trend")
            st.line_chart([tilt, flex])
            
        else:
            st.warning("Waiting for data from ESP32... Check if your hardware is ON.")

    time.sleep(1) # Every 1 second update aagum