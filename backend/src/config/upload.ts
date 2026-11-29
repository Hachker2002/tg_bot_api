import multer from "multer";
import path from "path";
import type { Request } from "express";
import { TARIFF_RULES } from "../config/tariffs"; // import yo'lini loyihangizga moslang

const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB fallback

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, path.join(process.cwd(), "uploads"));
    },
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
        cb(null, uniqueName);
    },
});

function resolvePlanFromReq(req: Request): "free" | "pro" | "ultra" {
    const anyReq = req as any;
    const rawPlan = String(anyReq?.user?.plan || "free").trim().toLowerCase();
    if (rawPlan === "ultra" || rawPlan === "vip") return "ultra";
    if (rawPlan === "pro") return "pro";
    return "free";
}

export function getMaxFileSizeBytesByPlan(plan: "free" | "pro" | "ultra"): number {
    const rule: any = TARIFF_RULES?.[plan];
    if (plan === "ultra") {
        // Ultra tarifda cheklov yo'q (masalan, 50 MB yoki cheksizga yaqin katta qiymat)
        return Number(rule?.maxFileSizeBytes) || 50 * 1024 * 1024;
    }
    if (typeof rule?.maxFileSizeBytes === "number" && rule.maxFileSizeBytes > 0) {
        return rule.maxFileSizeBytes;
    }
    if (typeof rule?.maxFileSizeMb === "number" && rule.maxFileSizeMb > 0) {
        return rule.maxFileSizeMb * 1024 * 1024;
    }
    return DEFAULT_MAX_FILE_SIZE_BYTES;
}

export function createUploadImageForRequest(req: Request) {
    const plan = resolvePlanFromReq(req);
    const maxFileSize = getMaxFileSizeBytesByPlan(plan);
    const maxFiles = TARIFF_RULES?.[plan]?.maxImages ?? 10;

    return multer({
        storage,
        limits: {
            fileSize: maxFileSize,
            ...(plan !== "ultra" ? { files: maxFiles } : {}),
        },
    });
}

// Mavjud importlar buzilmasligi uchun standart eksport:
export const uploadImage = multer({
    storage,
    limits: { fileSize: DEFAULT_MAX_FILE_SIZE_BYTES },
});