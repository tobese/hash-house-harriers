"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

L.Marker.prototype.options.icon = L.icon({
  iconUrl: iconUrl.src,
  iconRetinaUrl: iconRetinaUrl.src,
  shadowUrl: shadowUrl.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface Club {
  id: string;
  name: string;
  location: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  description?: string | null;
  _count: { memberships: number };
}

export function ClubMap({ clubs }: { clubs: Club[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([20, 0], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    const markers: L.Marker[] = [];
    const located: [number, number][] = [];

    clubs.forEach((club) => {
      if (club.latitude == null || club.longitude == null) return;

      const latlng: [number, number] = [club.latitude, club.longitude];
      const marker = L.marker(latlng)
        .addTo(map)
        .bindPopup(
          `<b>${club.name}</b><br/>${club.location ?? ""}${club.country ? `, ${club.country}` : ""}<br/>${club._count.memberships} member${club._count.memberships !== 1 ? "s" : ""}<br/><a href="/clubs/${club.id}" style="color:#b45309;">View Kennel &rarr;</a>`,
        );

      markers.push(marker);
      located.push(latlng);
    });

    if (located.length > 0) {
      map.fitBounds(located, { padding: [40, 40] });
    }

    return () => {
      markers.forEach((m) => m.remove());
    };
  }, [clubs]);

  return (
    <div
      ref={mapRef}
      className="h-[400px] w-full rounded-xl border border-slate-200 shadow-sm"
    />
  );
}
