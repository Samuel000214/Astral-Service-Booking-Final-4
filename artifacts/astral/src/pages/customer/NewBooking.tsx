import { useState } from "react";
import { useLocation } from "wouter";
import { useListServices, useCreateBooking } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar as CalendarIcon, MapPin, AlignLeft } from "lucide-react";

export default function NewBooking() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const searchParams = new URLSearchParams(window.location.search);
  const initialServiceId = searchParams.get('service') || '';

  const { data: servicesData, isLoading: servicesLoading } = useListServices();
  const createBooking = useCreateBooking();
  const { toast } = useToast();

  const [serviceId, setServiceId] = useState<string>(initialServiceId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceId) return;

    try {
      await createBooking.mutateAsync({
        data: {
          customerId: user?.id,
          serviceId: serviceId,
          title: title || (servicesData?.services.find(s => s.id === serviceId)?.title || "Service Booking"),
          description,
          address,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        }
      });
      
      toast({ title: "Booking created!", description: "We will assign a technician shortly." });
      setLocation("/dashboard/customer/bookings");
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to create booking", variant: "destructive" });
    }
  };

  if (servicesLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const services = servicesData?.services || [];

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-3xl shadow-sm border border-border p-6 sm:p-10">
        <h2 className="text-2xl font-black mb-2">Book a Service</h2>
        <p className="text-muted-foreground mb-8">Fast, reliable, and transparent tech support.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-foreground">Select Service</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map(s => (
                <div 
                  key={s.id}
                  onClick={() => setServiceId(s.id)}
                  className={`
                    p-4 rounded-xl cursor-pointer border-2 transition-all
                    ${serviceId === s.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}
                  `}
                >
                  <div className="font-bold text-sm mb-1">{s.title}</div>
                  <div className="text-xs text-muted-foreground font-mono font-medium text-primary">₱{s.price}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Brief Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              placeholder="e.g. Laptop screen cracked"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground"/> Address</label>
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary transition-all outline-none"
                placeholder="Full service address"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-foreground flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-muted-foreground"/> Preferred Date/Time</label>
              <input 
                type="datetime-local" 
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground flex items-center gap-2"><AlignLeft className="w-4 h-4 text-muted-foreground"/> Details (Optional)</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none min-h-[100px] resize-y"
              placeholder="Provide any additional details..."
            />
          </div>

          <button 
            type="submit" 
            disabled={createBooking.isPending || !serviceId}
            className="w-full py-4 mt-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createBooking.isPending ? "Submitting..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}
