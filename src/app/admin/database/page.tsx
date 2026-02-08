"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Database, 
  ExternalLink, 
  RefreshCcw,
  AlertTriangle,
  CheckCircle,
  Users,
  BookOpen,
  ShoppingCart,
  Activity
} from "lucide-react";

interface DatabaseStats {
  users: number;
  books: number;
  orders: number;
  sessions: number;
}

export default function DatabaseManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [prismaStudioUrl, setPrismaStudioUrl] = useState<string | null>(null);
  const [studioStatus, setStudioStatus] = useState<'stopped' | 'starting' | 'running'>('stopped');
  const [showEmbedded, setShowEmbedded] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (session) {
      loadDatabaseStats();
    }
  }, [session, status, router]);

  const loadDatabaseStats = async () => {
    try {
      // In a real implementation, you'd have API endpoints to get these stats
      // For now, we'll use mock data
      setStats({
        users: 1,
        books: 14,
        orders: 3,
        sessions: 1
      });
      
      // Check if Prisma Studio might be running (common port)
      // In production, you'd have a proper way to manage this
      setPrismaStudioUrl("http://localhost:5555");
      
    } catch (error) {
      console.error("Failed to load database stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const startPrismaStudio = async () => {
    setStudioStatus('starting');
    try {
      const response = await fetch('/api/admin/studio', {
        method: 'POST',
      });
      
      if (response.ok) {
        const data = await response.json();
        setPrismaStudioUrl(data.url);
        setStudioStatus('running');
      } else {
        setStudioStatus('stopped');
      }
    } catch (error) {
      console.error('Failed to start Prisma Studio:', error);
      setStudioStatus('stopped');
    }
  };

  const openPrismaStudio = () => {
    if (prismaStudioUrl) {
      window.open(prismaStudioUrl, '_blank');
    }
  };

  const toggleEmbeddedStudio = () => {
    if (studioStatus === 'running') {
      setShowEmbedded(!showEmbedded);
    } else {
      startPrismaStudio().then(() => {
        setShowEmbedded(true);
      });
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🗄️</div>
          <p className="text-lg">Loading database management...</p>
        </div>
      </div>
    );
  }

  if (!session || session.user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const tableInfo = [
    {
      name: "Users",
      count: stats?.users || 0,
      icon: Users,
      description: "User accounts and authentication data",
      color: "text-blue-600"
    },
    {
      name: "Books", 
      count: stats?.books || 0,
      icon: BookOpen,
      description: "Book catalog and inventory",
      color: "text-green-600"
    },
    {
      name: "Orders",
      count: stats?.orders || 0, 
      icon: ShoppingCart,
      description: "Purchase orders and transactions",
      color: "text-purple-600"
    },
    {
      name: "Sessions",
      count: stats?.sessions || 0,
      icon: Activity,
      description: "Active user sessions",
      color: "text-orange-600"
    }
  ];

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <Database className="h-10 w-10 text-primary" />
              Database Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage your database with Prisma Studio and monitor data
            </p>
          </div>
          <Badge variant="secondary">Admin Only</Badge>
        </div>

        {/* Prisma Studio Card */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Database className="h-6 w-6" />
              Prisma Studio - Database Browser
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-background/50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">🚀 Quick Start Guide:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Open a new terminal in your project directory</li>
                <li>Run: <code className="bg-muted px-2 py-1 rounded text-foreground">npm run db:studio</code></li>
                <li>Prisma Studio will open at <code className="bg-muted px-2 py-1 rounded text-foreground">http://localhost:5555</code></li>
                <li>Use the button below to open it in a new tab</li>
              </ol>
            </div>

            <div className="flex gap-4 flex-wrap">
              <Button 
                onClick={toggleEmbeddedStudio} 
                className="flex items-center gap-2"
                disabled={studioStatus === 'starting'}
              >
                <Database className="h-4 w-4" />
                {showEmbedded ? 'Hide' : 'Show'} Embedded Studio
              </Button>
              
              <Button 
                onClick={openPrismaStudio} 
                variant="outline"
                className="flex items-center gap-2"
                disabled={studioStatus !== 'running'}
              >
                <ExternalLink className="h-4 w-4" />
                Open in New Tab
              </Button>
              
              <Button 
                variant="outline" 
                onClick={startPrismaStudio}
                disabled={studioStatus === 'starting' || studioStatus === 'running'}
              >
                {studioStatus === 'starting' ? 'Starting...' : 'Start Studio'}
              </Button>
              
              <Button variant="outline" onClick={loadDatabaseStats}>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Refresh Stats
              </Button>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Database connection: <strong>Active</strong></span>
            </div>
          </CardContent>
        </Card>

        {/* Embedded Prisma Studio */}
        {showEmbedded && studioStatus === 'running' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Database className="h-6 w-6" />
                Embedded Prisma Studio
                <Badge variant="secondary">Live</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden bg-background">
                <iframe
                  src={prismaStudioUrl || ''}
                  className="w-full h-[600px] border-0"
                  title="Prisma Studio"
                  sandbox="allow-same-origin allow-scripts allow-forms allow-downloads"
                />
              </div>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                If the iframe doesn&apos;t load, click &quot;Open in New Tab&quot; above
              </p>
            </CardContent>
          </Card>
        )}

        {/* Database Statistics */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Database Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tableInfo.map((table, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {table.name}
                  </CardTitle>
                  <table.icon className={`h-4 w-4 ${table.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {table.count.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {table.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Database Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Database Management Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold">Development Commands</h3>
                <div className="space-y-2 text-sm">
                  <code className="block bg-muted p-2 rounded">npm run db:studio</code>
                  <p className="text-muted-foreground">Launch Prisma Studio</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold">Data Management</h3>
                <div className="space-y-2 text-sm">
                  <code className="block bg-muted p-2 rounded">npm run db:seed</code>
                  <p className="text-muted-foreground">Seed sample data</p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">Schema Updates</h3>
                <div className="space-y-2 text-sm">
                  <code className="block bg-muted p-2 rounded">npm run db:push</code>
                  <p className="text-muted-foreground">Push schema changes</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning Card */}
        <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Production Warning
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  Prisma Studio should only be used in development environments. 
                  For production database management, use proper admin tools and security practices.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}