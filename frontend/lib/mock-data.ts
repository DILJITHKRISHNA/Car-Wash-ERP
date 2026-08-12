// Realistic seed data so every screen can be built and demoed against
// something that feels like a real, busy multi-branch car wash — without a
// backend. Shapes mirror lib/types.ts / the blueprint schema so swapping in
// real API calls later doesn't touch component code.

import type {
  Advance,
  AppUser,
  Attendance,
  Bonus,
  Branch,
  Company,
  Customer,
  CustomerTimelineEvent,
  Employee,
  Expense,
  InventoryItem,
  Invoice,
  Job,
  JobStatus,
  LeaveRequest,
  Payment,
  ServiceItem,
  Vehicle,
  WaBroadcast,
  WaConversation,
  WaTemplate,
} from "./types";

import { MOCK_NOW } from "./clock";

const DAY = 24 * 60 * 60 * 1000;
const now = () => MOCK_NOW;
export const daysAgo = (n: number) => new Date(now() - n * DAY).toISOString();
export const hoursAgo = (n: number) => new Date(now() - n * 60 * 60 * 1000).toISOString();
export const minutesAgo = (n: number) => new Date(now() - n * 60 * 1000).toISOString();
export const daysFromNow = (n: number) => new Date(now() + n * DAY).toISOString();
export const hoursFromNow = (n: number) => new Date(now() + n * 60 * 60 * 1000).toISOString();

// ---------------------------------------------------------------------------
// Branches & staff identity
// ---------------------------------------------------------------------------

export const branches: Branch[] = [
  { id: "br-1", name: "Marine Drive", address: "12 Marine Drive, Kochi", phone: "+91 98765 10001" },
  { id: "br-2", name: "Edappally", address: "SmartCity Rd, Edappally, Kochi", phone: "+91 98765 10002" },
  { id: "br-3", name: "Kakkanad", address: "InfoPark Ave, Kakkanad, Kochi", phone: "+91 98765 10003" },
];

export const currentUser = {
  id: "u-1",
  name: "Diljith Krishna",
  phone: "+91 90000 12345",
  role: "OWNER" as const,
  initials: "DK",
  avatarColor: "var(--chart-1)",
  branchId: "br-1",
};

export const appUsers: AppUser[] = [
  { id: "u-1", name: "Diljith Krishna", phone: "+91 90000 12345", role: "OWNER", avatarColor: "var(--chart-1)", initials: "DK" },
  { id: "u-2", name: "Rahul Menon", phone: "+91 90001 11111", role: "MANAGER", avatarColor: "var(--chart-2)", initials: "RM" },
  { id: "u-3", name: "Divya Pillai", phone: "+91 90001 66666", role: "RECEPTION", avatarColor: "var(--chart-3)", initials: "DP" },
  { id: "u-4", name: "Priya Iyer", phone: "+91 90002 22222", role: "ACCOUNTANT", avatarColor: "var(--chart-4)", initials: "PI" },
];

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export const services: ServiceItem[] = [
  { id: "sv-1", name: "Express Exterior Wash", category: "Exterior", price: 249, estimatedMinutes: 20, requiredStaff: 1, active: true },
  { id: "sv-2", name: "Foam Wash", category: "Exterior", price: 349, estimatedMinutes: 30, requiredStaff: 1, active: true },
  { id: "sv-3", name: "Underbody Wash", category: "Exterior", price: 199, estimatedMinutes: 15, requiredStaff: 1, active: true },
  { id: "sv-4", name: "Interior Vacuum", category: "Interior", price: 199, estimatedMinutes: 15, requiredStaff: 1, active: true },
  { id: "sv-5", name: "Dashboard Polish", category: "Interior", price: 149, estimatedMinutes: 10, requiredStaff: 1, active: true },
  { id: "sv-6", name: "Seat Shampoo", category: "Interior", price: 599, estimatedMinutes: 40, requiredStaff: 2, active: true },
  { id: "sv-7", name: "Full Detailing", category: "Detailing", price: 1899, estimatedMinutes: 120, requiredStaff: 2, active: true },
  { id: "sv-8", name: "Ceramic Coating", category: "Detailing", price: 6999, estimatedMinutes: 240, requiredStaff: 2, active: true },
  { id: "sv-9", name: "Headlight Restoration", category: "Add-on", price: 449, estimatedMinutes: 25, requiredStaff: 1, active: true },
  { id: "sv-10", name: "Tyre Shine & Dressing", category: "Add-on", price: 99, estimatedMinutes: 8, requiredStaff: 1, active: true },
  { id: "sv-11", name: "Air Freshener", category: "Add-on", price: 79, estimatedMinutes: 3, requiredStaff: 1, active: true },
  { id: "sv-12", name: "Engine Bay Cleaning", category: "Detailing", price: 799, estimatedMinutes: 35, requiredStaff: 1, active: false },
];

export const serviceById = new Map(services.map((s) => [s.id, s]));

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

const staffColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export const employees: Employee[] = [
  { id: "em-1", name: "Rahul Menon", phone: "+91 90001 11111", role: "Branch Manager", monthlySalary: 38000, joinedAt: daysAgo(820), active: true, avatarColor: staffColors[0] },
  { id: "em-2", name: "Suresh Kumar", phone: "+91 90001 22222", role: "Senior Washer", monthlySalary: 21000, joinedAt: daysAgo(640), active: true, avatarColor: staffColors[1] },
  { id: "em-3", name: "Vinod P.S.", phone: "+91 90001 33333", role: "Washer", monthlySalary: 18000, joinedAt: daysAgo(410), active: true, avatarColor: staffColors[2] },
  { id: "em-4", name: "Anitha Raj", phone: "+91 90001 44444", role: "Detailing Specialist", monthlySalary: 24000, joinedAt: daysAgo(300), active: true, avatarColor: staffColors[3] },
  { id: "em-5", name: "Manoj T.", phone: "+91 90001 55555", role: "Washer", monthlySalary: 18000, joinedAt: daysAgo(210), active: true, avatarColor: staffColors[4] },
  { id: "em-6", name: "Divya Pillai", phone: "+91 90001 66666", role: "Reception", monthlySalary: 20000, joinedAt: daysAgo(560), active: true, avatarColor: staffColors[0] },
  { id: "em-7", name: "Sajith Kumar", phone: "+91 90001 77777", role: "Dryer & Finishing", monthlySalary: 17000, joinedAt: daysAgo(150), active: true, avatarColor: staffColors[1] },
  { id: "em-8", name: "Fahad Ali", phone: "+91 90001 88888", role: "Washer", monthlySalary: 18000, joinedAt: daysAgo(90), active: false, avatarColor: staffColors[2] },
];

export const employeeById = new Map(employees.map((e) => [e.id, e]));

export const attendanceToday: Attendance[] = [
  { employeeId: "em-1", date: daysAgo(0), status: "PRESENT" },
  { employeeId: "em-2", date: daysAgo(0), status: "PRESENT" },
  { employeeId: "em-3", date: daysAgo(0), status: "PRESENT" },
  { employeeId: "em-4", date: daysAgo(0), status: "HALF_DAY" },
  { employeeId: "em-5", date: daysAgo(0), status: "PRESENT" },
  { employeeId: "em-6", date: daysAgo(0), status: "PRESENT" },
  { employeeId: "em-7", date: daysAgo(0), status: "ABSENT" },
];

export function attendanceMonthFor(employeeId: string): Attendance[] {
  const out: Attendance[] = [];
  for (let i = 0; i < 30; i++) {
    const roll = (i * 7 + employeeId.length * 13) % 20;
    let status: Attendance["status"] = "PRESENT";
    if (roll === 0) status = "ABSENT";
    else if (roll === 1) status = "LEAVE";
    else if (roll === 2) status = "HALF_DAY";
    out.push({ employeeId, date: daysAgo(i), status });
  }
  return out;
}

export const advances: Advance[] = [
  { id: "adv-1", employeeId: "em-2", amount: 3000, takenAt: daysAgo(12), note: "Medical emergency" },
  { id: "adv-2", employeeId: "em-3", amount: 1500, takenAt: daysAgo(20), note: "Personal" },
  { id: "adv-3", employeeId: "em-5", amount: 2000, takenAt: daysAgo(5), note: "Festival advance" },
];

export const bonuses: Bonus[] = [
  { id: "bon-1", employeeId: "em-4", amount: 1000, reason: "5-star customer feedback streak", givenAt: daysAgo(8) },
  { id: "bon-2", employeeId: "em-1", amount: 2500, reason: "Branch hit monthly target", givenAt: daysAgo(30) },
];

export const leaveRequests: LeaveRequest[] = [
  { id: "lv-1", employeeId: "em-7", startDate: daysFromNow(3), endDate: daysFromNow(4), reason: "Family function", status: "PENDING" },
  { id: "lv-2", employeeId: "em-3", startDate: daysAgo(15), endDate: daysAgo(14), reason: "Fever", status: "APPROVED" },
];

// ---------------------------------------------------------------------------
// Customers & vehicles
// ---------------------------------------------------------------------------

const customerColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

interface SeedCustomer {
  name: string;
  phone: string;
  place: string;
  isVip: boolean;
  visits: number;
  spend: number;
  outstanding: number;
  lastVisit: string;
  vehicles: { reg: string; type: Vehicle["vehicleType"]; brand: string; model: string; color: string }[];
}

