import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, Clock, User } from "lucide-react";

import { PriorityTag, StatusBadge } from "@/components/StatusBadge";
import { committeeById, daysSince, isBreached, type Complaint } from "@/lib/mock-data";
import { categoryLabel } from "@/lib/portal-store";

export function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const committee = committeeById(complaint.committee);
  const breached = isBreached(complaint);

  return (
    <Link
      to="/complaints/$id"
      params={{ id: complaint.id }}
      className="group block rounded-xl border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {complaint.id} · {categoryLabel(complaint.categoryId)}
          </p>
          <h3 className="mt-1 truncate text-lg leading-snug">{complaint.title}</h3>
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{complaint.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <StatusBadge status={complaint.status} />
        <PriorityTag priority={complaint.priority} />
        <span className="inline-flex items-center gap-1">
          <User className="size-3.5" />
          {complaint.anonymous ? "Anonymous" : complaint.raisedBy}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" />
          {daysSince(complaint.createdAt)}d old · SLA {complaint.dueInDays}d
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs">
        <span className="font-semibold text-primary">{committee.short}</span>
        {breached ? (
          <span className="inline-flex items-center gap-1 font-semibold text-destructive">
            <AlertTriangle className="size-3.5" /> SLA breached
          </span>
        ) : (
          <span className="text-muted-foreground">
            {complaint.assignee ? `Owner: ${complaint.assignee}` : "Awaiting assignment"}
          </span>
        )}
      </div>
    </Link>
  );
}
