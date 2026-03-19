import { useState } from "react";
import { useListOrders, useUpdateOrder } from "@/lib/api-hooks";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, ShoppingBag, Eye, X, Calendar, Package, ArrowRight, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { GCashPaymentModal } from "@/components/ui/GCashPaymentModal";
import { useToast } from "@/hooks/use-toast";

export default function CustomerOrders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [payingOrder, setPayingOrder] = useState<any>(null);

  const { data, isLoading, refetch } = useListOrders({
    customerId: user?.id,
  }, {
    query: {
      queryKey: ["orders", user?.id],
      enabled: !!user,
    },
  });

  const updateOrder = useUpdateOrder();

  const handlePaymentSuccess = async (paymentData: any) => {
    if (!payingOrder) return;
    
    try {
      await updateOrder.mutateAsync({
        id: payingOrder.id,
        data: {
          paymentStatus: "pending_verification",
          paymentProofUrl: paymentData.proofUrl,
          // We can't store OCR result in the mapped Order type yet, but we'll update the status
        }
      });
      
      toast({
        title: "Payment Submitted",
        description: "Your payment proof has been uploaded and is pending verification.",
      });
      setPayingOrder(null);
      refetch();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update payment status.",
        variant: "destructive"
      });
    }
  };

  const orders = data?.orders || [];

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
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">My Orders</h1>
          <p className="text-slate-500 font-medium">Track your premium product purchases.</p>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50/50 border-b border-border/40">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Order ID</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Total</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Payment</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Date</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
                         <ShoppingBag className="w-8 h-8" />
                      </div>
                      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No orders found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr 
                    key={order.id} 
                    className="group hover:bg-slate-50/80 transition-all duration-300 cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <td className="px-8 py-6 font-black text-slate-900 text-base tracking-tighter">
                      #{order.id.toString().padStart(6, '0')}
                    </td>
                    <td className="px-8 py-6 font-black text-slate-900 text-lg">₱{order.totalAmount}</td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                        order.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                        order.status === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        order.status === 'delivered' ? 'bg-green-50 text-green-600 border-green-100' :
                        'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                        order.paymentStatus === 'paid' ? 'bg-green-50 text-green-600 border-green-100' :
                        order.paymentStatus === 'unpaid' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                        'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {format(new Date(order.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-primary transition-all duration-300 shadow-lg shadow-slate-200 group-hover:shadow-primary/20">
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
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
        {orders.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40">
             <ShoppingBag className="w-12 h-12 text-slate-100 mx-auto mb-4" />
             <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No orders found.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div 
              key={order.id} 
              className="bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40 p-6 flex flex-col gap-6 group active:scale-[0.98] transition-all duration-300"
              onClick={() => setSelectedOrder(order)}
            >
              <div className="flex justify-between items-center">
                <span className="font-black text-slate-900 text-lg tracking-tighter">#{order.id.toString().padStart(6, '0')}</span>
                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm border ${
                  order.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                  order.status === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                  order.status === 'delivered' ? 'bg-green-50 text-green-600 border-green-100' :
                  'bg-red-50 text-red-600 border-red-100'
                }`}>
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-50">
                 <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ordered On</span>
                    <span className="font-black text-slate-900 text-xs uppercase tracking-tighter">{format(new Date(order.createdAt), "MMM d, yyyy")}</span>
                 </div>
                 <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Price</span>
                    <span className="font-black text-slate-900 text-xl tracking-tighter">₱{order.totalAmount}</span>
                 </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm border ${
                  order.paymentStatus === 'paid' ? 'bg-green-50 text-green-600 border-green-100' :
                  'bg-yellow-50 text-yellow-600 border-yellow-100'
                }`}>
                  {order.paymentStatus}
                </span>
                <button className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                  View Full Details <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ease-out border border-white/20">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Order Details</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Order ID: #{selectedOrder.id.toString().padStart(6, '0')}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-2xl transition-all shadow-sm active:scale-90"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Delivery Status</p>
                  <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{selectedOrder.status}</p>
                </div>
                <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Order Date</p>
                  <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{format(new Date(selectedOrder.createdAt), "MMM d, yyyy")}</p>
                </div>
              </div>

              <div>
                <h4 className="font-black text-slate-900 text-base uppercase tracking-widest mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Package className="w-4 h-4 text-primary" />
                  </div>
                  Order Items
                </h4>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2 no-scrollbar">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-5 border border-slate-50 rounded-3xl bg-white hover:border-primary/20 transition-colors group">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                            <Package className="w-6 h-6" />
                         </div>
                         <div>
                           <p className="font-black text-slate-900 text-sm tracking-tight">{item.name}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Qty: {item.quantity} × ₱{item.price}</p>
                         </div>
                      </div>
                      <p className="font-black text-slate-900 text-base">₱{item.quantity * item.price}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
                <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Total Amount</p>
                <p className="text-4xl font-black text-slate-900 tracking-tighter">₱{selectedOrder.totalAmount}</p>
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex gap-4">
              {selectedOrder.paymentStatus === 'unpaid' && (
                <button 
                  onClick={() => {
                    setPayingOrder(selectedOrder);
                    setSelectedOrder(null);
                  }}
                  className="flex-1 px-10 py-4 bg-primary text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-900 transition-all duration-300 shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" /> Pay with GCash
                </button>
              )}
              <button 
                onClick={() => setSelectedOrder(null)}
                className="flex-1 px-10 py-4 bg-slate-900 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] hover:bg-primary transition-all duration-300 shadow-xl shadow-slate-900/10 active:scale-95"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {payingOrder && (
        <GCashPaymentModal 
          orderId={payingOrder.id}
          expectedAmount={payingOrder.totalAmount}
          onClose={() => setPayingOrder(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
