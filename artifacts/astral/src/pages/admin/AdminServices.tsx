import { useState } from "react";
import { useListServices, useCreateService, useUpdateService, useDeleteService, useListCategories } from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, X, Image as ImageIcon, EyeOff, Eye } from "lucide-react";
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

export default function AdminServices() {
  const { data: servicesData, isLoading: servicesLoading, refetch } = useListServices();
  const { data: categoriesData, isLoading: categoriesLoading } = useListCategories();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    price: 0,
    imageUrl: "",
    icon: "",
    isActive: true,
  });

  if (servicesLoading || categoriesLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const services = servicesData?.services || [];
  const categories = categoriesData?.categories || [];

  const handleOpenModal = (service?: any) => {
    if (service) {
      setEditingService(service);
      setFormData({
        title: service.title,
        description: service.description || "",
        categoryId: service.categoryId || "",
        price: service.price,
        imageUrl: service.imageUrl || "",
        icon: service.icon || "",
        isActive: service.isActive ?? true,
      });
    } else {
      setEditingService(null);
      setFormData({
        title: "",
        description: "",
        categoryId: categories[0]?.id || "",
        price: 0,
        imageUrl: "",
        icon: "",
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingService) {
        await updateService.mutateAsync({ id: editingService.id, data: formData });
        toast({ title: "Service updated successfully" });
      } else {
        await createService.mutateAsync({ data: formData });
        toast({ title: "Service created successfully" });
      }
      setIsModalOpen(false);
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await deleteService.mutateAsync({ id });
      toast({ title: "Service deleted" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleToggleAvailability = async (service: any) => {
    setTogglingId(service.id);
    try {
      await updateService.mutateAsync({
        id: service.id,
        data: { isActive: !service.isActive },
      });
      toast({
        title: service.isActive ? "Service marked as temporarily unavailable" : "Service is now available",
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
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Manage Services</h2>
          <p className="text-muted-foreground font-medium text-sm sm:text-base">Create, edit and manage technical services offered on the platform.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="self-start sm:self-auto bg-primary text-white px-5 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {/* Mobile card list */}
      <div className="flex flex-col gap-3 md:hidden">
        {services.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
            No services yet.
          </div>
        )}
        {services.map(s => (
          <div
            key={s.id}
            className={`bg-white border rounded-3xl p-5 shadow-sm flex flex-col gap-4 transition-all ${
              !s.isActive ? "border-amber-200 bg-amber-50/30" : "border-slate-200"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                {s.imageUrl ? (
                  <img src={s.imageUrl} className="w-full h-full object-cover" alt="" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-slate-900 text-base tracking-tight">{s.title}</span>
                  {!s.isActive && (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest">Unavailable</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-0.5">{s.description || "No description"}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">{s.category}</span>
                  <span className="font-black text-primary text-sm">₱{s.price?.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2">
                {togglingId === s.id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : (
                  <Toggle
                    checked={s.isActive ?? true}
                    onChange={() => handleToggleAvailability(s)}
                  />
                )}
                <span className="text-xs font-bold text-slate-500">
                  {s.isActive ? "Available" : "Temporarily Off"}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenModal(s)}
                  className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all rounded-xl"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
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
                <th className="px-8 py-5">Service Details</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5">Price</th>
                <th className="px-8 py-5">Availability</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {services.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                    No services found.
                  </td>
                </tr>
              )}
              {services.map(s => (
                <tr key={s.id} className={`hover:bg-slate-50/50 transition-colors group ${!s.isActive ? "bg-amber-50/20" : ""}`}>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                        {s.imageUrl ? (
                          <img src={s.imageUrl} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-slate-300" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 text-base tracking-tight">{s.title}</span>
                          {!s.isActive && (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-[9px] font-black uppercase tracking-widest">Unavailable</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 font-medium line-clamp-1 max-w-[250px]">{s.description || "No description"}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      {s.category}
                    </span>
                  </td>
                  <td className="px-8 py-5 font-black text-primary text-base">₱{s.price?.toLocaleString()}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      {togglingId === s.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                        <Toggle
                          checked={s.isActive ?? true}
                          onChange={() => handleToggleAvailability(s)}
                        />
                      )}
                      <span className={`text-xs font-bold ${s.isActive ? "text-green-600" : "text-amber-600"}`}>
                        {s.isActive ? "Available" : "Temp. Off"}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(s)}
                        className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all rounded-xl"
                        title="Edit Service"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-2.5 text-slate-400 hover:text-destructive hover:bg-destructive/5 transition-all rounded-xl"
                        title="Delete Service"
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
            {/* Modal header */}
            <div className="flex justify-between items-center p-6 sm:p-8 pb-0 shrink-0">
              <div>
                <h3 className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
                  {editingService ? "Edit Service" : "Add New Service"}
                </h3>
                <p className="text-slate-500 text-sm font-medium mt-0.5">Fill in the details for the technical service.</p>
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
              <form id="service-form" onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Service Title</label>
                  <input
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-900"
                    placeholder="e.g. Laptop Screen Repair"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Service Description</label>
                  <textarea
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-slate-600 leading-relaxed resize-none"
                    placeholder="Describe the service in detail..."
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Category</label>
                    <select
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary outline-none transition-all font-bold text-slate-900 appearance-none"
                      value={formData.categoryId}
                      onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Base Price (₱)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-black text-slate-900"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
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
                        {formData.isActive ? "Available" : "Temporarily Unavailable"}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {formData.isActive
                          ? "Customers can book this service"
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
                    label="Service Cover Image"
                    bucket="services"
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
                form="service-form"
                className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                disabled={createService.isPending || updateService.isPending}
              >
                {createService.isPending || updateService.isPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  <span>{editingService ? "Update Service" : "Create Service"}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
