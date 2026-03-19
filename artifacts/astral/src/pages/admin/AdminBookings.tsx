import { useListBookings, useUpdateBooking } from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, User, Settings, Clock, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function AdminBookings() {
  const { data, isLoading, refetch } = useListBookings();
  const updateBooking = useUpdateBooking();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const bookings = data?.bookings || [];

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateBooking.mutateAsync({ 
        id, 
        data: { status: status as any } 
      });
      toast({ title: "Booking status updated" });
      refetch();
    } catch (err: any) {
      toast({ 
        title: "Error updating status", 
        description: err.message, 
        variant: "destructive" 
      });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-50 text-yellow-600 border-yellow-100";
      case "assigned":
        return "bg-blue-50 text-blue-600 border-blue-100";
      case "in_progress":
        return "bg-purple-50 text-purple-600 border-purple-100";
      case "completed":
        return "bg-green-50 text-green-600 border-green-100";
      case "cancelled":
        return "bg-red-50 text-red-600 border-red-100";
      default:
        return "bg-gray-50 text-gray-600 border-gray-100";
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Platform Bookings</h1>
          <p className="text-slate-500 font-medium">Monitor and manage all service appointments.</p>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
            <thead className="bg-slate-50/50 border-b border-border/40">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Customer</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Service Details</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Schedule</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {bookings.map((booking) => (
                <tr key={booking.id} className="group hover:bg-slate-50/80 transition-all duration-300">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-slate-900 text-sm tracking-tight">{(booking as any).customer?.name || "Anonymous"}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: #{booking.id.toString().slice(-6)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 text-sm tracking-tight">{(booking as any).service?.title || "Service"}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{(booking as any).service?.category || "General"}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-black text-slate-900 uppercase tracking-tighter">
                        {booking.scheduledAt ? format(new Date(booking.scheduledAt), "MMM d, yyyy") : "Unset"}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {booking.scheduledAt ? format(new Date(booking.scheduledAt), "h:mm a") : "N/A"}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusBadgeColor(booking.status)}`}>
                      {booking.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-6 font-black text-slate-900 text-base">
                    ₱{(booking.totalAmount ?? 0).toLocaleString()}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="relative inline-block">
                      <select
                        className="appearance-none bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2.5 pr-8 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer group-hover:bg-white"
                        value={booking.status}
                        onChange={(e) => handleStatusUpdate(booking.id, e.target.value)}
                        disabled={updateBooking.isPending}
                      >
                        <option value="pending">Pending</option>
                        <option value="assigned">Assigned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                         <Settings className="w-3 h-3" />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
                         <Calendar className="w-8 h-8" />
                      </div>
                      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No bookings found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40 p-6 flex flex-col gap-6 group active:scale-[0.98] transition-all duration-300">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{(booking as any).service?.category || "Service"}</span>
                <h3 className="font-black text-slate-900 text-xl tracking-tight leading-tight group-hover:text-primary transition-colors">{(booking as any).service?.title || "Unknown Service"}</h3>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${getStatusBadgeColor(booking.status)}`}>
                {booking.status.replace('_', ' ')}
              </span>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
               <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 shadow-sm">
                  <User className="w-5 h-5" />
               </div>
               <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Customer</span>
                  <span className="font-black text-slate-900 text-sm tracking-tight">{(booking as any).customer?.name || "Anonymous"}</span>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-50">
               <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Scheduled</span>
                  <span className="font-black text-slate-900 text-xs uppercase tracking-tighter">
                    {booking.scheduledAt ? format(new Date(booking.scheduledAt), "MMM d, yyyy") : "Not set"}
                  </span>
               </div>
               <div className="flex flex-col gap-1 text-right">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Amount</span>
                  <span className="font-black text-slate-900 text-xl tracking-tighter">₱{(booking.totalAmount ?? 0).toLocaleString()}</span>
               </div>
            </div>

            <div className="flex flex-col gap-2">
               <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Update Status</label>
               <div className="relative">
                  <select
                    className="w-full appearance-none bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl px-6 py-4 focus:bg-primary outline-none transition-all cursor-pointer shadow-xl shadow-slate-900/10"
                    value={booking.status}
                    onChange={(e) => handleStatusUpdate(booking.id, e.target.value)}
                    disabled={updateBooking.isPending}
                  >
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                     <ArrowRight className="w-4 h-4" />
                  </div>
               </div>
            </div>
          </div>
        ))}
        {bookings.length === 0 && (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40">
             <Calendar className="w-12 h-12 text-slate-100 mx-auto mb-4" />
             <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No bookings found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
