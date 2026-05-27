"use client";

function SkeletonBlock({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-white/10 ${className}`} />;
}

export function PlaceCardSkeleton({ compact = false }) {
  return (
    <article className="glass overflow-hidden rounded-3xl">
      <SkeletonBlock className={compact ? "h-36 rounded-none" : "h-48 rounded-none"} />
      <div className="space-y-3 p-4">
        <SkeletonBlock className="h-5 w-3/4" />
        <SkeletonBlock className="h-4 w-full" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-7 w-20 rounded-full" />
          <SkeletonBlock className="h-7 w-24 rounded-full" />
        </div>
      </div>
    </article>
  );
}

export function MapSkeleton({ height = "360px" }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/30" style={{ height }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px)] bg-[size:42px_42px]" />
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/10 via-transparent to-ember/10" />
      <div className="absolute left-5 top-5 space-y-3">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-8 w-40" />
      </div>
      <div className="absolute bottom-5 left-5 right-5 flex gap-3">
        <SkeletonBlock className="h-10 flex-1" />
        <SkeletonBlock className="h-10 w-20" />
      </div>
    </div>
  );
}

export function TasteHuntSkeleton() {
  return (
    <div className="glass rounded-3xl p-5">
      <SkeletonBlock className="h-4 w-24" />
      <SkeletonBlock className="mt-4 h-7 w-52" />
      <SkeletonBlock className="mt-4 h-3 w-full rounded-full" />
      <div className="mt-5 grid gap-3">
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="relative overflow-hidden rounded-[2rem]">
        <SkeletonBlock className="h-[320px] rounded-none sm:h-[420px]" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <SkeletonBlock className="h-8 w-28" />
          <SkeletonBlock className="mt-4 h-12 w-3/4 max-w-xl" />
          <SkeletonBlock className="mt-4 h-5 w-80 max-w-full" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.85fr]">
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-28" />
          </div>
          <div className="glass rounded-3xl p-5">
            <SkeletonBlock className="h-8 w-52" />
            <SkeletonBlock className="mt-5 h-4 w-full" />
            <SkeletonBlock className="mt-3 h-4 w-11/12" />
            <SkeletonBlock className="mt-3 h-4 w-2/3" />
          </div>
          <div className="glass rounded-3xl p-5">
            <SkeletonBlock className="h-8 w-56" />
            <SkeletonBlock className="mt-5 h-32 w-full" />
          </div>
        </div>
        <div className="space-y-5">
          <MapSkeleton height="320px" />
        </div>
      </div>
    </section>
  );
}
