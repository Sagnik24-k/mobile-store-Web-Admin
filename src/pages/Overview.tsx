import { call, type EmployeeStatus } from "../api-client/index.ts";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Loaded, PageTitle, Panel, StatusBadge } from "../components/ui";
import { describe } from "../lib/audit";
import { useDateTime } from "../lib/brand";
import { api, useCan, useMe } from "../lib/session";

const order: EmployeeStatus[] = ["ACTIVE", "INVITED", "SUSPENDED"];

function Staff() {
  const employees = useQuery({ queryKey: ["employees"], queryFn: () => call(api.GET("/api/v1/employees")) });
  return (
    <Panel
      title="Staff"
      action={
        <Link className="text-sm font-medium underline" to="/employees">
          Manage
        </Link>
      }
    >
      <Loaded query={employees}>
        {(list) => (
          <dl className="space-y-2">
            {order.map((status) => (
              <div key={status} className="flex items-center justify-between">
                <dt>
                  <StatusBadge status={status} />
                </dt>
                <dd className="text-lg font-semibold tabular-nums">
                  {list.filter((employee) => employee.status === status).length}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Loaded>
    </Panel>
  );
}

function Recent() {
  const dateTime = useDateTime();
  const entries = useQuery({
    queryKey: ["audit", "recent"],
    queryFn: () => call(api.GET("/api/v1/audit-log")),
  });
  return (
    <Panel
      title="Recent changes"
      action={
        <Link className="text-sm font-medium underline" to="/audit">
          See all
        </Link>
      }
    >
      <Loaded query={entries}>
        {(list) => (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto text-sm">
            {list.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                <span>{describe(entry)}</span>
                <span className="text-slate-500">{dateTime(entry.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </Panel>
  );
}

export function Overview() {
  const me = useMe();
  const can = useCan();
  const staff = can("employee.manage");
  const audit = can("audit.view");
  return (
    <>
      <PageTitle>Hello, {me.name}</PageTitle>
      {!staff && !audit && (
        <Panel>
          <p>You are signed in as {me.roles.join(", ")}. Screens for your work will appear here when they are ready.</p>
        </Panel>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
        {staff && <Staff />}
        {audit && <Recent />}
      </div>
    </>
  );
}
