import React, { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api'
import { BrowserRouter as Router, Routes, Route, useParams } from 'react-router-dom'

// Simple Error Modal Component
const ErrorDialogBox = ({ openDialog, handleClose, title }) => {
  if (!openDialog) return null
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: '25px 35px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0px 4px 12px rgba(0,0,0,0.3)',
          maxWidth: '400px'
        }}
      >
        <h3 style={{ marginBottom: '15px', color: '#333' }}>{title}</h3>
        <button
          onClick={handleClose}
          style={{
            background: '#007bff',
            border: 'none',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Close
        </button>
      </div>
    </div>
  )
}

const LiveBusTracking = () => {
  const [errorModal, setErrorModal] = useState({ status: false, message: '' })
  const [busData, setBusData] = useState(null)
  const [center, setCenter] = useState({ lat: 12.9716, lng: 77.5946 })
  const socketRef = useRef(null)
  const { bus_number } = useParams()

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_API_KEY || 'AIzaSyCDCZ7Mx1QHCL92fYT525bgMnK8qtBc3es'
  })

  useEffect(() => {
    const socket = io(
        'ws://35.200.160.194:4444', // Dev/local socket server
      {
        transports: ['websocket']
      }
    )

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('✅ Connected to Socket.IO server')
      socket.emit('subscribe', { busNumber: bus_number || 'MH47AS1045' })
    })

    socket.on('bus-event', data => {
      console.log('📡 Incoming bus data:', data)
      const lat = data?.latitude ? parseFloat(data.latitude) : null
      const lng = data?.longitude ? parseFloat(data.longitude) : null

      if (lat && lng) {
        setBusData(data)
        setCenter({ lat, lng })
      } else {
        setErrorModal({ status: true, message: '⚠️ Bus is not moving or GPS unavailable.' })
      }
    })

    socket.on('disconnect', () => {
      console.warn('⚠️ Disconnected from Socket.IO server')
      setErrorModal({ status: true, message: '⚠️ Lost connection to live tracking server.' })
    })

    socket.on('connect_error', err => {
      console.error('❌ Connection Error:', err)
      setErrorModal({ status: true, message: '❌ Unable to connect to live tracking server.' })
    })

    return () => {
      socket.disconnect()
    }
  }, [bus_number])

  if (!isLoaded) return <p>Loading Google Maps...</p>

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={center}
        zoom={15}
        options={{
          mapTypeControl: false,
          fullscreenControl: false,
          streetViewControl: false
        }}
      >
        {busData?.latitude && busData?.longitude && (
          <Marker
            position={{
              lat: parseFloat(busData.latitude),
              lng: parseFloat(busData.longitude)
            }}
            icon={{
              url: 'https://img.icons8.com/?size=100&id=vSbtgV2modZH&format=png&color=000000',
              scaledSize: new window.google.maps.Size(50, 50)
            }}
          />
        )}
      </GoogleMap>

      <ErrorDialogBox
        openDialog={errorModal.status}
        handleClose={() => setErrorModal({ status: false, message: '' })}
        title={errorModal.message}
      />
    </div>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/bus/:bus_number" element={<LiveBusTracking />} />
        <Route
          path="/"
          element={
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <h2>🚌 Vibgyor School Bus Live Tracking</h2>
              <p>Use URL format: <code>/bus/MH47AS1045</code></p>
            </div>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
