import {
  Ban,
  CalendarClock,
  Camera,
  CheckCheck,
  CircleSlash,
  ClipboardPen,
  FlaskConical,
  HandCoins,
  HandHelping,
  KeyRound,
  PackageCheck,
  PackageSearch,
  Plus,
  Send,
  ThumbsDown,
  Trash2,
  Undo2,
  UserRoundCog,
  Wrench,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { ApiError, call } from "@/api-client/index.ts";
import { Action, ActionForm, QuickAction, useActionErrors } from "@/components/Action";
import { DatePicker } from "@/components/DatePicker";
import { Choices, PaidBy, PasscodeField, SelectField, TextArea, noPasscode, nothingPaid, toHowPaid } from "@/components/fields";
import { Button, TextField } from "@/components/kit";
import { CheckRow } from "@/components/PermissionChecks";
import { PhotoSlot } from "@/components/Photos";
import { SignaturePad } from "@/components/SignaturePad";
import { useFormat } from "@/lib/format";
import { fromPaise, newKey, toPaise, uploadPhoto, useRepairSettings, useTechnicians, type Job } from "@/lib/live";
import { api } from "@/lib/session";

/*
 * One form for each name in `job.actions`. The server decides which of them a person gets, and checks again
 * when the form is sent.
 */

type Props = { job: Job };
const inJob = (job: Job) => ({ params: { path: { job_id: job.id } } });
/** Requests about a price always mean the newest one. */
const inEstimate = (job: Job) => ({ params: { path: { estimate_id: job.estimates[0]!.id } } });
const filled = (note: string) => note.trim().length >= 3;

type Step = "WAITING_PARTS" | "IN_REPAIR" | "TESTING" | "READY" | "CANCELLED";
const move = (job: Job, to: Step, more: { note?: string; unrepairable?: boolean; checklist?: Check[] } = {}) =>
  call(api.POST("/api/v1/jobs/{job_id}/transitions", { ...inJob(job), body: { to, unrepairable: false, ...more } }));

/** One reason, one button. */
function NoteForm({ label, submit, message, danger, send }: { label: string; submit: string; message: string; danger?: boolean; send: (note: string) => Promise<unknown> }) {
  const [note, setNote] = useState("");
  const errors = useActionErrors();
  return (
    <ActionForm submit={submit} message={message} danger={danger} ready={filled(note)} run={() => send(note)}>
      <TextArea label={label} value={note} onChange={(event) => setNote(event.target.value)} error={errors.note ?? errors.reason} autoFocus />
    </ActionForm>
  );
}

// --- Custody

const AcceptHandover = ({ job }: Props) => (
  <QuickAction
    icon={HandHelping}
    label="I have the phone"
    message="You now have this phone."
    run={() =>
      call(
        api.POST("/api/v1/handovers/{handover_id}/accept", {
          params: { path: { handover_id: job.pending_handover!.id } },
          body: {},
        }),
      )
    }
  />
);

function HandOverForm({ job }: Props) {
  const [note, setNote] = useState("");
  const to = job.holder === "RECEPTION" ? "TECHNICIAN" : "RECEPTION";
  const body = { to, note: note || null } as const;
  return (
    <ActionForm
      submit="Hand over"
      message="Waiting for the other person to accept it."
      run={() => call(api.POST("/api/v1/jobs/{job_id}/handovers", { ...inJob(job), body }))}
    >
      <TextField label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} />
    </ActionForm>
  );
}
const HandOver = ({ job }: Props) => (
  <Action
    icon={HandHelping}
    variant="outline"
    size="sm"
    label={job.holder === "RECEPTION" ? "Give to technician" : "Give to reception"}
    title={job.holder === "RECEPTION" ? `Give the phone to ${job.technician?.name ?? "the service pool"}` : "Give the phone to reception"}
    text="You stay responsible for the phone until the other person accepts it."
  >
    <HandOverForm job={job} />
  </Action>
);

