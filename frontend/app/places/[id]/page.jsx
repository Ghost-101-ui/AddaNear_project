"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiClock, FiHeart, FiMapPin, FiNavigation, FiSend, FiStar } from "react-icons/fi";
import FavoriteButton from "@/components/FavoriteButton";
import MapPreview from "@/components/MapPreview";
import Navbar from "@/components/Navbar";
import { DetailPageSkeleton } from "@/components/Skeleton";
import { api, getPlace, getReviews } from "@/lib/api";

export default function PlaceDetailPage() {
  const params = useParams();
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    getPlace(params.id).then(setPlace);
    getReviews(params.id).then(setReviews);
  }, [params.id]);

  async function submitReview(event) {
    event.preventDefault();
    const optimistic = {
      _id: `local-${Date.now()}`,
      rating,
      comment,
      userId: { name: "You" }
    };
    setReviews((current) => [optimistic, ...current]);
    setComment("");

    try {
      await api.post(`/places/${params.id}/reviews`, {
        userId: "000000000000000000000000",
        rating,
        comment
      });
      toast.success("Review added");
    } catch {
      toast.success("Review preview added. Connect MongoDB auth IDs to persist it.");
    }
  }

  if (!place) {
    return (
      <main>
        <Navbar />
        <DetailPageSkeleton />
      </main>
    );
  }

  const placePin = place.eLoc || place.mapplsPin;
  const directionsHref = placePin
    ? `https://mappls.com/${encodeURIComponent(placePin)}`
    : `https://mappls.com/${encodeURIComponent(`${place.latitude},${place.longitude}`)}`;

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem]">
          <div
            className="h-64 sm:h-96 md:h-[420px] bg-cover bg-center"
            style={{ backgroundImage: `url(${place.images?.[0]})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-black/30 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <div className="max-w-3xl">
              <div className="mb-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-ember px-3 py-1 text-sm font-bold text-white">{place.category}</span>
                {place.verified && (
                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-sm font-bold text-emerald-100">
                    Verified
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-black text-cream sm:text-6xl">{place.name}</h1>
              <p className="mt-3 flex items-center gap-2 text-white/70">
                <FiMapPin /> {place.address}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Map & Actions */}
        <div className="block lg:hidden mt-6 glass-strong rounded-[2rem] p-5">
          <MapPreview places={[place]} height="250px" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={directionsHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-3 font-bold text-charcoal"
            >
              <FiNavigation /> Directions
            </a>
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-bold text-cream">
              <FiHeart /> Save <FavoriteButton placeId={place._id} className="h-8 w-8" />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.85fr]">
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat icon={<FiStar />} label="Rating" value={`${place.ratings} / 5`} />
              <Stat icon={<FiClock />} label="Timings" value={place.timings} />
              <Stat icon={<FiNavigation />} label="Status" value="Open now" />
            </div>

            <section className="glass rounded-3xl p-5">
              <h2 className="text-2xl font-black text-cream">About this spot</h2>
              <p className="mt-3 leading-8 text-white/65">{place.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(place.tags || []).map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/65">
                    {tag}
                  </span>
                ))}
              </div>
            </section>

            <section className="glass rounded-3xl p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-2xl font-black text-cream">Community reviews</h2>
                <span className="text-sm text-white/50">{reviews.length} reviews</span>
              </div>

              <form onSubmit={submitReview} className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="mb-3 flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => setRating(value)}
                      className={value <= rating ? "text-honey" : "text-white/25"}
                      aria-label={`${value} stars`}
                    >
                      <FiStar />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  required
                  onChange={(event) => setComment(event.target.value)}
                  rows={3}
                  className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-cream outline-none focus:border-ember"
                  placeholder="Share the vibe, food, crowd, and must-order picks..."
                />
                <button className="mt-3 flex items-center gap-2 rounded-2xl bg-ember px-5 py-3 font-bold text-white">
                  <FiSend /> Add review
                </button>
              </form>

              <div className="space-y-3">
                {reviews.map((review) => (
                  <article key={review._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-cream">{review.userId?.name || "Food explorer"}</p>
                      <span className="flex items-center gap-1 text-honey">
                        <FiStar /> {review.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-white/65">{review.comment}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="hidden lg:block space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="glass-strong rounded-3xl p-4">
              <MapPreview places={[place]} height="320px" />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-3 font-bold text-charcoal"
                >
                  <FiNavigation /> Directions
                </a>
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-bold text-cream">
                  <FiHeart /> Save <FavoriteButton placeId={place._id} className="h-8 w-8" />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="glass rounded-3xl p-4">
      <div className="mb-3 text-2xl text-honey">{icon}</div>
      <p className="text-sm text-white/45">{label}</p>
      <p className="mt-1 font-bold text-cream">{value}</p>
    </div>
  );
}
