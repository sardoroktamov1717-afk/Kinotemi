import { useState, useEffect } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const PRODUCT_TYPES = ["Armatura", "Profil", "Truba", "Sim"];
const UNITS = { Armatura: ["Metr", "Dona"], Profil: ["Metr", "Dona"], Truba: ["Metr", "Dona"], Sim: ["Kilogramm"] };
const LOW_STOCK = 100;

// ─── STORAGE ─────────────────────────────────────────────────────────────────
// Foydalanuvchilar localStorage'da saqlanadi (artifact ichida ishlaydi)
const LS = {
  get: (key, def) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

// ─── UTILS ───────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("uz-UZ").format(Math.round(n || 0));
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now() + Math.random();

const startOf = (p) => {
  const d = new Date();
  if (p === "day") return today();
  if (p === "week") { const day = d.getDay() || 7; d.setDate(d.getDate() - day + 1); return d.toISOString().slice(0, 10); }
  if (p === "month") return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-01`;
  if (p === "year") return `${d.getFullYear()}-01-01`;
};
const inPeriod = (s, p) => s >= startOf(p);

// ─── LOGO ────────────────────────────────────────────────────────────────────
const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <rect width="100" height="100" rx="12" fill="#1a1a2e"/>
    <rect x="12" y="38" width="76" height="8" rx="2" fill="#4FC3F7"/>
    <rect x="12" y="52" width="76" height="8" rx="2" fill="#4FC3F7" opacity="0.7"/>
    <rect x="12" y="66" width="76" height="8" rx="2" fill="#4FC3F7" opacity="0.4"/>
    <rect x="20" y="18" width="8" height="28" rx="2" fill="#81D4FA"/>
    <rect x="36" y="22" width="8" height="24" rx="2" fill="#81D4FA" opacity="0.8"/>
    <rect x="56" y="18" width="8" height="28" rx="2" fill="#81D4FA"/>
    <rect x="72" y="22" width="8" height="24" rx="2" fill="#81D4FA" opacity="0.8"/>
  </svg>
);

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "system-ui, -apple-system, sans-serif", background: "#0d0d1a", minHeight: "100vh", color: "#e8eaf6" },
  sidebar: { background: "#111128", borderRight: "1px solid #1e1e3f", width: 220, minHeight: "100vh", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, zIndex: 100 },
  sidebarOverlay: { position: "fixed", inset: 0, background: "#000a", zIndex: 199 },
  sidebarMobile: { position: "fixed", top: 0, left: 0, bottom: 0, width: 260, background: "#111128", zIndex: 200, display: "flex", flexDirection: "column" },
  logo: { display: "flex", alignItems: "center", gap: 10, padding: "20px 16px", borderBottom: "1px solid #1e1e3f" },
  logoText: { fontWeight: 800, fontSize: 20, color: "#4FC3F7", letterSpacing: 2 },
  logoSub: { fontSize: 9, color: "#546e8a", letterSpacing: 1, textTransform: "uppercase" },
  navBtn: { display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", cursor: "pointer", borderRadius: 8, margin: "2px 8px", fontSize: 13, color: "#8fa8c8", border: "none", background: "none", width: "calc(100% - 16px)", textAlign: "left" },
  navActive: { background: "#1a2744", color: "#4FC3F7", fontWeight: 600 },
  main: { marginLeft: 220, padding: "24px", minHeight: "100vh" },
  mainM: { padding: "16px", minHeight: "100vh" },
  card: { background: "#13132b", border: "1px solid #1e1e3f", borderRadius: 12, padding: "20px" },
  statCard: { background: "#13132b", border: "1px solid #1e1e3f", borderRadius: 12, padding: "16px 20px" },
  h1: { fontSize: 22, fontWeight: 700, color: "#e8eaf6", marginBottom: 20 },
  h2: { fontSize: 15, fontWeight: 600, color: "#b0bcd4", marginBottom: 12 },
  lbl: { fontSize: 12, color: "#546e8a", fontWeight: 500, display: "block", marginBottom: 4 },
  inp: { background: "#0d0d1a", border: "1px solid #1e1e3f", borderRadius: 8, padding: "10px 12px", color: "#e8eaf6", fontSize: 13, width: "100%", outline: "none", boxSizing: "border-box" },
  sel: { background: "#0d0d1a", border: "1px solid #1e1e3f", borderRadius: 8, padding: "10px 12px", color: "#e8eaf6", fontSize: 13, width: "100%", outline: "none", boxSizing: "border-box" },
  btn: { background: "#1a3a6e", color: "#4FC3F7", border: "1px solid #2a4a8e", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnG: { background: "#0d2e1a", color: "#4CAF50", border: "1px solid #1a5e2a", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnR: { background: "#2e0d0d", color: "#ef5350", border: "1px solid #5e1a1a", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnSm: { background: "#1a3a6e", color: "#4FC3F7", border: "1px solid #2a4a8e", borderRadius: 6, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { background: "#0d0d1a", color: "#546e8a", fontWeight: 600, padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #1e1e3f", fontSize: 11, textTransform: "uppercase" },
  td: { padding: "10px 12px", borderBottom: "1px solid #1a1a2e", color: "#c8d4e8" },
  badge: (c) => ({ background: c + "22", color: c, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }),
  statVal: { fontSize: 20, fontWeight: 800, color: "#4FC3F7", marginTop: 4 },
  statLbl: { fontSize: 11, color: "#546e8a", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 },
  alert: (t) => ({ background: t === "ok" ? "#0d2e1a" : "#2e0d0d", border: `1px solid ${t === "ok" ? "#1a5e2a" : "#5e1a1a"}`, color: t === "ok" ? "#4CAF50" : "#ef5350", borderRadius: 8, padding: "12px 16px", fontSize: 13, marginBottom: 16 }),
};

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [lLogin, setLLogin] = useState("");
  const [lParol, setLParol] = useState("");
  const [lErr, setLErr] = useState("");
  const [rIsm, setRIsm] = useState("");
  const [rLogin, setRLogin] = useState("");
  const [rParol, setRParol] = useState("");
  const [rParol2, setRParol2] = useState("");
  const [rErr, setRErr] = useState("");
  const [rOk, setROk] = useState("");

  const doLogin = () => {
    setLErr("");
    if (!lLogin.trim() || !lParol.trim()) { setLErr("Login va parolni kiriting!"); return; }
    const users = LS.get("kt_users", []);
    const user = users.find(u => u.login === lLogin.trim() && u.parol === lParol);
    if (user) { onLogin(user); }
    else { setLErr("Login yoki parol noto'g'ri!"); }
  };

  const doRegister = () => {
    setRErr(""); setROk("");
    if (!rIsm.trim() || !rLogin.trim() || !rParol) { setRErr("Barcha maydonlarni to'ldiring!"); return; }
    if (rParol.length < 4) { setRErr("Parol kamida 4 ta belgidan iborat bo'lsin!"); return; }
    if (rParol !== rParol2) { setRErr("Parollar mos emas!"); return; }
    const users = LS.get("kt_users", []);
    if (users.find(u => u.login === rLogin.trim())) { setRErr("Bu login band! Boshqa login tanlang."); return; }
    const newUser = { id: uid(), ism: rIsm.trim(), login: rLogin.trim(), parol: rParol, rol: users.length === 0 ? "admin" : "xodim", sana: today() };
    LS.set("kt_users", [...users, newUser]);
    setROk("✅ Muvaffaqiyatli ro'yxatdan o'tdingiz! Endi kiring.");
    setRIsm(""); setRLogin(""); setRParol(""); setRParol2("");
    setTimeout(() => { setTab("login"); setROk(""); }, 2000);
  };

  return (
    <div style={{ ...S.app, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 16 }}>
      <div style={{ ...S.card, width: "100%", maxWidth: 380, textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}><Logo size={56}/></div>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#4FC3F7", letterSpacing: 3, marginBottom: 2 }}>KENOTEM</div>
        <div style={{ fontSize: 10, color: "#546e8a", letterSpacing: 2, marginBottom: 24, textTransform: "uppercase" }}>Metall Ombor & Savdo Tizimi</div>

        <div style={{ display: "flex", background: "#0d0d1a", borderRadius: 10, padding: 4, marginBottom: 24 }}>
          {[["login","Kirish"],["register","Ro'yxatdan o'tish"]].map(([v,l]) => (
            <button key={v} onClick={() => { setTab(v); setLErr(""); setRErr(""); setROk(""); }}
              style={{ flex: 1, padding: "9px 4px", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: tab === v ? "#1a3a6e" : "transparent", color: tab === v ? "#4FC3F7" : "#546e8a" }}>
              {l}
            </button>
          ))}
        </div>

        {tab === "login" ? (
          <>
            {lErr && <div style={S.alert("err")}>{lErr}</div>}
            <div style={{ textAlign: "left", marginBottom: 12 }}>
              <label style={S.lbl}>Login</label>
              <input style={S.inp} value={lLogin} onChange={e => setLLogin(e.target.value)} onKeyDown={e => e.key === "Enter" && doLogin()} placeholder="Loginingizni kiriting" />
            </div>
            <div style={{ textAlign: "left", marginBottom: 20 }}>
              <label style={S.lbl}>Parol</label>
              <input style={S.inp} type="password" value={lParol} onChange={e => setLParol(e.target.value)} onKeyDown={e => e.key === "Enter" && doLogin()} placeholder="Parolingizni kiriting" />
            </div>
            <button style={{ ...S.btn, width: "100%", padding: "12px" }} onClick={doLogin}>Kirish →</button>
            <div style={{ marginTop: 16, fontSize: 12, color: "#546e8a" }}>
              Akkauntingiz yo'qmi?{" "}
              <span style={{ color: "#4FC3F7", cursor: "pointer", fontWeight: 600 }} onClick={() => setTab("register")}>Ro'yxatdan o'ting</span>
            </div>
          </>
        ) : (
          <>
            {rErr && <div style={S.alert("err")}>{rErr}</div>}
            {rOk && <div style={S.alert("ok")}>{rOk}</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
              <div>
                <label style={S.lbl}>Ism Familiya *</label>
                <input style={S.inp} value={rIsm} onChange={e => setRIsm(e.target.value)} placeholder="Masalan: Alisher Karimov" />
              </div>
              <div>
                <label style={S.lbl}>Login * (faqat lotin harflari)</label>
                <input style={S.inp} value={rLogin} onChange={e => setRLogin(e.target.value)} placeholder="Masalan: alisher2024" />
              </div>
              <div>
                <label style={S.lbl}>Parol * (kamida 4 belgi)</label>
                <input style={S.inp} type="password" value={rParol} onChange={e => setRParol(e.target.value)} placeholder="Parol kiriting" />
              </div>
              <div>
                <label style={S.lbl}>Parolni tasdiqlang *</label>
                <input style={S.inp} type="password" value={rParol2} onChange={e => setRParol2(e.target.value)} onKeyDown={e => e.key === "Enter" && doRegister()} placeholder="Parolni qayta kiriting" />
              </div>
            </div>
            <button style={{ ...S.btnG, width: "100%", padding: "12px", marginTop: 20 }} onClick={doRegister}>Ro'yxatdan O'tish ✓</button>
            <div style={{ marginTop: 16, fontSize: 12, color: "#546e8a" }}>
              Akkauntingiz bormi?{" "}
              <span style={{ color: "#4FC3F7", cursor: "pointer", fontWeight: 600 }} onClick={() => setTab("login")}>Kiring</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "kirim",     label: "Kirim",     icon: "📦" },
  { id: "ombor",     label: "Ombor",     icon: "🏭" },
  { id: "savdo",     label: "Savdo",     icon: "💰" },
  { id: "qarz",      label: "Qarzdorlik",icon: "📋" },
  { id: "xaridor",   label: "Xaridorlar",icon: "👥" },
  { id: "hisobot",   label: "Hisobotlar",icon: "📈" },
  { id: "qidiruv",   label: "Qidiruv",   icon: "🔍" },
];

function Sidebar({ page, setPage, user, onLogout, mobile, onClose }) {
  const sStyle = mobile ? S.sidebarMobile : S.sidebar;
  return (
    <div style={sStyle}>
      <div style={S.logo}>
        <Logo size={30}/>
        <div>
          <div style={S.logoText}>KENOTEM</div>
          <div style={S.logoSub}>Metall Savdo</div>
        </div>
        {mobile && <button onClick={onClose} style={{ marginLeft: "auto", background: "none", border: "none", color: "#546e8a", fontSize: 22, cursor: "pointer" }}>✕</button>}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {NAV.map(n => (
          <button key={n.id} style={{ ...S.navBtn, ...(page === n.id ? S.navActive : {}) }}
            onClick={() => { setPage(n.id); onClose && onClose(); }}>
            <span>{n.icon}</span> {n.label}
          </button>
        ))}
      </div>
      <div style={{ padding: "12px 8px", borderTop: "1px solid #1e1e3f" }}>
        <div style={{ padding: "8px 16px", marginBottom: 6 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#c8d4e8" }}>{user?.ism}</div>
          <div style={{ fontSize: 11, color: "#546e8a" }}>{user?.rol === "admin" ? "👑 Admin" : "👤 Xodim"}</div>
        </div>
        <button style={{ ...S.navBtn, color: "#ef5350" }} onClick={onLogout}>🚪 Chiqish</button>
      </div>
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000c", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ ...S.card, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <b style={{ fontSize: 16, color: "#e8eaf6" }}>{title}</b>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#546e8a", fontSize: 20, cursor: "pointer" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── KIRIM ────────────────────────────────────────────────────────────────────
function KirimPage({ db, setDb }) {
  const e0 = { tur: "Armatura", nomi: "", olcham: "", miqdor: "", birlik: "Metr", tannarx: "", yetkazib: "", sana: today(), izoh: "" };
  const [f, setF] = useState(e0);
  const [msg, setMsg] = useState(null);

  const jami = f.miqdor && f.tannarx ? +f.miqdor * +f.tannarx : 0;

  const submit = () => {
    if (!f.nomi.trim() || !f.miqdor || !f.tannarx) { setMsg({ t: "err", m: "Nomi, miqdori va tannarxni kiriting!" }); return; }
    const kirim = { id: uid(), ...f, miqdor: +f.miqdor, tannarx: +f.tannarx, jami };
    const sk = `${f.tur}__${f.nomi}__${f.olcham}__${f.birlik}`;
    const stock = { ...db.stock };
    if (!stock[sk]) stock[sk] = { tur: f.tur, nomi: f.nomi, olcham: f.olcham, birlik: f.birlik, miqdor: 0, tannarx: 0 };
    const old = stock[sk];
    const totalM = old.miqdor + kirim.miqdor;
    stock[sk] = { ...old, miqdor: totalM, tannarx: (old.miqdor * old.tannarx + kirim.miqdor * kirim.tannarx) / totalM };
    const newDb = { ...db, kirimlar: [...db.kirimlar, kirim], stock };
    LS.set("kt_db", newDb);
    setDb(newDb);
    setF(e0);
    setMsg({ t: "ok", m: "✅ Kirim muvaffaqiyatli saqlandi!" });
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div>
      <div style={S.h1}>📦 Omborga Kirim</div>
      {msg && <div style={S.alert(msg.t)}>{msg.m}</div>}
      <div style={S.card}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><label style={S.lbl}>Mahsulot turi *</label>
            <select style={S.sel} value={f.tur} onChange={e => setF({ ...f, tur: e.target.value, birlik: UNITS[e.target.value][0] })}>
              {PRODUCT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label style={S.lbl}>Nomi *</label><input style={S.inp} value={f.nomi} onChange={e => setF({ ...f, nomi: e.target.value })} placeholder="A400, 60x60..." /></div>
          <div><label style={S.lbl}>O'lchami</label><input style={S.inp} value={f.olcham} onChange={e => setF({ ...f, olcham: e.target.value })} placeholder="Ø12, 40x40..." /></div>
          <div><label style={S.lbl}>Birlik</label>
            <select style={S.sel} value={f.birlik} onChange={e => setF({ ...f, birlik: e.target.value })}>
              {(UNITS[f.tur]||["Metr"]).map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div><label style={S.lbl}>Miqdori *</label><input style={S.inp} type="number" value={f.miqdor} onChange={e => setF({ ...f, miqdor: e.target.value })} /></div>
          <div><label style={S.lbl}>1 {f.birlik} tannarxi (so'm) *</label><input style={S.inp} type="number" value={f.tannarx} onChange={e => setF({ ...f, tannarx: e.target.value })} /></div>
          <div><label style={S.lbl}>Yetkazib beruvchi</label><input style={S.inp} value={f.yetkazib} onChange={e => setF({ ...f, yetkazib: e.target.value })} /></div>
          <div><label style={S.lbl}>Sana</label><input style={S.inp} type="date" value={f.sana} onChange={e => setF({ ...f, sana: e.target.value })} /></div>
          <div style={{ gridColumn: "1/-1" }}><label style={S.lbl}>Izoh</label><input style={S.inp} value={f.izoh} onChange={e => setF({ ...f, izoh: e.target.value })} /></div>
        </div>
        {jami > 0 && <div style={{ marginTop: 16, padding: "12px 16px", background: "#0d1a2e", borderRadius: 8, display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "#546e8a" }}>Jami tannarx:</span>
          <b style={{ color: "#4FC3F7", fontSize: 18 }}>{fmt(jami)} so'm</b>
        </div>}
        <button style={{ ...S.btn, marginTop: 16, width: "100%", padding: "12px" }} onClick={submit}>Saqlash</button>
      </div>
      <div style={{ marginTop: 24 }}><div style={S.h2}>Oxirgi kirimlar</div>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}><thead><tr>
            <th style={S.th}>Sana</th><th style={S.th}>Tur</th><th style={S.th}>Nomi</th><th style={S.th}>O'lchami</th><th style={S.th}>Miqdor</th><th style={S.th}>Birlik</th><th style={S.th}>Tannarx</th><th style={S.th}>Jami</th><th style={S.th}>Yetkazib</th>
          </tr></thead><tbody>
            {[...db.kirimlar].reverse().slice(0,20).map(k => (
              <tr key={k.id}>
                <td style={S.td}>{k.sana}</td>
                <td style={S.td}><span style={S.badge("#4FC3F7")}>{k.tur}</span></td>
                <td style={S.td}>{k.nomi}</td><td style={S.td}>{k.olcham}</td>
                <td style={S.td}>{fmt(k.miqdor)}</td><td style={S.td}>{k.birlik}</td>
                <td style={S.td}>{fmt(k.tannarx)}</td>
                <td style={S.td}><b style={{ color: "#4FC3F7" }}>{fmt(k.jami)}</b></td>
                <td style={S.td}>{k.yetkazib}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
      </div>
    </div>
  );
}

// ─── OMBOR ────────────────────────────────────────────────────────────────────
function OmborPage({ db }) {
  const items = Object.values(db.stock);
  const totalMetr = items.filter(i => i.birlik === "Metr").reduce((s, i) => s + i.miqdor, 0);
  const totalKg   = items.filter(i => i.birlik === "Kilogramm").reduce((s, i) => s + i.miqdor, 0);
  const totalDona = items.filter(i => i.birlik === "Dona").reduce((s, i) => s + i.miqdor, 0);
  const totalQ    = items.reduce((s, i) => s + i.miqdor * i.tannarx, 0);
  const low = items.filter(i => i.miqdor < LOW_STOCK && i.miqdor > 0);

  return (
    <div>
      <div style={S.h1}>🏭 Ombor Holati</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 20 }}>
        {[["Jami qiymat", fmt(totalQ)+" so'm","#4FC3F7"],["Jami metr",fmt(totalMetr)+" m","#81C784"],["Jami kg",fmt(totalKg)+" kg","#FFB74D"],["Jami dona",fmt(totalDona)+" ta","#CE93D8"]].map(([l,v,c]) => (
          <div key={l} style={S.statCard}><div style={S.statLbl}>{l}</div><div style={{ ...S.statVal, color: c, fontSize: 17 }}>{v}</div></div>
        ))}
      </div>
      {low.length > 0 && <div style={{ ...S.card, border: "1px solid #5e1a1a", marginBottom: 20 }}>
        <div style={{ color: "#ef5350", fontWeight: 700, marginBottom: 10 }}>⚠️ Kam qolgan mahsulotlar</div>
        {low.map(i => <div key={i.nomi+i.olcham} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #1a1a2e" }}>
          <span>{i.tur} — {i.nomi} {i.olcham}</span>
          <span style={{ color: "#ef5350", fontWeight: 600 }}>{fmt(i.miqdor)} {i.birlik}</span>
        </div>)}
      </div>}
      <div style={{ overflowX: "auto" }}>
        <table style={S.table}><thead><tr>
          <th style={S.th}>Tur</th><th style={S.th}>Nomi</th><th style={S.th}>O'lchami</th><th style={S.th}>Miqdor</th><th style={S.th}>Birlik</th><th style={S.th}>Tannarx</th><th style={S.th}>Qiymat</th>
        </tr></thead><tbody>
          {items.map(i => <tr key={i.nomi+i.olcham+i.birlik}>
            <td style={S.td}><span style={S.badge("#4FC3F7")}>{i.tur}</span></td>
            <td style={S.td}>{i.nomi}</td><td style={S.td}>{i.olcham}</td>
            <td style={S.td}><span style={{ color: i.miqdor < LOW_STOCK ? "#ef5350" : "#4CAF50", fontWeight: 600 }}>{fmt(i.miqdor)}</span></td>
            <td style={S.td}>{i.birlik}</td>
            <td style={S.td}>{fmt(i.tannarx)} so'm</td>
            <td style={S.td}><b style={{ color: "#4FC3F7" }}>{fmt(i.miqdor*i.tannarx)} so'm</b></td>
          </tr>)}
        </tbody></table>
      </div>
    </div>
  );
}

// ─── SAVDO ────────────────────────────────────────────────────────────────────
function SavdoPage({ db, setDb }) {
  const e0 = { tur: "Armatura", nomi: "", olcham: "", miqdor: "", birlik: "Metr", narx: "", xaridor: "", telefon: "", sana: today(), izoh: "", naqd: "", karta: "", otkazma: "", qarz: "" };
  const [f, setF] = useState(e0);
  const [msg, setMsg] = useState(null);

  const jami = f.miqdor && f.narx ? +f.miqdor * +f.narx : 0;
  const tJami = (+f.naqd||0) + (+f.karta||0) + (+f.otkazma||0) + (+f.qarz||0);
  const tOk = jami === 0 || Math.abs(tJami - jami) < 1;
  const sk = `${f.tur}__${f.nomi}__${f.olcham}__${f.birlik}`;
  const stockItem = db.stock[sk];

  const submit = () => {
    if (!f.nomi.trim() || !f.miqdor || !f.narx || !f.xaridor.trim()) { setMsg({ t: "err", m: "Nomi, miqdor, narx va xaridor ismini kiriting!" }); return; }
    if (!tOk) { setMsg({ t: "err", m: `To'lov summasi mos emas! Farq: ${fmt(Math.abs(tJami-jami))} so'm` }); return; }
    if (!stockItem || stockItem.miqdor < +f.miqdor) { setMsg({ t: "err", m: "Omborда yetarli mahsulot yo'q!" }); return; }

    const foyda = (+f.narx - stockItem.tannarx) * +f.miqdor;
    const sotuv = { id: uid(), ...f, miqdor: +f.miqdor, narx: +f.narx, jami, naqd: +f.naqd||0, karta: +f.karta||0, otkazma: +f.otkazma||0, qarz: +f.qarz||0, tannarx: stockItem.tannarx, foyda };

    const stock = { ...db.stock };
    stock[sk] = { ...stockItem, miqdor: stockItem.miqdor - +f.miqdor };

    const qarzlar = [...db.qarzlar];
    if (sotuv.qarz > 0) {
      qarzlar.push({ id: uid(), xaridor: f.xaridor, telefon: f.telefon, summa: sotuv.qarz, qoldi: sotuv.qarz, tolovlar: [], sana: today(), izoh: f.izoh });
    }

    const xaridorlar = [...db.xaridorlar];
    const xi = xaridorlar.findIndex(x => x.telefon === f.telefon);
    if (xi >= 0) xaridorlar[xi] = { ...xaridorlar[xi], jami: xaridorlar[xi].jami + jami, qarz: xaridorlar[xi].qarz + sotuv.qarz, oxirgi: today() };
    else xaridorlar.push({ id: uid(), ism: f.xaridor, telefon: f.telefon, jami, qarz: sotuv.qarz, oxirgi: today() });

    const newDb = { ...db, sotuvlar: [...db.sotuvlar, sotuv], stock, qarzlar, xaridorlar };
    LS.set("kt_db", newDb);
    setDb(newDb);
    setF(e0);
    setMsg({ t: "ok", m: "✅ Sotuv muvaffaqiyatli saqlandi!" });
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div>
      <div style={S.h1}>💰 Yangi Sotuv</div>
      {msg && <div style={S.alert(msg.t)}>{msg.m}</div>}
      <div style={S.card}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><label style={S.lbl}>Mahsulot turi</label>
            <select style={S.sel} value={f.tur} onChange={e => setF({ ...f, tur: e.target.value, birlik: UNITS[e.target.value][0] })}>
              {PRODUCT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label style={S.lbl}>Nomi *</label><input style={S.inp} value={f.nomi} onChange={e => setF({ ...f, nomi: e.target.value })} /></div>
          <div><label style={S.lbl}>O'lchami</label><input style={S.inp} value={f.olcham} onChange={e => setF({ ...f, olcham: e.target.value })} /></div>
          <div><label style={S.lbl}>Birlik</label>
            <select style={S.sel} value={f.birlik} onChange={e => setF({ ...f, birlik: e.target.value })}>
              {(UNITS[f.tur]||["Metr"]).map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label style={S.lbl}>Miqdori *</label>
            <input style={S.inp} type="number" value={f.miqdor} onChange={e => setF({ ...f, miqdor: e.target.value })} />
            {stockItem && <div style={{ fontSize: 11, color: "#546e8a", marginTop: 3 }}>Omborда: {fmt(stockItem.miqdor)} {stockItem.birlik}</div>}
          </div>
          <div><label style={S.lbl}>Sotuv narxi * (1 {f.birlik})</label><input style={S.inp} type="number" value={f.narx} onChange={e => setF({ ...f, narx: e.target.value })} /></div>
          <div><label style={S.lbl}>Xaridor ismi *</label><input style={S.inp} value={f.xaridor} onChange={e => setF({ ...f, xaridor: e.target.value })} /></div>
          <div><label style={S.lbl}>Telefon</label><input style={S.inp} value={f.telefon} onChange={e => setF({ ...f, telefon: e.target.value })} /></div>
          <div><label style={S.lbl}>Sana</label><input style={S.inp} type="date" value={f.sana} onChange={e => setF({ ...f, sana: e.target.value })} /></div>
          <div><label style={S.lbl}>Izoh</label><input style={S.inp} value={f.izoh} onChange={e => setF({ ...f, izoh: e.target.value })} /></div>
        </div>

        {jami > 0 && <div style={{ marginTop: 16, padding: "14px 16px", background: "#0d1a2e", borderRadius: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ color: "#546e8a" }}>Jami summa:</span>
            <b style={{ color: "#4FC3F7", fontSize: 20 }}>{fmt(jami)} so'm</b>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[["naqd","💵 Naqd"],["karta","💳 Karta"],["otkazma","🏦 O'tkazma"],["qarz","📋 Qarz"]].map(([k,l]) => (
              <div key={k}><label style={S.lbl}>{l}</label><input style={S.inp} type="number" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>
            ))}
          </div>
          <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: "#546e8a" }}>To'lov jami: {fmt(tJami)}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: tOk ? "#4CAF50" : "#ef5350" }}>
              {tOk ? "✅ Mos" : `❌ Farq: ${fmt(Math.abs(tJami-jami))}`}
            </span>
          </div>
        </div>}
        <button style={{ ...S.btn, marginTop: 16, width: "100%", padding: "12px" }} onClick={submit}>Sotuvni Saqlash</button>
      </div>

      <div style={{ marginTop: 24 }}><div style={S.h2}>Oxirgi sotuvlar</div>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}><thead><tr>
            <th style={S.th}>Sana</th><th style={S.th}>Mahsulot</th><th style={S.th}>Miqdor</th><th style={S.th}>Jami</th><th style={S.th}>Foyda</th><th style={S.th}>Xaridor</th><th style={S.th}>To'lov</th>
          </tr></thead><tbody>
            {[...db.sotuvlar].reverse().slice(0,20).map(s => (
              <tr key={s.id}>
                <td style={S.td}>{s.sana}</td>
                <td style={S.td}>{s.tur} {s.nomi} {s.olcham}</td>
                <td style={S.td}>{fmt(s.miqdor)} {s.birlik}</td>
                <td style={S.td}><b style={{ color:"#4FC3F7" }}>{fmt(s.jami)}</b></td>
                <td style={S.td}><b style={{ color:"#4CAF50" }}>{fmt(s.foyda)}</b></td>
                <td style={S.td}>{s.xaridor}</td>
                <td style={S.td}>
                  {s.naqd>0&&<span style={S.badge("#4CAF50")}>N:{fmt(s.naqd)}</span>}{" "}
                  {s.karta>0&&<span style={S.badge("#4FC3F7")}>K:{fmt(s.karta)}</span>}{" "}
                  {s.otkazma>0&&<span style={S.badge("#FFB74D")}>O:{fmt(s.otkazma)}</span>}{" "}
                  {s.qarz>0&&<span style={S.badge("#ef5350")}>Q:{fmt(s.qarz)}</span>}
                </td>
              </tr>
            ))}
          </tbody></table>
        </div>
      </div>
    </div>
  );
}

// ─── QARZ ─────────────────────────────────────────────────────────────────────
function QarzPage({ db, setDb }) {
  const [modal, setModal] = useState(null);
  const [summa, setSumma] = useState("");
  const [msg, setMsg] = useState(null);

  const faol = db.qarzlar.filter(q => q.qoldi > 0);
  const yopilgan = db.qarzlar.filter(q => q.qoldi <= 0);
  const jamiQarz = faol.reduce((s, q) => s + q.qoldi, 0);

  const qabul = () => {
    if (!summa || +summa <= 0) return;
    const newQ = db.qarzlar.map(q => {
      if (q.id !== modal.id) return q;
      const qoldi = Math.max(0, q.qoldi - +summa);
      return { ...q, qoldi, tolovlar: [...q.tolovlar, { summa: +summa, sana: today() }] };
    });
    const newDb = { ...db, qarzlar: newQ };
    LS.set("kt_db", newDb); setDb(newDb);
    setModal(null); setSumma("");
    setMsg({ t: "ok", m: "✅ To'lov qabul qilindi!" });
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div>
      <div style={S.h1}>📋 Qarzdorlik</div>
      {msg && <div style={S.alert(msg.t)}>{msg.m}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 20 }}>
        <div style={S.statCard}><div style={S.statLbl}>Jami qarz</div><div style={{ ...S.statVal, color: "#ef5350" }}>{fmt(jamiQarz)} so'm</div></div>
        <div style={S.statCard}><div style={S.statLbl}>Qarzdorlar</div><div style={{ ...S.statVal, color: "#FFB74D" }}>{faol.length} ta</div></div>
        <div style={S.statCard}><div style={S.statLbl}>Yopilgan</div><div style={{ ...S.statVal, color: "#4CAF50" }}>{yopilgan.length} ta</div></div>
      </div>

      <div style={S.h2}>Faol qarzlar</div>
      <div style={{ overflowX: "auto", marginBottom: 24 }}>
        <table style={S.table}><thead><tr>
          <th style={S.th}>Sana</th><th style={S.th}>Xaridor</th><th style={S.th}>Telefon</th><th style={S.th}>Asl qarz</th><th style={S.th}>To'langan</th><th style={S.th}>Qoldi</th><th style={S.th}></th>
        </tr></thead><tbody>
          {faol.map(q => <tr key={q.id}>
            <td style={S.td}>{q.sana}</td>
            <td style={S.td}><b>{q.xaridor}</b></td>
            <td style={S.td}>{q.telefon}</td>
            <td style={S.td}>{fmt(q.summa)}</td>
            <td style={S.td}><span style={{ color: "#4CAF50" }}>{fmt(q.summa - q.qoldi)}</span></td>
            <td style={S.td}><b style={{ color: "#ef5350" }}>{fmt(q.qoldi)}</b></td>
            <td style={S.td}><button style={S.btnSm} onClick={() => { setModal(q); setSumma(""); }}>To'lov qabul</button></td>
          </tr>)}
        </tbody></table>
      </div>

      {yopilgan.length > 0 && <>
        <div style={S.h2}>Yopilgan qarzlar</div>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}><thead><tr>
            <th style={S.th}>Sana</th><th style={S.th}>Xaridor</th><th style={S.th}>Summa</th><th style={S.th}>Status</th>
          </tr></thead><tbody>
            {yopilgan.map(q => <tr key={q.id}>
              <td style={S.td}>{q.sana}</td><td style={S.td}>{q.xaridor}</td>
              <td style={S.td}>{fmt(q.summa)}</td>
              <td style={S.td}><span style={S.badge("#4CAF50")}>✅ Yopilgan</span></td>
            </tr>)}
          </tbody></table>
        </div>
      </>}

      {modal && <Modal title={`To'lov: ${modal.xaridor}`} onClose={() => setModal(null)}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, padding: "10px 0", borderBottom: "1px solid #1e1e3f" }}>
          <span style={{ color: "#546e8a" }}>Qolgan qarz:</span>
          <b style={{ color: "#ef5350", fontSize: 18 }}>{fmt(modal.qoldi)} so'm</b>
        </div>
        <label style={S.lbl}>To'lov summasi (so'm)</label>
        <input style={{ ...S.inp, marginBottom: 16 }} type="number" value={summa} onChange={e => setSumma(e.target.value)} max={modal.qoldi} placeholder="Summani kiriting" />
        <button style={{ ...S.btnG, width: "100%", padding: "12px" }} onClick={qabul}>Tasdiqlash ✓</button>
      </Modal>}
    </div>
  );
}

