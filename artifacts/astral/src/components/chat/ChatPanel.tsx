import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  useListConversations,
  useListMessages,
  useSendMessage,
  useCreateConversation,
  useListUsers,
} from "@/lib/api-hooks";
import {
  Loader2, Send, Search, Plus, MessageSquare,
  ArrowLeft, X, Check, ChevronRight
} from "lucide-react";
import { format, isToday, isYesterday, differenceInMinutes } from "date-fns";

type UserRole = "admin" | "technician" | "customer";

interface ChatPanelProps {
  allowedRoles?: UserRole[];
  showAllUsers?: boolean;
}

const AVATAR_COLORS = [
  "bg-violet-500", "bg-blue-500", "bg-emerald-500",
  "bg-orange-500", "bg-pink-500", "bg-cyan-500", "bg-amber-500", "bg-rose-500",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function formatMessageTime(date: string | Date): string {
  const d = new Date(date);
  if (isToday(d)) return format(d, "h:mm a");
  if (isYesterday(d)) return "Yesterday";
  return format(d, "MMM d");
}

function formatChatTime(date: string | Date): string {
  return format(new Date(date), "h:mm a");
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "w-8 h-8 text-xs" : size === "lg" ? "w-14 h-14 text-lg" : "w-10 h-10 text-sm";
  return (
    <div className={`${sizeClass} ${getAvatarColor(name)} rounded-full flex items-center justify-center text-white font-bold shrink-0 select-none`}>
      {getInitials(name)}
    </div>
  );
}

export default function ChatPanel({ allowedRoles, showAllUsers = false }: ChatPanelProps) {
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newParticipantId, setNewParticipantId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [convSearch, setConvSearch] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: convData, isLoading: convLoading, refetch: refetchConvs } = useListConversations({
    query: { enabled: !!user }
  });
  const { data: userData } = useListUsers({
    query: { enabled: isNewModalOpen }
  });
  const { data: msgData, isLoading: msgLoading } = useListMessages(selectedId);

  const sendMessage = useSendMessage();
  const createConversation = useCreateConversation();

  const conversations = convData?.conversations || [];
  const messages = msgData?.messages || [];

  const filteredConvs = conversations.filter(conv => {
    if (!convSearch.trim()) return true;
    const other = conv.participants?.find((p: any) => p.id !== user?.id);
    return other?.name?.toLowerCase().includes(convSearch.toLowerCase());
  });

  const availableUsers = (userData?.users || []).filter((u: any) => {
    if (u.id === user?.id) return false;
    if (showAllUsers) return true;
    if (allowedRoles) return allowedRoles.includes(u.role as UserRole);
    return true;
  });

  const filteredUsers = availableUsers.filter((u: any) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedConv = conversations.find(c => c.id === selectedId);
  const otherUser = selectedConv?.participants?.find((p: any) => p.id !== user?.id);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (selectedId && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [selectedId]);

  const handleSelectConv = (id: string) => {
    setSelectedId(id);
    setMobileView("chat");
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedId || !user) return;
    const content = message.trim();
    setMessage("");
    try {
      await sendMessage.mutateAsync({
        data: { conversationId: selectedId, senderId: user.id, content }
      });
      refetchConvs();
    } catch { }
  };

  const handleCreateChat = async () => {
    if (!newParticipantId || !user) return;
    try {
      const result = await createConversation.mutateAsync({
        data: { participantId: parseInt(newParticipantId), bookingId: null }
      });
      setIsNewModalOpen(false);
      setNewParticipantId("");
      setSearchTerm("");
      if (result?.id) {
        handleSelectConv(result.id);
        refetchConvs();
      }
    } catch { }
  };

  const closeModal = () => {
    setIsNewModalOpen(false);
    setNewParticipantId("");
    setSearchTerm("");
  };

  // Should time label be shown between messages?
  function shouldShowTime(idx: number): boolean {
    if (idx === 0) return true;
    const prev = messages[idx - 1];
    const curr = messages[idx];
    return differenceInMinutes(new Date(curr.createdAt), new Date(prev.createdAt)) > 10;
  }

  function getDayLabel(date: string | Date): string {
    const d = new Date(date);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "MMMM d, yyyy");
  }

  return (
    <>
      <div className="flex flex-1 overflow-hidden">
        {/* ── Conversation Sidebar ───────────────────────── */}
        <aside className={`
          w-full md:w-80 md:min-w-[20rem] border-r border-slate-100 bg-white flex flex-col
          ${mobileView === "chat" ? "hidden md:flex" : "flex"}
        `}>
          {/* Sidebar Header */}
          <div className="px-5 pt-5 pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Messages</h2>
              <button
                onClick={() => setIsNewModalOpen(true)}
                className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all shadow-md shadow-primary/25"
                aria-label="New conversation"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={convSearch}
                onChange={e => setConvSearch(e.target.value)}
                placeholder="Search messages…"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-primary focus:bg-white transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto">
            {convLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : filteredConvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mb-4">
                  <MessageSquare className="w-7 h-7 text-slate-400" />
                </div>
                <p className="font-bold text-slate-700 text-sm">No conversations yet</p>
                <p className="text-slate-400 text-xs mt-1">Start a new chat using the + button above</p>
              </div>
            ) : (
              <ul>
                {filteredConvs.map((conv: any) => {
                  const other = conv.participants?.find((p: any) => p.id !== user?.id);
                  const name = other?.name || "Support Chat";
                  const isActive = selectedId === conv.id;
                  return (
                    <li key={conv.id}>
                      <button
                        onClick={() => handleSelectConv(conv.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3.5 transition-all duration-150 border-b border-slate-50 text-left group
                          ${isActive ? "bg-primary/5" : "hover:bg-slate-50"}`}
                      >
                        <div className="relative shrink-0">
                          <Avatar name={name} />
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <span className={`text-sm font-bold truncate ${isActive ? "text-primary" : "text-slate-800"}`}>
                              {name}
                            </span>
                            {conv.lastMessage && (
                              <span className="text-[10px] text-slate-400 shrink-0 ml-2 font-medium">
                                {formatMessageTime(conv.lastMessage.createdAt)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate">
                            {conv.lastMessage?.content || "No messages yet"}
                          </p>
                        </div>
                        <ChevronRight className={`w-4 h-4 shrink-0 transition-all md:hidden ${isActive ? "text-primary" : "text-slate-300 group-hover:text-slate-400"}`} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* ── Chat Area ───────────────────────────────────── */}
        <div className={`
          flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden
          ${mobileView === "list" ? "hidden md:flex" : "flex"}
        `}>
          {selectedId && otherUser ? (
            <>
              {/* Chat Header */}
              <div className="h-[4.5rem] bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center gap-3 px-4 md:px-6 shrink-0">
                <button
                  onClick={() => setMobileView("list")}
                  className="md:hidden w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-600" />
                </button>
                <div className="relative shrink-0">
                  <Avatar name={otherUser.name} />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">{otherUser.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-emerald-600 font-semibold">Online</span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-1">
                {msgLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-16">
                    <div className="w-16 h-16 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4">
                      <MessageSquare className="w-7 h-7 text-primary" />
                    </div>
                    <p className="font-bold text-slate-700 text-sm">No messages yet</p>
                    <p className="text-slate-400 text-xs mt-1">Say hi to get the conversation started!</p>
                  </div>
                ) : (
                  messages.map((msg: any, idx: number) => {
                    const isMine = msg.senderId === user?.id;
                    const showTime = shouldShowTime(idx);
                    const showDay =
                      idx === 0 ||
                      getDayLabel(msg.createdAt) !== getDayLabel(messages[idx - 1].createdAt);

                    return (
                      <div key={msg.id}>
                        {(showDay) && (
                          <div className="flex items-center gap-3 my-4">
                            <div className="flex-1 h-px bg-slate-200" />
                            <span className="text-[11px] font-semibold text-slate-400 shrink-0 px-2">
                              {getDayLabel(msg.createdAt)}
                            </span>
                            <div className="flex-1 h-px bg-slate-200" />
                          </div>
                        )}
                        {showTime && !showDay && (
                          <p className="text-center text-[10px] text-slate-400 font-medium my-3">
                            {formatChatTime(msg.createdAt)}
                          </p>
                        )}
                        <div className={`flex items-end gap-2 mb-1 ${isMine ? "justify-end" : "justify-start"}`}>
                          {!isMine && (
                            <div className="mb-0.5 shrink-0">
                              <Avatar name={otherUser.name} size="sm" />
                            </div>
                          )}
                          <div className={`max-w-[72%] md:max-w-[60%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm
                            ${isMine
                              ? "bg-primary text-white rounded-br-sm shadow-primary/20"
                              : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                            <p className={`text-[10px] mt-1.5 font-medium ${isMine ? "text-white/60 text-right" : "text-slate-400"}`}>
                              {formatChatTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Input Bar */}
              <div className="bg-white border-t border-slate-100 px-4 md:px-6 py-3 pb-safe shrink-0">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type a message…"
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-primary focus:bg-white transition-all placeholder:text-slate-400"
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e as any);
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!message.trim() || sendMessage.isPending}
                    className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all shadow-md shadow-primary/25 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    {sendMessage.isPending
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Send className="w-4 h-4" />
                    }
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* Empty State — no conversation selected */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-[2rem] bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                  <MessageSquare className="w-10 h-10 text-primary" />
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-md shadow-primary/30">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">Your Messages</h3>
              <p className="text-slate-400 text-sm max-w-xs leading-relaxed">
                Pick a conversation from the left or start a new one to begin chatting.
              </p>
              <button
                onClick={() => setIsNewModalOpen(true)}
                className="mt-6 px-6 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 active:scale-95 transition-all shadow-lg shadow-primary/25"
              >
                Start New Chat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── New Conversation Modal ──────────────────────── */}
      {isNewModalOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[60] flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="bg-white w-full md:max-w-md rounded-t-[2rem] md:rounded-[1.5rem] shadow-2xl animate-in slide-in-from-bottom-4 md:zoom-in-95 duration-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900">New Conversation</h3>
                <p className="text-xs text-slate-400 mt-0.5">Select someone to chat with</p>
              </div>
              <button
                onClick={closeModal}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="px-6 py-4 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search by name or email…"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:border-primary focus:bg-white transition-all placeholder:text-slate-400"
                  autoFocus
                />
              </div>

              <div className="max-h-56 overflow-y-auto rounded-2xl border border-slate-100 divide-y divide-slate-50">
                {filteredUsers.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-400">No users found</div>
                ) : (
                  filteredUsers.map((u: any) => (
                    <button
                      key={u.id}
                      onClick={() => setNewParticipantId(String(u.id))}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left
                        ${newParticipantId === String(u.id) ? "bg-primary/5" : ""}`}
                    >
                      <Avatar name={u.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{u.name}</p>
                        <p className="text-[11px] text-slate-400 uppercase font-semibold tracking-wide">{u.role}</p>
                      </div>
                      {newParticipantId === String(u.id) && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>

              <button
                onClick={handleCreateChat}
                disabled={!newParticipantId || createConversation.isPending}
                className="w-full py-3.5 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 active:scale-[0.99] transition-all shadow-lg shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {createConversation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Starting chat…
                  </span>
                ) : "Start Chat"}
              </button>
            </div>

            {/* Bottom safe area */}
            <div className="pb-safe md:pb-0" />
          </div>
        </div>
      )}
    </>
  );
}
