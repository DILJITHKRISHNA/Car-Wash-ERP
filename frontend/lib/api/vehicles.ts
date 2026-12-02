// Vehicles API (backend/src/modules/vehicles).

import { apiFetch } from "@/lib/api-client";
import type { Invoice, Job, Vehicle } from "@/lib/types";
import { toQueryString } from "./query-string";
import type { Paginated } from "./customers";

export type VehicleType = Vehicle["vehicleType"];

export const VEHICLE_TYPE_OPTIONS: { value: VehicleType; label: string }[] = [
  { value: "HATCHBACK", label: "Hatchback" },
  { value: "SEDAN", label: "Sedan" },
  { value: "SUV", label: "SUV" },
  { value: "VAN", label: "Van" },
  { value: "TRUCK", label: "Truck" },
  { value: "BIKE", label: "Bike" },
];

export interface VehicleOwner {
  id: string;
  name: string;
  phone: string;
}

/** A vehicle plus a summary of who owns it — what the list and detail calls return. */
export type VehicleWithOwner = Vehicle & { owner: VehicleOwner };

// The API calls the owner `customer`; the UI calls it `owner`.
type ApiVehicle = Vehicle & { customer: VehicleOwner };

export interface VehicleDetail {
  vehicle: VehicleWithOwner;
  jobs: Job[]; // always empty until the Jobs phase
  invoices: Invoice[]; // always empty until the Billing phase
}

export interface VehicleListParams {
  search?: string;
  type?: VehicleType;
  page?: number;
  limit?: number;
}

export interface NewVehicleInput {
  regNumber: string;
  vehicleType: VehicleType;
  brand: string;
  model: string;
  color: string;
  notes?: string;
}

export type VehiclePatch = Partial<NewVehicleInput>;

function toVehicle({ customer, ...vehicle }: ApiVehicle): VehicleWithOwner {
  return { ...vehicle, owner: customer };
}

export async function listVehicles(
  params: VehicleListParams,
): Promise<Paginated<VehicleWithOwner>> {
  const data = await apiFetch<Paginated<ApiVehicle>>(
    `/vehicles${toQueryString({
      search: params.search?.trim(),
      type: params.type,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return { ...data, items: data.items.map(toVehicle) };
}

export async function getVehicleDetail(id: string): Promise<VehicleDetail> {
  const { jobs, invoices, ...vehicle } = await apiFetch<
    ApiVehicle & { jobs: Job[]; invoices: Invoice[] }
  >(`/vehicles/${id}`);
  return { vehicle: toVehicle(vehicle), jobs, invoices };
}

export async function createVehicle(
  customerId: string,
  input: NewVehicleInput,
): Promise<VehicleWithOwner> {
  return toVehicle(
    await apiFetch<ApiVehicle>(`/customers/${customerId}/vehicles`, {
      method: "POST",
      body: input,
    }),
  );
}

export async function updateVehicle(
  id: string,
  patch: VehiclePatch,
): Promise<VehicleDetail> {
  const { jobs, invoices, ...vehicle } = await apiFetch<
    ApiVehicle & { jobs: Job[]; invoices: Invoice[] }
  >(`/vehicles/${id}`, { method: "PATCH", body: patch });
  return { vehicle: toVehicle(vehicle), jobs, invoices };
}
