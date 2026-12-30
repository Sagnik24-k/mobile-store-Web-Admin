import { ApiError } from "./api-client/index.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense, lazy, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Button } from "./components/kit";
import { StaffLayout } from "./components/StaffLayout";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import "./index.css";
import { savedShopCode, useShopProfile } from "./lib/brand";
import { session, useCan, useSession } from "./lib/session";
import { Account } from "./pages/Account";
import { Audit } from "./pages/Audit";
import { EmployeePage } from "./pages/EmployeePage";
import { Employees } from "./pages/Employees";
import { NewEmployee } from "./pages/NewEmployee";
import { Overview } from "./pages/Overview";
import { Roles } from "./pages/Roles";
import { Settings } from "./pages/Settings";
import { SetupPassword } from "./pages/SetupPassword";
import { Customers, CustomerPage } from "./pages/Customers";
import { Devices } from "./pages/Devices";
import { JobPage } from "./pages/JobPage";
import { Jobs } from "./pages/Jobs";
import { Payments } from "./pages/Payments";
import { ReceivePhone } from "./pages/ReceivePhone";
import { DoorPage, SignIn } from "./pages/SignIn";
import { Technicians } from "./pages/Technicians";
import { Track } from "./pages/Track";
import { OwnerLayout } from "./owner/OwnerLayout";
import { OwnerHome } from "./owner/pages/OwnerHome";
import { OwnerRepairDetail, OwnerRepairs } from "./owner/pages/OwnerRepairs";
import { OwnerCustomers } from "./owner/pages/OwnerCustomers";
import { OwnerInventory } from "./owner/pages/OwnerInventory";
import { OwnerPurchases } from "./owner/pages/OwnerPurchases";
import { OwnerPOS } from "./owner/pages/OwnerPOS";
import { OwnerFinance, OwnerTransactionDetail } from "./owner/pages/OwnerFinance";
import { OwnerEmployeeProfile, OwnerEmployees } from "./owner/pages/OwnerEmployees";
import { OwnerReports } from "./owner/pages/OwnerReports";
import { OwnerWarranties } from "./owner/pages/OwnerWarranties";
import {
  OwnerApprovals,
  OwnerAuditLogs,
  OwnerMarketing,
  OwnerNotifications,
  OwnerSettings,
} from "./owner/pages/OwnerOperations";

const queries = new QueryClient({
  defaultOptions: {
    queries: {
      // Repeat only when the connection failed. A refusal will not change by asking again.
      retry: (count, error) => error instanceof ApiError && error.code === "offline" && count < 2,
    },
  },
});

/** Hides pages the person may not use. The API refuses them as well. */
function Need({ permission, children }: { permission: string; children: ReactNode }) {
  return useCan()(permission) ? children : <Navigate to="/" replace />;
}

function App() {
  const state = useSession();
  useShopProfile(savedShopCode());
  if (state.status === "loading") return null;
  if (state.status === "offline") {
    return (
      <DoorPage title="No connection">
        <p className="mb-5">The server cannot be reached. You are still signed in.</p>
        <Button onClick={() => session.resume()}>Try again</Button>
      </DoorPage>
    );
  }
  if (state.status === "signed-out") return <SignIn />;
  const perms = state.me.permissions ?? [];
  const isOwner =
    perms.includes("employee.manage") && perms.includes("audit.view") && perms.includes("settings.manage");
  const staff = (page: ReactNode) => <Need permission="employee.manage">{page}</Need>;
  return (
    <Routes>
      <Route element={isOwner ? <OwnerLayout /> : <StaffLayout />}>
        <Route index element={isOwner ? <OwnerHome /> : <Overview />} />
        {isOwner && (
          <>
            <Route path="repairs" element={<OwnerRepairs />} />
            <Route path="repairs/:id" element={<OwnerRepairDetail />} />
            <Route path="owner/customers" element={<OwnerCustomers />} />
            <Route path="inventory" element={<OwnerInventory />} />
            <Route path="purchases" element={<OwnerPurchases />} />
            <Route path="pos" element={<OwnerPOS />} />
            <Route path="finance" element={<OwnerFinance />} />
            <Route path="finance/transactions/:id" element={<OwnerTransactionDetail />} />
            <Route path="owner/employees" element={<OwnerEmployees />} />
            <Route path="owner/employees/:id" element={<OwnerEmployeeProfile />} />
            <Route path="reports" element={<OwnerReports />} />
            <Route path="warranties" element={<OwnerWarranties />} />
            <Route path="marketing" element={<OwnerMarketing />} />
            <Route path="notifications" element={<OwnerNotifications />} />
            <Route path="approvals" element={<OwnerApprovals />} />
            <Route path="owner/audit" element={<OwnerAuditLogs />} />
            <Route path="owner/settings" element={<OwnerSettings />} />
          </>
        )}
        <Route path="receive" element={<Need permission="job.receive">{<ReceivePhone />}</Need>} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobPage />} />
        <Route path="customers" element={<Need permission="customer.manage">{<Customers />}</Need>} />
        <Route path="customers/:id" element={<Need permission="customer.manage">{<CustomerPage />}</Need>} />
        <Route path="devices" element={<Need permission="customer.manage">{<Devices />}</Need>} />
        <Route path="payments" element={<Need permission="payment.collect">{<Payments />}</Need>} />
        <Route path="technicians" element={<Need permission="job.assign">{<Technicians />}</Need>} />
        <Route path="employees" element={staff(<Employees />)} />
        <Route path="employees/new" element={staff(<NewEmployee />)} />
        <Route path="employees/:id" element={staff(<EmployeePage />)} />
        <Route path="roles" element={staff(<Roles />)} />
        <Route path="settings" element={<Need permission="settings.manage">{<Settings />}</Need>} />
        <Route path="audit" element={<Need permission="audit.view">{<Audit />}</Need>} />
        <Route path="account" element={<Account />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

const { pathname } = window.location;
const settingPassword = pathname === "/setup-password";
/** The customer's private link. It needs no sign-in. */
const tracked = /^\/track\/([^/]+)$/.exec(pathname)?.[1];
// Drafts of screens whose backend does not exist yet, with sample data. Left out of the production build.
const Preview = import.meta.env.DEV && /^\/preview(\/|$)/.test(pathname) ? lazy(() => import("./preview/Preview")) : null;
const Agentation = import.meta.env.DEV
  ? lazy(() => import("agentation").then((m) => ({ default: m.Agentation })))
  : null;
if (!settingPassword && !tracked && !Preview) void session.resume();
// The next person on this computer must not see the previous person's data.
session.subscribe(() => {
  if (session.getState().status === "signed-out") queries.clear();
});

function Start() {
  if (settingPassword) return <SetupPassword />;
  if (tracked) return <Track token={tracked} />;
  return (
    <BrowserRouter>
      {Preview ? (
        <Suspense>
          <Preview />
        </Suspense>
      ) : (
        <App />
      )}
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queries}>
      <TooltipProvider>
        <Start />
        <Toaster position="top-center" />
        {Agentation && (
          <Suspense>
            <Agentation />
          </Suspense>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  </StrictMode>,
);
