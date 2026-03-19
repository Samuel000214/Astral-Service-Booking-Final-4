import { useState } from "react";
import {
  useListProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, X, Package, Eye, EyeOff } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? "bg-primary" : "bg-slate-200"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function AdminProducts() {
  const { data, isLoading, refetch } = useListProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    price: 0,
    stock: 0,
    imageUrl: "",
    type: "physical" as "physical" | "digital",
    isActive: true,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const products = data?.products || [];

  const handleOpenModal = (product?: any) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        description: product.description || "",
        category: product.category,
        price: product.price,
        stock: product.stock || 0,
        imageUrl: product.imageUrl || "",
        type: product.type || "physical",
        isActive: product.isActive ?? true,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: "",
        description: "",
        category: "",
        price: 0,
        stock: 0,
        imageUrl: "",
        type: "physical",
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({ id: editingProduct.id, data: formData });
        toast({ title: "Product updated successfully" });
      } else {
        await createProduct.mutateAsync({ data: formData });
        toast({ title: "Product created successfully" });
      }
      setIsModalOpen(false);
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteProduct.mutateAsync({ id });
      toast({ title: "Product deleted" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error deleting product", variant: "destructive" });
    }
  };

  const handleToggleAvailability = async (product: any) => {
    setTogglingId(product.id);
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        data: { isActive: !product.isActive },
      });
      toast({
        title: product.isActive ? "Product marked as temporarily unavailable" : "Product is now available in shop",
      });
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="animate-in fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Manage Products</h2>
          <p className="text-muted-foreground font-medium text-sm sm:text-base">Manage your hardware and software inventory.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="self-start sm:self-auto bg-primary text-white px-5 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Mobile card list */}
      <div className="flex flex-col gap-3 md:hidden">
        {products.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
            No products yet.
          </div>
        )}
        {products.map(p => (
          <div
            key={p.id}
            className={`bg-white border rounded-3xl p-5 shadow-sm flex flex-col gap-4 transition-all ${
              !p.isActive ? "border-amber-200 bg-amber-50/30" : "border-slate-200"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-slate-900 text-base tracking-tight">{p.title}</span>
                  {!p.isActive && (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest">Unavailable</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-0.5">{p.description || "No description"}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">{p.category}</span>
                  <span className="font-black text-primary text-sm">₱{p.price.toLocaleString()}</span>
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                    (p.stock ?? 0) > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {(p.stock ?? 0) > 0 ? `${p.stock} in stock` : "Sold out"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2">
                {togglingId === p.id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : (
                  <Toggle
                    checked={p.isActive ?? true}
                    onChange={() => handleToggleAvailability(p)}
                  />
                )}
                <span className="text-xs font-bold text-slate-500">
                  {p.isActive ? "In Shop" : "Temporarily Off"}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenModal(p)}
                  className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all rounded-xl"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-2.5 text-slate-400 hover:text-destructive hover:bg-destructive/5 transition-all rounded-xl"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="uppercase tracking-widest text-[10px] font-black text-slate-400 bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5">Product Details</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5">Price</th>
                <th className="px-8 py-5">Inventory</th>
                <th className="px-8 py-5">Availability</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    No products found.
                  </td>
                </tr>
              )}
              {products.map(p => (
                <tr key={p.id} className={`hover:bg-slate-50/50 transition-colors group ${!p.isActive ? "bg-amber-50/20" : ""}`}>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-6 h-6 text-slate-300" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 text-base tracking-tight">{p.title}</span>
                          {!p.isActive && (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest">Unavailable</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 font-medium line-clamp-1 max-w-[200px]">{p.description}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-8 py-5 font-black text-primary text-base">₱{p.price.toLocaleString()}</td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-bold text-slate-700">{p.stock || 0} in stock</span>
                      <span className={`w-fit px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                        (p.stock ?? 0) > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {(p.stock ?? 0) > 0 ? "Available" : "Sold Out"}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      {togglingId === p.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                        <Toggle
                          checked={p.isActive ?? true}
                          onChange={() => handleToggleAvailability(p)}
                        />
                      )}
                      <span className={`text-xs font-bold ${p.isActive ? "text-green-600" : "text-amber-600"}`}>
                        {p.isActive ? "In Shop" : "Temp. Off"}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(p)}
                        className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all rounded-xl"
                        title="Edit Product"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2.5 text-slate-400 hover:text-destructive hover:bg-destructive/5 transition-all rounded-xl"
                        title="Delete Product"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={e => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="bg-white w-full sm:max-w-xl sm:rounded-[2.5rem] rounded-t-[2rem] shadow-2xl animate-in slide-in-from-bottom sm:zoom-in duration-300 flex flex-col max-h-[95dvh]">
            {/* Header */}
            <div className="flex justify-between items-center p-6 sm:p-8 pb-0 shrink-0">
              <div>
                <h3 className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>
                <p className="text-slate-500 text-sm font-medium mt-0.5">Define your product specifications and inventory.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0 ml-4"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 sm:px-8 py-6">
              <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Product Title</label>
                  <input
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-900"
                    placeholder="e.g. Mechanical Gaming Keyboard"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Description</label>
                  <textarea
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-slate-600 leading-relaxed resize-none"
                    placeholder="Describe the product features and specs..."
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Category</label>
                    <input
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-900"
                      placeholder="e.g. Hardware"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Type</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary outline-none transition-all font-bold text-slate-900 appearance-none"
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                    >
                      <option value="physical">Physical Product</option>
                      <option value="digital">Digital Product</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Price (₱)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-black text-slate-900"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Stock Quantity</label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-black text-slate-900"
                      value={formData.stock}
                      onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                    />
                  </div>
                </div>

                {/* Availability toggle */}
                <div className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${
                  !formData.isActive ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-200"
                }`}>
                  <div className="flex items-center gap-3">
                    {formData.isActive ? (
                      <Eye className="w-5 h-5 text-green-500" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-amber-500" />
                    )}
                    <div>
                      <p className="text-sm font-black text-slate-800">
                        {formData.isActive ? "Visible in Shop" : "Temporarily Unavailable"}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {formData.isActive
                          ? "Customers can browse and purchase this product"
                          : "Hidden from customers until re-enabled"}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={formData.isActive}
                    onChange={v => setFormData({ ...formData, isActive: v })}
                  />
                </div>

                <div>
                  <ImageUpload
                    label="Product Image"
                    bucket="products"
                    value={formData.imageUrl}
                    onChange={url => setFormData({ ...formData, imageUrl: url })}
                    className="mt-2"
                  />
                </div>
              </form>
            </div>

            {/* Footer actions */}
            <div className="px-6 sm:px-8 py-5 border-t border-slate-100 flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3.5 border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="product-form"
                className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                disabled={createProduct.isPending || updateProduct.isPending}
              >
                {createProduct.isPending || updateProduct.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  <span>{editingProduct ? "Update Product" : "Create Product"}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
