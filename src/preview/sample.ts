/**
 * SAMPLE DATA for the design preview only. Nobody and nothing in this file is real.
 * It is loaded by src/preview/Preview.tsx, which is left out of the production build.
 */
import { isLate, isOpen, pipeline, underRepair, type JobRow, type JobStatus } from "@/lib/job";
import type { ShopFormat } from "@/lib/format";
import type { DashboardData } from "@/screens/OwnerDashboard";
import type {
  ExpenseRow,
  InvoiceRow,
  PartRow,
  ProfitRow,
  PurchaseRow,
  VendorRow,
} from "@/screens/records";

const hours = (count: number) => new Date(Date.now() + count * 3_600_000).toISOString();
const days = (count: number) => hours(count * 24);

export const format: ShopFormat = { locale: "en-IN", currency: "INR", timezone: "Asia/Kolkata" };
export const shopName = "Sample Mobile Care";
export const people = { owner: "Asha Sample", reception: "Rina Example" };
const [mina, arif, dev] = ["Mina Test", "Arif Sample", "Dev Example"];

type Seed = [
  customer: string,
  device: string,
  problem: string,
  status: JobStatus,
  technician: string | null,
  received: number,
  promised: number,
  price: number,
];
const seeds: Seed[] = [
  ["Kabir Sample", "Vivo V40", "Broken screen", "ESTIMATED", mina, -26, 2, 4200],
  ["Leela Example", "iPhone 13", "Battery drains", "AWAITING_APPROVAL", arif, -50, 1, 5600],
  ["Omar Test", "Redmi Note 13", "Not charging", "IN_REPAIR", mina, -74, 1, 1450],
  ["Priya Sample", "Samsung S23", "Broken screen", "WAITING_PARTS", arif, -122, -1, 14800],
  ["Tariq Example", "OnePlus Nord 4", "Water damage", "EVALUATING", dev, -5, 3, 0],
  ["Nisha Test", "Realme 12 Pro", "Speaker", "TESTING", mina, -98, 0.3, 950],
  ["Rohan Sample", "iPhone 15", "Back glass", "READY", arif, -146, -1, 8900],
  ["Sara Example", "Oppo Reno 11", "Not charging", "READY", dev, -96, 0.5, 1250],
  ["Imran Test", "Moto G84", "Broken screen", "READY", mina, -120, 0.5, 3100],
  ["Jaya Sample", "Vivo Y200", "Camera", "RECEIVED", null, -1, 4, 0],
  ["Farid Example", "Samsung A55", "Broken screen", "RECEIVED", dev, -2, 3, 0],
  ["Anu Test", "iPhone 12", "Speaker", "RECEIVED", null, -3, 3, 0],
  ["Bilal Sample", "Poco X6", "Battery drains", "APPROVED", dev, -30, 2, 1800],
  ["Diya Example", "Nothing Phone 2", "Not charging", "IN_REPAIR", arif, -100, -1, 2200],
  ["Gopal Test", "Redmi 12", "Software", "ESTIMATED", dev, -28, 1, 600],
  ["Hina Sample", "iPhone 14", "Broken screen", "DELIVERED", mina, -170, -2, 18500],
  ["Vikram Example", "Samsung M34", "Battery drains", "DELIVERED", dev, -190, -3, 1650],
];

const mobile = (index: number) => `90000 000${String(index + 1).padStart(2, "0")}`;
type SampleJob = JobRow & { paid: number; events: { at: string; who: string; text: string }[] };

export const jobs: SampleJob[] = seeds.map(
  ([customer, device, problem, status, technician, received, promised, price], index) => {
    const paid = status === "DELIVERED" ? price : index === 8 ? price : 0;
    const step = pipeline.indexOf(status);
    const atCounter = status === "RECEIVED" || status === "READY";
    const holder = status === "DELIVERED" ? "Customer" : atCounter || !technician ? "Reception" : technician;
    const passed = (status === "DELIVERED" ? pipeline : pipeline.slice(0, step + 1)).filter(
      (item) => item !== "WAITING_PARTS" || status === "WAITING_PARTS",
    );
    const told: Partial<Record<JobStatus, [string, string]>> = {
      RECEIVED: [people.reception, "received the phone"],
      EVALUATING: [technician ?? "", "accepted the phone and started the inspection"],
      ESTIMATED: [technician ?? "", "sent an estimate"],
      AWAITING_APPROVAL: [people.reception, "sent the quote to the customer"],
      APPROVED: ["Customer", "approved the quote"],
      WAITING_PARTS: [technician ?? "", "is waiting for a part"],
      IN_REPAIR: [technician ?? "", "started the repair"],
      TESTING: [technician ?? "", "finished the repair and started testing"],
      READY: [technician ?? "", "passed the checklist and returned the phone"],
      DELIVERED: [people.reception, "handed over the phone"],
    };
    return {
      id: String(index + 1),
      number: `J-${1041 + index}`,
      customer: { name: customer, mobile: mobile(index) },
      device,
      problem,
      status,
      technician,
      holder,
      receivedAt: hours(received),
      promisedAt: days(promised),
      due: price - paid,
      paid,
      events: passed
        .map((item, place) => ({
          who: told[item]?.[0] ?? "",
          text: told[item]?.[1] ?? "",
          at: hours(received * (1 - (place / passed.length) * 0.9)),
        }))
        .toReversed(),
    };
  },
);

const todayByMode = { CASH: 1799, UPI: 6699, CARD: 3100 };
const collectedToday = Object.values(todayByMode).reduce((sum, amount) => sum + amount, 0);

