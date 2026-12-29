import { CloudOff, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "./StateMessage";

export function CardListSkeleton({ count = 3, className = "h-40" }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={`w-full rounded-xl ${className}`} />
      ))}
    </div>
  );
}

/**
 * Shows the loading, error or empty state of a request, or its data.
 * `children` is a function that receives the loaded data.
 */
export function QueryState({ query, loading, isEmpty, empty, children }) {
  if (query.isPending) return loading ?? <CardListSkeleton />;

  if (query.isError) {
    const missing = query.error.status === 404;
    return (
      <StateMessage
        role="alert"
        tone="error"
        icon={missing ? SearchX : CloudOff}
        title={missing ? "Nothing here" : "This didn't load"}
        description={query.error.message}
      >
        {!missing && (
          <Button onClick={() => query.refetch()} disabled={query.isFetching}>
            {query.isFetching ? "Trying again…" : "Try again"}
          </Button>
        )}
      </StateMessage>
    );
  }

  if (isEmpty?.(query.data)) return empty;
  return children(query.data);
}
