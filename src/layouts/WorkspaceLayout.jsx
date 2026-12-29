import { Link } from "@tanstack/react-router";
import {
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  PencilLine,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/common/Logo";
import { SampleDataNote } from "@/components/common/SampleDataNote";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSession } from "@/context/SessionContext";
import { initials } from "@/lib/format";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/aptitude", label: "Aptitude practice", icon: PencilLine },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/mock-tests", label: "Mock tests", icon: ClipboardList },
  { to: "/interview", label: "Interview prep", icon: MessagesSquare },
  { to: "/resume", label: "Resume builder", icon: FileText },
];
const adminLink = { to: "/admin", label: "Admin", icon: ShieldCheck };

function WorkspaceNav({ onNavigate }) {
  const { user } = useSession();
  const items = user?.role === "admin" ? [...links, adminLink] : links;
  return (
    <nav aria-label="Workspace" className="space-y-1">
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-navy-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-foreground"
        >
          <Icon className="size-[18px] shrink-0" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function AccountMenu() {
  const { ready, user, logout } = useSession();
  if (!ready) return <div className="h-10" />;
  if (!user) {
    return (
      <div className="flex gap-2">
        <Button asChild variant="ghost">
          <Link to="/login">Login</Link>
        </Button>
        <Button asChild>
          <Link to="/register">Register</Link>
        </Button>
      </div>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Avatar className="size-10">
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
            {initials(user.fullName)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <span className="block truncate">{user.fullName}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout}>
          <LogOut aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function WorkspaceLayout({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 bg-sidebar px-4 py-5 text-sidebar-foreground lg:flex">
        <Logo className="px-2" />
        <WorkspaceNav />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon-lg" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-sidebar-border bg-sidebar text-sidebar-foreground"
              >
                <SheetTitle className="sr-only">Workspace menu</SheetTitle>
                <SheetDescription className="sr-only">Preparation tools</SheetDescription>
                <Logo className="mb-8" />
                <WorkspaceNav onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <Logo />
          </div>
          <Link
            to="/"
            className="hidden text-sm font-medium text-muted-foreground hover:text-foreground lg:block"
          >
            Back to website
          </Link>
          <AccountMenu />
        </header>
        <SampleDataNote />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
