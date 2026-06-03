export interface UserRoleRef {
  id: string;
  role_id: string;
  role_name: string;
  name: string;
}

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  mobile_no?: string;
  pf_no: string;
  role: UserRoleRef[];
  department?: string;
  user_type: "admin" | "bank" | "branch" | "nbfc";
  designation?: string;
  partner_id: string[];
  dob?: string;
  gender?: string;
  status?: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
  branch?: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: RolePermission[];
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  module: string;
  actions: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
    approve: boolean;
  };
}

export const SYSTEM_ROLE_NAMES = ["Super Admin", "Admin", "Branch User"];

const fullAccess = {
  view: true,
  create: true,
  edit: true,
  delete: true,
  approve: true,
};

const noAccess = {
  view: false,
  create: false,
  edit: false,
  delete: false,
  approve: false,
};

const permission = (
  module: string,
  actions: Partial<RolePermission["actions"]>
): RolePermission => ({
  module,
  actions: {
    ...noAccess,
    ...actions,
  },
});

export const mockRoles: Role[] = [
  {
    id: "ROLE-SUPER-ADMIN",
    name: "Super Admin",
    description: "Unrestricted platform control across users, roles, partners, configuration, and audit workflows.",
    userCount: 1,
    permissions: [
      permission("User Management", fullAccess),
      permission("Role Management", fullAccess),
      permission("NBFC Management", fullAccess),
      permission("Branch Operations", fullAccess),
      permission("Gold Rate Config", fullAccess),
      permission("Loan Applications", fullAccess),
      permission("Reports & Audit", fullAccess),
      permission("System Settings", fullAccess),
    ],
    createdAt: "2025-04-01T09:00:00.000Z",
    updatedAt: "2026-05-28T13:30:00.000Z",
  },
  {
    id: "ROLE-ADMIN",
    name: "Admin",
    description: "Operational administration for users, gold-rate approvals, branch oversight, and reporting.",
    userCount: 2,
    permissions: [
      permission("User Management", { view: true, create: true, edit: true, approve: true }),
      permission("Role Management", { view: true, edit: true }),
      permission("NBFC Management", { view: true, create: true, edit: true, approve: true }),
      permission("Branch Operations", { view: true, create: true, edit: true, approve: true }),
      permission("Gold Rate Config", { view: true, create: true, edit: true, approve: true }),
      permission("Loan Applications", { view: true, edit: true, approve: true }),
      permission("Reports & Audit", { view: true, create: true }),
      permission("System Settings", { view: true }),
    ],
    createdAt: "2025-04-01T09:15:00.000Z",
    updatedAt: "2026-05-22T11:15:00.000Z",
  },
  {
    id: "ROLE-BRANCH-USER",
    name: "Branch User",
    description: "Branch-level access for customer onboarding, document checks, loan files, and local gold-rate references.",
    userCount: 5,
    permissions: [
      permission("User Management", { view: true }),
      permission("Role Management", { view: true }),
      permission("NBFC Management", { view: true }),
      permission("Branch Operations", { view: true, create: true, edit: true }),
      permission("Gold Rate Config", { view: true }),
      permission("Loan Applications", { view: true, create: true, edit: true }),
      permission("Reports & Audit", { view: true }),
      permission("System Settings", noAccess),
    ],
    createdAt: "2025-04-01T09:30:00.000Z",
    updatedAt: "2026-05-18T10:05:00.000Z",
  },
];

const roleRef = (roleId: string): UserRoleRef => {
  const role = mockRoles.find((item) => item.id === roleId) ?? mockRoles[1];

  return {
    id: role.id,
    role_id: role.id,
    role_name: role.name,
    name: role.name,
  };
};

