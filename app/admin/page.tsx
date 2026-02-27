"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
    new:         { label: "Новий",     color: "#a78bfa", bg: "rgba(167,139,250,.12)" },
    in_progress: { label: "В роботі",  color: "#60a5fa", bg: "rgba(96,165,250,.12)"  },
    done:        { label: "Виконано",  color: "#4ade80", bg: "rgba(74,222,128,.12)"  },
    rejected:    { label: "Відхилено", color: "#f87171", bg: "rgba(248,113,113,.12)" },
};

const PROJECT_TYPES = [
    { v: "landing",   l: "Лендінг"      },
    { v: "corporate", l: "Корп. сайт"   },
    { v: "ecommerce", l: "Магазин"      },
    { v: "portfolio", l: "Портфоліо"    },
    { v: "blog",      l: "Блог"         },
    { v: "webapp",    l: "Веб-додаток"  },
];

const DESIGN_STYLES = [
    { v: "minimalist", l: "Мінімалізм"    },
    { v: "modern",     l: "Сучасний"      },
    { v: "corporate",  l: "Корпоративний" },
    { v: "creative",   l: "Креативний"    },
    { v: "luxury",     l: "Преміум"       },
    { v: "playful",    l: "Яскравий"      },
];

const BUDGET_OPTIONS = [
    { v: "under_500",   l: "До $500"     },
    { v: "500_1500",    l: "$500–$1.5k"  },
    { v: "1500_5000",   l: "$1.5k–$5k"  },
    { v: "5000_15000",  l: "$5k–$15k"   },
    { v: "over_15000",  l: "$15k+"       },
    { v: "discuss",     l: "Обговорити"  },
];

const DEADLINE_OPTIONS = [
    { v: "2weeks",   l: "2 тижні"   },
    { v: "1month",   l: "1 місяць"  },
    { v: "2months",  l: "2 місяці"  },
    { v: "3months",  l: "3 місяці"  },
    { v: "flexible", l: "Гнучко"    },
];

const PRIORITY_OPTIONS = [
    { v: "speed",   l: "Швидкість" },
    { v: "quality", l: "Якість"    },
    { v: "price",   l: "Ціна"      },
    { v: "balance", l: "Баланс"    },
];

const CMS_OPTIONS = [
    { v: "yes",   l: "Так"        },
    { v: "no",    l: "Ні"         },
    { v: "maybe", l: "Порадьте"   },
];

const CONTENT_OPTIONS = [
    { v: "ready",     l: "Весь готовий"       },
    { v: "partial",   l: "Частково"           },
    { v: "need_help", l: "Потрібна допомога"  },
    { v: "nothing",   l: "Нічого немає"       },
];

const PROJECT_TYPE_MAP: Record<string, string> = Object.fromEntries(PROJECT_TYPES.map(p => [p.v, p.l]));
const BUDGET_MAP: Record<string, string>       = Object.fromEntries(BUDGET_OPTIONS.map(b => [b.v, b.l]));

interface Brief {
    _id: string;
    clientName: string; clientEmail: string; clientPhone: string; companyName: string;
    projectType: string; projectName: string; projectGoal: string; targetAudience: string;
    designStyle: string; colorPreferences: string; exampleSites: string; contentReady: string;
    cmsNeeded: string; integrations: string; languages: string;
    budgetRange: string; deadline: string; priority: string;
    competitors: string; specialRequirements: string; howFound: string;
    status: string; adminNotes: string;
    createdAt: string;
}

function FLabel({ children }: { children: React.ReactNode }) {
    return <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>{children}</label>;
}

function FInput({ value, onChange, placeholder, type = "text" }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
    return (
        <input
            type={type} value={value} placeholder={placeholder}
            onChange={e => onChange(e.target.value)}
            style={fi}
        />
    );
}

function FTextarea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
    return (
        <textarea
            value={value} placeholder={placeholder} rows={rows}
            onChange={e => onChange(e.target.value)}
            style={{ ...fi, resize: "vertical" }}
        />
    );
}

