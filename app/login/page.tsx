"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [login, setLogin]       = useState("");
    const [password, setPassword] = useState("");
    const [error, setError]       = useState("");
    const [loading, setLoading]   = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!login || !password) { setError("Заповніть всі поля"); return; }

        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Невірні дані");
                return;
            }

            localStorage.setItem("token", data.token);
            router.push("/admin");
        } catch {
            setError("Помилка з'єднання з сервером");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: "100vh", background: "#020817",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Inter',-apple-system,sans-serif", padding: 24,
        }}>
            <div style={{ position: "fixed", top: "40%", left: "50%", transform: "translate(-50%,-50%)", width: 500, height: 500, background: "radial-gradient(circle, rgba(99,102,241,.1) 0%, transparent 70%)", pointerEvents: "none" }} />

            <div style={{ width: "100%", maxWidth: 400, position: "relative" }}>

                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: 64, height: 64, borderRadius: 18, marginBottom: 16,
                        background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                        fontSize: 28, boxShadow: "0 8px 30px rgba(99,102,241,.4)",
                    }}>🔐</div>
                    <h1 style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9", margin: 0 }}>Адмін панель</h1>
                    <p style={{ color: "#475569", fontSize: 14, marginTop: 6 }}>Введіть дані для входу</p>
                </div>

                <div style={{ background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 20, padding: 32 }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: 18 }}>
                            <label style={labelStyle}>ЛОГІН</label>
                            <input
                                style={inputStyle}
                                placeholder="admin"
                                value={login}
                                autoComplete="username"
                                onChange={e => setLogin(e.target.value)}
                            />
                        </div>

                        <div style={{ marginBottom: 24 }}>
                            <label style={labelStyle}>ПАРОЛЬ</label>
                            <input
                                style={inputStyle}
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                autoComplete="current-password"
                                onChange={e => setPassword(e.target.value)}
                            />
                        </div>

                        {error && (
                            <div style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.3)", borderRadius: 10, padding: "10px 14px", marginBottom: 18 }}>
                                <p style={{ color: "#f87171", fontSize: 14, margin: 0 }}>⚠️ {error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: "100%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                color: "#fff", border: "none", borderRadius: 12, padding: "14px",
                                fontSize: 15, fontWeight: 700, cursor: "pointer",
                                fontFamily: "inherit", opacity: loading ? .6 : 1,
                                boxShadow: "0 4px 20px rgba(99,102,241,.4)", transition: "opacity .2s",
                            }}
                        >
                            {loading ? "⏳ Перевірка..." : "Увійти →"}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: "center", color: "#1e293b", fontSize: 12, marginTop: 20 }}>
                    Protected by JWT Authentication
                </p>
            </div>
        </div>
    );
}

const labelStyle: React.CSSProperties = {
    display: "block", fontSize: 12, fontWeight: 600, color: "#64748b",
    marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.5px",
};

const inputStyle: React.CSSProperties = {
    width: "100%", background: "#1e293b", border: "1.5px solid #334155",
    borderRadius: 10, padding: "12px 15px", color: "#e2e8f0",
    fontSize: 14, outline: "none", boxSizing: "border-box",
    fontFamily: "inherit",
};