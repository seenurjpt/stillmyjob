import type { Task } from "./scoring";

export type Role = { name: string; group: string; tasks: Task[] };

// Typical weeks, written by us as a starting point. People correct them on the next screen.
const GROUPS: Record<string, Record<string, (string | number)[]>> = {
  "Office and finance": {
    "Accountant": [
      "Enter bills and payments in Tally or Excel",
      30,
      "Prepare GST and tax returns",
      20,
      "Match bank statements and fix differences",
      15,
      "Make monthly reports",
      20,
      "Talk to clients or managers",
      15
    ],
    "Data entry operator": [
      "Type data into Excel or software",
      55,
      "Check forms and data for mistakes",
      20,
      "Prepare daily reports",
      15,
      "Handle emails and files",
      10
    ],
    "Office admin / receptionist": [
      "Greet visitors and answer calls",
      30,
      "Schedule meetings and travel",
      20,
      "Manage files and records",
      20,
      "Order supplies and deal with vendors",
      15,
      "Help staff with daily problems",
      15
    ],
    "HR executive": [
      "Shortlist resumes",
      20,
      "Schedule and take interviews",
      25,
      "Handle joining and leave paperwork",
      20,
      "Solve employee problems",
      20,
      "Prepare payroll inputs",
      15
    ],
    "Government clerk": [
      "Process files and applications",
      40,
      "Write letters and notes",
      20,
      "Help the public at the counter",
      25,
      "Keep records updated",
      15
    ],
    "Lawyer": [
      "Research laws and past cases",
      25,
      "Draft contracts and petitions",
      30,
      "Appear in court",
      15,
      "Advise and meet clients",
      20,
      "Manage files and deadlines",
      10
    ]
  },
  "Banking and insurance": {
    "Bank clerk / teller": [
      "Handle cash and transactions",
      35,
      "Open accounts and check documents",
      25,
      "Answer customer questions",
      25,
      "Offer bank products",
      15
    ],
    "Bank PO / manager": [
      "Review and approve loans",
      25,
      "Meet important customers",
      20,
      "Manage branch staff",
      20,
      "Work on sales targets",
      20,
      "Check reports and compliance",
      15
    ],
    "Insurance agent": [
      "Find new customers",
      30,
      "Explain policies and close sales",
      30,
      "Complete forms and documents",
      15,
      "Follow up on renewals",
      15,
      "Help with claims",
      10
    ]
  },
  "IT and digital": {
    "Software developer": [
      "Build new features",
      35,
      "Fix bugs",
      20,
      "Review and test code",
      20,
      "Discuss requirements with the team",
      15,
      "Plan technical design",
      10
    ],
    "Software tester (QA)": [
      "Run manual tests",
      35,
      "Write test cases",
      20,
      "Report and recheck bugs",
      20,
      "Write automated tests",
      15,
      "Discuss quality with developers",
      10
    ],
    "IT support": [
      "Solve user tickets",
      35,
      "Set up laptops, accounts and access",
      25,
      "Fix hardware and network on site",
      25,
      "Write guides and records",
      15
    ],
    "Data analyst": [
      "Clean and join data",
      30,
      "Build dashboards and reports",
      30,
      "Answer business questions",
      20,
      "Explain findings to managers",
      20
    ],
    "Project manager": [
      "Plan work and deadlines",
      25,
      "Run meetings and remove blockers",
      30,
      "Report progress",
      20,
      "Handle clients and expectations",
      25
    ]
  },
  "Customer support and sales": {
    "BPO / call centre agent": [
      "Answer customer calls",
      45,
      "Reply on chat and email",
      20,
      "Update tickets and records",
      15,
      "Handle angry or unusual cases",
      15,
      "Pass cases to seniors",
      5
    ],
    "Telecaller": [
      "Call people from a list",
      50,
      "Explain the offer and answer doubts",
      25,
      "Update call records",
      15,
      "Follow up with interested people",
      10
    ],
    "Sales executive (field)": [
      "Visit customers and shops",
      40,
      "Negotiate and close orders",
      25,
      "Find new customers",
      20,
      "Update reports and collect payments",
      15
    ],
    "Shop owner / retailer": [
      "Serve customers",
      35,
      "Buy and manage stock",
      25,
      "Deal with suppliers",
      15,
      "Manage staff",
      10,
      "Keep accounts and billing",
      15
    ]
  },
  "Creative and marketing": {
    "Digital marketer": [
      "Write posts and ads",
      25,
      "Run and adjust ad campaigns",
      25,
      "Study results and make reports",
      20,
      "Plan campaigns",
      15,
      "Talk to clients or team",
      15
    ],
    "Graphic designer": [
      "Make social posts and banners",
      35,
      "Design logos and brand material",
      20,
      "Make changes from feedback",
      25,
      "Understand what the client wants",
      20
    ],
    "Content writer": [
      "Write articles and web pages",
      45,
      "Research topics",
      20,
      "Edit and proofread",
      20,
      "Plan topics with clients",
      15
    ],
    "Video editor": [
      "Cut and arrange footage",
      40,
      "Add titles, music and effects",
      25,
      "Make short clips",
      15,
      "Discuss the story with the client",
      20
    ]
  },
  "Education and health": {
    "School teacher": [
      "Teach in class",
      45,
      "Plan lessons and material",
      15,
      "Check homework and exams",
      20,
      "Guide and discipline students",
      10,
      "Talk to parents and do school work",
      10
    ],
    "Tutor / coaching teacher": [
      "Teach and solve doubts",
      50,
      "Prepare notes and tests",
      20,
      "Check tests",
      15,
      "Motivate and guide students",
      15
    ],
    "Nurse": [
      "Care for patients directly",
      45,
      "Give medicines and injections",
      20,
      "Record patient details",
      15,
      "Work with doctors",
      10,
      "Support families",
      10
    ],
    "Doctor": [
      "Examine and diagnose patients",
      40,
      "Decide and explain treatment",
      25,
      "Do procedures",
      15,
      "Write notes and prescriptions",
      20
    ]
  },
  "Field and skilled work": {
    "Civil / site engineer": [
      "Supervise work at the site",
      40,
      "Check drawings and quantities",
      20,
      "Prepare estimates and reports",
      20,
      "Deal with contractors and labour",
      20
    ],
    "Electrician / technician": [
      "Find faults on site",
      30,
      "Install and repair equipment",
      45,
      "Talk to customers and give prices",
      15,
      "Buy parts and keep records",
      10
    ],
    "Driver / delivery partner": [
      "Drive or ride",
      65,
      "Pick up and hand over goods or people",
      20,
      "Follow the app and update status",
      10,
      "Handle payments and problems",
      5
    ],
    "Factory / machine operator": [
      "Run and watch machines",
      45,
      "Load, move and pack material",
      25,
      "Check product quality",
      15,
      "Do basic repair and cleaning",
      15
    ]
  }
};

export const ROLES: Role[] = Object.entries(GROUPS).flatMap(([group, roles]) =>
  Object.entries(roles).map(([name, flat]) => ({
    name,
    group,
    tasks: Array.from({ length: flat.length / 2 }, (_, i) => ({ name: String(flat[i * 2]), share: Number(flat[i * 2 + 1]) })),
  })),
);

export function findRoles(query: string): Role[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return ROLES.filter((r) => words.every((w) => `${r.name} ${r.group}`.toLowerCase().includes(w)));
}