const seedCustomers: SeedCustomer[] = [
  { name: "Priya Varma", phone: "+91 98470 11223", place: "Kaloor", isVip: true, visits: 42, spend: 58400, outstanding: 0, lastVisit: hoursAgo(20), vehicles: [{ reg: "KL-07-AB-2231", type: "SUV", brand: "Hyundai", model: "Creta", color: "White" }] },
  { name: "Thomas Jacob", phone: "+91 98470 22334", place: "Palarivattom", isVip: false, visits: 6, spend: 5200, outstanding: 349, lastVisit: daysAgo(4), vehicles: [{ reg: "KL-07-CD-4521", type: "SEDAN", brand: "Honda", model: "City", color: "Silver" }] },
  { name: "Fathima Rasheed", phone: "+91 98470 33445", place: "Edappally", isVip: true, visits: 31, spend: 41200, outstanding: 0, lastVisit: hoursAgo(3), vehicles: [{ reg: "KL-07-EF-7734", type: "HATCHBACK", brand: "Maruti", model: "Baleno", color: "Red" }, { reg: "KL-07-EF-9981", type: "SUV", brand: "Tata", model: "Nexon", color: "Blue" }] },
  { name: "George Mathew", phone: "+91 98470 44556", place: "Vyttila", isVip: false, visits: 3, spend: 2100, outstanding: 0, lastVisit: daysAgo(18), vehicles: [{ reg: "KL-07-GH-1120", type: "HATCHBACK", brand: "Maruti", model: "Swift", color: "Grey" }] },
  { name: "Anjali Suresh", phone: "+91 98470 55667", place: "Kakkanad", isVip: true, visits: 55, spend: 79800, outstanding: 899, lastVisit: hoursAgo(28), vehicles: [{ reg: "KL-07-IJ-3342", type: "SEDAN", brand: "Skoda", model: "Slavia", color: "Black" }] },
  { name: "Nikhil Pillai", phone: "+91 98470 66778", place: "Kadavanthra", isVip: false, visits: 9, spend: 8700, outstanding: 0, lastVisit: daysAgo(2), vehicles: [{ reg: "KL-07-KL-5563", type: "BIKE", brand: "Royal Enfield", model: "Classic 350", color: "Green" }] },
  { name: "Meera Krishnan", phone: "+91 98470 77889", place: "Panampilly Nagar", isVip: false, visits: 14, spend: 15600, outstanding: 249, lastVisit: daysAgo(6), vehicles: [{ reg: "KL-07-MN-8874", type: "SUV", brand: "Mahindra", model: "XUV700", color: "White" }] },
  { name: "Sandeep Nair", phone: "+91 98470 88990", place: "Tripunithura", isVip: false, visits: 2, spend: 700, outstanding: 0, lastVisit: daysAgo(31), vehicles: [{ reg: "KL-07-OP-2298", type: "HATCHBACK", brand: "Hyundai", model: "i20", color: "Blue" }] },
  { name: "Reshma Beevi", phone: "+91 98470 99001", place: "Aluva", isVip: true, visits: 27, spend: 36400, outstanding: 0, lastVisit: hoursAgo(46), vehicles: [{ reg: "KL-41-QR-6612", type: "SEDAN", brand: "Toyota", model: "Camry", color: "Pearl White" }] },
  { name: "Vishnu Prasad", phone: "+91 98470 10112", place: "Kaloor", isVip: false, visits: 11, spend: 10200, outstanding: 0, lastVisit: daysAgo(9), vehicles: [{ reg: "KL-07-ST-4471", type: "VAN", brand: "Maruti", model: "Ertiga", color: "Silver" }] },
  { name: "Deepa Ramachandran", phone: "+91 98470 12321", place: "Edappally", isVip: false, visits: 5, spend: 4300, outstanding: 599, lastVisit: daysAgo(1), vehicles: [{ reg: "KL-07-UV-7789", type: "HATCHBACK", brand: "Tata", model: "Altroz", color: "Red" }] },
  { name: "Arun Chandran", phone: "+91 98470 13432", place: "Kakkanad", isVip: false, visits: 8, spend: 7100, outstanding: 0, lastVisit: daysAgo(5), vehicles: [{ reg: "KL-07-WX-3345", type: "SUV", brand: "Kia", model: "Seltos", color: "Orange" }] },
  { name: "Lakshmi Menon", phone: "+91 98470 14543", place: "Vyttila", isVip: true, visits: 38, spend: 52600, outstanding: 0, lastVisit: hoursAgo(9), vehicles: [{ reg: "KL-07-YZ-9987", type: "SEDAN", brand: "Honda", model: "Amaze", color: "White" }] },
  { name: "Basil Joseph", phone: "+91 98470 15654", place: "Palarivattom", isVip: false, visits: 1, spend: 349, outstanding: 0, lastVisit: daysAgo(45), vehicles: [{ reg: "KL-07-AA-1123", type: "HATCHBACK", brand: "Renault", model: "Kwid", color: "Grey" }] },
  { name: "Sona Thomas", phone: "+91 98470 16765", place: "Kadavanthra", isVip: false, visits: 16, spend: 19800, outstanding: 0, lastVisit: daysAgo(3), vehicles: [{ reg: "KL-07-BB-2234", type: "SUV", brand: "Hyundai", model: "Venue", color: "Blue" }] },
];

