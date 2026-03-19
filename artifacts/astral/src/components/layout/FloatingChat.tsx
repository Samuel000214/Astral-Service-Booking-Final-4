import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { MessageSquare, Send, X, Loader2, Bot, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";

interface Message {
  role: "assistant" | "user";
  content: string;
  time: Date;
}

const ASTRAL_FAQ: Record<string, string> = {
  "price|pricing|cost|rate|how much": "Our pricing varies by service. Laptop tune-ups start at affordable rates, and screen replacements depend on the model. Book a service for an exact quote!",
  "warranty|guarantee": "All repairs include a 30-day parts and labor warranty. If the same issue returns within 30 days, we fix it for free.",
  "location|address|where|gingoog": "We're headquartered in Gingoog City, Misamis Oriental. We serve Lunao, Gingoog City, and nearby provinces.",
  "booking|book|appointment|schedule": "You can book through the 'Book Your Tech' button on our homepage or via your customer dashboard under 'New Booking'.",
  "contact|email|phone|reach": "You can reach us through this chat, via the Contact page, or by booking a technician directly.",
  "service|repair|fix|laptop|phone|screen|battery|software|hardware": "We offer Laptop & PC Repair, Smartphone Repair (screens, batteries, ports), and Website & App Development. Visit our Services page for the full list.",
  "payment|gcash|bank|cash|pay": "We accept GCash, bank transfer, and cash payments. Upload your payment proof in the booking or order details.",
};

function getAutoResponse(msg: string): string {
  const lower = msg.toLowerCase();
  for (const [pattern, response] of Object.entries(ASTRAL_FAQ)) {
    if (pattern.split("|").some(kw => lower.includes(kw))) return response;
  }
  return "Thanks for reaching out! For specific inquiries, please book a technician or visit our Contact page. We'll respond as soon as possible.";
}

export function FloatingChat() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm Astral AI. I can help you with Gingoog City services, repair pricing, booking, and any other questions you have about Astral. How can I help you today?",
      time: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Hide on dashboard/admin/setup pages
  if (location.startsWith("/dashboard") || location.startsWith("/admin") || location === "/setup") {
    return null;
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: "user", content: userMsg, time: new Date() }]);
    setInput("");
    setIsTyping(true);

    // Simulate response delay
    setTimeout(() => {
      const aiResponse = getAutoResponse(userMsg);
      setMessages(prev => [...prev, { role: "assistant", content: aiResponse, time: new Date() }]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-4 pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-[380px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-10rem)] bg-white rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col pointer-events-auto"
          >
            {/* Header */}
            <div className="p-5 bg-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-sm tracking-tight uppercase text-slate-900">Astral Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Online Now</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50 scroll-smooth"
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border ${
                    msg.role === "user" ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-400"
                  }`}>
                    {msg.role === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-slate-900 text-white rounded-tr-none"
                      : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
                  }`}>
                    <p className="font-medium">{msg.content}</p>
                    <p className={`text-[9px] mt-1.5 opacity-60 ${msg.role === "user" ? "text-white" : "text-slate-400"} font-black uppercase tracking-widest`}>
                      {msg.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-3 animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-slate-300" />
                  </div>
                  <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100">
              <div className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 bg-slate-50 border-transparent rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary/20 transition-all outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="p-3 bg-slate-900 text-white rounded-xl hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95 flex-shrink-0"
                >
                  {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative group pointer-events-auto">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 10, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 10, scale: 0.8 }}
              className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-4 py-2 bg-white text-slate-900 text-xs font-bold rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100"
            >
              Chat with us
              <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-white rotate-45 border-r border-t border-slate-100" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!isOpen && (
            <motion.button
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="w-14 h-14 bg-slate-900 text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex items-center justify-center border border-white/10 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <MessageSquare className="w-6 h-6 relative z-10" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
