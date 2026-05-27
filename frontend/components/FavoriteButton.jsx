"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiHeart } from "react-icons/fi";

export default function FavoriteButton({ placeId, className = "" }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem("addanear:favorites") || "[]");
    setSaved(favorites.includes(placeId));
  }, [placeId]);

  function toggleFavorite(event) {
    event.preventDefault();
    event.stopPropagation();

    const favorites = JSON.parse(localStorage.getItem("addanear:favorites") || "[]");
    const next = favorites.includes(placeId)
      ? favorites.filter((id) => id !== placeId)
      : [...favorites, placeId];

    localStorage.setItem("addanear:favorites", JSON.stringify(next));
    setSaved(next.includes(placeId));
    toast.success(next.includes(placeId) ? "Saved to favorites" : "Removed from favorites");
  }

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      aria-label={saved ? "Remove from favorites" : "Save place"}
      className={`grid place-items-center rounded-full border border-white/15 backdrop-blur transition ${
        saved ? "bg-ember text-white" : "bg-black/45 text-white hover:bg-ember"
      } ${className}`}
    >
      <FiHeart fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