function FPills({ options, value, onChange }: { options: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {options.map(o => (
                <button key={o.v} type="button" onClick={() => onChange(o.v)} style={{
                    padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: "pointer",
                    background: value === o.v ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b",
                    color: value === o.v ? "#fff" : "#94a3b8",
                    border: `1.5px solid ${value === o.v ? "transparent" : "#334155"}`,
                    transition: "all .15s",
                }}>{o.l}</button>
            ))}
        </div>
    );
}

const fi: React.CSSProperties = {
    width: "100%", background: "#1e293b", border: "1.5px solid #334155",
    borderRadius: 10, padding: "10px 14px", color: "#e2e8f0",
    fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};

function FGroup({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 18 }}>
            <FLabel>{label}</FLabel>
            {children}
        </div>
    );
}

function EditModal({ brief, onClose, onSave }: { brief: Brief; onClose: () => void; onSave: (data: Partial<Brief>) => Promise<void> }) {
    const [form, setForm] = useState<Partial<Brief>>({ ...brief });
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState(0);

    const set = (k: keyof Brief) => (v: string) => setForm(p => ({ ...p, [k]: v }));

    const tabs = ["👤 Контакти", "💡 Проект", "🎨 Дизайн", "⚙️ Технічне", "💰 Бюджет", "✨ Додатково"];

    const handleSave = async () => {
        setSaving(true);
        await onSave(form);
        setSaving(false);
    };

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,.7)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div style={{
                background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 20,
                width: "100%", maxWidth: 680, maxHeight: "90vh",
                display: "flex", flexDirection: "column", overflow: "hidden",
                boxShadow: "0 25px 80px rgba(0,0,0,.6)",
            }}>
                <div style={{ padding: "20px 24px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#f1f5f9" }}>✏️ Редагування брифу</h2>
                        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#475569" }}>{brief.clientName} — {brief.clientEmail}</p>
                    </div>
                    <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#475569", fontSize: 24, cursor: "pointer", lineHeight: 1, padding: 4 }}>×</button>
                </div>

                <div style={{ display: "flex", gap: 4, padding: "12px 24px 0", borderBottom: "1px solid #1e293b", overflowX: "auto" }}>
                    {tabs.map((t, i) => (
                        <button key={i} onClick={() => setTab(i)} style={{
                            padding: "8px 14px", borderRadius: "8px 8px 0 0", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", whiteSpace: "nowrap", border: "none",
                            background: tab === i ? "#1e293b" : "transparent",
                            color: tab === i ? "#a78bfa" : "#475569",
                            borderBottom: tab === i ? "2px solid #8b5cf6" : "2px solid transparent",
                            transition: "all .15s",
                        }}>{t}</button>
                    ))}
                </div>

                <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>

                    {tab === 0 && (
                        <>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                                <FGroup label="Ім'я клієнта">
                                    <FInput value={form.clientName || ""} onChange={set("clientName")} placeholder="Іван Петренко" />
                                </FGroup>
                                <FGroup label="Компанія">
                                    <FInput value={form.companyName || ""} onChange={set("companyName")} placeholder="ТОВ Компанія" />
                                </FGroup>
                            </div>
                            <FGroup label="Email">
                                <FInput type="email" value={form.clientEmail || ""} onChange={set("clientEmail")} placeholder="ivan@company.com" />
                            </FGroup>
                            <FGroup label="Телефон">
                                <FInput type="tel" value={form.clientPhone || ""} onChange={set("clientPhone")} placeholder="+380 67 000 0000" />
                            </FGroup>
                        </>
                    )}

                    {tab === 1 && (
                        <>
                            <FGroup label="Тип проекту">
                                <FPills options={PROJECT_TYPES} value={form.projectType || ""} onChange={set("projectType")} />
                            </FGroup>
                            <FGroup label="Назва проекту">
                                <FInput value={form.projectName || ""} onChange={set("projectName")} placeholder="Назва сайту або проекту" />
                            </FGroup>
                            <FGroup label="Мета проекту">
                                <FTextarea value={form.projectGoal || ""} onChange={set("projectGoal")} placeholder="Що повинен робити сайт?" />
                            </FGroup>
                            <FGroup label="Цільова аудиторія">
                                <FTextarea value={form.targetAudience || ""} onChange={set("targetAudience")} placeholder="Вік, інтереси, потреби клієнтів..." />
                            </FGroup>
                        </>
                    )}

                    {tab === 2 && (
                        <>
                            <FGroup label="Стиль дизайну">
                                <FPills options={DESIGN_STYLES} value={form.designStyle || ""} onChange={set("designStyle")} />
                            </FGroup>
                            <FGroup label="Кольорові переваги">
                                <FInput value={form.colorPreferences || ""} onChange={set("colorPreferences")} placeholder="Темно-синій + золотий, є брендбук..." />
                            </FGroup>
                            <FGroup label="Приклади сайтів">
                                <FTextarea value={form.exampleSites || ""} onChange={set("exampleSites")} placeholder="https://example.com..." rows={2} />
                            </FGroup>
                            <FGroup label="Готовність контенту">
                                <FPills options={CONTENT_OPTIONS} value={form.contentReady || ""} onChange={set("contentReady")} />
                            </FGroup>
                        </>
                    )}

                    {tab === 3 && (
                        <>
                            <FGroup label="Потрібна CMS?">
                                <FPills options={CMS_OPTIONS} value={form.cmsNeeded || ""} onChange={set("cmsNeeded")} />
                            </FGroup>
                            <FGroup label="Інтеграції">
                                <FInput value={form.integrations || ""} onChange={set("integrations")} placeholder="Оплата, CRM, Maps, Analytics..." />
                            </FGroup>
                            <FGroup label="Мови сайту">
                                <FInput value={form.languages || ""} onChange={set("languages")} placeholder="Українська, Англійська..." />
                            </FGroup>
                        </>
                    )}

                    {tab === 4 && (
                        <>
                            <FGroup label="Бюджет">
                                <FPills options={BUDGET_OPTIONS} value={form.budgetRange || ""} onChange={set("budgetRange")} />
                            </FGroup>
                            <FGroup label="Дедлайн">
                                <FPills options={DEADLINE_OPTIONS} value={form.deadline || ""} onChange={set("deadline")} />
                            </FGroup>
                            <FGroup label="Пріоритет">
                                <FPills options={PRIORITY_OPTIONS} value={form.priority || ""} onChange={set("priority")} />
                            </FGroup>
                        </>
                    )}

                    {tab === 5 && (
                        <>
                            <FGroup label="Конкуренти">
                                <FTextarea value={form.competitors || ""} onChange={set("competitors")} placeholder="Сайти конкурентів..." rows={2} />
                            </FGroup>
                            <FGroup label="Особливі вимоги">
                                <FTextarea value={form.specialRequirements || ""} onChange={set("specialRequirements")} placeholder="Будь-які додаткові побажання..." />
                            </FGroup>
                            <FGroup label="Як дізнались">
                                <FInput value={form.howFound || ""} onChange={set("howFound")} placeholder="Google, рекомендація..." />
                            </FGroup>
                            <FGroup label="Статус">
                                <select value={form.status || "new"} onChange={e => set("status")(e.target.value)} style={fi}>
                                    <option value="new">🆕 Новий</option>
                                    <option value="in_progress">⚡ В роботі</option>
                                    <option value="done">✅ Виконано</option>
                                    <option value="rejected">❌ Відхилено</option>
                                </select>
                            </FGroup>
                            <FGroup label="Нотатки адміна">
                                <FTextarea value={form.adminNotes || ""} onChange={set("adminNotes")} placeholder="Внутрішні нотатки..." />
                            </FGroup>
                        </>
                    )}
                </div>

                <div style={{ padding: "16px 24px", borderTop: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                        {tab > 0 && (
                            <button onClick={() => setTab(t => t - 1)} style={{ padding: "10px 18px", background: "transparent", border: "1.5px solid #334155", borderRadius: 10, color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                                ← Назад
                            </button>
                        )}
                        {tab < tabs.length - 1 && (
                            <button onClick={() => setTab(t => t + 1)} style={{ padding: "10px 18px", background: "#1e293b", border: "1.5px solid #334155", borderRadius: 10, color: "#94a3b8", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                                Далі →
                            </button>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                        <button onClick={onClose} style={{ padding: "10px 20px", background: "transparent", border: "1.5px solid #334155", borderRadius: 10, color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                            Скасувати
                        </button>
                        <button onClick={handleSave} disabled={saving} style={{
                            padding: "10px 24px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                            border: "none", borderRadius: 10, color: "#fff", fontSize: 13,
                            fontWeight: 700, cursor: saving ? "not-allowed" : "pointer",
                            opacity: saving ? .6 : 1, fontFamily: "inherit",
                            boxShadow: "0 4px 14px rgba(99,102,241,.35)",
                        }}>
                            {saving ? "⏳ Збереження..." : "💾 Зберегти зміни"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function AdminPage() {
    const router = useRouter();
    const [briefs, setBriefs]         = useState<Brief[]>([]);
    const [filter, setFilter]         = useState("all");
    const [selected, setSelected]     = useState<Brief | null>(null);
    const [editNotes, setEditNotes]   = useState("");
    const [editStatus, setEditStatus] = useState("");
    const [loading, setLoading]       = useState(true);
    const [saving, setSaving]         = useState(false);
    const [editModal, setEditModal]   = useState<Brief | null>(null);
    const [toast, setToast]           = useState<{ msg: string; ok: boolean } | null>(null);

    const getToken = () =>
        typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";

    const showToast = (msg: string, ok = true) => {
        setToast({ msg, ok });
        setTimeout(() => setToast(null), 3000);
    };

    const stats = {
        total:       briefs.length,
        new:         briefs.filter(b => b.status === "new").length,
        in_progress: briefs.filter(b => b.status === "in_progress").length,
        done:        briefs.filter(b => b.status === "done").length,
        rejected:    briefs.filter(b => b.status === "rejected").length,
    };

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/brief/all", {
                headers: { Authorization: `Bearer ${getToken()}` },
            });
            if (res.status === 401) { router.push("/login"); return; }
            const json = await res.json();
            setBriefs(Array.isArray(json) ? json : []);
        } catch {
            router.push("/login");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => { load(); }, [load]);

    const open = (b: Brief) => {
        setSelected(b);
        setEditNotes(b.adminNotes || "");
        setEditStatus(b.status || "new");
    };

    const saveQuick = async () => {
        if (!selected) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/brief/${selected._id}/edit`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
                body: JSON.stringify({ status: editStatus, adminNotes: editNotes }),
            });
            const data = await res.json();
            if (res.ok) {
                setSelected(data);
                setBriefs(prev => prev.map(b => b._id === data._id ? data : b));
                showToast("✅ Збережено!");
            } else {
                showToast(`❌ Помилка: ${data.error}`, false);
            }
        } catch {
            showToast("❌ Помилка з'єднання", false);
        } finally {
            setSaving(false);
        }
    };

    const saveFullEdit = async (formData: Partial<Brief>) => {
        if (!editModal) return;
        try {
            const res = await fetch(`/api/brief/${editModal._id}/edit`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (res.ok) {
                setBriefs(prev => prev.map(b => b._id === data._id ? data : b));
                if (selected?._id === data._id) {
                    setSelected(data);
                    setEditNotes(data.adminNotes || "");
                    setEditStatus(data.status || "new");
                }
                setEditModal(null);
                showToast("✅ Бриф оновлено!");
            } else {
                showToast(`❌ Помилка: ${data.error}`, false);
            }
        } catch {
            showToast("❌ Помилка з'єднання", false);
        }
    };

    const del = async (id: string) => {
        if (!confirm("Видалити цей бриф? Цю дію не можна скасувати.")) return;
        try {
            const res = await fetch(`/api/brief/${id}/delete`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (res.ok) {
                setSelected(null);
                setBriefs(prev => prev.filter(b => b._id !== id));
                showToast("🗑️ Бриф видалено");
            } else {
                showToast(`❌ Помилка: ${data.error}`, false);
            }
        } catch {
            showToast("❌ Помилка з'єднання", false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        router.push("/login");
    };

    const safeList = Array.isArray(briefs) ? briefs : [];
    const filtered = filter === "all" ? safeList : safeList.filter(b => b.status === filter);
    const fmt = (d: string) =>
        new Date(d).toLocaleDateString("uk", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });

    return (
        <div style={{ minHeight: "100vh", background: "#020817", fontFamily: "'Inter',-apple-system,sans-serif", color: "#e2e8f0" }}>

            {toast && (
                <div style={{
                    position: "fixed", top: 20, right: 20, zIndex: 9999,
                    background: toast.ok ? "rgba(74,222,128,.15)" : "rgba(248,113,113,.15)",
                    border: `1px solid ${toast.ok ? "rgba(74,222,128,.35)" : "rgba(248,113,113,.35)"}`,
                    borderRadius: 12, padding: "12px 20px", fontSize: 14, fontWeight: 600,
                    color: toast.ok ? "#4ade80" : "#f87171",
                    boxShadow: "0 8px 30px rgba(0,0,0,.4)",
                    animation: "fadeIn .2s ease",
                }}>
                    {toast.msg}
                </div>
            )}

            {editModal && (
                <EditModal
                    brief={editModal}
                    onClose={() => setEditModal(null)}
                    onSave={saveFullEdit}
                />
            )}

            <nav style={{
                background: "#0f172a", borderBottom: "1px solid #1e293b",
                padding: "0 32px", display: "flex", alignItems: "center",
                justifyContent: "space-between", height: 60,
                position: "sticky", top: 0, zIndex: 20,
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 22 }}>📋</span>
                    <span style={{ fontWeight: 800, fontSize: 17, color: "#f1f5f9" }}>Brief Admin</span>
                    <span style={{ width: 1, height: 20, background: "#1e293b" }} />
                    <span style={{ fontSize: 13, color: "#475569" }}>Панель управління</span>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <a href="/brief" target="_blank" style={{
                        fontSize: 13, color: "#6366f1", textDecoration: "none",
                        padding: "7px 14px", border: "1px solid rgba(99,102,241,.3)", borderRadius: 8,
                    }}>↗ Форма брифу</a>
                    <button onClick={logout} style={{
                        background: "transparent", border: "1px solid #1e293b",
                        borderRadius: 8, padding: "7px 14px", color: "#64748b", fontSize: 13, cursor: "pointer",
                    }}>Вийти</button>
                </div>
            </nav>

            <div style={{ padding: "28px 32px", maxWidth: 1400, margin: "0 auto" }}>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 16, marginBottom: 28 }}>
                    {[
                        { label: "Всього",    val: stats.total,       icon: "📋", color: "#8b5cf6" },
                        { label: "Нових",     val: stats.new,         icon: "🆕", color: "#a78bfa" },
                        { label: "В роботі",  val: stats.in_progress, icon: "⚡", color: "#60a5fa" },
                        { label: "Виконано",  val: stats.done,        icon: "✅", color: "#4ade80" },
                        { label: "Відхилено", val: stats.rejected,    icon: "❌", color: "#f87171" },
                    ].map(s => (
                        <div key={s.label} style={{ background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 14, padding: "18px 20px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                                <span>{s.icon}</span>
                                <span style={{ fontSize: 11, color: "#475569", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</span>
                            </div>
                            <div style={{ fontSize: 32, fontWeight: 800, color: s.color }}>{s.val}</div>
                        </div>
                    ))}
                </div>

                <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                    {[["all","Всі"],["new","Нові"],["in_progress","В роботі"],["done","Виконані"],["rejected","Відхилені"]].map(([v, l]) => (
                        <button key={v} onClick={() => setFilter(v)} style={{
                            padding: "8px 16px", borderRadius: 8, fontSize: 13, cursor: "pointer",
                            background: filter === v ? "rgba(99,102,241,.15)" : "transparent",
                            border: `1px solid ${filter === v ? "rgba(99,102,241,.35)" : "#1e293b"}`,
                            color: filter === v ? "#8b5cf6" : "#64748b",
                            fontWeight: filter === v ? 700 : 400, transition: "all .15s",
                        }}>{l}</button>
                    ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 400px" : "1fr", gap: 20 }}>

                    <div>
                        {loading ? (
                            <div style={{ textAlign: "center", padding: 60, color: "#475569" }}>Завантаження...</div>
                        ) : filtered.length === 0 ? (
                            <div style={{ textAlign: "center", padding: 60, color: "#475569", background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 14 }}>
                                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                                <p>Брифів не знайдено</p>
                            </div>
                        ) : (
                            <div style={{ background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 14, overflow: "hidden" }}>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px 130px 110px", gap: 12, padding: "12px 20px", borderBottom: "1px solid #1e293b", background: "#0a1020" }}>
                                    {["Клієнт","Тип","Бюджет","Дата","Статус"].map(h => (
                                        <span key={h} style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</span>
                                    ))}
                                </div>

                                {filtered.map((b, i) => {
                                    const s = STATUS[b.status] || STATUS.new;
                                    const isActive = selected?._id === b._id;
                                    return (
                                        <div key={b._id} onClick={() => open(b)} style={{
                                            display: "grid", gridTemplateColumns: "1fr 120px 120px 130px 110px",
                                            gap: 12, padding: "14px 20px", cursor: "pointer",
                                            borderBottom: i < filtered.length - 1 ? "1px solid #1e293b" : "none",
                                            background: isActive ? "rgba(99,102,241,.06)" : "transparent",
                                            transition: "background .15s",
                                        }}
                                             onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "#0d1829"; }}
                                             onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = isActive ? "rgba(99,102,241,.06)" : "transparent"; }}
                                        >
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 14, color: "#f1f5f9", marginBottom: 2 }}>{b.clientName}</div>
                                                <div style={{ fontSize: 12, color: "#475569" }}>{b.clientEmail}</div>
                                            </div>
                                            <div style={{ fontSize: 13, color: "#94a3b8", display: "flex", alignItems: "center" }}>{PROJECT_TYPE_MAP[b.projectType] || b.projectType || "—"}</div>
                                            <div style={{ fontSize: 13, color: "#94a3b8", display: "flex", alignItems: "center" }}>{BUDGET_MAP[b.budgetRange] || b.budgetRange || "—"}</div>
                                            <div style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center" }}>{fmt(b.createdAt)}</div>
                                            <div style={{ display: "flex", alignItems: "center" }}>
                                                <span style={{ padding: "4px 10px", borderRadius: 6, background: s.bg, color: s.color, fontSize: 11, fontWeight: 700 }}>{s.label}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {selected && (
                        <div style={{ background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 14, position: "sticky", top: 76, maxHeight: "calc(100vh - 96px)", overflowY: "auto" }}>
                            <div style={{ padding: "16px 20px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Деталі брифу</h3>
                                <button onClick={() => setSelected(null)} style={{ background: "transparent", border: "none", color: "#475569", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
                            </div>

                            <div style={{ padding: 20 }}>
                                <Sec title="👤 Контакти">
                                    <Row l="Ім'я"     v={selected.clientName}  />
                                    <Row l="Email"    v={selected.clientEmail} />
                                    <Row l="Телефон"  v={selected.clientPhone} />
                                    <Row l="Компанія" v={selected.companyName} />
                                </Sec>
                                <Sec title="💡 Проект">
                                    <Row l="Тип"       v={PROJECT_TYPE_MAP[selected.projectType] || selected.projectType} />
                                    <Row l="Назва"     v={selected.projectName}    />
                                    <Row l="Мета"      v={selected.projectGoal}    />
                                    <Row l="Аудиторія" v={selected.targetAudience} />
                                </Sec>
                                <Sec title="🎨 Дизайн">
                                    <Row l="Стиль"    v={selected.designStyle}      />
                                    <Row l="Кольори"  v={selected.colorPreferences} />
                                    <Row l="Приклади" v={selected.exampleSites}     />
                                    <Row l="Контент"  v={selected.contentReady}     />
                                </Sec>
                                <Sec title="⚙️ Технічне">
                                    <Row l="CMS"        v={selected.cmsNeeded}    />
                                    <Row l="Інтеграції" v={selected.integrations} />
                                    <Row l="Мови"       v={selected.languages}    />
                                </Sec>
                                <Sec title="💰 Умови">
                                    <Row l="Бюджет"    v={BUDGET_MAP[selected.budgetRange] || selected.budgetRange} />
                                    <Row l="Дедлайн"   v={selected.deadline}  />
                                    <Row l="Пріоритет" v={selected.priority}  />
                                </Sec>
                                {(selected.competitors || selected.specialRequirements || selected.howFound) && (
                                    <Sec title="✨ Додатково">
                                        <Row l="Конкуренти" v={selected.competitors}         />
                                        <Row l="Побажання"  v={selected.specialRequirements} />
                                        <Row l="Дізнались"  v={selected.howFound}            />
                                    </Sec>
                                )}

                                <button
                                    onClick={() => setEditModal(selected)}
                                    style={{
                                        width: "100%", padding: "11px", marginBottom: 16,
                                        background: "rgba(99,102,241,.1)", border: "1.5px solid rgba(99,102,241,.3)",
                                        borderRadius: 10, color: "#a78bfa", fontSize: 13, fontWeight: 700,
                                        cursor: "pointer", fontFamily: "inherit", transition: "all .15s",
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(99,102,241,.18)")}
                                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(99,102,241,.1)")}
                                >
                                    ✏️ Редагувати всі поля
                                </button>

                                <div style={{ borderTop: "1px solid #1e293b", paddingTop: 16 }}>
                                    <p style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
                                        ⚡ Швидке управління
                                    </p>

                                    <label style={lbl}>Статус</label>
                                    <select value={editStatus} onChange={e => setEditStatus(e.target.value)} style={{ ...inp, marginBottom: 12 }}>
                                        <option value="new">🆕 Новий</option>
                                        <option value="in_progress">⚡ В роботі</option>
                                        <option value="done">✅ Виконано</option>
                                        <option value="rejected">❌ Відхилено</option>
                                    </select>

                                    <label style={lbl}>Нотатки</label>
                                    <textarea
                                        value={editNotes}
                                        onChange={e => setEditNotes(e.target.value)}
                                        placeholder="Внутрішні нотатки..."
                                        rows={3}
                                        style={{ ...inp, resize: "vertical", marginBottom: 14 }}
                                    />

                                    <div style={{ display: "flex", gap: 8 }}>
                                        <button onClick={saveQuick} disabled={saving} style={{
                                            flex: 1, background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                                            color: "#fff", border: "none", borderRadius: 10, padding: 11,
                                            fontSize: 13, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer",
                                            fontFamily: "inherit", opacity: saving ? .6 : 1,
                                        }}>
                                            {saving ? "⏳" : "💾 Зберегти"}
                                        </button>
                                        <button onClick={() => del(selected._id)} style={{
                                            padding: "11px 16px", background: "rgba(239,68,68,.1)",
                                            border: "1px solid rgba(239,68,68,.25)", borderRadius: 10,
                                            color: "#f87171", cursor: "pointer", fontSize: 16,
                                        }} title="Видалити">🗑️</button>
                                    </div>
                                </div>

                                <p style={{ fontSize: 11, color: "#334155", marginTop: 16, textAlign: "center" }}>
                                    Отримано: {fmt(selected.createdAt)}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(-8px) } to { opacity:1; transform:translateY(0) } }
        select option { background: #1e293b; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
      `}</style>
        </div>
    );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 7 }}>{title}</p>
            <div style={{ background: "#1e293b", borderRadius: 10, overflow: "hidden" }}>{children}</div>
        </div>
    );
}

function Row({ l, v }: { l: string; v?: string }) {
    if (!v) return null;
    return (
        <div style={{ display: "grid", gridTemplateColumns: "86px 1fr", gap: 8, padding: "7px 12px", borderBottom: "1px solid #334155" }}>
            <span style={{ fontSize: 11, color: "#475569" }}>{l}</span>
            <span style={{ fontSize: 12, color: "#cbd5e1", wordBreak: "break-word", lineHeight: 1.5 }}>{v}</span>
        </div>
    );
}

const lbl: React.CSSProperties = {
    display: "block", fontSize: 11, fontWeight: 700, color: "#475569",
    textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6,
};

const inp: React.CSSProperties = {
    width: "100%", background: "#1e293b", border: "1.5px solid #334155",
    borderRadius: 10, padding: "10px 14px", color: "#e2e8f0",
    fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};