const POOL = "pool";
function AssignForm({ job }: Props) {
  const started = job.status !== "RECEIVED";
  const technicians = useTechnicians();
  const [id, setId] = useState(job.technician?.id ?? (started ? "" : POOL));
  const [note, setNote] = useState("");
  const errors = useActionErrors();
  const body = { technician_id: id === POOL ? null : id, note: note || null };
  const people = (technicians.data ?? []).map((person) => ({ value: person.id, label: `${person.name} (${person.open_jobs} open)` }));
  return (
    <ActionForm
      submit="Save"
      message="Technician changed."
      ready={!!id && id !== (job.technician?.id ?? POOL) && (!started || !!note.trim())}
      run={() => call(api.POST("/api/v1/jobs/{job_id}/assignment", { ...inJob(job), body }))}
    >
      <SelectField
        label="Technician"
        value={id}
        onChange={setId}
        options={started ? people : [{ value: POOL, label: "Service pool" }, ...people]}
        error={errors.technician_id}
      />
      <TextField label={started ? "Reason" : "Note (optional)"} value={note} onChange={(event) => setNote(event.target.value)} error={errors.note} />
    </ActionForm>
  );
}
const Assign = ({ job }: Props) => (
  <Action
    icon={UserRoundCog}
    variant="outline"
    size="sm"
    label={job.technician ? "Change technician" : "Choose technician"}
    title="Who repairs this phone?"
    text="The new technician has to accept the phone."
  >
    <AssignForm job={job} />
  </Action>
);

function PromiseForm({ job }: Props) {
  const old = new Date(job.promised_at);
  const [date, setDate] = useState(old > new Date() ? old : new Date());
  const [reason, setReason] = useState("");
  const errors = useActionErrors();
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59);
  return (
    <ActionForm
      submit="Save date"
      message="Promised date changed."
      ready={filled(reason)}
      run={() => call(api.POST("/api/v1/jobs/{job_id}/promise", { ...inJob(job), body: { promised_at: end.toISOString(), reason } }))}
    >
      <DatePicker label="New promised date" value={date} onChange={setDate} />
      <TextField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} error={errors.reason ?? errors.promised_at} />
    </ActionForm>
  );
}
const ChangePromise = ({ job }: Props) => (
  <Action icon={CalendarClock} variant="outline" size="sm" label="Change date" title="Change the promised date" text="The customer sees the new date on the tracking page.">
    <PromiseForm job={job} />
  </Action>
);

const Cancel = ({ job }: Props) => (
  <Action icon={Ban} variant="outline" label="Cancel job" title={`Cancel ${job.number}?`} text="For a mistake at the counter, before anyone looked at the phone. It stays in the list as cancelled.">
    <NoteForm label="Reason" submit="Cancel the job" message="Job cancelled." danger send={(note) => move(job, "CANCELLED", { note })} />
  </Action>
);

// --- Price

type Line = { id: string; kind: "PART" | "SERVICE"; label: string; price: string };
const emptyLine = (kind: Line["kind"]): Line => ({ id: newKey(), kind, label: "", price: "" });

