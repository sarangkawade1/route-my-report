import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  CATEGORIES,
  MOCK_COMPLAINTS,
  ROLE_IDENTITY,
  routeCategory,
  committeeById,
  type Complaint,
  type Priority,
  type Role,
  type Status,
} from "./mock-data";

type NewComplaintInput = {
  title: string;
  description: string;
  categoryId: string;
  priority: Priority;
  anonymous: boolean;
};

type PortalContextValue = {
  role: Role;
  setRole: (r: Role) => void;
  identity: { name: string; context: string };
  complaints: Complaint[];
  /** Complaints the current role is allowed to see. */
  visibleComplaints: Complaint[];
  createComplaint: (input: NewComplaintInput) => string;
  setStatus: (id: string, status: Status, note?: string) => void;
  assign: (id: string, member: string) => void;
  escalate: (id: string, note?: string) => void;
  addNote: (id: string, note: string) => void;
};

const PortalContext = createContext<PortalContextValue | null>(null);

let counter = 1043;

export function PortalProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Student");
  const [complaints, setComplaints] = useState<Complaint[]>(MOCK_COMPLAINTS);

  const identity = ROLE_IDENTITY[role];

  const value = useMemo<PortalContextValue>(() => {
    const actor = identity.name;

    const touch = (id: string, patch: Partial<Complaint>, action: string, note?: string) =>
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...patch,
                updatedAt: new Date().toISOString(),
                timeline: [
                  ...c.timeline,
                  {
                    at: new Date().toISOString(),
                    actor,
                    action,
                    ...(note ? { note } : {}),
                  },
                ],
              }
            : c,
        ),
      );

    const visibleComplaints = complaints.filter((c) => {
      if (role === "Student") return c.raisedBy === identity.name;
      if (role === "Committee Member" || role === "Committee Head")
        return c.committee === ROLE_IDENTITY[role].committee;
      return true;
    });


    return {
      role,
      setRole,
      identity,
      complaints,
      visibleComplaints,
      createComplaint: (input) => {
        const committee = routeCategory(input.categoryId);
        const id = `XLRI-${counter++}`;
        const now = new Date().toISOString();
        const complaint: Complaint = {
          id,
          title: input.title,
          description: input.description,
          categoryId: input.categoryId,
          committee,
          status: "Routed",
          priority: input.priority,
          raisedBy: input.anonymous ? "Anonymous" : identity.name,
          program: input.anonymous ? "Withheld" : "PGDM (BM) 2025-27",
          anonymous: input.anonymous,
          createdAt: now,
          updatedAt: now,
          dueInDays: committeeById(committee).slaDays,
          escalated: false,
          timeline: [
            { at: now, actor: input.anonymous ? "Anonymous" : identity.name, action: "Complaint submitted" },
            { at: now, actor: "Routing engine", action: `Routed to ${committeeById(committee).name}` },
          ],
        };
        setComplaints((prev) => [complaint, ...prev]);
        return id;
      },
      setStatus: (id, status, note) =>
        touch(id, { status, escalated: status === "Escalated" }, { action: `Status set to ${status}`, note }),
      assign: (id, member) =>
        touch(id, { assignee: member, status: "In Progress" }, { action: `Assigned to ${member}` }),
      escalate: (id, note) =>
        touch(id, { status: "Escalated", escalated: true }, { action: "Escalated to SAC", note }),
      addNote: (id, note) => touch(id, {}, { action: "Added an update", note }),
    };
  }, [complaints, identity, role]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside PortalProvider");
  return ctx;
}

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? "Uncategorised";
}
