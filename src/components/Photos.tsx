import { useQuery } from "@tanstack/react-query";
import { Camera, ImageOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { call } from "@/api-client/index.ts";
import { Button } from "@/components/kit";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormat } from "@/lib/format";
import { photoTypes, type Job } from "@/lib/live";
import { api } from "@/lib/session";
import { cn } from "@/lib/utils";

/** Address for a file in memory, given back when it is not needed any more. */
export function useFileUrl(file: Blob | undefined) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!file) return setUrl(undefined);
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

const stages = { RECEIVED: "On arrival", REPAIR: "During repair", DELIVERY: "At delivery" };

/** Photos are private: they are fetched with the sign-in, so a copied address opens nothing. */
function Photo({ photo }: { photo: Job["photos"][number] }) {
  const { dateTime } = useFormat();
  const file = useQuery({
    queryKey: ["photo", photo.id],
    queryFn: () => call(api.GET("/api/v1/photos/{photo_id}", { params: { path: { photo_id: photo.id } }, parseAs: "blob" })),
    staleTime: Infinity,
  });
  const url = useFileUrl(file.data as Blob | undefined);
  const name = `${photo.side}, ${stages[photo.stage].toLowerCase()}`;
  if (file.error) {
    return (
      <div className="grid aspect-square place-items-center rounded-lg border text-muted-foreground" title="Photo not available">
        <ImageOff className="size-5" aria-label={`${name}: not available`} />
      </div>
    );
  }
  if (!url) return <Skeleton className="aspect-square rounded-lg" />;
  return (
    <Dialog>
      <DialogTrigger className="group overflow-hidden rounded-lg border text-left focus-visible:ring-3 focus-visible:ring-ring/50">
        <img src={url} alt={name} className="aspect-square w-full object-cover" />
        <span className="block truncate px-2 py-1.5 text-xs">
          <span className="font-medium">{photo.side}</span>
          <span className="block text-muted-foreground">{stages[photo.stage]}</span>
        </span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {photo.side} <span className="font-normal text-muted-foreground">{dateTime(photo.created_at)}</span>
          </DialogTitle>
        </DialogHeader>
        <img src={url} alt={name} className="max-h-[75dvh] w-full rounded-lg object-contain" />
      </DialogContent>
    </Dialog>
  );
}

export const PhotoGrid = ({ photos }: { photos: Job["photos"] }) => (
  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
    {photos.map((photo) => (
      <Photo key={photo.id} photo={photo} />
    ))}
  </div>
);

/** Opens the camera on a phone and the file window on a computer. */
export function PhotoSlot({ side, file, onChange }: { side: string; file?: Blob; onChange: (file: File | null) => void }) {
  const url = useFileUrl(file);
  return (
    <div className="relative">
      <label
        className={cn(
          "grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-lg border bg-card text-center focus-within:ring-3 focus-within:ring-ring/40 hover:bg-muted",
          !file && "border-dashed border-input",
        )}
      >
        {url ? (
          <img src={url} alt={`Photo: ${side}`} className="size-full object-cover" />
        ) : (
          <span className="space-y-1 text-xs text-muted-foreground">
            <Camera className="mx-auto size-5" aria-hidden />
            <span className="block">{side}</span>
          </span>
        )}
        <input
          type="file"
          accept={photoTypes}
          capture="environment"
          className="sr-only"
          aria-label={`Photo: ${side}`}
          onChange={(event) => {
            onChange(event.target.files?.[0] ?? null);
            event.target.value = "";
          }}
        />
      </label>
      {file && (
        <Button size="icon-xs" variant="secondary" className="absolute top-1.5 right-1.5" aria-label={`Remove photo: ${side}`} onClick={() => onChange(null)}>
          <X />
        </Button>
      )}
    </div>
  );
}
