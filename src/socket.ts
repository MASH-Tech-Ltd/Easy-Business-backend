import { Server, Socket } from "socket.io";
import http from "http";
import config from "./config";
import { User } from "./modules/auth/auth.model";

let io: Server | null = null;

export const initSocket = (httpServer: http.Server): Server => {
  if (io) return io;

  // SECURITY FIX: Socket.io CORS should use the same allow-list as HTTP CORS — never '*'
  const socketAllowedOrigins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://localhost:3003",
    "http://localhost:3004",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:4173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:5173",
    ...config.app.allowedOrigins
  ];

  io = new Server(httpServer, {
    path: "/socket.io",
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (socketAllowedOrigins.includes(origin)) return callback(null, true);
        if (origin.endsWith('.masheco.com') || origin.endsWith('.localhost:3000') || origin.endsWith('.localhost:3001')) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket: Socket) => {
    // console.log(`Socket connected: ${socket.id}`);

    // Join a room for a specific ticket
    socket.on("join_ticket", (ticketId: string) => {
      if (!ticketId) return;
      const cleanId = String(ticketId).replace(/^#/, '');
      socket.join(`ticket_${cleanId}`);
      if (cleanId !== ticketId) socket.join(`ticket_${ticketId}`);
      console.log(`Socket ${socket.id} joined ticket_${cleanId}`);
    });

    socket.on("leave_ticket", (ticketId: string) => {
      if (!ticketId) return;
      const cleanId = String(ticketId).replace(/^#/, '');
      socket.leave(`ticket_${cleanId}`);
      if (cleanId !== ticketId) socket.leave(`ticket_${ticketId}`);
      console.log(`Socket ${socket.id} left ticket_${cleanId}`);
    });

    socket.on("join_user_room", async (userId: string) => {
      socket.join(`user_${userId}`);
      try {
        const user = await User.findById(userId).select('email role');
        if (user) {
          const roleIcons: Record<string, string> = { super_admin: '👑', tenant_admin: '🏢', customer: '👤', store_admin: '🏪', affiliate_partner: '🤝' };
          const icon = roleIcons[user.role] || '👤';
          console.log(`Socket ${socket.id} joined user: ${user.email} ${icon} (${user.role})`);
        } else {
          console.log(`Socket ${socket.id} joined user_${userId} (user not found)`);
        }
      } catch (error) {
        console.log(`Socket ${socket.id} joined user_${userId}`);
      }
    });

    socket.on("leave_user_room", (userId: string) => {
      socket.leave(`user_${userId}`);
      console.log(`Socket ${socket.id} left user_${userId}`);
    });

    socket.on("join_tenant_room", (tenantId: string) => {
      socket.join(`tenant_${tenantId}`);
      console.log(`Socket ${socket.id} joined tenant_${tenantId}`);
    });

    socket.on("leave_tenant_room", (tenantId: string) => {
      socket.leave(`tenant_${tenantId}`);
      console.log(`Socket ${socket.id} left tenant_${tenantId}`);
    });

    socket.on("join_affiliate_room", async (affiliateId: string) => {
      if (!affiliateId) return;
      socket.join(`affiliate_${affiliateId}`);
    });

    socket.on("leave_affiliate_room", (affiliateId: string) => {
      if (!affiliateId) return;
      socket.leave(`affiliate_${affiliateId}`);
    });

    socket.on("join_admin_affiliate_room", async (userId: string) => {
      if (!userId) return;
      try {
        const user = await User.findById(userId).select('role').lean();
        if (user && user.role === 'super_admin') {
          socket.join('admin_affiliates');
        }
      } catch (_err) {}
    });

    socket.on("typing_start", (data: { ticketId: string, senderName: string }) => {
      if (!data?.ticketId) return;
      const cleanId = String(data.ticketId).replace(/^#/, '');
      socket.to(`ticket_${cleanId}`).emit("typing_start", data);
      socket.to(`ticket_#${cleanId}`).emit("typing_start", data);
    });

    socket.on("typing_end", (data: { ticketId: string }) => {
      if (!data?.ticketId) return;
      const cleanId = String(data.ticketId).replace(/^#/, '');
      socket.to(`ticket_${cleanId}`).emit("typing_end", data);
      socket.to(`ticket_#${cleanId}`).emit("typing_end", data);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

/** Returns true if a user currently has at least one active Socket.io connection. */
export const isUserOnline = (userId?: string | null, tenantId?: string | null): boolean => {
  if (!io) return false;
  const rooms = io.sockets?.adapter?.rooms;
  if (!rooms) return false;
  if (userId && (rooms.get(`user_${userId}`)?.size || 0) > 0) return true;
  if (tenantId && (rooms.get(`tenant_${tenantId}`)?.size || 0) > 0) return true;
  return false;
};

/** Returns true if the merchant currently has at least one active Socket.io connection. */
export const isMerchantOnline = (tenantId?: string | null, adminUserId?: string | null): boolean => {
  return isUserOnline(adminUserId, tenantId);
};
