import { call, type Employee, type EmployeeCreate } from "../api-client/index.ts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import { EmployeeForm } from "../components/EmployeeForm";
import { SetupLinkBox } from "../components/SetupLinkBox";
import { Button, Loaded, Notice, PageTitle, Panel, StatusBadge } from "../components/ui";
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
    <>
      <Panel title="Signed-in devices">
        <Notice error={signOut.error} />
        <Loaded query={devices}>
          {(list) =>
            list.length ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {list.map((device) => (
                  <li key={device.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                    <span>
                      {device.device_name ?? device.client}
                      <span className="block text-slate-500">Last used {dateTime(device.refreshed_at)}</span>
                    </span>
                    <Button look="plain" busy={signOut.isPending} onClick={() => signOut.mutate(device.id)}>
                      Sign out
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">Not signed in anywhere.</p>
            )
          }
        </Loaded>
      </Panel>
      <Panel title="Login history">
        <Loaded query={history}>
          {(list) =>
            list.length ? (
              <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto text-sm">
                {list.map((login) => (
                  <li key={login.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <span className={login.success ? "" : "text-red-700"}>
                      {login.success ? "Signed in" : `Refused: ${login.reason}`} ({login.device_name ?? login.client})
                    </span>
                    <span className="text-slate-500">{dateTime(login.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">No logins yet.</p>
            )
          }
        </Loaded>
      </Panel>
    </>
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
  const askSuspend = () => {
    if (suspended || window.confirm(`Suspend ${employee.name}? They are signed out everywhere immediately.`)) {
      toggle.mutate();
    }
  };

  return (
    <div className="space-y-5">
      <PageTitle
        action={
          <div className="flex flex-wrap gap-2">
            {!suspended && (
              <Button look="plain" busy={link.isPending} onClick={() => link.mutate()}>
                New password link
              </Button>
            )}
            {employee.id !== me.id && (
              <Button look={suspended ? "plain" : "danger"} busy={toggle.isPending} onClick={askSuspend}>
                {suspended ? "Reactivate" : "Suspend"}
              </Button>
            )}
          </div>
        }
      >
        {employee.name} <StatusBadge status={employee.status} />
      </PageTitle>
      <Notice error={toggle.error ?? link.error} />
      {link.data && !suspended && <SetupLinkBox link={link.data} employee={employee} />}
      <EmployeeForm employee={employee} onSubmit={save.mutate} error={save.error} busy={save.isPending} />
      {save.isSuccess && (
        <p role="status" className="text-sm text-emerald-800">
          Changes saved.
        </p>
      )}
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
