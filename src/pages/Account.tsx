import { call } from "../api-client/index.ts";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button, Field, Notice, PageTitle, Panel, fieldErrors } from "../components/ui";
import { api, useMe } from "../lib/session";

export function Account() {
  const me = useMe();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const change = useMutation({
    mutationFn: () =>
      call(api.POST("/api/v1/auth/change-password", { body: { current_password: current, new_password: next } })),
    onSuccess: () => {
      setCurrent("");
      setNext("");
    },
  });
  const errors = fieldErrors(change.error);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    change.mutate();
  };
  return (
    <>
      <PageTitle>My account</PageTitle>
      <div className="max-w-md space-y-5">
        <Panel title={me.name}>
          <p className="text-sm text-slate-600">
            {me.employee_code}, {me.roles.join(", ")}
          </p>
        </Panel>
        <Panel title="Change password">
          <form className="space-y-4" onSubmit={submit}>
            <Field
              label="Current password"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              error={errors["current_password"]}
              required
            />
            <Field
              label="New password"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              error={errors["new_password"]}
              required
            />
            <Notice error={change.error} />
            {change.isSuccess && (
              <p role="status" className="text-sm text-emerald-800">
                Password changed. Your other devices were signed out.
              </p>
            )}
            <Button type="submit" busy={change.isPending}>
              Change password
            </Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
