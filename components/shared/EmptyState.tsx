import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 px-6 text-center min-h-[260px] animate-in fade-in zoom-in-95 duration-300">
      <div className="size-16 bg-primary/[0.07] border border-primary/15 rounded-2xl flex items-center justify-center mb-5 shadow-2xs">
        {Icon ? (
          <Icon className="size-8 text-primary" />
        ) : (
          <div className="size-8 bg-primary/20 rounded-full" />
        )}
      </div>
      <h3 className="text-base sm:text-lg font-bold text-stone-900 mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-stone-500 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionHref ? (
        <Link href={actionHref} className={buttonVariants({ size: "sm" })}>
          {actionLabel}
        </Link>
      ) : onAction ? (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
