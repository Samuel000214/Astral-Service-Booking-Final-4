import { useState } from "react";
import { useListUsers, useUpdateUser } from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api-client";
import { Loader2, Search, Plus, Users, UserX, UserCheck, X, Trash2 } from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  customer: "bg-blue-50 text-blue-600 border-blue-100",
  technician: "bg-orange-50 text-orange-600 border-orange-100",
  admin: "bg-purple-50 text-purple-600 border-purple-100",
};

export default function AdminUsers() {
  const { data, isLoading, refetch } = useListUsers();
  const updateUser = useUpdateUser();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const allUsers: any[] = (data as any)?.users || [];
  const filtered = allUsers.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleToggleActive = async (user: any) => {
    try {
      await updateUser.mutateAsync({ id: user.id, data: { isActive: !user.isActive } });
      toast({ title: user.isActive ? "User deactivated" : "User activated" });
      refetch();
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleDeleteUser = async (user: any) => {
    if (!confirm(`Delete user "${user.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${user.id}`);
      toast({ title: "User deleted" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleCreateTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.post("/users/technician", {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
      });

      toast({ title: "Technician account created", description: `${form.name} can now log in.` });
      setIsModalOpen(false);
      setForm({ name: "", email: "", password: "", phone: "" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Manage Users</h1>
          <p className="text-slate-500 font-medium">Control platform access and roles.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 text-white rounded-[1.25rem] font-black text-xs uppercase tracking-widest hover:bg-primary shadow-xl shadow-slate-900/10 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" /> Add Technician
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-6">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="w-full bg-white border border-border/40 rounded-[1.5rem] pl-14 pr-6 py-4 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-8 focus:ring-primary/5 outline-none transition-all shadow-xl shadow-slate-200/40"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl border border-border/40 shadow-sm overflow-x-auto no-scrollbar self-start">
          {["all", "customer", "technician", "admin"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all duration-300 shrink-0 ${
                roleFilter === r 
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-[2.5rem] border border-border/40 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
            <thead className="bg-slate-50/50 border-b border-border/40">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Profile</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Role & Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Joined</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
                         <Users className="w-8 h-8" />
                      </div>
                      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No users found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((user: any) => (
                  <tr key={user.id} className="group hover:bg-slate-50/80 transition-all duration-300">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-sm font-black group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-slate-200">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-black text-slate-900 text-base tracking-tight">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 text-xs">{user.email}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{user.phone || "No phone"}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${ROLE_COLORS[user.role] || "bg-gray-50 text-gray-600 border-gray-100"}`}>
                          {user.role}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${user.isActive ? "bg-green-50 text-green-600 border-green-100" : "bg-red-50 text-red-600 border-red-100"}`}>
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleToggleActive(user)}
                          title={user.isActive ? "Deactivate" : "Activate"}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 active:scale-90 ${
                            user.isActive
                              ? "text-orange-500 border-orange-100 bg-orange-50 hover:bg-orange-500 hover:text-white"
                              : "text-green-600 border-green-100 bg-green-50 hover:bg-green-600 hover:text-white"
                          }`}
                        >
                          {user.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        {user.role !== "admin" && (
                          <button
                            onClick={() => handleDeleteUser(user)}
                            title="Delete user"
                            className="w-10 h-10 rounded-xl border border-red-100 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white transition-all duration-300 active:scale-90"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-8 py-4 border-t border-border/40 bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {filtered.length} of {allUsers.length} total users registered
        </div>
      </div>

      {/* Mobile User Cards */}
      <div className="md:hidden space-y-4">
        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40">
             <Users className="w-12 h-12 text-slate-100 mx-auto mb-4" />
             <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No users found.</p>
          </div>
        ) : (
          filtered.map((user: any) => (
            <div key={user.id} className="bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40 p-6 flex flex-col gap-6 group active:scale-[0.98] transition-all duration-300">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-sm font-black shadow-lg shadow-slate-200">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <h3 className="font-black text-slate-900 text-lg tracking-tight leading-tight">{user.name}</h3>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 truncate max-w-[150px]">{user.email}</span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${ROLE_COLORS[user.role] || "bg-gray-50 text-gray-600 border-gray-100"}`}>
                  {user.role}
                </span>
              </div>

              <div className="flex items-center justify-between py-5 border-y border-slate-50">
                 <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</span>
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border self-start ${user.isActive ? "bg-green-50 text-green-600 border-green-100" : "bg-red-50 text-red-600 border-red-100"}`}>
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                 </div>
                 <div className="flex flex-col gap-1 text-right">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Joined</span>
                    <span className="font-black text-slate-900 text-[10px] uppercase tracking-tighter">{new Date(user.createdAt).toLocaleDateString()}</span>
                 </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleToggleActive(user)}
                  className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 active:scale-95 shadow-lg ${
                    user.isActive
                      ? "bg-orange-50 text-orange-500 border border-orange-100 shadow-orange-100/20"
                      : "bg-green-50 text-green-600 border border-green-100 shadow-green-100/20"
                  }`}
                >
                  {user.isActive ? "Deactivate" : "Activate"}
                </button>
                {user.role !== "admin" && (
                  <button
                    onClick={() => handleDeleteUser(user)}
                    className="flex-1 py-3.5 rounded-2xl bg-red-50 text-red-500 border border-red-100 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-100/20 active:scale-95"
                  >
                    Delete User
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Technician Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-300 ease-out border border-white/20">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-black text-2xl text-slate-900 tracking-tight uppercase">New Technician</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Create expert profile</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center hover:bg-slate-50 rounded-2xl transition-all shadow-sm active:scale-90">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTechnician} className="space-y-6">
              {[
                { label: "Full Name", key: "name", type: "text", placeholder: "e.g. Juan Dela Cruz" },
                { label: "Email Address", key: "email", type: "email", placeholder: "tech@example.com" },
                { label: "Initial Password", key: "password", type: "password", placeholder: "Min. 8 characters" },
                { label: "Phone (optional)", key: "phone", type: "tel", placeholder: "+63 9XX XXX XXXX" },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key} className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{label}</label>
                  <input
                    type={type}
                    required={key !== "phone"}
                    minLength={key === "password" ? 8 : undefined}
                    placeholder={placeholder}
                    value={(form as any)[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all outline-none text-sm font-bold text-slate-900 placeholder:text-slate-300"
                  />
                </div>
              ))}
              
              <div className="flex flex-col gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-primary transition-all duration-300 shadow-xl shadow-slate-900/10 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors"
                >
                  Cancel & Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
   );
}
