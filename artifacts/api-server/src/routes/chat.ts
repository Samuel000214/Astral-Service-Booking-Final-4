import { Router } from "express";
import { db, conversationsTable, conversationParticipantsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { authMiddleware } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

router.get("/conversations", authMiddleware, async (req, res) => {
  try {
    const user = (req as any).user;
    const participations = await db.select().from(conversationParticipantsTable).where(eq(conversationParticipantsTable.userId, user.id));
    const conversationIds = participations.map(p => p.conversationId);
    if (conversationIds.length === 0) { res.json({ conversations: [] }); return; }
    const conversations = await db.select().from(conversationsTable).where(inArray(conversationsTable.id, conversationIds));
    const enriched = await Promise.all(conversations.map(async (conv) => {
      const parts = await db.select({ userId: conversationParticipantsTable.userId }).from(conversationParticipantsTable).where(eq(conversationParticipantsTable.conversationId, conv.id));
      const participantIds = parts.map(p => p.userId);
      const participants = participantIds.length > 0 ? await db.select({
        id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, avatarUrl: usersTable.avatarUrl,
        phone: usersTable.phone, isActive: usersTable.isActive, createdAt: usersTable.createdAt
      }).from(usersTable).where(inArray(usersTable.id, participantIds)) : [];
      const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conv.id));
      const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
      return { ...conv, participants, lastMessage };
    }));
    res.json({ conversations: enriched });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/conversations", authMiddleware, async (req, res) => {
  try {
    const schema = z.object({ participantId: z.number().int(), bookingId: z.number().int().optional() });
    const { participantId, bookingId } = schema.parse(req.body);
    const user = (req as any).user;

    const [conversation] = await db.insert(conversationsTable).values({ bookingId: bookingId || null }).returning();
    await db.insert(conversationParticipantsTable).values([
      { conversationId: conversation.id, userId: user.id },
      { conversationId: conversation.id, userId: participantId },
    ]);

    // Auto-reply greeting if one of the participants is an admin and it's NOT the sender
    const [otherParticipant] = await db.select({
      id: usersTable.id, role: usersTable.role
    }).from(usersTable).where(eq(usersTable.id, participantId));

    if (otherParticipant?.role === "admin") {
      await db.insert(messagesTable).values({
        conversationId: conversation.id,
        senderId: otherParticipant.id,
        content: "Hi! How can I help you?",
      });
      await db.update(conversationsTable).set({ updatedAt: new Date() }).where(eq(conversationsTable.id, conversation.id));
    }

    res.json({ ...conversation, participants: [] });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/conversations/:id/messages", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id));
    res.json({ messages, total: messages.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/conversations/:id/messages", authMiddleware, async (req, res) => {
  try {
    const conversationId = parseInt(req.params.id);
    const schema = z.object({ content: z.string().min(1) });
    const { content } = schema.parse(req.body);
    const [message] = await db.insert(messagesTable).values({
      conversationId,
      senderId: (req as any).user.id,
      content,
    }).returning();
    await db.update(conversationsTable).set({ updatedAt: new Date() }).where(eq(conversationsTable.id, conversationId));
    res.status(201).json(message);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

export default router;
