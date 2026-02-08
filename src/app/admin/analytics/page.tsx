"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from "recharts";
import { 
  TrendingUp, 
  Download, 
  Calendar,
  DollarSign,
  BookOpen,
  Users,
  ShoppingCart,
  Target,
  RefreshCcw
} from "lucide-react";
import { format, subDays, subMonths, subWeeks } from "date-fns";
import * as XLSX from "xlsx";

interface SalesData {
  date: string;
  sales: number;
  revenue: number;
  orders: number;
}

interface BookSalesData {
  title: string;
  sales: number;
  revenue: number;
  category: string;
}

interface AnalyticsData {
  totalSales: number;
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  salesTrend: SalesData[];
  bookSales: BookSalesData[];
  categorySales: { name: string; value: number; color: string }[];
  monthlyGrowth: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<string>("30");
  const [activeTab, setActiveTab] = useState("overview");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      
      // Generate mock analytics data based on time range
      const days = parseInt(timeRange);
      const salesTrend: SalesData[] = [];
      
      for (let i = days - 1; i >= 0; i--) {
        const date = format(subDays(new Date(), i), 'MMM dd');
        const sales = Math.floor(Math.random() * 50) + 10;
        const orders = Math.floor(sales / 2) + 1;
        salesTrend.push({
          date,
          sales,
          revenue: sales * (Math.random() * 100 + 50),
          orders
        });
      }

      const bookSales: BookSalesData[] = [
        { title: "The Daily Reflections", sales: 45, revenue: 225, category: "Classic Foundation" },
        { title: "One Day at a Time", sales: 38, revenue: 190, category: "Classic Foundation" },
        { title: "Stories of Renewal", sales: 32, revenue: 320, category: "Contemporary Collections" },
        { title: "The Healing Path", sales: 28, revenue: 280, category: "Contemporary Collections" },
        { title: "Letters of Encouragement", sales: 25, revenue: 125, category: "Classic Foundation" },
        { title: "Community Connections", sales: 22, revenue: 220, category: "Contemporary Collections" },
        { title: "The Power of Choice", sales: 20, revenue: 100, category: "Classic Foundation" },
        { title: "Living with Purpose", sales: 18, revenue: 180, category: "Contemporary Collections" },
      ];

      const categorySales = [
        { name: "Classic Foundation", value: 148, color: COLORS[0] },
        { name: "Contemporary Collections", value: 100, color: COLORS[1] },
      ];

      const totalSales = salesTrend.reduce((sum, day) => sum + day.sales, 0);
      const totalRevenue = salesTrend.reduce((sum, day) => sum + day.revenue, 0);
      const totalOrders = salesTrend.reduce((sum, day) => sum + day.orders, 0);

      setAnalytics({
        totalSales,
        totalRevenue,
        totalOrders,
        avgOrderValue: totalRevenue / totalOrders,
        salesTrend,
        bookSales,
        categorySales,
        monthlyGrowth: Math.random() * 30 + 5
      });

    } catch (error) {
      console.error("Failed to load analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (session && !["admin", "superuser"].includes(session.user.role)) {
      router.push("/admin");
      return;
    }

    if (session) {
      loadAnalytics();
    }
  }, [session, status, router, timeRange, loadAnalytics]);

  const exportToExcel = () => {
    if (!analytics) return;

    const workbook = XLSX.utils.book_new();

    // Overview sheet
    const overviewData = [
      ["Metric", "Value"],
      ["Total Sales (Books)", analytics.totalSales],
      ["Total Revenue", `KES ${analytics.totalRevenue.toLocaleString()}`],
      ["Total Orders", analytics.totalOrders],
      ["Average Order Value", `KES ${analytics.avgOrderValue.toLocaleString()}`],
      ["Monthly Growth", `${analytics.monthlyGrowth.toFixed(1)}%`],
    ];
    const overviewSheet = XLSX.utils.aoa_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(workbook, overviewSheet, "Overview");

    // Sales trend sheet
    const trendData = [
      ["Date", "Sales", "Revenue", "Orders"],
      ...analytics.salesTrend.map(day => [
        day.date,
        day.sales,
        day.revenue.toFixed(2),
        day.orders
      ])
    ];
    const trendSheet = XLSX.utils.aoa_to_sheet(trendData);
    XLSX.utils.book_append_sheet(workbook, trendSheet, "Sales Trend");

    // Book sales sheet
    const bookData = [
      ["Book Title", "Sales", "Revenue", "Category"],
      ...analytics.bookSales.map(book => [
        book.title,
        book.sales,
        book.revenue.toFixed(2),
        book.category
      ])
    ];
    const bookSheet = XLSX.utils.aoa_to_sheet(bookData);
    XLSX.utils.book_append_sheet(workbook, bookSheet, "Book Sales");

    // Download the file
    const fileName = `tumaini-analytics-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-lg">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!session || !["admin", "superuser"].includes(session.user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access analytics.</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return <div>Error loading analytics data.</div>;
  }

  const metricCards = [
    {
      title: "Total Sales",
      value: analytics.totalSales.toLocaleString(),
      subtitle: "Books sold",
      icon: BookOpen,
      color: "text-blue-600"
    },
    {
      title: "Total Revenue", 
      value: `KES ${analytics.totalRevenue.toLocaleString()}`,
      subtitle: "Gross revenue",
      icon: DollarSign,
      color: "text-green-600"
    },
    {
      title: "Total Orders",
      value: analytics.totalOrders.toLocaleString(),
      subtitle: "Completed orders",
      icon: ShoppingCart,
      color: "text-purple-600"
    },
    {
      title: "Avg Order Value",
      value: `KES ${analytics.avgOrderValue.toLocaleString()}`,
      subtitle: `+${analytics.monthlyGrowth.toFixed(1)}% growth`,
      icon: Target,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <TrendingUp className="h-10 w-10 text-primary" />
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Sales insights and performance metrics
            </p>
          </div>
          
          <div className="flex gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={loadAnalytics}>
              <RefreshCcw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            
            <Button onClick={exportToExcel} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Excel
            </Button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metricCards.map((metric, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {metric.title}
                </CardTitle>
                <metric.icon className={`h-4 w-4 ${metric.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
                <p className="text-xs text-muted-foreground">
                  {metric.subtitle}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sales">Sales Trend</TabsTrigger>
            <TabsTrigger value="books">Book Performance</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.salesTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`KES ${value}`, 'Revenue']} />
                      <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Sales by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.categorySales}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={(entry) => `${entry.name}: ${entry.value}`}
                      >
                        {analytics.categorySales.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="sales" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales and Orders Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={analytics.salesTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={3} />
                    <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="books" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Books</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={analytics.bookSales} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="title" type="category" width={150} />
                    <Tooltip formatter={(value) => [value, 'Sales']} />
                    <Bar dataKey="sales" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.categorySales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Category Breakdown</h3>
                    {analytics.categorySales.map((category, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{category.value} sales</div>
                          <div className="text-sm text-muted-foreground">
                            {((category.value / analytics.totalSales) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    ))}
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