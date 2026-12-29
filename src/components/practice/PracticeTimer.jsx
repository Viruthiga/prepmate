import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/format";

export function PracticeTimer({ timer, onReset }) {
  return (
    <div className="flex items-center gap-1 rounded-full border bg-card py-1 pl-4 pr-1 shadow-card">
      <Timer className="size-4 text-primary" aria-hidden="true" />
      <span
        role="timer"
        aria-label="Practice time"
        className="min-w-14 text-center font-semibold tabular-nums"
      >
        {formatClock(timer.seconds)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        onClick={timer.toggle}
        aria-label={timer.running ? "Pause timer" : "Resume timer"}
      >
        {timer.running ? <Pause /> : <Play />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        onClick={onReset}
        aria-label="Reset timer"
      >
        <RotateCcw />
      </Button>
    </div>
  );
}
