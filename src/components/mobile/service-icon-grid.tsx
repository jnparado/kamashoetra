"use client";

import { NeonJacket, NeonSneaker } from "@/components/ui/neon-sneaker";
import type { ServiceKind } from "@/lib/domain";

const ITEMS: {
  key: ServiceKind;
  label: string;
  ring: "pink" | "cyan" | "amber" | "mixed";
  visual: "sneaker" | "jacket";
  glow: "pink" | "cyan" | "mixed";
}[] = [
  { key: "SNEAKER_CLEANING", label: "Sneaker Cleaning", ring: "pink", visual: "sneaker", glow: "pink" },
  { key: "SIGNATURE_GEAR_CLEANING", label: "Signature Clean", ring: "amber", visual: "sneaker", glow: "mixed" },
  { key: "GEAR_LAUNDRY", label: "Gear Laundry", ring: "cyan", visual: "jacket", glow: "cyan" },
];

const RING_CLASS = {
  pink: "border-fuchsia-500 shadow-[0_0_14px_rgba(255,0,255,0.5)]",
  cyan: "border-cyan-400 shadow-[0_0_14px_rgba(0,255,255,0.5)]",
  amber: "border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.45)]",
  mixed: "border-transparent bg-gradient-to-br from-fuchsia-500 to-cyan-400 p-[2px] shadow-[0_0_14px_rgba(255,0,255,0.3)]",
};

export function ServiceIconGrid({
  selected,
  onSelect,
}: {
  selected: ServiceKind;
  onSelect: (key: ServiceKind) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {ITEMS.map((item) => {
        const isSelected = selected === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect(item.key)}
            className="flex flex-col items-center gap-3 text-center"
          >
            <div
              className={`relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-[3px] bg-black/60 transition-transform ${
                RING_CLASS[item.ring]
              } ${isSelected ? "scale-105 ring-2 ring-white/30" : "opacity-80 hover:opacity-100"}`}
            >
              {item.ring === "mixed" ? (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-black/80">
                  {item.visual === "jacket" ? (
                    <NeonJacket className="h-10 w-10" />
                  ) : (
                    <NeonSneaker className="h-10 w-14" glow={item.glow} />
                  )}
                </div>
              ) : item.visual === "jacket" ? (
                <NeonJacket className="h-10 w-10" />
              ) : (
                <NeonSneaker className="h-10 w-14" glow={item.glow} />
              )}
            </div>
            <span
              className={`font-display text-[9px] font-bold uppercase leading-tight tracking-wide ${
                isSelected ? "neon-text-cyan" : "text-white/50"
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
