import { CalendarDays } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/kit";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFormat } from "@/lib/format";

/** Days before today cannot be chosen: this is for promises, not for records. */
export function DatePicker({ label, value, onChange }: { label: string; value: Date; onChange: (date: Date) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const { longDate } = useFormat();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={id} variant="outline" className="w-full justify-start border-input bg-card px-3 font-normal">
            <CalendarDays className="text-muted-foreground" />
            {longDate(value.toISOString())}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            defaultMonth={value}
            disabled={{ before: new Date() }}
            onSelect={(date) => {
              if (date) onChange(date);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
