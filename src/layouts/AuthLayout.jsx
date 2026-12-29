import { Logo } from "@/components/common/Logo";
import { AnswerSheetArt } from "@/components/auth/AnswerSheetArt";

export function AuthLayout({ title, description, children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-navy-foreground lg:flex">
        <Logo />
        <AnswerSheetArt />
        <p className="max-w-sm font-display text-2xl font-semibold text-balance">
          Fill in one more answer today than you did yesterday.
        </p>
      </aside>
      <main className="flex flex-col px-4 py-6 sm:px-8 lg:justify-center lg:py-12">
        <Logo className="lg:hidden" />
        <div className="mx-auto w-full max-w-md py-10 lg:py-0">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
