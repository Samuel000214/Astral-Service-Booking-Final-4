import { useListBookings } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, DollarSign, CheckCircle2, TrendingUp, CalendarDays } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

export default function TechnicianEarnings() {
  const { user } = useAuth();
  const { data, isLoading } = useListBookings({
    technicianId: user?.id,
    status: "completed",
  });

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const completedJobs = data?.bookings || [];

  const totalEarned = completedJobs.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

  // Prepare chart data (last 6 months)
  const monthlyData: Record<string, number> = {};
  const last6Months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return format(d, 'MMM');
  }).reverse();

  last6Months.forEach(m => monthlyData[m] = 0);

  completedJobs.forEach(job => {
    if (job.scheduledAt) {
      const month = format(new Date(job.scheduledAt), 'MMM');
      if (monthlyData[month] !== undefined) {
        monthlyData[month] += Number(job.totalAmount) || 0;
      }
    }
  });

  const chartData = Object.entries(monthlyData).map(([name, earnings]) => ({ name, earnings }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-2xl font-black mb-6">Earnings Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Earned</p>
              <h3 className="text-3xl font-black text-foreground">₱{totalEarned.toLocaleString()}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completed Jobs</p>
              <h3 className="text-3xl font-black text-foreground">{completedJobs.length}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Earnings History</h3>
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <TrendingUp className="w-4 h-4" /> Last 6 Months
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} dx={-10} tickFormatter={(val) => `₱${val/1000}k`} />
                <Tooltip 
                  cursor={{fill: '#F8F9FA'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`₱${value.toLocaleString()}`, 'Earnings']}
                />
                <Bar dataKey="earnings" fill="#0066FF" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="p-6 border-b border-border">
            <h3 className="font-bold text-lg">Recent Payouts</h3>
          </div>
          <div className="divide-y divide-border">
            {completedJobs.slice(0, 5).length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">No earnings recorded.</div>
            ) : (
              completedJobs.slice(0, 5).map((job) => (
                <div key={job.id} className="p-6 hover:bg-muted/30 transition-colors flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-foreground">{(job as any).service?.title || "Unknown Service"}</h4>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 font-mono">
                      <CalendarDays className="w-4 h-4" />
                      {job.scheduledAt ? format(new Date(job.scheduledAt), 'MMM d, yyyy') : 'N/A'}
                    </div>
                  </div>
                  <div className="font-bold text-green-600">
                    +₱{Number(job.totalAmount).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
