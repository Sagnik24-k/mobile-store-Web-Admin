import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, Plus, Printer, RotateCw, Smartphone, Tag, UserPlus, UserRoundCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { ApiError, call } from "@/api-client/index.ts";
import { Combobox } from "@/components/Combobox";
import { DatePicker } from "@/components/DatePicker";
import {
  ChoiceRow,
  Choices,
  PaidBy,
  PasscodeField,
  SelectField,
  TextArea,
  noPasscode,
  nothingPaid,
  toHowPaid,
} from "@/components/fields";
import { Button, Loaded, Notice, PageTitle, Panel, Person, TextField, errorText, fieldErrors } from "@/components/kit";
import { PhotoSlot } from "@/components/Photos";
import { CheckRow } from "@/components/PermissionChecks";
import { ShareTracking } from "@/components/ShareTracking";
import { JobCard, Sticker, usePrint } from "@/components/papers";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { useSettings } from "@/lib/brand";
import { useFormat } from "@/lib/format";
import {
  deviceName,
  isUnsure,
  newKey,
  paths,
  uploadPhoto,
  useDeviceClasses,
  useJobs,
  useRepairSettings,
  useTechnicians,
  type Customer,
  type Device,
  type DeviceClass,
  type Job,
  type NewPhoto,
  type RepairSettings,
} from "@/lib/live";
import { api } from "@/lib/session";
import { cn } from "@/lib/utils";

const steps = ["Customer", "Phone", "Problem", "Hand to"] as const;
const NEW = "new";
const NONE = "none";
const priorities = { NORMAL: "Normal", URGENT: "Urgent" };

/** The end of that day, so that "today" is still in the future. */
const endOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59);
const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return endOfDay(date);
};

const start = (promisedDays: number) => ({
  customer: { name: "", whatsapp: "", email: "", address: "" },
  deviceId: "",
  device: { brand: "", model: "", year: "", imei: "", classId: "" },
  fee: nothingPaid,
  problem: "",
  description: "",
  condition: "",
  accessories: [] as string[],
  photos: {} as Record<string, File>,
  passcode: noPasscode,
  priority: "NORMAL" as keyof typeof priorities,
  warrantyOf: NONE,
  technicianId: "",
  promisedAt: inDays(promisedDays),
});
type Values = ReturnType<typeof start>;

/** The same for every retry of one entry, new for the next entry. */
const newKeys = () => ({ device: newKey(), registration: newKey(), job: newKey() });

function Steps({ at, onGo, locked }: { at: number; onGo: (step: number) => void; locked: boolean }) {
  return (
    <ol className="mb-6 flex items-center gap-2">
      {steps.map((label, index) => (
        <li key={label} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={index === at ? "step" : undefined}>
          <button
            type="button"
            disabled={index >= at || locked}
            onClick={() => onGo(index)}
            className="flex items-center gap-2 rounded-md text-sm font-medium disabled:cursor-default"
          >
            <span
              className={cn(
                "grid size-7 place-items-center rounded-full border text-xs",
                index < at && "border-primary bg-primary text-primary-foreground",
                index === at && "border-primary text-primary",
                index > at && "text-muted-foreground",
              )}
            >
              {index < at ? <Check className="size-3.5" aria-label="Done" /> : index + 1}
            </span>
            <span className={cn("hidden sm:inline", index !== at && "text-muted-foreground")}>{label}</span>
          </button>
          {index < steps.length - 1 && <span className={cn("h-px flex-1", index < at ? "bg-primary" : "bg-border")} />}
        </li>
      ))}
    </ol>
  );
}

