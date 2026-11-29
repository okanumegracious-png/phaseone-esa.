"use client";
import { useState } from "react";
export function GeoFields() {
  const [coords,setCoords] = useState<{lat:number;lng:number}|null>(null);
  const [error,setError] = useState<string|null>(null);
  function locate() {
    if (!navigator.geolocation) return setError("Geolocation unavailable");
    navigator.geolocation.getCurrentPosition(pos => { setCoords({lat:pos.coords.latitude,lng:pos.coords.longitude}); setError(null); }, () => setError("Could not get location"));
  }
  return <div className="flex items-center gap-3 text-xs">
    <input type="hidden" name="lat" value={coords?.lat ?? ""} /><input type="hidden" name="lng" value={coords?.lng ?? ""} />
    <button type="button" onClick={locate} className="border rounded px-2 py-1">Tag GPS</button>
    {coords && <span className="text-neutral-500">{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>}
    {error && <span className="text-red-600">{error}</span>}
  </div>;
}
