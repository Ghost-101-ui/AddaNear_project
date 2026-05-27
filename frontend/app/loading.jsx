import Navbar from "@/components/Navbar";
import { MapSkeleton, PlaceCardSkeleton, TasteHuntSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="grid gap-7 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
          <div className="space-y-6 lg:col-span-2">
            <div className="h-9 w-52 animate-pulse rounded-full bg-white/10" />
            <div className="h-16 w-full max-w-3xl animate-pulse rounded-3xl bg-white/10 sm:h-24" />
            <div className="glass h-20 rounded-3xl" />
            <div className="flex gap-2 overflow-hidden">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-white/10" />
              ))}
            </div>
          </div>

          <aside className="order-1 space-y-5 lg:order-2">
            <MapSkeleton />
            <TasteHuntSkeleton />
          </aside>

          <div className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1">
            {Array.from({ length: 4 }).map((_, index) => (
              <PlaceCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