/** Fills in while reception types. */
function Ticket({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="rounded-2xl border bg-card shadow-card">
      <div className="p-5">
        <p className="text-xs font-medium text-muted-foreground">Job card</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-input">Not saved yet</p>
      </div>
      <div className="relative border-t border-dashed border-input" aria-hidden>
        <span className="absolute -top-2 -left-2 size-4 rounded-full border bg-background [clip-path:inset(0_0_0_50%)]" />
        <span className="absolute -top-2 -right-2 size-4 rounded-full border bg-background [clip-path:inset(0_50%_0_0)]" />
      </div>
      <dl className="divide-y px-5 py-3 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value || <span className="text-input">–</span>}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Things that belong to the saved job but did not reach the server. */
type Leftover = { label: string; run: () => Promise<unknown> };

function Done({ job, left, onLeft, onAnother }: { job: Job; left: Leftover[]; onLeft: (left: Leftover[]) => void; onAnother: () => void }) {
  const { paper, print } = usePrint();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const retry = async () => {
    setBusy(true);
    const result = await runAll(left);
    onLeft(result.left);
    setError(result.error);
    setBusy(false);
  };
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle description="Stick the label on the phone and give the customer the card.">Phone received</PageTitle>
      {left.length > 0 && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-soft p-4 text-warning-ink">
          <p className="min-w-56 flex-1">
            <span className="font-semibold">The job is saved, but not everything reached the server:</span>{" "}
            {left.map((item) => item.label).join(", ")}. {error ? errorText(error) : ""}
          </p>
          <Button variant="outline" busy={busy} onClick={retry}>
            <RotateCw /> Send again
          </Button>
        </div>
      )}
      <Panel>
        <JobCard job={job} />
      </Panel>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => print(<JobCard job={job} />)}>
          <Printer /> Print job card
        </Button>
        <Button size="lg" variant="outline" onClick={() => print(<Sticker job={job} />)}>
          <Tag /> Print sticker
        </Button>
        <ShareTracking job={job} size="lg" />
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button size="lg" variant="outline" onClick={onAnother}>
          <Plus /> Receive another
        </Button>
        <Button size="lg" variant="ghost" asChild>
          <Link to={`${paths.jobs}/${job.id}`}>Open the job</Link>
        </Button>
      </div>
      {paper}
    </div>
  );
}

async function runAll(list: Leftover[]) {
  const results = await Promise.allSettled(list.map((item) => item.run()));
  const failed = results.find((result) => result.status === "rejected");
  return { left: list.filter((_, index) => results[index]!.status === "rejected"), error: failed?.reason as unknown };
}

type FormProps = { mobileDigits: number; settings: RepairSettings; classes: DeviceClass[] };

