import { CalendarClock } from "lucide-react";
import { HueBadge } from "@/components/kit";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useFormat } from "@/lib/format";
import { jobStatus, paymentModes, type JobStatus, type PaymentMode } from "@/lib/job";

export function JobState({ status }: { status: JobStatus }) {
  const { label, hue, icon } = jobStatus[status];
  return (
    <HueBadge hue={hue} icon={icon}>
      {label}
    </HueBadge>
  );
}

export function PromisedDate({ at, late }: { at: string; late: boolean }) {
  const { date } = useFormat();
  if (!late) return date(at);
  return (
    <span className="inline-flex items-center gap-1 font-medium text-danger-ink">
      <CalendarClock className="size-3.5" aria-hidden />
      {date(at)}, late
    </span>
  );
}

export function PaymentModePicker({
  value,
  onChange,
}: {
  value: PaymentMode | null;
  onChange: (mode: PaymentMode) => void;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label="Paid by"
      value={value ?? ""}
      onValueChange={(mode) => mode && onChange(mode as PaymentMode)}
    >
      {Object.entries(paymentModes).map(([mode, label]) => (
        <ToggleGroupItem
          key={mode}
          value={mode}
          className="px-5 data-[state=on]:border-primary data-[state=on]:bg-info-soft data-[state=on]:text-info-ink"
        >
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
