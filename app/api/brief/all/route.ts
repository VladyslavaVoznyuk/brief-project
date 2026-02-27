import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Brief from "@/lib/models/Brief";
import jwt from "jsonwebtoken";

export async function GET(req: Request) {
    try {
        const authHeader = req.headers.get("authorization");
        const cookieHeader = req.headers.get("cookie");

        let token: string | null = null;

        if (authHeader?.startsWith("Bearer ")) {
            token = authHeader.slice(7);
        } else if (cookieHeader) {
            const match = cookieHeader.match(/admin_token=([^;]+)/);
            if (match) token = match[1];
        }

        if (!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        jwt.verify(token, process.env.JWT_SECRET as string);

        await connectDB();
        const briefs = await Brief.find().sort({ createdAt: -1 }).lean();
        return NextResponse.json(briefs);
    } catch (error) {
        console.error("GET /api/brief/all error:", error);
        return NextResponse.json(
            { error: "Не вдалося отримати брифи" },
            { status: 500 }
        );
    }
}