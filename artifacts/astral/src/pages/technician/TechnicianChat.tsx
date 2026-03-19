import ChatPanel from "@/components/chat/ChatPanel";

export default function TechnicianChat() {
  return <ChatPanel allowedRoles={["admin", "customer"]} />;
}
