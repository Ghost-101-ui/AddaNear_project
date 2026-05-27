"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FiExternalLink, FiMapPin, FiStar } from "react-icons/fi";
import FavoriteButton from "./FavoriteButton";

export default function PlaceCard({ place, compact = false }) {
  const image =
    place.images?.[0] ||
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80";
  const rating = place.ratings || place.rating || 4.2;
  const reviewCount = place.reviewCount || 0;
  const isMapplsPlace = place.source === "mappls" || Boolean(place.eLoc || place.mapplsPin);
  const mapplsUrl =
    place.mapplsUrl ||
    (place.eLoc || place.mapplsPin
      ? `https://mappls.com/${encodeURIComponent(place.eLoc || place.mapplsPin)}`
      : `https://mappls.com/${encodeURIComponent(`${place.latitude},${place.longitude}`)}`);
  const cardHref = isMapplsPlace ? mapplsUrl : `/places/${place._id}`;
  const LinkComponent = isMapplsPlace ? "a" : Link;
  const linkProps = isMapplsPlace ? { href: cardHref, target: "_blank", rel: "noreferrer" } : { href: cardHref };

  return (
    <motion.article
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="glass overflow-hidden rounded-3xl"
    >
      <div className="relative">
        <LinkComponent {...linkProps}>
          <div
            className={`relative bg-cover bg-center ${compact ? "h-36" : "h-48"}`}
            style={{ backgroundImage: `url(${image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-sm text-white backdrop-blur">
              <FiStar className="text-honey" />
              {rating} / {reviewCount}
            </div>
          </div>
        </LinkComponent>
        {!isMapplsPlace && <FavoriteButton placeId={place._id} className="absolute right-3 top-3 h-10 w-10" />}
      </div>
      <LinkComponent {...linkProps}>
        <div className="space-y-3 p-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className="line-clamp-1 text-lg font-bold text-cream">{place.name}</h3>
              {isMapplsPlace ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-honey/15 px-2 py-1 text-xs font-semibold text-honey">
                  <FiExternalLink /> Mappls
                </span>
              ) : place.verified && (
                <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs font-semibold text-emerald-200">
                  Verified
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1 text-sm text-white/60">
              <FiMapPin /> {place.address}
            </p>
            {typeof place.distanceKm === "number" && (
              <p className="mt-1 text-sm font-semibold text-honey">{place.distanceKm.toFixed(1)} km away</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {[place.category, ...(place.tags || []).slice(0, 2)].map((tag) => (
              <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </LinkComponent>
    </motion.article>
  );
}
