import {
  BarChart3,
  Boxes,
  CalendarClock,
  ChevronRight,
  CircleCheckBig,
  ClipboardList,
  HardHat,
  Hourglass,
  PackageCheck,
  PartyPopper,
  Smartphone,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Donut, Figure, Figures, Hero, HeroAction, More } from "@/components/figures";
import { EmptyState, IconTile, Panel, Person, Status } from "@/components/kit";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFormat } from "@/lib/format";
import { hues, type Hue } from "@/lib/hues";
import { jobStatus, paymentModes, pipeline, type JobRow, type JobStatus, type PaymentMode } from "@/lib/job";

export type Period = "daily" | "weekly" | "monthly";
export type DashboardData = {
  receivedToday: number;
  receivedYesterday: number;
  deliveredToday: number;
  underRepair: number;
  ready: number;
  stages: Partial<Record<JobStatus, { count: number; late: number }>>;
  collection: Record<Period, { label: string; amount: number }[]>;
  todayByMode: Record<PaymentMode, number>;
  /** Finished phones that are not fully paid. */
  pending: JobRow[];
  pendingTotal: number;
  technicians: { name: string; open: number; finished: number; days: number | null; returned: number }[];
  /** Left out while the shop has no stock module. */
  lowStock?: { part: string; left: number; limit: number }[];
  results?: { label: string; revenue: number; profit: number }[];
  activity: { at: string; who: string; text: string }[];
};

/** Without a path, the numbers are shown but lead nowhere. */
type Paths = Partial<Record<"jobs" | "payments" | "inventory" | "technicians" | "reports", string>>;

const lift =
  "transition hover:-translate-y-0.5 hover:border-ring/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** Where all open phones are right now, in the order a repair goes. */