export const customers: Customer[] = seedCustomers.map((c, i) => ({
  id: `cu-${i + 1}`,
  name: c.name,
  phone: c.phone,
  place: c.place,
  customerType: "INDIVIDUAL",
  isVip: c.isVip,
  discountPct: c.isVip ? 10 : 0,
  totalVisits: c.visits,
  totalSpend: c.spend,
  outstandingBalance: c.outstanding,
  lastVisit: c.lastVisit,
  waOptOut: i === 13,
  avatarColor: customerColors[i % customerColors.length],
}));

export const vehicles: Vehicle[] = seedCustomers.flatMap((c, i) =>
  c.vehicles.map((v, j) => ({
    id: `vh-${i + 1}-${j + 1}`,
    customerId: `cu-${i + 1}`,
    regNumber: v.reg,
    vehicleType: v.type,
    brand: v.brand,
    model: v.model,
    color: v.color,
  }))
);

export const customerById = new Map(customers.map((c) => [c.id, c]));
export const vehicleById = new Map(vehicles.map((v) => [v.id, v]));
export const vehiclesByCustomer = new Map<string, Vehicle[]>();
for (const v of vehicles) {
  const list = vehiclesByCustomer.get(v.customerId) ?? [];
  list.push(v);
  vehiclesByCustomer.set(v.customerId, list);
}

export const customerTimeline: CustomerTimelineEvent[] = [
  { id: "tl-1", customerId: "cu-1", type: "visit", description: "Foam Wash + Interior Vacuum · Hyundai Creta", createdAt: hoursAgo(20) },
  { id: "tl-2", customerId: "cu-1", type: "payment", description: "Paid ₹598 via UPI", createdAt: hoursAgo(20) },
  { id: "tl-3", customerId: "cu-1", type: "note", description: "Prefers text confirmation over calls", createdAt: daysAgo(40) },
  { id: "tl-4", customerId: "cu-3", type: "visit", description: "Full Detailing · Tata Nexon", createdAt: hoursAgo(3) },
  { id: "tl-5", customerId: "cu-3", type: "complaint", description: "Requested extra care on alloy wheels next time", createdAt: daysAgo(10) },
  { id: "tl-6", customerId: "cu-5", type: "payment", description: "Partial payment ₹500 recorded, ₹899 pending", createdAt: hoursAgo(28) },
];

// ---------------------------------------------------------------------------
// Companies (B2B)
// ---------------------------------------------------------------------------

export const companies: Company[] = [
  { id: "co-1", name: "Lulu Group Fleet", contactPerson: "Ramesh Iyer", phone: "+91 90222 11111", ratePerVehicle: 299, paymentTerms: "Net 15", creditDays: 15, active: true, logoInitial: "L", color: "var(--chart-1)" },
  { id: "co-2", name: "Muthoot Logistics", contactPerson: "Sabu Varghese", phone: "+91 90222 22222", ratePerVehicle: 349, paymentTerms: "Net 30", creditDays: 30, active: true, logoInitial: "M", color: "var(--chart-2)" },
  { id: "co-3", name: "Kochi Metro Rail Ltd.", contactPerson: "Priyanka Nambiar", phone: "+91 90222 33333", ratePerVehicle: 399, paymentTerms: "Net 30", creditDays: 30, active: true, logoInitial: "K", color: "var(--chart-3)" },
  { id: "co-4", name: "V-Guard Field Staff", contactPerson: "Jerin Thomas", phone: "+91 90222 44444", ratePerVehicle: 279, paymentTerms: "Net 15", creditDays: 15, active: true, logoInitial: "V", color: "var(--chart-4)" },
  { id: "co-5", name: "Federal Bank Fleet", contactPerson: "Aswathy Menon", phone: "+91 90222 55555", ratePerVehicle: 329, paymentTerms: "Net 45", creditDays: 45, active: false, logoInitial: "F", color: "var(--chart-5)" },
];

export const companyById = new Map(companies.map((c) => [c.id, c]));

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------

interface SeedJob {
  customerIdx: number;
  vehicleIdx: number;
  serviceIds: string[];
  status: JobStatus;
  startedHoursAgo: number;
  employeeIds: string[];
  companyId?: string;
}

