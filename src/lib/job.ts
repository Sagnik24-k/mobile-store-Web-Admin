import {
  Ban,
  CircleCheckBig,
  ClipboardList,
  Hourglass,
  Inbox,
  PackageCheck,
  PackageSearch,
  ScanSearch,
  ThumbsUp,
  Wrench,
  FlaskConical,
  type LucideIcon,
} from "lucide-react";
import type { Hue } from "@/lib/hues";

/** Words, color and icon of each status. The allowed moves between them are the backend's business. */
export const jobStatus = {
  RECEIVED: { label: "Received", hue: "sky", icon: Inbox },
  EVALUATING: { label: "Inspection", hue: "violet", icon: ScanSearch },
  ESTIMATED: { label: "Quote to send", hue: "amber", icon: ClipboardList },
  AWAITING_APPROVAL: { label: "Awaiting approval", hue: "orange", icon: Hourglass },
  APPROVED: { label: "Approved", hue: "teal", icon: ThumbsUp },
  WAITING_PARTS: { label: "Waiting for parts", hue: "pink", icon: PackageSearch },
  IN_REPAIR: { label: "Repairing", hue: "blue", icon: Wrench },
  TESTING: { label: "Testing", hue: "indigo", icon: FlaskConical },
  READY: { label: "Ready", hue: "green", icon: PackageCheck },
  DELIVERED: { label: "Delivered", hue: "slate", icon: CircleCheckBig },
  CANCELLED: { label: "Cancelled", hue: "slate", icon: Ban },
} satisfies Record<string, { label: string; hue: Hue; icon: LucideIcon }>;

export type JobStatus = keyof typeof jobStatus;

/** The road of a normal repair, in order. */
export const pipeline: JobStatus[] = [
  "RECEIVED",
  "EVALUATING",
  "ESTIMATED",
  "AWAITING_APPROVAL",
  "APPROVED",
  "WAITING_PARTS",
  "IN_REPAIR",
  "TESTING",
  "READY",
];
export const underRepair: JobStatus[] = pipeline.slice(1, -1);
export const isOpen = (status: JobStatus) => pipeline.includes(status);

export type PaymentMode = "CASH" | "UPI" | "CARD";
export const paymentModes: Record<PaymentMode, string> = { CASH: "Cash", UPI: "UPI", CARD: "Card" };

/** A line on the dashboard. Pages about jobs use the types in lib/live.ts. */
export type JobRow = {
  id: string;
  number: string;
  customer: { name: string; mobile?: string };
  device: string;
  problem: string;
  status: JobStatus;
  technician: string | null;
  holder: string;
  receivedAt: string;
  promisedAt: string;
  due?: number;
};

export const isLate = (job: Pick<JobRow, "status" | "promisedAt">) =>
  isOpen(job.status) && job.status !== "READY" && new Date(job.promisedAt) < new Date();