// ─── XARIDORLAR ───────────────────────────────────────────────────────────────
function XaridorPage({ db }) {
  const [sel, setSel] = useState(null);
  const xarXaridlar = sel ? db.sotuvlar.filter(s => s.telefon === sel.telefon) : [];
  return (
    <div>
      <div style={S.h1}>👥 Xaridorlar</div>
      <div style={{ display: "grid", gridTemplateColumns: sel ? "1fr 1fr" : "1fr", gap: 16 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}><thead><tr>
            <th style={S.th}>Ismi</th><th style={S.th}>Telefon</th><th style={S.th}>Jami xarid</th><th style={S.th}>Qarz</th><th style={S.th}>Oxirgi</th>
          </tr></thead><tbody>
            {db.xaridorlar.map(x => <tr key={x.id} style={{ cursor: "pointer", background: sel?.id === x.id ? "#1a2744" : undefined }} onClick={() => setSel(x)}>
              <td style={S.td}><b>{x.ism}</b></td>
              <td style={S.td}>{x.telefon}</td>
              <td style={S.td}><b style={{ color: "#4FC3F7" }}>{fmt(x.jami)}</b></td>
              <td style={S.td}><span style={{ color: x.qarz > 0 ? "#ef5350" : "#4CAF50", fontWeight: 600 }}>{fmt(x.qarz)}</span></td>
              <td style={S.td}>{x.oxirgi}</td>
            </tr>)}
          </tbody></table>
        </div>
        {sel && <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <b style={{ fontSize: 16 }}>{sel.ism}</b>
            <button onClick={() => setSel(null)} style={{ background: "none", border: "none", color: "#546e8a", cursor: "pointer", fontSize: 18 }}>✕</button>
          </div>
          <div style={{ color: "#546e8a", fontSize: 13, marginBottom: 12 }}>{sel.telefon}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
            <div style={S.statCard}><div style={S.statLbl}>Jami xarid</div><div style={{ color: "#4FC3F7", fontWeight: 700, fontSize: 15 }}>{fmt(sel.jami)}</div></div>
            <div style={S.statCard}><div style={S.statLbl}>Qarz</div><div style={{ color: "#ef5350", fontWeight: 700, fontSize: 15 }}>{fmt(sel.qarz)}</div></div>
          </div>
          <div style={S.h2}>Xaridlar tarixi</div>
          {xarXaridlar.slice().reverse().map(s => <div key={s.id} style={{ padding: "8px 0", borderBottom: "1px solid #1a1a2e", fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#8fa8c8" }}>{s.sana} — {s.nomi}</span>
              <b style={{ color: "#4FC3F7" }}>{fmt(s.jami)}</b>
            </div>
          </div>)}
        </div>}
      </div>
    </div>
  );
}

// ─── HISOBOT ──────────────────────────────────────────────────────────────────
function HisobotPage({ db }) {
  const [p, setP] = useState("month");
  const sotuvlar = db.sotuvlar.filter(s => inPeriod(s.sana, p));
  const tushum   = sotuvlar.reduce((s,x) => s+x.jami, 0);
  const foyda    = sotuvlar.reduce((s,x) => s+x.foyda, 0);
  const naqd     = sotuvlar.reduce((s,x) => s+x.naqd, 0);
  const karta    = sotuvlar.reduce((s,x) => s+x.karta, 0);
  const otkazma  = sotuvlar.reduce((s,x) => s+x.otkazma, 0);
  const qarz     = sotuvlar.reduce((s,x) => s+x.qarz, 0);

  const prodMap = {};
  sotuvlar.forEach(s => { const k=`${s.tur} ${s.nomi} ${s.olcham}`; if(!prodMap[k]) prodMap[k]={jami:0,foyda:0,miqdor:0}; prodMap[k].jami+=s.jami; prodMap[k].foyda+=s.foyda; prodMap[k].miqdor+=s.miqdor; });
  const topProds = Object.entries(prodMap).sort((a,b)=>b[1].jami-a[1].jami).slice(0,10);

  return (
    <div>
      <div style={S.h1}>📈 Hisobotlar</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {[["day","Bugun"],["week","Hafta"],["month","Oy"],["year","Yil"]].map(([v,l]) => (
          <button key={v} style={{ ...(p===v ? S.btn : { ...S.btn, background: "#0d0d1a", color: "#546e8a", border: "1px solid #1e1e3f" }) }} onClick={() => setP(v)}>{l}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10, marginBottom: 24 }}>
        {[["Tushum",fmt(tushum),"#4FC3F7"],["Foyda",fmt(foyda),"#4CAF50"],["Naqd",fmt(naqd),"#81C784"],["Karta",fmt(karta),"#4FC3F7"],["O'tkazma",fmt(otkazma),"#FFB74D"],["Qarzga",fmt(qarz),"#ef5350"]].map(([l,v,c]) => (
          <div key={l} style={S.statCard}><div style={S.statLbl}>{l}</div><div style={{ fontWeight: 700, fontSize: 16, color: c, marginTop: 4 }}>{v}</div></div>
        ))}
      </div>
      <div style={S.h2}>Mahsulotlar bo'yicha</div>
      <div style={{ overflowX: "auto", marginBottom: 24 }}>
        <table style={S.table}><thead><tr>
          <th style={S.th}>Mahsulot</th><th style={S.th}>Miqdor</th><th style={S.th}>Tushum</th><th style={S.th}>Foyda</th>
        </tr></thead><tbody>
          {topProds.map(([k,v]) => <tr key={k}>
            <td style={S.td}>{k}</td><td style={S.td}>{fmt(v.miqdor)}</td>
            <td style={S.td}><b style={{ color:"#4FC3F7" }}>{fmt(v.jami)}</b></td>
            <td style={S.td}><b style={{ color:"#4CAF50" }}>{fmt(v.foyda)}</b></td>
          </tr>)}
        </tbody></table>
      </div>
      <div style={S.h2}>Barcha sotuvlar</div>
      <div style={{ overflowX: "auto" }}>
        <table style={S.table}><thead><tr>
          <th style={S.th}>Sana</th><th style={S.th}>Xaridor</th><th style={S.th}>Mahsulot</th><th style={S.th}>Miqdor</th><th style={S.th}>Tushum</th><th style={S.th}>Foyda</th>
        </tr></thead><tbody>
          {[...sotuvlar].reverse().map(s => <tr key={s.id}>
            <td style={S.td}>{s.sana}</td><td style={S.td}>{s.xaridor}</td>
            <td style={S.td}>{s.tur} {s.nomi}</td>
            <td style={S.td}>{fmt(s.miqdor)} {s.birlik}</td>
            <td style={S.td}><b style={{ color:"#4FC3F7" }}>{fmt(s.jami)}</b></td>
            <td style={S.td}><b style={{ color:"#4CAF50" }}>{fmt(s.foyda)}</b></td>
          </tr>)}
        </tbody></table>
      </div>
    </div>
  );
}

// ─── QIDIRUV ──────────────────────────────────────────────────────────────────
function QidiruvPage({ db }) {
  const [q, setQ] = useState("");
  const [tip, setTip] = useState("mahsulot");
  const ql = q.toLowerCase();
  const results = q.length < 2 ? [] : db.sotuvlar.filter(s => {
    if (tip === "mahsulot") return s.nomi?.toLowerCase().includes(ql) || s.tur?.toLowerCase().includes(ql);
    if (tip === "olcham")   return s.olcham?.toLowerCase().includes(ql);
    if (tip === "xaridor")  return s.xaridor?.toLowerCase().includes(ql);
    if (tip === "telefon")  return s.telefon?.includes(q);
    if (tip === "sana")     return s.sana?.includes(q);
    return false;
  });
  return (
    <div>
      <div style={S.h1}>🔍 Qidiruv</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        {[["mahsulot","Mahsulot"],["olcham","O'lcham"],["xaridor","Xaridor"],["telefon","Telefon"],["sana","Sana"]].map(([v,l]) => (
          <button key={v} style={{ ...(tip===v ? S.btn : { ...S.btn, background: "#0d0d1a", color: "#546e8a", border: "1px solid #1e1e3f" }) }} onClick={() => setTip(v)}>{l}</button>
        ))}
      </div>
      <input style={{ ...S.inp, fontSize: 15, padding: "13px 16px", marginBottom: 20 }} value={q} onChange={e => setQ(e.target.value)} placeholder={`${tip} bo'yicha qidiring...`} />
      {results.length > 0 ? <div style={{ overflowX: "auto" }}>
        <table style={S.table}><thead><tr>
          <th style={S.th}>Sana</th><th style={S.th}>Xaridor</th><th style={S.th}>Mahsulot</th><th style={S.th}>Miqdor</th><th style={S.th}>Summa</th><th style={S.th}>Foyda</th>
        </tr></thead><tbody>
          {results.map(s => <tr key={s.id}>
            <td style={S.td}>{s.sana}</td>
            <td style={S.td}>{s.xaridor} <span style={{ color:"#546e8a" }}>{s.telefon}</span></td>
            <td style={S.td}>{s.tur} {s.nomi} {s.olcham}</td>
            <td style={S.td}>{fmt(s.miqdor)} {s.birlik}</td>
            <td style={S.td}><b style={{ color:"#4FC3F7" }}>{fmt(s.jami)}</b></td>
            <td style={S.td}><b style={{ color:"#4CAF50" }}>{fmt(s.foyda)}</b></td>
          </tr>)}
        </tbody></table>
        <div style={{ padding: "8px 12px", color: "#546e8a", fontSize: 12 }}>{results.length} ta natija</div>
      </div> : q.length >= 2 && <div style={{ textAlign: "center", color: "#546e8a", padding: 40 }}>Natija topilmadi</div>}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ db }) {
  const calc = (p) => {
    const s = db.sotuvlar.filter(x => inPeriod(x.sana, p));
    return { tushum: s.reduce((a,x)=>a+x.jami,0), foyda: s.reduce((a,x)=>a+x.foyda,0), naqd: s.reduce((a,x)=>a+x.naqd,0), karta: s.reduce((a,x)=>a+x.karta,0), otkazma: s.reduce((a,x)=>a+x.otkazma,0), qarz: s.reduce((a,x)=>a+x.qarz,0) };
  };
  const bugun = calc("day"), hafta = calc("week"), oy = calc("month"), yil = calc("year");
  const items = Object.values(db.stock);
  const totalMetr = items.filter(i=>i.birlik==="Metr").reduce((s,i)=>s+i.miqdor,0);
  const totalKg   = items.filter(i=>i.birlik==="Kilogramm").reduce((s,i)=>s+i.miqdor,0);
  const totalDona = items.filter(i=>i.birlik==="Dona").reduce((s,i)=>s+i.miqdor,0);
  const totalQ    = items.reduce((s,i)=>s+i.miqdor*i.tannarx,0);
  const faolQarz  = db.qarzlar.filter(q=>q.qoldi>0);
  const jamiQarz  = faolQarz.reduce((s,q)=>s+q.qoldi,0);
  const bugunUnd  = db.qarzlar.reduce((s,q)=>{const t=(q.tolovlar||[]).filter(t=>t.sana===today()).reduce((a,t)=>a+t.summa,0); return s+t;},0);
  const low = items.filter(i=>i.miqdor<LOW_STOCK&&i.miqdor>0);
  const prodMap = {}; db.sotuvlar.filter(s=>inPeriod(s.sana,"month")).forEach(s=>{const k=`${s.tur} ${s.nomi}`;if(!prodMap[k])prodMap[k]=0;prodMap[k]+=s.jami;});
  const topProds = Object.entries(prodMap).sort((a,b)=>b[1]-a[1]).slice(0,5);

  const Stat = ({l,v,c="#4FC3F7"}) => <div style={S.statCard}><div style={S.statLbl}>{l}</div><div style={{ fontWeight:800,fontSize:17,color:c,marginTop:4 }}>{v}</div></div>;

  return (
    <div>
      <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:24 }}>
        <Logo size={40}/>
        <div>
          <div style={{ fontSize:22,fontWeight:800,color:"#4FC3F7",letterSpacing:2 }}>KENOTEM</div>
          <div style={{ fontSize:10,color:"#546e8a",letterSpacing:1 }}>METALL OMBOR & SAVDO TIZIMI</div>
        </div>
      </div>

      <div style={{ fontSize:11,color:"#546e8a",fontWeight:600,marginBottom:8 }}>📅 BUGUNGI KO'RSATKICHLAR</div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:20 }}>
        <Stat l="Bugungi tushum" v={fmt(bugun.tushum)+" so'm"}/>
        <Stat l="Bugungi foyda" v={fmt(bugun.foyda)+" so'm"} c="#4CAF50"/>
        <Stat l="Naqd" v={fmt(bugun.naqd)+" so'm"} c="#81C784"/>
        <Stat l="Karta" v={fmt(bugun.karta)+" so'm"}/>
        <Stat l="O'tkazma" v={fmt(bugun.otkazma)+" so'm"} c="#FFB74D"/>
        <Stat l="Qarzga sotuv" v={fmt(bugun.qarz)+" so'm"} c="#ef5350"/>
        <Stat l="Bugun undirilgan" v={fmt(bugunUnd)+" so'm"} c="#CE93D8"/>
      </div>

      <div style={{ fontSize:11,color:"#546e8a",fontWeight:600,marginBottom:8 }}>📊 DAVR FOYDASI</div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:20 }}>
        <Stat l="Haftalik foyda" v={fmt(hafta.foyda)+" so'm"} c="#4CAF50"/>
        <Stat l="Oylik foyda" v={fmt(oy.foyda)+" so'm"} c="#4CAF50"/>
        <Stat l="Yillik foyda" v={fmt(yil.foyda)+" so'm"} c="#4CAF50"/>
        <Stat l="Oylik tushum" v={fmt(oy.tushum)+" so'm"}/>
      </div>

      <div style={{ fontSize:11,color:"#546e8a",fontWeight:600,marginBottom:8 }}>🏭 OMBOR & QARZ</div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:20 }}>
        <Stat l="Ombor qiymati" v={fmt(totalQ)+" so'm"}/>
        <Stat l="Jami metr" v={fmt(totalMetr)+" m"} c="#81C784"/>
        <Stat l="Jami kg" v={fmt(totalKg)+" kg"} c="#FFB74D"/>
        <Stat l="Jami dona" v={fmt(totalDona)+" ta"} c="#CE93D8"/>
        <Stat l="Jami qarz" v={fmt(jamiQarz)+" so'm"} c="#ef5350"/>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
        <div style={S.card}>
          <div style={{ fontWeight:700,marginBottom:12,color:"#4FC3F7" }}>🏆 Eng ko'p sotilgan (oylik)</div>
          {topProds.length===0 ? <div style={{ color:"#546e8a" }}>Hali sotuv yo'q</div> : topProds.map(([k,v]) => (
            <div key={k} style={{ display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #1a1a2e",fontSize:13 }}>
              <span style={{ color:"#c8d4e8" }}>{k}</span>
              <b style={{ color:"#4FC3F7" }}>{fmt(v)}</b>
            </div>
          ))}
        </div>
        <div style={S.card}>
          <div style={{ fontWeight:700,marginBottom:12,color:"#ef5350" }}>⚠️ Kam qolgan</div>
          {low.length===0 ? <div style={{ color:"#4CAF50" }}>Barcha mahsulotlar yetarli ✓</div> : low.map(i => (
            <div key={i.nomi+i.olcham} style={{ display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #1a1a2e",fontSize:13 }}>
              <span>{i.nomi} {i.olcham}</span>
              <span style={{ color:"#ef5350",fontWeight:600 }}>{fmt(i.miqdor)} {i.birlik}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const DB0 = { kirimlar: [], sotuvlar: [], stock: {}, qarzlar: [], xaridorlar: [] };

export default function App() {
  const [user, setUser] = useState(() => LS.get("kt_session", null));
  const [db, setDb] = useState(() => LS.get("kt_db", DB0));
  const [page, setPage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobile, setMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const fn = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const login = (u) => { LS.set("kt_session", u); setUser(u); };
  const logout = () => { LS.set("kt_session", null); setUser(null); };

  if (!user) return <AuthPage onLogin={login}/>;

  const pages = {
    dashboard: <Dashboard db={db}/>,
    kirim:     <KirimPage db={db} setDb={setDb}/>,
    ombor:     <OmborPage db={db}/>,
    savdo:     <SavdoPage db={db} setDb={setDb}/>,
    qarz:      <QarzPage db={db} setDb={setDb}/>,
    xaridor:   <XaridorPage db={db}/>,
    hisobot:   <HisobotPage db={db}/>,
    qidiruv:   <QidiruvPage db={db}/>,
  };

  return (
    <div style={S.app}>
      {mobile ? (
        <>
          <div style={{ background:"#111128",borderBottom:"1px solid #1e1e3f",padding:"12px 16px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:50 }}>
            <button onClick={() => setMenuOpen(true)} style={{ background:"none",border:"none",color:"#4FC3F7",fontSize:24,cursor:"pointer",lineHeight:1 }}>☰</button>
            <Logo size={26}/><span style={{ fontWeight:800,color:"#4FC3F7",letterSpacing:2,fontSize:15 }}>KENOTEM</span>
            <span style={{ marginLeft:"auto",fontSize:11,color:"#546e8a" }}>{user.ism}</span>
          </div>
          {menuOpen && <>
            <div style={S.sidebarOverlay} onClick={() => setMenuOpen(false)}/>
            <Sidebar page={page} setPage={setPage} user={user} onLogout={logout} mobile onClose={() => setMenuOpen(false)}/>
          </>}
          <div style={S.mainM}>{pages[page]}</div>
        </>
      ) : (
        <>
          <Sidebar page={page} setPage={setPage} user={user} onLogout={logout}/>
          <div style={S.main}>{pages[page]}</div>
        </>
      )}
    </div>
  );
}
