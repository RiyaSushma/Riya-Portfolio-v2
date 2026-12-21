import { cn } from "@/lib/utils";

interface SectionLabelProps {
  index: string;
  label: string;
  className?: string;
}

export function SectionLabel({ label, className }: SectionLabelProps) {
  return (
    <p className={cn("mono-label flex items-center gap-3", className)}>
      {label}
    </p>
  );
}
