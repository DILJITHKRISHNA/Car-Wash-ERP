"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  VEHICLE_TYPE_OPTIONS,
  type NewVehicleInput,
  type VehicleType,
} from "@/lib/api/vehicles";

/** Inline form shown inside the customer profile drawer. */
export function AddVehicleForm({
  onSubmit,
  onCancel,
  submitting,
}: {
  /** Resolves true when the vehicle was saved, false if the request failed. */
  onSubmit: (input: NewVehicleInput) => Promise<boolean>;
  onCancel: () => void;
  submitting: boolean;
}) {
  const [regNumber, setRegNumber] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("HATCHBACK");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");

  const valid =
    regNumber.trim().length >= 4 && brand.trim() && model.trim() && color.trim();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || submitting) return;
    const saved = await onSubmit({
      regNumber: regNumber.trim(),
      vehicleType,
      brand: brand.trim(),
      model: model.trim(),
      color: color.trim(),
    });
    if (saved) onCancel(); // closing unmounts the form, which clears it
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-col gap-3 rounded-xl border border-border p-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="veh-reg">Reg. number *</Label>
          <Input
            id="veh-reg"
            autoFocus
            value={regNumber}
            onChange={(e) => setRegNumber(e.target.value)}
            placeholder="KL-07-AB-1234"
            className="uppercase"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Type *</Label>
          <Select value={vehicleType} onValueChange={(v) => v && setVehicleType(v as VehicleType)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VEHICLE_TYPE_OPTIONS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="veh-brand">Brand *</Label>
          <Input id="veh-brand" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Honda" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="veh-model">Model *</Label>
          <Input id="veh-model" value={model} onChange={(e) => setModel(e.target.value)} placeholder="City" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="veh-color">Color *</Label>
          <Input id="veh-color" value={color} onChange={(e) => setColor(e.target.value)} placeholder="White" />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={!valid || submitting}>
          {submitting ? "Adding…" : "Add vehicle"}
        </Button>
      </div>
    </form>
  );
}
