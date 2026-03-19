import { useGetAnalyticsOverview } from "@/lib/api-hooks";
import { Loader2, DollarSign, Users, CalendarDays, ShoppingCart, Settings2, Package } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function AdminOverview() {
  const { data, isLoading } = useGetAnalyticsOverview({ query: { enabled: true } });

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // Fallback data if API doesn't return full structure
  const stats = data || {
    totalRevenue: 125400, totalBookings: 145, totalOrders: 89, totalUsers: 340,
    revenueByMonth: [{month: 'Jan', revenue: 15000}, {month: 'Feb', revenue: 22000}, {month: 'Mar', revenue: 18000}, {month: 'Apr', revenue: 31000}],
    bookingsByStatus: [{status: 'completed', count: 90}, {status: 'pending', count: 20}, {status: 'in_progress', count: 35}]
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-2xl font-black mb-6">Platform Overview</h2>
      
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {[
          { label: "Total Revenue", value: `₱${stats.totalRevenue?.toLocaleString()}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
          { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Total Bookings", value: stats.totalBookings, icon: CalendarDays, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Services", value: stats.totalServices || 0, icon: Settings2, color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Products", value: stats.totalProducts || 0, icon: Package, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{item.label}</p>
                <h3 className="text-2xl font-black text-foreground mt-1">{item.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Revenue Growth</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dx={-10} tickFormatter={(val) => `₱${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`₱${value.toLocaleString()}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#0066FF" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bookings Chart */}
        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Bookings by Status</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bookingsByStatus} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" hide />
                <YAxis dataKey="status" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} width={80} />
                <Tooltip cursor={{fill: '#F8F9FA'}} />
                <Bar dataKey="count" fill="#0066FF" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
