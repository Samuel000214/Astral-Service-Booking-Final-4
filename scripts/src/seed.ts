import { db } from "../../lib/db/src/index";
import { 
  usersTable, 
  servicesTable, 
  bookingsTable, 
  productsTable, 
  ordersTable, 
  orderItemsTable, 
  conversationsTable, 
  conversationParticipantsTable,
  messagesTable,
  blogPostsTable,
  testimonialsTable
} from "../../lib/db/src/index";
import { createHmac } from "crypto";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET || "astral_secret_2024";

function hashPassword(password: string): string {
  return createHmac("sha256", JWT_SECRET).update(password).digest("hex");
}

async function seed() {
  console.log("Starting database seed...");

  try {
    // 1. Create Test Users
    console.log("Creating test users...");

    // Demo accounts (documented in replit.md)
    const [admin] = await db.insert(usersTable).values({
      name: "Admin User",
      email: "admin@astral.com",
      passwordHash: hashPassword("admin123"),
      role: "admin",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { name: "Admin User", role: "admin", isActive: true, passwordHash: hashPassword("admin123") }
    }).returning();

    const [customer] = await db.insert(usersTable).values({
      name: "Customer One",
      email: "customer1@astral.com",
      passwordHash: hashPassword("customer123"),
      role: "customer",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { role: "customer", isActive: true, passwordHash: hashPassword("customer123") }
    }).returning();

    const [technician] = await db.insert(usersTable).values({
      name: "Tech One",
      email: "tech1@astral.com",
      passwordHash: hashPassword("tech123"),
      role: "technician",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { role: "technician", isActive: true, passwordHash: hashPassword("tech123") }
    }).returning();

    // Additional test accounts
    await db.insert(usersTable).values({
      name: "Samuel Campion",
      email: "admin@astral.test",
      passwordHash: hashPassword("password123"),
      role: "admin",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { passwordHash: hashPassword("password123"), isActive: true }
    });

    await db.insert(usersTable).values({
      name: "John Customer",
      email: "customer@astral.test",
      passwordHash: hashPassword("password123"),
      role: "customer",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { passwordHash: hashPassword("password123"), isActive: true }
    });

    await db.insert(usersTable).values({
      name: "Alex Technician",
      email: "tech@astral.test",
      passwordHash: hashPassword("password123"),
      role: "technician",
      isActive: true,
    }).onConflictDoUpdate({
      target: usersTable.email,
      set: { passwordHash: hashPassword("password123"), isActive: true }
    });

    // 2. Create Services
    console.log("Creating services...");
    const [service1] = await db.insert(servicesTable).values({
      title: "Computer Repair",
      description: "Professional repair services for desktops and laptops.",
      category: "Technical",
      price: "1500.00",
      priceType: "starting_at",
      imageUrl: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=800&q=80",
      isFeatured: true,
    }).returning();

    const [service2] = await db.insert(servicesTable).values({
      title: "Network Setup",
      description: "Home and office network configuration and troubleshooting.",
      category: "Technical",
      price: "2500.00",
      priceType: "fixed",
      imageUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&q=80",
      isFeatured: true,
    }).returning();

    // 3. Create Products
    console.log("Creating products...");
    const [product1] = await db.insert(productsTable).values({
      title: "Mechanical Keyboard",
      description: "Premium RGB mechanical keyboard for enthusiasts.",
      type: "physical",
      category: "Peripherals",
      price: "4500.00",
      stock: 50,
      imageUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80",
    }).returning();

    const [product2] = await db.insert(productsTable).values({
      title: "Windows 11 Optimization Guide",
      description: "Expert guide to speed up your Windows 11 PC.",
      type: "digital",
      category: "Software",
      price: "499.00",
      stock: 999,
      imageUrl: "https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=800&q=80",
      downloadUrl: "https://example.com/download/win11-guide.pdf",
    }).returning();

    // 4. Create Bookings (Mock History)
    console.log("Creating mock bookings...");
    await db.insert(bookingsTable).values([
      {
        customerId: customer.id,
        technicianId: technician.id,
        serviceId: service1.id,
        title: "Laptop Battery Replacement",
        description: "Laptop dies quickly. Need battery replacement.",
        status: "completed",
        scheduledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        totalAmount: "1800.00",
        paymentStatus: "paid",
        address: "123 Main St, Quezon City",
      },
      {
        customerId: customer.id,
        technicianId: technician.id,
        serviceId: service2.id,
        title: "WiFi Setup",
        description: "Configure new router and extend range.",
        status: "in_progress",
        scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        totalAmount: "2500.00",
        paymentStatus: "paid",
        address: "123 Main St, Quezon City",
      },
      {
        customerId: customer.id,
        serviceId: service1.id,
        title: "PC Overheating",
        description: "Desktop shuts down during gaming.",
        status: "pending",
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        totalAmount: "1500.00",
        paymentStatus: "unpaid",
        address: "123 Main St, Quezon City",
      }
    ]);

    // 5. Create Orders (Mock History)
    console.log("Creating mock orders...");
    const [order] = await db.insert(ordersTable).values({
      customerId: customer.id,
      status: "delivered",
      paymentMethod: "gcash",
      paymentStatus: "paid",
      totalAmount: "4500.00",
      shippingAddress: "123 Main St, Quezon City",
    }).returning();

    await db.insert(orderItemsTable).values({
      orderId: order.id,
      productId: product1.id,
      quantity: 1,
      price: "4500.00",
    });

    // 6. Create Chat History
    console.log("Creating chat history...");
    const [conversation] = await db.insert(conversationsTable).values({}).returning();
    
    await db.insert(conversationParticipantsTable).values([
      { conversationId: conversation.id, userId: customer.id },
      { conversationId: conversation.id, userId: technician.id }
    ]);

    await db.insert(messagesTable).values([
      {
        conversationId: conversation.id,
        senderId: customer.id,
        content: "Hi, what time will you arrive tomorrow?",
      },
      {
        conversationId: conversation.id,
        senderId: technician.id,
        content: "I'll be there around 10 AM. Is that okay?",
      },
      {
        conversationId: conversation.id,
        senderId: customer.id,
        content: "Yes, that's perfect. See you!",
      }
    ]);

    // 7. Create Blog Posts
    console.log("Creating blog posts...");
    await db.insert(blogPostsTable).values([
      {
        title: "Top 5 Tips for Laptop Longevity",
        slug: "top-5-tips-for-laptop-longevity",
        excerpt: "Learn how to make your laptop last for years with these simple tips.",
        content: "Keeping your laptop in top condition doesn't have to be complicated. Here are five essential tips: 1) Keep it clean – dust the vents regularly. 2) Manage heat – use a cooling pad. 3) Update drivers – ensure drivers are up to date. 4) Manage the battery – don't leave it plugged in 24/7. 5) Handle it with care – use a proper bag.",
        category: "Guides",
        isPublished: true,
        authorId: admin.id,
      },
      {
        title: "Understanding WiFi 6",
        slug: "understanding-wifi-6",
        excerpt: "Is it worth the upgrade? Everything you need to know about the new wireless standard.",
        content: "WiFi 6 (802.11ax) is the latest wireless standard that improves speed, capacity, and performance in environments with many connected devices. Key improvements include better throughput, improved battery efficiency for connected devices, and better performance in congested areas. If you have many smart home devices or work from home, upgrading to a WiFi 6 router could make a significant difference.",
        category: "Tech News",
        isPublished: true,
        authorId: admin.id,
      },
      {
        title: "How to Speed Up Your PC in 10 Minutes",
        slug: "how-to-speed-up-your-pc",
        excerpt: "Quick tips to make your slow computer run like new again.",
        content: "A slow PC can be frustrating. Here's how to speed it up quickly: 1) Restart regularly – clears RAM and updates. 2) Disable startup programs – open Task Manager and disable unnecessary apps. 3) Clear disk space – use Disk Cleanup. 4) Update Windows – ensure you're running the latest version. 5) Run a malware scan – malware can significantly slow your system.",
        category: "Guides",
        isPublished: true,
        authorId: admin.id,
      },
    ]).onConflictDoNothing();

    // 8. Create Testimonials
    console.log("Creating testimonials...");
    await db.insert(testimonialsTable).values([
      {
        name: "Maria Santos",
        role: "Small Business Owner",
        content: "Astral made it so easy to find a reliable technician for my office network setup. The service was professional and fast!",
        rating: 5,
        avatarUrl: "https://i.pravatar.cc/150?u=maria",
        isActive: true,
      },
      {
        name: "James Wilson",
        role: "Graphic Designer",
        content: "The custom PC build service was top-notch. They sourced the best components within my budget. Highly recommended!",
        rating: 5,
        avatarUrl: "https://i.pravatar.cc/150?u=james",
        isActive: true,
      },
      {
        name: "Anna Reyes",
        role: "Student",
        content: "My laptop was running extremely slow. After their tune-up service, it's like a new machine. Great value for money!",
        rating: 5,
        avatarUrl: "https://i.pravatar.cc/150?u=anna",
        isActive: true,
      },
      {
        name: "Carlos Mendoza",
        role: "Remote Worker",
        content: "Set up our entire home office network. Everything works flawlessly now. Very knowledgeable team.",
        rating: 4,
        avatarUrl: "https://i.pravatar.cc/150?u=carlos",
        isActive: true,
      },
    ]).onConflictDoNothing();

    console.log("Database seed completed successfully!");
  } catch (error) {
    console.error("Error during database seed:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

seed();
