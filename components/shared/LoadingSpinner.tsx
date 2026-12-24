import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-stone-200/80 shadow-2xs gap-3">
      <div className="size-11 rounded-2xl bg-primary/[0.08] flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
      <span className="text-xs font-semibold text-stone-500">{title}</span>
    </div>
  );
}
