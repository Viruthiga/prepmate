import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CircleCheckBig,
  ClipboardCheck,
  GraduationCap,
  Pencil,
  Target,
} from "lucide-react";
import { useState } from "react";
import { ColumnChart, TrendChart } from "@/components/common/Charts";
import { QueryState } from "@/components/common/QueryState";
import { StatCard } from "@/components/common/StatCard";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { ResultsList } from "@/components/tests/ResultsList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { categoryLabel, PREPARATION_GOALS } from "@/data/constants";
import { useAttempts } from "@/hooks/useApi";
import { initials } from "@/lib/format";
import { buildDashboardMetrics } from "@/lib/progress";
import { ProfileEditDialog } from "./ProfileEditDialog";

const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "short" });

function ProfileCard({ user, profileCompletion, totalMarksScored }) {
  const [editing, setEditing] = useState(false);
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="bg-secondary text-lg font-bold text-secondary-foreground">
              {initials(user.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{user.fullName}</h2>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </Button>
      </div>
      <p className="mt-4 flex gap-2.5 text-sm">
        <GraduationCap className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          {user.degree}, {user.college}
          {user.department && <span className="block text-muted-foreground">{user.department}</span>}
          {user.graduationYear && (
            <span className="block text-muted-foreground">Graduating in {user.graduationYear}</span>
          )}
        </span>
      </p>
      {(profileCompletion !== undefined || totalMarksScored !== undefined) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-3 text-sm text-muted-foreground">
          {profileCompletion !== undefined && (
            <span>
              Profile completion:{" "}
              <strong className="font-semibold text-foreground">{profileCompletion}%</strong>
            </span>
          )}
          {totalMarksScored !== undefined && (
            <span>
              Total marks scored:{" "}
              <strong className="font-semibold text-foreground">{totalMarksScored}</strong>
            </span>
          )}
        </div>
      )}
      {editing && <ProfileEditDialog user={user} open={editing} onOpenChange={setEditing} />}
    </Card>
  );
}

function RecentActivities({ activities = [] }) {
  if (!activities.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Recent activity</h2>
      <Card className="px-5 py-2">
        <ul className="divide-y">
          {activities.slice(0, 6).map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="min-w-0 truncate">{item.description}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {shortDate.format(new Date(item.createdAt))}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}

function ProgressCard({ metrics }) {
  return (
    <section className="flex flex-col justify-between gap-8 rounded-xl bg-navy p-6 text-navy-foreground">
      <div>
        <h2 className="text-navy-muted">Overall preparation</h2>
        <p className="font-display text-5xl font-bold tabular-nums">{metrics.overallProgress}%</p>
      </div>
      <div>
        <Progress
          value={metrics.overallProgress}
          aria-label="Overall preparation progress"
          className="h-3 bg-navy-soft [&>div]:bg-lilac"
        />
        <p className="mt-3 text-sm text-navy-muted">
          Goal: {PREPARATION_GOALS.questions} questions and {PREPARATION_GOALS.tests} mock tests.
        </p>
      </div>
    </section>
  );
}

function DailyChallenge({ question }) {
  const attempts = useAttempts();
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Daily challenge</h2>
      {question ? (
        <QueryState query={attempts}>
          {(saved) => <QuestionCard question={question} attempt={saved[question.id]} />}
        </QueryState>
      ) : (
        <Card className="p-6 text-muted-foreground">
          There is no challenge today. Check again tomorrow.
        </Card>
      )}
    </section>
  );
}

function RecommendedTopics({ topics }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Work on these next</h2>
      <Card className="px-5 py-2">
        {topics.length === 0 ? (
          <p className="py-4 text-muted-foreground">
            Answer a few practice questions and your weakest topics will appear here.
          </p>
        ) : (
          <ul className="divide-y">
            {topics.map((item) => (
              <li
                key={`${item.category}-${item.topic}`}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{item.topic}</p>
                  <p className="text-sm text-muted-foreground">
                    {categoryLabel(item.category)}, {item.accuracy}% accuracy
                  </p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link
                    to="/aptitude"
                    search={{ category: item.category, q: item.topic }}
                    aria-label={`Practise ${item.topic}`}
                  >
                    Practise
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

function RecentResults({ results }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Recent test results</h2>
        <Button asChild variant="link" className="px-0">
          <Link to="/mock-tests">
            All tests
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <Card className="px-5 py-2">
        {results.length === 0 ? (
          <p className="py-4 text-muted-foreground">
            Take your first mock test to see a result here.
          </p>
        ) : (
          <ResultsList results={results.slice(0, 4)} />
        )}
      </Card>
    </section>
  );
}

export function DashboardView({ user, data }) {
  const metrics = buildDashboardMetrics(data);
  const trend = [...data.testResults].reverse().map((result) => ({
    date: shortDate.format(new Date(result.submittedAt)),
    score: result.scorePercent,
  }));
  const activity = data.dailyActivity.map((day) => ({
    day: weekday.format(new Date(day.date)),
    solved: day.solved,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Welcome back, {user.fullName.split(" ")[0]}
      </h1>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_2fr]">
        <ProgressCard metrics={metrics} />
        <div className="grid content-start gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={CircleCheckBig}
              label="Questions solved"
              value={metrics.questionsSolved}
            />
            <StatCard
              icon={ClipboardCheck}
              label="Tests completed"
              value={metrics.testsCompleted}
            />
            <StatCard
              icon={Target}
              label="Average accuracy"
              value={`${metrics.averageAccuracy}%`}
            />
          </div>
          <ProfileCard
            user={user}
            profileCompletion={data.summary?.profileCompletion}
            totalMarksScored={data.summary?.totalMarksScored}
          />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <TrendChart
          title="Mock test scores"
          data={trend}
          labelKey="date"
          valueKey="score"
          name="Score"
        />
        <ColumnChart
          title="Accuracy by area"
          data={metrics.categoryAccuracy}
          labelKey="label"
          valueKey="accuracy"
          name="Accuracy"
          percent
        />
        <ColumnChart
          title="Questions solved this week"
          data={activity}
          labelKey="day"
          valueKey="solved"
          name="Solved"
          color="var(--chart-2)"
        />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <DailyChallenge question={data.dailyChallenge} />
        <div className="space-y-6">
          <RecommendedTopics topics={metrics.recommendedTopics} />
          <RecentResults results={data.testResults} />
          <RecentActivities activities={data.summary?.recentActivities} />
        </div>
      </div>
    </div>
  );
}
