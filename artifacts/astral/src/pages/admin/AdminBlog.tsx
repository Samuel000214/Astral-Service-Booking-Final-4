import { useState } from "react";
import { 
  useListBlogPosts, 
  useCreateBlogPost, 
  useUpdateBlogPost, 
  useDeleteBlogPost 
} from "@/lib/api-hooks";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Edit2, Trash2, X } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

export default function AdminBlog() {
  const { data, isLoading, refetch } = useListBlogPosts();
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const deletePost = useDeleteBlogPost();
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "",
    status: "draft" as string,
    excerpt: "",
    imageUrl: ""
  });

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const posts = data?.posts || [];

  const handleOpenModal = (post?: any) => {
    if (post) {
      setEditingPost(post);
      setFormData({
        title: post.title,
        content: post.content,
        category: post.category || "",
        status: post.isPublished ? "published" : "draft",
        excerpt: post.excerpt || "",
        imageUrl: post.imageUrl || ""
      });
    } else {
      setEditingPost(null);
      setFormData({
        title: "",
        content: "",
        category: "",
        status: "draft",
        excerpt: "",
        imageUrl: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        isPublished: formData.status === 'published'
      };
      // status is not in Create/Update request according to schema, it uses isPublished
      const { status, ...rest } = payload;
      
      if (editingPost) {
        await updatePost.mutateAsync({ 
          id: editingPost.id, 
          data: rest 
        });
        toast({ title: "Post updated successfully" });
      } else {
        await createPost.mutateAsync({ data: rest });
        toast({ title: "Post created successfully" });
      }
      setIsModalOpen(false);
      refetch();
    } catch (err: any) {
      toast({ 
        title: "Error", 
        description: err.message, 
        variant: "destructive" 
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await deletePost.mutateAsync({ id });
      toast({ title: "Post deleted" });
      refetch();
    } catch (err: any) {
      toast({ title: "Error deleting post", variant: "destructive" });
    }
  };

  return (
    <div className="animate-in fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black">Manage Blog</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="uppercase tracking-wider text-xs font-bold text-muted-foreground bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground truncate max-w-xs">{post.title}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${post.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {post.isPublished ? 'published' : 'draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{post.category}</td>
                  <td className="px-6 py-4 text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(post)}
                        className="p-2 text-muted-foreground hover:text-primary transition-colors bg-white border border-border rounded-lg shadow-sm"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors bg-white border border-border rounded-lg shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    No blog posts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl animate-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">{editingPost ? "Edit Post" : "Create New Post"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-bold block mb-1">Title</label>
                  <input
                    required
                    className="w-full border border-border rounded-xl px-4 py-2 bg-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-bold block mb-1">Excerpt</label>
                  <input
                    className="w-full border border-border rounded-xl px-4 py-2 bg-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none"
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-bold block mb-1">Content</label>
                  <textarea
                    required
                    className="w-full border border-border rounded-xl px-4 py-2 bg-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none min-h-[200px]"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-bold block mb-1">Category</label>
                  <input
                    required
                    className="w-full border border-border rounded-xl px-4 py-2 bg-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-bold block mb-1">Status</label>
                  <select
                    className="w-full border border-border rounded-xl px-4 py-2 bg-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <ImageUpload
                    label="Cover Image"
                    bucket="app-assets"
                    pathPrefix="blog/"
                    value={formData.imageUrl}
                    onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  disabled={createPost.isPending || updatePost.isPending}
                >
                  {createPost.isPending || updatePost.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    editingPost ? "Update Post" : "Create Post"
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
