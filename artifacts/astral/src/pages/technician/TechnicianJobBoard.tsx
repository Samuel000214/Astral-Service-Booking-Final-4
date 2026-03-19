import { useListBookings, useUpdateBooking } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CalendarDays, MapPin, DollarSign, Briefcase, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function TechnicianJobBoard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListBookings(
    { status: "pending" },
    { query: { enabled: !!user } }
  );
  const updateBooking = useUpdateBooking();

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const availableJobs = (data?.bookings || []).filter(
    (b) => !b.technicianId
  );

  const handleAcceptJob = async (bookingId: string) => {
    try {
      await updateBooking.mutateAsync({
        id: bookingId,
        data: {
          status: "assigned",
          technicianId: user?.id ? parseInt(user.id) : undefined,
        },
      });
      toast({
        title: "Job Accepted",
        description: "The job has been assigned to you.",
      });
      refetch();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to accept job. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Job Board</h1>
          <p className="text-slate-500 font-medium">Find and accept new service requests in your area.</p>
        </div>
        <span className="bg-primary text-white px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20">
          {availableJobs.length} Jobs Available
        </span>
      </div>

      {availableJobs.length === 0 ? (
        <div className="bg-white rounded-[3rem] border border-border/40 p-20 text-center shadow-xl shadow-slate-200/40">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
             <Briefcase className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">No jobs available</h3>
          <p className="text-slate-400 font-medium mt-2">Check back later for new service requests.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {availableJobs.map((job) => (
            <div key={job.id} className="group relative bg-white rounded-[2.5rem] border border-border/40 p-8 shadow-xl shadow-slate-200/40 hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 flex flex-col overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-150" />
              
              <div className="relative flex justify-between items-start mb-6">
                <div className="flex flex-col gap-1">
                   <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">New Request</span>
                   <h3 className="font-black text-slate-900 text-xl tracking-tight leading-tight group-hover:text-primary transition-colors">{(job as any).service?.title || "Unknown Service"}</h3>
                </div>
              </div>

              <div className="relative space-y-4 mb-8 flex-grow">
                <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  {job.scheduledAt ? format(new Date(job.scheduledAt), 'MMM d, yyyy • h:mm a') : 'Unscheduled'}
                </div>
                <div className="flex items-start gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="line-clamp-2 leading-relaxed">{job.notes || "No additional notes provided by customer"}</span>
                </div>
                <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-6">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Earnings</span>
                      <span className="font-black text-2xl text-slate-900">₱{Number(job.totalAmount).toLocaleString()}</span>
                   </div>
                </div>
              </div>

              <button
                onClick={() => handleAcceptJob(job.id)}
                disabled={updateBooking.isPending}
                className="relative w-full bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] py-5 rounded-2xl hover:bg-primary transition-all duration-300 shadow-xl shadow-slate-900/10 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 group-hover:shadow-primary/20"
              >
                {updateBooking.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>Accept This Job <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
