import { Field, FieldLabel } from "@Prezzy/ui/components/field";
import { Input } from "@Prezzy/ui/components/input";

export function AuthField({
  name,
  label,
  type = "text",
  autoComplete,
  value,
  errors,
  onBlur,
  onChange,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  value: string;
  errors: Array<{ message?: string } | undefined>;
  onBlur: () => void;
  onChange: (value: string) => void;
}) {
  const message = errors.find((e) => e?.message)?.message;
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={value}
        aria-invalid={message ? true : undefined}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
      />
      {message && <p className="text-xs font-medium text-danger-fg">{message}</p>}
    </Field>
  );
}
