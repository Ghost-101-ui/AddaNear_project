"use client";

import { motion } from "framer-motion";
import { FiCheck, FiLock } from "react-icons/fi";

export default function TasteHuntCard({ hunt }) {
  const visited = new Set(hunt.visitedPlaces || []);

  return (
    <section className="glass-strong rounded-3xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-honey">Taste Hunt</p>
          <h2 className="mt-2 text-2xl font-black text-cream">{hunt.city} Taste Hunt</h2>
        </div>
        <span className="rounded-2xl bg-honey/15 px-3 py-2 text-sm font-bold text-honey">
          {hunt.progressPercentage}% Explored
        </span>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${hunt.progressPercentage}%` }}
          className="h-full rounded-full bg-gradient-to-r from-ember to-honey"
        />
      </div>

      <div className="mt-5 space-y-3">
        {(hunt.checkpoints || []).map((name) => {
          const done = visited.has(name);
          return (
            <div key={name} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className={done ? "text-cream" : "text-white/55"}>{name}</span>
              <span
                className={`grid h-8 w-8 place-items-center rounded-full ${
                  done ? "bg-emerald-400 text-charcoal" : "bg-white/10 text-white/45"
                }`}
              >
                {done ? <FiCheck /> : <FiLock />}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl border border-honey/20 bg-honey/10 p-4 text-sm text-honey">
        {hunt.badgeUnlocked ? "Unlocked: TasteHunter - Vadodara" : "Complete every checkpoint to unlock TasteHunter - Vadodara"}
      </div>
    </section>
  );
}
