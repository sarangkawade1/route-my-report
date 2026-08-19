import { cn } from "@/lib/utils";
import type { Priority, Status } from "@/lib/mock-data";

const statusStyle: Record<Status, string> = {
  Submitted: "bg-muted text-muted-foreground",
  Routed: "bg-info/12 text-info",
  "In Progress": "bg-gold/25 text-gold-foreground",
  Escalated: "bg-destructive/12 text-destructive",
  Resolved: "bg-success/14 text-success",
  Closed: "bg-secondary text-secondary-foreground",
};

const priorityStyle: Record<Priority, string> = {
  Low: "text-muted-foreground",
  Medium: "text-info",
  High: "text-warning-foreground",
  Critical: "text-destructive",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        statusStyle[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export function PriorityTag({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", priorityStyle[priority])}>
      <span className="size-1.5 rounded-full bg-current" />
      {priority}
    </span>
  );
}
