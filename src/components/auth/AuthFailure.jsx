import { Link } from "@tanstack/react-router";
import { FormError } from "@/components/common/FormError";

/** Explains why an account request failed. It never lets the visitor in. */
export function AuthFailure({ title, error }) {
  if (error.code !== "BACKEND_NOT_CONNECTED") {
    return <FormError title={title}>{error.message}</FormError>;
  }
  return (
    <FormError title="Accounts aren't available yet">
      The PrepMate server isn't connected, so we can't check or create accounts. You can{" "}
      <Link to="/aptitude" className="font-semibold text-primary underline underline-offset-4">
        practise without an account
      </Link>{" "}
      for now.
    </FormError>
  );
}
