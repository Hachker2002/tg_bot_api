import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { connectDB } from "./config/db";
import { User } from "./models/User";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";
import telegramRoutes from "./routes/telegram";
import taskRoutes from "./routes/tasks";
import { browseBroadcastTargetsRoute } from "./routes/broadcastRoute";
import { restoreActiveTasks } from "./services/runner";

dotenv.config();

const app = express();

// Ruxsat berilgan domenlar
const allowedOrigins = [
  "https://elon-joyla.netlify.app",
  "https://elonjoylatg.vercel.app",
  "http://localhost:5173",
  "http://localhost:4173",
  // .env dagi CORS_ORIGINS orqali qo'shimcha domenlar (vergul bilan ajratiladi)
  ...(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];

// Vercel preview domenlari (elonjoylatg-xxxx.vercel.app)
const vercelPreview = /^https:\/\/elonjoylatg[a-z0-9-]*\.vercel\.app$/;

app.use(
  cors({
    origin(origin, callback) {
      // curl yoki server-to-server so'rovlarda origin bo'lmasligi mumkin
      if (!origin || allowedOrigins.includes(origin) || vercelPreview.test(origin)) {
        callback(null, true);
      } else {
        console.warn("CORS rad etildi:", origin);
        callback(null, false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

async function ensureDefaultAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return;

  await User.updateOne(
    { email: adminEmail },
    { $set: { role: "admin", plan: "ultra" } }
  );
}

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/telegram", telegramRoutes);
app.use("/api/tasks", taskRoutes);
app.post("/api/broadcast/browse", browseBroadcastTargetsRoute);

const port = Number(process.env.PORT) || 4000;

connectDB()
  .then(async () => {
    await ensureDefaultAdmin();
    await restoreActiveTasks();
    app.listen(port, () => {
      console.log(`Backend http://localhost:${port} da ishga tushdi`);
    });
  })
  .catch((err) => {
    console.error("Serverni ishga tushirishda xato:", err);
  });