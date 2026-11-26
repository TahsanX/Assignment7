"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { formatMoney } from "@/lib/format";

const RATE = 2;

export function PriceCalculator() {
  const [slots, setSlots] = useState(25);
  return (
    <div className="rounded-2xl border bg-muted/30 p-6">
      <h2 className="text-lg font-semibold">Estimate your cost</h2>
      <p className="mt-1 text-sm text-muted-foreground">Same formula the API uses at checkout.</p>
      <div className="mt-6 space-y-3">
        <Label htmlFor="slots">Candidate slots: {slots}</Label>
        <input
          id="slots"
          type="range"
          min={1}
          max={200}
          value={slots}
          onChange={(e) => setSlots(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Slots × rate</dt>
          <dd>
            {slots} × {formatMoney(RATE)}
          </dd>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <dt>Total at publish</dt>
          <dd className="tabular-nums">{formatMoney(slots * RATE)}</dd>
        </div>
      </dl>
    </div>
  );
}
