import { useQuery } from "@tanstack/react-query";
import {
  CalendarClock,
  ChevronRight,
  ClipboardList,
  HandHelping,
  Hourglass,
  Inbox,
  PackageCheck,
  Plus,
  Search,
  Smartphone,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { call } from "@/api-client/index.ts";
import { QuickAction } from "@/components/Action";
import { Figure, Figures, Hero, HeroAction, More } from "@/components/figures";
import { JobState, PromisedDate } from "@/components/job";
import { Button, EmptyState, HueBadge, IconTile, Loaded, PageTitle, Panel, Person, RowsSkeleton } from "@/components/kit";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useFormat } from "@/lib/format";
import type { Hue } from "@/lib/hues";
import { REFRESH, deviceName, paths, useJobs, type JobRow } from "@/lib/live";
import { api, useCan, useMe } from "@/lib/session";

/* First pages of the people who work with the phones. */

const accept = (job: JobRow) => () =>
  call(api.POST("/api/v1/handovers/{handover_id}/accept", { params: { path: { handover_id: job.pending_handover!.id } }, body: {} }));

function Rows({ jobs, value, empty }: { jobs: JobRow[]; value?: (job: JobRow) => ReactNode; empty: string }) {
  if (!jobs.length) return <EmptyState icon={Inbox} title={empty} />;
  return (
    <ul className="divide-y">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link to={`${paths.jobs}/${job.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-muted">
            {job.customer && <Person name={job.customer.name} />}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{job.customer?.name ?? deviceName(job.device)}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {job.number} · {job.customer ? deviceName(job.device) : job.problem}
              </span>
            </span>
            {value && <span className="text-sm font-medium tabular-nums">{value(job)}</span>}
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Queue({ title, hint, query, status, value, icon, hue }: { icon: LucideIcon; hue: Hue; title: string; hint: string; query: ReturnType<typeof useJobs>; status: string; value?: (job: JobRow) => ReactNode }) {
  const total = query.data?.total ?? 0;
  return (
    <Panel title={title} description={hint} flush action={<HueBadge hue={hue} icon={icon}>{total}</HueBadge>}>
      <Loaded query={query}>{(data) => <Rows jobs={data.items.slice(0, 6)} value={value} empty="Nothing waiting" />}</Loaded>
      {total > 6 && (
        <div className="border-t px-3 py-2">
          <More to={`${paths.jobs}?status=${status}`}>{`All ${total}`}</More>
        </div>
      )}
    </Panel>
  );
}

/** Phones that wait for this person to take them. */
function Incoming() {
  const handovers = useQuery({ queryKey: ["handovers"], queryFn: () => call(api.GET("/api/v1/handovers")), refetchInterval: REFRESH });
  if (!handovers.data?.length) return null;
  return (
    <Panel
      title={`Waiting for you to accept (${handovers.data.length})`}
      description="Accept a phone only when it is in your hand. From then on you are responsible for it."
      flush
    >
      <ul className="divide-y">
        {handovers.data.map((job) => (
          <li key={job.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
            <IconTile icon={HandHelping} hue="violet" />
            <span className="min-w-0 flex-1">
              <Link to={`${paths.jobs}/${job.id}`} className="block font-medium hover:underline">
                {job.number} · {deviceName(job.device)}
              </Link>
              <span className="block text-xs text-muted-foreground">
                From {job.pending_handover?.sender?.name ?? "the counter"}
                {job.pending_handover?.note && `: ${job.pending_handover.note}`}
              </span>
            </span>
            <QuickAction variant="outline" label="I have it" message="You now have this phone." run={accept(job)} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ReceptionDesk() {
  const me = useMe();
  const can = useCan();
  const { paise, longDate } = useFormat();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const desk = useQuery({ queryKey: ["desk"], queryFn: () => call(api.GET("/api/v1/desk")), refetchInterval: REFRESH });
  const ready = useJobs({ show: "ALL", status: "READY" });
  const quotes = useJobs({ show: "ALL", status: "ESTIMATED" });
  const waiting = useJobs({ show: "ALL", status: "AWAITING_APPROVAL" });
  const late = useJobs({ show: "LATE" });
  const start = (event: FormEvent) => {
    event.preventDefault();
    void navigate(`${paths.receive}?mobile=${encodeURIComponent(mobile)}`);
  };
  const collected = (modes: Record<string, number>) => paise(Object.values(modes).reduce((sum, amount) => sum + amount, 0));
  return (
    <>
      <PageTitle description={longDate(new Date().toISOString())}>Hello, {me.name}</PageTitle>
      <div className="space-y-6">
        {can("job.receive") && (
          <section className="grid gap-6 rounded-3xl bg-hero p-6 text-white shadow-raised md:grid-cols-[1fr_auto] md:items-center md:p-8">
            <form onSubmit={start}>
              <h2 className="text-xl font-semibold tracking-tight">Customer at the counter?</h2>
              <p className="mt-1 text-sm text-white/80">Start with their mobile number. We look up the rest.</p>
              <div className="mt-5 flex max-w-lg flex-wrap gap-3">
                <InputGroup className="h-12 min-w-56 flex-1 border-transparent bg-white text-slate-900 dark:bg-white">
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="tel"
                    inputMode="numeric"
                    aria-label="Customer's mobile number"
                    placeholder="Mobile number"
                    className="text-base placeholder:text-slate-500"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                  />
                </InputGroup>
                <Button type="submit" size="lg" className="bg-white text-slate-900 hover:bg-white/90">
                  <Plus /> Receive new phone
                </Button>
              </div>
            </form>
            {desk.data && (
              <dl className="border-white/15 md:border-l md:pl-8">
                <dt className="text-sm text-white/80">{can("finance.view") ? "Collected today" : "You collected today"}</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight">{collected(desk.data.collected_today_paise)}</dd>
              </dl>
            )}
          </section>
        )}
        <Incoming />
        <Loaded query={desk}>
          {(now) => (
            <Figures>
              <Figure label="Open phones" value={now.open} note={`${now.received_today} received today`} icon={Smartphone} hue="blue" to={`${paths.jobs}?status=OPEN`} />
              <Figure label="Ready to collect" value={now.ready} note={`${now.delivered_today} delivered today`} icon={PackageCheck} hue="green" to={`${paths.jobs}?status=READY`} />
              <Figure label="Late" value={now.late} note="Past the promised date" icon={CalendarClock} hue="pink" to={`${paths.jobs}?status=LATE`} />
              <Figure label="Not fully paid" value={now.unpaid} note="Finished repairs" icon={Wallet} hue="violet" to={`${paths.jobs}?status=UNPAID`} />
            </Figures>
          )}
        </Loaded>
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <Queue
            icon={PackageCheck}
            hue="green"
            title="Ready to collect"
            hint="Take payment, then hand over."
            query={ready}
            status="READY"
            value={(job) => (job.due_paise && job.due_paise > 0 ? paise(job.due_paise) : "Paid")}
          />
          <Queue icon={ClipboardList} hue="amber" title="Prices to send" hint="Inspection is finished." query={quotes} status="ESTIMATED" />
          <Queue icon={Hourglass} hue="orange" title="Waiting for an answer" hint="The customer has the price." query={waiting} status="AWAITING_APPROVAL" />
        </div>
        <Panel title={`Late (${late.data?.total ?? 0})`} description="Past the date you promised. Call before they do." flush action={<More to={`${paths.jobs}?status=LATE`}>All</More>}>
          <Loaded query={late}>
            {(data) => (
              <Rows
                jobs={data.items.slice(0, 8)}
                empty="Nothing is late"
                value={(job) => (
                  <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                    <span className="hidden sm:inline">
                      <JobState status={job.status} />
                    </span>
                    <PromisedDate at={job.promised_at} late={job.late} />
                  </span>
                )}
              />
            )}
          </Loaded>
        </Panel>
      </div>
    </>
  );
}

export function TechnicianBench() {
  const me = useMe();
  const { longDate } = useFormat();
  const mine = useJobs({ show: "MINE" });
  const pool = useJobs({ show: "POOL" });
  return (
    <>
      <Hero title={`Hello, ${me.name}`} text={longDate(new Date().toISOString())}>
        <HeroAction to={paths.jobs} icon={ClipboardList} main>
          My work
        </HeroAction>
      </Hero>
      <div className="space-y-6">
        <Incoming />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Panel title={`My work (${mine.data?.total ?? 0})`} description="Most urgent first." flush>
            <Loaded query={mine}>{(data) => <Rows jobs={data.items} empty="No phone with you" value={(job) => <JobState status={job.status} />} />}</Loaded>
          </Panel>
          <Panel title={`Free phones (${pool.data?.total ?? 0})`} description="Take one from the counter, then accept it here." flush>
            <Loaded query={pool} skeleton={<RowsSkeleton />}>
              {(data) =>
                data.items.length ? (
                  <ul className="divide-y">
                    {data.items.map((job) => (
                      <li key={job.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                        <IconTile icon={Wrench} hue="sky" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium">{deviceName(job.device)}</span>
                          <span className="block text-xs text-muted-foreground">
                            {job.number} · {job.problem}
                          </span>
                        </span>
                        {job.pending_handover && <QuickAction variant="outline" label="I take it" message="You now have this phone." run={accept(job)} />}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState icon={Inbox} title="No free phones" />
                )
              }
            </Loaded>
          </Panel>
        </div>
      </div>
    </>
  );
}
