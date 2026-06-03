import { Route, Routes } from "react-router-dom";
import Layout from "../Layout";
import { UserListingScreen } from "./ManagerUser";
import NotFound from "../NotFound";
import { RoleManagementScreen } from "../Roles/RoleManagementScreen";
import { useMemo, useState } from "react";
import {
  buildUserRole,
  getUserRoleId,
  mockRoles,
  mockUsers,
  SYSTEM_ROLE_NAMES,
  type Role,
  type User,
} from "@/lib/user-mocks";
import { toast } from "sonner";
import { DUMMY_NBFC_PARTNERS } from "@/lib/dummyNbfcData";

const ManagerUserRoutes = () => {
  const [roles, setRoles] = useState(mockRoles);
  const [users, setUsers] = useState<User[]>(mockUsers);

  const rolesWithCounts = useMemo(() => {
    return roles.map((role) => ({
      ...role,
      userCount: users.filter((user) => getUserRoleId(user) === role.id).length,
    }));
  }, [roles, users]);

  const handleDeleteRole = (roleId: string) => {
    const role = rolesWithCounts.find((item) => item.id === roleId);

    if (!role) return;
    if (SYSTEM_ROLE_NAMES.includes(role.name)) {
      toast.error("System roles cannot be deleted");
      return;
    }
    if (role.userCount > 0) {
      toast.error(`Move ${role.userCount} users to another role before deleting "${role.name}"`);
      return;
    }
    if (!confirm(`Are you sure you want to delete the role "${role.name}"? This will affect ${role.userCount} users.`)) return;

    setRoles((current) => current.filter((item) => item.id !== roleId));
    toast.success(`Role "${role.name}" deleted successfully`);
  };

  const handleSaveRole = (role: Role) => {
    setRoles((current) => {
      const existingIndex = current.findIndex((item) => item.id === role.id);

      if (existingIndex >= 0) {
        return current.map((item) => item.id === role.id ? role : item);
      }

      return [...current, role];
    });

    setUsers((current) =>
      current.map((user) =>
        getUserRoleId(user) === role.id ? { ...user, role: [buildUserRole(role.id, [role])] } : user
      )
    );
  };

  const handleSaveUser = (userData: Omit<Partial<User>, "role"> & { role?: string }, existingUserId?: string | null) => {
    const selectedRoleId = String(userData.role ?? "ROLE-BRANCH-USER");
    const selectedRole = buildUserRole(selectedRoleId, roles);
    const existingUser = existingUserId ? users.find((user) => user.id === existingUserId) : undefined;

    const nextUser: User = {
      id: existingUser?.id ?? `USR-${Date.now().toString().slice(-6)}`,
      first_name: userData.first_name ?? "",
      last_name: userData.last_name ?? "",
      email: userData.email ?? "",
      mobile: userData.mobile ?? "",
      mobile_no: userData.mobile ?? "",
      pf_no: userData.pf_no ?? "",
      role: [selectedRole],
      department: userData.department,
      user_type: userData.user_type ?? "branch",
      designation: userData.designation,
      partner_id: userData.partner_id ?? [],
      dob: userData.dob,
      gender: userData.gender,
      status: existingUser?.status ?? "active",
      is_active: existingUser?.is_active ?? true,
      created_at: existingUser?.created_at ?? new Date().toISOString(),
      last_login: existingUser?.last_login,
      branch: userData.branch ?? existingUser?.branch,
    };

    setUsers((current) => {
      if (existingUser) {
        return current.map((user) => (user.id === existingUser.id ? nextUser : user));
      }

      return [nextUser, ...current];
    });

    toast.success(existingUser ? "User updated successfully" : "User created successfully");
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((current) => current.filter((user) => user.id !== userId));
    toast.success("User deleted successfully");
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === userId
          ? {
              ...user,
              is_active: !user.is_active,
              status: user.is_active ? "inactive" : "active",
            }
          : user
      )
    );
    toast.success("User status updated");
  };

  return (
    <>
      <Routes>
        <Route
          path=""
          element={
            <Layout>
              <UserListingScreen
                users={users}
                roles={rolesWithCounts}
                nbfcs={DUMMY_NBFC_PARTNERS}
                onSaveUser={handleSaveUser}
                onDeleteUser={handleDeleteUser}
                onToggleUserStatus={handleToggleUserStatus}
              />
            </Layout>
          }
        />
        <Route
          path="roles"
          element={
            <Layout>
              <RoleManagementScreen
                roles={rolesWithCounts}
                totalUsers={users.length}
                onDeleteRole={handleDeleteRole}
                onSaveRole={handleSaveRole}
              />
            </Layout>
          }
        />

        {/* 404 PAGE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default ManagerUserRoutes;
