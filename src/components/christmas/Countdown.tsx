import { useEffect, useState } from "react";
import { CHRISTMAS_COUPON_END } from "@/lib/christmas";

function remaining() {
  const ms = CHRISTMAS_COUPON_END.getTime() - Date.now();
  if (ms <= 0) return null;
  const total = Math.floor(ms / 1000);
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
  };
}

export function ChristmasCountdown({ className = "" }: { className?: string }) {
  const [left, setLeft] = useState(remaining);

  useEffect(() => {
    const id = setInterval(() => setLeft(remaining()), 30000);
    return () => clearInterval(id);
  }, []);

  if (!left) return <span className={className}>Campanha de Natal encerrada</span>;

  return (
    <span className={className}>
      Termina em{" "}
      <strong className="font-display font-bold">
        {left.d}d {left.h}h {left.m}min
      </strong>
    </span>
  );
}
