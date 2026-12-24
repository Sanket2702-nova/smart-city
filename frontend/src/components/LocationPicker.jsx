import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, MapPin, Search, Loader2 } from 'lucide-react';

export default function LocationPicker({ address, lat, lng, onChange }) {
  const [searchQuery, setSearchQuery] = useState(address || '');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState('');

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    setSearchQuery(address || '');
  }, [address]);

  const reverseGeocode = async (latitude, longitude) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data.display_name || null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 10,
      fillColor: '#f97316',
      color: '#ffffff',
      weight: 3,
      opacity: 1,
      fillOpacity: 0.95,
    }).addTo(map);

    map.on('click', async (e) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      marker.setLatLng([nextLat, nextLng]);
      map.panTo([nextLat, nextLng], { animate: true });
      setError('');
      setResults([]);
      const resolvedAddress = await reverseGeocode(nextLat, nextLng);
      const label = resolvedAddress || `Pinned location (${nextLat}, ${nextLng})`;
      setSearchQuery(label);
      onChange({ address: label, lat: nextLat, lng: nextLng });
    });

    mapRef.current = map;
    markerRef.current = marker;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;
    setIsSearching(true);
    setError('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`
      );
      if (!res.ok) throw new Error('Search unavailable');
      const data = await res.json();
      setResults(data);
      if (data.length === 0) {
        setError('No matching place found. Try a nearby landmark or click directly on the map.');
      }
    } catch {
      setError('Could not search right now. You can still click directly on the map or enter the address.');
    } finally {
      setIsSearching(false);
    }
  };

  const selectResult = (item) => {
    const nextLat = Number(Number(item.lat).toFixed(6));
    const nextLng = Number(Number(item.lon).toFixed(6));
    const label = item.display_name;
    setSearchQuery(label);
    setResults([]);
    setError('');
    onChange({ address: label, lat: nextLat, lng: nextLng });
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([nextLat, nextLng]);
      mapRef.current.setView([nextLat, nextLng], 16, { animate: true });
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Location access is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setError('');
    setResults([]);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([nextLat, nextLng]);
          mapRef.current.setView([nextLat, nextLng], 16, { animate: true });
        }
        const resolvedAddress = await reverseGeocode(nextLat, nextLng);
        const label = resolvedAddress || 'Current GPS Location';
        setSearchQuery(label);
        onChange({ address: label, lat: nextLat, lng: nextLng });
        setIsLocating(false);
      },
      () => {
        setError('Location permission denied. Search for your street/landmark or click on the map.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-350 uppercase tracking-wider">
          Incident Location
        </label>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 disabled:opacity-60 transition-colors"
        >
          {isLocating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Crosshair className="w-3.5 h-3.5" />
          )}
          {isLocating ? 'Locating...' : 'Use My Location'}
        </button>
      </div>

      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 text-orange-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                onChange({ address: e.target.value, lat, lng });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              placeholder="Search street, area, or landmark (e.g. Andheri Station, Mumbai)"
              className="w-full py-2.5 pl-9 pr-4 rounded-xl glass-input text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleSearch}
            disabled={isSearching}
            className="px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-all disabled:opacity-60"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Find
          </button>
        </div>

        {results.length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#101815] border border-white/15 shadow-2xl overflow-hidden z-[1000] max-h-48 overflow-y-auto">
            {results.map((item) => (
              <button
                key={item.place_id}
                type="button"
                onClick={() => selectResult(item)}
                className="w-full text-left px-3.5 py-2.5 text-xs text-slate-200 hover:bg-orange-500/20 border-b border-white/5 last:border-b-0 flex items-start gap-2 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{item.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-amber-300">{error}</p>}

      <div className="rounded-xl overflow-hidden border border-white/10 relative">
        <div ref={mapContainerRef} className="h-48 w-full z-0" />
        <div className="px-3 py-1.5 bg-[#0F1714]/90 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
          <span>Click anywhere on the map to drop the pin</span>
          <span className="text-emerald-400 font-semibold">GPS pinned automatically</span>
        </div>
      </div>
    </div>
  );
}
