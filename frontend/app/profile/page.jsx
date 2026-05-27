"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiBookmark, FiCheck, FiEdit3, FiLogIn, FiMapPin, FiStar, FiX } from "react-icons/fi";
import Navbar from "@/components/Navbar";
import PlaceCard from "@/components/PlaceCard";
import TasteHuntCard from "@/components/TasteHuntCard";
import { getPlaces, getTasteHunt, syncUserProfile, updateUserProfileBySupabaseId } from "@/lib/api";
import { supabase } from "@/lib/supabase";

const demoProfile = {
  _id: "demo-user",
  name: "Demo User",
  email: "",
  homeCity: "Vadodara",
  bio: "Food explorer finding cafes, dhabas, and late-night addas nearby.",
  profilePhoto: "",
  badges: ["TasteHunter - Vadodara in progress"]
};

function getInitials(name = "Demo User") {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function profileFromSession(sessionUser) {
  const metadata = sessionUser?.user_metadata || {};
  return {
    supabaseId: sessionUser.id,
    email: sessionUser.email,
    name: metadata.name || metadata.full_name || sessionUser.email?.split("@")[0] || "Food explorer",
    profilePhoto: metadata.avatar_url || metadata.picture || "",
    homeCity: metadata.home_city || "Vadodara",
    bio: metadata.bio || ""
  };
}

export default function ProfilePage() {
  const [places, setPlaces] = useState([]);
  const [hunt, setHunt] = useState(null);
  const [sessionUser, setSessionUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(demoProfile);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPlaces({ trending: true }).then((items) => setPlaces(items.slice(0, 2)));
    getTasteHunt().then(setHunt);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!supabase) {
        setProfile(demoProfile);
        setForm(demoProfile);
        setProfileLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.getUser();
      if (cancelled) return;

      if (error || !data.user) {
        setSessionUser(null);
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      setSessionUser(data.user);
      const baseProfile = profileFromSession(data.user);

      try {
        const synced = await syncUserProfile(baseProfile);
        if (cancelled) return;
        setProfile(synced);
        setForm({ ...baseProfile, ...synced });
      } catch {
        if (cancelled) return;
        setProfile(baseProfile);
        setForm(baseProfile);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setForm(profile || demoProfile);
    setEditing(false);
  }

  async function saveProfile(event) {
    event.preventDefault();
    const cleanProfile = {
      name: form.name.trim(),
      homeCity: form.homeCity.trim() || "Vadodara",
      profilePhoto: form.profilePhoto.trim(),
      bio: form.bio.trim()
    };

    if (!cleanProfile.name) {
      toast.error("Name is required");
      return;
    }

    setSaving(true);
    try {
      let updated = { ...(profile || demoProfile), ...cleanProfile };

      if (supabase && sessionUser) {
        const { error } = await supabase.auth.updateUser({
          data: {
            name: cleanProfile.name,
            full_name: cleanProfile.name,
            avatar_url: cleanProfile.profilePhoto,
            home_city: cleanProfile.homeCity,
            bio: cleanProfile.bio
          }
        });
        if (error) throw error;

        updated = await updateUserProfileBySupabaseId(sessionUser.id, cleanProfile);
      }

      setProfile(updated);
      setForm(updated);
      setEditing(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  const displayProfile = profile || demoProfile;
  const signedOut = !profileLoading && !sessionUser && Boolean(supabase);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {signedOut && (
          <div className="mb-5 flex flex-col gap-3 rounded-3xl border border-honey/20 bg-honey/10 p-5 text-honey sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold">Log in to edit and sync your AddaNear profile.</p>
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-2xl bg-honey px-4 py-3 font-bold text-charcoal"
            >
              <FiLogIn /> Login
            </Link>
          </div>
        )}

        <div className="glass-strong overflow-hidden rounded-[2rem]">
          <div className="h-40 bg-[url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center">
            <div className="h-full bg-gradient-to-t from-charcoal to-transparent" />
          </div>
          <div className="-mt-12 flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between items-center text-center sm:text-left">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:text-left">
              {displayProfile.profilePhoto ? (
                <div
                  role="img"
                  aria-label={displayProfile.name}
                  className="h-24 w-24 shrink-0 rounded-3xl border-4 border-charcoal bg-cover bg-center"
                  style={{ backgroundImage: `url(${displayProfile.profilePhoto})` }}
                />
              ) : (
                <div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl border-4 border-charcoal bg-gradient-to-br from-ember to-honey text-3xl font-black text-charcoal">
                  {getInitials(displayProfile.name)}
                </div>
              )}
              <div className="pb-2">
                <h1 className="text-3xl font-black text-cream">
                  {profileLoading ? "Loading profile..." : displayProfile.name}
                </h1>
                <p className="mt-1 flex items-center justify-center sm:justify-start gap-2 text-white/60">
                  <FiMapPin /> TasteHunter - {displayProfile.homeCity || "Vadodara"}
                </p>
                {displayProfile.bio && <p className="mt-2 max-w-xl text-sm text-white/55">{displayProfile.bio}</p>}
              </div>
            </div>
            <button
              onClick={() => setEditing((current) => !current)}
              disabled={profileLoading || signedOut}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-bold text-cream transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiEdit3 /> Edit Profile
            </button>
          </div>
        </div>

        {editing && (
          <form onSubmit={saveProfile} className="mt-5 grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-white/60">Display name</span>
              <input
                value={form.name || ""}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black/25 px-4 text-cream outline-none focus:border-ember"
                placeholder="Your name"
              />
            </label>
            <label className="block">
              <span className="text-sm text-white/60">Home city</span>
              <input
                value={form.homeCity || ""}
                onChange={(event) => setForm((current) => ({ ...current, homeCity: event.target.value }))}
                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black/25 px-4 text-cream outline-none focus:border-ember"
                placeholder="Vadodara"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm text-white/60">Profile photo URL</span>
              <input
                value={form.profilePhoto || ""}
                onChange={(event) => setForm((current) => ({ ...current, profilePhoto: event.target.value }))}
                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black/25 px-4 text-cream outline-none focus:border-ember"
                placeholder="https://..."
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-sm text-white/60">Bio</span>
              <textarea
                value={form.bio || ""}
                onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                maxLength={240}
                rows={3}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-cream outline-none focus:border-ember"
                placeholder="Your food explorer note"
              />
            </label>
            <div className="flex flex-col gap-3 sm:flex-row md:col-span-2">
              <button
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 font-bold text-white shadow-glow disabled:cursor-wait disabled:opacity-70"
              >
                <FiCheck /> {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-bold text-cream transition hover:bg-white/10"
              >
                <FiX /> Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <div className="space-y-6">
            {hunt && <TasteHuntCard hunt={hunt} />}
            <div className="glass rounded-3xl p-5">
              <h2 className="mb-4 text-xl font-bold text-cream">Unlocked badges</h2>
              <div className="grid gap-3">
                {(displayProfile.badges?.length ? displayProfile.badges : [`TasteHunter - ${displayProfile.homeCity || "Vadodara"} in progress`]).map(
                  (badge) => (
                    <div key={badge} className="rounded-2xl border border-honey/20 bg-honey/10 p-4 text-honey">
                      {badge}
                    </div>
                  )
                )}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/50">
                  Cafe Scout locked
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-2xl font-black text-cream">
                  <FiBookmark className="text-ember" /> Saved places
                </h2>
                <span className="text-sm text-white/50">{places.length} saved</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {places.map((place) => (
                  <PlaceCard key={place._id} place={place} compact />
                ))}
              </div>
            </section>

            <section className="glass rounded-3xl p-5">
              <h2 className="flex items-center gap-2 text-2xl font-black text-cream">
                <FiStar className="text-honey" /> Recent reviews
              </h2>
              <div className="mt-4 space-y-3">
                {["Loved the coffee bar and quiet corner seating.", "Ratri Bazaar is still the best late-night loop."].map(
                  (review) => (
                    <div key={review} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/70">
                      {review}
                    </div>
                  )
                )}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
