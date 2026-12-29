import type { LucideIcon } from "lucide-react";
import { createContext, use, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Button, Notice } from "@/components/kit";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { fieldErrors } from "@/components/kit";
import { useSave, type Task } from "@/lib/live";
import { cn } from "@/lib/utils";

/* A button that changes something: either at once, or after a small form. */

type Look = { label: string; icon?: LucideIcon; variant?: ComponentProps<typeof Button>["variant"]; size?: ComponentProps<typeof Button>["size"] };

export function QuickAction({ label, icon: Icon, variant, size, ...task }: Look & Task) {
  const save = useSave();
  return (
    <span className="inline-flex flex-col gap-2">
      <Button variant={variant} size={size} busy={save.isPending} onClick={() => save.mutate(task)}>
        {Icon && <Icon />} {label}
      </Button>
      <Notice error={save.error} />
    </span>
  );
}

const SaveContext = createContext<ReturnType<typeof useSave> | null>(null);

/** The form starts fresh each time it opens. What must survive closing it, belongs to the caller. */
export function Action({ label, icon: Icon, variant, size, title, text, wide, children }: Look & { title: string; text?: ReactNode; wide?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const save = useSave(() => setOpen(false));
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (save.isPending) return;
        save.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button variant={variant} size={size}>
          {Icon && <Icon />} {label}
        </Button>
      </DialogTrigger>
      <DialogContent className={cn("max-h-[92dvh] overflow-y-auto p-6", wide ? "sm:max-w-2xl" : "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle className="text-lg">{title}</DialogTitle>
          {text ? <DialogDescription>{text}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        <SaveContext value={save}>{children}</SaveContext>
      </DialogContent>
    </Dialog>
  );
}

/** Problems the server found, by field. */
export const useActionErrors = () => fieldErrors(use(SaveContext)?.error);

export function ActionForm({ submit, ready = true, danger, run, message, children }: Task & { submit: string; ready?: boolean; danger?: boolean; children: ReactNode }) {
  const save = use(SaveContext)!;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (ready && !save.isPending) save.mutate({ run, message });
  };
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <fieldset disabled={save.isPending} className="min-w-0 space-y-5">
        {children}
      </fieldset>
      <Notice error={save.error} />
      <DialogFooter className="bg-transparent">
        <Button type="submit" variant={danger ? "destructive" : "default"} disabled={!ready} busy={save.isPending}>
          {submit}
        </Button>
      </DialogFooter>
    </form>
  );
}
