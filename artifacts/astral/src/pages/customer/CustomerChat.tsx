import ChatPanel from "@/components/chat/ChatPanel";

export default function CustomerChat() {
  return <ChatPanel allowedRoles={["admin", "technician"]} />;
}
