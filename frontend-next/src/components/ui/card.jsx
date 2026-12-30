export function Card({
  children,
  shadow = false,
  className = "",
  ...props
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface p-6 ${
        shadow ? "shadow-sm" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
