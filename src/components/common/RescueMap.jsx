import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect } from 'react'

// Fix default icon broken by webpack/vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const makeIcon = (color) => L.divIcon({
  html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};border:3px solid white;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
  className: '',
  iconSize:  [28, 28],
  iconAnchor:[14, 28],
})

const greenIcon  = makeIcon('#22c55e')
const redIcon    = makeIcon('#ef4444')
const blueIcon   = makeIcon('#3b82f6')

// Auto-fit bounds when markers change
function FitBounds({ positions }) {
  const map = useMap()
  useEffect(() => {
    if (positions?.length > 1) {
      map.fitBounds(positions, { padding: [40, 40] })
    } else if (positions?.length === 1) {
      map.setView(positions[0], 14)
    }
  }, [positions, map])
  return null
}

/**
 * Props:
 *  caseLocation  : { lat, lng }  — red marker
 *  userLocation  : { lat, lng }  — green marker (volunteer)
 *  hospitals     : [{ name, location: { coordinates: [lng, lat] } }]
 *  selectedHospital : same shape
 *  height        : string (default '320px')
 */
export default function RescueMap({ caseLocation, userLocation, hospitals = [], selectedHospital, height = '320px' }) {
  const center = caseLocation
    ? [caseLocation.lat, caseLocation.lng]
    : userLocation
    ? [userLocation.lat, userLocation.lng]
    : [17.3850, 78.4867] // default: Hyderabad

  const allPositions = [
    caseLocation  && [caseLocation.lat,  caseLocation.lng],
    userLocation  && [userLocation.lat,  userLocation.lng],
    selectedHospital && [selectedHospital.location.coordinates[1], selectedHospital.location.coordinates[0]],
  ].filter(Boolean)

  return (
    <div style={{ height }} className="rounded-2xl overflow-hidden border border-slate-700">
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />

        <FitBounds positions={allPositions} />

        {/* Case location */}
        {caseLocation && (
          <Marker position={[caseLocation.lat, caseLocation.lng]} icon={redIcon}>
            <Popup><strong>🐾 Animal Location</strong></Popup>
          </Marker>
        )}

        {/* Volunteer location */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={greenIcon}>
            <Popup><strong>🙋 Your Location</strong></Popup>
          </Marker>
        )}

        {/* Hospital markers */}
        {hospitals.map((h, i) => (
          <Marker
            key={i}
            position={[h.location.coordinates[1], h.location.coordinates[0]]}
            icon={blueIcon}
          >
            <Popup><strong>🏥 {h.name}</strong><br />{h.address}</Popup>
          </Marker>
        ))}

        {/* Route line: volunteer → case → hospital */}
        {userLocation && caseLocation && (
          <Polyline
            positions={[
              [userLocation.lat, userLocation.lng],
              [caseLocation.lat, caseLocation.lng],
            ]}
            color="#22c55e"
            dashArray="6 6"
            weight={2}
          />
        )}
        {caseLocation && selectedHospital && (
          <Polyline
            positions={[
              [caseLocation.lat, caseLocation.lng],
              [selectedHospital.location.coordinates[1], selectedHospital.location.coordinates[0]],
            ]}
            color="#3b82f6"
            dashArray="6 6"
            weight={2}
          />
        )}
      </MapContainer>
    </div>
  )
}
