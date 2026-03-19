import { useListBookings } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, CheckCircle2, Clock, CalendarDays, DollarSign } from "lucide-react";
import { format } from "date-fns";

export default function TechnicianOverview() {
  const { user } = useAuth();
  const { data, isLoading } = useListBookings({
    technicianId: user?.id,
  });

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const allBookings = data?.bookings || [];
  const myBookings = allBookings;
  
  const completedJobs = myBookings.filter(b => b.status === "completed");
  const pendingJobs = myBookings.filter(b => b.status === "assigned" || b.status === "in_progress");
  const totalEarnings = completedJobs.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

  const recentAssignments = [...myBookings]
    .sort((a, b) => new Date(b.scheduledAt || 0).getTime() - new Date(a.scheduledAt || 0).getTime())
    .slice(0, 5);

  const stats = [
    { label: "Total Assignments", value: myBookings.length, icon: CalendarDays, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Completed Jobs", value: completedJobs.length, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
    { label: "Pending Jobs", value: pendingJobs.length, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Total Earnings", value: `₱${totalEarnings.toLocaleString()}`, icon: DollarSign, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-2xl font-black mb-6">Technician Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, i) => (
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

      <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border">
          <h3 className="font-bold text-lg">Recent Assignments</h3>
        </div>
        <div className="divide-y divide-border">
          {recentAssignments.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No assignments found.</div>
          ) : (
            recentAssignments.map((booking) => (
              <div key={booking.id} className="p-6 hover:bg-muted/30 transition-colors flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-foreground">{(booking as any).service?.title || "Unknown Service"}</h4>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <CalendarDays className="w-4 h-4" />
                    {booking.scheduledAt ? format(new Date(booking.scheduledAt), 'MMM d, yyyy') : 'Unscheduled'}
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize
                  ${booking.status === 'completed' ? 'bg-green-100 text-green-700' : 
                    booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                    booking.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                    booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'}
                `}>
                  {booking.status.replace('_', ' ')}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
