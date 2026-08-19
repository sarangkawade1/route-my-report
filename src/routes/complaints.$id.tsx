import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PriorityTag, StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { committeeById, daysSince, isBreached } from "@/lib/mock-data";
import { categoryLabel, usePortal } from "@/lib/portal-store";

export const Route = createFileRoute("/complaints/$id")({
  head: () => ({
    meta: [
      { title: "Complaint detail — XLRI Delhi Complaint Routing Portal" },
      {
        name: "description",
        content: "Full routing trail, committee ownership and resolution actions for a single campus complaint.",
      },
      { property: "og:title", content: "Complaint detail — XLRI Delhi Complaint Routing Portal" },
      {
        property: "og:description",
        content: "Full routing trail, committee ownership and resolution actions for a single campus complaint.",
      },
    ],
  }),
  component: ComplaintDetail,
});

function ComplaintDetail() {
  const { id } = Route.useParams();
  const { complaints, role, identity, setStatus, assign, escalate, addNote } = usePortal();
  const [note, setNote] = useState("");
  const complaint = complaints.find((c) => c.id === id);

  if (!complaint) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <p className="text-sm text-muted-foreground">Complaint {id} was not found.</p>
        <Link to="/complaints" className="mt-3 inline-block text-sm font-semibold text-primary">
          Back to complaints
        </Link>
      </div>
    );
  }

  const committee = committeeById(complaint.committee);
  const isOwner = complaint.raisedBy === identity.name;
  const pushNote = (fn: () => void, message: string) => {
    fn();
    setNote("");
    toast.success(message);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/complaints"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All complaints
      </Link>

      <div className="mt-4 rounded-2xl border bg-card p-5 shadow-card">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          {complaint.id} · {categoryLabel(complaint.categoryId)}
        </p>
        <h1 className="mt-1 text-2xl leading-tight sm:text-3xl">{complaint.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <StatusBadge status={complaint.status} />
          <PriorityTag priority={complaint.priority} />
          {isBreached(complaint) ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
              <ShieldAlert className="size-3.5" /> Past {complaint.dueInDays}-day SLA
            </span>
          ) : null}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{complaint.description}</p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">Raised by</dt>
            <dd className="font-semibold">{complaint.anonymous ? "Anonymous" : complaint.raisedBy}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Programme</dt>
            <dd className="font-semibold">{complaint.program}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Routed to</dt>
            <dd className="font-semibold">{committee.short}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Owner</dt>
            <dd className="font-semibold">{complaint.assignee ?? "Unassigned"}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="text-lg">Routing & resolution trail</h2>
          <ol className="mt-4 space-y-4">
            {complaint.timeline.map((t, i) => (
              <li key={`${t.at}-${i}`} className="relative pl-6">
                <span className="absolute top-1.5 left-0 size-2.5 rounded-full bg-primary" />
                {i < complaint.timeline.length - 1 ? (
                  <span className="absolute top-4 left-[4.5px] h-[calc(100%+0.5rem)] w-px bg-border" />
                ) : null}
                <p className="text-sm font-semibold">{t.action}</p>
                <p className="text-xs text-muted-foreground">
                  {t.actor} · {new Date(t.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
                {t.note ? <p className="mt-1 text-sm text-muted-foreground">{t.note}</p> : null}
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="text-lg">Actions as {role}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Case age: {daysSince(complaint.createdAt)} days · SLA {complaint.dueInDays} days
          </p>

          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note to attach with your action (optional)"
            className="mt-4 min-h-24 bg-background"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {role === "Committee Head" ? (
              <Select onValueChange={(m) => pushNote(() => assign(complaint.id, m), `Assigned to ${m}`)}>
                <SelectTrigger className="h-10 w-full bg-background" aria-label="Assign to member">
                  <SelectValue placeholder="Assign to committee member" />
                </SelectTrigger>
                <SelectContent>
                  {committee.members.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}

            {(role === "Committee Member" || role === "Committee Head" || role === "SAC") &&
            complaint.status !== "In Progress" ? (
              <Button
                variant="secondary"
                onClick={() =>
                  pushNote(() => setStatus(complaint.id, "In Progress", note), "Marked In Progress")
                }
              >
                Mark In Progress
              </Button>
            ) : null}

            {(role === "Committee Member" || role === "Committee Head" || role === "SAC") &&
            complaint.status !== "Resolved" &&
            complaint.status !== "Closed" ? (
              <Button onClick={() => pushNote(() => setStatus(complaint.id, "Resolved", note), "Marked Resolved")}>
                Mark Resolved
              </Button>
            ) : null}

            {role === "Committee Head" && !complaint.escalated ? (
              <Button
                variant="outline"
                onClick={() => pushNote(() => escalate(complaint.id, note), "Escalated to SAC")}
              >
                Escalate to SAC
              </Button>
            ) : null}

            {role === "Student" && isOwner ? (
              <>
                <Button
                  variant="secondary"
                  disabled={!note.trim()}
                  onClick={() => pushNote(() => addNote(complaint.id, note), "Update added")}
                >
                  Add update
                </Button>
                {complaint.status === "Resolved" ? (
                  <>
                    <Button onClick={() => pushNote(() => setStatus(complaint.id, "Closed", note), "Complaint closed")}>
                      Accept & close
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => pushNote(() => setStatus(complaint.id, "In Progress", note), "Reopened")}
                    >
                      Reopen
                    </Button>
                  </>
                ) : null}
              </>
            ) : null}

            {role === "Administration" ? (
              <>
                <Button
                  variant="secondary"
                  disabled={!note.trim()}
                  onClick={() => pushNote(() => addNote(complaint.id, note), "Administrative note added")}
                >
                  Add administrative note
                </Button>
                {complaint.status !== "Closed" ? (
                  <Button onClick={() => pushNote(() => setStatus(complaint.id, "Closed", note), "Complaint closed")}>
                    Close complaint
                  </Button>
                ) : null}
              </>
            ) : null}

            {role === "System Admin" ? (
              <p className="text-sm text-muted-foreground">
                System Admin has configuration access only — case decisions stay with committees, SAC and
                Administration.
              </p>
            ) : null}

            {role === "Student" && !isOwner ? (
              <p className="text-sm text-muted-foreground">You can only act on complaints you raised.</p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
