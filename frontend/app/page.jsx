"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { FiCrosshair, FiFilter, FiMapPin, FiNavigation, FiSearch, FiSliders } from "react-icons/fi";
import MapPreview from "@/components/MapPreview";
import Navbar from "@/components/Navbar";
import PlaceCard from "@/components/PlaceCard";
import { MapSkeleton, PlaceCardSkeleton, TasteHuntSkeleton } from "@/components/Skeleton";
import TasteHuntCard from "@/components/TasteHuntCard";
import { getFoodNearbyPlaces, getPlaces, getTasteHunt } from "@/lib/api";
import { filters } from "@/lib/demoData";

function getDistanceKm(origin, place) {
  if (!origin || !place?.latitude || !place?.longitude) return null;

  const earthRadiusKm = 6371;
  const latDelta = ((place.latitude - origin.lat) * Math.PI) / 180;
  const lngDelta = ((place.longitude - origin.lng) * Math.PI) / 180;
  const originLat = (origin.lat * Math.PI) / 180;
  const placeLat = (place.latitude * Math.PI) / 180;
  const a =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(originLat) * Math.cos(placeLat) * Math.sin(lngDelta / 2) * Math.sin(lngDelta / 2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function HomePage() {
  const [places, setPlaces] = useState([]);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [location, setLocation] = useState(null);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [locationStatus, setLocationStatus] = useState("idle");
  const [placesLoading, setPlacesLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(false);
  const [huntLoading, setHuntLoading] = useState(true);
  const [hunt, setHunt] = useState(null);

  useEffect(() => {
    getPlaces({ trending: true })
      .then(setPlaces)
      .finally(() => setPlacesLoading(false));
    getTasteHunt()
      .then(setHunt)
      .finally(() => setHuntLoading(false));
  }, []);

  function requestLocation() {
    if (navigator.geolocation) {
      setLocationStatus("requesting");
      setMapLoading(true);
      setPlacesLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setLocation(currentLocation);
          setLocationAccuracy(position.coords.accuracy);
          setLocationStatus("granted");
          setActiveFilter("Nearby");
          setMapLoading(false);
          getFoodNearbyPlaces(currentLocation)
            .then(setPlaces)
            .finally(() => {
              setPlacesLoading(false);
            });
        },
        () => {
          setLocation(null);
          setLocationAccuracy(null);
          setLocationStatus("denied");
          setPlacesLoading(false);
          setMapLoading(false);
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
      );
    } else {
      setLocationStatus("denied");
    }
  }

  const visiblePlaces = useMemo(() => {
    const filtered = places.filter((place) => {
      const text = `${place.name} ${place.category} ${(place.tags || []).join(" ")}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const normalizedFilter = activeFilter.toLowerCase();
      const matchesFilter =
        activeFilter === "All" ||
        activeFilter === "Nearby" ||
        (activeFilter === "Food" && /(food|restaurant|dhaba|cafe|dessert|fast)/.test(text)) ||
        text.includes(normalizedFilter) ||
        (activeFilter === "Top rated" && place.ratings >= 4.5) ||
        (activeFilter === "Budget friendly" && place.priceLevel <= 2);
      return matchesQuery && matchesFilter;
    });

    if (!location) return filtered;

    return filtered
      .map((place) => ({ ...place, distanceKm: getDistanceKm(location, place) }))
      .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  }, [places, query, activeFilter, location]);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="grid gap-7 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
          <div className="space-y-6 lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
              <FiNavigation className="text-honey" />
              {location ? "Location detected" : "Vadodara discovery mode"}
            </div>
            <div>
              <h1 className="max-w-3xl text-4xl font-black leading-tight text-cream sm:text-6xl lg:text-7xl">
                Explore nearby vibes
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-white/65">
                Find cafes, street food legends, late-night adda spots, reviews, and city Taste Hunts around you.
              </p>
            </div>
            </motion.div>

            <div className="glass rounded-3xl p-3">
              <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
                <div className="relative min-w-0">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-14 w-full rounded-2xl border border-white/10 bg-black/30 pl-11 pr-4 text-cream outline-none transition focus:border-ember"
                    placeholder="Search cafes, dhaba, shops..."
                  />
                </div>
                <button className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-ember px-5 font-bold text-white shadow-glow">
                  <FiSliders /> Discover
                </button>
                <button
                  onClick={requestLocation}
                  disabled={locationStatus === "requesting"}
                  className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-5 font-bold text-cream transition hover:bg-white/15 disabled:cursor-wait disabled:opacity-70"
                >
                  <FiCrosshair />
                  {locationStatus === "requesting" ? "Locating..." : location ? "Near me" : "Use location"}
                </button>
              </div>
              {locationStatus === "denied" && (
                <p className="px-2 pt-3 text-sm text-honey">
                  Location permission is blocked. Allow location in your browser to center the map near you.
                </p>
              )}
            </div>

            <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => {
                    setActiveFilter(filter);
                    if (filter === "Nearby" && !location) requestLocation();
                  }}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    activeFilter === filter
                      ? "border-ember bg-ember text-white"
                      : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Mobile/Tablet Map Preview */}
            <div className="block lg:hidden glass-strong rounded-3xl p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/50">{location ? "Near your location" : "Mini map"}</p>
                  <h2 className="text-xl font-bold text-cream">Nearby spots</h2>
                </div>
                <FiMapPin className="text-2xl text-ember" />
              </div>
              {mapLoading ? <MapSkeleton /> : <MapPreview places={visiblePlaces} userLocation={location} />}
              {locationAccuracy && (
                <p className="mt-3 text-xs text-white/45">
                  Location accuracy: about {Math.round(locationAccuracy)} m. Results include cafes, restaurants, food
                  places, street food, and dhabas.
                </p>
              )}
            </div>
          </div>

          <aside className="order-2 space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Desktop Map Preview */}
            <div className="hidden lg:block glass-strong rounded-3xl p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/50">{location ? "Near your location" : "Mini map"}</p>
                  <h2 className="text-xl font-bold text-cream">Nearby spots</h2>
                </div>
                <FiMapPin className="text-2xl text-ember" />
              </div>
              {mapLoading ? <MapSkeleton /> : <MapPreview places={visiblePlaces} userLocation={location} />}
              {locationAccuracy && (
                <p className="mt-3 text-xs text-white/45">
                  Location accuracy: about {Math.round(locationAccuracy)} m. Results include cafes, restaurants, food
                  places, street food, and dhabas.
                </p>
              )}
            </div>

            {huntLoading ? <TasteHuntSkeleton /> : hunt && <TasteHuntCard hunt={hunt} />}

            <div className="glass rounded-3xl p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-honey">
                  <FiFilter />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-cream">Trending now</p>
                  <p className="text-sm text-white/55">Street food and cafe saves are rising in Vadodara.</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="order-1 space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm text-white/50">{location ? "Sorted by distance" : "Curated discovery"}</p>
                <h2 className="text-2xl font-black text-cream">Places around you</h2>
              </div>
              <span className="shrink-0 text-sm text-white/50">{placesLoading ? "Loading" : `${visiblePlaces.length} spots`}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {placesLoading
                ? Array.from({ length: 4 }).map((_, index) => <PlaceCardSkeleton key={index} />)
                : visiblePlaces.slice(0, 8).map((place) => <PlaceCard key={place._id} place={place} />)}
            </div>

            {!placesLoading && !visiblePlaces.length && (
              <div className="glass rounded-3xl p-6 text-center text-white/60">
                {location
                  ? "No Mappls food places returned within the 10 km nearby limit. Try another search term or move the map center."
                  : "No places matched this filter. Try another category or search term."}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
