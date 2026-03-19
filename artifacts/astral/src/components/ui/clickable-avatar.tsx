import { useState, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser } from "@/lib/api-hooks";
import { getToken } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Camera } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

async function uploadAvatar(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const token = getToken();
  const res = await fetch("/api/uploads", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Upload failed");
  }
  const data = await res.json();
  return data.url;
}

export function ClickableAvatar({ className = "w-10 h-10 rounded-xl" }: { className?: string }) {
  const { user, checkSession } = useAuth();
  const { toast } = useToast();
  const updateUser = useUpdateUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      toast({ title: "Error", description: "Invalid file type. Please use JPG, PNG, WEBP, or GIF.", variant: "destructive" });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Error", description: "File is too large. Max 2MB allowed.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    try {
      const avatarUrl = await uploadAvatar(file);
      await updateUser.mutateAsync({ id: user.id, data: { avatarUrl } });
      await checkSession();
      toast({ title: "Success", description: "Profile picture updated." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "An error occurred.", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`relative group shrink-0 overflow-hidden cursor-pointer shadow-lg shadow-primary/5 border-2 border-white ring-1 ring-slate-100 bg-slate-50 flex items-center justify-center transition-all duration-300 ${className}`}
      onClick={() => !isUploading && fileInputRef.current?.click()}
    >
      <AnimatePresence mode="wait">
        {isUploading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10"
          >
            <Loader2 className="w-1/2 h-1/2 animate-spin text-primary" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-0.5">
          <span className="text-[0.65em] font-black text-slate-900 leading-none">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px] flex items-center justify-center">
        <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md border border-white/30 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          <Camera className="w-3.5 h-3.5 text-white" />
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
      />
    </motion.div>
  );
}
