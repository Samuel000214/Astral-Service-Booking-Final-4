/**
 * REST API Hooks
 * Replaces Insforge SDK with direct calls to the Express API via /api proxy.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

// ─── Type Definitions ────────────────────────────────────────────────────────

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId?: string;
  price: number;
  priceType: "fixed" | "hourly" | "starting_at";
  icon?: string | null;
  imageUrl?: string | null;
  status?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  type: "physical" | "digital";
  category: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  downloadUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  imageUrl?: string | null;
  category?: string | null;
  isPublished: boolean;
  authorId?: string | null;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  quote?: string;
  rating: number;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Booking {
  id: string;
  customerId: string;
  technicianId?: string | null;
  serviceId?: string | null;
  title: string;
  description?: string | null;
  status: string;
  scheduledAt?: string | null;
  completedAt?: string | null;
  totalAmount?: number | null;
  paymentStatus: string;
  address?: string | null;
  notes?: string | null;
  paymentProofUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product?: { title: string } | null;
}

export interface Order {
  id: string;
  customerId: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  shippingAddress?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  isActive: boolean;
  phone?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  bookingId?: string | null;
  createdAt: string;
  updatedAt: string;
  participants?: { id: string; name: string }[];
  lastMessage?: { content: string; createdAt: string } | null;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  createdAt: string;
}

// ─── Mapping helpers ─────────────────────────────────────────────────────────

function mapService(row: any): Service {
  return {
    id: String(row.id),
    title: row.title,
    description: row.description || "",
    category: row.category || "General",
    price: Number(row.price) || 0,
    priceType: row.priceType || row.price_type || "fixed",
    icon: row.icon || null,
    imageUrl: row.imageUrl || row.image_url || null,
    status: row.isActive || row.is_active ? "active" : "inactive",
    isActive: row.isActive ?? row.is_active ?? true,
    isFeatured: row.isFeatured ?? row.is_featured ?? false,
    createdAt: row.createdAt || row.created_at || "",
  };
}

function mapProduct(row: any): Product {
  return {
    id: String(row.id),
    title: row.title,
    description: row.description || "",
    type: row.type || "physical",
    category: row.category || "General",
    price: Number(row.price) || 0,
    stock: row.stock ?? 0,
    imageUrl: row.imageUrl || row.image_url || null,
    downloadUrl: row.downloadUrl || row.download_url || null,
    isActive: row.isActive ?? row.is_active ?? true,
    createdAt: row.createdAt || row.created_at || "",
  };
}

function mapBlogPost(row: any): BlogPost {
  return {
    id: String(row.id),
    title: row.title,
    slug: row.slug || "",
    excerpt: row.excerpt || null,
    content: row.content || "",
    imageUrl: row.imageUrl || row.image_url || null,
    category: row.category || null,
    isPublished: row.isPublished ?? row.is_published ?? false,
    authorId: row.authorId ? String(row.authorId) : null,
    createdAt: row.createdAt || row.created_at || "",
  };
}

function mapTestimonial(row: any): Testimonial {
  return {
    id: String(row.id),
    name: row.name,
    role: row.role || "",
    content: row.content || "",
    quote: row.content || "",
    rating: row.rating ?? 5,
    avatarUrl: row.avatarUrl || row.avatar_url || null,
    isActive: row.isActive ?? row.is_active ?? true,
    createdAt: row.createdAt || row.created_at || "",
  };
}

function mapBooking(row: any): Booking & { customer?: any; service?: any; technician?: any } {
  return {
    id: String(row.id),
    customerId: String(row.customerId || row.customer_id),
    technicianId: row.technicianId != null ? String(row.technicianId) : null,
    serviceId: row.serviceId != null ? String(row.serviceId) : null,
    title: row.title,
    description: row.description || null,
    status: row.status || "pending",
    scheduledAt: row.scheduledAt || row.scheduled_at || null,
    completedAt: row.completedAt || row.completed_at || null,
    totalAmount: row.totalAmount != null ? Number(row.totalAmount) : null,
    paymentStatus: row.paymentStatus || row.payment_status || "unpaid",
    address: row.address || null,
    notes: row.notes || null,
    paymentProofUrl: row.paymentProofUrl || row.payment_proof_url || null,
    createdAt: row.createdAt || row.created_at || "",
    updatedAt: row.updatedAt || row.updated_at || "",
    customer: row.customer || null,
    service: row.service || null,
    technician: row.technician || null,
  };
}

function mapOrder(row: any): Order & { customer?: any } {
  return {
    id: String(row.id),
    customerId: String(row.customerId || row.customer_id),
    status: row.status || "pending",
    paymentMethod: row.paymentMethod || row.payment_method || "",
    paymentStatus: row.paymentStatus || row.payment_status || "unpaid",
    totalAmount: Number(row.totalAmount || row.total_amount) || 0,
    shippingAddress: row.shippingAddress || row.shipping_address || null,
    trackingNumber: row.trackingNumber || row.tracking_number || null,
    createdAt: row.createdAt || row.created_at || "",
    updatedAt: row.updatedAt || row.updated_at || "",
    customer: row.customer || null,
    items: (row.items || []).map((item: any) => ({
      id: String(item.id),
      productId: String(item.productId || item.product_id),
      quantity: item.quantity,
      price: Number(item.price) || 0,
      product: item.product || null,
      name: item.name || item.product?.title || null,
    })),
  };
}

function mapUser(row: any): User {
  return {
    id: String(row.id),
    name: row.name || row.email?.split("@")[0] || "User",
    email: row.email,
    role: row.role || "customer",
    status: row.isActive !== false ? "active" : "inactive",
    isActive: row.isActive ?? row.is_active ?? true,
    phone: row.phone || null,
    avatarUrl: row.avatarUrl || row.avatar_url || null,
    createdAt: row.createdAt || row.created_at || "",
  };
}

function mapConversation(row: any): Conversation {
  return {
    id: String(row.id),
    bookingId: row.bookingId ? String(row.bookingId) : null,
    createdAt: row.createdAt || row.created_at || "",
    updatedAt: row.updatedAt || row.updated_at || "",
    participants: row.participants || [],
    lastMessage: row.lastMessage || null,
  };
}

function mapMessage(row: any): Message {
  return {
    id: String(row.id),
    conversationId: String(row.conversationId || row.conversation_id),
    senderId: String(row.senderId || row.sender_id),
    content: row.content,
    isRead: row.isRead ?? row.is_read ?? false,
    createdAt: row.createdAt || row.created_at || "",
  };
}

// ─── Categories Hooks ────────────────────────────────────────────────────────

export function useListCategories(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const data = await api.get("/categories");
      const categories: Category[] = (data.categories || []).map((c: any) => ({
        id: String(c.id),
        name: c.name,
        description: c.description || "",
        icon: c.icon || "",
        createdAt: c.createdAt || c.created_at || "",
      }));
      return { categories };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/categories", { name: data.name, description: data.description, icon: data.icon });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return api.patch(`/categories/${id}`, { name: data.name, description: data.description, icon: data.icon });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return api.delete(`/categories/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

// ─── Services Hooks ──────────────────────────────────────────────────────────

export function useListServices(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const data = await api.get("/services/all", { auth: true }).catch(() => api.get("/services", { auth: false }));
      const services = (data.services || []).map(mapService);
      return { services, total: services.length };
    },
    staleTime: 1000 * 30,
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/services", {
        title: data.title,
        description: data.description,
        category: data.category || data.categoryId || "General",
        price: data.price,
        priceType: data.priceType || "fixed",
        imageUrl: data.imageUrl || null,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return api.patch(`/services/${id}`, {
        title: data.title,
        description: data.description,
        category: data.category || data.categoryId,
        price: data.price,
        priceType: data.priceType,
        imageUrl: data.imageUrl,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return api.delete(`/services/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["services"] }),
  });
}

// ─── Products Hooks ──────────────────────────────────────────────────────────

export function useListProducts(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const data = await api.get("/products/all", { auth: true }).catch(() => api.get("/products", { auth: false }));
      const products = (data.products || []).map(mapProduct);
      return { products, total: products.length };
    },
    staleTime: 1000 * 30,
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/products", {
        title: data.title,
        description: data.description,
        type: data.type || "physical",
        category: data.category || "General",
        price: data.price,
        stock: data.stock ?? 0,
        imageUrl: data.imageUrl || null,
        downloadUrl: data.downloadUrl || null,
        isActive: data.isActive ?? true,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return api.patch(`/products/${id}`, {
        title: data.title,
        description: data.description,
        type: data.type,
        category: data.category,
        price: data.price,
        stock: data.stock,
        imageUrl: data.imageUrl || null,
        downloadUrl: data.downloadUrl || null,
        isActive: data.isActive,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return api.delete(`/products/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

// ─── Blog Posts Hooks ────────────────────────────────────────────────────────

export function useListBlogPosts(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["blog-posts"],
    queryFn: async () => {
      const data = await api.get("/blog?published=false", { auth: true }).catch(() => api.get("/blog", { auth: false }));
      const posts = (data.posts || []).map(mapBlogPost);
      return { posts, total: posts.length };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useGetBlogPost(id: string) {
  return useQuery({
    queryKey: ["blog-post", id],
    queryFn: async () => {
      const data = await api.get(`/blog/${id}`, { auth: false });
      return mapBlogPost(data);
    },
    enabled: !!id,
  });
}

export function useCreateBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/blog", {
        title: data.title,
        excerpt: data.excerpt || null,
        content: data.content,
        imageUrl: data.imageUrl || null,
        category: data.category || null,
        isPublished: data.isPublished ?? false,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-posts"] }),
  });
}

export function useUpdateBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return api.patch(`/blog/${id}`, {
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        imageUrl: data.imageUrl,
        category: data.category,
        isPublished: data.isPublished,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-posts"] }),
  });
}

export function useDeleteBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return api.delete(`/blog/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blog-posts"] }),
  });
}

// ─── Testimonials Hooks ──────────────────────────────────────────────────────

export function useListTestimonials(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["testimonials"],
    queryFn: async () => {
      const data = await api.get("/testimonials/all", { auth: true }).catch(() => api.get("/testimonials", { auth: false }));
      const testimonials = (data.testimonials || []).map(mapTestimonial);
      return { testimonials };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateTestimonial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/testimonials", {
        name: data.name,
        role: data.role || "",
        content: data.content || data.quote,
        rating: data.rating ?? 5,
        avatarUrl: data.avatarUrl || null,
        isActive: data.isActive ?? true,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["testimonials"] }),
  });
}

export function useUpdateTestimonial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return api.patch(`/testimonials/${id}`, {
        name: data.name,
        role: data.role,
        content: data.content || data.quote,
        rating: data.rating,
        avatarUrl: data.avatarUrl,
        isActive: data.isActive,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["testimonials"] }),
  });
}

export function useDeleteTestimonial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return api.delete(`/testimonials/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["testimonials"] }),
  });
}

// ─── Bookings Hooks ──────────────────────────────────────────────────────────

export function useListBookings(
  filters?: { customerId?: string; technicianId?: string; status?: string },
  options?: { query?: { queryKey?: any[]; enabled?: boolean } }
) {
  const queryKey = options?.query?.queryKey || [
    "bookings",
    filters?.customerId,
    filters?.technicianId,
    filters?.status,
  ];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.customerId) params.set("customerId", filters.customerId);
      if (filters?.technicianId) params.set("technicianId", filters.technicianId);
      if (filters?.status) params.set("status", filters.status);
      const qs = params.toString();
      const data = await api.get(`/bookings${qs ? `?${qs}` : ""}`);
      const bookings = (data.bookings || []).map(mapBooking);
      return { bookings, total: bookings.length };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/bookings", {
        serviceId: data.serviceId ? Number(data.serviceId) : null,
        title: data.title,
        description: data.description || null,
        address: data.address || null,
        scheduledAt: data.scheduledAt || null,
        notes: data.notes || null,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useUpdateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload: Record<string, any> = {};
      if (data.status !== undefined) payload.status = data.status;
      if (data.technicianId !== undefined) payload.technicianId = data.technicianId ? Number(data.technicianId) : null;
      if (data.paymentStatus !== undefined) payload.paymentStatus = data.paymentStatus;
      if (data.completedAt !== undefined) payload.completedAt = data.completedAt;
      if (data.notes !== undefined) payload.notes = data.notes;
      if (data.totalAmount !== undefined) payload.totalAmount = data.totalAmount;
      if (data.scheduledAt !== undefined) payload.scheduledAt = data.scheduledAt;
      if (data.paymentProofUrl !== undefined) payload.paymentProofUrl = data.paymentProofUrl;
      return api.patch(`/bookings/${id}`, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

// ─── Orders Hooks ────────────────────────────────────────────────────────────

export function useListOrders(
  filters?: { customerId?: string },
  options?: { query?: { queryKey?: any[]; enabled?: boolean } }
) {
  const queryKey = options?.query?.queryKey || ["orders", filters?.customerId];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.customerId) params.set("customerId", filters.customerId);
      const qs = params.toString();
      const data = await api.get(`/orders${qs ? `?${qs}` : ""}`);
      const orders = (data.orders || []).map(mapOrder);
      return { orders, total: orders.length };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/orders", {
        items: (data.items || []).map((item: any) => ({
          productId: Number(item.productId),
          quantity: item.quantity,
        })),
        paymentMethod: data.paymentMethod,
        shippingAddress: data.shippingAddress || null,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload: Record<string, any> = {};
      if (data.status !== undefined) payload.status = data.status;
      if (data.paymentStatus !== undefined) payload.paymentStatus = data.paymentStatus;
      if (data.paymentProofUrl !== undefined) payload.paymentProofUrl = data.paymentProofUrl;
      if (data.trackingNumber !== undefined) payload.trackingNumber = data.trackingNumber;
      if (data.ocrResult !== undefined) payload.ocrResult = data.ocrResult;
      return api.patch(`/orders/${id}`, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

// ─── Users Hooks ─────────────────────────────────────────────────────────────

export function useListUsers(options?: { query?: { enabled?: boolean; role?: string } }) {
  return useQuery({
    queryKey: ["users", options?.query?.role],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (options?.query?.role) params.set("role", options.query.role);
      const qs = params.toString();
      const data = await api.get(`/users${qs ? `?${qs}` : ""}`);
      const users = (data.users || []).map(mapUser);
      return { users, total: users.length };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload: Record<string, any> = {};
      if (data.role !== undefined) payload.role = data.role;
      if (data.isActive !== undefined) payload.isActive = data.isActive;
      if (data.name !== undefined) payload.name = data.name;
      if (data.phone !== undefined) payload.phone = data.phone;
      if (data.avatarUrl !== undefined) payload.avatarUrl = data.avatarUrl;
      return api.patch(`/users/${id}`, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

// ─── Conversations & Messages Hooks ──────────────────────────────────────────

export function useListConversations(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      const data = await api.get("/chat/conversations");
      const conversations = (data.conversations || []).map(mapConversation);
      return { conversations };
    },
    enabled: options?.query?.enabled ?? true,
  });
}

export function useCreateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      const result = await api.post("/chat/conversations", {
        participantId: Number(data.participantId),
        bookingId: data.bookingId ? Number(data.bookingId) : undefined,
      });
      return mapConversation(result);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["conversations"] }),
  });
}

export function useListMessages(conversationId: string | null, options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return { messages: [] };
      const data = await api.get(`/chat/conversations/${conversationId}/messages`);
      const messages = (data.messages || []).map(mapMessage);
      return { messages };
    },
    enabled: (options?.query?.enabled ?? true) && !!conversationId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: { conversationId: string; senderId: string; content: string } }) => {
      const result = await api.post(`/chat/conversations/${data.conversationId}/messages`, {
        content: data.content,
      });
      return mapMessage(result);
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["messages", variables.data.conversationId] });
    },
  });
}

// ─── Analytics Hook ───────────────────────────────────────────────────────────

export function useGetAnalyticsOverview(options?: { query?: { enabled?: boolean } }) {
  return useQuery({
    queryKey: ["analytics-overview"],
    queryFn: async () => {
      return api.get("/analytics/overview");
    },
    enabled: options?.query?.enabled ?? true,
  });
}

// ─── Payment Verify Hook ──────────────────────────────────────────────────────

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ data }: { data: any }) => {
      return api.post("/payments/verify", {
        orderId: data.orderId ? Number(data.orderId) : undefined,
        bookingId: data.bookingId ? Number(data.bookingId) : undefined,
        paymentMethod: data.paymentMethod,
        referenceNumber: data.referenceNumber,
        amount: data.amount,
        proofUrl: data.proofUrl,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}
