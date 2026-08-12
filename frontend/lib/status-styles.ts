// Central place for every status → { label, dot/pill classes } mapping so
// badge colors stay consistent no matter which screen renders them.

import type {
  AttendanceStatus,
  ExpenseCategory,
  InvoiceStatus,
  JobStatus,
  PaymentMethod,
} from "./types";

export const jobStatusStyles: Record<JobStatus, { label: string; className: string }> = {
  WAITING: { label: "Waiting", className: "bg-muted text-muted-foreground" },
  ASSIGNED: { label: "Assigned", className: "bg-info/12 text-info" },
  WASHING: { label: "Washing", className: "bg-primary/12 text-primary" },
  DRYING: { label: "Drying", className: "bg-warning/15 text-warning-foreground" },
  QUALITY_CHECK: { label: "Quality Check", className: "bg-[oklch(0.63_0.19_310_/_0.14)] text-[oklch(0.5_0.19_310)] dark:text-[oklch(0.78_0.16_310)]" },
  READY: { label: "Ready", className: "bg-success/14 text-success" },
  DELIVERED: { label: "Delivered", className: "bg-muted text-muted-foreground" },
  CANCELLED: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
};

export const invoiceStatusStyles: Record<InvoiceStatus, { label: string; className: string }> = {
  UNPAID: { label: "Unpaid", className: "bg-muted text-muted-foreground" },
  PARTIAL: { label: "Partial", className: "bg-warning/15 text-warning-foreground" },
  PAID: { label: "Paid", className: "bg-success/14 text-success" },
  OVERDUE: { label: "Overdue", className: "bg-destructive/10 text-destructive" },
};

export const paymentMethodStyles: Record<PaymentMethod, { label: string; className: string }> = {
  CASH: { label: "Cash", className: "bg-success/12 text-success" },
  UPI: { label: "UPI", className: "bg-primary/12 text-primary" },
  CARD: { label: "Card", className: "bg-info/12 text-info" },
  BANK_TRANSFER: { label: "Bank Transfer", className: "bg-[oklch(0.63_0.19_310_/_0.14)] text-[oklch(0.5_0.19_310)] dark:text-[oklch(0.78_0.16_310)]" },
  CREDIT: { label: "Credit", className: "bg-warning/15 text-warning-foreground" },
};

export const attendanceStyles: Record<AttendanceStatus, { label: string; className: string }> = {
  PRESENT: { label: "Present", className: "bg-success/14 text-success" },
  ABSENT: { label: "Absent", className: "bg-destructive/10 text-destructive" },
  HALF_DAY: { label: "Half Day", className: "bg-warning/15 text-warning-foreground" },
  LEAVE: { label: "Leave", className: "bg-info/12 text-info" },
};

export const expenseCategoryStyles: Record<ExpenseCategory, { label: string; className: string }> = {
  RENT: { label: "Rent", className: "bg-[oklch(0.63_0.19_310_/_0.14)] text-[oklch(0.5_0.19_310)] dark:text-[oklch(0.78_0.16_310)]" },
  ELECTRICITY: { label: "Electricity", className: "bg-warning/15 text-warning-foreground" },
  WATER: { label: "Water", className: "bg-info/12 text-info" },
  SOAP: { label: "Soap", className: "bg-primary/12 text-primary" },
  CHEMICALS: { label: "Chemicals", className: "bg-primary/12 text-primary" },
  FUEL: { label: "Fuel", className: "bg-destructive/10 text-destructive" },
  REPAIRS: { label: "Repairs", className: "bg-muted text-muted-foreground" },
  MEALS: { label: "Meals", className: "bg-success/12 text-success" },
  MISC: { label: "Misc", className: "bg-muted text-muted-foreground" },
};
