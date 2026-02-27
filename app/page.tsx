"use client";

import { useState } from "react";

interface FormData {
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    companyName: string;
    projectType: string;
    projectName: string;
    projectGoal: string;
    targetAudience: string;
    designStyle: string;
    colorPreferences: string;
    exampleSites: string;
    contentReady: string;
    cmsNeeded: string;
    integrations: string[];
    languages: string[];
    budgetRange: string;
    deadline: string;
    priority: string;
    competitors: string;
    specialRequirements: string;
    howFound: string;
}

const INIT: FormData = {
    clientName: "", clientEmail: "", clientPhone: "", companyName: "",
    projectType: "", projectName: "", projectGoal: "", targetAudience: "",
    designStyle: "", colorPreferences: "", exampleSites: "", contentReady: "",
    cmsNeeded: "", integrations: [], languages: [],
    budgetRange: "", deadline: "", priority: "",
    competitors: "", specialRequirements: "", howFound: "",
};

const STEPS = [
    { id: 1, label: "Контакти",  icon: "👤" },
    { id: 2, label: "Проект",    icon: "💡" },
    { id: 3, label: "Дизайн",   icon: "🎨" },
    { id: 4, label: "Технічне", icon: "⚙️" },
    { id: 5, label: "Бюджет",   icon: "💰" },
    { id: 6, label: "Фінал",    icon: "✨" },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#94a3b8", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</label>
            {children}
            {hint && <p style={{ fontSize: 12, color: "#475569", marginTop: 5 }}>{hint}</p>}
        </div>
    );
}

function Input({ value, onChange, placeholder, type = "text" }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
    return (
        <input
            type={type}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            style={inputStyle}
        />
    );
}

function Textarea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            rows={3}
            style={{ ...inputStyle, resize: "vertical", minHeight: 90 }}
        />
    );
}

function Pills({ options, value, onChange }: { options: { v: string; l: string; icon?: string }[]; value: string; onChange: (v: string) => void }) {
    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {options.map(o => (
                <button key={o.v} type="button" onClick={() => onChange(o.v)} style={{
                    padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 500,
                    cursor: "pointer", transition: "all .15s",
                    background: value === o.v ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b",
                    color: value === o.v ? "#fff" : "#94a3b8",
                    border: `1.5px solid ${value === o.v ? "transparent" : "#334155"}`,
                    boxShadow: value === o.v ? "0 4px 14px rgba(99,102,241,.35)" : "none",
                }}>
                    {o.icon && <span style={{ marginRight: 5 }}>{o.icon}</span>}{o.l}
                </button>
            ))}
        </div>
    );
}

function MultiPills({ options, values, onToggle }: { options: { v: string; l: string; icon?: string }[]; values: string[]; onToggle: (v: string) => void }) {
    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {options.map(o => {
                const on = values.includes(o.v);
                return (
                    <button key={o.v} type="button" onClick={() => onToggle(o.v)} style={{
                        padding: "9px 16px", borderRadius: 10, fontSize: 13, fontWeight: 500,
                        cursor: "pointer", transition: "all .15s",
                        background: on ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b",
                        color: on ? "#fff" : "#94a3b8",
                        border: `1.5px solid ${on ? "transparent" : "#334155"}`,
                        boxShadow: on ? "0 4px 14px rgba(99,102,241,.35)" : "none",
                    }}>
                        {o.icon && <span style={{ marginRight: 5 }}>{o.icon}</span>}{o.l}
                    </button>
                );
            })}
        </div>
    );
}

const inputStyle: React.CSSProperties = {
    width: "100%", background: "#1e293b", border: "1.5px solid #334155",
    borderRadius: 10, padding: "11px 15px", color: "#e2e8f0",
    fontSize: 14, outline: "none", boxSizing: "border-box",
    fontFamily: "inherit", transition: "border-color .2s",
};

