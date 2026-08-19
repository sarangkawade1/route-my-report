import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  FilePlus2,
  LayoutDashboard,
  ListChecks,
  Menu,
  Settings2,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ROLES, type Role } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; roles?: Role[] };

const NAV: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/complaints", label: "Complaints", icon: ListChecks },
  { to: "/new", label: "Raise a complaint", icon: FilePlus2, roles: ["Student"] },
  { to: "/committees", label: "Committees", icon: Users },
  { to: "/analytics", label: "Analytics", icon: BarChart3, roles: ["SAC", "Administration", "System Admin"] },
  { to: "/routing-rules", label: "Routing rules", icon: Settings2, roles: ["System Admin"] },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = usePortal();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = NAV.filter((i) => !i.roles || i.roles.includes(role));

  return (
    <nav className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon }) => {
        const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-lg bg-primary font-display text-lg text-primary-foreground">
        X
      </span>
      <div className="leading-tight">
        <p className="font-display text-base">XLRI Delhi</p>
        <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
          Complaint routing
        </p>
      </div>
    </div>
  );
}

function RoleSwitcher() {
  const { role, setRole, identity } = usePortal();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-[11px] font-bold tracking-widest text-muted-foreground uppercase sm:block">
        Demo role
      </span>
      <Select value={role} onValueChange={(v) => setRole(v as Role)}>
        <SelectTrigger
          aria-label="Demo role"
          className="h-10 w-[10.5rem] border-primary/30 bg-card font-semibold sm:w-[13rem]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {r}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="hidden text-right leading-tight lg:block">
        <p className="text-sm font-semibold">{identity.name}</p>
        <p className="text-[11px] text-muted-foreground">{identity.context}</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-surface/85 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                aria-label="Open navigation"
                className="grid size-10 place-items-center rounded-lg border bg-card lg:hidden"
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-5">
                <div className="mb-6">
                  <Brand />
                </div>
                <NavList onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="hidden lg:block">
              <Brand />
            </div>
            <span className="font-display text-lg lg:hidden">XLRI Complaints</span>
          </div>
          <RoleSwitcher />
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r bg-surface/50 p-4 lg:block">
          <NavList />
          <p className="mt-6 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
            Demo environment with mock data. Switch the role in the top bar to see each dashboard.
          </p>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
