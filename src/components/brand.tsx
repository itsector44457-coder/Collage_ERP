import { cn } from "./ui";

/** Gradient brand mark used on the public site and login screen. */
export function BrandMark({
  className,
  label = "esg",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-amber-400 font-black tracking-tight text-white shadow-sm",
        className,
      )}
    >
      {label}
      <span className="absolute -right-1 -bottom-1 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-white" />
    </span>
  );
}
