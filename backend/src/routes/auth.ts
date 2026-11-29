import { Router } from "express";
import { User } from "../models/User";
import {
    hashPassword,
    verifyPassword,
    signToken,
    requireAuth,
    AuthRequest,
} from "../middleware/auth";
import { TARIFF_RULES } from "../config/tariffs";

const router = Router();

function normalizePlan(raw?: string | null): "free" | "pro" | "ultra" {
    const p = String(raw || "free").trim().toLowerCase();
    if (p === "ultra" || p === "vip") return "ultra";
    if (p === "pro") return "pro";
    return "free";
}

function calcExpiresAt(plan: "free" | "pro" | "ultra", fromDate = new Date()): Date {
    const days = TARIFF_RULES[plan]?.durationDays ?? 30;
    return new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
}

async function syncExpiredPlan(userDoc: any) {
    if (!userDoc) return userDoc;
    const plan = normalizePlan(userDoc.plan);

    if (userDoc.planExpiresAt && new Date(userDoc.planExpiresAt).getTime() <= Date.now()) {
        if (plan !== "free") {
            userDoc.plan = "free";
            userDoc.planExpiresAt = calcExpiresAt("free");
            await userDoc.save();
        }
    }
    return userDoc;
}

function buildUserPayload(user: any) {
    const plan = normalizePlan(user.plan);
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan,
        planExpiresAt: user.planExpiresAt,
        tariffRule: TARIFF_RULES[plan],
    };
}

// Ro'yxatdan o'tish: POST /api/auth/register
router.post("/register", async (req, res) => {
    try {
        const name = String(req.body?.name || "").trim();
        const email = String(req.body?.email || "").trim().toLowerCase();
        const password = String(req.body?.password || "");

        if (!email || !password) {
            res.status(400).json({ error: "Email va parol majburiy" });
            return;
        }

        if (password.length < 6) {
            res.status(400).json({ error: "Parol kamida 6 ta belgidan iborat bo'lsin" });
            return;
        }

        const existing = await User.findOne({ email });
        if (existing) {
            res.status(409).json({ error: "Bu email allaqachon ro'yxatdan o'tgan" });
            return;
        }

        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const isAdmin = Boolean(adminEmail && email === adminEmail);
        const plan: "free" | "pro" | "ultra" = isAdmin ? "ultra" : "free";

        const created = await User.create({
            name: name || email.split("@")[0],
            email,
            passwordHash: hashPassword(password),
            role: isAdmin ? "admin" : "user",
            plan,
            planExpiresAt: calcExpiresAt(plan),
        });

        const token = signToken({
            id: String(created._id),
            role: isAdmin ? "admin" : "user",
        });

        res.status(201).json({
            token,
            user: buildUserPayload(created),
        });
    } catch (err) {
        console.error("Register xatosi:", err);
        res.status(500).json({ error: "Ro'yxatdan o'tishda xatolik yuz berdi" });
    }
});

// Kirish: POST /api/auth/login
router.post("/login", async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const password = String(req.body?.password || "");

        if (!email || !password) {
            res.status(400).json({ error: "Email va parol kiriting" });
            return;
        }

        const user: any = await User.findOne({ email });
        if (!user) {
            res.status(401).json({ error: "Email yoki parol noto'g'ri" });
            return;
        }

        const storedHash = String(user.passwordHash || user.password || "");
        const valid = verifyPassword(password, storedHash);
        if (!valid) {
            res.status(401).json({ error: "Email yoki parol noto'g'ri" });
            return;
        }

        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        if (adminEmail && email === adminEmail && user.role !== "admin") {
            user.role = "admin";
            user.plan = "ultra";
            await user.save();
        }

        await syncExpiredPlan(user);

        const role: "user" | "admin" = user.role === "admin" ? "admin" : "user";
        const token = signToken({
            id: String(user._id),
            role,
        });

        res.json({
            token,
            user: buildUserPayload(user),
        });
    } catch (err) {
        console.error("Login xatosi:", err);
        res.status(500).json({ error: "Kirishda xatolik yuz berdi" });
    }
});

// Joriy foydalanuvchi: GET /api/auth/me
router.get("/me", requireAuth, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: "Avtorizatsiya talab qilinadi" });
            return;
        }

        const user: any = await User.findById(userId);
        if (!user) {
            res.status(404).json({ error: "Foydalanuvchi topilmadi" });
            return;
        }

        await syncExpiredPlan(user);

        res.json({
            user: buildUserPayload(user),
        });
    } catch (err) {
        console.error("Get me xatosi:", err);
        res.status(500).json({ error: "Foydalanuvchi ma'lumotini olishda xato" });
    }
});

export default router;