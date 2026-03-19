import { useState } from "react";
import { 
  useListTestimonials, 
  useCreateTestimonial, 
  useUpdateTestimonial, 
  useDeleteTestimonial 
} from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Star, X, Edit2, Trash2, Quote } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

export default function AdminTestimonials() {
  const { data, isLoading, refetch } = useListTestimonials();
  const createTestimonial = useCreateTestimonial();
  const updateTestimonial = useUpdateTestimonial();
  const deleteTestimonial = useDeleteTestimonial();
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    rating: 5,
    content: "",
    avatarUrl: "",
    isActive: true
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const testimonials = data?.testimonials || [];

  const handleOpenModal = (t?: any) => {
    if (t) {
      setEditingTestimonial(t);
      setFormData({
        name: t.name,
        role: t.role,
        rating: t.rating,
        content: t.content,
        avatarUrl: t.avatarUrl || "",
        isActive: t.isActive
      });
    } else {
      setEditingTestimonial(null);
      setFormData({
        name: "",
        role: "",
        rating: 5,
        content: "",
        avatarUrl: "",
        isActive: true
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTestimonial) {
        await updateTestimonial.mutateAsync({
          id: editingTestimonial.id,
          data: formData
        });
        toast({ title: "Testimonial updated" });
      } else {
        await createTestimonial.mutateAsync({ data: formData });
        toast({ title: "Testimonial added" });
      }
      setIsModalOpen(false);
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return;
    try {
      await deleteTestimonial.mutateAsync({ id });
      toast({ title: "Testimonial deleted" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-3.5 h-3.5 ${
              s <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200 fill-slate-200"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="animate-in fade-in space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Testimonials</h2>
          <p className="text-muted-foreground font-medium">Manage customer feedback and success stories.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25"
        >
          <Plus className="w-5 h-5" /> Add Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div key={t.id} className="group relative bg-white border border-slate-200 rounded-[2rem] p-8 shadow-xl shadow-slate-200/40 hover:shadow-primary/5 transition-all duration-300 flex flex-col h-full overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button onClick={() => handleOpenModal(t)} className="p-2 bg-white border border-slate-100 rounded-xl shadow-sm text-slate-400 hover:text-primary transition-colors">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(t.id)} className="p-2 bg-white border border-slate-100 rounded-xl shadow-sm text-slate-400 hover:text-destructive transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden border-2 border-white shadow-sm shrink-0 flex items-center justify-center">
                {t.avatarUrl ? (
                  <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-black text-lg">
                    {t.name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-base tracking-tight leading-none mb-1">{t.name}</h4>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.role}</p>
              </div>
            </div>

            <div className="flex justify-between items-start mb-4">
              {renderStars(t.rating)}
              {!t.isActive && (
                <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded text-[9px] font-black uppercase tracking-wider">Hidden</span>
              )}
            </div>

            <div className="relative">
              <Quote className="absolute -top-2 -left-2 w-8 h-8 text-primary/5 -z-0" />
              <p className="text-sm text-slate-600 font-medium leading-relaxed italic relative z-10 line-clamp-4">"{t.content}"</p>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-50 flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                {new Date(t.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        ))}
        {testimonials.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400 bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem]">
            <Quote className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <h3 className="font-black text-lg text-slate-900 mb-1">No testimonials yet</h3>
            <p className="text-sm font-medium">Be the first to add a customer success story!</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-lg shadow-2xl animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="font-black text-2xl text-slate-900 tracking-tight">{editingTestimonial ? "Edit Testimonial" : "Add Testimonial"}</h3>
                <p className="text-slate-500 text-sm font-medium">Update the customer quote and profile.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Customer Name</label>
                  <input
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-900"
                    placeholder="e.g. Maria Santos"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Role / Location</label>
                  <input
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-900"
                    placeholder="e.g. CEO | Gingoog City"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Rating</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary outline-none transition-all font-bold text-slate-900 appearance-none"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="isActive"
                    className="w-5 h-5 rounded-lg border-slate-200 text-primary focus:ring-primary/20"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <label htmlFor="isActive" className="text-xs font-black uppercase tracking-widest text-slate-600 cursor-pointer">Visible on Website</label>
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 px-1">Testimonial Content</label>
                  <textarea
                    required
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-slate-600 leading-relaxed"
                    placeholder="Enter the customer's feedback..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <ImageUpload
                    label="Customer Avatar"
                    bucket="avatars"
                    value={formData.avatarUrl}
                    onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
                    maxSizeMB={2}
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={createTestimonial.isPending || updateTestimonial.isPending}
                >
                  {createTestimonial.isPending || updateTestimonial.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    <span>{editingTestimonial ? "Update" : "Add Testimonial"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
