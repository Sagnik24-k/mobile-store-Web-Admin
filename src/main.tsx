import { ApiError } from "./api-client/index.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { Button } from "./components/ui";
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
import { DoorPage, SignIn } from "./pages/SignIn";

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
  const staff = (page: ReactNode) => <Need permission="employee.manage">{page}</Need>;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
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

const settingPassword = window.location.pathname === "/setup-password";
if (!settingPassword) void session.resume();
// The next person on this computer must not see the previous person's data.
session.subscribe(() => {
  if (session.getState().status === "signed-out") queries.clear();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queries}>
      {settingPassword ? (
        <SetupPassword />
      ) : (
        <BrowserRouter>
          <App />
        </BrowserRouter>
      )}
    </QueryClientProvider>
  </StrictMode>,
);
