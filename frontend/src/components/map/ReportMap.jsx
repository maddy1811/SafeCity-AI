import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix default Leaflet marker icon broken by bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/** Handles map click to reposition marker */
function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/**
 * ReportMap — uses Leaflet/OpenStreetMap (no API key required).
 * marker: { lat, lng }
 * setMarker: (newMarker) => void
 */
export default function ReportMap({ marker, setMarker }) {
  const center = marker || { lat: 18.5204, lng: 73.8567 };

  return (
    <div className="rounded-xl overflow-hidden border border-[rgba(14,165,233,0.2)]" style={{ height: 320 }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={14}
        style={{ width: '100%', height: '100%' }}
        key={`${center.lat}-${center.lng}`}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <ClickHandler onMapClick={setMarker} />
        <Marker
          position={[center.lat, center.lng]}
          draggable
          eventHandlers={{
            dragend(e) {
              const { lat, lng } = e.target.getLatLng();
              setMarker({ lat, lng });
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
