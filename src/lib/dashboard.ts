import type { components } from "@/api-client/index.ts";
import { jobStatus, type JobStatus } from "@/lib/job";
import type { DashboardData } from "@/screens/OwnerDashboard";

type Report = components["schemas"]["Dashboard"];

/** Amounts travel as whole paise, so that nothing is lost to rounding. */
export const rupees = (paise: number | null) => (paise ?? 0) / 100;

const events: Record<string, string> = {
  RECEIVED: "received",
  ASSIGNED: "assigned a technician to",
  HANDOVER: "accepted",
  RESCHEDULED: "changed the date of",
  PAYMENT: "took a payment for",
  REFUND: "gave a refund for",
  APPROVED: "approved the price of",
  DECLINED: "declined the price of",
  PASSCODE_SAVED: "saved the passcode of",
  PASSCODE_VIEWED: "opened the passcode of",
  PASSCODE_REMOVED: "removed the passcode of",
};

/** "received J-7". Without a number: "received the phone". */
export function eventText({ kind, to_status }: { kind: string; to_status?: string | null }, number = "the phone") {
  if (kind === "STATUS" && to_status) return `moved ${number} to ${jobStatus[to_status as JobStatus].label}`;
  return `${events[kind] ?? kind.toLowerCase()} ${number}`;
}

export function toDashboard(report: Report, locale: string): DashboardData {
  // The server sends calendar days of the shop, so this computer's time zone must not shift them.
  const series = (list: Report["daily"], options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
    return list.map((item) => ({ label: format.format(new Date(item.start)), amount: rupees(item.amount_paise) }));
  };
  const day = { day: "numeric", month: "short" } as const;
  const modes = report.collected_today_paise;
  return {
    receivedToday: report.received_today,
    receivedYesterday: report.received_yesterday,
    deliveredToday: report.delivered_today,
    underRepair: report.under_repair,
    ready: report.ready,
    stages: report.stages,
    collection: {
      daily: series(report.daily, day),
      weekly: series(report.weekly, day),
      monthly: series(report.monthly, { month: "short" }),
    },
    todayByMode: { CASH: rupees(modes.CASH ?? 0), UPI: rupees(modes.UPI ?? 0), CARD: rupees(modes.CARD ?? 0) },
    pending: report.unpaid.map((job) => ({
      id: job.id,
      number: job.number,
      customer: { name: job.customer?.name ?? "" },
      device: `${job.device.brand} ${job.device.model}`,
      problem: job.problem,
      status: job.status,
      technician: job.technician?.name ?? null,
      holder: job.holder,
      receivedAt: job.created_at,
      promisedAt: job.promised_at,
      due: rupees(job.due_paise),
    })),
    pendingTotal: rupees(report.unpaid_total_paise),
    technicians: report.technicians.map((person) => ({
      name: person.name,
      open: person.open,
      finished: person.finished_this_month,
      days: person.average_days,
      returned: person.returned_this_month,
    })),
    activity: report.activity.map((entry) => ({ at: entry.at, who: entry.who, text: eventText(entry, entry.job_number) })),
  };
}