function Pipeline({ stages, jobsPath }: { stages: DashboardData["stages"]; jobsPath?: string }) {
  const count = (status: JobStatus) => stages[status]?.count ?? 0;
  const open = pipeline.reduce((sum, status) => sum + count(status), 0);
  return (
    <Panel
      title="Repair pipeline"
      description="Every phone in the shop, by the step it is at."
      action={
        <span className="text-sm text-muted-foreground">
          <strong className="text-lg font-bold text-foreground">{open}</strong> open
        </span>
      }
      className="lg:col-span-2"
    >
      <div className="mb-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        {pipeline.filter(count).map((status) => (
          <span key={status} className={hues[jobStatus[status].hue].solid} style={{ flexGrow: count(status) }} />
        ))}
      </div>
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {pipeline.map((status) => {
          const late = stages[status]?.late ?? 0;
          const { label, icon, hue } = jobStatus[status];
          const box = "flex h-full items-center gap-3 rounded-xl border p-3";
          const inside = (
            <>
              <IconTile icon={icon} hue={hue} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-xl leading-tight font-bold tracking-tight">{count(status)}</span>
                  {late > 0 && (
                    <span className="rounded-full bg-danger-soft px-2 py-0.5 text-[11px] font-semibold text-danger-ink">
                      {late} late
                    </span>
                  )}
                </span>
                <span className="block text-xs font-medium text-muted-foreground">{label}</span>
              </span>
            </>
          );
          return (
            <li key={status}>
              {jobsPath ? (
                <Link to={`${jobsPath}?status=${status}`} className={`${box} ${lift}`}>
                  {inside}
                </Link>
              ) : (
                <div className={box}>{inside}</div>
              )}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

/** What somebody in the shop should act on today, most urgent first. */
function Attention({ data, jobsPath }: { data: DashboardData; jobsPath?: string }) {
  const { money } = useFormat();
  const count = (status: JobStatus) => data.stages[status]?.count ?? 0;
  const late = Object.values(data.stages).reduce((sum, stage) => sum + stage.late, 0);
  const items: { label: string; note: string; value: string | number; icon: LucideIcon; hue: Hue; filter: string }[] = [
    { label: "Late repairs", note: "Past the promised date", value: late, icon: CalendarClock, hue: "pink" as const, filter: "LATE" },
    { label: "Quotes to send", note: "The technician is finished", value: count("ESTIMATED"), icon: ClipboardList, hue: "amber" as const, filter: "ESTIMATED" },
    { label: "Waiting for an answer", note: "The customer has the quote", value: count("AWAITING_APPROVAL"), icon: Hourglass, hue: "orange" as const, filter: "AWAITING_APPROVAL" },
    { label: "Ready to collect", note: "Tell the customer", value: data.ready, icon: PackageCheck, hue: "green" as const, filter: "READY" },
    { label: "Money due", note: "Finished, not fully paid", value: data.pendingTotal && money(data.pendingTotal), icon: Wallet, hue: "violet" as const, filter: "UNPAID" },
  ].filter((item) => item.value);
  return (
    <Panel title="Needs attention" flush>
      {items.length ? (
        <ul className="divide-y">
          {items.map(({ label, note, value, icon, hue, filter }) => {
            const inside = (
              <>
                <IconTile icon={icon} hue={hue} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{label}</span>
                  <span className="block text-xs text-muted-foreground">{note}</span>
                </span>
                <span className="text-lg font-bold tracking-tight tabular-nums">{value}</span>
              </>
            );
            return (
              <li key={label}>
                {jobsPath ? (
                  <Link to={`${jobsPath}?status=${filter}`} className="flex items-center gap-3 px-5 py-3 hover:bg-muted">
                    {inside}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-5 py-3">{inside}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={PartyPopper} title="Nothing is waiting">
          Late phones, quotes to send and unpaid repairs appear here.
        </EmptyState>
      )}
    </Panel>
  );
}

function Collection({ collection }: { collection: DashboardData["collection"] }) {
  const [period, setPeriod] = useState<Period>("daily");
  const { money, moneyShort } = useFormat();
  const data = collection[period];
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  const spans: Record<Period, string> = {
    daily: `last ${data.length} days`,
    weekly: `last ${data.length} weeks`,
    monthly: `last ${data.length} months`,
  };
  return (
    <Panel
      title="Money collected"
      action={
        <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <TabsList aria-label="Period">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
        </Tabs>
      }
      className="lg:col-span-2"
    >
      <p className="mb-4 text-muted-foreground">
        <strong className="text-lg font-semibold tracking-tight text-foreground">{money(total)}</strong> in the{" "}
        {spans[period]}
      </p>
      <ChartContainer config={{ amount: { label: "Collected", color: "var(--chart-1)" } }} className="aspect-auto h-72 w-full">
        <AreaChart data={data} accessibilityLayer margin={{ left: 0, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="collection" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={12} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={moneyShort}
            tickCount={5}
            domain={[0, (top: number) => Math.max(top, 100)]}
          />
          <ChartTooltip content={<ChartTooltipContent formatter={(value) => money(Number(value))} />} />
          <Area
            dataKey="amount"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            fill="url(#collection)"
            activeDot={{ r: 5, stroke: "var(--card)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
    </Panel>
  );
}

const modeColors: Record<PaymentMode, string> = { CASH: "var(--chart-1)", UPI: "var(--chart-2)", CARD: "var(--chart-3)" };

function PaymentSplit({ today }: { today: DashboardData["todayByMode"] }) {
  const { money } = useFormat();
  const modes = Object.entries(today) as [PaymentMode, number][];
  return (
    <Panel title="Today by payment mode" description="Drawer and account totals.">
      <Donut
        total={money(modes.reduce((sum, [, amount]) => sum + amount, 0))}
        caption="collected"
        show={money}
        slices={modes.map(([mode, value]) => ({ label: paymentModes[mode], value, color: modeColors[mode] }))}
      />
    </Panel>
  );
}

export function RevenueChart({ results, className = "h-60" }: { results: NonNullable<DashboardData["results"]>; className?: string }) {
  const { money, moneyShort } = useFormat();
  return (
    <ChartContainer
      config={{
        revenue: { label: "Revenue", color: "var(--chart-1)" },
        profit: { label: "Gross profit", color: "var(--chart-3)" },
      }}
      className={`aspect-auto w-full ${className}`}
    >
      <BarChart data={results} accessibilityLayer barGap={2} margin={{ left: 0, right: 0, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={moneyShort} tickCount={5} />
        <ChartTooltip
          cursor={{ fill: "var(--muted)" }}
          content={
            <ChartTooltipContent
              formatter={(value, name) => (
                <span className="flex w-full justify-between gap-4">
                  <span className="text-muted-foreground">{name === "revenue" ? "Revenue" : "Gross profit"}</span>
                  <span className="font-medium tabular-nums">{money(Number(value))}</span>
                </span>
              )}
            />
          }
        />
        <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
}

function Technicians({ people, path }: { people: DashboardData["technicians"]; path?: string }) {
  return (
    <Panel title="Team performance" description="This month's workload and turnaround" flush className="lg:col-span-2" action={path && <More to={path}>All</More>}>
      {people.length ? (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Technician</TableHead>
              <TableHead className="text-right">Open now</TableHead>
              <TableHead className="text-right">Finished</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Avg. turnaround</TableHead>
              <TableHead className="text-right">Warranty returns</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow key={person.name}>
                <TableCell>
                  <span className="flex items-center gap-3 font-medium">
                    <Person name={person.name} />
                    {person.name}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">{person.open}</TableCell>
                <TableCell className="text-right tabular-nums">{person.finished}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{person.days?.toFixed(1) ?? "–"}</TableCell>
                <TableCell className="text-right tabular-nums">{person.returned}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState icon={HardHat} title="No repairs this month yet">
          Open and finished work of each technician appears here.
        </EmptyState>
      )}
    </Panel>
  );
}

function Due({ jobs, total, paths }: { jobs: JobRow[]; total: number; paths: Paths }) {
  const { money } = useFormat();
  return (
    <Panel
      title="Unpaid balances"
      description={total ? `${money(total)} outstanding` : undefined}
      flush
      action={paths.jobs && <More to={`${paths.jobs}?status=UNPAID`}>All</More>}
    >
      {jobs.length ? (
        <ul className="divide-y">
          {jobs.map((job) => {
            const inside = (
              <>
                <Person name={job.customer.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{job.customer.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {job.number} · {job.device}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{money(job.due ?? 0)}</span>
              </>
            );
            return (
              <li key={job.id}>
                {paths.jobs ? (
                  <Link to={`${paths.jobs}/${job.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-muted">
                    {inside}
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-5 py-3">{inside}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={CircleCheckBig} title="No unpaid balances" />
      )}
    </Panel>
  );
}

function Activity({ entries }: { entries: DashboardData["activity"] }) {
  const { dateTime } = useFormat();
  return (
    <Panel title="Recent repair updates" flush className="lg:col-span-2">
      {entries.length ? (
        <ul className="divide-y">
          {entries.slice(0, 7).map((entry, index) => (
            <li key={index} className="flex items-center gap-3 px-5 py-3">
              <Person name={entry.who} />
              <span className="min-w-0 flex-1">
                <span className="font-medium">{entry.who}</span> {entry.text}
              </span>
              <time className="shrink-0 text-xs text-muted-foreground">{dateTime(entry.at)}</time>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Smartphone} title="No repairs yet">
          Every step of a repair appears here with the name of who did it.
        </EmptyState>
      )}
    </Panel>
  );
}

function LowStock({ parts, path }: { parts: NonNullable<DashboardData["lowStock"]>; path?: string }) {
  return (
    <Panel title="Low stock" flush action={path && <More to={path}>Inventory</More>}>
      {parts.length ? (
        <ul className="divide-y">
          {parts.map((item) => (
            <li key={item.part} className="flex items-center gap-3 px-5 py-3">
              <IconTile icon={Boxes} hue={item.left ? "amber" : "pink"} />
              <span className="min-w-0 flex-1 truncate">{item.part}</span>
              <Status tone={item.left ? "warning" : "danger"}>{item.left ? `${item.left} left` : "None left"}</Status>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Boxes} title="All stock levels healthy" />
      )}
    </Panel>
  );
}

export function OwnerDashboard({
  name,
  data,
  paths,
  actions,
  children,
}: {
  name: string;
  data: DashboardData;
  paths: Paths;
  actions?: ReactNode;
  /** More panels at the end. */
  children?: ReactNode;
}) {
  const { money, longDate } = useFormat();
  const today = Object.values(data.todayByMode).reduce((sum, amount) => sum + amount, 0);
  const change = data.receivedToday - data.receivedYesterday;
  return (
    <>
      <Hero title={`Hello, ${name}`} text={longDate(new Date().toISOString())}>
        {actions}
        {paths.jobs && (
          <HeroAction to={paths.jobs} icon={ClipboardList} main={!actions}>
            All jobs
          </HeroAction>
        )}
        {paths.reports && (
          <HeroAction to={paths.reports} icon={BarChart3}>
            Reports
          </HeroAction>
        )}
      </Hero>
      <div className="space-y-6">
        <Figures>
          <Figure label="Collected today" value={money(today)} note="Cash, UPI and card" icon={Wallet} to={paths.payments} hue="green" trend={data.collection.daily.slice(-7).map((day) => day.amount)} />
          <Figure
            label="Received today"
            value={data.receivedToday}
            note={change === 0 ? "Same as yesterday" : `${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than yesterday`}
            change={change}
            icon={Smartphone}
            hue="blue"
            to={paths.jobs}
          />
          <Figure label="Under repair" value={data.underRepair} note="From inspection to testing" icon={Wrench} hue="violet" to={paths.jobs} />
          <Figure
            label="Ready to collect"
            value={data.ready}
            note={`${data.deliveredToday} delivered today`}
            icon={PackageCheck}
            hue="orange"
            to={paths.jobs && `${paths.jobs}?status=READY`}
          />
        </Figures>

        <div className="grid gap-6 lg:grid-cols-3">
          <Pipeline stages={data.stages} jobsPath={paths.jobs} />
          <Attention data={data} jobsPath={paths.jobs} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Collection collection={data.collection} />
          <PaymentSplit today={data.todayByMode} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Technicians people={data.technicians} path={paths.technicians} />
          <Due jobs={data.pending} total={data.pendingTotal} paths={paths} />
        </div>

        {data.results && (
          <Panel
            title="Revenue & gross profit"
            description="Revenue excluding tax minus cost of parts used."
            action={paths.reports && <More to={paths.reports}>Reports</More>}
          >
            <RevenueChart results={data.results} />
          </Panel>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-3">
          <Activity entries={data.activity} />
          {data.lowStock && <LowStock parts={data.lowStock} path={paths.inventory} />}
          {children}
        </div>
      </div>
    </>
  );
}