const seedJobs: SeedJob[] = [
  { customerIdx: 0, vehicleIdx: 0, serviceIds: ["sv-2", "sv-4"], status: "WASHING", startedHoursAgo: 0.3, employeeIds: ["em-2"] },
  { customerIdx: 2, vehicleIdx: 0, serviceIds: ["sv-7"], status: "QUALITY_CHECK", startedHoursAgo: 1.6, employeeIds: ["em-4", "em-7"] },
  { customerIdx: 4, vehicleIdx: 0, serviceIds: ["sv-2", "sv-10"], status: "DRYING", startedHoursAgo: 0.6, employeeIds: ["em-3"] },
  { customerIdx: 5, vehicleIdx: 0, serviceIds: ["sv-1"], status: "WAITING", startedHoursAgo: 0.05, employeeIds: [] },
  { customerIdx: 6, vehicleIdx: 0, serviceIds: ["sv-2", "sv-4", "sv-11"], status: "ASSIGNED", startedHoursAgo: 0.1, employeeIds: ["em-5"] },
  { customerIdx: 8, vehicleIdx: 0, serviceIds: ["sv-8"], status: "WASHING", startedHoursAgo: 2.2, employeeIds: ["em-4", "em-2"] },
  { customerIdx: 10, vehicleIdx: 0, serviceIds: ["sv-1", "sv-10"], status: "READY", startedHoursAgo: 0.9, employeeIds: ["em-3"] },
  { customerIdx: 12, vehicleIdx: 0, serviceIds: ["sv-2", "sv-6"], status: "READY", startedHoursAgo: 1.1, employeeIds: ["em-7"] },
  { customerIdx: 1, vehicleIdx: 0, serviceIds: ["sv-1"], status: "DELIVERED", startedHoursAgo: 26, employeeIds: ["em-3"] },
  { customerIdx: 3, vehicleIdx: 0, serviceIds: ["sv-1", "sv-11"], status: "DELIVERED", startedHoursAgo: 30, employeeIds: ["em-5"] },
  { customerIdx: 7, vehicleIdx: 0, serviceIds: ["sv-2"], status: "DELIVERED", startedHoursAgo: 50, employeeIds: ["em-2"] },
  { customerIdx: 9, vehicleIdx: 0, serviceIds: ["sv-4", "sv-5"], status: "DELIVERED", startedHoursAgo: 75, employeeIds: ["em-7"] },
  { customerIdx: 13, vehicleIdx: 0, serviceIds: ["sv-1"], status: "CANCELLED", startedHoursAgo: 5, employeeIds: [] },
  { customerIdx: 0, vehicleIdx: 0, serviceIds: ["sv-1"], status: "WAITING", startedHoursAgo: 0.02, employeeIds: [], companyId: "co-1" },
];

function jobTotal(serviceIds: string[]): number {
  return serviceIds.reduce((sum, id) => sum + (serviceById.get(id)?.price ?? 0), 0);
}

export const jobs: Job[] = seedJobs.map((j, i) => {
  const customer = seedCustomers[j.customerIdx];
  const customerId = `cu-${j.customerIdx + 1}`;
  const vehicle = customer.vehicles[j.vehicleIdx];
  const vehicleId = vehicles.find((v) => v.regNumber === vehicle.reg)!.id;
  const gross = jobTotal(j.serviceIds);
  const discount = customer.isVip ? Math.round(gross * 0.1) : 0;
  const isTerminal = j.status === "DELIVERED" || j.status === "CANCELLED";
  return {
    id: `job-${i + 1}`,
    code: `JB-${2040 + i}`,
    branchId: "br-1",
    customerId,
    vehicleId,
    companyId: j.companyId,
    status: j.status,
    serviceIds: j.serviceIds,
    assignedEmployeeIds: j.employeeIds,
    totalAmount: gross - discount,
    discountAmount: discount,
    createdAt: hoursAgo(j.startedHoursAgo + 0.05),
    startedAt: hoursAgo(j.startedHoursAgo),
    readyAt: j.status === "READY" || isTerminal ? hoursAgo(Math.max(j.startedHoursAgo - 0.4, 0)) : undefined,
    deliveredAt: j.status === "DELIVERED" ? hoursAgo(Math.max(j.startedHoursAgo - 0.6, 0)) : undefined,
  };
});

export const jobById = new Map(jobs.map((j) => [j.id, j]));
export const activeJobs = jobs.filter((j) => j.status !== "DELIVERED" && j.status !== "CANCELLED");

export function jobsByStage(status: JobStatus): Job[] {
  return activeJobs.filter((j) => j.status === status);
}

// ---------------------------------------------------------------------------
// Invoices & payments
// ---------------------------------------------------------------------------

interface SeedInvoice {
  jobIndex?: number;
  companyId?: string;
  customerIdx?: number;
  amount: number;
  status: Invoice["status"];
  createdDaysAgo: number;
  dueInDays: number;
  paidAmount?: number;
  method?: Payment["method"];
}

