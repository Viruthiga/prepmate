import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthFailure } from "@/components/auth/AuthFailure";
import { FormField } from "@/components/common/FormField";
import { PasswordInput } from "@/components/common/PasswordInput";
import { SelectField } from "@/components/common/SelectField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/context/SessionContext";
import { DEGREES } from "@/data/constants";
import { AuthLayout } from "@/layouts/AuthLayout";
import { pageHead } from "@/lib/pageHead";
import { graduationYears, registerSchema } from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead("Register", "Create a PrepMate account to track your placement preparation."),
  component: RegisterPage,
});

const toOption = (value) => ({ id: String(value), label: String(value) });

function RegisterPage() {
  const { register: createAccount } = useSession();
  const navigate = Route.useNavigate();
  const [failure, setFailure] = useState(null);
  const [verificationMessage, setVerificationMessage] = useState(null);
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      college: "",
      degree: "",
      graduationYear: "",
    },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFailure(null);
    setVerificationMessage(null);
    try {
      const result = await createAccount({ ...values, graduationYear: Number(values.graduationYear) });
      if (result.requiresVerification) {
        setVerificationMessage(
          result.message ??
            "Account created. Please verify your email address before logging in.",
        );
        form.reset();
        return;
      }
      await navigate({ to: "/dashboard" });
    } catch (error) {
      for (const [field, message] of Object.entries(error.fields ?? {})) {
        if (field in values) form.setError(field, { message });
      }
      setFailure(error);
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      description="Keep your practice, tests and resume in one place."
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <FormField label="Full name" error={errors.fullName?.message}>
          {(aria) => <Input {...aria} autoComplete="name" {...form.register("fullName")} />}
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          {(aria) => (
            <Input {...aria} type="email" autoComplete="email" {...form.register("email")} />
          )}
        </FormField>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <FormField
            label="Password"
            error={errors.password?.message}
            hint="8 or more characters, with a letter and a number"
          >
            {(aria) => (
              <PasswordInput {...aria} autoComplete="new-password" {...form.register("password")} />
            )}
          </FormField>
          <FormField label="Confirm password" error={errors.confirmPassword?.message}>
            {(aria) => (
              <PasswordInput
                {...aria}
                autoComplete="new-password"
                {...form.register("confirmPassword")}
              />
            )}
          </FormField>
        </div>
        <FormField label="College name" error={errors.college?.message}>
          {(aria) => <Input {...aria} autoComplete="organization" {...form.register("college")} />}
        </FormField>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="degree"
            label="Degree"
            placeholder="Choose a degree"
            options={DEGREES.map(toOption)}
            error={errors.degree?.message}
          />
          <SelectField
            control={form.control}
            name="graduationYear"
            label="Graduation year"
            placeholder="Choose a year"
            options={graduationYears().map(toOption)}
            error={errors.graduationYear?.message}
          />
        </div>
        {failure && <AuthFailure title="We couldn't create your account" error={failure} />}
        {verificationMessage && (
          <p
            role="status"
            className="rounded-lg bg-success-soft p-4 text-sm font-medium text-success"
          >
            {verificationMessage}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
