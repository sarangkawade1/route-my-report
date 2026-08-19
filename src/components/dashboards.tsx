import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Database,
  FilePlus2,
  Gauge,
  Inbox,
  ShieldAlert,
  Timer,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import { ComplaintCard } from "@/components/ComplaintCard";
import { StatusBadge } from "@/components/StatusBadge";
import {
  CATEGORIES,
  COMMITTEES,
  ROLE_IDENTITY,
  committeeById,
  isBreached,
  type Complaint,
} from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: typeof Inbox;
  tone?: "default" | "alert" | "good";
}) {
  const toneClass =
    tone === "alert" ? "text-destructive" : tone === "good" ? "text-success" : "text-primary";
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">{label}</p>
        <Icon className={`size-4 ${toneClass}`} />
      </div>
      <p className={`mt-2 font-display text-3xl ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl">{title}</h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-card hairline-grid">
      <h1 className="text-2xl leading-tight sm:text-3xl">{title}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

const open = (c: Complaint) => c.status !== "Resolved" && c.status !== "Closed";

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{text}</div>
  );
}

function ComplaintGrid({ items, empty }: { items: Complaint[]; empty: string }) {
  if (items.length === 0) return <EmptyState text={empty} />;
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((c) => (
        <ComplaintCard key={c.id} complaint={c} />
      ))}
    </div>
  );
}

export function RoleDashboard() {
  const { role, visibleComplaints, complaints, identity } = usePortal();

  if (role === "Student") {
    const mine = visibleComplaints;
    return (
      <>
        <Header
          title={`Namaste, ${identity.name.split(" ")[0]}`}
          subtitle="Raise a campus complaint and it is auto-routed to the right committee. Track every step until it is resolved."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="My complaints" value={mine.length} icon={ClipboardList} />
          <Stat label="Open" value={mine.filter(open).length} icon={Inbox} />
          <Stat label="Resolved" value={mine.filter((c) => !open(c)).length} icon={CheckCircle2} tone="good" />
          <Stat label="Past SLA" value={mine.filter(isBreached).length} icon={AlertTriangle} tone="alert" />
        </div>
        <Section
          title="My complaints"
          description="Newest first"
          action={
            <Link
              to="/new"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <FilePlus2 className="size-4" /> Raise a complaint
            </Link>
          }
        >
          <ComplaintGrid items={mine} empty="You haven't raised any complaints yet." />
        </Section>
      </>
    );
  }

  if (role === "Committee Member" || role === "Committee Head") {
    const committee = committeeById(ROLE_IDENTITY[role].committee!);
    const items = visibleComplaints;
    const mineAssigned = items.filter((c) => c.assignee === identity.name && open(c));
    const unassigned = items.filter((c) => !c.assignee && open(c));

    return (
      <>
        <Header
          title={committee.name}
          subtitle={
            role === "Committee Head"
              ? `You are the head of this committee. Assign work, resolve cases, or escalate to SAC. Committee SLA is ${committee.slaDays} days.`
              : `You are handling cases assigned to you. Committee SLA is ${committee.slaDays} days.`
          }
        />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Committee queue" value={items.filter(open).length} icon={Inbox} />
          <Stat label="Assigned to me" value={mineAssigned.length} icon={ClipboardList} />
          <Stat label="Unassigned" value={unassigned.length} icon={Timer} />
          <Stat label="Past SLA" value={items.filter(isBreached).length} icon={AlertTriangle} tone="alert" />
        </div>

        {role === "Committee Head" ? (
          <Section title="Needs assignment" description="Route these to a committee member">
            <ComplaintGrid items={unassigned} empty="Everything in the queue has an owner." />
          </Section>
        ) : (
          <Section title="Assigned to me">
            <ComplaintGrid items={mineAssigned} empty="No cases assigned to you right now." />
          </Section>
        )}

        <Section title="Full committee queue">
          <ComplaintGrid items={items.filter(open)} empty="No open complaints for this committee." />
        </Section>
      </>
    );
  }

  if (role === "SAC") {
    const escalated = complaints.filter((c) => c.escalated && open(c));
    return (
      <>
        <Header
          title="Student Affairs Council"
          subtitle="Cross-committee oversight. Escalations land here when a committee cannot close a case on its own."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Escalated to SAC" value={escalated.length} icon={ShieldAlert} tone="alert" />
          <Stat label="Open campus-wide" value={complaints.filter(open).length} icon={Inbox} />
          <Stat label="Committees active" value={COMMITTEES.length} icon={Users} />
          <Stat
            label="Resolved this term"
            value={complaints.filter((c) => !open(c)).length}
            icon={CheckCircle2}
            tone="good"
          />
        </div>
        <Section title="Escalations awaiting SAC review">
          <ComplaintGrid items={escalated} empty="No open escalations. Committees are on top of things." />
        </Section>
        <Section title="Committee load">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {COMMITTEES.map((c) => {
              const list = complaints.filter((x) => x.committee === c.id);
              return (
                <div key={c.id} className="rounded-xl border bg-card p-4 shadow-card">
                  <p className="font-semibold">{c.short}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Head: {c.head}</p>
                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <span className="font-display text-2xl text-primary">{list.filter(open).length}</span>
                    <span className="text-xs text-muted-foreground">
                      open · {list.filter(isBreached).length} past SLA
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      </>
    );
  }

  if (role === "Administration") {
    const breached = complaints.filter(isBreached);
    const resolutionRate = Math.round(
      (complaints.filter((c) => !open(c)).length / Math.max(complaints.length, 1)) * 100,
    );
    return (
      <>
        <Header
          title="Administration overview"
          subtitle="Institution-wide view of grievance health: SLA compliance, escalations and committee performance."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Total complaints" value={complaints.length} icon={ClipboardList} />
          <Stat label="SLA breaches" value={breached.length} icon={AlertTriangle} tone="alert" />
          <Stat label="Resolution rate" value={`${resolutionRate}%`} icon={Gauge} tone="good" />
          <Stat
            label="Critical open"
            value={complaints.filter((c) => c.priority === "Critical" && open(c)).length}
            icon={ShieldAlert}
            tone="alert"
          />
        </div>
        <Section
          title="SLA breaches needing intervention"
          action={
            <Link to="/analytics" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              View analytics <ArrowUpRight className="size-4" />
            </Link>
          }
        >
          <ComplaintGrid items={breached} empty="No SLA breaches. Committees are within turnaround targets." />
        </Section>
        <Section title="Latest activity">
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            {complaints.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                to="/complaints/$id"
                params={{ id: c.id }}
                className="flex items-center justify-between gap-3 border-b px-4 py-3 text-sm last:border-b-0 hover:bg-secondary/60"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{c.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.id} · {committeeById(c.committee).short}
                  </span>
                </span>
                <StatusBadge status={c.status} />
              </Link>
            ))}
          </div>
        </Section>
      </>
    );
  }

  return (
    <>
      <Header
        title="System administration"
        subtitle="Configure committees, routing rules and portal data. All values here are mock data for the demo."
      />
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Committees" value={COMMITTEES.length} icon={Users} />
        <Stat label="Routing rules" value={CATEGORIES.length} icon={Database} />
        <Stat label="Complaints in store" value={complaints.length} icon={ClipboardList} />
        <Stat
          label="Members mapped"
          value={COMMITTEES.reduce((n, c) => n + c.members.length, 0)}
          icon={Users}
        />
      </div>
      <Section
        title="Routing configuration"
        description="Every complaint category maps to exactly one owning committee"
        action={
          <Link to="/routing-rules" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            Manage rules <ArrowUpRight className="size-4" />
          </Link>
        }
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {COMMITTEES.map((c) => (
            <div key={c.id} className="rounded-xl border bg-card p-4 shadow-card">
              <p className="font-semibold">{c.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                SLA {c.slaDays}d · {c.members.length} members
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CATEGORIES.filter((cat) => cat.committee === c.id).map((cat) => (
                  <span key={cat.id} className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                    {cat.label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
