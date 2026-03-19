import { useState } from "react";
import { useListOrders } from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Eye, X } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const PAYMENT_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

export default function AdminOrders() {
  const { data, isLoading } = useListOrders();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const orders: any[] = (data as any)?.orders || [];

  return (
    <div className="animate-in fade-in space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black">Orders</h2>
        <span className="text-sm text-muted-foreground">{orders.length} total orders</span>
      </div>

      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="uppercase tracking-wider text-xs font-bold text-muted-foreground bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">#{order.id}</td>
                    <td className="px-6 py-4 font-medium text-foreground">{order.customer?.name || `Customer #${order.customerId}`}</td>
                    <td className="px-6 py-4 font-mono font-bold text-primary">
                      ₱{Number(order.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-700"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${PAYMENT_COLORS[order.paymentStatus] || "bg-gray-100 text-gray-700"}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-6 py-4 flex justify-end">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-muted-foreground hover:text-primary transition-colors bg-white border border-border rounded-lg shadow-sm"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-xl">Order #{selectedOrder.id}</h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Customer</p>
                  <p className="font-medium">{selectedOrder.customer?.name || `Customer #${selectedOrder.customerId}`}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Date</p>
                  <p className="font-medium">{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleDateString() : "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[selectedOrder.status] || "bg-gray-100 text-gray-700"}`}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Payment</p>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${PAYMENT_COLORS[selectedOrder.paymentStatus] || "bg-gray-100 text-gray-700"}`}>
                    {selectedOrder.paymentStatus}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Items</p>
                <div className="border border-border rounded-xl overflow-hidden">
                  {(selectedOrder.items || []).length === 0 ? (
                    <p className="px-4 py-3 text-sm text-muted-foreground">No item details available.</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 border-b border-border">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-bold text-muted-foreground uppercase">Item</th>
                          <th className="px-4 py-2 text-center text-xs font-bold text-muted-foreground uppercase">Qty</th>
                          <th className="px-4 py-2 text-right text-xs font-bold text-muted-foreground uppercase">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {(selectedOrder.items || []).map((item: any, i: number) => (
                          <tr key={i}>
                            <td className="px-4 py-2">{item.name || item.productName}</td>
                            <td className="px-4 py-2 text-center">{item.quantity}</td>
                            <td className="px-4 py-2 text-right font-mono font-bold">₱{Number(item.price || item.unitPrice || 0).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="font-bold text-foreground">Total</span>
                <span className="font-mono font-black text-primary text-lg">₱{Number(selectedOrder.totalAmount || 0).toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full py-3 rounded-xl border border-border font-bold hover:bg-muted transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
