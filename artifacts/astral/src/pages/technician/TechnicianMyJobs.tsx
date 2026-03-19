import { useListBookings, useUpdateBooking } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CalendarDays, CheckCircle2, Play, User } from "lucide-react";
import { format } from "date-fns";

export default function TechnicianMyJobs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListBookings(
    { technicianId: user?.id },
    { query: { enabled: !!user } }
  );
  const updateBooking = useUpdateBooking();

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const myJobs = data?.bookings || [];

  const handleUpdateStatus = async (bookingId: string, status: string) => {
    try {
      await updateBooking.mutateAsync({
        id: bookingId,
        data: { status } as any,
      });
      toast({
        title: "Status Updated",
        description: `Booking updated to ${status.replace('_', ' ')}.`,
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update booking status.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-2xl font-black mb-6">My Assignments</h2>

      <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider">Service</th>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider">Scheduled Date</th>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No assignments assigned to you yet.
                  </td>
                </tr>
              ) : (
                myJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-foreground">{(job as any).service?.title || "Unknown Service"}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {(job as any).customer?.name || "N/A"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize
                        ${job.status === 'completed' ? 'bg-green-100 text-green-700' : 
                          job.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                          job.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                          job.status === 'assigned' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'}
                      `}>
                        {job.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {job.scheduledAt ? format(new Date(job.scheduledAt), 'MMM d, yyyy') : 'Unscheduled'}
                    </td>
                    <td className="px-6 py-4 font-bold text-foreground">₱{Number(job.totalAmount).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      {job.status === "assigned" && (
                        <button
                          onClick={() => handleUpdateStatus(job.id, "in_progress")}
                          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
                        >
                          <Play className="w-3.5 h-3.5" /> Start Job
                        </button>
                      )}
                      {job.status === "in_progress" && (
                        <button
                          onClick={() => handleUpdateStatus(job.id, "completed")}
                          className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
