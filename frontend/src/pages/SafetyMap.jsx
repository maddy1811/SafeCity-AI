import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Filter, Maximize2, Navigation,
  AlertCircle, MapPin, X, Activity, Clock,
} from 'lucide-react';
import { SeverityBadge, StatusBadge } from '../components/ui/Cards';
import AppLayout from '../components/layout/AppLayout';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getMapIncidents } from '../services/incidentService';

// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/** Create a colored circle marker icon for severity levels */
const createIcon = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 6px ${color}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

const SEVERITY_COLORS = {
  critical: '#EF4444',
  high: '#F59E0B',
  medium: '#0EA5E9',
  low: '#10B981',
};

const FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];
const LAYERS = ['Heatmap', 'Incidents', 'Patrols', 'Cameras'];

const DEFAULT_CENTER = [18.6298, 73.7997];

/** Recenter map to user location */
function RecenterControl({ userLocation }) {
  const map = useMap();
  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, 14);
    }
  }, [userLocation, map]);
  return null;
}

export default function SafetyMap() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeLayers, setActiveLayers] = useState(['Heatmap', 'Incidents']);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapIncidents, setMapIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user GPS
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {} // Silently fail if denied
    );

    // Fetch incidents for map
    const fetchMapIncidents = async () => {
      try {
        const data = await getMapIncidents();
        setMapIncidents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Map incidents fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMapIncidents();

    // Refresh map data every 30s
    const interval = setInterval(fetchMapIncidents, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleLayer = (l) =>
    setActiveLayers(prev => prev.includes(l) ? prev.filter(x => x !== l) : [...prev, l]);

  const filteredIncidents = mapIncidents.filter(inc => {
    if (activeFilter === 'All') return true;
    return inc.severity === activeFilter.toLowerCase();
  });

  return (
    <AppLayout title="Live Safety Map" subtitle="Real-time city safety visualization">
      <div className="relative rounded-2xl overflow-hidden" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Map */}
        <div className="absolute inset-0">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={13}
            style={{ width: '100%', height: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {userLocation && <RecenterControl userLocation={null} />}

            {/* Heatmap circles */}
            {activeLayers.includes('Heatmap') && (
              <>
                <Circle
                  center={[18.6298, 73.7997]}
                  radius={1200}
                  pathOptions={{ color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.12 }}
                />
                <Circle
                  center={[18.635, 73.807]}
                  radius={900}
                  pathOptions={{ color: '#F59E0B', fillColor: '#F59E0B', fillOpacity: 0.12 }}
                />
                <Circle
                  center={[18.620, 73.790]}
                  radius={700}
                  pathOptions={{ color: '#10B981', fillColor: '#10B981', fillOpacity: 0.1 }}
                />
              </>
            )}

            {/* Incident markers */}
            {activeLayers.includes('Incidents') &&
              filteredIncidents.map((incident) => (
                <Marker
                  key={incident.id}
                  position={[incident.lat, incident.lng]}
                  icon={createIcon(SEVERITY_COLORS[incident.severity] || '#0EA5E9')}
                  eventHandlers={{
                    click: () => setSelectedIncident(incident),
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong>{incident.title}</strong>
                      <br />
                      <span className="capitalize">{incident.severity}</span> · {incident.status}
                    </div>
                  </Popup>
                </Marker>
              ))}

            {/* User location marker */}
            {userLocation && (
              <Marker position={userLocation} zIndexOffset={1000}>
                <Popup>📍 Your Current Location</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* ── Overlay controls ── */}

        {/* Filter bar */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 glass px-3 py-2 rounded-xl z-[1000]">
          <Filter size={12} className="text-slate-500 mr-1" />
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${activeFilter === f
                ? 'bg-electric text-white'
                : 'text-slate-400 hover:text-white hover:bg-[rgba(14,165,233,0.1)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Zoom / fit controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
          {[
            { icon: Maximize2, action: null },
            { icon: Navigation, action: () => userLocation && window.dispatchEvent(new Event('recenter')) },
          ].map(({ icon: Icon, action }, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={action}
              className="w-9 h-9 glass rounded-lg flex items-center justify-center hover:border-[rgba(14,165,233,0.4)] transition-all"
            >
              <Icon size={15} className="text-slate-400" />
            </motion.button>
          ))}
        </div>

        {/* Layers control */}
        <div className="absolute bottom-16 right-4 glass rounded-xl p-3 w-44 z-[1000]">
          <div className="flex items-center gap-2 mb-2">
            <Layers size={12} className="text-electric" />
            <span className="text-xs font-medium text-slate-300">Layers</span>
          </div>
          {LAYERS.map(l => (
            <label key={l} className="flex items-center gap-2 py-1 cursor-pointer group">
              <div
                onClick={() => toggleLayer(l)}
                className={`w-8 h-4 rounded-full transition-all flex items-center px-0.5 ${activeLayers.includes(l) ? 'bg-electric' : 'bg-[rgba(14,165,233,0.1)]'}`}
              >
                <motion.div
                  animate={{ x: activeLayers.includes(l) ? 16 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-3 h-3 bg-white rounded-full"
                />
              </div>
              <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">{l}</span>
            </label>
          ))}
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 glass rounded-xl px-3 py-2.5 z-[1000]">
          <p className="text-slate-500 text-[10px] font-medium mb-1.5 uppercase tracking-wider">Risk Level</p>
          {[['#EF4444', 'Critical'], ['#F59E0B', 'High'], ['#0EA5E9', 'Medium'], ['#10B981', 'Safe']].map(([c, l]) => (
            <div key={l} className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
              <span className="text-slate-400 text-[11px]">{l}</span>
            </div>
          ))}
        </div>

        {/* Live status bar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-2 flex items-center gap-3 z-[1000]">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="text-slate-400 text-xs font-medium">Live</span>
          <span className="text-slate-600 text-xs">|</span>
          <Activity size={11} className="text-electric" />
          <span className="text-slate-400 text-xs">{loading ? '…' : `${filteredIncidents.length} incidents`}</span>
          <span className="text-slate-600 text-xs">|</span>
          <Clock size={11} className="text-slate-500" />
          <span className="text-slate-500 text-xs">Updates every 30s</span>
        </div>

        {/* Incident detail panel */}
        <AnimatePresence>
          {selectedIncident && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="absolute top-16 left-4 glass-strong rounded-xl p-4 w-72 z-[1000]"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle size={14} className="text-danger" />
                    <span className="text-white text-sm font-semibold">{selectedIncident.title}</span>
                  </div>
                  <p className="text-slate-400 text-xs flex items-center gap-1">
                    <MapPin size={10} /> {selectedIncident.address || 'Location unavailable'}
                  </p>
                </div>
                <button onClick={() => setSelectedIncident(null)} className="text-slate-600 hover:text-slate-300 transition-colors">
                  <X size={15} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <SeverityBadge severity={selectedIncident.severity} />
                <StatusBadge status={selectedIncident.status} />
              </div>
              <div className="p-2.5 rounded-lg bg-[rgba(14,165,233,0.05)] border border-[rgba(14,165,233,0.1)] mb-3">
                <p className="text-xs text-slate-400 mb-0.5">Category</p>
                <p className="text-electric text-xs font-medium capitalize">{selectedIncident.category}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost text-xs py-1.5 flex-1">View Details</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
