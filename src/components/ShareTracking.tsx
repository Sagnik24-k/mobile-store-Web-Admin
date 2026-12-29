import { Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/kit";
import { useSettings } from "@/lib/brand";
import { deviceName, type Job } from "@/lib/live";
import { useMe } from "@/lib/session";

/** Gives the customer their private link. WhatsApp opens with the text ready; a person presses send. */
export function ShareTracking({ job, size }: { job: Job; size?: "lg" | "sm" }) {
  const { shop_name } = useMe();
  const code = useSettings().data?.country_code;
  const url = job.tracking_url;
  if (!url) return null;
  const text = `${shop_name}: your ${deviceName(job.device)} is with us as ${job.number}. Follow the repair here: ${url}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied.");
    } catch {
      // Browsers allow copying only on HTTPS and localhost.
      window.prompt("Copy this link:", url);
    }
  };
  return (
    <>
      {job.customer?.whatsapp && code && (
        <Button size={size} variant="outline" asChild>
          <a href={`https://wa.me/${code}${job.customer.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            <MessageCircle /> WhatsApp
          </a>
        </Button>
      )}
      <Button size={size} variant="outline" onClick={copy}>
        <Copy /> Copy link
      </Button>
    </>
  );
}