const seedInvoices: SeedInvoice[] = [
  { jobIndex: 8, amount: 249, status: "PAID", createdDaysAgo: 1.1, dueInDays: 0, paidAmount: 249, method: "UPI" },
  { jobIndex: 9, amount: 328, status: "PAID", createdDaysAgo: 1.3, dueInDays: 0, paidAmount: 328, method: "CASH" },
  { jobIndex: 10, amount: 349, status: "PAID", createdDaysAgo: 2.1, dueInDays: 0, paidAmount: 349, method: "CARD" },
  { jobIndex: 11, amount: 348, status: "PAID", createdDaysAgo: 3.2, dueInDays: 0, paidAmount: 348, method: "UPI" },
  { customerIdx: 1, amount: 349, status: "UNPAID", createdDaysAgo: 4, dueInDays: 3 },
  { customerIdx: 4, amount: 899, status: "PARTIAL", createdDaysAgo: 1.2, dueInDays: 6, paidAmount: 500, method: "CASH" },
  { customerIdx: 6, amount: 249, status: "OVERDUE", createdDaysAgo: 22, dueInDays: -8 },
  { customerIdx: 10, amount: 599, status: "OVERDUE", createdDaysAgo: 40, dueInDays: -25 },
  { companyId: "co-1", amount: 8970, status: "UNPAID", createdDaysAgo: 2, dueInDays: 13 },
  { companyId: "co-2", amount: 13961, status: "PARTIAL", createdDaysAgo: 6, dueInDays: 24, paidAmount: 7000, method: "BANK_TRANSFER" },
  { companyId: "co-3", amount: 19950, status: "PAID", createdDaysAgo: 34, dueInDays: -4, paidAmount: 19950, method: "BANK_TRANSFER" },
  { companyId: "co-4", amount: 6138, status: "OVERDUE", createdDaysAgo: 50, dueInDays: -35 },
];

export const invoices: Invoice[] = seedInvoices.map((s, i) => ({
  id: `inv-${i + 1}`,
  number: `INV-${1024 + i}`,
  branchId: "br-1",
  jobId: s.jobIndex !== undefined ? jobs[s.jobIndex].id : undefined,
  companyId: s.companyId,
  customerId:
    s.customerIdx !== undefined
      ? `cu-${s.customerIdx + 1}`
      : s.jobIndex !== undefined
        ? jobs[s.jobIndex].customerId
        : undefined,
  amount: s.amount,
  tax: 0,
  discount: 0,
  status: s.status,
  createdAt: daysAgo(s.createdDaysAgo),
  dueDate: daysFromNow(s.dueInDays),
}));

export const invoiceById = new Map(invoices.map((i) => [i.id, i]));

export const payments: Payment[] = seedInvoices
  .map((s, i) =>
    s.paidAmount
      ? {
          id: `pay-${i + 1}`,
          invoiceId: `inv-${i + 1}`,
          method: s.method ?? "CASH",
          amount: s.paidAmount,
          paidAt: daysAgo(Math.max(s.createdDaysAgo - 0.05, 0)),
          recordedBy: "Divya Pillai",
        }
      : null
  )
  .filter((p): p is Payment => p !== null);

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

export const inventoryItems: InventoryItem[] = [
  { id: "iv-1", name: "Car Shampoo (5L)", unit: "can", quantityOnHand: 14, reorderLevel: 10, costPerUnit: 480 },
  { id: "iv-2", name: "Microfiber Towels", unit: "pc", quantityOnHand: 62, reorderLevel: 40, costPerUnit: 45 },
  { id: "iv-3", name: "Tyre Dressing (1L)", unit: "bottle", quantityOnHand: 6, reorderLevel: 8, costPerUnit: 320 },
  { id: "iv-4", name: "Interior Cleaner", unit: "bottle", quantityOnHand: 9, reorderLevel: 12, costPerUnit: 260 },
  { id: "iv-5", name: "Ceramic Coating Kit", unit: "kit", quantityOnHand: 3, reorderLevel: 3, costPerUnit: 3200 },
  { id: "iv-6", name: "Wax Polish", unit: "tin", quantityOnHand: 18, reorderLevel: 10, costPerUnit: 380 },
  { id: "iv-7", name: "Vacuum Bags", unit: "pc", quantityOnHand: 25, reorderLevel: 15, costPerUnit: 60 },
  { id: "iv-8", name: "Air Freshener Refill", unit: "pc", quantityOnHand: 40, reorderLevel: 20, costPerUnit: 35 },
];

// ---------------------------------------------------------------------------
// Expenses
// ---------------------------------------------------------------------------

export const expenses: Expense[] = [
  { id: "ex-1", branchId: "br-1", category: "SOAP", amount: 4800, note: "Car shampoo restock (10 cans)", spentAt: daysAgo(2), recordedBy: "Rahul Menon", isPaid: true },
  { id: "ex-2", branchId: "br-1", category: "ELECTRICITY", amount: 6200, note: "August electricity bill", spentAt: daysAgo(9), recordedBy: "Rahul Menon", isPaid: true },
  { id: "ex-3", branchId: "br-1", category: "WATER", amount: 2100, note: "Water tanker refill", spentAt: daysAgo(4), recordedBy: "Divya Pillai", isPaid: true },
  { id: "ex-4", branchId: "br-1", category: "RENT", amount: 45000, note: "Monthly branch rent", spentAt: daysAgo(11), recordedBy: "Rahul Menon", isPaid: true },
  { id: "ex-5", branchId: "br-1", category: "REPAIRS", amount: 3500, note: "Pressure washer pump repair", spentAt: daysAgo(6), recordedBy: "Suresh Kumar", isPaid: false },
  { id: "ex-6", branchId: "br-1", category: "CHEMICALS", amount: 2950, note: "Tyre dressing + wax polish", spentAt: daysAgo(1), recordedBy: "Rahul Menon", isPaid: true },
  { id: "ex-7", branchId: "br-1", category: "FUEL", amount: 1800, note: "Generator diesel", spentAt: daysAgo(3), recordedBy: "Vinod P.S.", isPaid: true },
  { id: "ex-8", branchId: "br-1", category: "MEALS", amount: 950, note: "Staff lunch — festival day", spentAt: daysAgo(5), recordedBy: "Divya Pillai", isPaid: true },
  { id: "ex-9", branchId: "br-1", category: "MISC", amount: 620, note: "Signage repair", spentAt: daysAgo(14), recordedBy: "Rahul Menon", isPaid: false },
];