function ReceiveForm({ mobileDigits, settings, classes }: FormProps) {
  const { paise, longDate, fullDate } = useFormat();
  const cache = useQueryClient();
  const [params] = useSearchParams();
  const [mobile, setMobile] = useState((params.get("mobile") ?? "").replace(/\D/g, "").slice(-mobileDigits));
  const [values, setValues] = useState(() => start(settings.promised_days));
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [missing, setMissing] = useState(false);
  const [done, setDone] = useState<{ job: Job; left: Leftover[] }>();
  const keys = useRef(newKeys());
  const set = (change: Partial<Values>) => setValues((now) => ({ ...now, ...change }));
  const setDevice = (change: Partial<Values["device"]>) => set({ device: { ...values.device, ...change } });
  const setCustomer = (change: Partial<Values["customer"]>) => set({ customer: { ...values.customer, ...change } });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step, done]);
  useEffect(() => {
    if (done || !(step || values.customer.name)) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [done, step, values.customer.name]);

  const complete = mobile.length === mobileDigits;
  const customerKey = ["customer-by-mobile", mobile];
  const findCustomer = async (): Promise<Customer | null> => {
    const { items } = await call(api.GET("/api/v1/customers", { params: { query: { mobile } } }));
    if (!items[0]) return null;
    return call(api.GET("/api/v1/customers/{customer_id}", { params: { path: { customer_id: items[0].id } } }));
  };
  const lookup = useQuery({ queryKey: customerKey, queryFn: findCustomer, enabled: complete, staleTime: 0 });
  const customer = complete ? lookup.data : undefined;
  const reload = () => cache.fetchQuery({ queryKey: customerKey, queryFn: findCustomer, staleTime: 0 });

  const device = customer?.devices.find((item) => item.id === values.deviceId);
  const addingDevice = !!customer && !device && (values.deviceId === NEW || !customer.devices.length);
  const newClass = classes.find((item) => item.id === values.device.classId);
  const fee = device ? device.fee_due_paise : (newClass?.fee_paise ?? 0);
  const paid = toHowPaid(values.fee);
  const feeReady = fee === 0 || !!paid;
  const technicians = useTechnicians();
  const earlier = useJobs({ show: "ALL", status: "DELIVERED", device_id: device?.id }, !!device && step >= 2);

  const ready = [
    complete && customer !== undefined && (!!customer || !!values.customer.name.trim()),
    device ? !device.open_job_id && feeReady : addingDevice && !!(values.device.brand && values.device.model.trim() && newClass) && feeReady,
    !!(values.problem && values.condition.trim()),
    true,
  ][step];

  const saveCustomer = async () => {
    // Also finds the one that an earlier try saved without getting an answer.
    const found = await reload();
    if (found) return;
    const { name, whatsapp, email, address } = values.customer;
    const body = { name, mobile, whatsapp: whatsapp || null, email: email || null, address: address || null };
    cache.setQueryData(customerKey, await call(api.POST("/api/v1/customers", { body })));
  };

  const saveDevice = async (owner: Customer) => {
    let chosen: Device | undefined = device;
    if (!chosen) {
      const { brand, model, year, imei, classId } = values.device;
      chosen = await call(
        api.POST("/api/v1/customers/{customer_id}/devices", {
          params: { path: { customer_id: owner.id }, header: { "idempotency-key": keys.current.device } },
          body: { brand, model, class_id: classId, purchase_year: year ? Number(year) : null, imei: imei || null },
        }),
      );
      // From here on it is a known phone. If the fee fails, only the fee is tried again.
      await reload();
      set({ deviceId: chosen.id });
    }
    if (!chosen.registration || chosen.fee_due_paise) {
      await call(
        api.POST("/api/v1/devices/{device_id}/registration", {
          params: { path: { device_id: chosen.id }, header: { "idempotency-key": keys.current.registration } },
          body: { payment: chosen.fee_due_paise ? paid : null },
        }),
      );
      await reload();
    }
    keys.current = { ...newKeys(), job: keys.current.job };
    set({ deviceId: chosen.id, fee: nothingPaid });
  };

  const saveJob = async () => {
    const job = await call(
      api.POST("/api/v1/jobs", {
        params: { header: { "idempotency-key": keys.current.job } },
        body: {
          device_id: values.deviceId,
          problem: values.problem,
          description: values.description || null,
          condition: values.condition,
          accessories: values.accessories,
          priority: values.priority,
          promised_at: values.promisedAt.toISOString(),
          technician_id: values.technicianId || null,
          warranty_of: values.warrantyOf === NONE ? null : values.warrantyOf,
        },
      }),
    );
    const extras: Leftover[] = Object.entries(values.photos).map(([side, file]) => {
      const photo: NewPhoto = { id: newKey(), stage: "RECEIVED", side, file };
      return { label: `photo ${side}`, run: () => uploadPhoto(job.id, photo) };
    });
    if (values.passcode.value) {
      const body = values.passcode;
      extras.push({
        label: "passcode",
        run: () => call(api.PUT("/api/v1/jobs/{job_id}/passcode", { params: { path: { job_id: job.id } }, body })),
      });
    }
    const { left } = await runAll(extras);
    setDone({ job, left });
    void cache.invalidateQueries();
  };

  const next = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return setMissing(true);
    setMissing(false);
    setError(null);
    setSaving(true);
    try {
      if (step === 0 && !customer) await saveCustomer();
      if (step === 1) await saveDevice(customer!);
      if (step === 3) await saveJob();
      else setStep(step + 1);
    } catch (reason) {
      setError(reason);
      if (reason instanceof ApiError && reason.status === 409) {
        // Something was saved in the meantime. Show it, and treat the next try as a new entry.
        if (reason.code === "key_reused") keys.current = newKeys();
        await reload().catch(() => {});
      }
    } finally {
      setSaving(false);
    }
  };

  const another = () => {
    keys.current = newKeys();
    setMobile("");
    setValues(start(settings.promised_days));
    setStep(0);
    setError(null);
    setDone(undefined);
  };

  if (done) return <Done job={done.job} left={done.left} onLeft={(left) => setDone({ ...done, left })} onAnother={another} />;

  // Nobody knows whether the server saved it. Changing the entry now could save something else than what is shown.
  const locked = saving || isUnsure(error);
  const errors = fieldErrors(error);
  const technician = technicians.data?.find((person) => person.id === values.technicianId);
  const rows: [string, ReactNode][] = [
    ["Customer", customer?.name ?? values.customer.name],
    ["Mobile", mobile],
    ["Phone", device ? deviceName(device) : `${values.device.brand} ${values.device.model}`.trim()],
    ...(fee && !device?.open_job_id ? ([["Registration fee", paise(fee)]] as [string, ReactNode][]) : []),
    ["Problem", values.problem],
    ["Left with it", values.accessories.join(", ")],
    ["Hand to", step === 3 ? (technician?.name ?? "Service pool") : ""],
    ["Promised", step === 3 ? longDate(values.promisedAt.toISOString()) : ""],
  ];

  const feePanel = fee > 0 && (
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-lg bg-secondary p-4">
      <p>
        <span className="block text-sm text-muted-foreground">Registration fee, once per phone</span>
        <span className="text-xl font-semibold tracking-tight">{paise(fee)}</span>
      </p>
      <PaidBy value={values.fee} onChange={(value) => set({ fee: value })} />
    </div>
  );

  return (
    <>
      <PageTitle icon={Smartphone} hue="blue" description="Each step is saved when you continue.">
        Receive new phone
      </PageTitle>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={next} noValidate>
          <Steps at={step} onGo={setStep} locked={locked} />
          <fieldset disabled={locked} className="min-w-0">
            {step === 0 && (
              <Panel>
                <div className="space-y-5">
                  <TextField
                    label="Customer's mobile number"
                    type="tel"
                    inputMode="numeric"
                    autoFocus
                    value={mobile}
                    onChange={(event) => {
                      setMobile(event.target.value.replace(/\D/g, "").slice(0, mobileDigits));
                      setError(null);
                      set({ deviceId: "", warrantyOf: NONE });
                    }}
                    error={errors.mobile ?? (lookup.error ? fieldErrors(lookup.error).mobile : undefined)}
                    hint={complete ? undefined : `${mobile.length} of ${mobileDigits} digits`}
                  />
                  {complete && lookup.isPending && (
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Spinner /> Looking for this number
                    </p>
                  )}
                  {complete && lookup.error && !fieldErrors(lookup.error).mobile && (
                    <div className="space-y-3">
                      <Notice error={lookup.error} />
                      <Button variant="outline" onClick={() => lookup.refetch()}>
                        <RotateCw /> Try again
                      </Button>
                    </div>
                  )}
                  {customer && (
                    <div className="flex items-center gap-3 rounded-lg bg-success-soft p-4 text-success-ink">
                      <Person name={customer.name} />
                      <div className="flex-1">
                        <p className="font-semibold">{customer.name}</p>
                        <p className="text-sm">
                          Known customer, {customer.devices.length} {customer.devices.length === 1 ? "phone" : "phones"}
                        </p>
                      </div>
                      <UserRoundCheck className="size-5" aria-hidden />
                    </div>
                  )}
                  {customer === null && (
                    <div className="space-y-5 border-t pt-5">
                      <p className="flex items-center gap-2 font-medium">
                        <UserPlus className="size-4" aria-hidden /> New customer
                      </p>
                      <TextField
                        label="Full name"
                        value={values.customer.name}
                        onChange={(event) => setCustomer({ name: event.target.value })}
                        error={errors.name ?? (missing && !values.customer.name.trim() ? "Enter the customer's name." : undefined)}
                      />
                      <div className="grid items-start gap-5 sm:grid-cols-2">
                        <TextField
                          label="WhatsApp number"
                          type="tel"
                          placeholder="Same as mobile"
                          value={values.customer.whatsapp}
                          onChange={(event) => setCustomer({ whatsapp: event.target.value })}
                          error={errors.whatsapp}
                          hint="Leave empty if it is the same."
                        />
                        <TextField
                          label="Email (optional)"
                          type="email"
                          value={values.customer.email}
                          onChange={(event) => setCustomer({ email: event.target.value })}
                          error={errors.email}
                        />
                      </div>
                      <TextField
                        label="Address (optional)"
                        value={values.customer.address}
                        onChange={(event) => setCustomer({ address: event.target.value })}
                        error={errors.address}
                      />
                    </div>
                  )}
                </div>
              </Panel>
            )}

            {step === 1 && customer && (
              <div className="space-y-6">
                {customer.devices.length > 0 && (
                  <Panel title="Which phone?" description="A registered phone pays no registration fee again.">
                    <RadioGroup value={values.deviceId} onValueChange={(deviceId) => set({ deviceId, warrantyOf: NONE })}>
                      {customer.devices.map((item) => (
                        <ChoiceRow key={item.id} value={item.id} disabled={!!item.open_job_id}>
                          <Smartphone className="size-5 text-muted-foreground" aria-hidden />
                          <span className="flex-1">
                            <span className="block font-medium">{deviceName(item)}</span>
                            <span className="block text-xs text-muted-foreground">{[item.class_name, item.imei].filter(Boolean).join(" · ")}</span>
                          </span>
                          {item.open_job_number && (
                            <span className="flex items-center gap-1.5 text-xs text-warning-ink">
                              <CircleAlert className="size-3.5" aria-hidden /> Already here as {item.open_job_number}
                            </span>
                          )}
                        </ChoiceRow>
                      ))}
                      <ChoiceRow value={NEW}>
                        <Plus className="size-5 text-muted-foreground" aria-hidden />
                        <span className="font-medium">Another phone</span>
                      </ChoiceRow>
                    </RadioGroup>
                    {device && fee > 0 && <div className="mt-5">{feePanel}</div>}
                  </Panel>
                )}
                {addingDevice && (
                  <Panel title="Register the phone">
                    <div className="space-y-6">
                      <div className="grid items-start gap-5 sm:grid-cols-2">
                        <Combobox label="Brand" options={settings.brands} value={values.device.brand} onChange={(brand) => setDevice({ brand })} />
                        <TextField
                          label="Model"
                          value={values.device.model}
                          onChange={(event) => setDevice({ model: event.target.value })}
                          error={errors.model}
                        />
                        <TextField
                          label="Purchase year (optional)"
                          inputMode="numeric"
                          value={values.device.year}
                          onChange={(event) => setDevice({ year: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                          error={errors.purchase_year}
                        />
                        <TextField
                          label="IMEI (optional)"
                          inputMode="numeric"
                          value={values.device.imei}
                          onChange={(event) => setDevice({ imei: event.target.value })}
                          error={errors.imei}
                          hint="Dial *#06# on the phone to see it."
                        />
                      </div>
                      <FieldSet>
                        <FieldLegend variant="label">What is the phone worth?</FieldLegend>
                        <RadioGroup
                          className="grid gap-3 sm:grid-cols-3"
                          value={values.device.classId}
                          onValueChange={(classId) => setDevice({ classId })}
                        >
                          {classes
                            .filter((item) => item.active)
                            .map((item) => (
                              <ChoiceRow key={item.id} value={item.id}>
                                <span>
                                  <span className="block font-medium">{item.description || item.name}</span>
                                  <span className="block text-xs text-muted-foreground">
                                    {item.name}, fee {paise(item.fee_paise)}
                                  </span>
                                </span>
                              </ChoiceRow>
                            ))}
                        </RadioGroup>
                      </FieldSet>
                      {feePanel}
                    </div>
                  </Panel>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <Panel title="What is wrong?">
                  <div className="space-y-5">
                    <Choices
                      label="Problem"
                      options={Object.fromEntries(settings.problems.map((problem) => [problem, problem]))}
                      value={values.problem || null}
                      onChange={(problem) => set({ problem })}
                    />
                    <TextArea
                      label="In the customer's words (optional)"
                      value={values.description}
                      onChange={(event) => set({ description: event.target.value })}
                    />
                    {!!earlier.data?.items.length && (
                      <SelectField
                        label="Coming back after an earlier repair?"
                        value={values.warrantyOf}
                        onChange={(warrantyOf) => set({ warrantyOf })}
                        options={[
                          { value: NONE, label: "No, this is a new problem" },
                          ...earlier.data.items.map((job) => ({
                            value: job.id,
                            label: `Yes, after ${job.number}: ${job.problem}${job.delivered_at ? `, ${fullDate(job.delivered_at)}` : ""}`,
                          })),
                        ]}
                      />
                    )}
                  </div>
                </Panel>
                <Panel title="How does it look now?" description="Photos and notes protect you and the customer if there is a dispute.">
                  <div className="space-y-5">
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                      {settings.photo_sides.map((side) => (
                        <PhotoSlot
                          key={side}
                          side={side}
                          file={values.photos[side]}
                          onChange={(file) => {
                            const { [side]: _, ...rest } = values.photos;
                            set({ photos: file ? { ...rest, [side]: file } : rest });
                          }}
                        />
                      ))}
                    </div>
                    <TextField
                      label="Visible condition"
                      placeholder="Scratches, dents, cracks, or none"
                      value={values.condition}
                      onChange={(event) => set({ condition: event.target.value })}
                    />
                    <FieldSet className="gap-0">
                      <FieldLegend variant="label">Left with the phone</FieldLegend>
                      <div className="flex flex-wrap gap-x-8">
                        {settings.accessories.map((item) => (
                          <CheckRow
                            key={item}
                            checked={values.accessories.includes(item)}
                            onChange={(on) =>
                              set({ accessories: on ? [...values.accessories, item] : values.accessories.filter((other) => other !== item) })
                            }
                          >
                            {item}
                          </CheckRow>
                        ))}
                      </div>
                    </FieldSet>
                  </div>
                </Panel>
                <Panel title="Phone lock (optional)" description="Only needed when the technician has to open the phone. It is erased at delivery.">
                  <PasscodeField value={values.passcode} onChange={(passcode) => set({ passcode })} />
                </Panel>
              </div>
            )}

            {step === 3 && (
              <Panel title="Who repairs it?">
                <div className="space-y-6">
                  <RadioGroup value={values.technicianId || NONE} onValueChange={(id) => set({ technicianId: id === NONE ? "" : id })}>
                    <ChoiceRow value={NONE}>
                      <span className="flex-1">
                        <span className="block font-medium">Service pool</span>
                        <span className="block text-xs text-muted-foreground">The first free technician takes it.</span>
                      </span>
                    </ChoiceRow>
                    {technicians.data?.map((person) => (
                      <ChoiceRow key={person.id} value={person.id}>
                        <span className="flex-1 font-medium">{person.name}</span>
                        <span className="text-xs text-muted-foreground">{person.open_jobs} open</span>
                      </ChoiceRow>
                    ))}
                  </RadioGroup>
                  <Notice error={technicians.error} />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">How urgent?</p>
                    <Choices label="How urgent?" options={priorities} value={values.priority} onChange={(priority) => set({ priority })} />
                  </div>
                  <DatePicker label="Promised date" value={values.promisedAt} onChange={(date) => set({ promisedAt: endOfDay(date) })} />
                </div>
              </Panel>
            )}
          </fieldset>

          <div className="mt-6 space-y-4">
            <Notice error={error} />
            {isUnsure(error) && (
              <p className="text-sm text-muted-foreground">
                Nothing is lost. Press the button again when the connection is back. It is saved only once.
              </p>
            )}
            {missing && !ready && (
              <p role="alert" className="text-sm font-medium text-danger-ink">
                {
                  [
                    "Enter the full mobile number and a name first.",
                    "Choose the phone, and how the fee was paid. UPI and card need the transaction number.",
                    "Choose the problem and describe the condition first.",
                    "",
                  ][step]
                }
              </p>
            )}
            <div className="flex justify-between gap-3">
              {step > 0 ? (
                <Button size="lg" variant="ghost" disabled={locked} onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" size="lg" busy={saving}>
                {isUnsure(error) ? "Try again" : step === steps.length - 1 ? "Receive phone" : "Continue"}
              </Button>
            </div>
          </div>
        </form>
        <aside className="sticky top-24 hidden lg:block" aria-label="Job card so far">
          <Ticket rows={rows} />
        </aside>
      </div>
    </>
  );
}

export function ReceivePhone() {
  const shop = useSettings();
  const repair = useRepairSettings();
  const classes = useDeviceClasses();
  return (
    <Loaded query={shop}>
      {({ mobile_digits }) => (
        <Loaded query={repair}>
          {(settings) => (
            <Loaded query={classes}>{(list) => <ReceiveForm mobileDigits={mobile_digits} settings={settings} classes={list} />}</Loaded>
          )}
        </Loaded>
      )}
    </Loaded>
  );
}
