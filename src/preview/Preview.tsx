import { BarChart3, Boxes, FileText, LayoutDashboard, ReceiptIndianRupee, ShoppingCart, Truck } from "lucide-react";
import { Navigate, Outlet, Route, Routes } from "react-router";
import { AppShell, type NavGroup } from "@/components/AppShell";
import { FormatProvider } from "@/lib/format";
import { OwnerDashboard } from "@/screens/OwnerDashboard";
import * as records from "@/screens/records";
import * as sample from "./sample";

/*
 * Design of the pages whose backend does not exist yet: stock and accounts. Sample data, development only, see
 * main.tsx. A page moves from here to src/pages when its backend is ready.
 */

const path = "/preview/owner";
const nav: NavGroup[] = [
  { items: [{ to: path, label: "Overview", icon: LayoutDashboard, hue: "blue", end: true }] },
  {
    label: "Stock",
    items: [
      { to: `${path}/inventory`, label: "Inventory", icon: Boxes, hue: "amber" },
      { to: `${path}/vendors`, label: "Vendors", icon: Truck, hue: "green" },
      { to: `${path}/purchases`, label: "Purchases", icon: ShoppingCart, hue: "pink" },
    ],
  },
  {
    label: "Money",
    items: [
      { to: `${path}/invoices`, label: "Invoices", icon: FileText, hue: "sky" },
      { to: `${path}/expenses`, label: "Expenses", icon: ReceiptIndianRupee, hue: "pink" },
      { to: `${path}/reports`, label: "Reports", icon: BarChart3, hue: "violet" },
    ],
  },
];

const Frame = () => (
  <AppShell shopName={sample.shopName} user={{ name: sample.people.owner, detail: "Owner" }} nav={nav}>
    <div className="pb-20">
      <Outlet />
    </div>
    <aside
      aria-label="Design preview"
      className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl bg-navy px-4 py-2.5 text-sm text-white shadow-lg print:hidden"
    >
      Sample data. These pages are not connected yet.
      <a href="/" className="rounded-md bg-white px-3 py-1.5 font-medium text-navy">
        Back to my shop
      </a>
    </aside>
  </AppShell>
);

export default function Preview() {
  return (
    <FormatProvider value={sample.format}>
      <Routes>
        <Route path={path} element={<Frame />}>
          <Route
            index
            element={
              <OwnerDashboard
                name={sample.people.owner}
                data={sample.dashboard(sample.jobs)}
                paths={{ inventory: `${path}/inventory`, reports: `${path}/reports` }}
              />
            }
          />
          <Route path="inventory" element={<records.Inventory rows={sample.parts} />} />
          <Route path="vendors" element={<records.Vendors rows={sample.vendors} />} />
          <Route path="purchases" element={<records.Purchases rows={sample.purchases} />} />
          <Route path="invoices" element={<records.Invoices rows={sample.invoices} />} />
          <Route path="expenses" element={<records.Expenses rows={sample.expenses} />} />
          <Route path="reports" element={<records.Reports rows={sample.profit} />} />
        </Route>
        <Route path="*" element={<Navigate to={path} replace />} />
      </Routes>
    </FormatProvider>
  );
}
