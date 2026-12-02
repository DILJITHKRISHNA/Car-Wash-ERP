// Shared domain types for the Car Wash ERP UI.
// Mirrors the schema in the build blueprint (section 4) — trimmed to what the
// screens need while the app is running on mock data. Field names match the
// eventual API/DB shape so wiring up real data later is a drop-in swap.

export type Role =
  | "OWNER"
  | "ADMIN"
  | "MANAGER"
  | "RECEPTION"
  | "STAFF"
  | "ACCOUNTANT";

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
}

export interface AppUser {
  id: string;
  name: string;
  phone: string;
  role: Role;
  avatarColor: string;
  initials: string;
}

export type JobStatus =
  | "WAITING"
  | "ASSIGNED"
  | "WASHING"
  | "DRYING"
  | "QUALITY_CHECK"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";

export const JOB_STAGES: { id: JobStatus; label: string }[] = [
  { id: "WAITING", label: "Waiting" },
  { id: "ASSIGNED", label: "Assigned" },
  { id: "WASHING", label: "Washing" },
  { id: "DRYING", label: "Drying" },
  { id: "QUALITY_CHECK", label: "Quality Check" },
  { id: "READY", label: "Ready" },
  { id: "DELIVERED", label: "Delivered" },
];

export interface Customer {
  id: string;
  name: string;
  phone: string;
  place: string | null;
  customerType: "INDIVIDUAL" | "CORPORATE";
  isVip: boolean;
  discountPct: number;
  notes?: string | null;
  totalVisits: number;
  totalSpend: number;
  outstandingBalance: number;
  lastVisit: string | null; // ISO date — null until the first completed wash
  waOptOut: boolean;
  avatarColor: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  regNumber: string;
  vehicleType: "HATCHBACK" | "SEDAN" | "SUV" | "TRUCK" | "BIKE" | "VAN";
  brand: string;
  model: string;
  color: string;
  notes?: string | null;
}

export interface CustomerTimelineEvent {
  id: string;
  customerId: string;
  type: "visit" | "payment" | "note" | "complaint";
  description: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: "Exterior" | "Interior" | "Detailing" | "Add-on";
  price: number;
  estimatedMinutes: number;
  requiredStaff: number;
  active: boolean;
}

export interface Job {
  id: string;
  code: string; // display code e.g. JB-2049
  branchId: string;
  customerId: string;
  vehicleId: string;
  companyId?: string;
  status: JobStatus;
  serviceIds: string[];
  assignedEmployeeIds: string[];
  totalAmount: number;
  discountAmount: number;
  createdAt: string;
  startedAt?: string;
  readyAt?: string;
  deliveredAt?: string;
}

export type InvoiceStatus = "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE";

export interface Invoice {
  id: string;
  number: string;
  branchId: string;
  jobId?: string;
  companyId?: string;
  customerId?: string;
  amount: number;
  tax: number;
  discount: number;
  status: InvoiceStatus;
  createdAt: string;
  dueDate: string;
}

export type PaymentMethod = "CASH" | "UPI" | "CARD" | "BANK_TRANSFER" | "CREDIT";

export interface Payment {
  id: string;
  invoiceId: string;
  method: PaymentMethod;
  amount: number;
  paidAt: string;
  recordedBy: string;
}

export interface Company {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  ratePerVehicle: number;
  paymentTerms: string;
  creditDays: number;
  active: boolean;
  logoInitial: string;
  color: string;
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  role: string;
  monthlySalary: number;
  joinedAt: string;
  active: boolean;
  avatarColor: string;
}

export type AttendanceStatus = "PRESENT" | "ABSENT" | "HALF_DAY" | "LEAVE";

export interface Attendance {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
}

export interface Advance {
  id: string;
  employeeId: string;
  amount: number;
  takenAt: string;
  note: string;
}

export interface Bonus {
  id: string;
  employeeId: string;
  amount: number;
  reason: string;
  givenAt: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  quantityOnHand: number;
  reorderLevel: number;
  costPerUnit: number;
}

export type ExpenseCategory =
  | "RENT"
  | "ELECTRICITY"
  | "WATER"
  | "SOAP"
  | "CHEMICALS"
  | "FUEL"
  | "REPAIRS"
  | "MEALS"
  | "MISC";

export interface Expense {
  id: string;
  branchId: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
  spentAt: string;
  recordedBy: string;
  isPaid: boolean;
}

export interface WaMessage {
  id: string;
  conversationId: string;
  direction: "IN" | "OUT";
  body: string;
  templateName?: string;
  status: "SENT" | "DELIVERED" | "READ" | "FAILED";
  createdAt: string;
}

export interface WaConversation {
  id: string;
  customerId: string;
  lastMessageAt: string;
  unreadCount: number;
  messages: WaMessage[];
}

export interface WaTemplate {
  id: string;
  name: string;
  category: "Utility" | "Marketing" | "Transactional";
  body: string;
}

export interface WaBroadcast {
  id: string;
  name: string;
  templateId: string;
  audience: string;
  scheduledAt: string;
  status: "SCHEDULED" | "SENDING" | "SENT" | "DRAFT";
  recipientCount: number;
}
