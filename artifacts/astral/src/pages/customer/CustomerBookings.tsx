import { useState } from "react";
import { useListBookings, useUpdateBooking } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function CustomerBookings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "cancelled">("all");

  const { data, isLoading, refetch } = useListBookings({
    customerId: user?.id,
  }, {
    query: {
      queryKey: ["bookings", user?.id],
      enabled: !!user,
    },
  });

  const updateBooking = useUpdateBooking();

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      await updateBooking.mutateAsync({
        id,
        data: { status: "cancelled" },
      });
      toast({
        title: "Success",
        description: "Booking cancelled successfully",
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel booking",
        variant: "destructive",
      });
    }
  };

  const bookings = data?.bookings || [];
  const filteredBookings = bookings.filter((b) => {
    if (filter === "all") return true;
    return b.status === filter;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">My Bookings</h1>
          <p className="text-slate-500 font-medium">Manage your professional service appointments.</p>
        </div>

        <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-border/40 shadow-sm overflow-x-auto no-scrollbar">
          {(["all", "pending", "completed", "cancelled"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-5 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all duration-300 shrink-0 ${
                filter === tab
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105"
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50/50 border-b border-border/40">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Service</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Schedule</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Price</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
                         <Calendar className="w-8 h-8" />
                      </div>
                      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No bookings found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking.id} className="group hover:bg-slate-50/80 transition-all duration-300">
                    <td className="px-8 py-6">
                       <div className="flex flex-col">
                          <span className="font-black text-slate-900 text-base tracking-tight group-hover:text-primary transition-colors">{booking.service?.title || "Service"}</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1 truncate max-w-[200px]">{booking.notes || "No notes provided"}</span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                      <span
                        className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                          booking.status === "pending"
                            ? "bg-yellow-50 text-yellow-600 border-yellow-100"
                            : booking.status === "assigned"
                            ? "bg-blue-50 text-blue-600 border-blue-100"
                            : booking.status === "in_progress"
                            ? "bg-purple-50 text-purple-600 border-purple-100"
                            : booking.status === "completed"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : "bg-red-50 text-red-600 border-red-100"
                        }`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {booking.scheduledAt ? (
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-2 font-black text-slate-900 text-xs uppercase tracking-tighter">
                            <Calendar className="w-3.5 h-3.5 text-primary" />
                            {format(new Date(booking.scheduledAt), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Clock className="w-3.5 h-3.5" />
                            {format(new Date(booking.scheduledAt), "h:mm a")}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Not scheduled</span>
                      )}
                    </td>
                    <td className="px-8 py-6 font-black text-slate-900 text-lg">₱{booking.totalAmount}</td>
                    <td className="px-8 py-6 text-right">
                      {booking.status === "pending" && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          className="px-4 py-2 rounded-xl bg-red-50 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all duration-300 active:scale-95"
                        >
                          Cancel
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

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40">
             <Calendar className="w-12 h-12 text-slate-100 mx-auto mb-4" />
             <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No bookings found.</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40 p-6 flex flex-col gap-6 group active:scale-[0.98] transition-all duration-300">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{(booking.service as any)?.category || "Service"}</span>
                  <h3 className="font-black text-slate-900 text-xl tracking-tight leading-tight group-hover:text-primary transition-colors">{booking.service?.title || "Service"}</h3>
                </div>
                <span
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm border ${
                    booking.status === "pending" ? "bg-yellow-50 text-yellow-600 border-yellow-100" : 
                    booking.status === "assigned" ? "bg-blue-50 text-blue-600 border-blue-100" : 
                    booking.status === "in_progress" ? "bg-purple-50 text-purple-600 border-purple-100" : 
                    booking.status === "completed" ? "bg-green-50 text-green-600 border-green-100" : 
                    "bg-red-50 text-red-600 border-red-100"
                  }`}
                >
                  {booking.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-50">
                 <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Scheduled</span>
                    {booking.scheduledAt ? (
                      <div className="flex flex-col">
                        <span className="font-black text-slate-900 text-xs uppercase tracking-tighter">{format(new Date(booking.scheduledAt), "MMM d, yyyy")}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{format(new Date(booking.scheduledAt), "h:mm a")}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Not set</span>
                    )}
                 </div>
                 <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Price</span>
                    <span className="font-black text-slate-900 text-xl tracking-tighter">₱{booking.totalAmount}</span>
                 </div>
              </div>

              {booking.notes && (
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Your Notes</span>
                  <p className="text-slate-600 text-sm font-medium line-clamp-2">{booking.notes}</p>
                </div>
              )}

              {booking.status === "pending" && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  className="w-full py-4 rounded-2xl bg-red-50 text-red-500 text-xs font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all duration-300 active:scale-95 shadow-lg shadow-red-100"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
