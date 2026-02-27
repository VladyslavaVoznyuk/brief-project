import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Brief from "@/lib/models/Brief";
import jwt from "jsonwebtoken";

function getToken(req: Request): string | null {
    const auth = req.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) return auth.slice(7);
    const cookie = req.headers.get("cookie");
    if (cookie) {
        const match = cookie.match(/admin_token=([^;]+)/);
        if (match) return match[1];
    }
    return null;
}

export async function DELETE(
    req: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const token = getToken(req);
        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        try {
            jwt.verify(token, process.env.JWT_SECRET as string);
        } catch {
            return NextResponse.json({ error: "Недійсний токен" }, { status: 401 });
        }

        const { id } = await context.params;

        await connectDB();

        const deleted = await Brief.findByIdAndDelete(id);

        if (!deleted) {
            return NextResponse.json({ error: "Бриф не знайдено" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE /api/brief/[id]/delete error:", error);
        return NextResponse.json({ error: "Помилка видалення" }, { status: 500 });
    }
}