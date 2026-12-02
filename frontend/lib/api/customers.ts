// Customers API (backend/src/modules/customers). Responses are mapped into the
// UI's `Customer` shape here so components never deal with API quirks.

import { apiFetch } from "@/lib/api-client";
import { getAvatarColor } from "@/lib/user-display";
import type {
  Customer,
  CustomerTimelineEvent,
  Invoice,
  Vehicle,
} from "@/lib/types";
import { toQueryString } from "./query-string";

export type CustomerSort = "recent" | "name" | "spend" | "outstanding";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// What the API sends: a Customer minus the purely-visual avatarColor.
type ApiCustomer = Omit<Customer, "avatarColor">;

interface ApiTimelineEvent {
  id: string;
  customerId: string;
  type: "VISIT" | "PAYMENT" | "NOTE" | "COMPLAINT";
  description: string;
  createdAt: string;
}

type ApiCustomerProfile = ApiCustomer & {
  vehicles: Vehicle[];
  timeline: ApiTimelineEvent[];
  invoices: Invoice[];
};

export interface CustomerProfile {
  customer: Customer;
  vehicles: Vehicle[];
  timeline: CustomerTimelineEvent[];
  invoices: Invoice[];
}

export interface CustomerListParams {
  search?: string;
  vip?: boolean;
  sort?: CustomerSort;
  page?: number;
  limit?: number;
}

export interface NewCustomerInput {
  name: string;
  phone: string;
  place?: string;
  isVip?: boolean;
}

export type CustomerPatch = Partial<
  Pick<Customer, "name" | "phone" | "isVip" | "discountPct" | "customerType">
> & { place?: string; notes?: string };

function toCustomer(c: ApiCustomer): Customer {
  return { ...c, avatarColor: getAvatarColor(c.id) };
}

export async function listCustomers(
  params: CustomerListParams,
): Promise<Paginated<Customer>> {
  const data = await apiFetch<Paginated<ApiCustomer>>(
    `/customers${toQueryString({
      search: params.search?.trim(),
      vip: params.vip ? true : undefined,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
    })}`,
  );
  return { ...data, items: data.items.map(toCustomer) };
}

export async function getCustomerProfile(id: string): Promise<CustomerProfile> {
  const { vehicles, timeline, invoices, ...customer } =
    await apiFetch<ApiCustomerProfile>(`/customers/${id}`);
  return {
    customer: toCustomer(customer),
    vehicles,
    // The DB enum is upper-case; the UI type is lower-case.
    timeline: timeline.map((e) => ({
      ...e,
      type: e.type.toLowerCase() as CustomerTimelineEvent["type"],
    })),
    invoices,
  };
}

export async function createCustomer(
  input: NewCustomerInput,
): Promise<Customer> {
  return toCustomer(
    await apiFetch<ApiCustomer>("/customers", { method: "POST", body: input }),
  );
}

export async function updateCustomer(
  id: string,
  patch: CustomerPatch,
): Promise<Customer> {
  return toCustomer(
    await apiFetch<ApiCustomer>(`/customers/${id}`, {
      method: "PATCH",
      body: patch,
    }),
  );
}
