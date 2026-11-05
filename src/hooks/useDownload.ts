import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { getDownloadUrl } from "@/lib/shop.functions";

export function useDownload() {
  const dl = useServerFn(getDownloadUrl);
  const [busy, setBusy] = useState(false);
  const run = async (orderId: string) => {
    setBusy(true);
    try {
      const { url } = await dl({ data: { orderId } });
      window.location.href = url;
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return { run, busy };
}

