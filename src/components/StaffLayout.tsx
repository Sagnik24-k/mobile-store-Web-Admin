import { useQuery } from "@tanstack/react-query";
import {
  ClipboardList,
  HardHat,
  LayoutDashboard,
  Palette,
  Plus,
  ScrollText,
  Settings2,
  ShieldCheck,
  Smartphone,
  UsersRound,
  UserRoundCog,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { call } from "@/api-client/index.ts";
import { AppShell, type NavGroup } from "@/components/AppShell";
import { Button, Loaded } from "@/components/kit";
import { useSettings } from "@/lib/brand";
import { FormatProvider } from "@/lib/format";
import { deviceName, paths, useJobs, useRepairSettings, useSettled } from "@/lib/live";
import { api, session, useCan, useMe } from "@/lib/session";

/** Pages by permission. This only tidies the menu: the API refuses what a person may not do. */
const pages: { label?: string; items: (NavGroup["items"][number] & { permission?: string[] })[] }[] = [
  {
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, hue: "blue", end: true },
      { to: paths.jobs, label: "Jobs", icon: ClipboardList, hue: "orange", permission: ["job.view_all", "job.repair"] },
      { to: paths.customers, label: "Customers", icon: UsersRound, hue: "violet", permission: ["customer.manage"] },
      { to: paths.devices, label: "Devices", icon: Smartphone, hue: "sky", permission: ["customer.manage"] },
      { to: paths.technicians, label: "Technicians", icon: HardHat, hue: "teal", permission: ["job.assign"] },
    ],
  },
  { label: "Money", items: [{ to: paths.payments, label: "Payments", icon: Wallet, hue: "green", permission: ["payment.collect"] }] },
  {
    label: "Team",
    items: [
      { to: "/employees", label: "Employees", icon: UserRoundCog, hue: "violet", permission: ["employee.manage"] },
      { to: "/roles", label: "Roles", icon: ShieldCheck, hue: "teal", permission: ["employee.manage"] },
    ],
  },
  {
    label: "Shop",
    items: [
      { to: "/settings", label: "Settings", icon: Settings2, hue: "orange", permission: ["settings.manage"] },
      { to: "/audit", label: "Audit log", icon: ScrollText, hue: "pink", permission: ["audit.view"] },
    ],
  },
];

/** Stock and accounts: designed, but without a backend yet. Development only, see main.tsx. */
const samples: NavGroup = {
  label: "Development",
  items: [{ to: "/preview/owner", label: "Coming: stock, accounts", icon: Palette, hue: "slate", reload: true }],
};

/** Reads a sticker: the code itself, as a hand scanner types it. */
const looksLikeSticker = (text: string) => /^[\w-]{16}$/.test(text);

export function StaffLayout() {
  const me = useMe();
  const can = useCan();
  const { pathname } = useLocation();
  const shop = useSettings();
  const repair = useRepairSettings();
  const [typed, setTyped] = useState("");
  const text = useSettled(typed);
  const searching = text.length > 1;
  const works = can("job.view_all") || can("job.repair");
  const open = useJobs({ show: can("job.view_all") ? "OPEN" : "MINE" }, works);
  const jobs = useJobs({ show: "ALL", q: text }, works && searching);
  const sticker = useQuery({
    queryKey: ["sticker", text],
    queryFn: () => call(api.GET("/api/v1/jobs/by-code/{qr_code}", { params: { path: { qr_code: text } } })),
    enabled: works && looksLikeSticker(text),
  });
  const customers = useQuery({
    queryKey: ["customers", { q: text, page: 1 }],
    queryFn: () => call(api.GET("/api/v1/customers", { params: { query: { q: text } } })),
    enabled: can("customer.manage") && searching,
  });
  const employees = useQuery({
    queryKey: ["employees"],
    queryFn: () => call(api.GET("/api/v1/employees")),
    enabled: can("employee.manage"),
  });
  const nav: NavGroup[] = pages
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => !item.permission || item.permission.some(can))
        .map((item) => (item.to === paths.jobs ? { ...item, badge: open.data?.total } : item)),
    }))
    .filter((group) => group.items.length);
  if (import.meta.env.DEV && can("employee.manage")) nav.push(samples);
  const found = [...(sticker.data ? [sticker.data] : []), ...(searching ? (jobs.data?.items ?? []) : [])];
  return (
    <AppShell
      shopName={me.shop_name}
      user={{ name: me.name, detail: me.roles.join(", ") }}
      nav={nav}
      onSearch={setTyped}
      search={[
        {
          heading: "Jobs",
          found: true,
          items: found.map((job) => ({ label: `${job.number} ${deviceName(job.device)}`, hint: job.customer?.name, to: `${paths.jobs}/${job.id}` })),
        },
        {
          heading: "Customers",
          found: true,
          items: (searching ? (customers.data?.items ?? []) : []).map((customer) => ({
            label: customer.name,
            hint: customer.mobile ?? undefined,
            to: `${paths.customers}/${customer.id}`,
          })),
        },
        {
          heading: "Employees",
          items: (employees.data ?? []).map((employee) => ({
            label: employee.name,
            hint: `${employee.employee_code} · ${employee.mobile}`,
            to: `/employees/${employee.id}`,
          })),
        },
      ]}
      accountPath="/account"
      onSignOut={() => void session.signOut()}
      action={
        can("job.receive") &&
        pathname !== paths.receive && (
          <Button asChild>
            <Link to={paths.receive} aria-label="Receive new phone">
              <Plus /> <span className="hidden sm:inline">Receive new phone</span>
            </Link>
          </Button>
        )
      }
    >
      <Loaded query={shop}>
        {({ timezone }) => (
          <Loaded query={repair}>
            {({ locale, currency }) => (
              <FormatProvider value={{ locale, currency, timezone }}>
                <Outlet />
              </FormatProvider>
            )}
          </Loaded>
        )}
      </Loaded>
    </AppShell>
  );
}
