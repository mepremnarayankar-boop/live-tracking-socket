// src/App.js
import React, { useEffect, useState, useRef } from "react";
import {
  GoogleMap,
  Marker,
  useJsApiLoader,
} from "@react-google-maps/api";

const containerStyle = {
  width: "100vw",
  height: "100vh",
};

const center = {
  lat: 13.0107,
  lng: 77.654,
};

function App() {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY", // 🔑 replace this
  });

  const [buses, setBuses] = useState([]);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8080");

    ws.current.onopen = () => console.log("🛰️ Connected to WebSocket");
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setBuses(data);
    };

    ws.current.onclose = () => console.log("❌ WebSocket disconnected");

    return () => ws.current.close();
  }, []);

  if (!isLoaded) return <div>Loading Google Maps...</div>;

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
      {buses.map((bus) => (
        <Marker
          key={bus.id}
          position={{ lat: bus.lat, lng: bus.lng }}
          label={bus.name}
          icon={{
            url: "https://maps.google.com/mapfiles/ms/icons/bus.png",
            scaledSize: new window.google.maps.Size(40, 40),
          }}
        />
      ))}
    </GoogleMap>
  );
}

export default App;
