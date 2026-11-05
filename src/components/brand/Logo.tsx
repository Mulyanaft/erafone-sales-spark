import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-9 items-center justify-center rounded-xl bg-hero text-primary-foreground shadow-elevated",
        className,
      )}
    >
      <span className="text-lg font-black leading-none">e</span>
      <Sparkles className="absolute -right-1 -top-1 size-3.5 rounded-full bg-primary-foreground p-0.5 text-primary" />
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-extrabold tracking-tight text-foreground">Erafone</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            AI Sales Copilot
          </span>
        </span>
      )}
    </span>
  );
}
