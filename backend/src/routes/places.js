import https from "node:https";
import express from "express";
import Place from "../models/Place.js";
import Review from "../models/Review.js";
import { isDBConnected } from "../config/db.js";
import { demoPlaces, demoReviews } from "../data/demo.js";

const router = express.Router();
const foodNearbyKeywords = [
  "cafe",
  "coffee",
  "restaurant",
  "food",
  "food court",
  "dhaba",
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

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function isFoodPlace(place) {
  const text = `${place.name || ""} ${place.category || ""} ${(place.tags || []).join(" ")}`.toLowerCase();
  return /(cafe|coffee|restaurant|food|dhaba|street|fast|snack|bakery|dessert|ice cream|tea|breakfast|lunch|dinner)/.test(
    text
  );
}

function normalizeMapplsPlace(item, index, originLat, originLng) {
  const latitude = toFiniteNumber(item.latitude ?? item.lat);
  const longitude = toFiniteNumber(item.longitude ?? item.lng);
  const eLoc = item.eLoc || item.mapplsPin || item.eloc || "";
  const distanceMeters = toFiniteNumber(item.distance);
  const fallbackDistance =
    latitude !== null && longitude !== null ? distanceKm(originLat, originLng, { latitude, longitude }) : null;

  return {
    _id: eLoc || `mappls-${index}`,
    eLoc,
    mapplsPin: eLoc,
    name: item.placeName || item.name || item.poi || "Nearby place",
    category: item.searchKeyword || item.category || item.type || "Nearby food",
    tags: ["mappls", "nearby", item.searchKeyword || "food"],
    latitude,
    longitude,
    address: item.placeAddress || item.address || item.formattedAddress || "",
    city: item.city || item.addressTokens?.city || "",
    images: ["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"],
    ratings: 4.2,
    reviewCount: 0,
    priceLevel: 2,
    description: item.placeAddress || item.address || "Live nearby result from Mappls.",
    timings: "Check before visiting",
    verified: false,
    trendingScore: 50,
    distanceKm: distanceMeters !== null ? distanceMeters / 1000 : fallbackDistance,
    source: "mappls",
    mapplsUrl: eLoc ? `https://mappls.com/${encodeURIComponent(eLoc)}` : null
  };
}

function distanceKm(originLat, originLng, place) {
  const latDelta = ((place.latitude - originLat) * Math.PI) / 180;
  const lngDelta = ((place.longitude - originLng) * Math.PI) / 180;
  const startLat = (originLat * Math.PI) / 180;
  const endLat = (place.latitude * Math.PI) / 180;
  const a =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(startLat) * Math.cos(endLat) * Math.sin(lngDelta / 2) * Math.sin(lngDelta / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function mapplsGetJson(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      { agent: new https.Agent({ rejectUnauthorized: process.env.MAPPLS_RELAX_TLS !== "true" }) },
      (response) => {
        let body = "";
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`Mappls returned ${response.statusCode}: ${body}`));
            return;
          }

          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(error);
          }
        });
      }
    );

    request.on("error", reject);
    request.setTimeout(15000, () => {
      request.destroy(new Error("Mappls request timed out"));
    });
  });
}

router.get("/", async (req, res) => {
  try {
    const { search, category, tags, city, trending, topRated } = req.query;
    const filter = {};

    if (city) filter.city = city;
    if (category) filter.category = new RegExp(category, "i");
    if (tags) filter.tags = { $in: String(tags).split(",").map((tag) => new RegExp(tag, "i")) };
    if (search) filter.$text = { $search: search };

    if (!isDBConnected()) {
      return res.json(demoPlaces);
    }

    const sort = trending ? { trendingScore: -1 } : topRated ? { ratings: -1 } : { createdAt: -1 };
    const places = await Place.find(filter).sort(sort).limit(50);
    res.json(places.length ? places : demoPlaces);
  } catch (error) {
    res.status(200).json(demoPlaces);
  }
});

router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    const places = isDBConnected() ? await Place.find().limit(80) : [];
    const sourcePlaces = (places.length ? places : demoPlaces).filter(isFoodPlace);

    if (!lat || !lng) return res.json(sourcePlaces.length ? sourcePlaces : demoPlaces.filter(isFoodPlace));

    const originLat = Number(lat);
    const originLng = Number(lng);
    const nearby = sourcePlaces
      .map((place) => {
        const plainPlace = typeof place.toObject === "function" ? place.toObject() : place;
        return { ...plainPlace, distanceKm: distanceKm(originLat, originLng, plainPlace) };
      })
      .filter((place) => place.distanceKm <= Number(radius))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json(nearby.length ? nearby : sourcePlaces);
  } catch (error) {
    res.status(200).json(demoPlaces.filter(isFoodPlace));
  }
});

