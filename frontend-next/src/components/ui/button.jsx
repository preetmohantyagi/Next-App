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
  href,
  className = "",
  children,
  tabIndex,
  ...props
}) {
  const isUnavailable = disabled || loading;
  const classes = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${variants[variant] ?? variants.primary} ${className}`;
  const content = (
    <>
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </>
  );

  if (href !== undefined) {
    return (
      <a
        {...props}
        href={isUnavailable ? undefined : href}
        className={classes}
        aria-busy={loading || undefined}
        aria-disabled={isUnavailable || undefined}
        tabIndex={isUnavailable ? -1 : tabIndex}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      {...props}
      type={type}
      className={classes}
      disabled={isUnavailable}
      aria-busy={loading || undefined}
    >
      {content}
    </button>
  );
}
