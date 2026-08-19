export type Role =
  | "Student"
  | "Committee Member"
  | "Committee Head"
  | "SAC"
  | "Administration"
  | "System Admin";

export const ROLES: Role[] = [
  "Student",
  "Committee Member",
  "Committee Head",
  "SAC",
  "Administration",
  "System Admin",
];

export type Status =
  | "Submitted"
  | "Routed"
  | "In Progress"
  | "Escalated"
  | "Resolved"
  | "Closed";

export const STATUSES: Status[] = [
  "Submitted",
  "Routed",
  "In Progress",
  "Escalated",
  "Resolved",
  "Closed",
];

export type Priority = "Low" | "Medium" | "High" | "Critical";

export type CommitteeId =
  | "hostel-mess"
  | "academics"
  | "it-infra"
  | "library"
  | "sports-culture"
  | "placement"
  | "grievance-icc";

export type Committee = {
  id: CommitteeId;
  name: string;
  short: string;
  head: string;
  members: string[];
  slaDays: number;
};

export const COMMITTEES: Committee[] = [
  {
    id: "hostel-mess",
    name: "Hostel & Mess Committee",
    short: "Hostel & Mess",
    head: "Ananya Rao",
    members: ["Rohit Menon", "Sneha Kulkarni", "Aditya Jain"],
    slaDays: 3,
  },
  {
    id: "academics",
    name: "Academic Affairs Committee",
    short: "Academics",
    head: "Prof. Kabir Sen",
    members: ["Meera Iyer", "Tanmay Bose"],
    slaDays: 5,
  },
  {
    id: "it-infra",
    name: "IT & Infrastructure Committee",
    short: "IT & Infra",
    head: "Vikram Shetty",
    members: ["Nikhil Verma", "Priya Das"],
    slaDays: 2,
  },
  {
    id: "library",
    name: "Library Committee",
    short: "Library",
    head: "Ishita Mahajan",
    members: ["Arjun Pillai"],
    slaDays: 4,
  },
  {
    id: "sports-culture",
    name: "Sports & Cultural Committee",
    short: "Sports & Culture",
    head: "Devansh Kapoor",
    members: ["Riya Chatterjee", "Karan Ahuja"],
    slaDays: 6,
  },
  {
    id: "placement",
    name: "Placement Committee",
    short: "Placement",
    head: "Sanjana Reddy",
    members: ["Harsh Vardhan", "Neha Gupta"],
    slaDays: 4,
  },
  {
    id: "grievance-icc",
    name: "Grievance Redressal & ICC",
    short: "Grievance & ICC",
    head: "Dr. Leela Nair",
    members: ["Confidential Panel A", "Confidential Panel B"],
    slaDays: 1,
  },
];

export type Category = {
  id: string;
  label: string;
  committee: CommitteeId;
  defaultPriority: Priority;
};

/** Routing rules: category -> owning committee. */
export const CATEGORIES: Category[] = [
  { id: "mess-food", label: "Mess food quality", committee: "hostel-mess", defaultPriority: "Medium" },
  { id: "hostel-maint", label: "Hostel maintenance", committee: "hostel-mess", defaultPriority: "High" },
  { id: "housekeeping", label: "Housekeeping & hygiene", committee: "hostel-mess", defaultPriority: "Medium" },
  { id: "course-eval", label: "Course / evaluation issue", committee: "academics", defaultPriority: "High" },
  { id: "timetable", label: "Timetable clash", committee: "academics", defaultPriority: "Medium" },
  { id: "wifi", label: "Wi-Fi / network", committee: "it-infra", defaultPriority: "High" },
  { id: "classroom-av", label: "Classroom AV equipment", committee: "it-infra", defaultPriority: "Medium" },
  { id: "erp", label: "ERP / portal access", committee: "it-infra", defaultPriority: "Medium" },
  { id: "library-access", label: "Library access & timings", committee: "library", defaultPriority: "Low" },
  { id: "library-resource", label: "Missing journal / book", committee: "library", defaultPriority: "Low" },
  { id: "sports-facility", label: "Sports facility", committee: "sports-culture", defaultPriority: "Low" },
  { id: "event", label: "Campus event issue", committee: "sports-culture", defaultPriority: "Medium" },
  { id: "placement-process", label: "Placement process fairness", committee: "placement", defaultPriority: "High" },
  { id: "harassment", label: "Harassment / misconduct", committee: "grievance-icc", defaultPriority: "Critical" },
  { id: "ragging", label: "Ragging / bullying", committee: "grievance-icc", defaultPriority: "Critical" },
];

export function routeCategory(categoryId: string): CommitteeId {
  return CATEGORIES.find((c) => c.id === categoryId)?.committee ?? "grievance-icc";
}

