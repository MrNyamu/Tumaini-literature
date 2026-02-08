"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, 
  Users, 
  TrendingUp, 
  Package, 
  Settings,
  Plus,
  BarChart3,
  Shield
} from "lucide-react";

interface DashboardStats {
  totalBooks: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockBooks: number;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalBooks: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStockBooks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (session) {
      // Load dashboard stats
      loadDashboardStats();
    }
  }, [session, status, router]);

  const loadDashboardStats = async () => {
    try {
      // In a real app, this would fetch from API
      // For now, we'll use mock data
      setStats({
        totalBooks: 14,
        totalOrders: 156,
        totalRevenue: 12450,
        lowStockBooks: 3
      });
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚙️</div>
          <p className="text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const quickActions = [
    {
      title: "Add New Book",
      description: "Add a new book to the catalog",
      icon: Plus,
      href: "/admin/books/new",
      color: "bg-blue-500"
    },
    {
      title: "Manage Books",
      description: "View and edit existing books",
      icon: BookOpen,
      href: "/admin/books",
      color: "bg-green-500"
    },
    {
      title: "Database Studio",
      description: "Prisma Studio database browser",
      icon: Settings,
      href: "/admin/database",
      color: "bg-indigo-500"
    },
    {
      title: "View Analytics",
      description: "Sales reports and analytics",
      icon: BarChart3,
      href: "/admin/analytics",
      color: "bg-purple-500"
    },
    {
      title: "User Management",
      description: "Manage user roles and permissions",
      icon: Shield,
      href: "/admin/users",
      color: "bg-orange-500"
    }
  ];

  const statsCards = [
    {
      title: "Total Books",
      value: stats.totalBooks,
      icon: BookOpen,
      description: "Books in catalog"
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: Package,
      description: "All time orders"
    },
    {
      title: "Total Revenue",
      value: `KES ${(stats.totalRevenue || 0).toLocaleString()}`,
      icon: TrendingUp,
      description: "All time revenue"
    },
    {
      title: "Low Stock Alert",
      value: stats.lowStockBooks,
      icon: Package,
      description: "Books with low stock",
      alert: stats.lowStockBooks > 0
    }
  ];

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Welcome back, {session.user.name || session.user.email}
            </p>
            <Badge variant="secondary" className="mt-2">
              {session.user.role} • {session.user.permissions}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <Card key={index} className={stat.alert ? "border-red-200" : ""}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.alert ? "text-red-500" : "text-muted-foreground"}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stat.alert ? "text-red-600" : ""}`}>
                  {stat.value}
                </div>
                <p className={`text-xs ${stat.alert ? "text-red-500" : "text-muted-foreground"}`}>
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <Link href={action.href} className="block">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg ${action.color} text-white`}>
                        <action.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity Tabs */}
        <Tabs defaultValue="recent-orders" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recent-orders">Recent Orders</TabsTrigger>
            <TabsTrigger value="low-stock">Low Stock</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>
          
          <TabsContent value="recent-orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((order) => (
                    <div key={order} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Order #{String(order).padStart(3, '0')}</p>
                        <p className="text-sm text-muted-foreground">Sample Book Title</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">KES 150</p>
                        <Badge variant="secondary">Completed</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="low-stock" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Low Stock Alert</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((book) => (
                    <div key={book} className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-950">
                      <div>
                        <p className="font-medium">Sample Book {book}</p>
                        <p className="text-sm text-muted-foreground">Only 2 copies left</p>
                      </div>
                      <Button size="sm" asChild>
                        <Link href="/admin/books">
                          Update Stock
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="system" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Database</span>
                    <Badge variant="secondary">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>M-Pesa Integration</span>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Authentication</span>
                    <Badge variant="secondary">Working</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}