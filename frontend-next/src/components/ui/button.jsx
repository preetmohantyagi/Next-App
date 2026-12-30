const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/30",
  secondary:
    "bg-slate-100 text-text-primary hover:bg-slate-200 focus-visible:ring-slate-300",
  outline:
    "border border-border bg-surface text-text-primary hover:bg-slate-50 focus-visible:ring-primary/30",
  ghost:
    "bg-transparent text-text-primary hover:bg-slate-100 focus-visible:ring-primary/30",
};

export function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}