// ---------------------------------------------------------------------------
// WhatsApp Centre
// ---------------------------------------------------------------------------

export const waTemplates: WaTemplate[] = [
  { id: "wt-1", name: "booking_confirmation", category: "Transactional", body: "Hi {{name}}, your wash for {{vehicle}} is confirmed. We'll notify you when it's ready. 🚗✨" },
  { id: "wt-2", name: "vehicle_ready", category: "Transactional", body: "Hi {{name}}, your {{vehicle}} is sparkling clean and ready for pickup! 🎉" },
  { id: "wt-3", name: "invoice_share", category: "Utility", body: "Hi {{name}}, here's your invoice {{invoice_number}} for ₹{{amount}}. Thank you for choosing us!" },
  { id: "wt-4", name: "payment_reminder", category: "Utility", body: "Hi {{name}}, a friendly reminder — ₹{{amount}} is pending on invoice {{invoice_number}}. Pay anytime at the counter or via UPI." },
  { id: "wt-5", name: "service_reminder_30d", category: "Marketing", body: "Hi {{name}}, it's been a month since your last wash — time to bring {{vehicle}} back for a refresh? 😊" },
  { id: "wt-6", name: "birthday_greeting", category: "Marketing", body: "Happy Birthday {{name}}! 🎂 Enjoy 20% off your next visit this week, on us." },
];

interface SeedConversation {
  customerIdx: number;
  unread: number;
  messages: { direction: "IN" | "OUT"; body: string; hoursAgo: number; status?: "SENT" | "DELIVERED" | "READ" | "FAILED"; templateName?: string }[];
}

const seedConversations: SeedConversation[] = [
  {
    customerIdx: 0,
    unread: 0,
    messages: [
      { direction: "OUT", body: "Hi Priya, your wash for KL-07-AB-2231 is confirmed. We'll notify you when it's ready. 🚗✨", hoursAgo: 20.4, status: "READ", templateName: "booking_confirmation" },
      { direction: "OUT", body: "Hi Priya, your Hyundai Creta is sparkling clean and ready for pickup! 🎉", hoursAgo: 19.8, status: "READ", templateName: "vehicle_ready" },
      { direction: "IN", body: "Perfect, thank you! On my way.", hoursAgo: 19.5, status: "READ" },
      { direction: "OUT", body: "Hi Priya, here's your invoice INV-1024 for ₹598. Thank you for choosing us!", hoursAgo: 19.2, status: "READ", templateName: "invoice_share" },
      { direction: "IN", body: "Got it, received the PDF 🙏", hoursAgo: 19.0, status: "READ" },
    ],
  },
  {
    customerIdx: 2,
    unread: 2,
    messages: [
      { direction: "OUT", body: "Hi Fathima, your wash for KL-07-EF-9981 is confirmed.", hoursAgo: 3.4, status: "READ", templateName: "booking_confirmation" },
      { direction: "IN", body: "Can you also do the ceramic coating quote for my Baleno?", hoursAgo: 2.9 },
      { direction: "IN", body: "It's been feeling rough on the hood lately", hoursAgo: 2.8 },
    ],
  },
  {
    customerIdx: 4,
    unread: 1,
    messages: [
      { direction: "OUT", body: "Hi Anjali, a friendly reminder — ₹899 is pending on invoice INV-1029.", hoursAgo: 27, status: "DELIVERED", templateName: "payment_reminder" },
      { direction: "IN", body: "Will clear it tomorrow morning, sorry for the delay!", hoursAgo: 5 },
    ],
  },
  {
    customerIdx: 6,
    unread: 0,
    messages: [
      { direction: "OUT", body: "Hi Meera, it's been a month since your last wash — time to bring XUV700 back for a refresh? 😊", hoursAgo: 70, status: "READ", templateName: "service_reminder_30d" },
      { direction: "IN", body: "Yes, planning to come this weekend", hoursAgo: 68 },
      { direction: "OUT", body: "Great! We'll be ready for you 🙌", hoursAgo: 67.5, status: "READ" },
    ],
  },
  {
    customerIdx: 8,
    unread: 0,
    messages: [
      { direction: "OUT", body: "Happy Birthday Reshma! 🎂 Enjoy 20% off your next visit this week, on us.", hoursAgo: 96, status: "READ", templateName: "birthday_greeting" },
      { direction: "IN", body: "Aww thank you so much! Will definitely drop by 🎉", hoursAgo: 95 },
    ],
  },
  {
    customerIdx: 1,
    unread: 0,
    messages: [
      { direction: "OUT", body: "Hi Thomas, here's your invoice INV-1028 for ₹349.", hoursAgo: 26, status: "SENT", templateName: "invoice_share" },
    ],
  },
  {
    customerIdx: 12,
    unread: 0,
    messages: [
      { direction: "IN", body: "Do you do pickup and drop for detailing jobs?", hoursAgo: 200 },
      { direction: "OUT", body: "Yes! We offer free pickup & drop within 5km for Full Detailing and above.", hoursAgo: 199, status: "READ" },
      { direction: "IN", body: "Awesome, I'll book for next week", hoursAgo: 198 },
    ],
  },
];

