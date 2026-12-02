// Services catalog API (backend/src/modules/services). The API uses
// upper-case categories (EXTERIOR, ADD_ON); the UI's ServiceItem type uses
// display labels ("Exterior", "Add-on"), so the mapping happens here.

import { apiFetch } from "@/lib/api-client";
import type { ServiceItem } from "@/lib/types";
import { toQueryString } from "./query-string";

type UiCategory = ServiceItem["category"];
type ApiCategory = "EXTERIOR" | "INTERIOR" | "DETAILING" | "ADD_ON";

const TO_UI: Record<ApiCategory, UiCategory> = {
  EXTERIOR: "Exterior",
  INTERIOR: "Interior",
  DETAILING: "Detailing",
  ADD_ON: "Add-on",
};

const TO_API: Record<UiCategory, ApiCategory> = {
  Exterior: "EXTERIOR",
  Interior: "INTERIOR",
  Detailing: "DETAILING",
  "Add-on": "ADD_ON",
};

/** Display order, same as the API's sort order. */
export const SERVICE_CATEGORIES: UiCategory[] = [
  "Exterior",
  "Interior",
  "Detailing",
  "Add-on",
];

type ApiService = Omit<ServiceItem, "category"> & { category: ApiCategory };

function toServiceItem(service: ApiService): ServiceItem {
  return { ...service, category: TO_UI[service.category] };
}

export interface ServiceListParams {
  search?: string;
  category?: UiCategory;
  /** Omit for everything (Settings); true for what New Wash can offer. */
  active?: boolean;
}

export interface NewServiceInput {
  name: string;
  category: UiCategory;
  price: number;
  estimatedMinutes: number;
  requiredStaff?: number;
}

export type ServicePatch = Partial<NewServiceInput> & { active?: boolean };

function toApiBody(input: NewServiceInput | ServicePatch) {
  return {
    ...input,
    ...(input.category ? { category: TO_API[input.category] } : {}),
  };
}

export async function listServices(
  params: ServiceListParams = {},
): Promise<ServiceItem[]> {
  const data = await apiFetch<ApiService[]>(
    `/services${toQueryString({
      search: params.search?.trim(),
      category: params.category ? TO_API[params.category] : undefined,
      active: params.active,
    })}`,
  );
  return data.map(toServiceItem);
}

export async function createService(
  input: NewServiceInput,
): Promise<ServiceItem> {
  return toServiceItem(
    await apiFetch<ApiService>("/services", {
      method: "POST",
      body: toApiBody(input),
    }),
  );
}

export async function updateService(
  id: string,
  patch: ServicePatch,
): Promise<ServiceItem> {
  return toServiceItem(
    await apiFetch<ApiService>(`/services/${id}`, {
      method: "PATCH",
      body: toApiBody(patch),
    }),
  );
}

/** Soft delete — switches the service off; it can be switched back on. */
export async function deactivateService(id: string): Promise<ServiceItem> {
  return toServiceItem(
    await apiFetch<ApiService>(`/services/${id}`, { method: "DELETE" }),
  );
}
