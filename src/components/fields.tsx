import { useId, type ComponentProps, type ReactNode } from "react";
import { PaymentModePicker } from "@/components/job";
import { TextField } from "@/components/kit";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { HowPaid } from "@/lib/live";
import type { PaymentMode } from "@/lib/job";
import type { components } from "@/api-client/index.ts";
import { cn } from "@/lib/utils";

/* Inputs that several repair forms share. */

/** A choice that fills a whole row, easy to hit at a busy counter. */
export function ChoiceRow({ value, disabled, children }: { value: string; disabled?: boolean; children: ReactNode }) {
  return (
    <FieldLabel
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-lg border bg-card p-3.5 font-normal has-data-checked:border-primary has-data-checked:bg-info-soft",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <RadioGroupItem value={value} disabled={disabled} />
      {children}
    </FieldLabel>
  );
}

export function TextArea({ label, error, hint, ...props }: ComponentProps<"textarea"> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea id={id} aria-invalid={error ? true : undefined} {...props} />
      {error ? <FieldError>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  );
}

export function Choices<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<Value, string>;
  value: Value | null;
  onChange: (value: Value) => void;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      className="flex-wrap"
      aria-label={label}
      value={value ?? ""}
      onValueChange={(next) => next && onChange(next as Value)}
    >
      {(Object.entries(options) as [Value, string][]).map(([key, text]) => (
        <ToggleGroupItem
          key={key}
          value={key}
          className="data-[state=on]:border-primary data-[state=on]:bg-info-soft data-[state=on]:text-info-ink"
        >
          {text}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder ?? "Choose"} />
        </SelectTrigger>
        <SelectContent position="popper">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export type PaidDraft = { mode: PaymentMode | null; reference: string };
export const nothingPaid: PaidDraft = { mode: null, reference: "" };

/** Null while something is missing. */
export const toHowPaid = ({ mode, reference }: PaidDraft): HowPaid | null =>
  mode && (mode === "CASH" || reference.trim()) ? { mode, reference: mode === "CASH" ? null : reference.trim() } : null;

export function PaidBy({ value, onChange }: { value: PaidDraft; onChange: (value: PaidDraft) => void }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-medium">Paid by</p>
        <PaymentModePicker value={value.mode} onChange={(mode) => onChange({ ...value, mode })} />
      </div>
      {value.mode && value.mode !== "CASH" && (
        <TextField
          label="Transaction number"
          value={value.reference}
          autoComplete="off"
          onChange={(event) => onChange({ ...value, reference: event.target.value })}
          hint="From the payment app or the card slip."
        />
      )}
    </div>
  );
}

export type PasscodeDraft = components["schemas"]["PasscodeIn"];
export const noPasscode: PasscodeDraft = { kind: "PIN", value: "" };
const passcodeKinds = { PIN: "PIN", PATTERN: "Pattern", PASSWORD: "Password" };

/** Never shows what was typed: at the counter nobody but the customer should know it. */
export function PasscodeField({ value, onChange }: { value: PasscodeDraft; onChange: (value: PasscodeDraft) => void }) {
  const id = useId();
  return (
    <div className="space-y-3">
      <Choices label="Kind of phone lock" options={passcodeKinds} value={value.kind} onChange={(kind) => onChange({ kind, value: "" })} />
      <Field>
        <FieldLabel htmlFor={id}>{value.kind === "PATTERN" ? "Dots of the pattern, in order" : `The phone's ${passcodeKinds[value.kind]}`}</FieldLabel>
        <Input
          id={id}
          type="password"
          autoComplete="new-password"
          inputMode={value.kind === "PASSWORD" ? "text" : "numeric"}
          value={value.value}
          onChange={(event) => onChange({ ...value, value: event.target.value })}
        />
        <FieldDescription>
          {value.kind === "PATTERN" && "The dots are 1 to 9, from the top left, for example 14789. "}
          Let the customer type it. Only the technician of this job and the owner can open it.
        </FieldDescription>
      </Field>
    </div>
  );
}
