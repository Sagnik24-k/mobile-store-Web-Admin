import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Eye, EyeOff, HandCoins, Lock, Printer, Tag } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router";
import { call } from "@/api-client/index.ts";
import { JobActions } from "@/components/job-actions";
import { JobState, PromisedDate } from "@/components/job";
import { Button, Confirm, EmptyState, Loaded, Notice, PageTitle, Panel, Person, Status } from "@/components/kit";
import { JobCard, Sticker, usePrint } from "@/components/papers";
import { PaymentList } from "@/components/PaymentList";
import { PhotoGrid } from "@/components/Photos";
import { ShareTracking } from "@/components/ShareTracking";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eventText } from "@/lib/dashboard";
import { useFormat } from "@/lib/format";
import { REFRESH, deviceName, paths, useSave, type Job } from "@/lib/live";
import { api, useCan } from "@/lib/session";

/** Seconds a passcode stays on the screen. */
const PASSCODE_SECONDS = 30;
const holders = { RECEPTION: "Reception", TECHNICIAN: "Technician", CUSTOMER: "Customer" };
const outcomes = { REPAIRED: "Repaired", DECLINED: "Not repaired, the customer declined", UNREPAIRABLE: "Could not be repaired" };

const work = [
  "accept_handover",
  "start_repair",
  "start_testing",
  "finish",
  "submit_estimate",
  "send_estimate",
  "approve_estimate",
  "deliver",
  "back_to_repair",
  "wait_for_parts",
  "return_estimate",
  "decline_estimate",
  "reopen_estimate",
  "mark_unrepairable",
];
const atDelivery = ["take_payment", "deliver_on_credit"];

/** What everyone is waiting for now. */
function whatNow(job: Job, paise: (value: number) => string): [string, string] {
  const technician = job.technician?.name ?? "a technician";
  const waiting = job.pending_handover;
  if (waiting) {
    const to = waiting.receiver?.name ?? (waiting.to_holder === "RECEPTION" ? "Reception" : "Any technician");
    return [`${to} has to accept the phone`, "Whoever accepts it is responsible for it from then on."];
  }
  const due = job.due_paise ?? 0;
  const texts: Record<Job["status"], [string, string]> = {
    RECEIVED: ["The phone is waiting for a technician", "Give it to a technician to start."],
    EVALUATING: ["Inspection", `${technician} looks for the fault and makes an estimate.`],
    ESTIMATED: ["Send the price to the customer", "Read the estimate first. You can give a discount or send it back."],
    AWAITING_APPROVAL: ["Waiting for the customer's answer", "They can answer on the tracking page. If they tell you, record it here."],
    APPROVED: ["Approved", `${technician} can start the repair.`],
    WAITING_PARTS: ["Waiting for parts", `${technician} goes on when the part is here.`],
    IN_REPAIR: ["Repair is running", `${technician} is working on it.`],
    TESTING: ["Testing", "Every point of the checklist is tried before the phone goes back."],
    READY:
      job.holder !== "RECEPTION"
        ? ["Finished, but not at the counter yet", "Reception has to accept the phone first."]
        : due > 0
          ? [`${paise(due)} to collect before handing over`, "The phone can be delivered when nothing is due."]
          : due < 0
            ? [`Give ${paise(-due)} back first`, "The customer paid more than the price."]
            : ["Ready to hand over", "Nothing is due. Give the phone and accessories to the customer."],
    DELIVERED: ["Delivered", job.delivered_to ? `Given to ${job.delivered_to}.` : ""],
    CANCELLED: ["Cancelled", "Nothing more to do."],
  };
  return texts[job.status];
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-0.5 font-medium">{children}</dd>
  </div>
);

const estimateStates: Record<string, string> = {
  SUBMITTED: "Not sent yet",
  SENT: "Sent to the customer",
  APPROVED: "Approved",
  DECLINED: "Declined",
  REPLACED: "Replaced",
};

