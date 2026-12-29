import { Link } from "@tanstack/react-router";
import { Lock, ShieldAlert } from "lucide-react";
import { CardListSkeleton } from "@/components/common/QueryState";
import { StateMessage } from "@/components/common/StateMessage";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/SessionContext";
import { isBackendConnected } from "@/services/config";

/**
 * Shows `children` only to a signed-in person with the right role.
 * This hides screens; the backend must still check every request.
 */
export function RequireAccount({ role, title, children }) {
  const { ready, user } = useSession();

  if (!ready) return <CardListSkeleton />;

  if (!user) {
    return (
      <StateMessage
        icon={Lock}
        title={title}
        description={
          isBackendConnected
            ? "This page is private. Log in with your PrepMate account to open it."
            : "This page opens after a real login, once the PrepMate server is connected. Practice, mock tests, interviews and the resume builder are open now."
        }
      >
        <Button asChild>
          <Link to="/login">Log in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/aptitude">Practise without an account</Link>
        </Button>
      </StateMessage>
    );
  }

  if (role && user.role !== role) {
    return (
      <StateMessage
        icon={ShieldAlert}
        title="This page is for admins"
        description="Your account does not have admin access."
      >
        <Button asChild>
          <Link to="/dashboard">Go to your dashboard</Link>
        </Button>
      </StateMessage>
    );
  }

  return children;
}
