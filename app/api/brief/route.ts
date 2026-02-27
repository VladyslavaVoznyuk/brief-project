import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Brief from "@/lib/models/Brief";

export async function POST(req: Request) {
    try {
        await connectDB();
        const body = await req.json();

        if (!body.clientName || !body.clientEmail || !body.projectType || !body.projectGoal) {
            return NextResponse.json(
                { error: "Заповніть всі обов'язкові поля" },
                { status: 400 }
            );
        }

        const brief = await Brief.create(body);
        return NextResponse.json(brief, { status: 201 });
    } catch (error: any) {
        console.error("POST /api/brief error:", error);
        return NextResponse.json(
            { error: "Не вдалося зберегти бриф" },
            { status: 500 }
        );
    }
}