function Estimate({ job }: { job: Job }) {
  const { paise } = useFormat();
  const [newest, ...older] = job.estimates;
  if (!newest) {
    return (
      <Panel title="Estimate">
        <EmptyState icon={HandCoins} title="No estimate yet">
          The technician makes one after the inspection.
        </EmptyState>
      </Panel>
    );
  }
  return (
    <Panel title="Estimate" description={`Version ${newest.version} · ${estimateStates[newest.status] ?? newest.status}`} flush>
      <p className="px-5 pb-3">
        <span className="text-muted-foreground">Found: </span>
        {newest.diagnosis}
      </p>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Work and parts</TableHead>
            <TableHead className="text-right">Price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {newest.lines.map((line, index) => (
            <TableRow key={index}>
              <TableCell className="whitespace-normal">{line.label}</TableCell>
              <TableCell className="text-right tabular-nums">{paise(line.price_paise)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter className="bg-transparent">
          {newest.discount_paise > 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell>Discount</TableCell>
              <TableCell className="text-right tabular-nums">−{paise(newest.discount_paise)}</TableCell>
            </TableRow>
          )}
          <TableRow className="hover:bg-transparent">
            <TableCell>Total</TableCell>
            <TableCell className="text-right text-base font-semibold tabular-nums">{paise(newest.total_paise)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      {older.length > 0 && (
        <ul className="border-t px-5 py-3 text-xs text-muted-foreground">
          {older.map((item) => (
            <li key={item.id}>
              Version {item.version}: {paise(item.total_paise)}, {(estimateStates[item.status] ?? item.status).toLowerCase()}
              {item.answer_note && `, “${item.answer_note}”`}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Passcode({ job }: { job: Job }) {
  const [shown, setShown] = useState<{ kind: string; value: string } | null>(null);
  const open = useSave();
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), PASSCODE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [shown]);
  const view = async () => setShown(await call(api.POST("/api/v1/jobs/{job_id}/passcode/view", { params: { path: { job_id: job.id } } })));
  if (!job.passcode_saved && !job.actions.includes("save_passcode")) return null;
  return (
    <Panel title="Phone lock" description="Kept secret, and erased at delivery.">
      <p className="mb-4 flex items-center gap-2 font-medium">
        <Lock className="size-4 text-muted-foreground" aria-hidden />
        {shown ? (
          <span>
            {{ PIN: "PIN", PASSWORD: "Password", PATTERN: "Pattern" }[shown.kind]}: <span className="font-mono text-lg">{shown.value}</span>
          </span>
        ) : job.passcode_saved ? (
          "Passcode saved"
        ) : (
          "No passcode saved"
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        {job.actions.includes("view_passcode") &&
          (shown ? (
            <Button variant="outline" size="sm" onClick={() => setShown(null)}>
              <EyeOff /> Hide
            </Button>
          ) : (
            <Confirm
              title="Open the passcode?"
              text="Your name and the time are written to the job's history and the audit log."
              action="Open it"
              onConfirm={() => open.mutate({ run: view, message: `Hidden again after ${PASSCODE_SECONDS} seconds.` })}
            >
              <Button variant="outline" size="sm" busy={open.isPending}>
                <Eye /> Open
              </Button>
            </Confirm>
          ))}
        <JobActions job={job} names={["save_passcode", "remove_passcode"]} />
      </div>
      <Notice error={open.error} />
    </Panel>
  );
}

function History({ job }: { job: Job }) {
  const { dateTime } = useFormat();
  return (
    <Panel title="History">
      <ol>
        {job.events.map((event, index) => (
          <li key={event.id} className="relative flex gap-4 pb-5 last:pb-0">
            {index < job.events.length - 1 && <span className="absolute top-4 bottom-0 left-[5px] w-px bg-border" aria-hidden />}
            <span
              className={`mt-1.5 size-[11px] shrink-0 rounded-full border-2 ${index === 0 ? "border-primary bg-primary" : "border-input bg-card"}`}
              aria-hidden
            />
            <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4">
              <span className="min-w-0">
                <span className="font-medium">{event.actor_name}</span> {eventText(event)}
                {event.note && <span className="block text-muted-foreground">“{event.note}”</span>}
              </span>
              <time className="text-xs text-muted-foreground">{dateTime(event.at)}</time>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Money({ job }: { job: Job }) {
  const { paise } = useFormat();
  const can = useCan();
  const payments = useQuery({
    queryKey: ["payments", { job_id: job.id }],
    queryFn: () => call(api.GET("/api/v1/payments", { params: { query: { job_id: job.id } } })),
    enabled: can("payment.collect"),
  });
  if (job.total_paise === null || job.paid_paise === null || job.due_paise === null) return null;
  const rows: [string, number][] = [
    ["Price", job.total_paise],
    ["Paid", job.paid_paise],
  ];
  return (
    <Panel title="Money">
      <dl className="space-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{paise(value)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <dt>{job.due_paise < 0 ? (job.total_paise ? "To give back" : "Advance") : "Due"}</dt>
          <dd className="tabular-nums">{paise(Math.abs(job.due_paise))}</dd>
        </div>
      </dl>
      {!!payments.data?.items.length && (
        <div className="mt-4 border-t pt-3">
          <PaymentList payments={payments.data.items} purpose={`Repair ${job.number}, ${deviceName(job.device)}`} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <JobActions job={job} names={job.status === "READY" ? ["refund"] : ["take_payment", "refund"]} />
      </div>
    </Panel>
  );
}

function OneJob({ job }: { job: Job }) {
  const { paise, dateTime, fullDate } = useFormat();
  const { paper, print } = usePrint();
  const can = useCan();
  const [title, text] = whatNow(job, paise);
  const buttons = job.status === "READY" ? [...work, ...atDelivery] : work;
  const custody = job.handovers.filter((item) => item.accepted_at);
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2 text-muted-foreground">
        <Link to={paths.jobs}>
          <ArrowLeft /> Jobs
        </Link>
      </Button>
      <PageTitle
        description={`${deviceName(job.device)} · ${job.problem}`}
        action={
          <>
            {can("job.receive") && (
              <>
                <Button variant="outline" onClick={() => print(<JobCard job={job} />)}>
                  <Printer /> Job card
                </Button>
                <Button variant="outline" onClick={() => print(<Sticker job={job} />)}>
                  <Tag /> Sticker
                </Button>
              </>
            )}
            <JobActions job={job} names={["cancel"]} />
          </>
        }
      >
        {job.number} <JobState status={job.status} />
        {job.priority === "URGENT" && <Status tone="danger">Urgent</Status>}
      </PageTitle>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/25 bg-info-soft p-5">
        <div className="min-w-56 flex-1">
          <h2 className="font-semibold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <JobActions job={job} names={buttons} />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Panel title="Phone" action={<JobActions job={job} names={["change_promise"]} />}>
            <dl className="grid grid-cols-2 gap-5 sm:grid-cols-3">
              <Fact label="Model">{deviceName(job.device)}</Fact>
              {job.device.imei && (
                <Fact label="IMEI">
                  <span className="tabular-nums">{job.device.imei}</span>
                </Fact>
              )}
              <Fact label="Promised">
                <PromisedDate at={job.promised_at} late={job.late} />
              </Fact>
              <Fact label="Received">{dateTime(job.created_at)}</Fact>
              <Fact label="Problem">{job.problem}</Fact>
              <Fact label="Condition on arrival">{job.condition}</Fact>
              <Fact label="Left with the phone">
                {job.accessories.length ? (
                  <span className="flex flex-wrap gap-1">
                    {job.accessories.map((item) => (
                      <Badge key={item} variant="secondary" className="rounded-md">
                        {item}
                      </Badge>
                    ))}
                  </span>
                ) : (
                  "Nothing"
                )}
              </Fact>
              {job.outcome && <Fact label="Result">{outcomes[job.outcome]}</Fact>}
              {job.delivery_condition && <Fact label="Condition at delivery">{job.delivery_condition}</Fact>}
              {job.warranty_until && <Fact label="Warranty until">{fullDate(job.warranty_until)}</Fact>}
              {job.warranty_of && (
                <Fact label="Came back">
                  <Link className="text-info-ink underline-offset-4 hover:underline" to={`${paths.jobs}/${job.warranty_of}`}>
                    See the earlier repair
                  </Link>
                </Fact>
              )}
            </dl>
            {job.description && (
              <p className="mt-5 rounded-lg bg-secondary p-4">
                <span className="block text-xs text-muted-foreground">In the customer's words</span>
                {job.description}
              </p>
            )}
          </Panel>
          <Panel title="Photos" action={<JobActions job={job} names={["add_photo"]} />}>
            {job.photos.length ? <PhotoGrid photos={job.photos} /> : <p className="text-muted-foreground">No photos yet.</p>}
          </Panel>
          <Estimate job={job} />
          {job.tests.length > 0 && (
            <Panel title="Tests">
              <ul className="space-y-4">
                {job.tests.map((test) => (
                  <li key={test.at}>
                    <p className="mb-2 flex items-center gap-2">
                      <Status tone={test.passed ? "success" : "danger"}>{test.passed ? "Passed" : "Failed"}</Status>
                      <time className="text-xs text-muted-foreground">{dateTime(test.at)}</time>
                    </p>
                    <p className="text-muted-foreground">
                      {test.items.map((item) => `${item.label}: ${{ PASS: "OK", FAIL: "fault", NOT_APPLICABLE: "not on this phone" }[item.result]}`).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <History job={job} />
        </div>

        <div className="min-w-0 space-y-6">
          {job.customer && (
            <Panel title="Customer">
              <div className="flex items-center gap-3">
                <Person name={job.customer.name} />
                <div>
                  {can("customer.manage") ? (
                    <Link to={`${paths.customers}/${job.customer.id}`} className="font-medium hover:underline">
                      {job.customer.name}
                    </Link>
                  ) : (
                    <p className="font-medium">{job.customer.name}</p>
                  )}
                  {job.customer.mobile && (
                    <a href={`tel:${job.customer.mobile}`} className="block text-muted-foreground tabular-nums hover:underline">
                      {job.customer.mobile}
                    </a>
                  )}
                </div>
              </div>
              {job.tracking_url && (
                <div className="mt-4 border-t pt-4">
                  <p className="mb-2 text-xs text-muted-foreground">Private tracking link</p>
                  <div className="flex flex-wrap gap-2">
                    <ShareTracking job={job} size="sm" />
                  </div>
                </div>
              )}
            </Panel>
          )}
          <Money job={job} />
          <Panel title="Who has the phone" description={`Technician: ${job.technician?.name ?? "not chosen yet"}`}>
            <ol className="space-y-3">
              <li className="flex items-center justify-between gap-3 font-semibold">
                <span>
                  {holders[job.holder]}
                  {job.holding_employee && `, ${job.holding_employee.name}`}
                </span>
                <span className="text-xs font-medium text-info-ink">now</span>
              </li>
              {custody.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 text-muted-foreground">
                  <span>
                    {item.sender?.name ?? holders[item.from_holder]} gave it to {item.receiver?.name ?? holders[item.to_holder].toLowerCase()}
                  </span>
                  <time className="shrink-0 text-xs">{dateTime(item.accepted_at!)}</time>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <JobActions job={job} names={["hand_over", "assign"]} />
            </div>
          </Panel>
          <Passcode job={job} />
        </div>
      </div>
      {paper}
    </>
  );
}

export function JobPage() {
  const { id = "" } = useParams();
  const job = useQuery({
    queryKey: ["job", id],
    queryFn: () => call(api.GET("/api/v1/jobs/{job_id}", { params: { path: { job_id: id } } })),
    refetchInterval: REFRESH,
  });
  return <Loaded query={job}>{(data) => <OneJob key={data.id} job={data} />}</Loaded>;
}
