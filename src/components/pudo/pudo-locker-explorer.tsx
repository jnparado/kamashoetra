"use client";

import { useMemo, useState } from "react";

export type LockerRow = {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
};

export function PudoLockerExplorer({ lockers }: { lockers: LockerRow[] }) {
  const [selectedId, setSelectedId] = useState(lockers[0]?.id ?? "");

  const selected = useMemo(
    () => lockers.find((l) => l.id === selectedId) ?? lockers[0] ?? null,
    [lockers, selectedId],
  );

  if (lockers.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        No lockers returned. Configure <code className="font-mono text-xs">PUDO_API_BASE_URL</code> or check the
        API.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200" htmlFor="locker-select">
        Preview locker
      </label>
      <select
        id="locker-select"
        value={selected?.id ?? ""}
        onChange={(e) => setSelectedId(e.target.value)}
        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      >
        {lockers.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name} — {l.city}
          </option>
        ))}
      </select>
      {selected && (
        <>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {selected.address}, {selected.city}
          </p>
          <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
            <iframe
              title="Pudo locker map"
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${selected.lat},${selected.lng}&z=14&output=embed`}
            />
          </div>
        </>
      )}
    </div>
  );
}
