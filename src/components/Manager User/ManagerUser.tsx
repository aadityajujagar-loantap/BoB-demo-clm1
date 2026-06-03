import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Search,
  UserPlus,
  Download,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Unlock,
  ShieldCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { toast } from "sonner";
import UserRegistrationDialog from "./UserRegistrationDialog";
import { EmptyContentState } from "../Error";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { getUserRoleId, getUserRoleName, type Role, type User } from "../../lib/user-mocks";
import { useNavigate } from "react-router-dom";

interface UserListingScreenProps {
  users: User[];
  roles: Role[];
  nbfcs: Array<{ partner_id?: string | number; id?: string | number; nbfc_name?: string; name?: string }>;
  onSaveUser: (userData: Omit<Partial<User>, "role"> & { role?: string }, existingUserId?: string | null) => void;
  onDeleteUser: (userId: string) => void;
  onToggleUserStatus: (userId: string) => void;
}

const userTypeLabel: Record<string, string> = {
  admin: "Admin",
  bank: "Bank",
  branch: "Branch",
  nbfc: "Partner",
};

const escapeCsv = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export function UserListingScreen({
  users,
  roles,
  nbfcs,
  onSaveUser,
  onDeleteUser,
  onToggleUserStatus,
}: UserListingScreenProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [partnerFilter, setPartnerFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [registrationDialogOpen, setRegistrationDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);

  const getPartnerLabel = useCallback((partnerId?: string | number) => {
    if (!partnerId) return "-";

    const partner = nbfcs.find((item) => String(item.partner_id ?? item.id) === String(partnerId));
    return partner?.nbfc_name ?? partner?.name ?? String(partnerId);
  }, [nbfcs]);

  const getUserPartners = useCallback((user: User) => {
    if (!user.partner_id?.length) return "-";

    const labels = user.partner_id.map((partnerId) => getPartnerLabel(partnerId));
    return labels.length > 2 ? `${labels.slice(0, 2).join(", ")} +${labels.length - 2}` : labels.join(", ");
  }, [getPartnerLabel]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users.filter((user) => {
      const roleId = getUserRoleId(user);
      const searchable = [
        user.first_name,
        user.last_name,
        user.email,
        user.pf_no,
        user.branch,
        getUserRoleName(user),
        getUserPartners(user),
      ]
        .join(" ")
        .toLowerCase();

      if (query && !searchable.includes(query)) return false;
      if (roleFilter !== "all" && roleId !== roleFilter) return false;
      if (statusFilter === "active" && !user.is_active) return false;
      if (statusFilter === "inactive" && user.is_active) return false;
      if (partnerFilter !== "all" && !user.partner_id.includes(partnerFilter)) return false;

      return true;
    });
  }, [users, searchQuery, roleFilter, statusFilter, partnerFilter, getUserPartners]);

  const totalItems = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pageUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, statusFilter, partnerFilter, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Inactive</Badge>
    );
  };

  const handleExport = () => {
    if (filteredUsers.length === 0) return;

    const headers = ["Name", "Email", "Employee ID", "Role", "User Type", "Branch / Partner", "Status", "Created At"];
    const rows = filteredUsers.map((user) => [
      `${user.first_name} ${user.last_name}`,
      user.email,
      user.pf_no,
      getUserRoleName(user),
      userTypeLabel[user.user_type] ?? user.user_type,
      getUserPartners(user),
      user.is_active ? "Active" : "Inactive",
      user.created_at ? new Date(user.created_at).toLocaleDateString("en-GB") : "",
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `User_List_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("User list exported");
  };

  const handleInviteUser = () => {
    setEditingUser(null);
    setRegistrationDialogOpen(true);
  };

  const handleDelete = (user: User) => {
    if (!confirm(`Delete ${user.first_name} ${user.last_name}?`)) return;
    onDeleteUser(user.id);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="space-y-3 p-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl">User Management</h2>
          <p className="text-gray-600 mt-1">Manage users, roles, and permissions</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => navigate("/manage-user/roles")} className="gap-2">
            <ShieldCheck className="h-4 w-4" />
            Role Management
          </Button>
          <Button onClick={handleExport} disabled={filteredUsers.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button className="text-white hover:bg-[#1B4E9B] bg-[#00ADEF]" onClick={handleInviteUser}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{users.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Users</CardDescription>
            <CardTitle className="text-3xl">{users.filter((user) => user.is_active).length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Branch Users</CardDescription>
            <CardTitle className="text-3xl">
              {users.filter((user) => getUserRoleName(user) === "Branch User").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Inactive</CardDescription>
            <CardTitle className="text-3xl">{users.filter((user) => !user.is_active).length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardContent className="p-2">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 relative min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, email, ID, branch, or role..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[190px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>

            <Select value={partnerFilter} onValueChange={setPartnerFilter}>
              <SelectTrigger className="w-[230px]">
                <SelectValue placeholder="Branch / Partner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches / Partners</SelectItem>
                {nbfcs.map((nbfc) => {
                  const id = String(nbfc.partner_id ?? nbfc.id);
                  return (
                    <SelectItem key={id} value={id}>
                      {nbfc.nbfc_name ?? nbfc.name ?? id}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            Showing {pageUsers.length} of {totalItems} users (page {currentPage} of {totalPages})
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-2">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>User Type</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Branch / Partner</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="p-0">
                      <div className="flex justify-center py-8">
                        <EmptyContentState title="No Users Found" message="No static users match the current filters." />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  pageUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          <div className="text-xs text-gray-400">ID: {user.pf_no || user.id}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{userTypeLabel[user.user_type] ?? user.user_type}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getUserRoleName(user)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[240px] truncate" title={getUserPartners(user)}>
                          {user.branch ? `${user.branch} - ` : ""}
                          {getUserPartners(user)}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(user.is_active)}</TableCell>
                      <TableCell>{user.created_at ? new Date(user.created_at).toLocaleDateString("en-GB") : "-"}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu
                          open={menuOpenFor === user.id}
                          onOpenChange={(open) => setMenuOpenFor(open ? user.id : null)}
                        >
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`More for ${user.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setMenuOpenFor(null);
                                setEditingUser(user);
                                setRegistrationDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit User
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setMenuOpenFor(null);
                                onToggleUserStatus(user.id);
                              }}
                              className={user.is_active ? "text-gray-600" : "text-green-600"}
                            >
                              <Unlock className="h-4 w-4 mr-2" />
                              {user.is_active ? "Mark Inactive" : "Activate User"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(user)} className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end mt-4 mr-2 items-center gap-3">
            <div className="text-xs text-gray-500">Page {currentPage} of {totalPages}</div>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={currentPage === 1 ? "opacity-50 pointer-events-none" : ""}
                  />
                </PaginationItem>
                {totalPages <= 7 ? (
                  [...Array(totalPages)].map((_, index) => (
                    <PaginationItem key={index}>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === index + 1}
                        onClick={(event) => {
                          event.preventDefault();
                          handlePageChange(index + 1);
                        }}
                      >
                        {index + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))
                ) : (
                  <>
                    <PaginationItem>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === 1}
                        onClick={(event) => {
                          event.preventDefault();
                          handlePageChange(1);
                        }}
                      >
                        1
                      </PaginationLink>
                    </PaginationItem>
                    {currentPage > 3 && (
                      <PaginationItem>
                        <PaginationEllipsis />
                      </PaginationItem>
                    )}
                    {[currentPage - 1, currentPage, currentPage + 1]
                      .filter((page) => page > 1 && page < totalPages)
                      .map((page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={currentPage === page}
                            onClick={(event) => {
                              event.preventDefault();
                              handlePageChange(page);
                            }}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ))}
                    {currentPage < totalPages - 2 && (
                      <PaginationItem>
                        <PaginationEllipsis />
                      </PaginationItem>
                    )}
                    <PaginationItem>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === totalPages}
                        onClick={(event) => {
                          event.preventDefault();
                          handlePageChange(totalPages);
                        }}
                      >
                        {totalPages}
                      </PaginationLink>
                    </PaginationItem>
                  </>
                )}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    className={currentPage === totalPages ? "opacity-50 pointer-events-none" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </CardContent>
      </Card>

      <UserRegistrationDialog
        open={registrationDialogOpen}
        onClose={() => {
          setRegistrationDialogOpen(false);
          setEditingUser(null);
        }}
        existingUser={editingUser}
        roles={roles}
        nbfcs={nbfcs}
        onSubmit={(userData) => onSaveUser(userData, editingUser?.id)}
      />
    </div>
  );
}

export default UserListingScreen;
