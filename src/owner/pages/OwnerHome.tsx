import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR, useOwnerStore } from "../store";
import type { RepairStatus } from "../types";

type DateRangeKey = "Today" | "7 Days" | "30 Days" | "Custom";
type ChartTypeKey = "Line" | "Bar";

const servicingSeriesByRange: Record<
  DateRangeKey,
  { label: string; bookings: number; ongoing: number; completed: number }[]
> = {
  Today: [
    { label: "9 AM", bookings: 2, ongoing: 1, completed: 0 },
    { label: "11 AM", bookings: 4, ongoing: 2, completed: 1 },
    { label: "1 PM", bookings: 5, ongoing: 3, completed: 1 },
    { label: "3 PM", bookings: 6, ongoing: 3, completed: 2 },
    { label: "5 PM", bookings: 7, ongoing: 3, completed: 3 },
  ],
  "7 Days": [
    { label: "Mon", bookings: 8, ongoing: 4, completed: 3 },
    { label: "Tue", bookings: 10, ongoing: 5, completed: 4 },
    { label: "Wed", bookings: 12, ongoing: 4, completed: 7 },
    { label: "Thu", bookings: 9, ongoing: 3, completed: 5 },
    { label: "Fri", bookings: 14, ongoing: 5, completed: 8 },
    { label: "Sat", bookings: 16, ongoing: 6, completed: 9 },
    { label: "Sun", bookings: 7, ongoing: 3, completed: 3 },
  ],
  "30 Days": [
    { label: "Wk 1", bookings: 42, ongoing: 14, completed: 25 },
    { label: "Wk 2", bookings: 48, ongoing: 16, completed: 29 },
    { label: "Wk 3", bookings: 45, ongoing: 12, completed: 30 },
    { label: "Wk 4", bookings: 54, ongoing: 15, completed: 36 },
  ],
  Custom: [
    { label: "Dec 20", bookings: 11, ongoing: 4, completed: 6 },
    { label: "Dec 24", bookings: 15, ongoing: 5, completed: 9 },
    { label: "Dec 28", bookings: 13, ongoing: 4, completed: 8 },
    { label: "Dec 30", bookings: 7, ongoing: 3, completed: 3 },
  ],
};

const ALL_STATUSES: RepairStatus[] = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "In Progress",
  "Waiting for Customer",
  "Completed",
  "Delivered",
  "Cancelled",
];

const STATUS_COLORS: Record<RepairStatus, string> = {
  Received: "#60A5FA",
  Diagnosing: "#A78BFA",
  "Waiting for Parts": "#F59E0B",
  "In Progress": "#3B82F6",
  "Waiting for Customer": "#FB7185",
  Completed: "#10B981",
  Delivered: "#CBD5E1",
  Cancelled: "#71717A",
};

