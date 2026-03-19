import { useListBookings, useListOrders } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { CalendarDays, ShoppingBag, ArrowRight, Loader2, Clock, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function CustomerOverview() {
  const { user } = useAuth();
  
  const { data: bookingsData, isLoading: bookingsLoading } = useListBookings(
    { customerId: user?.id },
    { query: { enabled: !!user } }
  );
  
  const { data: ordersData, isLoading: ordersLoading } = useListOrders(
    { customerId: user?.id },
    { query: { enabled: !!user } }
  );

  if (bookingsLoading || ordersLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const recentBookings = bookingsData?.bookings.slice(0, 3) || [];
  const recentOrders = ordersData?.orders.slice(0, 3) || [];
  
  const activeBookingsCount = bookingsData?.bookings.filter(b => b.status === 'pending' || b.status === 'assigned' || b.status === 'in_progress').length || 0;
  const pendingOrdersCount = ordersData?.orders.filter(o => o.status === 'pending' || o.status === 'processing').length || 0;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
      {/* Welcome Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back, {user?.name.split(' ')[0]}!</h2>
        <p className="text-slate-500 font-medium">Here's what's happening with your technical services today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="group relative bg-white rounded-[2rem] p-8 border border-border/40 shadow-xl shadow-slate-200/40 hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-150" />
          <div className="relative flex items-center gap-5 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200">
              <CalendarDays className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Bookings</p>
              <h3 className="text-4xl font-black text-slate-900 tracking-tight">{activeBookingsCount}</h3>
            </div>
          </div>
          <Link href="/dashboard/customer/new-booking" className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-primary transition-colors group-hover:shadow-lg group-hover:shadow-primary/20">
            Book New Service <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="group relative bg-white rounded-[2rem] p-8 border border-border/40 shadow-xl shadow-slate-200/40 hover:shadow-orange-500/10 transition-all duration-500 hover:-translate-y-1 overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16 transition-transform duration-500 group-hover:scale-150" />
          <div className="relative flex items-center gap-5 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-200">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Pending Orders</p>
              <h3 className="text-4xl font-black text-slate-900 tracking-tight">{pendingOrdersCount}</h3>
            </div>
          </div>
          <Link href="/dashboard/customer/marketplace" className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-orange-500 transition-colors group-hover:shadow-lg group-hover:shadow-orange-500/20">
            Shop Market <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <div className="bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
          <div className="p-8 border-b border-border/40 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-3">
               <div className="w-2 h-8 bg-primary rounded-full" />
               <h3 className="font-black text-xl tracking-tight text-slate-900 uppercase">Recent Bookings</h3>
            </div>
            <Link href="/dashboard/customer/bookings" className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors">View All</Link>
          </div>
          <div className="divide-y divide-border/40">
            {recentBookings.length === 0 ? (
              <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">No bookings found.</div>
            ) : (
              recentBookings.map(booking => (
                <div key={booking.id} className="p-8 hover:bg-slate-50/80 transition-all duration-300 flex justify-between items-center group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors
                      ${booking.status === 'completed' ? 'bg-green-50 text-green-500 group-hover:bg-green-500 group-hover:text-white' : 
                        booking.status === 'cancelled' ? 'bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white' : 
                        'bg-blue-50 text-blue-500 group-hover:bg-blue-500 group-hover:text-white'}
                    `}>
                      <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-lg tracking-tight leading-none mb-2">{booking.title}</h4>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        {booking.scheduledAt ? format(new Date(booking.scheduledAt), 'MMM d, yyyy') : 'Unscheduled'}
                      </div>
                    </div>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm
                    ${booking.status === 'completed' ? 'bg-green-100 text-green-700 border border-green-200' : 
                      booking.status === 'cancelled' ? 'bg-red-100 text-red-700 border border-red-200' : 
                      'bg-blue-100 text-blue-700 border border-blue-200'}
                  `}>
                    {booking.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
          <div className="p-8 border-b border-border/40 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-3">
               <div className="w-2 h-8 bg-orange-500 rounded-full" />
               <h3 className="font-black text-xl tracking-tight text-slate-900 uppercase">Recent Orders</h3>
            </div>
            <Link href="/dashboard/customer/orders" className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-orange-500 transition-colors">View All</Link>
          </div>
          <div className="divide-y divide-border/40">
            {recentOrders.length === 0 ? (
              <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">No orders found.</div>
            ) : (
              recentOrders.map(order => (
                <div key={order.id} className="p-8 hover:bg-slate-50/80 transition-all duration-300 flex justify-between items-center group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-colors">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-lg tracking-tight leading-none mb-2">#{order.id.toString().padStart(6, '0')}</h4>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <span className="text-slate-900">₱{order.totalAmount}</span>
                        <span className="opacity-50">•</span>
                        <span>{order.items?.length || 0} items</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm inline-block mb-2
                      ${order.status === 'delivered' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-orange-100 text-orange-700 border border-orange-200'}
                    `}>
                      {order.status}
                    </span>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{format(new Date(order.createdAt), 'MMM d, yyyy')}</p>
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
