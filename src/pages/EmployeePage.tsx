import { call, type Employee, type EmployeeCreate } from "../api-client/index.ts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, KeyRound, LogOut, MonitorSmartphone, UserCheck, UserX } from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { EmployeeForm } from "../components/EmployeeForm";
import { SetupLinkBox } from "../components/SetupLinkBox";
import { Button, Confirm, EmployeeState, Loaded, Notice, PageTitle, Panel } from "../components/kit";
import { useDateTime } from "../lib/brand";
import { api, session, useMe } from "../lib/session";

function Devices({ params }: { params: { path: { employee_id: string } } }) {
  const cache = useQueryClient();
  const dateTime = useDateTime();
  const key = ["employee", params.path.employee_id];
  const devices = useQuery({
    queryKey: [...key, "sessions"],
    queryFn: () => call(api.GET("/api/v1/employees/{employee_id}/sessions", { params })),
  });
  const history = useQuery({
    queryKey: [...key, "logins"],
    queryFn: () => call(api.GET("/api/v1/employees/{employee_id}/login-history", { params })),
  });
  const signOut = useMutation({
    mutationFn: (session_id: string) =>
      call(
        api.DELETE("/api/v1/employees/{employee_id}/sessions/{session_id}", {
          params: { path: { ...params.path, session_id } },
        }),
      ),
    onSettled: () => cache.invalidateQueries({ queryKey: key }),
  });
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel title="Signed-in devices">
        <Notice error={signOut.error} />
        <Loaded query={devices}>
          {(list) =>
            list.length ? (
              <ul className="divide-y text-sm">
                {list.map((device) => (
                  <li key={device.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <MonitorSmartphone className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 flex-1">
                      {device.device_name ?? device.client}
                      <span className="block text-muted-foreground">Last used {dateTime(device.refreshed_at)}</span>
                    </span>
                    <Button variant="outline" size="sm" busy={signOut.isPending} onClick={() => signOut.mutate(device.id)}>
                      <LogOut /> Sign out
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Not signed in anywhere.</p>
            )
          }
        </Loaded>
      </Panel>
      <Panel title="Login history">
        <Loaded query={history}>
          {(list) =>
            list.length ? (
              <ul className="max-h-72 divide-y overflow-y-auto text-sm">
                {list.map((login) => (
                  <li key={login.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <span className={login.success ? "" : "text-danger-ink"}>
                      {login.success ? "Signed in" : `Refused: ${login.reason}`} ({login.device_name ?? login.client})
                    </span>
                    <span className="text-muted-foreground">{dateTime(login.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No logins yet.</p>
            )
          }
        </Loaded>
      </Panel>
    </div>
  );
}

function EmployeeDetails({ employee }: { employee: Employee }) {
  const me = useMe();
  const cache = useQueryClient();
  const params = { path: { employee_id: employee.id } };
  const onSuccess = () => cache.invalidateQueries();

  const save = useMutation({
    mutationFn: ({ employee_code: _, ...body }: EmployeeCreate) =>
      call(api.PATCH("/api/v1/employees/{employee_id}", { params, body })),
    onSuccess: async () => {
      toast.success("Changes saved.");
      await onSuccess();
      if (employee.id === me.id) await session.loadMe();
    },
  });
  const suspended = employee.status === "SUSPENDED";
  const toggle = useMutation({
    mutationFn: () =>
      suspended
        ? call(api.POST("/api/v1/employees/{employee_id}/reactivate", { params }))
        : call(api.POST("/api/v1/employees/{employee_id}/suspend", { params })),
    onSuccess,
  });
  const link = useMutation({
    mutationFn: () => call(api.POST("/api/v1/employees/{employee_id}/setup-link", { params })),
    onSuccess,
  });
  return (
    <div className="max-w-4xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2 text-muted-foreground">
        <Link to="/employees">
          <ArrowLeft /> Employees
        </Link>
      </Button>
      <PageTitle
        description={`${employee.employee_code} · ${employee.roles.map((role) => role.name).join(", ")}`}
        action={
          <div className="flex flex-wrap gap-2">
            {!suspended && (
              <Button variant="outline" busy={link.isPending} onClick={() => link.mutate()}>
                <KeyRound /> New password link
              </Button>
            )}
            {employee.id !== me.id && suspended && (
              <Button busy={toggle.isPending} onClick={() => toggle.mutate()}>
                <UserCheck /> Reactivate
              </Button>
            )}
            {employee.id !== me.id && !suspended && (
              <Confirm
                title={`Suspend ${employee.name}?`}
                text="They are signed out everywhere immediately and cannot sign in until you reactivate them."
                action="Suspend now"
                danger
                onConfirm={() => toggle.mutate()}
              >
                <Button variant="destructive" busy={toggle.isPending}>
                  <UserX /> Suspend
                </Button>
              </Confirm>
            )}
          </div>
        }
      >
        {employee.name} <EmployeeState status={employee.status} />
      </PageTitle>
      <Notice error={toggle.error ?? link.error} />
      {link.data && !suspended && <SetupLinkBox link={link.data} employee={employee} />}
      <EmployeeForm employee={employee} onSubmit={save.mutate} error={save.error} busy={save.isPending} />
      <Devices params={params} />
    </div>
  );
}

export function EmployeePage() {
  const { id = "" } = useParams();
  const employee = useQuery({
    queryKey: ["employee", id],
    queryFn: () => call(api.GET("/api/v1/employees/{employee_id}", { params: { path: { employee_id: id } } })),
  });
  return <Loaded query={employee}>{(data) => <EmployeeDetails key={data.id} employee={data} />}</Loaded>;
}