export const mockUsers: User[] = [
  {
    id: "USR-1001",
    first_name: "Aditi",
    last_name: "Rao",
    email: "aditi.rao@bankofmaharashtra.in",
    mobile: "9876501234",
    mobile_no: "9876501234",
    pf_no: "BOM1001",
    role: [roleRef("ROLE-SUPER-ADMIN")],
    department: "Digital Lending",
    user_type: "admin",
    designation: "Head - Co Lending Platform",
    partner_id: ["1001", "1002", "1003", "1004"],
    dob: "1982-08-14",
    gender: "Female",
    status: "active",
    is_active: true,
    created_at: "2025-04-02T09:15:00.000Z",
    last_login: "2026-06-03T09:45:00.000Z",
    branch: "Head Office - Pune",
  },
  {
    id: "USR-1002",
    first_name: "Rohit",
    last_name: "Mehra",
    email: "rohit.mehra@bankofmaharashtra.in",
    mobile: "9823017788",
    mobile_no: "9823017788",
    pf_no: "BOM1048",
    role: [roleRef("ROLE-ADMIN")],
    department: "Credit Operations",
    user_type: "admin",
    designation: "Senior Manager - Credit Operations",
    partner_id: ["1001", "1005", "1006"],
    dob: "1986-01-22",
    gender: "Male",
    status: "active",
    is_active: true,
    created_at: "2025-06-11T10:00:00.000Z",
    last_login: "2026-06-02T17:20:00.000Z",
    branch: "Mumbai Fort",
  },
  {
    id: "USR-1003",
    first_name: "Meera",
    last_name: "Kulkarni",
    email: "meera.kulkarni@bankofmaharashtra.in",
    mobile: "9765421180",
    mobile_no: "9765421180",
    pf_no: "BOM1127",
    role: [roleRef("ROLE-ADMIN")],
    department: "Risk & Compliance",
    user_type: "admin",
    designation: "Manager - Risk Controls",
    partner_id: ["1002", "1003", "1007"],
    dob: "1989-11-09",
    gender: "Female",
    status: "active",
    is_active: true,
    created_at: "2025-08-19T11:40:00.000Z",
    last_login: "2026-06-03T08:25:00.000Z",
    branch: "Pune Camp",
  },
  {
    id: "USR-1004",
    first_name: "Nisha",
    last_name: "Patil",
    email: "nisha.patil@bankofmaharashtra.in",
    mobile: "9987012441",
    mobile_no: "9987012441",
    pf_no: "BOM2194",
    role: [roleRef("ROLE-BRANCH-USER")],
    department: "Branch Operations",
    user_type: "branch",
    designation: "Branch Credit Officer",
    partner_id: ["1001"],
    dob: "1992-03-18",
    gender: "Female",
    status: "active",
    is_active: true,
    created_at: "2025-10-04T09:35:00.000Z",
    last_login: "2026-06-01T14:10:00.000Z",
    branch: "Nashik Road",
  },
  {
    id: "USR-1005",
    first_name: "Farhan",
    last_name: "Ali",
    email: "farhan.ali@bankofmaharashtra.in",
    mobile: "9860457720",
    mobile_no: "9860457720",
    pf_no: "BOM2238",
    role: [roleRef("ROLE-BRANCH-USER")],
    department: "Retail Assets",
    user_type: "branch",
    designation: "Loan Processing Officer",
    partner_id: ["1004"],
    dob: "1990-05-30",
    gender: "Male",
    status: "active",
    is_active: true,
    created_at: "2025-11-15T12:20:00.000Z",
    last_login: "2026-06-02T12:05:00.000Z",
    branch: "Nagpur Civil Lines",
  },
  {
    id: "USR-1006",
    first_name: "Kavita",
    last_name: "Menon",
    email: "kavita.menon@bankofmaharashtra.in",
    mobile: "9819984560",
    mobile_no: "9819984560",
    pf_no: "BOM2309",
    role: [roleRef("ROLE-BRANCH-USER")],
    department: "Gold Loan Desk",
    user_type: "branch",
    designation: "Gold Loan Desk Officer",
    partner_id: ["1006"],
    dob: "1994-07-12",
    gender: "Female",
    status: "inactive",
    is_active: false,
    created_at: "2026-01-09T09:50:00.000Z",
    last_login: "2026-05-20T15:35:00.000Z",
    branch: "Thane West",
  },
  {
    id: "USR-1007",
    first_name: "Sandeep",
    last_name: "Joshi",
    email: "sandeep.joshi@bankofmaharashtra.in",
    mobile: "9900321448",
    mobile_no: "9900321448",
    pf_no: "BOM2442",
    role: [roleRef("ROLE-BRANCH-USER")],
    department: "Branch Operations",
    user_type: "branch",
    designation: "Assistant Manager - Branch Operations",
    partner_id: ["1003"],
    dob: "1988-12-04",
    gender: "Male",
    status: "active",
    is_active: true,
    created_at: "2026-02-21T10:25:00.000Z",
    last_login: "2026-06-02T10:15:00.000Z",
    branch: "Bengaluru MG Road",
  },
  {
    id: "USR-1008",
    first_name: "Prerna",
    last_name: "Shah",
    email: "prerna.shah@bankofmaharashtra.in",
    mobile: "9892556410",
    mobile_no: "9892556410",
    pf_no: "BOM2511",
    role: [roleRef("ROLE-BRANCH-USER")],
    department: "Retail Assets",
    user_type: "branch",
    designation: "Customer Relationship Officer",
    partner_id: ["1008"],
    dob: "1995-09-25",
    gender: "Female",
    status: "active",
    is_active: true,
    created_at: "2026-03-18T13:10:00.000Z",
    last_login: "2026-06-03T07:55:00.000Z",
    branch: "Ahmedabad CG Road",
  },
];

export const getUserRoleId = (user: Pick<User, "role">) => {
  const role = user.role?.[0];
  return role?.role_id ?? role?.id ?? "";
};

export const getUserRoleName = (user: Pick<User, "role">) => {
  const role = user.role?.[0];
  return role?.role_name ?? role?.name ?? "User";
};

export const buildUserRole = (roleId: string, roles: Role[] = mockRoles): UserRoleRef => {
  const role = roles.find((item) => item.id === roleId) ?? roles[0] ?? mockRoles[0];

  return {
    id: role.id,
    role_id: role.id,
    role_name: role.name,
    name: role.name,
  };
};