export default function BriefPage() {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<FormData>(INIT);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [err, setErr] = useState("");

    const set = (k: keyof FormData) => (v: any) => setData(p => ({ ...p, [k]: v }));

    const toggle = (k: "integrations" | "languages") => (v: string) =>
        setData(p => ({ ...p, [k]: (p[k] as string[]).includes(v) ? (p[k] as string[]).filter(x => x !== v) : [...(p[k] as string[]), v] }));

    const progress = ((step - 1) / (STEPS.length - 1)) * 100;

    const validate = () => {
        if (step === 1 && !data.clientName.trim()) { setErr("Введіть ваше ім'я"); return false; }
        if (step === 1 && !data.clientEmail.includes("@")) { setErr("Введіть коректний email"); return false; }
        if (step === 2 && !data.projectType) { setErr("Оберіть тип проекту"); return false; }
        if (step === 2 && !data.projectGoal.trim()) { setErr("Опишіть мету проекту"); return false; }
        setErr(""); return true;
    };

    const next = () => { if (validate()) setStep(s => s + 1); };
    const prev = () => { setErr(""); setStep(s => s - 1); };

    const submit = async () => {
        setLoading(true); setErr("");
        try {
            const payload = {
                ...data,
                integrations: data.integrations.join(", "),
                languages: data.languages.join(", "),
            };
            const res = await fetch("/api/brief", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (res.ok) { setDone(true); }
            else { const d = await res.json(); setErr(d.error || "Помилка відправки"); }
        } catch { setErr("Помилка з'єднання"); }
        finally { setLoading(false); }
    };

    if (done) return (
        <div style={{ minHeight: "100vh", background: "#020817", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
            <div style={{ textAlign: "center", maxWidth: 460 }}>
                <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
                <h1 style={{ fontFamily: "Georgia, serif", fontSize: 36, fontWeight: 700, color: "#e2e8f0", marginBottom: 14 }}>Бриф надіслано!</h1>
                <p style={{ color: "#64748b", fontSize: 16, lineHeight: 1.7, marginBottom: 28 }}>
                    Дякуємо! Ми отримали ваш бриф і зв'яжемося з вами протягом <strong style={{ color: "#8b5cf6" }}>24 годин</strong>.
                </p>
                <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 22px", textAlign: "left" }}>
                    <p style={{ fontSize: 12, color: "#475569", marginBottom: 4 }}>Підтвердження на:</p>
                    <p style={{ color: "#8b5cf6", fontWeight: 600 }}>{data.clientEmail}</p>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: "100vh", background: "#020817", fontFamily: "'Inter', -apple-system, sans-serif" }}>

            <div style={{ padding: "48px 24px 32px", textAlign: "center" }}>
                <div style={{ display: "inline-block", background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.25)", borderRadius: 20, padding: "5px 15px", fontSize: 12, color: "#8b5cf6", marginBottom: 18, fontWeight: 600, letterSpacing: "0.5px" }}>
                    ЗАМОВЛЕННЯ САЙТУ
                </div>
                <h1 style={{ fontSize: "clamp(28px,5vw,50px)", fontWeight: 800, color: "#f1f5f9", lineHeight: 1.15, marginBottom: 14, letterSpacing: "-1px" }}>
                    Розкажіть про ваш проект
                </h1>
                <p style={{ color: "#64748b", fontSize: 16, maxWidth: 460, margin: "0 auto" }}>
                    Заповніть бриф — і ми підготуємо точну пропозицію для вас
                </p>
            </div>

            <div style={{ maxWidth: 660, margin: "0 auto", padding: "0 24px 28px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontSize: 13, color: "#475569" }}>Крок {step} із {STEPS.length} — {STEPS[step-1].label}</span>
                    <span style={{ fontSize: 13, color: "#8b5cf6", fontWeight: 600 }}>{Math.round(progress)}%</span>
                </div>
                <div style={{ height: 5, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#6366f1,#8b5cf6)", borderRadius: 3, transition: "width .4s ease" }} />
                </div>

                <div style={{ display: "flex", gap: 6, marginTop: 16, justifyContent: "center" }}>
                    {STEPS.map(s => (
                        <div key={s.id} style={{
                            width: step === s.id ? 28 : 10, height: 10, borderRadius: 5,
                            background: s.id < step ? "#4ade80" : s.id === step ? "#8b5cf6" : "#1e293b",
                            transition: "all .3s ease",
                        }} />
                    ))}
                </div>
            </div>

            <div style={{ maxWidth: 660, margin: "0 auto", padding: "0 24px 80px" }}>
                <div style={{ background: "#0f172a", border: "1.5px solid #1e293b", borderRadius: 20, padding: "clamp(24px,4vw,40px)" }}>

                    <div style={{ marginBottom: 28 }}>
                        <span style={{ fontSize: 30 }}>{STEPS[step-1].icon}</span>
                        <h2 style={{ fontFamily: "Georgia,serif", fontSize: 22, fontWeight: 700, color: "#f1f5f9", marginTop: 8 }}>{STEPS[step-1].label}</h2>
                    </div>

                    {step === 1 && (
                        <>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                                <Field label="Ваше ім'я *"><Input value={data.clientName} onChange={set("clientName")} placeholder="Іван Петренко" /></Field>
                                <Field label="Компанія"><Input value={data.companyName} onChange={set("companyName")} placeholder="ТОВ Компанія" /></Field>
                            </div>
                            <Field label="Email *"><Input type="email" value={data.clientEmail} onChange={set("clientEmail")} placeholder="ivan@company.com" /></Field>
                            <Field label="Телефон"><Input type="tel" value={data.clientPhone} onChange={set("clientPhone")} placeholder="+380 67 000 0000" /></Field>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <Field label="Тип проекту *">
                                <Pills value={data.projectType} onChange={set("projectType")} options={[
                                    { v: "landing", l: "Лендінг", icon: "🎯" },
                                    { v: "corporate", l: "Корп. сайт", icon: "🏢" },
                                    { v: "ecommerce", l: "Магазин", icon: "🛍️" },
                                    { v: "portfolio", l: "Портфоліо", icon: "🎨" },
                                    { v: "blog", l: "Блог", icon: "✍️" },
                                    { v: "webapp", l: "Веб-додаток", icon: "⚡" },
                                ]} />
                            </Field>
                            <Field label="Назва сайту / проекту">
                                <Input value={data.projectName} onChange={set("projectName")} placeholder="Наприклад: EcoShop або Studio Design" />
                            </Field>
                            <Field label="Головна мета *" hint="Що повинен робити сайт?">
                                <Textarea value={data.projectGoal} onChange={set("projectGoal")} placeholder="Залучати нових клієнтів, продавати товари, розповідати про компанію..." />
                            </Field>
                            <Field label="Цільова аудиторія">
                                <Textarea value={data.targetAudience} onChange={set("targetAudience")} placeholder="Вік, інтереси, проблеми ваших клієнтів..." />
                            </Field>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <Field label="Стиль дизайну">
                                <Pills value={data.designStyle} onChange={set("designStyle")} options={[
                                    { v: "minimalist", l: "Мінімалізм", icon: "⬜" },
                                    { v: "modern", l: "Сучасний", icon: "✨" },
                                    { v: "corporate", l: "Корпоративний", icon: "👔" },
                                    { v: "creative", l: "Креативний", icon: "🎭" },
                                    { v: "luxury", l: "Преміум", icon: "💎" },
                                    { v: "playful", l: "Яскравий", icon: "🌈" },
                                ]} />
                            </Field>
                            <Field label="Кольорові переваги">
                                <Input value={data.colorPreferences} onChange={set("colorPreferences")} placeholder="Темно-синій + золотий, є брендбук..." />
                            </Field>
                            <Field label="Приклади сайтів, що подобаються">
                                <Textarea value={data.exampleSites} onChange={set("exampleSites")} placeholder="https://example.com, https://example2.com..." />
                            </Field>
                            <Field label="Готовність контенту">
                                <Pills value={data.contentReady} onChange={set("contentReady")} options={[
                                    { v: "ready", l: "Весь готовий", icon: "✅" },
                                    { v: "partial", l: "Частково", icon: "🔄" },
                                    { v: "need_help", l: "Потрібна допомога", icon: "✍️" },
                                    { v: "nothing", l: "Нічого немає", icon: "📝" },
                                ]} />
                            </Field>
                        </>
                    )}

                    {step === 4 && (
                        <>
                            <Field label="Потрібна CMS (адмінпанель)?">
                                <Pills value={data.cmsNeeded} onChange={set("cmsNeeded")} options={[
                                    { v: "yes", l: "Так", icon: "✅" },
                                    { v: "no", l: "Ні", icon: "🚫" },
                                    { v: "maybe", l: "Порадьте", icon: "🤔" },
                                ]} />
                            </Field>
                            <Field label="Інтеграції" hint="Оберіть усе необхідне">
                                <MultiPills values={data.integrations} onToggle={toggle("integrations")} options={[
                                    { v: "payment", l: "Оплата онлайн", icon: "💳" },
                                    { v: "crm", l: "CRM", icon: "📊" },
                                    { v: "maps", l: "Google Maps", icon: "🗺️" },
                                    { v: "chat", l: "Онлайн-чат", icon: "💬" },
                                    { v: "analytics", l: "Analytics", icon: "📈" },
                                    { v: "social", l: "Соцмережі", icon: "📱" },
                                    { v: "email", l: "Email-розсилка", icon: "📧" },
                                    { v: "booking", l: "Бронювання", icon: "📅" },
                                ]} />
                            </Field>
                            <Field label="Мови сайту">
                                <MultiPills values={data.languages} onToggle={toggle("languages")} options={[
                                    { v: "uk", l: "Українська", icon: "🇺🇦" },
                                    { v: "en", l: "Англійська", icon: "🇬🇧" },
                                    { v: "pl", l: "Польська", icon: "🇵🇱" },
                                    { v: "de", l: "Німецька", icon: "🇩🇪" },
                                ]} />
                            </Field>
                        </>
                    )}

                    {step === 5 && (
                        <>
                            <Field label="Бюджет проекту">
                                <Pills value={data.budgetRange} onChange={set("budgetRange")} options={[
                                    { v: "under_500", l: "До $500" },
                                    { v: "500_1500", l: "$500–$1.5k" },
                                    { v: "1500_5000", l: "$1.5k–$5k" },
                                    { v: "5000_15000", l: "$5k–$15k" },
                                    { v: "over_15000", l: "$15k+" },
                                    { v: "discuss", l: "Обговоримо" },
                                ]} />
                            </Field>
                            <Field label="Бажаний дедлайн">
                                <Pills value={data.deadline} onChange={set("deadline")} options={[
                                    { v: "2weeks", l: "2 тижні", icon: "⚡" },
                                    { v: "1month", l: "1 місяць" },
                                    { v: "2months", l: "2 місяці" },
                                    { v: "3months", l: "3 місяці" },
                                    { v: "flexible", l: "Гнучко", icon: "🌊" },
                                ]} />
                            </Field>
                            <Field label="Що важливіше?">
                                <Pills value={data.priority} onChange={set("priority")} options={[
                                    { v: "speed", l: "Швидкість", icon: "⚡" },
                                    { v: "quality", l: "Якість", icon: "⭐" },
                                    { v: "price", l: "Ціна", icon: "💰" },
                                    { v: "balance", l: "Баланс", icon: "⚖️" },
                                ]} />
                            </Field>
                        </>
                    )}

                    {step === 6 && (
                        <>
                            <Field label="Конкуренти">
                                <Textarea value={data.competitors} onChange={set("competitors")} placeholder="Назви або посилання на сайти конкурентів..." />
                            </Field>
                            <Field label="Особливі вимоги">
                                <Textarea value={data.specialRequirements} onChange={set("specialRequirements")} placeholder="Будь-які додаткові побажання чи вимоги..." />
                            </Field>
                            <Field label="Як ви дізналися про нас?">
                                <Pills value={data.howFound} onChange={set("howFound")} options={[
                                    { v: "google", l: "Google", icon: "🔍" },
                                    { v: "social", l: "Соцмережі", icon: "📱" },
                                    { v: "referral", l: "Рекомендація", icon: "🤝" },
                                    { v: "ads", l: "Реклама", icon: "📢" },
                                    { v: "other", l: "Інше" },
                                ]} />
                            </Field>
                            <div style={{ background: "rgba(99,102,241,.08)", border: "1px solid rgba(99,102,241,.2)", borderRadius: 12, padding: "14px 18px", marginTop: 8 }}>
                                <p style={{ fontSize: 13, color: "#8b5cf6", fontWeight: 600, marginBottom: 3 }}>🔒 Конфіденційність</p>
                                <p style={{ fontSize: 13, color: "#475569" }}>Ваші дані захищені і використовуються лише для підготовки пропозиції.</p>
                            </div>
                        </>
                    )}

                    {err && (
                        <div style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.3)", borderRadius: 10, padding: "10px 14px", marginTop: 16 }}>
                            <p style={{ color: "#f87171", fontSize: 14 }}>⚠️ {err}</p>
                        </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32 }}>
                        {step > 1
                            ? <button type="button" onClick={prev} style={btnSecondary}>← Назад</button>
                            : <div />
                        }
                        {step < STEPS.length
                            ? <button type="button" onClick={next} style={btnPrimary}>Далі →</button>
                            : <button type="button" onClick={submit} disabled={loading} style={{ ...btnPrimary, opacity: loading ? .6 : 1 }}>
                                {loading ? "⏳ Відправка..." : "🚀 Надіслати бриф"}
                            </button>
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}

const btnPrimary: React.CSSProperties = {
    background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    color: "#fff", border: "none", borderRadius: 10,
    padding: "12px 28px", fontSize: 14, fontWeight: 700,
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: "0 4px 20px rgba(99,102,241,.4)", transition: "opacity .2s",
};

const btnSecondary: React.CSSProperties = {
    background: "transparent", color: "#64748b",
    border: "1.5px solid #1e293b", borderRadius: 10,
    padding: "12px 24px", fontSize: 14, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit", transition: "all .2s",
};