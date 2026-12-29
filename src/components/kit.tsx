import { AlertCircle, Eye, EyeOff, RotateCw, type LucideIcon } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { ApiError, type EmployeeStatus } from "@/api-client/index.ts";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button as BaseButton } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { hueOf, hues, type Hue } from "@/lib/hues";
import { cn } from "@/lib/utils";

/* Building blocks on top of shadcn/ui that every page shares. */

/** Not a submit button unless asked, and shows when it is working. */
export function Button({ busy, disabled, children, ...props }: ComponentProps<typeof BaseButton> & { busy?: boolean }) {
  if (props.asChild) return <BaseButton {...props}>{children}</BaseButton>;
  return (
    <BaseButton type="button" disabled={disabled || busy} aria-busy={busy} {...props}>
      {busy && <Spinner />}
      {children}
    </BaseButton>
  );
}

type TextFieldProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

export function TextField({ label, error, hint, className, type, ...props }: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const shared = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${id}-note` : undefined,
    ...props,
  };
  return (
    <Field data-invalid={!!error} data-disabled={props.disabled} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {type === "password" ? (
        <InputGroup>
          <InputGroupInput type={visible ? "text" : "password"} {...shared} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              aria-label={visible ? "Hide what I typed" : "Show what I typed"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ) : (
        <Input type={type} className={type === "color" ? "p-1" : undefined} {...shared} />
      )}
      {error ? (
        <FieldError id={`${id}-note`}>{error}</FieldError>
      ) : (
        hint && <FieldDescription id={`${id}-note`}>{hint}</FieldDescription>
      )}
    </Field>
  );
}

export const errorText = (error: unknown) =>
  error instanceof ApiError ? error.message : "Something went wrong. Try again.";
export const fieldErrors = (error: unknown) => (error instanceof ApiError ? error.fields : {});

export function Notice({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <Alert variant="destructive" className="border-destructive/25 bg-danger-soft">
      <AlertCircle />
      <AlertDescription className="text-danger-ink">{errorText(error)}</AlertDescription>
    </Alert>
  );
}

type PanelProps = {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  /** For tables and lists that should touch the edges of the card. */
  flush?: boolean;
  children: ReactNode;
};

export function Panel({ title, description, action, className, flush, children }: PanelProps) {
  return (
    <Card className={cn(flush && "gap-3 pb-1", className)}>
      {title && (
        <CardHeader>
          <CardTitle role="heading" aria-level={2}>
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
      )}
      <CardContent className={flush ? "px-0" : undefined}>{children}</CardContent>
    </Card>
  );
}

export function PageTitle({
  children,
  description,
  action,
  icon,
  hue = "blue",
}: {
  children: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
  hue?: Hue;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 items-center gap-4">
        {icon && <IconTile icon={icon} hue={hue} className="size-12 rounded-2xl" />}
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-bold tracking-tight">{children}</h1>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

/** Icon on a solid color. */
export function IconTile({ icon: Icon, hue, className }: { icon: LucideIcon; hue: Hue; className?: string }) {
  return (
    <span
      className={cn("grid size-9 shrink-0 place-items-center rounded-xl text-white shadow-raised", hues[hue].solid, className)}
      aria-hidden
    >
      <Icon className="size-1/2" />
    </span>
  );
}

/** Initials in the person's own color. */
export function Person({ name, size }: { name: string; size?: "sm" | "lg" }) {
  return (
    <Avatar size={size}>
      <AvatarFallback className={cn("font-semibold", size === "sm" ? "text-[10px]" : "text-xs", hues[hueOf(name)].soft)}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function HueBadge({ hue, icon: Icon, children }: { hue: Hue; icon?: LucideIcon; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
        hues[hue].soft,
      )}
    >
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  );
}

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";

const tones: Record<Tone, [string, string]> = {
  neutral: ["bg-secondary text-secondary-foreground", "bg-muted-foreground"],
  info: ["bg-info-soft text-info-ink", "bg-info"],
  warning: ["bg-warning-soft text-warning-ink", "bg-warning"],
  success: ["bg-success-soft text-success-ink", "bg-success"],
  danger: ["bg-danger-soft text-danger-ink", "bg-destructive"],
};

/** A state in words. The color only repeats what the words say. */
export function Status({ tone, icon: Icon, children }: { tone: Tone; icon?: LucideIcon; children: ReactNode }) {
  const [box, dot] = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold tracking-normal whitespace-nowrap",
        box,
      )}
    >
      {Icon ? <Icon className="size-3.5" aria-hidden /> : <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />}
      {children}
    </span>
  );
}

const employeeStatuses: Record<EmployeeStatus, [string, Tone]> = {
  INVITED: ["Invited", "warning"],
  ACTIVE: ["Active", "success"],
  SUSPENDED: ["Suspended", "neutral"],
};

export function EmployeeState({ status }: { status: EmployeeStatus }) {
  const [label, tone] = employeeStatuses[status];
  return <Status tone={tone}>{label}</Status>;
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {children && <EmptyDescription>{children}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4 p-1" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Loading and error states for a query, so no page forgets them. */
export function Loaded<T>({
  query,
  children,
  skeleton,
}: {
  query: { data: T | undefined; error: unknown; refetch: () => unknown };
  children: (data: T) => ReactNode;
  skeleton?: ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (!query.error) return skeleton ?? <RowsSkeleton />;
  return (
    <div className="space-y-3 p-5">
      <Notice error={query.error} />
      <Button variant="outline" onClick={() => query.refetch()}>
        <RotateCw /> Try again
      </Button>
    </div>
  );
}

/** Asks before something that cannot simply be undone. */
export function Confirm({
  title,
  text,
  action,
  danger,
  onConfirm,
  children,
}: {
  title: string;
  text: string;
  action: string;
  danger?: boolean;
  onConfirm: () => void;
  children: ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={danger ? "bg-destructive text-white hover:bg-destructive/90" : undefined}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
