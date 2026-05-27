import axios from "axios";
import { demoPlaces, tasteHunt } from "./demoData";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
});

export async function getPlaces(params = {}) {
  try {
    const { data } = await api.get("/places", { params });
    return data;
  } catch {
    return demoPlaces;
  }
}

export async function getNearbyPlaces(location, radius = 8) {
  if (!location) return getPlaces({ trending: true });

  try {
    const { data } = await api.get("/places/nearby", {
      params: { lat: location.lat, lng: location.lng, radius }
    });
    return data;
  } catch {
    return demoPlaces;
  }
}

export const foodNearbyKeywords = [
  "cafe",
  "coffee",
  "restaurant",
  "restaurants",
  "food",
  "food court",
  "dhaba",
  "dhabas",
  "street food",
  "fast food",
  "snacks",
  "bakery",
  "dessert",
  "ice cream",
  "tea",
  "breakfast",
  "lunch",
  "dinner"
];

export async function getMapplsNearbyPlaces(location, keywords) {
  if (!location) return [];

  try {
    const { data } = await api.get("/places/mappls-nearby", {
      params: {
        lat: location.lat,
        lng: location.lng,
        radius: 10000,
        keywords
      }
    });
    return data;
  } catch {
    return [];
  }
}

export async function getFoodNearbyPlaces(location, radiusKm = 10) {
  if (!location) return [];

  const keywordString = foodNearbyKeywords.join(",");
  const allPlaces = await getMapplsNearbyPlaces(location, keywordString);
  const seen = new Set();

  return allPlaces
    .filter((place) => {
      const key =
        place.eLoc ||
        place.eloc ||
        place.mapplsPin ||
        place._id ||
        `${place.name}-${place.latitude}-${place.longitude}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
}

export async function getPlace(id) {
  try {
    const { data } = await api.get(`/places/${id}`);
    return data;
  } catch {
    return demoPlaces.find((place) => place._id === id) || demoPlaces[0];
  }
}

export async function getReviews(placeId) {
  try {
    const { data } = await api.get(`/places/${placeId}/reviews`);
    return data;
  } catch {
    return [
      {
        _id: "review-local-1",
        rating: 5,
        comment: "A proper local gem. Great food, fast service, and lots of energy.",
        userId: { name: "Riya Shah" }
      }
    ];
  }
}

export async function getTasteHunt(userId = "demo-user", city = "Vadodara") {
  try {
    const { data } = await api.get(`/taste-hunt/${userId}/${city}`);
    return data;
  } catch {
    return tasteHunt;
  }
}

export async function syncUserProfile(profile) {
  const { data } = await api.post("/users/sync", profile);
  return data;
}

export async function updateUserProfile(userId, profile) {
  const { data } = await api.patch(`/users/${userId}`, profile);
  return data;
}

export async function updateUserProfileBySupabaseId(supabaseId, profile) {
  const { data } = await api.patch(`/users/supabase/${supabaseId}`, profile);
  return data;
}
