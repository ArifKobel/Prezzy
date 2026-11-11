import { Button } from "@Prezzy/ui/components/button";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { AuthField } from "@/components/auth-field";
import GoogleSignInButton from "@/components/google-sign-in-button";
import { useSignup } from "@/lib/api/auth";

export default function SignUpForm({
  onSwitchToSignIn,
  onSuccess,
  hideGoogle = false,
}: {
  onSwitchToSignIn: () => void;
  onSuccess?: () => void;
  hideGoogle?: boolean;
}) {
  const navigate = useNavigate({ from: "/login" });
  const signup = useSignup();

  const form = useForm({
    defaultValues: { email: "", password: "", name: "" },
    onSubmit: async ({ value }) => {
      try {
        await signup({ email: value.email, password: value.password, name: value.name });
        if (onSuccess) onSuccess();
        else navigate({ to: "/dashboard" });
        toast.success("Account created");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Sign up failed");
      }
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        email: z.email("Invalid email address"),
        password: z.string().min(8, "Password must be at least 8 characters"),
      }),
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-fg-strong">Create your account</h1>
      <p className="mt-1 text-sm text-fg-subtle">Free, open source, ready in a minute.</p>

      {hideGoogle ? null : <GoogleSignInButton />}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="mt-6 flex flex-col gap-4"
      >
        <form.Field name="name">
          {(field) => (
            <AuthField
              name={field.name}
              label="Name"
              autoComplete="name"
              value={field.state.value}
              errors={field.state.meta.errors}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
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
              autoComplete="new-password"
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
              Create account
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="mt-6 text-sm text-fg-subtle">
        Already have an account?{" "}
        <button type="button" onClick={onSwitchToSignIn} className="font-medium text-fg-strong hover:underline">
          Sign in
        </button>
      </p>
    </div>
  );
}
