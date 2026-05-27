"use client";

import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { FiImage, FiMapPin, FiPlusCircle, FiSend } from "react-icons/fi";
import MapPreview from "@/components/MapPreview";
import Navbar from "@/components/Navbar";
import { api } from "@/lib/api";

const initialForm = {
  name: "",
  category: "Cafe",
  address: "",
  city: "Vadodara",
  latitude: 22.3072,
  longitude: 73.1812,
  description: "",
  timings: "10:00 AM - 11:00 PM",
  tags: "cafe, veg, budget friendly"
};

export default function AddPlacePage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleGetCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    const toastId = toast.loading("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateField("latitude", Number(position.coords.latitude.toFixed(6)));
        updateField("longitude", Number(position.coords.longitude.toFixed(6)));
        toast.success("Location pinned!", { id: toastId });
      },
      (error) => {
        toast.error("Failed to detect location. Please check browser permissions.", { id: toastId });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedImage(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    let imageUrl = "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80";

    try {
      if (selectedImage) {
        const uploadToast = toast.loading("Uploading image to Cloudinary...");
        try {
          const formData = new FormData();
          formData.append("images", selectedImage);

          const { data } = await api.post("/uploads", formData, {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          });
          if (data?.urls?.[0]) {
            imageUrl = data.urls[0];
            toast.success("Image uploaded successfully!", { id: uploadToast });
          } else {
            throw new Error("No image URL returned");
          }
        } catch (uploadError) {
          console.error(uploadError);
          toast.error("Cloudinary upload failed (using fallback demo image)", { id: uploadToast });
        }
      }

      await api.post("/places", {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        tags: form.tags.split(",").map((tag) => tag.trim().toLowerCase()),
        images: [imageUrl]
      });
      toast.success("Place submitted as Pending to Verified");
      setForm(initialForm);
      setSelectedImage(null);
      setPreviewUrl("");
    } catch {
      toast.success("Demo submission captured. Connect MongoDB to persist it.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <Navbar />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_.9fr]">
        <form onSubmit={handleSubmit} className="glass-strong rounded-[2rem] p-5 sm:p-7">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-honey">Community powered</p>
            <h1 className="mt-2 text-4xl font-black text-cream">Add a hidden spot</h1>
            <p className="mt-3 text-white/60">New places enter the queue as Pending and become Verified after review.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Place name" value={form.name} onChange={(value) => updateField("name", value)} required />
            <label className="block">
              <span className="text-sm text-white/60">Category</span>
              <select
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black/30 px-4 text-cream outline-none focus:border-ember"
              >
                {["Cafe", "Restaurant", "Street Food", "Dessert", "Fast food"].map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <Field label="Address" value={form.address} onChange={(value) => updateField("address", value)} required />
            <Field label="City" value={form.city} onChange={(value) => updateField("city", value)} required />
            
            <div className="sm:col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Or use your current coordinates:</span>
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                className="flex items-center gap-2 rounded-xl bg-honey/15 hover:bg-honey/25 active:scale-95 px-3 py-1.5 text-sm font-bold text-honey transition-all"
              >
                <FiMapPin className="animate-pulse" /> Pin Current Location
              </button>
            </div>

            <Field label="Latitude" value={form.latitude} onChange={(value) => updateField("latitude", value)} required />
            <Field label="Longitude" value={form.longitude} onChange={(value) => updateField("longitude", value)} required />
            
            {/* Mobile/Tablet Map Preview */}
            <div className="block lg:hidden sm:col-span-2 glass rounded-2xl p-4">
              <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-cream">
                <FiMapPin className="text-ember" /> Pick map location
              </h2>
              <MapPreview places={[{ _id: "draft", latitude: Number(form.latitude) || 22.3072, longitude: Number(form.longitude) || 73.1812, name: form.name || "Draft" }]} />
            </div>

            <Field label="Timings" value={form.timings} onChange={(value) => updateField("timings", value)} />
            <Field label="Tags" value={form.tags} onChange={(value) => updateField("tags", value)} />
          </div>

          <label className="mt-4 block">
            <span className="text-sm text-white/60">Description</span>
            <textarea
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              required
              rows={5}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-cream outline-none focus:border-ember"
              placeholder="What makes this spot worth discovering?"
            />
          </label>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-2xl border border-dashed border-white/15 bg-white/5 hover:bg-white/10 active:scale-[0.99] p-5 text-center text-white/55 cursor-pointer transition-all relative overflow-hidden group min-h-[120px] flex flex-col items-center justify-center"
          >
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {previewUrl ? (
              <>
                <img
                  src={previewUrl}
                  alt="Selected Place"
                  className="absolute inset-0 w-full h-full object-cover brightness-75 group-hover:brightness-[0.6] transition-all"
                />
                <div className="relative z-10 bg-black/60 px-4 py-2 rounded-xl text-xs font-bold text-cream flex items-center gap-1.5 border border-white/15 backdrop-blur-sm shadow-lg">
                  <FiImage className="text-honey" /> Change Image
                </div>
              </>
            ) : (
              <>
                <FiImage className="mx-auto mb-2 text-2xl text-honey group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-cream group-hover:text-honey transition-colors">Click to upload image</span>
                <span className="text-xs text-white/40 mt-1">Supports browse & camera capture</span>
              </>
            )}
          </div>

          <button
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 font-bold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
          >
            <FiSend /> {submitting ? "Submitting..." : "Submit place"}
          </button>
        </form>

        <aside className="space-y-5">
          <div className="hidden lg:block glass rounded-3xl p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-cream">
              <FiMapPin className="text-ember" /> Pick map location
            </h2>
            <MapPreview places={[{ _id: "draft", latitude: Number(form.latitude), longitude: Number(form.longitude), name: form.name }]} />
          </div>

          <div className="glass rounded-3xl p-5">
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-cream">
              <FiPlusCircle className="text-honey" /> Verification flow
            </h2>
            <div className="space-y-3 text-sm text-white/65">
              <p>1. Community submits a place with location, category, images, and description.</p>
              <p>2. Backend stores it as Pending with `verified: false`.</p>
              <p>3. Admin/manual moderation can mark it Verified for public trust.</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

function Field({ label, value, onChange, required = false }) {
  return (
    <label className="block">
      <span className="text-sm text-white/60">{label}</span>
      <input
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-black/30 px-4 text-cream outline-none transition focus:border-ember"
      />
    </label>
  );
}
