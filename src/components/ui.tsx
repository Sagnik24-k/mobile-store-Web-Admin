import { ApiError, type EmployeeStatus } from "../api-client/index.ts";
import { useId, type ComponentProps, type ReactNode } from "react";

type ButtonProps = ComponentProps<"button"> & { look?: "primary" | "plain" | "danger"; busy?: boolean };

const looks = {
  primary: "bg-brand text-on-brand hover:opacity-90",
  plain: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
  danger: "border border-red-300 bg-white text-red-700 hover:bg-red-50",
};
const buttonBase =
  "inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-semibold disabled:opacity-50";
export const buttonClass = (look: keyof typeof looks) => `${buttonBase} ${looks[look]}`;

export function Button({ look = "primary", busy, disabled, className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${buttonClass(look)} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy}
      {...props}
    />
  );
}

type FieldProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

export function Field({ label, error, hint, ...props }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`h-10 w-full rounded-md border bg-white px-3 text-base disabled:bg-slate-100 disabled:text-slate-500 ${
          error ? "border-red-500" : "border-slate-300"
        } ${props.type === "color" ? "p-1" : ""}`}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? "text-red-700" : "text-slate-500"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Notice({ error }: { error: unknown }) {
  if (!error) return null;
  const message = error instanceof ApiError ? error.message : "Something went wrong. Try again.";
  return (
    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
      {message}
    </p>
  );
}

export const fieldErrors = (error: unknown) => (error instanceof ApiError ? error.fields : {});

export function Panel({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>
      {action}
    </div>
  );
}

const statuses: Record<EmployeeStatus, [string, string]> = {
  INVITED: ["Invited", "bg-amber-100 text-amber-900"],
  ACTIVE: ["Active", "bg-emerald-100 text-emerald-900"],
  SUSPENDED: ["Suspended", "bg-slate-200 text-slate-700"],
};

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  const [label, color] = statuses[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>{label}</span>;
}

/** Loading and error states for a query, so no page forgets them. */
export function Loaded<T>({
  query,
  children,
}: {
  query: { data: T | undefined; error: unknown; refetch: () => unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (!query.error) return <p className="py-8 text-slate-500">Loading…</p>;
  return (
    <div className="space-y-3 py-4">
      <Notice error={query.error} />
      <Button look="plain" onClick={() => query.refetch()}>
        Try again
      </Button>
    </div>
  );
}