function EstimateForm({ job }: Props) {
  const { paise } = useFormat();
  const last = job.estimates[0];
  const [diagnosis, setDiagnosis] = useState(last?.diagnosis ?? "");
  const [lines, setLines] = useState<Line[]>(
    () =>
      last?.lines.map((line) => ({ id: newKey(), kind: line.kind, label: line.label, price: fromPaise(line.price_paise) })) ?? [
        emptyLine("PART"),
        emptyLine("SERVICE"),
      ],
  );
  const change = (id: string, change: Partial<Line>) => setLines(lines.map((line) => (line.id === id ? { ...line, ...change } : line)));
  const used = lines.filter((line) => line.label.trim() || line.price.trim());
  const prices = used.map((line) => toPaise(line.price));
  const ready = !!diagnosis.trim() && used.length > 0 && used.every((line) => line.label.trim()) && prices.every((price) => price !== null);
  const body = { diagnosis, lines: used.map((line, index) => ({ kind: line.kind, label: line.label, price_paise: prices[index] ?? 0 })) };
  return (
    <ActionForm
      submit="Send to reception"
      message="Estimate sent to reception."
      ready={ready}
      run={() => call(api.POST("/api/v1/jobs/{job_id}/estimates", { ...inJob(job), body }))}
    >
      <TextArea label="What did you find?" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} hint="Reception reads this. The customer does not." />
      <div className="space-y-3">
        {lines.map((line) => (
          <div key={line.id} className="grid grid-cols-[1fr_auto] items-end gap-2 rounded-lg border p-3 sm:grid-cols-[7rem_1fr_7rem_auto] sm:border-0 sm:p-0">
            <SelectField
              label="Kind"
              value={line.kind}
              onChange={(kind) => change(line.id, { kind: kind as Line["kind"] })}
              options={[
                { value: "PART", label: "Part" },
                { value: "SERVICE", label: "Work" },
              ]}
            />
            <TextField
              label="Description"
              className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
              value={line.label}
              onChange={(event) => change(line.id, { label: event.target.value })}
            />
            <TextField
              label="Price"
              inputMode="decimal"
              className="row-start-3 sm:row-start-auto"
              value={line.price}
              onChange={(event) => change(line.id, { price: event.target.value })}
            />
            <Button
              variant="ghost"
              size="icon"
              className="row-start-3 sm:row-start-auto"
              aria-label="Remove line"
              disabled={lines.length === 1}
              onClick={() => setLines(lines.filter((other) => other.id !== line.id))}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={() => setLines([...lines, emptyLine("PART")])}>
            <Plus /> Add line
          </Button>
          <p>
            Total <strong className="ml-1 text-base tabular-nums">{paise(prices.reduce<number>((sum, price) => sum + (price ?? 0), 0))}</strong>
          </p>
        </div>
      </div>
    </ActionForm>
  );
}
const SubmitEstimate = ({ job }: Props) => (
  <Action
    wide
    icon={ClipboardPen}
    label={job.estimates.length ? "New estimate" : "Make estimate"}
    variant={job.status === "IN_REPAIR" ? "outline" : "default"}
    title="Estimate"
    text={job.status === "IN_REPAIR" ? "Repair stops until the customer has answered the new price." : "Parts and work with the price for the customer."}
  >
    <EstimateForm job={job} />
  </Action>
);

function SendForm({ job }: Props) {
  const { paise } = useFormat();
  const limit = useRepairSettings().data?.reception_discount_percent;
  const errors = useActionErrors();
  const [discount, setDiscount] = useState("");
  const full = job.estimates[0]!.lines.reduce((sum, line) => sum + line.price_paise, 0);
  const less = discount.trim() ? toPaise(discount) : 0;
  return (
    <ActionForm
      submit="Send to customer"
      message="The customer can now see the price."
      ready={less !== null && less <= full}
      run={() => call(api.POST("/api/v1/estimates/{estimate_id}/send", { ...inEstimate(job), body: { discount_paise: less ?? 0 } }))}
    >
      <TextField
        label="Discount (optional)"
        inputMode="decimal"
        value={discount}
        onChange={(event) => setDiscount(event.target.value)}
        error={errors.discount_paise}
        hint={limit === undefined ? undefined : `Reception can give up to ${limit}%.`}
      />
      <p className="flex justify-between rounded-lg bg-secondary p-4">
        <span>The customer pays</span>
        <strong className="text-lg tabular-nums">{paise(full - (less ?? 0))}</strong>
      </p>
    </ActionForm>
  );
}
const SendEstimate = ({ job }: Props) => (
  <Action icon={Send} label="Send price" title="Send the price to the customer" text="It appears on their tracking page, where they can approve or decline.">
    <SendForm job={job} />
  </Action>
);

const ReturnEstimate = ({ job }: Props) => (
  <Action icon={Undo2} variant="outline" label="Back to technician" title="Send the estimate back" text="The technician makes a new one.">
    <NoteForm
      label="What should be looked at again?"
      submit="Send back"
      message="Sent back to the technician."
      send={(note) => call(api.POST("/api/v1/estimates/{estimate_id}/return", { ...inEstimate(job), body: { note } }))}
    />
  </Action>
);
const ReopenEstimate = ({ job }: Props) => (
  <Action icon={Undo2} variant="outline" label="Change price" title="Change the price" text="The price is taken back from the customer, so that it can be changed.">
    <NoteForm
      label="What does the customer want?"
      submit="Take back"
      message="The price is open again."
      send={(note) => call(api.POST("/api/v1/estimates/{estimate_id}/reopen", { ...inEstimate(job), body: { note } }))}
    />
  </Action>
);

const methods = { IN_PERSON: "In the shop", PHONE: "By phone" };
function AnswerForm({ job, approve }: Props & { approve: boolean }) {
  const [method, setMethod] = useState<keyof typeof methods | null>(null);
  const [note, setNote] = useState("");
  const canContinue = job.actions.includes("continue_previous");
  const [previous, setPrevious] = useState(false);
  const errors = useActionErrors();
  const run = () => {
    const body = { method: method!, note: note || null };
    return approve
      ? call(api.POST("/api/v1/estimates/{estimate_id}/approve", { ...inEstimate(job), body }))
      : call(api.POST("/api/v1/estimates/{estimate_id}/decline", { ...inEstimate(job), body: { ...body, continue_previous: previous } }));
  };
  return (
    <ActionForm
      submit={approve ? "Record approval" : "Record decline"}
      message={approve ? "Approved. The technician can start." : previous ? "Going on with the earlier price." : "Declined. The phone goes back to the counter."}
      danger={!approve && !previous}
      ready={!!method}
      run={run}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium">How did they answer?</p>
        <Choices label="How did they answer?" options={methods} value={method} onChange={setMethod} />
      </div>
      <TextField label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} error={errors.note} />
      {!approve && canContinue && (
        <CheckRow checked={previous} onChange={setPrevious}>
          Go on with the price they approved before
        </CheckRow>
      )}
    </ActionForm>
  );
}
const ApproveEstimate = ({ job }: Props) => (
  <Action icon={CheckCheck} label="Customer approved" title="The customer approved" text="Record this only when the customer told you.">
    <AnswerForm job={job} approve />
  </Action>
);
const DeclineEstimate = ({ job }: Props) => (
  <Action icon={ThumbsDown} variant="outline" label="Customer declined" title="The customer declined" text="Repair stops and the phone goes back to the counter.">
    <AnswerForm job={job} approve={false} />
  </Action>
);

// --- Work of the technician

const Move = ({ job, to, label, icon, message, variant }: Props & { to: Step; label: string; icon: typeof Wrench; message: string; variant?: "outline" }) => (
  <QuickAction label={label} icon={icon} variant={variant} message={message} run={() => move(job, to)} />
);

type Check = { label: string; result: "PASS" | "FAIL" | "NOT_APPLICABLE" };
const results = { PASS: "OK", FAIL: "Fault", NOT_APPLICABLE: "Not on this phone" };

function ChecklistForm({ job, passed }: Props & { passed: boolean }) {
  const points = useRepairSettings().data?.checklist ?? [];
  const [found, setFound] = useState<Record<string, Check["result"]>>({});
  const [note, setNote] = useState("");
  const errors = useActionErrors();
  const checklist = points.flatMap((label) => (found[label] ? [{ label, result: found[label] }] : []));
  const ready = passed ? points.length > 0 && checklist.length === points.length && checklist.every((item) => item.result !== "FAIL") : filled(note);
  return (
    <ActionForm
      submit={passed ? "Everything works" : "Back to repair"}
      message={passed ? "Ready. Give the phone to reception." : "Back in repair."}
      ready={ready}
      run={() => move(job, passed ? "READY" : "IN_REPAIR", { note: note || undefined, checklist: checklist.length ? checklist : undefined })}
    >
      <ul className="divide-y">
        {points.map((label) => (
          <li key={label} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="font-medium">{label}</span>
            <Choices label={label} options={results} value={found[label] ?? null} onChange={(result) => setFound({ ...found, [label]: result })} />
          </li>
        ))}
      </ul>
      {passed && checklist.some((item) => item.result === "FAIL") && (
        <p className="text-sm font-medium text-danger-ink">There is a fault. Close this and choose “Test failed”.</p>
      )}
      <TextField label={passed ? "Note (optional)" : "What is wrong?"} value={note} onChange={(event) => setNote(event.target.value)} error={errors.note ?? errors.checklist} />
    </ActionForm>
  );
}
const Finish = ({ job }: Props) => (
  <Action wide icon={PackageCheck} label="Finish test" title="Test every point" text="All points must work before the phone goes to the customer.">
    <ChecklistForm job={job} passed />
  </Action>
);
const BackToRepair = ({ job }: Props) => (
  <Action wide icon={Wrench} variant="outline" label="Test failed" title="Test failed" text="Mark what does not work.">
    <ChecklistForm job={job} passed={false} />
  </Action>
);
const MarkUnrepairable = ({ job }: Props) => (
  <Action icon={CircleSlash} variant="outline" label="Cannot be repaired" title="Cannot be repaired?" text="The customer collects the phone without a repair.">
    <NoteForm label="Why?" submit="Stop the repair" message="Marked. Give the phone to reception." danger send={(note) => move(job, "READY", { note, unrepairable: true })} />
  </Action>
);

// --- Money

/** The key lives as long as the page, so closing the form after a lost connection cannot pay twice. */
function useOnceKey() {
  const key = useRef(newKey());
  return async <T,>(send: (header: { "idempotency-key": string }) => Promise<T>) => {
    try {
      const saved = await send({ "idempotency-key": key.current });
      key.current = newKey();
      return saved;
    } catch (error) {
      if (error instanceof ApiError && error.code === "key_reused") key.current = newKey();
      throw error;
    }
  };
}

function MoneyForm({ job, refund, once }: Props & { refund: boolean; once: ReturnType<typeof useOnceKey> }) {
  const { paise } = useFormat();
  const due = job.due_paise ?? 0;
  const suggested = refund ? Math.max(-due, 0) : due;
  const [amount, setAmount] = useState(suggested > 0 ? fromPaise(suggested) : "");
  const [paid, setPaid] = useState(nothingPaid);
  const [note, setNote] = useState("");
  const errors = useActionErrors();
  const how = toHowPaid(paid);
  const value = toPaise(amount);
  const run = () =>
    once((header) => {
      const params = { path: { job_id: job.id }, header };
      const body = { ...how!, amount_paise: value!, note };
      return refund
        ? call(api.POST("/api/v1/jobs/{job_id}/refunds", { params, body }))
        : call(api.POST("/api/v1/jobs/{job_id}/payments", { params, body: { ...body, note: note || null } }));
    });
  return (
    <ActionForm
      submit={refund ? "Record refund" : "Record payment"}
      message={refund ? "Refund recorded." : "Payment recorded."}
      danger={refund}
      ready={!!how && !!value && (!refund || filled(note))}
      run={run}
    >
      <TextField
        label={refund ? "Amount given back" : "Amount received"}
        inputMode="decimal"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        error={errors.amount_paise}
        hint={due > 0 ? `${paise(due)} is due.` : undefined}
      />
      <PaidBy value={paid} onChange={setPaid} />
      <TextField label={refund ? "Reason" : "Note (optional)"} value={note} onChange={(event) => setNote(event.target.value)} error={errors.note} />
    </ActionForm>
  );
}
function TakePayment({ job }: Props) {
  const once = useOnceKey();
  const advance = !job.total_paise;
  return (
    <Action
      icon={HandCoins}
      label={advance ? "Take advance" : "Take payment"}
      variant={advance ? "outline" : "default"}
      title={advance ? "Take an advance" : "Take payment"}
      text={advance ? "Money before the price is approved. It is taken off the bill." : undefined}
    >
      <MoneyForm job={job} refund={false} once={once} />
    </Action>
  );
}
function Refund({ job }: Props) {
  const once = useOnceKey();
  return (
    <Action icon={Undo2} variant="outline" label="Refund" title="Give money back" text="Record this when you give the money.">
      <MoneyForm job={job} refund once={once} />
    </Action>
  );
}

function DeliverForm({ job, credit }: Props & { credit: boolean }) {
  const { paise } = useFormat();
  const [to, setTo] = useState(job.customer?.name ?? "");
  const [checked, setChecked] = useState(false);
  const [given, setGiven] = useState<string[]>([]);
  const [condition, setCondition] = useState("");
  const [reason, setReason] = useState("");
  const signature = useRef<{ id: string; file: Blob } | null>(null);
  const errors = useActionErrors();
  const run = async () => {
    // First the signature: when it fails, the phone is not marked as delivered without it.
    if (signature.current) await uploadPhoto(job.id, { ...signature.current, stage: "DELIVERY", side: "Signature" });
    const body = { delivered_to: to, identity_checked: true as const, condition, credit_reason: credit ? reason : null };
    return call(api.POST("/api/v1/jobs/{job_id}/delivery", { ...inJob(job), body }));
  };
  return (
    <ActionForm
      submit="Phone handed over"
      message="Phone delivered."
      ready={checked && !!to.trim() && !!condition.trim() && given.length === job.accessories.length && (!credit || filled(reason))}
      run={run}
    >
      {credit && (
        <TextField
          label={`Why may ${paise(job.due_paise ?? 0)} be paid later?`}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={errors.credit_reason}
        />
      )}
      <TextField label="Given to" value={to} onChange={(event) => setTo(event.target.value)} error={errors.delivered_to} />
      <TextField label="Condition now" placeholder="Works, no new scratches" value={condition} onChange={(event) => setCondition(event.target.value)} error={errors.condition} />
      <div>
        <CheckRow checked={checked} onChange={setChecked}>
          I checked that this person may take the phone
        </CheckRow>
        {job.accessories.map((item) => (
          <CheckRow key={item} checked={given.includes(item)} onChange={(on) => setGiven(on ? [...given, item] : given.filter((other) => other !== item))}>
            {item} given back
          </CheckRow>
        ))}
      </div>
      <SignaturePad
        onChange={(file) => {
          signature.current = file && { id: newKey(), file };
        }}
      />
    </ActionForm>
  );
}
const Deliver = ({ job }: Props) => (
  <Action icon={PackageCheck} label="Deliver" title={`Hand over ${job.number}`}>
    <DeliverForm job={job} credit={false} />
  </Action>
);
const DeliverOnCredit = ({ job }: Props) => (
  <Action icon={PackageCheck} variant="outline" label="Deliver, pay later" title={`Hand over ${job.number} before full payment`} text="Only an owner can do this. It is written to the audit log.">
    <DeliverForm job={job} credit />
  </Action>
);

// --- Photos and phone lock

function PhotoForm({ job }: Props) {
  const sides = useRepairSettings().data?.photo_sides ?? [];
  const [side, setSide] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const id = useRef(newKey());
  const stage = job.status === "RECEIVED" ? "RECEIVED" : job.status === "READY" ? "DELIVERY" : "REPAIR";
  return (
    <ActionForm submit="Save photo" message="Photo saved." ready={!!side && !!file} run={() => uploadPhoto(job.id, { id: id.current, stage, side, file: file! })}>
      <SelectField label="What does it show?" value={side} onChange={setSide} options={sides.map((value) => ({ value, label: value }))} />
      <div className="w-40">
        <PhotoSlot side="Choose photo" file={file ?? undefined} onChange={(next) => { id.current = newKey(); setFile(next); }} />
      </div>
    </ActionForm>
  );
}
const AddPhoto = ({ job }: Props) => (
  <Action icon={Camera} variant="outline" size="sm" label="Add photo" title="Add a photo">
    <PhotoForm job={job} />
  </Action>
);

function PasscodeForm({ job }: Props) {
  const [value, setValue] = useState(noPasscode);
  return (
    <ActionForm
      submit="Save"
      message="Passcode saved."
      ready={!!value.value}
      run={() => call(api.PUT("/api/v1/jobs/{job_id}/passcode", { ...inJob(job), body: value }))}
    >
      <PasscodeField value={value} onChange={setValue} />
    </ActionForm>
  );
}
const SavePasscode = ({ job }: Props) => (
  <Action icon={KeyRound} variant="outline" size="sm" label={job.passcode_saved ? "Replace" : "Save passcode"} title="Passcode of the phone">
    <PasscodeForm job={job} />
  </Action>
);
const RemovePasscode = ({ job }: Props) => (
  <QuickAction
    icon={Trash2}
    variant="outline"
    size="sm"
    label="Remove"
    message="Passcode removed."
    run={() => call(api.DELETE("/api/v1/jobs/{job_id}/passcode", inJob(job)))}
  />
);

const forms: Record<string, (props: Props) => ReactNode> = {
  accept_handover: AcceptHandover,
  hand_over: HandOver,
  assign: Assign,
  change_promise: ChangePromise,
  cancel: Cancel,
  submit_estimate: SubmitEstimate,
  send_estimate: SendEstimate,
  return_estimate: ReturnEstimate,
  reopen_estimate: ReopenEstimate,
  approve_estimate: ApproveEstimate,
  decline_estimate: DeclineEstimate,
  start_repair: ({ job }) => <Move job={job} to="IN_REPAIR" label="Start repair" icon={Wrench} message="Repair started." />,
  wait_for_parts: ({ job }) => <Move job={job} to="WAITING_PARTS" label="Wait for parts" icon={PackageSearch} message="Waiting for parts." variant="outline" />,
  start_testing: ({ job }) => <Move job={job} to="TESTING" label="Start testing" icon={FlaskConical} message="Now test every point." />,
  finish: Finish,
  back_to_repair: BackToRepair,
  mark_unrepairable: MarkUnrepairable,
  take_payment: TakePayment,
  refund: Refund,
  deliver: Deliver,
  deliver_on_credit: DeliverOnCredit,
  add_photo: AddPhoto,
  save_passcode: SavePasscode,
  remove_passcode: RemovePasscode,
};

/** The buttons for those of `names` that this person may use now. */
export function JobActions({ job, names }: Props & { names: string[] }) {
  return names
    .filter((name) => job.actions.includes(name))
    .map((name) => {
      const Form = forms[name]!;
      return <Form key={name} job={job} />;
    });
}
