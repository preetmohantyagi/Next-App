import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  visible,
  onToggle,
  error,
  autoComplete = "current-password",
}) {
  const VisibilityIcon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        label={label}
        type={visible ? "text" : "password"}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
        error={error}
        className="pr-12"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        aria-pressed={visible}
        aria-controls={id}
        className="absolute right-2 top-7 grid size-9 place-items-center rounded-lg text-text-secondary transition-colors hover:bg-slate-100 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <VisibilityIcon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
