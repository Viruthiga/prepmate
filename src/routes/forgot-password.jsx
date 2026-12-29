import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFailure } from "@/components/auth/AuthFailure";
import { FormField } from "@/components/common/FormField";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/layouts/AuthLayout";
import { pageHead } from "@/lib/pageHead";
import { forgotPasswordSchema } from "@/lib/validation";
import { authService } from "@/services/authService";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Forgot password", "Ask for a link to reset your PrepMate password."),
  component: ForgotPasswordPage,
});

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Enter the password again"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords do not match",
  });

function extractRecoveryToken() {
  if (typeof window === "undefined") return null;
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  if (hashParams.get("type") === "recovery" && hashParams.get("access_token")) {
    return hashParams.get("access_token");
  }
  const queryParams = new URLSearchParams(window.location.search);
  if (queryParams.get("type") === "recovery" && queryParams.get("access_token")) {
    return queryParams.get("access_token");
  }
  return null;
}

function ResetPasswordForm({ accessToken }) {
  const [failure, setFailure] = useState(null);
  const [updated, setUpdated] = useState(false);
  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFailure(null);
    try {
      await authService.resetPassword({ accessToken, newPassword: values.password });
      setUpdated(true);
      form.reset();
    } catch (error) {
      setFailure(error);
    }
  });

  return (
    <AuthLayout title="Set a new password" description="Choose a strong password for your account.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormField
          label="New password"
          error={errors.password?.message}
          hint="8 or more characters, with a letter and a number"
        >
          {(aria) => (
            <PasswordInput {...aria} autoComplete="new-password" {...form.register("password")} />
          )}
        </FormField>
        <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
          {(aria) => (
            <PasswordInput
              {...aria}
              autoComplete="new-password"
              {...form.register("confirmPassword")}
            />
          )}
        </FormField>
        {failure && <AuthFailure title="We couldn't reset your password" error={failure} />}
        {updated && (
          <p
            role="status"
            className="rounded-lg bg-success-soft p-4 text-sm font-medium text-success"
          >
            Your password has been updated. You can now log in.
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || updated}>
          {isSubmitting ? "Updating…" : "Update password"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}

function ForgotPasswordPage() {
  const [recoveryToken, setRecoveryToken] = useState(null);
  const [failure, setFailure] = useState(null);
  const [sentTo, setSentTo] = useState(null);

  useEffect(() => {
    setRecoveryToken(extractRecoveryToken());
  }, []);

  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { errors, isSubmitting } = form.formState;

  if (recoveryToken) {
    return <ResetPasswordForm accessToken={recoveryToken} />;
  }

  const submit = form.handleSubmit(async (values) => {
    setFailure(null);
    setSentTo(null);
    try {
      await authService.requestPasswordReset(values);
      setSentTo(values.email);
    } catch (error) {
      setFailure(error);
    }
  });

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email you registered with and we'll send you a reset link."
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormField label="Email" error={errors.email?.message}>
          {(aria) => (
            <Input {...aria} type="email" autoComplete="email" {...form.register("email")} />
          )}
        </FormField>
        {failure && <AuthFailure title="We couldn't send the link" error={failure} />}
        {sentTo && (
          <p
            role="status"
            className="rounded-lg bg-success-soft p-4 text-sm font-medium text-success"
          >
            If {sentTo} has an account, a reset link is on its way.
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
