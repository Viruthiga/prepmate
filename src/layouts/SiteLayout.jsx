import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSession } from "@/context/SessionContext";

const siteLinks = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const footerGroups = [
  {
    title: "Practise",
    links: [
      { to: "/aptitude", label: "Aptitude practice" },
      { to: "/mock-tests", label: "Mock tests" },
      { to: "/companies", label: "Company preparation" },
    ],
  },
  {
    title: "Get hired",
    links: [
      { to: "/interview", label: "Interview preparation" },
      { to: "/resume", label: "Resume builder" },
      { to: "/dashboard", label: "Student dashboard" },
    ],
  },
  {
    title: "PrepMate",
    links: [
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
      { to: "/admin", label: "Admin" },
    ],
  },
];

function AccountButtons({ onNavigate }) {
  const { user } = useSession();
  if (user) {
    return (
      <Button asChild>
        <Link to="/dashboard" onClick={onNavigate}>
          Go to dashboard
        </Link>
      </Button>
    );
  }
  return (
    <>
      <Button asChild variant="ghost">
        <Link to="/login" onClick={onNavigate}>
          Login
        </Link>
      </Button>
      <Button asChild>
        <Link to="/register" onClick={onNavigate}>
          Register
        </Link>
      </Button>
    </>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {siteLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: true }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <AccountButtons />
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex flex-col">
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription className="sr-only">Pages of the PrepMate website</SheetDescription>
            <nav aria-label="Mobile" className="flex flex-col">
              {siteLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={close}
                  activeOptions={{ exact: true }}
                  className="border-b py-3.5 text-lg font-medium data-[status=active]:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-2 grid gap-2">
              <AccountButtons onNavigate={close} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-navy-muted">
            AI-powered placement preparation platform for college students.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="font-sans text-sm font-semibold">{group.title}</h2>
              <ul className="mt-3 space-y-1">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-block py-1 text-sm text-navy-muted transition-colors hover:text-navy-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <p className="mx-auto max-w-6xl border-t border-navy-foreground/15 px-4 py-6 text-sm text-navy-muted sm:px-6">
        PrepMate is an independent student project. It is not affiliated with the companies it helps
        you prepare for.
      </p>
    </footer>
  );
}

export function SiteLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
