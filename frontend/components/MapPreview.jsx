"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { MapSkeleton } from "./Skeleton";

const center = { lat: 22.3072, lng: 73.1812 };
const sdkId = "mappls-web-sdk";
const pluginId = "mappls-web-sdk-plugins";

function loadMapplsSdk(apiKey) {
  if (typeof window === "undefined") return Promise.reject(new Error("Mappls SDK requires a browser"));
  if (window.mappls) return Promise.resolve(window.mappls);

  const existingScript = document.getElementById(sdkId);
  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener("load", () => resolve(window.mappls), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Mappls SDK")), {
        once: true
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = sdkId;
    script.async = true;
    script.defer = true;
    script.src = `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${encodeURIComponent(apiKey)}`;
    script.onload = () => resolve(window.mappls);
    script.onerror = () => reject(new Error("Failed to load Mappls SDK"));
    document.head.appendChild(script);
  });
}

function loadMapplsPlugins(apiKey) {
  if (typeof window === "undefined") return Promise.reject(new Error("Mappls plugins require a browser"));
  if (window.mappls?.pinMarker) return Promise.resolve(window.mappls);

  const existingScript = document.getElementById(pluginId);
  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener("load", () => resolve(window.mappls), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Mappls plugins")), {
        once: true
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = pluginId;
    script.async = true;
    script.defer = true;
    script.src = `https://sdk.mappls.com/map/sdk/plugins?access_token=${encodeURIComponent(apiKey)}&v=3.0`;
    script.onload = () => resolve(window.mappls);
    script.onerror = () => reject(new Error("Failed to load Mappls plugins"));
    document.head.appendChild(script);
  });
}

export default function MapPreview({ places = [], userLocation = null, height = "360px" }) {
  const apiKey = process.env.NEXT_PUBLIC_MAPPLS_API_KEY;

  if (!apiKey) {
    return (
      <div className="glass relative grid overflow-hidden rounded-3xl" style={{ height }}>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px)] bg-[size:38px_38px]" />
        <div className="absolute inset-0 bg-gradient-to-br from-ember/20 via-transparent to-honey/10" />
        <div className="relative m-auto max-w-xs text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-ember text-2xl shadow-glow">
            <FiMapPin />
          </div>
          <p className="font-semibold text-cream">Map preview mode</p>
          <p className="mt-2 text-sm text-white/60">Add a Mappls API key to enable live maps and markers.</p>
        </div>
      </div>
    );
  }

  return <LoadedMap apiKey={apiKey} places={places} userLocation={userLocation} height={height} />;
}

function LoadedMap({ apiKey, places, userLocation, height }) {
  const reactId = useId();
  const mapElementId = useMemo(() => `addanear-mappls-map-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [reactId]);
  const initialCenterRef = useRef(null);
  const initialZoomRef = useRef(userLocation ? 15 : 13);
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const mapplsRef = useRef(null);
  const markersRef = useRef([]);
  const pinLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [error, setError] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const mapCenter = initialCenterRef.current || center;
    setError("");

    loadMapplsSdk(apiKey)
      .then(() => loadMapplsPlugins(apiKey).catch(() => window.mappls))
      .then((mappls) => {
        if (cancelled || !mapElementRef.current) return;
        mapplsRef.current = mappls;

        if (!mapRef.current) {
          mapRef.current = new mappls.Map(mapElementId, {
            center: mapCenter,
            zoom: initialZoomRef.current,
            zoomControl: false,
            location: false
          });
        }

        setIsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setError("Mappls could not load. Check the key, domain restrictions, and enabled Web Maps access.");
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, mapElementId]);

  if (!initialCenterRef.current) {
    const firstPlace = places[0];
    initialCenterRef.current = userLocation || (firstPlace ? { lat: firstPlace.latitude, lng: firstPlace.longitude } : center);
  }

  useEffect(() => {
    const mappls = mapplsRef.current;
    if (!isLoaded || !mappls || !mapRef.current) return;

    const firstPlace = places[0];
    const mapCenter = userLocation || (firstPlace ? { lat: firstPlace.latitude, lng: firstPlace.longitude } : center);

    if (typeof mapRef.current.setCenter === "function") {
      mapRef.current.setCenter(mapCenter);
    }
    if (typeof mapRef.current.setZoom === "function") {
      mapRef.current.setZoom(userLocation ? 15 : 13);
    }

    markersRef.current.forEach((marker) => {
      if (typeof marker.remove === "function") marker.remove();
    });
    markersRef.current = [];

    if (pinLayerRef.current && typeof mappls.removeLayer === "function") {
      mappls.removeLayer({ map: mapRef.current, layer: pinLayerRef.current });
      pinLayerRef.current = null;
    }

    if (userMarkerRef.current && typeof userMarkerRef.current.remove === "function") {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      userMarkerRef.current = new mappls.Marker({
        map: mapRef.current,
        position: userLocation,
        title: "Your location",
        icon: "https://apis.mapmyindia.com/map_v3/1.png"
      });
    }

    const coordinatePlaces = places.filter(
      (place) =>
        !(place.eLoc || place.eloc || place.mapplsPin) &&
        Number.isFinite(place.latitude) &&
        Number.isFinite(place.longitude)
    );
    markersRef.current = coordinatePlaces.map(
      (place) =>
        new mappls.Marker({
          map: mapRef.current,
          position: { lat: place.latitude, lng: place.longitude },
          title: place.name
        })
    );

    const pins = places.map((place) => place.eLoc || place.eloc || place.mapplsPin).filter(Boolean);
    if (pins.length && typeof mappls.pinMarker === "function") {
      mappls.pinMarker(
        {
          map: mapRef.current,
          pin: pins.slice(0, 20),
          fitbounds: true
        },
        (marker) => {
          pinLayerRef.current = marker;
        }
      );
    }
  }, [isLoaded, places, userLocation]);

  useEffect(() => {
    return () => {
      markersRef.current.forEach((marker) => {
        if (typeof marker.remove === "function") marker.remove();
      });
      markersRef.current = [];
      if (pinLayerRef.current && window.mappls && typeof window.mappls.removeLayer === "function") {
        window.mappls.removeLayer({ map: mapRef.current, layer: pinLayerRef.current });
      }
      pinLayerRef.current = null;
      if (userMarkerRef.current && typeof userMarkerRef.current.remove === "function") {
        userMarkerRef.current.remove();
      }
      userMarkerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10" style={{ height }}>
      <div id={mapElementId} ref={mapElementRef} className="h-full w-full" />
      {!isLoaded && (
        <div className="absolute inset-0">
          {error ? (
            <div className="grid h-full place-items-center bg-charcoal px-5 text-center text-sm text-white/55">
              {error}
            </div>
          ) : (
            <MapSkeleton height={height} />
          )}
        </div>
      )}
    </div>
  );
}