export function committeeById(id: CommitteeId): Committee {
  return COMMITTEES.find((c) => c.id === id)!;
}

export type TimelineEntry = {
  at: string;
  actor: string;
  action: string;
  note?: string;
};

export type Complaint = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  committee: CommitteeId;
  status: Status;
  priority: Priority;
  raisedBy: string;
  program: string;
  anonymous: boolean;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  dueInDays: number;
  escalated: boolean;
  timeline: TimelineEntry[];
};

const day = 86400000;
const ago = (d: number) => new Date(Date.now() - d * day).toISOString();

export const CURRENT_STUDENT = "Aarav Deshpande";

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: "XLRI-1042",
    title: "Cold and undercooked dinner in Mess B",
    description:
      "For the last four days dinner served at Mess B has been cold, and the rotis are undercooked. Multiple batchmates have reported stomach issues.",
    categoryId: "mess-food",
    committee: "hostel-mess",
    status: "In Progress",
    priority: "High",
    raisedBy: CURRENT_STUDENT,
    program: "PGDM (BM) 2025-27",
    anonymous: false,
    assignee: "Rohit Menon",
    createdAt: ago(4),
    updatedAt: ago(1),
    dueInDays: 3,
    escalated: false,
    timeline: [
      { at: ago(4), actor: CURRENT_STUDENT, action: "Complaint submitted" },
      { at: ago(4), actor: "Routing engine", action: "Routed to Hostel & Mess Committee" },
      { at: ago(3), actor: "Ananya Rao", action: "Assigned to Rohit Menon" },
      {
        at: ago(1),
        actor: "Rohit Menon",
        action: "Status set to In Progress",
        note: "Met the mess contractor; kitchen audit scheduled for tomorrow.",
      },
    ],
  },
  {
    id: "XLRI-1041",
    title: "Hostel C wing Wi-Fi drops every evening",
    description:
      "Between 8 PM and 11 PM the Wi-Fi in C wing floors 3 and 4 disconnects repeatedly, making live sessions impossible.",
    categoryId: "wifi",
    committee: "it-infra",
    status: "Escalated",
    priority: "High",
    raisedBy: "Ishaan Malhotra",
    program: "PGDM (HRM) 2025-27",
    anonymous: false,
    assignee: "Nikhil Verma",
    createdAt: ago(9),
    updatedAt: ago(2),
    dueInDays: 2,
    escalated: true,
    timeline: [
      { at: ago(9), actor: "Ishaan Malhotra", action: "Complaint submitted" },
      { at: ago(9), actor: "Routing engine", action: "Routed to IT & Infrastructure Committee" },
      { at: ago(8), actor: "Vikram Shetty", action: "Assigned to Nikhil Verma" },
      { at: ago(5), actor: "Nikhil Verma", action: "Status set to In Progress", note: "Access point logs collected." },
      {
        at: ago(2),
        actor: "Vikram Shetty",
        action: "Escalated to SAC",
        note: "New hardware needs budget approval beyond committee limit.",
      },
    ],
  },
  {
    id: "XLRI-1040",
    title: "Quant mid-term marks not reflected on portal",
    description: "Mid-term marks for Quantitative Techniques are missing on the ERP for the entire section D.",
    categoryId: "course-eval",
    committee: "academics",
    status: "Routed",
    priority: "High",
    raisedBy: CURRENT_STUDENT,
    program: "PGDM (BM) 2025-27",
    anonymous: false,
    createdAt: ago(2),
    updatedAt: ago(2),
    dueInDays: 5,
    escalated: false,
    timeline: [
      { at: ago(2), actor: CURRENT_STUDENT, action: "Complaint submitted" },
      { at: ago(2), actor: "Routing engine", action: "Routed to Academic Affairs Committee" },
    ],
  },
  {
    id: "XLRI-1039",
    title: "Inappropriate messages from a senior batch student",
    description: "Repeated unwanted messages after being asked to stop. Requesting confidential handling.",
    categoryId: "harassment",
    committee: "grievance-icc",
    status: "In Progress",
    priority: "Critical",
    raisedBy: "Anonymous",
    program: "Withheld",
    anonymous: true,
    assignee: "Confidential Panel A",
    createdAt: ago(1),
    updatedAt: ago(1),
    dueInDays: 1,
    escalated: false,
    timeline: [
      { at: ago(1), actor: "Anonymous", action: "Complaint submitted (confidential)" },
      { at: ago(1), actor: "Routing engine", action: "Routed to Grievance Redressal & ICC" },
      { at: ago(1), actor: "Dr. Leela Nair", action: "Assigned to Confidential Panel A" },
    ],
  },
  {
    id: "XLRI-1038",
    title: "Library reading room shut before exam week",
    description: "The 24x7 reading room closed at 11 PM during exam week despite the notified extended hours.",
    categoryId: "library-access",
    committee: "library",
    status: "Resolved",
    priority: "Medium",
    raisedBy: "Tara Krishnan",
    program: "PGDM (BM) 2024-26",
    anonymous: false,
    assignee: "Arjun Pillai",
    createdAt: ago(14),
    updatedAt: ago(6),
    dueInDays: 4,
    escalated: false,
    timeline: [
      { at: ago(14), actor: "Tara Krishnan", action: "Complaint submitted" },
      { at: ago(14), actor: "Routing engine", action: "Routed to Library Committee" },
      { at: ago(12), actor: "Ishita Mahajan", action: "Assigned to Arjun Pillai" },
      { at: ago(6), actor: "Arjun Pillai", action: "Marked Resolved", note: "Extended hours restored till 2 AM through exam week." },
    ],
  },
  {
    id: "XLRI-1037",
    title: "Shortlist criteria for summer internship not shared",
    description: "Shortlist for two consulting roles was released without publishing the criteria promised in the process document.",
    categoryId: "placement-process",
    committee: "placement",
    status: "Escalated",
    priority: "Critical",
    raisedBy: "Neel Bhattacharya",
    program: "PGDM (BM) 2025-27",
    anonymous: false,
    assignee: "Harsh Vardhan",
    createdAt: ago(11),
    updatedAt: ago(3),
    dueInDays: 4,
    escalated: true,
    timeline: [
      { at: ago(11), actor: "Neel Bhattacharya", action: "Complaint submitted" },
      { at: ago(11), actor: "Routing engine", action: "Routed to Placement Committee" },
      { at: ago(10), actor: "Sanjana Reddy", action: "Assigned to Harsh Vardhan" },
      { at: ago(3), actor: "Sanjana Reddy", action: "Escalated to SAC", note: "Needs a joint review with Administration." },
    ],
  },
  {
    id: "XLRI-1036",
    title: "Broken projector in Lecture Hall 4",
    description: "HDMI port on the LH-4 projector is damaged; sessions keep shifting rooms at short notice.",
    categoryId: "classroom-av",
    committee: "it-infra",
    status: "Closed",
    priority: "Medium",
    raisedBy: "Simran Kaur",
    program: "PGDM (HRM) 2024-26",
    anonymous: false,
    assignee: "Priya Das",
    createdAt: ago(20),
    updatedAt: ago(15),
    dueInDays: 2,
    escalated: false,
    timeline: [
      { at: ago(20), actor: "Simran Kaur", action: "Complaint submitted" },
      { at: ago(20), actor: "Routing engine", action: "Routed to IT & Infrastructure Committee" },
      { at: ago(17), actor: "Priya Das", action: "Marked Resolved", note: "Projector replaced." },
      { at: ago(15), actor: "Simran Kaur", action: "Closed complaint", note: "Confirmed working." },
    ],
  },
  {
    id: "XLRI-1035",
    title: "Gym equipment unusable since renovation",
    description: "Two treadmills and the cable machine have been out of service for three weeks.",
    categoryId: "sports-facility",
    committee: "sports-culture",
    status: "Submitted",
    priority: "Low",
    raisedBy: CURRENT_STUDENT,
    program: "PGDM (BM) 2025-27",
    anonymous: false,
    createdAt: ago(1),
    updatedAt: ago(1),
    dueInDays: 6,
    escalated: false,
    timeline: [{ at: ago(1), actor: CURRENT_STUDENT, action: "Complaint submitted" }],
  },
];

/** Who the demo "logs in" as for each role. */
export const ROLE_IDENTITY: Record<Role, { name: string; context: string; committee?: CommitteeId }> = {
  Student: { name: CURRENT_STUDENT, context: "PGDM (BM) 2025-27 · Roll 25BM041" },
  "Committee Member": { name: "Rohit Menon", context: "Member · Hostel & Mess", committee: "hostel-mess" },
  "Committee Head": { name: "Ananya Rao", context: "Head · Hostel & Mess", committee: "hostel-mess" },
  SAC: { name: "Devika Suresh", context: "Student Affairs Council · General Secretary" },
  Administration: { name: "Dean's Office", context: "Administration · XLRI Delhi-NCR" },
  "System Admin": { name: "Portal Admin", context: "System configuration & routing rules" },
};

export function daysSince(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / day);
}

export function isBreached(c: Complaint) {
  return (
    c.status !== "Resolved" && c.status !== "Closed" && daysSince(c.createdAt) > c.dueInDays
  );
}