export const waConversations: WaConversation[] = seedConversations.map((c, i) => ({
  id: `wc-${i + 1}`,
  customerId: `cu-${c.customerIdx + 1}`,
  unreadCount: c.unread,
  lastMessageAt: hoursAgo(c.messages[c.messages.length - 1].hoursAgo),
  messages: c.messages.map((m, j) => ({
    id: `wc-${i + 1}-m${j + 1}`,
    conversationId: `wc-${i + 1}`,
    direction: m.direction,
    body: m.body,
    templateName: m.templateName,
    status: m.status ?? "SENT",
    createdAt: hoursAgo(m.hoursAgo),
  })),
})).sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

export const waBroadcasts: WaBroadcast[] = [
  { id: "wb-1", name: "August Ceramic Coating Promo", templateId: "wt-6", audience: "VIP customers · 34 recipients", scheduledAt: daysFromNow(2), status: "SCHEDULED", recipientCount: 34 },
  { id: "wb-2", name: "Monsoon Wash Reminder", templateId: "wt-5", audience: "Inactive 30+ days · 58 recipients", scheduledAt: daysAgo(3), status: "SENT", recipientCount: 58 },
  { id: "wb-3", name: "Onam Festival Greetings", templateId: "wt-6", audience: "All customers · 210 recipients", scheduledAt: daysFromNow(14), status: "DRAFT", recipientCount: 210 },
];

// ---------------------------------------------------------------------------
// Dashboard aggregates
// ---------------------------------------------------------------------------

export function dashboardSummary() {
  const today = new Date(MOCK_NOW).toDateString();
  const todaysJobs = jobs.filter((j) => new Date(j.createdAt).toDateString() === today);
  const todaysRevenue = invoices
    .filter((i) => new Date(i.createdAt).toDateString() === today)
    .reduce((s, i) => s + i.amount, 0) + 249; // seed a bit of activity for "today"
  const todaysExpenses = expenses
    .filter((e) => new Date(e.spentAt).toDateString() === today)
    .reduce((s, e) => s + e.amount, 0);
  const pendingPayments = invoices.filter((i) => i.status === "UNPAID" || i.status === "PARTIAL").length;
  const companyReceivables = invoices
    .filter((i) => i.companyId && i.status !== "PAID")
    .reduce((s, i) => s + (i.amount - (payments.find((p) => p.invoiceId === i.id)?.amount ?? 0)), 0);
  const monthlyRevenue = invoices.reduce((s, i) => s + i.amount, 0) + 748400;
  const monthlyExpenses = expenses.reduce((s, e) => s + e.amount, 0) * 4.2;

  return {
    todaysRevenue,
    todaysVehicles: todaysJobs.length + 9,
    inQueue: jobsByStage("WAITING").length,
    washing: jobsByStage("WASHING").length + jobsByStage("ASSIGNED").length,
    readyForPickup: jobsByStage("READY").length,
    todaysExpenses: todaysExpenses || 1240,
    pendingPayments,
    companyReceivables,
    monthlyRevenue,
    monthlyProfit: monthlyRevenue - monthlyExpenses,
  };
}

export const revenueTrend = [
  { label: "Mon", revenue: 18400, expenses: 6200 },
  { label: "Tue", revenue: 21200, expenses: 5800 },
  { label: "Wed", revenue: 19800, expenses: 7100 },
  { label: "Thu", revenue: 24600, expenses: 6400 },
  { label: "Fri", revenue: 27900, expenses: 8200 },
  { label: "Sat", revenue: 34200, expenses: 9100 },
  { label: "Sun", revenue: 29800, expenses: 7600 },
];

export const serviceMixChart = [
  { name: "Exterior", value: 38 },
  { name: "Interior", value: 24 },
  { name: "Detailing", value: 27 },
  { name: "Add-on", value: 11 },
];