const label = (ago: number, options: Intl.DateTimeFormatOptions) =>
  new Date(Date.now() - ago * 86_400_000).toLocaleDateString(format.locale, options);
const month = (ago: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() - ago, 1);
  return date.toLocaleDateString(format.locale, { month: "short" });
};
const past = (amounts: number[], name: (ago: number) => string) =>
  amounts.map((amount, index) => ({ label: name(amounts.length - 1 - index), amount }));

export const parts: PartRow[] = [
  ["Display, Vivo V40", 0, 1, 2, 2900],
  ["Battery, iPhone 13", 1, 1, 2, 3100],
  ["Charging port, USB-C", 3, 4, 5, 180],
  ["Display, Samsung S23", 2, 0, 1, 10200],
  ["Speaker, Realme 12 Pro", 6, 1, 2, 220],
  ["Back glass, iPhone 15", 3, 1, 1, 4300],
  ["Adhesive tape, 2 mm", 14, 3, 4, 60],
].map(([name, store, withTechnicians, limit, cost], index) => ({
  id: String(index),
  name: name as string,
  store: store as number,
  withTechnicians: withTechnicians as number,
  limit: limit as number,
  cost: cost as number,
}));

export const profit: ProfitRow[] = [
  [212000, 81000, 46000],
  [248000, 97000, 47500],
  [231000, 88000, 46500],
  [276000, 109000, 49000],
  [301000, 121000, 52000],
  [287000, 116000, 50500],
].map(([revenue, gross, expenses], index) => ({
  label: month(5 - index),
  revenue: revenue!,
  profit: gross!,
  expenses: expenses!,
}));

const technicians: DashboardData["technicians"] = [
  { name: mina, finished: 38, days: 1.9, returned: 1 },
  { name: arif, finished: 31, days: 2.6, returned: 2 },
  { name: dev, finished: 27, days: 2.2, returned: 0 },
].map((person) => ({
  ...person,
  open: jobs.filter((job) => job.technician === person.name && isOpen(job.status)).length,
}));

export const dashboard = (list: JobRow[]): DashboardData => ({
  receivedToday: list.filter((job) => new Date(job.receivedAt).getTime() > Date.now() - 86_400_000 / 2).length,
  receivedYesterday: 3,
  deliveredToday: 2,
  underRepair: list.filter((job) => underRepair.includes(job.status)).length,
  ready: list.filter((job) => job.status === "READY").length,
  stages: Object.fromEntries(
    pipeline.map((status) => {
      const here = list.filter((job) => job.status === status);
      return [status, { count: here.length, late: here.filter(isLate).length }];
    }),
  ),
  collection: {
    daily: past([8200, 11400, 6900, 14100, 9800, 16200, 4300, 10100, 12700, 7600, 15300, 11900, 18499, collectedToday], (ago) =>
      label(ago, { day: "numeric", month: "short" }),
    ),
    weekly: past([58000, 64500, 71200, 60300, 69800, 75400, 66100, 48700], (ago) =>
      label(ago * 7, { day: "numeric", month: "short" }),
    ),
    monthly: past([205000, 239000, 228000, 268000, 294000, 281000], month),
  },
  todayByMode,
  pending: list.filter((job) => job.status === "READY" && job.due),
  pendingTotal: list.filter((job) => job.status === "READY").reduce((sum, job) => sum + (job.due ?? 0), 0),
  technicians,
  lowStock: parts.filter((part) => part.store <= part.limit).map((part) => ({ part: part.name, left: part.store, limit: part.limit })),
  results: profit,
  activity: list
    .flatMap((job) => (jobs.find((item) => item.id === job.id)?.events ?? []).map((event) => ({ ...event, text: `${event.text} (${job.number})` })))
    .toSorted((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6),
});

export const vendors: VendorRow[] = [
  { id: "1", name: "Sample Parts Co.", supplies: "Displays, batteries", bought: 412000, owed: 18500 },
  { id: "2", name: "Example Spares", supplies: "Charging ports, speakers", bought: 96000, owed: 0 },
  { id: "3", name: "Test Tools Store", supplies: "Tape, tools, cleaning", bought: 21500, owed: 1200 },
];
export const purchases: PurchaseRow[] = [
  { id: "1", at: days(-1), vendor: "Sample Parts Co.", items: "4 displays, 6 batteries", amount: 18500, paid: false },
  { id: "2", at: days(-6), vendor: "Example Spares", items: "20 charging ports", amount: 3600, paid: true },
  { id: "3", at: days(-9), vendor: "Test Tools Store", items: "Tape and cleaner", amount: 1200, paid: false },
  { id: "4", at: days(-14), vendor: "Sample Parts Co.", items: "2 displays", amount: 20400, paid: true },
];
export const invoices: InvoiceRow[] = jobs
  .filter((job) => job.status === "DELIVERED" || job.status === "READY")
  .map((job, index) => {
    const amount = (job.due ?? 0) + job.paid;
    return {
      id: job.id,
      number: `INV-${301 + index}`,
      at: days(-index),
      customer: job.customer.name,
      amount,
      tax: Math.round(amount - amount / 1.18),
      due: job.due ?? 0,
    };
  });
export const expenses: ExpenseRow[] = [
  { id: "1", at: days(-2), label: "Electricity", category: "Bills", amount: 4200 },
  { id: "2", at: days(-5), label: "Shop rent", category: "Rent", amount: 22000 },
  { id: "3", at: days(-7), label: "Tea and water", category: "Staff", amount: 850 },
  { id: "4", at: days(-11), label: "Internet", category: "Bills", amount: 999 },
];
