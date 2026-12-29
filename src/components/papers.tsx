import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ShopMark } from "@/components/AppShell";
import { useFormat } from "@/lib/format";
import { paymentModes } from "@/lib/job";
import { deviceName, useRepairSettings, type Job, type Payment } from "@/lib/live";
import { useMe } from "@/lib/session";

/* Everything the shop prints. */

/** Prints one paper alone. Put `paper` anywhere on the page. */
export function usePrint(): { paper: ReactNode; print: (content: ReactNode) => void } {
  const [content, setContent] = useState<ReactNode>(null);
  useEffect(() => {
    if (!content) return;
    const done = () => setContent(null);
    window.addEventListener("afterprint", done);
    window.print();
    return () => window.removeEventListener("afterprint", done);
  }, [content]);
  return {
    paper: content && createPortal(<div className="print-area hidden p-2 text-black print:block">{content}</div>, document.body),
    print: setContent,
  };
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex justify-between gap-6 py-2">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="text-right font-medium">{children}</dd>
  </div>
);

function Letterhead({ title, number }: { title: string; number: string }) {
  const { shop_name } = useMe();
  const repair = useRepairSettings().data;
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
      <div className="flex items-center gap-3">
        <ShopMark name={shop_name} />
        <div>
          <p className="font-semibold">{shop_name}</p>
          <p className="text-xs text-muted-foreground">
            {[repair?.contact_address, repair?.contact_phone, repair?.opening_hours].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted-foreground">{title}</p>
        <p className="text-xl font-bold tabular-nums">{number}</p>
      </div>
    </header>
  );
}

/** Goes home with the customer. */
export function JobCard({ job }: { job: Job }) {
  const { longDate, dateTime } = useFormat();
  return (
    <div className="mx-auto max-w-lg text-sm">
      <Letterhead title="Job card" number={job.number} />
      <dl className="divide-y py-2">
        <Row label="Received">{dateTime(job.created_at)}</Row>
        <Row label="Customer">{[job.customer?.name, job.customer?.mobile].filter(Boolean).join(", ")}</Row>
        <Row label="Phone">{deviceName(job.device)}</Row>
        {job.device.imei && <Row label="IMEI">{job.device.imei}</Row>}
        <Row label="Problem">{job.problem}</Row>
        <Row label="Condition">{job.condition}</Row>
        <Row label="Left with it">{job.accessories.join(", ") || "Nothing"}</Row>
        <Row label="Promised">{longDate(job.promised_at)}</Row>
      </dl>
      {job.tracking_url && (
        <div className="flex items-center gap-4 border-t pt-4">
          <QRCodeSVG value={job.tracking_url} size={112} marginSize={2} className="shrink-0" title="QR code of the tracking page" />
          <p className="text-muted-foreground">
            Scan this to follow the repair and to answer the price. Keep it private: whoever has this code can answer for you.
          </p>
        </div>
      )}
    </div>
  );
}

/** Stays on the phone. The code finds the job again and says nothing about the customer. */
export function Sticker({ job }: { job: Job }) {
  return (
    <div className="flex w-fit items-center gap-2">
      {job.qr_code && <QRCodeSVG value={job.qr_code} size={76} marginSize={1} title={`Sticker of ${job.number}`} />}
      <div className="text-xs leading-tight">
        <p className="text-lg font-bold tabular-nums">{job.number}</p>
        <p>{deviceName(job.device)}</p>
        <p>{job.problem}</p>
      </div>
    </div>
  );
}

export function Receipt({ payment, purpose }: { payment: Payment; purpose?: string }) {
  const { paise, dateTime } = useFormat();
  return (
    <div className="mx-auto max-w-lg text-sm">
      <Letterhead title={payment.kind === "REFUND" ? "Refund" : "Receipt"} number={payment.receipt_number} />
      <dl className="divide-y py-2">
        <Row label="Date">{dateTime(payment.at)}</Row>
        <Row label="Customer">{payment.customer.name}</Row>
        <Row label="For">{purpose ?? paymentPurpose(payment)}</Row>
        <Row label="Paid by">{[paymentModes[payment.mode], payment.reference].filter(Boolean).join(", ")}</Row>
        <Row label="Taken by">{payment.employee.name}</Row>
        <Row label="Amount">
          <span className="text-lg font-bold">{paise(payment.amount_paise)}</span>
        </Row>
      </dl>
      {payment.voided_at && <p className="border-t pt-3 font-semibold">Cancelled: {payment.void_reason}</p>}
    </div>
  );
}

export const paymentPurpose = ({ kind }: Pick<Payment, "kind">) =>
  ({ REGISTRATION: "Registration fee", REPAIR: "Repair", REFUND: "Money given back" })[kind];
