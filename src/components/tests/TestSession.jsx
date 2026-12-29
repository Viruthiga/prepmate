import { useNavigate } from "@tanstack/react-router";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useSession } from "@/context/SessionContext";
import { useSubmitTest } from "@/hooks/useApi";
import { isBackendConnected } from "@/services/config";
import { createPersistentStore } from "@/services/persistentStore";
import { testService } from "@/services/testService";
import { TestInstructions } from "./TestInstructions";
import { TestRunner } from "./TestRunner";

/**
 * Runs one test. When connected to the backend and signed in, starts a server-tracked
 * attempt so start time, expiry, ownership and duplicate submissions are enforced server-side.
 */
export function TestSession({ test }) {
  const { user } = useSession();
  const [store] = useState(() =>
    createPersistentStore(`prepmate.attempt.${test.id}`, null, () => window.sessionStorage),
  );
  const [starting, setStarting] = useState(false);
  const attempt = useSyncExternalStore(store.subscribe, store.get, store.getInitial);
  const submit = useSubmitTest();
  const navigate = useNavigate();

  const start = async () => {
    if (starting) return;
    if (isBackendConnected && !user) {
      toast.error("Please log in to take a tracked mock test.");
      await navigate({ to: "/login" });
      return;
    }

    setStarting(true);
    try {
      let attemptId = null;
      let startedAt = Date.now();
      let endsAt = startedAt + test.durationMinutes * 60_000;

      if (isBackendConnected && user) {
        const serverAttempt = await testService.startAttempt(test.id);
        if (serverAttempt?.attemptId) {
          attemptId = serverAttempt.attemptId;
          startedAt = new Date(serverAttempt.startedAt).getTime();
          endsAt = new Date(serverAttempt.expiresAt).getTime();
        }
      }

      store.set({
        attemptId,
        startedAt,
        endsAt,
        current: 0,
        answers: {},
        marked: [],
        visited: [test.questions[0].id],
      });
    } catch (error) {
      toast.error(error?.message ?? "Could not start the mock test. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  const finish = () => {
    if (submit.isPending) return;
    const { attemptId, answers, startedAt, endsAt } = store.get();
    const timeTakenSeconds = Math.round((Math.min(Date.now(), endsAt) - startedAt) / 1000);
    submit.mutate(
      { testId: test.id, answers, timeTakenSeconds, ...(attemptId ? { attemptId } : {}) },
      {
        onSuccess: async (result) => {
          await navigate({
            to: "/mock-tests/results/$resultId",
            params: { resultId: result.id },
            replace: true,
          });
          store.set(null);
        },
      },
    );
  };

  if (!attempt) return <TestInstructions test={test} onStart={start} />;
  return (
    <TestRunner
      test={test}
      attempt={attempt}
      update={(changes) => store.set((current) => ({ ...current, ...changes }))}
      onFinish={finish}
      submitting={submit.isPending || submit.isSuccess}
      submitError={submit.error}
    />
  );
}