export function OwnerHome() {
  const store = useOwnerStore();
  const navigate = useNavigate();
  const [range, setRange] = useState<DateRangeKey>("7 Days");
  const [chartType, setChartType] = useState<ChartTypeKey>("Line");
  const [customFrom, setCustomFrom] = useState("2026-12-20");
  const [customTo, setCustomTo] = useState("2026-12-30");

  const todayIncome = store.finance
    .filter((f) => f.type === "Income" && f.date === "2026-12-30")
    .reduce((s, f) => s + f.amount, 0);

  const pendingRepairs = store.repairs.filter(
    (r) => !["Completed", "Delivered", "Cancelled"].includes(r.status),
  ).length;
  const completedRepairs = store.repairs.filter(
    (r) => r.status === "Completed" || r.status === "Delivered",
  ).length;

  const kpis = [
    {
      title: "Today's Revenue",
      value: formatINR(todayIncome),
      change: "+12.4%",
      up: true,
      icon: DollarSign,
      to: "/finance",
      spark: [40, 52, 48, 65, 74, 88],
    },
    {
      title: "Total Repair Jobs",
      value: String(store.repairs.length),
      change: "+4.2%",
      up: true,
      icon: Wrench,
      to: "/repairs",
      spark: [12, 14, 13, 16, 18, 21],
    },
    {
      title: "Pending Repairs",
      value: String(pendingRepairs),
      change: "-2.1%",
      up: false,
      icon: Clock,
      to: "/repairs?status=In%20Progress",
      spark: [8, 7, 9, 6, 5, 4],
    },
    {
      title: "Completed Repairs",
      value: String(completedRepairs),
      change: "+15.0%",
      up: true,
      icon: CheckCircle2,
      to: "/repairs?status=Completed",
      spark: [5, 7, 8, 10, 11, 14],
    },
  ];

  const statusData = ALL_STATUSES.map((s) => ({
    name: s,
    value: store.repairs.filter((r) => r.status === s).length,
    color: STATUS_COLORS[s],
  })).filter((d) => d.value > 0);

  const totalJobs = store.repairs.length || 1;
  const technicians = store.employees.filter((e) => e.role === "TECHNICIAN");
  const lowStockItems = store.products.filter((p) => p.stock <= p.minStock);
  const pendingApprovals = store.approvals.filter((a) => a.status === "Pending").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Owner Business Intelligence</h1>
          <p className="text-xs text-[#94A3B8]">
            SUMIT MOBILE • Real-time operational & financial command center (Demo dataset active)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/reports"
            className="rounded-md border border-[#334155] bg-[#1E293B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white"
          >
            Export Reports
          </Link>
          <Link
            to="/pos"
            className="rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
          >
            Open POS
          </Link>
        </div>
      </div>

      {/* A. 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.title}
              onClick={() => navigate(kpi.to)}
              className="text-left rounded-lg border border-[#334155] bg-[#1E293B] p-3 hover:border-[#3B82F6]/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#94A3B8]">{kpi.title}</span>
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F172A] border border-[#334155] text-[#3B82F6]">
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl font-bold text-[#F8FAFC]">{kpi.value}</span>
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${kpi.up ? "text-emerald-400" : "text-amber-400"
                    }`}
                >
                  {kpi.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {kpi.change}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* B. Servicing Overview & C. Repair Status Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-[14px] border border-[#334155] bg-[#1E293B] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">Servicing Overview</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-0.5 rounded border border-[#334155] bg-[#0F172A] p-0.5">
                {(["Line", "Bar"] as ChartTypeKey[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${chartType === type
                      ? "bg-[#3B82F6] text-[#F8FAFC]"
                      : "text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                {(["Today", "7 Days", "30 Days", "Custom"] as DateRangeKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setRange(key)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${range === key
                      ? "border-[#3B82F6]/60 bg-[#3B82F6]/20 text-[#3B82F6]"
                      : "border-[#334155] bg-[#0F172A] text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {range === "Custom" && (
            <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded border border-[#334155] bg-[#0F172A] px-2 py-1 text-[#F8FAFC]"
              />
              <span className="text-[#94A3B8]">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded border border-[#334155] bg-[#0F172A] px-2 py-1 text-[#F8FAFC]"
              />
            </div>
          )}

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "Line" ? (
                <AreaChart data={servicingSeriesByRange[range]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: "#334155" }} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: "#334155" }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 text-xs shadow-lg">
                          <div className="mb-1.5 font-medium text-[#F8FAFC]">{label}</div>
                          <div className="space-y-1">
                            {payload.map((entry) => (
                              <div key={entry.name} className="flex items-center justify-between gap-4">
                                <span className="flex items-center gap-1.5 text-[#94A3B8]">
                                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                  {entry.name}
                                </span>
                                <span className="font-medium text-[#F8FAFC]">{entry.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    name="Total Bookings"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    fill="#3B82F6"
                    fillOpacity={0.12}
                    dot={{ r: 3, fill: "#3B82F6", strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: "#3B82F6", stroke: "#1E293B", strokeWidth: 1.5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ongoing"
                    name="Ongoing Services"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fill="#F59E0B"
                    fillOpacity={0.1}
                    dot={{ r: 3, fill: "#F59E0B", strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: "#F59E0B", stroke: "#1E293B", strokeWidth: 1.5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed Services"
                    stroke="#22C55E"
                    strokeWidth={2}
                    fill="#22C55E"
                    fillOpacity={0.1}
                    dot={{ r: 3, fill: "#22C55E", strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: "#22C55E", stroke: "#1E293B", strokeWidth: 1.5 }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={servicingSeriesByRange[range]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: "#334155" }} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: "#334155" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      borderColor: "#334155",
                      color: "#F8FAFC",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="bookings" name="Total Bookings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ongoing" name="Ongoing Services" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Completed Services" fill="#22C55E" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-5 border-t border-[#334155] pt-3 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" /> Total Bookings
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Ongoing Services
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" /> Completed Services
            </span>
          </div>
        </div>

        {/* C. Repair Status Overview */}
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 flex flex-col">
          <h2 className="text-sm font-semibold text-white">Repair Status Overview</h2>
          <p className="text-xs text-[#94A3B8] mb-2">Live distribution across {store.repairs.length} jobs</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  className="cursor-pointer"
                  onClick={(entry: { name?: string; payload?: { name?: string } }) => {
                    const statusName = entry?.name || entry?.payload?.name;
                    if (statusName) {
                      navigate(`/repairs?status=${encodeURIComponent(statusName)}`);
                    }
                  }}
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => navigate(`/repairs?status=${encodeURIComponent(entry.name)}`)}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1E293B",
                    borderColor: "#334155",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1 overflow-y-auto">
            {statusData.map((s) => (
              <button
                key={s.name}
                onClick={() => navigate(`/repairs?status=${encodeURIComponent(s.name)}`)}
                className="w-full flex items-center justify-between text-xs rounded px-1.5 py-1 hover:bg-[#0F172A] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-[#CBD5E1]">{s.name}</span>
                </div>
                <span className="font-medium text-white">
                  {s.value} ({Math.round((s.value / totalJobs) * 100)}%)
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* D. Recent Repair Jobs & E. Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Recent Repair Jobs</h2>
            <Link to="/repairs" className="text-xs text-[#3B82F6] hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#334155] text-[#94A3B8]">
                  <th className="pb-2 font-medium">Job ID</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Device</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Est. Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]">
                {store.repairs.slice(0, 5).map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => navigate(`/repairs/${r.id}`)}
                    className="hover:bg-[#0F172A] cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 font-medium text-[#3B82F6]">{r.id}</td>
                    <td className="py-2.5 text-white">{r.customerName}</td>
                    <td className="py-2.5 text-[#CBD5E1]">{r.model}</td>
                    <td className="py-2.5">
                      <span className="rounded bg-[#1E293B] border border-[#334155] px-2 py-0.5 text-[11px] text-white">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right text-white">{formatINR(r.estimatedCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Recent Transactions</h2>
            <Link to="/finance" className="text-xs text-[#3B82F6] hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#334155] text-[#94A3B8]">
                  <th className="pb-2 font-medium">ID</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Method</th>
                  <th className="pb-2 font-medium text-right">Amount</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]">
                {store.finance.slice(0, 5).map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => navigate(`/finance/transactions/${f.id}`)}
                    className="hover:bg-[#0F172A] cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 font-medium text-[#3B82F6]">{f.id}</td>
                    <td className="py-2.5 text-white">{f.category}</td>
                    <td className="py-2.5 text-[#94A3B8]">{f.method}</td>
                    <td className={`py-2.5 text-right font-medium ${f.type === "Expense" ? "text-rose-400" : "text-emerald-400"}`}>
                      {f.type === "Expense" ? "-" : "+"}
                      {formatINR(f.amount)}
                    </td>
                    <td className="py-2.5 text-right text-[#CBD5E1]">{f.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* F. Employee Performance, G. Low Stock Alerts, H. Business Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Technician Performance</h2>
            <Link to="/owner/employees" className="text-xs text-[#3B82F6] hover:underline">
              Details
            </Link>
          </div>
          <div className="space-y-3">
            {technicians.map((t) => {
              const rate = t.assignedJobs ? Math.round((t.completedJobs / t.assignedJobs) * 100) : 0;
              return (
                <Link
                  key={t.id}
                  to={`/owner/employees/${t.id}`}
                  className="block w-full text-left rounded-md border border-[#334155] bg-[#1E293B] p-2.5 hover:border-[#3B82F6]/60 hover:bg-[#0F172A] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{t.name}</span>
                    <span className="text-[#3B82F6] font-semibold">{rate}% completion</span>
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] text-[#94A3B8]">
                    <span>Assigned: {t.assignedJobs}</span>
                    <span>Completed: {t.completedJobs}</span>
                    <span>Pending: {t.assignedJobs - t.completedJobs}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Low Stock Alerts</h2>
            <Link to="/inventory?filter=low" className="text-xs text-[#3B82F6] hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2.5">
            {lowStockItems.map((p) => (
              <Link
                key={p.id}
                to={p.stock === 0 ? "/inventory?filter=out" : "/inventory?filter=low"}
                className="flex items-center justify-between rounded-md border border-[#334155] bg-[#1E293B] p-2.5 text-xs hover:border-[#3B82F6]/60 hover:bg-[#0F172A] transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-medium text-white">{p.name}</div>
                  <div className="text-[11px] text-[#94A3B8]">{p.sku}</div>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${p.stock === 0 ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"
                    }`}
                >
                  {p.stock} / {p.minStock}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
          <h2 className="text-sm font-semibold text-white mb-3">Business Alerts</h2>
          <div className="space-y-2 text-xs">
            <Link to="/approvals" className="flex items-center justify-between rounded-md border border-[#3B82F6]/40 bg-[#3B82F6]/10 p-2.5 text-[#3B82F6]">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> Pending Owner Approvals
              </span>
              <span className="font-bold">{pendingApprovals}</span>
            </Link>
            <Link to="/repairs?status=Waiting%20for%20Parts" className="flex items-center justify-between rounded-md border border-[#334155] bg-[#1E293B] p-2.5 text-[#CBD5E1]">
              <span>Repairs Waiting for Parts</span>
              <span className="font-semibold text-white">
                {store.repairs.filter((r) => r.status === "Waiting for Parts").length}
              </span>
            </Link>
            <Link to="/finance" className="flex items-center justify-between rounded-md border border-[#334155] bg-[#1E293B] p-2.5 text-[#CBD5E1]">
              <span>Customer Outstanding Receivables</span>
              <span className="font-semibold text-white">
                {formatINR(store.customers.reduce((s, c) => s + c.outstandingBalance, 0))}
              </span>
            </Link>
            <Link to="/warranties" className="flex items-center justify-between rounded-md border border-[#334155] bg-[#1E293B] p-2.5 text-[#CBD5E1]">
              <span>Active Warranties</span>
              <span className="font-semibold text-white">
                {store.warranties.filter((w) => w.status === "Active").length}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
