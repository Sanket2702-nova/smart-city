import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HelpCircle } from 'lucide-react';

const STATUS_COLORS = {
  resolved: '#10b981',
  assigned: '#f59e0b',
  'in-progress': '#f59e0b',
  pending: '#ef4444',
};

export default function MapModule({ complaints }) {
  const [selectedPin, setSelectedPin] = useState(null);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [19.076, 72.877],
      zoom: 12,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const coords = [];

    complaints.forEach((c) => {
      const lat = Number(c.location?.latitude);
      const lng = Number(c.location?.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      coords.push([lat, lng]);
      const color = STATUS_COLORS[c.status] || STATUS_COLORS.pending;

      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      });

      marker.bindTooltip(c.title, { direction: 'top' });
      marker.on('click', () => {
        setSelectedPin(c);
        map.panTo([lat, lng], { animate: true });
      });

      marker.addTo(layer);
    });

    if (coords.length > 1) {
      map.fitBounds(coords, { padding: [40, 40], maxZoom: 14 });
    } else if (coords.length === 1) {
      map.setView(coords[0], 14);
    }
  }, [complaints]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
      <div className="lg:col-span-2 p-6 rounded-2xl glass-dark flex flex-col gap-4 shadow-lg">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="font-display font-semibold text-white">Spatial Grievances GPS Mapping</h4>
          <div className="flex items-center gap-3 text-[11px] text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full"></span>Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-amber-500 rounded-full"></span>Assigned
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>Resolved
            </span>
          </div>
        </div>

        <div
          ref={mapContainerRef}
          className="h-96 w-full rounded-xl overflow-hidden border border-white/10 shadow-inner z-0"
        />
      </div>

      <div className="p-6 rounded-2xl glass-dark flex flex-col gap-4 shadow-lg">
        <h4 className="font-display font-semibold text-white">Spatial Coordinates Info</h4>

        {selectedPin ? (
          <div className="space-y-4">
            <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider capitalize">
              {selectedPin.category} issue
            </span>
            <h5 className="font-display font-bold text-white text-base leading-tight">
              {selectedPin.title}
            </h5>

            {selectedPin.imageUrl && (
              <div className="h-32 w-full rounded-lg overflow-hidden border border-white/5 bg-[#141C19]">
                <img src={selectedPin.imageUrl} className="w-full h-full object-cover" alt="issue pin" />
              </div>
            )}

            <div className="space-y-1 text-sm">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Address location</span>
              <p className="text-slate-200 font-semibold">{selectedPin.location.address}</p>
              <span className="text-xs text-slate-400">
                Coordinates: {selectedPin.location.latitude}, {selectedPin.location.longitude}
              </span>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Status</span>
              <span
                className={`inline-block py-1 px-3 rounded-lg text-xs font-semibold uppercase border ${
                  selectedPin.status === 'resolved'
                    ? 'bg-emerald-950/40 border-emerald-900/30 text-emerald-400 shadow-sm'
                    : selectedPin.status === 'assigned' || selectedPin.status === 'in-progress'
                    ? 'bg-amber-950/40 border-amber-900/30 text-amber-400 shadow-sm'
                    : 'bg-red-950/40 border-red-900/30 text-red-400 shadow-sm'
                }`}
              >
                {selectedPin.status}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 text-slate-400">
            <HelpCircle className="w-8 h-8 text-slate-500 mb-2" />
            <p className="text-sm">Click on any map pin to inspect complaint details.</p>
          </div>
        )}
      </div>
    </div>
  );
}
