"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Edit,
  Trash,
  Eye,
  UserCheck,
  Settings
} from "lucide-react";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  permissions: string;
  createdAt: string;
  image: string | null;
}

interface Permission {
  section: string;
  access: 'none' | 'read' | 'write';
}

const ADMIN_SECTIONS = [
  'dashboard',
  'books',
  'analytics', 
  'database',
  'users'
];

const ROLE_DEFINITIONS = {
  user: { label: "User", color: "secondary", description: "Basic user access" },
  admin: { label: "Admin", color: "default", description: "Full admin access" },
  superuser: { label: "Superuser", color: "destructive", description: "Complete system access" }
};

export default function UserManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (session && session.user.role !== "superuser") {
      router.push("/admin");
      return;
    }

    if (session) {
      loadUsers();
    }
  }, [session, status, router]);

  const loadUsers = async () => {
    try {
      // Mock user data - in real app, fetch from API
      const mockUsers: User[] = [
        {
          id: "1",
          name: "Admin User",
          email: "admin@tumaini.lit",
          role: "admin",
          permissions: "admin",
          createdAt: new Date().toISOString(),
          image: null
        },
        {
          id: "2", 
          name: "John Manager",
          email: "john@tumaini.lit",
          role: "admin",
          permissions: "write",
          createdAt: new Date().toISOString(),
          image: null
        },
        {
          id: "3",
          name: "Jane Viewer",
          email: "jane@tumaini.lit", 
          role: "user",
          permissions: "read",
          createdAt: new Date().toISOString(),
          image: null
        }
      ];

      setUsers(mockUsers);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setLoading(false);
    }
  };

  const parsePermissions = (permissionString: string): Permission[] => {
    if (permissionString === 'admin') {
      return ADMIN_SECTIONS.map(section => ({ section, access: 'write' }));
    }
    
    if (permissionString === 'read') {
      return ADMIN_SECTIONS.map(section => ({ 
        section, 
        access: section === 'dashboard' ? 'read' : 'none' 
      }));
    }

    if (permissionString === 'write') {
      return ADMIN_SECTIONS.map(section => ({ 
        section, 
        access: ['dashboard', 'books', 'analytics'].includes(section) ? 'write' : 'read'
      }));
    }

    return ADMIN_SECTIONS.map(section => ({ section, access: 'none' }));
  };

  const serializePermissions = (perms: Permission[]): string => {
    const hasAllWrite = perms.every(p => p.access === 'write');
    if (hasAllWrite) return 'admin';

    const hasAnyWrite = perms.some(p => p.access === 'write');
    const hasOnlyRead = perms.every(p => p.access === 'read' || p.access === 'none');
    
    if (hasAnyWrite) return 'write';
    if (hasOnlyRead) return 'read';
    return 'read';
  };

  const openEditDialog = (user: User) => {
    setEditingUser(user);
    setPermissions(parsePermissions(user.permissions));
    setIsDialogOpen(true);
  };

  const handleSaveUser = () => {
    if (!editingUser) return;

    const updatedPermissions = serializePermissions(permissions);
    
    setUsers(users.map(user => 
      user.id === editingUser.id 
        ? { ...editingUser, permissions: updatedPermissions }
        : user
    ));

    setIsDialogOpen(false);
    setEditingUser(null);
  };

  const updatePermission = (section: string, access: 'none' | 'read' | 'write') => {
    setPermissions(perms => 
      perms.map(p => p.section === section ? { ...p, access } : p)
    );
  };

  const deleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">👥</div>
          <p className="text-lg">Loading user management...</p>
        </div>
      </div>
    );
  }

  if (!session || session.user.role !== "superuser") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">Only superusers can access user management.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <Users className="h-10 w-10 text-primary" />
              User Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage user roles and permissions
            </p>
          </div>
          
          <Button className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Add New User
          </Button>
        </div>

        {/* Permission Matrix Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Permission Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(ROLE_DEFINITIONS).map(([role, config]) => (
                <div key={role} className="p-4 border rounded-lg">
                  <Badge variant={config.color as any} className="mb-2">
                    {config.label}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    {config.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{user.name || 'No name'}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ROLE_DEFINITIONS[user.role as keyof typeof ROLE_DEFINITIONS]?.color as any}>
                        {ROLE_DEFINITIONS[user.role as keyof typeof ROLE_DEFINITIONS]?.label || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {user.permissions}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {user.id !== session.user.id && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteUser(user.id)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit User Permissions</DialogTitle>
              <DialogDescription>
                Configure access levels for {editingUser?.email}
              </DialogDescription>
            </DialogHeader>
            
            {editingUser && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select 
                      value={editingUser.role} 
                      onValueChange={(value) => setEditingUser({...editingUser, role: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="superuser">Superuser</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Section Permissions</h3>
                  <div className="space-y-3">
                    {ADMIN_SECTIONS.map((section) => {
                      const perm = permissions.find(p => p.section === section);
                      return (
                        <div key={section} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium capitalize">{section}</div>
                            <div className="text-sm text-muted-foreground">
                              {section === 'dashboard' && 'Main admin dashboard'}
                              {section === 'books' && 'Book catalog management'}
                              {section === 'analytics' && 'Sales analytics and reports'}
                              {section === 'database' && 'Database management via Prisma Studio'}
                              {section === 'users' && 'User role and permission management'}
                            </div>
                          </div>
                          <Select
                            value={perm?.access || 'none'}
                            onValueChange={(value) => updatePermission(section, value as any)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">None</SelectItem>
                              <SelectItem value="read">Read</SelectItem>
                              <SelectItem value="write">Write</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveUser}>
                    Save Changes
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}