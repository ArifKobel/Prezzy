import { Button } from "@Prezzy/ui/components/button";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { AuthField } from "@/components/auth-field";
import GoogleSignInButton from "@/components/google-sign-in-button";
import { useLogin } from "@/lib/api/auth";

export default function SignInForm({
  onSwitchToSignUp,
  onSuccess,
  hideGoogle = false,
}: {
  onSwitchToSignUp: () => void;
  onSuccess?: () => void;
  hideGoogle?: boolean;
}) {
  const navigate = useNavigate({ from: "/login" });
  const login = useLogin();

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      try {
        await login({ email: value.email, password: value.password });
        if (onSuccess) onSuccess();
        else navigate({ to: "/dashboard" });
        toast.success("Welcome back");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Sign in failed");
      }
    },
    validators: {
      onSubmit: z.object({
        email: z.email("Invalid email address"),
        password: z.string().min(8, "Password must be at least 8 characters"),
      }),
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-fg-strong">Welcome back</h1>
      <p className="mt-1 text-sm text-fg-subtle">Sign in to keep working on your decks.</p>

      {hideGoogle ? null : <GoogleSignInButton />}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="mt-6 flex flex-col gap-4"
      >
        <form.Field name="email">
          {(field) => (
            <AuthField
              name={field.name}
              label="Email"
              type="email"
              autoComplete="email"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <AuthField
              name={field.name}
              label="Password"
              type="password"
              autoComplete="current-password"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <form.Subscribe selector={(s) => ({ canSubmit: s.canSubmit, isSubmitting: s.isSubmitting })}>
          {({ canSubmit, isSubmitting }) => (
            <Button type="submit" size="lg" className="mt-2 w-full" disabled={!canSubmit} loading={isSubmitting}>
              Sign in
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="mt-6 text-sm text-fg-subtle">
        No account yet?{" "}
        <button type="button" onClick={onSwitchToSignUp} className="font-medium text-fg-strong hover:underline">
          Create one
        </button>
      </p>
    </div>
  );
}