router.get("/mappls-nearby", async (req, res) => {
  try {
    const { lat, lng, radius = 10000, keywords } = req.query;
    const accessToken = process.env.MAPPLS_API_KEY || req.query.accessToken;
    const originLat = toFiniteNumber(lat);
    const originLng = toFiniteNumber(lng);
    const searchRadius = Math.min(Math.max(Number(radius) || 10000, 500), 10000);

    if (originLat === null || originLng === null || !accessToken) {
      return res.status(400).json({ message: "lat, lng, and Mappls access token are required" });
    }

    const searchKeywords = String(
      keywords || foodNearbyKeywords.join(",")
    )
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    const failures = [];
    const pages = [1, 2, 3];
    const responses = await Promise.all(
      searchKeywords.flatMap((keyword) =>
        pages.map(async (page) => {
          const url = new URL("https://search.mappls.com/search/places/nearby/json");
          url.searchParams.set("page", String(page));
          url.searchParams.set("sortBy", "dist:asc");
          url.searchParams.set("radius", String(searchRadius));
          url.searchParams.set("region", "IND");
          url.searchParams.set("keywords", keyword);
          url.searchParams.set("refLocation", `${originLat},${originLng}`);
          url.searchParams.set("access_token", accessToken);

          let data;
          try {
            data = await mapplsGetJson(url);
          } catch (error) {
            failures.push({ keyword, page, message: error.message });
            return [];
          }
          return (data.suggestedLocations || data.results || []).map((item) => ({ ...item, searchKeyword: keyword }));
        })
      )
    );

    const seen = new Set();
    const locations = responses.flat().filter((item) => {
      const id = item.eLoc || item.mapplsPin || `${item.placeName}-${item.latitude}-${item.longitude}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    const places = locations
      .map((item, index) => normalizeMapplsPlace(item, index, originLat, originLng))
      .filter(
        (place) =>
          (place.eLoc || (Number.isFinite(place.latitude) && Number.isFinite(place.longitude))) &&
          isFoodPlace(place)
      )
      .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

    if (!places.length && failures.length) {
      return res.status(502).json({
        message: "Mappls nearby search failed",
        failures
      });
    }

    res.json(places);
  } catch (error) {
    res.status(502).json({ message: error.message, stack: process.env.NODE_ENV === "production" ? undefined : error.stack });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isDBConnected()) {
      const demo = demoPlaces.find((item) => item._id === req.params.id);
      if (demo) return res.json(demo);
      return res.status(404).json({ message: "Place not found" });
    }

    const place = await Place.findById(req.params.id);
    if (place) return res.json(place);

    const demo = demoPlaces.find((item) => item._id === req.params.id);
    if (demo) return res.json(demo);

    res.status(404).json({ message: "Place not found" });
  } catch (error) {
    const demo = demoPlaces.find((item) => item._id === req.params.id);
    if (demo) return res.json(demo);
    res.status(404).json({ message: "Place not found" });
  }
});

router.post("/", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({ message: "Database is offline. Add MongoDB IP access to save new places." });
    }

    const place = await Place.create({ ...req.body, verified: false });
    res.status(201).json(place);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get("/:id/reviews", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.json(demoReviews);
    }

    const reviews = await Review.find({ placeId: req.params.id })
      .populate("userId", "name profilePhoto")
      .sort({ createdAt: -1 });
    res.json(reviews.length ? reviews : demoReviews);
  } catch (error) {
    res.status(200).json(demoReviews);
  }
});

router.post("/:id/reviews", async (req, res) => {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({ message: "Database is offline. Add MongoDB IP access to save reviews." });
    }

    const review = await Review.create({ ...req.body, placeId: req.params.id });
    const aggregate = await Review.aggregate([
      { $match: { placeId: review.placeId } },
      { $group: { _id: "$placeId", average: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);

    if (aggregate[0]) {
      await Place.findByIdAndUpdate(req.params.id, {
        ratings: Number(aggregate[0].average.toFixed(1)),
        reviewCount: aggregate[0].count
      });
    }

    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
