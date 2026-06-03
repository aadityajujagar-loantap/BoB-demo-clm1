import { useState } from 'react';
import { PageHeader } from './PageHeader';
import { Card } from './card';
import { Button } from './button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';
import { Badge } from './badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './dialog';
import { UserPlus, Edit, Shield, Clock, ArrowUpDown } from 'lucide-react';

const users = [
  {
    id: 1,
    name: 'Amit Shah',
    email: 'amit.shah@bom.in',
    role: 'SuperAdmin',
    accessLevel: 'Full Access',
    lastLogin: '2024-10-23 09:15 AM',
    status: 'active',
  },
  {
    id: 2,
    name: 'Priya Desai',
    email: 'priya.desai@bom.in',
    role: 'Admin',
    accessLevel: 'Bank Operations',
    lastLogin: '2024-10-23 08:45 AM',
    status: 'active',
  },
  {
    id: 3,
    name: 'Rahul Mehta',
    email: 'rahul.mehta@bom.in',
    role: 'Bank User',
    accessLevel: 'Read & Write',
    lastLogin: '2024-10-22 05:30 PM',
    status: 'active',
  },
  {
    id: 4,
    name: 'Suresh Kumar',
    email: 'suresh@muthoot.com',
    role: 'NBFC User',
    accessLevel: 'Partner Portal',
    lastLogin: '2024-10-23 10:00 AM',
    status: 'active',
    nbfc: 'Muthoot Finance',
  },
  {
    id: 5,
    name: 'Kavita Joshi',
    email: 'kavita@masfinance.com',
    role: 'NBFC User',
    accessLevel: 'Partner Portal',
    lastLogin: '2024-10-22 02:15 PM',
    status: 'active',
    nbfc: 'MAS Financial',
  },
  {
    id: 6,
    name: 'Dr. Anjali Rao',
    email: 'anjali.rao@audit.bom.in',
    role: 'Auditor',
    accessLevel: 'Read Only',
    lastLogin: '2024-10-21 11:20 AM',
    status: 'active',
  },
  {
    id: 7,
    name: 'Vikram Patel',
    email: 'vikram.patel@gmail.com',
    role: 'Borrower',
    accessLevel: 'Self Service',
    lastLogin: '2024-10-20 03:45 PM',
    status: 'inactive',
  },
];

const auditLogs = [
  { timestamp: '2024-10-23 09:15:32', user: 'Amit Shah', action: 'Approved Lead LD005', ip: '192.168.1.100' },
  { timestamp: '2024-10-23 09:10:15', user: 'Priya Desai', action: 'Modified BRE Rule #12', ip: '192.168.1.101' },
  { timestamp: '2024-10-23 08:45:22', user: 'Suresh Kumar', action: 'Viewed Lead LD003', ip: '103.45.67.89' },
  { timestamp: '2024-10-22 05:30:11', user: 'Rahul Mehta', action: 'Exported Collection Report', ip: '192.168.1.102' },
];

const rolePermissions = {
  SuperAdmin: ['Full System Access', 'User Management', 'Configuration', 'Reports'],
  Admin: ['Lead Management', 'NBFC Management', 'Reports', 'Document Verification'],
  'Bank User': ['View Leads', 'Process Applications', 'Generate Reports'],
  'NBFC User': ['View Partner Leads', 'Submit Applications', 'Track Status'],
  Auditor: ['View All Data', 'Access Audit Logs', 'Generate Compliance Reports'],
  Borrower: ['View Application Status', 'Upload Documents', 'Track EMI'],
};

export function UserManagement() {
  const [selectedRole, setSelectedRole] = useState('Admin');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' | null }>({ key: 'status', direction: null });

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = null;
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = [...users].sort((a: any, b: any) => {
    if (!sortConfig.key || !sortConfig.direction) return 0;
    
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage users, roles, and access control"
        actions={
          <Button className="text-white hover:bg-[#1B4E9B] bg-[#00ADEF]">
            <UserPlus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        }
      />

      {/* Role Distribution */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.keys(rolePermissions).map((role, idx) => {
          const count = users.filter(u => u.role === role).length;
          const colors = ['#0B5FFF', '#00A676', '#FFB020', '#8B5CF6', '#F472B6', '#64748B'];
          return (
            <Card key={idx} className="p-4 text-center" style={{ borderTop: `4px solid ${colors[idx]}` }}>
              <div className="p-3 rounded-lg mx-auto mb-2 w-fit" style={{ backgroundColor: `${colors[idx]}20` }}>
                <Shield className="h-6 w-6" style={{ color: colors[idx] }} />
              </div>
              <p className="text-muted-foreground">{role}</p>
              <h3>{count}</h3>
            </Card>
          );
        })}
      </div>

      {/* Users Table */}
      <Card className="p-3">
        <h3 className="mb-4">System Users</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">
                    Name <ArrowUpDown className="h-3 w-3" />
                  </div>
                </TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('role')}>
                  <div className="flex items-center gap-1">
                    Role <ArrowUpDown className="h-3 w-3" />
                  </div>
                </TableHead>
                <TableHead>Access Level</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('status')}>
                  <div className="flex items-center gap-1">
                    Status <ArrowUpDown className="h-3 w-3 text-blue-500" />
                  </div>
                </TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                        <span>{user.name.split(' ').map(n => n[0]).join('')}</span>
                      </div>
                      <div>
                        <p>{user.name}</p>
                        {user.nbfc && <p className="text-muted-foreground">{user.nbfc}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{user.role}</Badge>
                  </TableCell>
                  <TableCell>{user.accessLevel}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {user.lastLogin}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={user.status === 'active' ? 'bg-green-100 text-green-700 border-0' : 'bg-gray-100 text-gray-700 border-0'}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit User - {user.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="block mb-2">Role</label>
                              <select 
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                                defaultValue={user.role}
                                onChange={(e) => setSelectedRole(e.target.value)}
                              >
                                {Object.keys(rolePermissions).map(role => (
                                  <option key={role} value={role}>{role}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block mb-2">Status</label>
                              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]">
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                              </select>
                            </div>
                            <div className="p-4 bg-blue-50 rounded-lg">
                              <h4 className="mb-2">Permissions for {selectedRole}</h4>
                              <ul className="space-y-1">
                                {rolePermissions[selectedRole as keyof typeof rolePermissions].map((perm, idx) => (
                                  <li key={idx} className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#0B5FFF]"></div>
                                    {perm}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <Button className="bg-[#0B5FFF] hover:bg-[#0B5FFF]/90">Save Changes</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Audit Log */}
      <Card className="p-3">
        <h3 className="mb-4">Audit Log</h3>
        <div className="space-y-3">
          {auditLogs.map((log, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p>{log.action}</p>
                <p className="text-muted-foreground">by {log.user}</p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">{log.timestamp}</p>
                <p className="text-muted-foreground">IP: {log.ip}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
