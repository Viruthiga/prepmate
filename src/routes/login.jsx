import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { AuthFailure } from "@/components/auth/AuthFailure";
import { FormField } from "@/components/common/FormField";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useSession } from "@/context/SessionContext";
import { AuthLayout } from "@/layouts/AuthLayout";
import { pageHead } from "@/lib/pageHead";
import { loginSchema } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Login", "Log in to PrepMate to see your preparation progress."),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useSession();
  const navigate = Route.useNavigate();
  const [failure, setFailure] = useState(null);
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFailure(null);
    try {
      const user = await login(values);
      await navigate({ to: user.role === "admin" ? "/admin" : "/dashboard" });
    } catch (error) {
      setFailure(error);
    }
  });

  return (
    <AuthLayout title="Welcome back" description="Log in to pick up where you stopped.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormField label="Email" error={errors.email?.message}>
          {(aria) => (
            <Input {...aria} type="email" autoComplete="email" {...form.register("email")} />
          )}
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          {(aria) => (
            <PasswordInput
              {...aria}
              autoComplete="current-password"
              {...form.register("password")}
            />
          )}
        </FormField>
        <div className="flex items-center justify-between gap-4">
          <Controller
            control={form.control}
            name="remember"
            render={({ field }) => (
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
                Remember me
              </label>
            )}
          />
          <Link
            to="/forgot-password"
            className="py-2 text-sm font-semibold text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        {failure && <AuthFailure title="We couldn't log you in" error={failure} />}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to PrepMate?{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
