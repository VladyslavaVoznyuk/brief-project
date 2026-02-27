import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
    try {
        const { login, password } = await req.json();

        if (
            login === process.env.ADMIN_LOGIN &&
            password === process.env.ADMIN_PASSWORD
        ) {
            const token = jwt.sign(
                { role: "admin" },
                process.env.JWT_SECRET as string,
                { expiresIn: "8h" }
            );

            const response = NextResponse.json({ token });

            response.cookies.set("admin_token", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 8 * 60 * 60,
                path: "/",
            });

            return response;
        }

        return NextResponse.json(
            { error: "Невірний логін або пароль" },
            { status: 401 }
        );
    } catch {
        return NextResponse.json({ error: "Помилка сервера" }, { status: 500 });
    }
}