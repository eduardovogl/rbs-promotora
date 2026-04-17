import { useState, useEffect, useCallback, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { supabase } from "./lib/supabase";

const LOGO_B64 = "data:image/jpeg;base64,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";

// ─── THEMES ──────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg: "#0F1117", card: "#181B24", border: "#2A2E3B",
    accent: "#3B82F6", accentSoft: "rgba(59,130,246,0.12)",
    green: "#22C55E", greenSoft: "rgba(34,197,94,0.12)",
    red: "#EF4444", redSoft: "rgba(239,68,68,0.12)",
    amber: "#F59E0B", amberSoft: "rgba(245,158,11,0.12)",
    purple: "#A855F7", purpleSoft: "rgba(168,85,247,0.12)",
    text: "#E8ECF4", muted: "#8B92A5", dim: "#5A6178",
    logoFilter: "brightness(0) invert(1)",
    chartGrid: "#2A2E3B",
  },
  light: {
    bg: "#F4F5F9", card: "#FFFFFF", border: "#E0E3EB",
    accent: "#2563EB", accentSoft: "rgba(37,99,235,0.08)",
    green: "#16A34A", greenSoft: "rgba(22,163,74,0.08)",
    red: "#DC2626", redSoft: "rgba(220,38,38,0.08)",
    amber: "#D97706", amberSoft: "rgba(217,119,6,0.08)",
    purple: "#9333EA", purpleSoft: "rgba(147,51,234,0.08)",
    text: "#1A1D27", muted: "#64748B", dim: "#94A3B8",
    logoFilter: "none",
    chartGrid: "#E0E3EB",
  }
};

let C = THEMES.dark;

// ─── HELPERS ─────────────────────────────────────────────────
const fmt = (v) => (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const fmtFull = (v) => (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtInt = (v) => (v ?? 0).toLocaleString("pt-BR");
const fmtPct = (v) => `${(v ?? 0).toFixed(1)}%`;
const today = () => new Date().toISOString().slice(0, 10);
const toMonthKey = (d) => d.slice(0, 7);
const monthLabel = (mk) => { if (!mk) return ""; const [y,m]=mk.split("-"); const n=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]; return `${n[+m-1]}/${y}`; };
const dayLabel = (d) => { const dt=new Date(d+"T12:00:00"); const dias=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"]; return `${dias[dt.getDay()]} ${dt.getDate().toString().padStart(2,"0")}`; };
const isWeekend = (d) => { const dt=new Date(d+"T12:00:00"); return dt.getDay()===0||dt.getDay()===6; };
const daysInMonth = (mk) => { const [y,m]=mk.split("-").map(Number); const days=[]; const last=new Date(y,m,0).getDate(); for(let d=1;d<=last;d++) days.push(`${mk}-${String(d).padStart(2,"0")}`); return days; };

const MONTHS_LIST = (() => { const m=[]; for(let y=2025;y<=2027;y++) for(let mo=1;mo<=12;mo++) m.push(`${y}-${String(mo).padStart(2,"0")}`); return m; })();

// ─── CSV PARSER ──────────────────────────────────────────────
function parseCSV(text, combos, sellers) {
  const lines = text.trim().split('\n');
  const rows = [];
  for (const line of lines.slice(1)) {
    const clean = line.trim().replace(/^"|"$/g,'').replace(/""/g,'"');
    const parts = clean.split(',');
    if (parts.length < 5) continue;
    const dateRaw = parts[0].trim();
    const product = parts[1].trim();
    const rest = parts.slice(2).join(',');
    const valMatch = rest.match(/R\$\s*([\d.,]+)/);
    if (!valMatch) continue;
    const value = parseFloat(valMatch[1].replace(/\./g,'').replace(',','.'));
    const afterVal = rest.slice(valMatch.index + valMatch[0].length);
    const afterParts = afterVal.split(',').map(p=>p.trim().replace(/"/g,'')).filter(Boolean);
    let bank = afterParts[0]||'';
    let seller = afterParts[1]||'';
    if (bank.toUpperCase()==='PRATA') bank='Prata';
    if (seller==='Auto') seller='Autocontratação';
    const dp = dateRaw.split('/');
    if (dp.length!==3) continue;
    const date = `${dp[2]}-${dp[0].padStart(2,'0')}-${dp[1].padStart(2,'0')}`;
    rows.push({date,product,value,bank,seller});
  }
  const agg = {};
  for (const r of rows) {
    const key = `${r.date}__${r.seller}__${r.product}__${r.bank}`;
    if (!agg[key]) agg[key] = {date:r.date,seller:r.seller,product:r.product,bank:r.bank,contracts:0,volume:0};
    agg[key].contracts += 1; agg[key].volume += r.value;
  }
  const sellerMap = Object.fromEntries(sellers.map(s=>[s.name,s.id]));
  const comboMap = Object.fromEntries(combos.map(c=>[`${c.product}__${c.bank}`,c.id]));
  const results = []; const unknownSellers = new Set(); const unknownCombos = new Set();
  for (const item of Object.values(agg)) {
    const sid = sellerMap[item.seller]; const cid = comboMap[`${item.product}__${item.bank}`];
    if (!sid) { unknownSellers.add(item.seller); continue; }
    if (!cid) { unknownCombos.add(`${item.product} ${item.bank}`); continue; }
    results.push({date:item.date,seller_id:sid,combo_id:cid,contracts:item.contracts,volume:Math.round(item.volume*100)/100});
  }
  return {results,totalRows:rows.length,unknownSellers:[...unknownSellers],unknownCombos:[...unknownCombos]};
}

// ─── TOAST ───────────────────────────────────────────────────
function Toast({ toast, C }) {
  if (!toast) return null;
  return <div style={{ position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",zIndex:1100,background:toast.type==="err"?C.redSoft:C.greenSoft,border:`1px solid ${toast.type==="err"?C.red:C.green}66`,color:toast.type==="err"?C.red:C.green,padding:"10px 18px",borderRadius:10,fontSize:13,fontWeight:600,boxShadow:"0 8px 24px rgba(0,0,0,0.3)",maxWidth:"90vw" }}>{toast.type==="err"?"⚠️ ":"✓ "}{toast.msg}</div>;
}

// ─── MODAL ───────────────────────────────────────────────────
function Modal({ title, children, onClose, C }) {
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16 }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:22,width:"min(480px,100%)",maxHeight:"90vh",overflowY:"auto" }}>
        <p style={{ fontSize:16,fontWeight:700,margin:"0 0 16px",color:C.text }}>{title}</p>
        {children}
      </div>
    </div>
  );
}

// ─── STAT CARD ───────────────────────────────────────────────
function StatCard({ label, value, sub, color, C }) {
  return (
    <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14 }}>
      <p style={{ fontSize:10,color:C.muted,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:"0.04em" }}>{label}</p>
      <p style={{ fontSize:22,fontWeight:700,color,margin:0,fontFamily:"'DM Mono',monospace" }}>{value}</p>
      {sub && <p style={{ fontSize:11,color:C.dim,margin:"4px 0 0" }}>{sub}</p>}
    </div>
  );
}

// ─── SETTINGS TAB ────────────────────────────────────────────
function SettingsTab({ combos, sellers, monthConfig, businessDays, selectedMonth, onRefresh, showToast, C }) {
  const [comboModal, setComboModal] = useState(null);
  const [sellerModal, setSellerModal] = useState(null);
  const [configForm, setConfigForm] = useState(monthConfig || {});
  useEffect(() => { setConfigForm(monthConfig || {}); }, [monthConfig]);

  const saveCombo = async (data) => {
    if (data.id) await supabase.from("product_combos").update(data).eq("id",data.id);
    else await supabase.from("product_combos").insert(data);
    setComboModal(null); onRefresh(); showToast("Combo salvo");
  };
  const saveSeller = async (data) => {
    if (data.id) await supabase.from("sellers").update(data).eq("id",data.id);
    else await supabase.from("sellers").insert(data);
    setSellerModal(null); onRefresh(); showToast("Vendedor salvo");
  };
  const saveConfig = async () => {
    const { error } = await supabase.from("monthly_config").upsert({ month:selectedMonth, revenue_goal:parseFloat(configForm.revenue_goal)||0, contracts_goal:parseInt(configForm.contracts_goal)||0, dispatch_cost:parseFloat(configForm.dispatch_cost)||0.15 },{ onConflict:"month" });
    if (error) showToast("Erro: "+error.message,"err"); else { showToast("Configuração salva"); onRefresh(); }
  };
  const toggleBD = async (date,current) => {
    await supabase.from("business_days").upsert({date,is_business_day:!current},{onConflict:"date"});
    onRefresh();
  };

  const days = daysInMonth(selectedMonth);
  const bdMap = Object.fromEntries((businessDays||[]).map(b=>[b.date,b.is_business_day]));
  const bdCount = days.filter(d=>bdMap[d]===true||(bdMap[d]===undefined&&!isWeekend(d))).length;

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
          <p style={{ fontSize:14,fontWeight:700,margin:0,color:C.text }}>📦 Combos Produto × Banco</p>
          <button onClick={()=>setComboModal({product:"CLT",bank:"",active:true,sort_order:combos.length+1})} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700 }}>+ Novo</button>
        </div>
        {combos.map(c=>(
          <div key={c.id} onClick={()=>setComboModal(c)} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,cursor:"pointer",marginBottom:4 }}>
            <div style={{ display:"flex",gap:8,alignItems:"center" }}>
              <span style={{ background:c.product==="CLT"?C.accentSoft:C.purpleSoft,color:c.product==="CLT"?C.accent:C.purple,padding:"2px 8px",borderRadius:4,fontSize:11,fontWeight:700 }}>{c.product}</span>
              <span style={{ fontSize:13,fontWeight:500,color:C.text }}>{c.bank}</span>
            </div>
            <span style={{ fontSize:11,color:c.active?C.green:C.red }}>{c.active?"Ativo":"Inativo"}</span>
          </div>
        ))}
      </div>
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
          <p style={{ fontSize:14,fontWeight:700,margin:0,color:C.text }}>👥 Vendedores</p>
          <button onClick={()=>setSellerModal({name:"",products:["CLT","FGTS"],is_auto:false,active:true,sort_order:sellers.length+1})} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700 }}>+ Novo</button>
        </div>
        {sellers.map(s=>(
          <div key={s.id} onClick={()=>setSellerModal(s)} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,cursor:"pointer",marginBottom:4 }}>
            <div style={{ display:"flex",gap:8,alignItems:"center" }}>
              <span style={{ fontSize:14 }}>{s.is_auto?"🤖":"👤"}</span>
              <span style={{ fontSize:13,fontWeight:500,color:C.text }}>{s.name}</span>
              <span style={{ fontSize:11,color:C.dim }}>{(s.products||[]).join(", ")}</span>
            </div>
            <span style={{ fontSize:11,color:s.active?C.green:C.red }}>{s.active?"Ativo":"Inativo"}</span>
          </div>
        ))}
      </div>
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
        <p style={{ fontSize:14,fontWeight:700,margin:"0 0 12px",color:C.text }}>⚙️ Config — {monthLabel(selectedMonth)}</p>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12 }}>
          <div><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Meta receita</label><input type="number" value={configForm.revenue_goal??""} onChange={e=>setConfigForm(f=>({...f,revenue_goal:e.target.value}))} style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13 }} /></div>
          <div><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Meta contratos</label><input type="number" value={configForm.contracts_goal??""} onChange={e=>setConfigForm(f=>({...f,contracts_goal:e.target.value}))} style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13 }} /></div>
          <div><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>R$/disparo</label><input type="number" step="0.01" value={configForm.dispatch_cost??""} onChange={e=>setConfigForm(f=>({...f,dispatch_cost:e.target.value}))} style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13 }} /></div>
        </div>
        <button onClick={saveConfig} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700,marginTop:12 }}>Salvar</button>
      </div>
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
        <p style={{ fontSize:14,fontWeight:700,margin:"0 0 4px",color:C.text }}>📅 Dias úteis — {monthLabel(selectedMonth)}</p>
        <p style={{ fontSize:12,color:C.muted,margin:"0 0 12px" }}>{bdCount} dias úteis · Clique para alternar</p>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4 }}>
          {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d=><div key={d} style={{ textAlign:"center",fontSize:10,color:C.dim,padding:4,fontWeight:700 }}>{d}</div>)}
          {(()=>{const first=new Date(days[0]+"T12:00:00");const pad=first.getDay();const cells=[];for(let i=0;i<pad;i++) cells.push(<div key={`p${i}`}/>);days.forEach(d=>{const bd=bdMap[d];const wk=isWeekend(d);const active=bd===true||(bd===undefined&&!wk);cells.push(<div key={d} onClick={()=>toggleBD(d,active)} style={{ textAlign:"center",padding:"6px 2px",borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:500,background:active?C.greenSoft:"transparent",color:active?C.green:C.dim,border:`1px solid ${active?C.green+"44":C.border}` }}>{new Date(d+"T12:00:00").getDate()}</div>);});return cells;})()}
        </div>
      </div>
      {comboModal&&<Modal title={comboModal.id?"Editar combo":"Novo combo"} onClose={()=>setComboModal(null)} C={C}>
        <label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Produto</label>
        <div style={{ display:"flex",gap:8,marginBottom:14 }}>{["CLT","FGTS"].map(p=><button key={p} onClick={()=>setComboModal(c=>({...c,product:p}))} style={{ flex:1,background:comboModal.product===p?C.accentSoft:"transparent",border:`1px solid ${comboModal.product===p?C.accent:C.border}`,color:comboModal.product===p?C.accent:C.muted,borderRadius:8,padding:"8px",fontSize:12,cursor:"pointer",fontWeight:600 }}>{p}</button>)}</div>
        <label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Banco</label>
        <input value={comboModal.bank} onChange={e=>setComboModal(c=>({...c,bank:e.target.value}))} placeholder="Ex: C6, UY3..." style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:14 }} autoFocus />
        <div style={{ display:"flex",gap:8,justifyContent:"flex-end" }}><button onClick={()=>setComboModal(null)} style={{ background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"8px 14px",fontSize:12,cursor:"pointer",fontWeight:600 }}>Cancelar</button><button onClick={()=>saveCombo(comboModal)} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700 }}>Salvar</button></div>
      </Modal>}
      {sellerModal&&<Modal title={sellerModal.id?"Editar vendedor":"Novo vendedor"} onClose={()=>setSellerModal(null)} C={C}>
        <label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Nome</label>
        <input value={sellerModal.name} onChange={e=>setSellerModal(s=>({...s,name:e.target.value}))} placeholder="Nome" style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,marginBottom:14 }} autoFocus />
        <label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Produtos</label>
        <div style={{ display:"flex",gap:8,marginBottom:14 }}>{["CLT","FGTS"].map(p=>{const sel=(sellerModal.products||[]).includes(p);return <button key={p} onClick={()=>setSellerModal(s=>{const prods=s.products.includes(p)?s.products.filter(x=>x!==p):[...s.products,p];return{...s,products:prods};})} style={{ flex:1,background:sel?C.accentSoft:"transparent",border:`1px solid ${sel?C.accent:C.border}`,color:sel?C.accent:C.muted,borderRadius:8,padding:"8px",fontSize:12,cursor:"pointer",fontWeight:600 }}>{sel?"✓ ":""}{p}</button>;})}</div>
        <label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Tipo</label>
        <div style={{ display:"flex",gap:8,marginBottom:14 }}>
          <button onClick={()=>setSellerModal(s=>({...s,is_auto:false}))} style={{ flex:1,background:!sellerModal.is_auto?C.accentSoft:"transparent",border:`1px solid ${!sellerModal.is_auto?C.accent:C.border}`,color:!sellerModal.is_auto?C.accent:C.muted,borderRadius:8,padding:"8px",fontSize:12,cursor:"pointer",fontWeight:600 }}>👤 Vendedor</button>
          <button onClick={()=>setSellerModal(s=>({...s,is_auto:true}))} style={{ flex:1,background:sellerModal.is_auto?C.purpleSoft:"transparent",border:`1px solid ${sellerModal.is_auto?C.purple:C.border}`,color:sellerModal.is_auto?C.purple:C.muted,borderRadius:8,padding:"8px",fontSize:12,cursor:"pointer",fontWeight:600 }}>🤖 Auto</button>
        </div>
        <div style={{ display:"flex",gap:8,justifyContent:"flex-end" }}><button onClick={()=>setSellerModal(null)} style={{ background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"8px 14px",fontSize:12,cursor:"pointer",fontWeight:600 }}>Cancelar</button><button onClick={()=>saveSeller(sellerModal)} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700 }}>Salvar</button></div>
      </Modal>}
    </div>
  );
}

// ─── INPUT TAB ───────────────────────────────────────────────
function InputTab({ combos, sellers, selectedDate, setSelectedDate, selectedMonth, businessDays, showToast, C, onRefresh }) {
  const [production, setProduction] = useState({});
  const [traffic, setTraffic] = useState({});
  const [dispatches, setDispatches] = useState({});
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [csvResult, setCsvResult] = useState(null);
  const [importing, setImporting] = useState(false);

  const activeCombos = combos.filter(c=>c.active);
  const activeSellers = sellers.filter(s=>s.active);
  const bdMap = Object.fromEntries((businessDays||[]).map(b=>[b.date,b.is_business_day]));

  const loadDay = useCallback(async (date) => {
    setLoading(true);
    const [prodRes,trafRes,dispRes,noteRes] = await Promise.all([
      supabase.from("daily_production").select("*").eq("date",date),
      supabase.from("daily_traffic").select("*").eq("date",date),
      supabase.from("daily_dispatches").select("*").eq("date",date),
      supabase.from("daily_notes").select("*").eq("date",date).maybeSingle(),
    ]);
    const pm = {}; (prodRes.data||[]).forEach(p=>{pm[`${p.seller_id}__${p.combo_id}`]={contracts:p.contracts,volume:p.volume};});
    setProduction(pm);
    const tm = {}; (trafRes.data||[]).forEach(t=>{tm[t.product]=t.amount;}); setTraffic(tm);
    const dm = {}; (dispRes.data||[]).forEach(d=>{dm[d.product||"TOTAL"]=d.quantity;}); setDispatches(dm);
    setNote(noteRes.data?.note||"");
    setLoading(false);
  },[]);

  useEffect(()=>{loadDay(selectedDate);},[selectedDate,loadDay]);

  const save = async () => {
    setSaving(true);
    try {
      // Production: save non-empty, delete empty
      for (const [key,val] of Object.entries(production)) {
        const [seller_id,combo_id] = key.split("__");
        const contracts = parseInt(val.contracts)||0;
        const volume = parseFloat(val.volume)||0;
        if (contracts > 0 || volume > 0) {
          await supabase.from("daily_production").upsert({date:selectedDate,seller_id,combo_id,contracts,volume},{onConflict:"date,seller_id,combo_id"});
        } else {
          // Delete if both zero/empty
          await supabase.from("daily_production").delete().eq("date",selectedDate).eq("seller_id",seller_id).eq("combo_id",combo_id);
        }
      }
      for (const [product,amount] of Object.entries(traffic)) {
        if (parseFloat(amount)>0) await supabase.from("daily_traffic").upsert({date:selectedDate,product,amount:parseFloat(amount)},{onConflict:"date,product"});
      }
      for (const [key,qty] of Object.entries(dispatches)) {
        if (parseInt(qty)>0) { const product=key==="TOTAL"?null:key; await supabase.from("daily_dispatches").upsert({date:selectedDate,product,quantity:parseInt(qty)},{onConflict:"date,product"}); }
      }
      if (note.trim()) await supabase.from("daily_notes").upsert({date:selectedDate,note:note.trim()},{onConflict:"date"});
      showToast("Dados salvos");
    } catch(e) { showToast("Erro: "+e.message,"err"); }
    setSaving(false);
  };

  const handleCSV = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const result = parseCSV(ev.target.result, combos, sellers);
      setCsvResult(result);
    };
    r.readAsText(f);
    e.target.value = "";
  };

  const importCSV = async () => {
    if (!csvResult) return;
    setImporting(true);
    try {
      const batch = csvResult.results;
      // Upsert in chunks of 50
      for (let i=0; i<batch.length; i+=50) {
        const chunk = batch.slice(i,i+50);
        await supabase.from("daily_production").upsert(chunk,{onConflict:"date,seller_id,combo_id"});
      }
      showToast(`Importados ${csvResult.totalRows} contratos em ${new Set(batch.map(r=>r.date)).size} dias`);
      setCsvResult(null);
      loadDay(selectedDate);
      if (onRefresh) onRefresh();
    } catch(e) { showToast("Erro: "+e.message,"err"); }
    setImporting(false);
  };

  const days = daysInMonth(selectedMonth);
  const setProd = (key,field,val) => setProduction(p=>({...p,[key]:{...(p[key]||{}),[field]:val}}));

  const cltCombos = activeCombos.filter(c=>c.product==="CLT");
  const fgtsCombos = activeCombos.filter(c=>c.product==="FGTS");
  const cltSellers = activeSellers.filter(s=>(s.products||[]).includes("CLT"));
  const fgtsSellers = activeSellers.filter(s=>(s.products||[]).includes("FGTS"));

  const renderProductBlock = (product,productCombos,productSellers) => {
    if (!productCombos.length||!productSellers.length) return null;
    const color = product==="CLT"?C.accent:C.purple;
    const soft = product==="CLT"?C.accentSoft:C.purpleSoft;
    let totalC=0,totalV=0;
    productSellers.forEach(s=>{productCombos.forEach(c=>{const k=`${s.id}__${c.id}`;totalC+=parseInt(production[k]?.contracts)||0;totalV+=parseFloat(production[k]?.volume)||0;});});
    return (
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12,flexWrap:"wrap",gap:6 }}>
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            <span style={{ background:soft,color,padding:"3px 10px",borderRadius:6,fontSize:13,fontWeight:700 }}>{product}</span>
            <span style={{ fontSize:12,color:C.muted }}>{productSellers.length} vendedores</span>
          </div>
          {totalC>0&&<span style={{ fontSize:12,color,fontWeight:700,fontFamily:"'DM Mono',monospace" }}>{fmtInt(totalC)} contr. · {fmt(totalV)}</span>}
        </div>
        {productSellers.map(seller=>{
          let sc=0,sv=0; productCombos.forEach(c=>{const k=`${seller.id}__${c.id}`;sc+=parseInt(production[k]?.contracts)||0;sv+=parseFloat(production[k]?.volume)||0;});
          return (
            <div key={seller.id} style={{ marginBottom:8,background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8 }}>
                <span style={{ fontSize:13,fontWeight:600,color:C.text }}>{seller.is_auto?"🤖":"👤"} {seller.name}</span>
                {sc>0&&<span style={{ fontSize:11,color:C.muted,fontFamily:"'DM Mono',monospace" }}>{fmtInt(sc)} · {fmt(sv)}{sc>0&&<span style={{ color:C.purple,marginLeft:6 }}>ticket {fmt(sv/sc)}</span>}</span>}
              </div>
              <div style={{ display:"grid",gridTemplateColumns:productCombos.length>1?`repeat(${productCombos.length},1fr)`:"1fr",gap:8 }}>
                {productCombos.map(combo=>{const k=`${seller.id}__${combo.id}`;return(
                  <div key={combo.id}><p style={{ fontSize:10,color:C.dim,margin:"0 0 4px",textTransform:"uppercase" }}>{combo.bank}</p>
                    <div style={{ display:"flex",gap:4 }}>
                      <div style={{ flex:1 }}><input type="number" placeholder="#" value={production[k]?.contracts??""} onChange={e=>setProd(k,"contracts",e.target.value)} style={{ width:"100%",boxSizing:"border-box",background:C.card,border:`1px solid ${C.border}`,color:C.text,borderRadius:6,padding:"6px 8px",fontSize:12,fontFamily:"'DM Mono',monospace",textAlign:"right" }} /></div>
                      <div style={{ flex:1 }}><input type="number" placeholder="R$" value={production[k]?.volume??""} onChange={e=>setProd(k,"volume",e.target.value)} style={{ width:"100%",boxSizing:"border-box",background:C.card,border:`1px solid ${C.border}`,color:C.text,borderRadius:6,padding:"6px 8px",fontSize:12,fontFamily:"'DM Mono',monospace",textAlign:"right" }} /></div>
                    </div></div>);})}
              </div>
            </div>);
        })}
      </div>);
  };

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
      {/* CSV Import */}
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8 }}>
        <div><p style={{ fontSize:13,fontWeight:700,margin:"0 0 2px",color:C.text }}>📎 Importar planilha</p><p style={{ fontSize:11,color:C.dim,margin:0 }}>CSV com DATA, PRODUTO, VALOR, BANCO, VENDEDOR</p></div>
        <label style={{ background:C.accent,color:"#fff",padding:"8px 16px",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:12 }}>Escolher CSV<input type="file" accept=".csv" style={{ display:"none" }} onChange={handleCSV} /></label>
      </div>
      {csvResult&&(
        <div style={{ background:C.card,border:`1px solid ${C.accent}44`,borderRadius:12,padding:16 }}>
          <p style={{ fontSize:13,fontWeight:700,margin:"0 0 8px",color:C.text }}>Preview da importação</p>
          <p style={{ fontSize:12,color:C.muted,margin:"0 0 4px" }}>{csvResult.totalRows} contratos encontrados → {csvResult.results.length} registros agregados</p>
          <p style={{ fontSize:12,color:C.muted,margin:"0 0 4px" }}>Dias: {[...new Set(csvResult.results.map(r=>r.date))].sort().map(d=>d.slice(8)).join(", ")}</p>
          {csvResult.unknownSellers.length>0&&<p style={{ fontSize:12,color:C.amber,margin:"0 0 4px" }}>⚠️ Vendedores não encontrados: {csvResult.unknownSellers.join(", ")}</p>}
          {csvResult.unknownCombos.length>0&&<p style={{ fontSize:12,color:C.amber,margin:"0 0 4px" }}>⚠️ Combos não encontrados: {csvResult.unknownCombos.join(", ")}</p>}
          <div style={{ display:"flex",gap:8,marginTop:10 }}>
            <button onClick={()=>setCsvResult(null)} style={{ background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"8px 14px",fontSize:12,cursor:"pointer",fontWeight:600 }}>Cancelar</button>
            <button onClick={importCSV} disabled={importing} style={{ background:C.green,border:"none",color:"#fff",borderRadius:8,padding:"8px 18px",fontSize:13,cursor:"pointer",fontWeight:700,opacity:importing?0.6:1 }}>{importing?"Importando...":"✅ Importar"}</button>
          </div>
        </div>
      )}
      {/* Date strip */}
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:12,overflowX:"auto" }}>
        <div style={{ display:"flex",gap:4,minWidth:"fit-content" }}>
          {days.map(d=>{const isBd=bdMap[d]===true||(bdMap[d]===undefined&&!isWeekend(d));const sel=d===selectedDate;const isT=d===today();return(
            <button key={d} onClick={()=>setSelectedDate(d)} style={{ padding:"6px 10px",borderRadius:6,border:sel?`2px solid ${C.accent}`:`1px solid ${isBd?C.border:"transparent"}`,background:sel?C.accentSoft:"transparent",color:sel?C.accent:isBd?C.text:C.dim,cursor:"pointer",fontSize:11,fontWeight:sel||isT?700:400,minWidth:44,textAlign:"center",opacity:isBd?1:0.4 }}>{dayLabel(d)}{isT&&<div style={{ width:4,height:4,borderRadius:"50%",background:C.accent,margin:"3px auto 0" }}/>}</button>);})}
        </div>
      </div>
      {loading?<p style={{ color:C.muted,textAlign:"center",padding:40 }}>Carregando...</p>:(
        <>
          {renderProductBlock("CLT",cltCombos,cltSellers)}
          {renderProductBlock("FGTS",fgtsCombos,fgtsSellers)}
          <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
            <p style={{ fontSize:14,fontWeight:700,margin:"0 0 12px",color:C.text }}>📣 Tráfego pago</p>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
              {["CLT","FGTS"].map(p=><div key={p}><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>{p} (R$)</label><input type="number" value={traffic[p]??""} onChange={e=>setTraffic(t=>({...t,[p]:e.target.value}))} placeholder="0" style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",textAlign:"right" }} /></div>)}
            </div>
          </div>
          <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
            <p style={{ fontSize:14,fontWeight:700,margin:"0 0 12px",color:C.text }}>💬 Disparos</p>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12 }}>
              {["CLT","FGTS"].map(p=><div key={p}><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>{p}</label><input type="number" value={dispatches[p]??""} onChange={e=>setDispatches(d=>({...d,[p]:e.target.value}))} placeholder="0" style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",textAlign:"right" }} /></div>)}
              <div><label style={{ fontSize:11,color:C.muted,display:"block",marginBottom:4,textTransform:"uppercase",fontWeight:700 }}>Total</label><input type="number" value={dispatches["TOTAL"]??""} onChange={e=>setDispatches(d=>({...d,TOTAL:e.target.value}))} placeholder="Se não separou" style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",textAlign:"right" }} /></div>
            </div>
          </div>
          <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
            <p style={{ fontSize:14,fontWeight:700,margin:"0 0 8px",color:C.text }}>📝 Observações</p>
            <textarea value={note} onChange={e=>setNote(e.target.value)} rows={3} placeholder="Problemas na operação, bancos fora..." style={{ width:"100%",boxSizing:"border-box",background:C.bg,border:`1px solid ${C.border}`,color:C.text,borderRadius:8,padding:"8px 12px",fontSize:13,resize:"vertical",lineHeight:1.5,fontFamily:"'DM Sans',sans-serif" }} />
          </div>
          <button onClick={save} disabled={saving} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"14px",fontSize:15,cursor:"pointer",fontWeight:700,width:"100%",opacity:saving?0.6:1 }}>{saving?"Salvando...":"💾 Salvar dia "+selectedDate.slice(8)+"/"+selectedDate.slice(5,7)}</button>
        </>
      )}
    </div>
  );
}

// ─── PULSE TAB (redesigned: per-product) ─────────────────────
function PulseTab({ combos, sellers, selectedMonth, monthConfig, businessDays, C }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("all"); // "all", "CLT", "FGTS"

  const days = daysInMonth(selectedMonth);
  const bdMap = Object.fromEntries((businessDays||[]).map(b=>[b.date,b.is_business_day]));
  const bdDays = days.filter(d=>bdMap[d]===true||(bdMap[d]===undefined&&!isWeekend(d)));
  const bdPast = bdDays.filter(d=>d<=today());
  const bdRemaining = bdDays.filter(d=>d>today());

  useEffect(()=>{(async()=>{
    setLoading(true);
    const s=days[0],e=days[days.length-1];
    const [prodRes,trafRes,dispRes,notesRes]=await Promise.all([
      supabase.from("daily_production").select("*").gte("date",s).lte("date",e),
      supabase.from("daily_traffic").select("*").gte("date",s).lte("date",e),
      supabase.from("daily_dispatches").select("*").gte("date",s).lte("date",e),
      supabase.from("daily_notes").select("*").gte("date",s).lte("date",e),
    ]);
    setData({production:prodRes.data||[],traffic:trafRes.data||[],dispatches:dispRes.data||[],notes:notesRes.data||[]});
    setLoading(false);
  })();},[selectedMonth]);

  if (loading||!data) return <p style={{ color:C.muted,textAlign:"center",padding:40 }}>Carregando...</p>;

  const comboMap = Object.fromEntries(combos.map(c=>[c.id,c]));
  const sellerMap = Object.fromEntries(sellers.map(s=>[s.id,s]));
  const contractsGoal = parseInt(monthConfig?.contracts_goal)||0;
  const revenueGoal = parseFloat(monthConfig?.revenue_goal)||0;
  const dispatchCost = parseFloat(monthConfig?.dispatch_cost)||0.15;

  // Aggregate by product
  const byProduct = {};
  ["CLT","FGTS"].forEach(p=>{byProduct[p]={contracts:0,volume:0,traffic:0,dispatches:0,sellers:{},daily:{}};});
  let totalAll = {contracts:0,volume:0,traffic:0};

  data.production.forEach(p=>{
    const combo = comboMap[p.combo_id]; if (!combo) return;
    const prod = combo.product;
    const c = p.contracts||0, v = parseFloat(p.volume||0);
    byProduct[prod].contracts += c; byProduct[prod].volume += v;
    totalAll.contracts += c; totalAll.volume += v;
    // By seller
    if (!byProduct[prod].sellers[p.seller_id]) byProduct[prod].sellers[p.seller_id]={contracts:0,volume:0};
    byProduct[prod].sellers[p.seller_id].contracts += c;
    byProduct[prod].sellers[p.seller_id].volume += v;
    // By day
    if (!byProduct[prod].daily[p.date]) byProduct[prod].daily[p.date]={contracts:0,volume:0};
    byProduct[prod].daily[p.date].contracts += c;
    byProduct[prod].daily[p.date].volume += v;
  });
  data.traffic.forEach(t=>{if(byProduct[t.product]) byProduct[t.product].traffic+=parseFloat(t.amount||0); totalAll.traffic+=parseFloat(t.amount||0);});
  data.dispatches.forEach(d=>{if(d.product&&byProduct[d.product]) byProduct[d.product].dispatches+=(d.quantity||0);});

  const totalTicket = totalAll.contracts>0?totalAll.volume/totalAll.contracts:0;
  const totalCAC = totalAll.contracts>0?(totalAll.traffic)/totalAll.contracts:0;

  const renderProductSection = (product) => {
    const d = byProduct[product];
    if (!d) return null;
    const color = product==="CLT"?C.accent:C.purple;
    const soft = product==="CLT"?C.accentSoft:C.purpleSoft;
    const ticket = d.contracts>0?d.volume/d.contracts:0;
    const cac = d.contracts>0?(d.traffic+d.dispatches*dispatchCost)/d.contracts:0;
    const dailyAvg = bdPast.length>0?d.contracts/bdPast.length:0;
    const projected = Math.round(dailyAvg*bdDays.length);
    const neededPerDay = bdRemaining.length>0?Math.ceil((contractsGoal*0.5-d.contracts)/bdRemaining.length):0; // assume 50/50 split

    // Daily chart
    const chartData = bdDays.filter(day=>day<=today()).map(day=>({
      name: new Date(day+"T12:00:00").getDate().toString(),
      Contratos: d.daily[day]?.contracts||0,
      Volume: d.daily[day]?.volume||0,
    }));

    // Seller ranking
    const ranking = Object.entries(d.sellers).map(([id,agg])=>({...agg,name:sellerMap[id]?.name||"?",is_auto:sellerMap[id]?.is_auto})).sort((a,b)=>b.contracts-a.contracts);
    const maxC = ranking[0]?.contracts||1;

    return (
      <div>
        {/* Stats */}
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:12 }}>
          <StatCard label="Contratos" value={fmtInt(d.contracts)} color={color} C={C} />
          <StatCard label="Volume" value={fmt(d.volume)} color={C.green} C={C} />
          <StatCard label="Ticket médio" value={fmt(ticket)} color={C.purple} C={C} />
          <StatCard label="CAC" value={fmt(cac)} sub={d.traffic>0?`Tráfego: ${fmt(d.traffic)}`:""} color={C.amber} C={C} />
        </div>
        {/* Projection */}
        <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16,marginBottom:12 }}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10 }}>
            <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Ritmo diário</p><p style={{ fontSize:18,fontWeight:700,color,margin:0,fontFamily:"'DM Mono',monospace" }}>{dailyAvg.toFixed(1)}</p><p style={{ fontSize:10,color:C.dim }}>contr./dia</p></div>
            <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Projeção mês</p><p style={{ fontSize:18,fontWeight:700,color:C.green,margin:0,fontFamily:"'DM Mono',monospace" }}>{fmtInt(projected)}</p><p style={{ fontSize:10,color:C.dim }}>contratos</p></div>
            <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Volume projetado</p><p style={{ fontSize:18,fontWeight:700,color:C.green,margin:0,fontFamily:"'DM Mono',monospace" }}>{fmt(bdPast.length>0?(d.volume/bdPast.length)*bdDays.length:0)}</p></div>
          </div>
        </div>
        {/* Chart */}
        {chartData.length>0&&(
          <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16,marginBottom:12 }}>
            <p style={{ fontSize:13,fontWeight:700,margin:"0 0 12px",color:C.text }}>Contratos por dia</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke={C.chartGrid} /><XAxis dataKey="name" tick={{fill:C.muted,fontSize:11}} /><YAxis tick={{fill:C.muted,fontSize:11}} /><Tooltip contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,color:C.text}} /><Bar dataKey="Contratos" fill={color} radius={[4,4,0,0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {/* Seller ranking */}
        {ranking.length>0&&(
          <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
            <p style={{ fontSize:13,fontWeight:700,margin:"0 0 12px",color:C.text }}>🏆 Ranking vendedores — {product}</p>
            <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
              {ranking.map((s,i)=>(
                <div key={i} style={{ display:"flex",alignItems:"center",gap:10,padding:"8px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8 }}>
                  <span style={{ fontSize:14,fontWeight:700,color:i===0?C.amber:C.dim,width:20 }}>{i+1}</span>
                  <span style={{ fontSize:13 }}>{s.is_auto?"🤖":"👤"}</span>
                  <span style={{ fontSize:13,fontWeight:500,flex:1,color:C.text }}>{s.name}</span>
                  <div style={{ width:80 }}><div style={{ height:4,background:C.bg,borderRadius:2,overflow:"hidden" }}><div style={{ height:"100%",width:`${(s.contracts/maxC)*100}%`,background:color,borderRadius:2 }}/></div></div>
                  <span style={{ fontSize:12,fontFamily:"'DM Mono',monospace",fontWeight:600,color,minWidth:40,textAlign:"right" }}>{fmtInt(s.contracts)}</span>
                  <span style={{ fontSize:12,fontFamily:"'DM Mono',monospace",color:C.green,minWidth:80,textAlign:"right" }}>{fmt(s.volume)}</span>
                  <span style={{ fontSize:11,fontFamily:"'DM Mono',monospace",color:C.purple,minWidth:70,textAlign:"right" }}>tk {fmt(s.contracts>0?s.volume/s.contracts:0)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const views = [
    {id:"all",label:"Geral",icon:"📊"},
    {id:"CLT",label:"CLT",icon:"💼"},
    {id:"FGTS",label:"FGTS",icon:"🏦"},
  ];

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
      {/* View selector */}
      <div style={{ display:"flex",gap:2,background:C.card,borderRadius:10,padding:3,border:`1px solid ${C.border}` }}>
        {views.map(v=><button key={v.id} onClick={()=>setView(v.id)} style={{ flex:1,padding:"10px 8px",border:"none",borderRadius:8,cursor:"pointer",background:view===v.id?C.accent:"transparent",color:view===v.id?"#fff":C.muted,fontWeight:600,fontSize:13 }}>{v.icon} {v.label}</button>)}
      </div>

      {view==="all"&&(
        <>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10 }}>
            <StatCard label="Total contratos" value={fmtInt(totalAll.contracts)} sub={contractsGoal>0?`Meta: ${fmtInt(contractsGoal)}`:""} color={C.green} C={C} />
            <StatCard label="Total volume" value={fmt(totalAll.volume)} sub={revenueGoal>0?`Meta: ${fmt(revenueGoal)}`:""} color={C.green} C={C} />
            <StatCard label="Ticket médio" value={fmt(totalTicket)} color={C.purple} C={C} />
            <StatCard label="CAC geral" value={fmt(totalCAC)} sub={`Tráfego: ${fmt(totalAll.traffic)}`} color={C.amber} C={C} />
          </div>
          {/* Progress bar */}
          {contractsGoal>0&&(
            <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16 }}>
              <div style={{ display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6 }}>
                <span style={{ color:C.muted }}>{fmtPct(totalAll.contracts/contractsGoal*100)} da meta</span>
                <span style={{ color:C.green,fontWeight:700 }}>{fmtInt(totalAll.contracts)} / {fmtInt(contractsGoal)}</span>
              </div>
              <div style={{ height:8,background:C.bg,borderRadius:4,overflow:"hidden",marginBottom:12 }}>
                <div style={{ height:"100%",width:`${Math.min(totalAll.contracts/contractsGoal*100,100)}%`,background:totalAll.contracts/contractsGoal>=1?C.green:totalAll.contracts/contractsGoal>=0.7?C.amber:C.red,borderRadius:4,transition:"width 0.5s" }}/>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10 }}>
                <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Ritmo</p><p style={{ fontSize:16,fontWeight:700,color:C.accent,margin:0 }}>{(bdPast.length>0?totalAll.contracts/bdPast.length:0).toFixed(1)}/dia</p></div>
                <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Projeção</p><p style={{ fontSize:16,fontWeight:700,color:C.green,margin:0 }}>{fmtInt(bdPast.length>0?Math.round(totalAll.contracts/bdPast.length*bdDays.length):0)}</p></div>
                <div><p style={{ fontSize:10,color:C.muted,margin:"0 0 2px",textTransform:"uppercase" }}>Falta/dia</p><p style={{ fontSize:16,fontWeight:700,color:bdRemaining.length>0&&(contractsGoal-totalAll.contracts)/bdRemaining.length>(totalAll.contracts/(bdPast.length||1))*1.3?C.red:C.green,margin:0 }}>{bdRemaining.length>0?Math.ceil((contractsGoal-totalAll.contracts)/bdRemaining.length):"✓"}</p><p style={{ fontSize:10,color:C.dim }}>{bdRemaining.length} dias</p></div>
              </div>
            </div>
          )}
          {/* Side by side CLT vs FGTS comparison */}
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            {["CLT","FGTS"].map(p=>{
              const d=byProduct[p]; const tk=d.contracts>0?d.volume/d.contracts:0; const cac=d.contracts>0?d.traffic/d.contracts:0;
              const color=p==="CLT"?C.accent:C.purple;
              return (
                <div key={p} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16,cursor:"pointer" }} onClick={()=>setView(p)}>
                  <p style={{ fontSize:15,fontWeight:700,color,margin:"0 0 10px" }}>{p} →</p>
                  {[["Contratos",fmtInt(d.contracts)],["Volume",fmt(d.volume)],["Ticket",fmt(tk)],["Tráfego",fmt(d.traffic)],["CAC",fmt(cac)]].map(([l,v])=>(
                    <div key={l} style={{ display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4 }}>
                      <span style={{ color:C.muted }}>{l}</span><span style={{ fontFamily:"'DM Mono',monospace",fontWeight:500,color:C.text }}>{v}</span>
                    </div>
                  ))}
                  <p style={{ fontSize:11,color:C.dim,margin:"8px 0 0",textAlign:"center" }}>Clique para detalhes →</p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {(view==="CLT"||view==="FGTS")&&renderProductSection(view)}
    </div>
  );
}

// ─── MONTH TABLE ─────────────────────────────────────────────
function MonthTableTab({ combos, sellers, selectedMonth, businessDays, C }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const days = daysInMonth(selectedMonth);
  const bdMap = Object.fromEntries((businessDays||[]).map(b=>[b.date,b.is_business_day]));
  const comboMap = Object.fromEntries(combos.map(c=>[c.id,c]));

  useEffect(()=>{(async()=>{setLoading(true);
    const [prodRes,trafRes,notesRes]=await Promise.all([
      supabase.from("daily_production").select("*").gte("date",days[0]).lte("date",days[days.length-1]),
      supabase.from("daily_traffic").select("*").gte("date",days[0]).lte("date",days[days.length-1]),
      supabase.from("daily_notes").select("*").gte("date",days[0]).lte("date",days[days.length-1]),
    ]);
    setData({production:prodRes.data||[],traffic:trafRes.data||[],notes:notesRes.data||[]});
    setLoading(false);
  })();},[selectedMonth]);

  if (loading||!data) return <p style={{ color:C.muted,textAlign:"center",padding:40 }}>Carregando...</p>;

  const noteMap = Object.fromEntries(data.notes.map(n=>[n.date,n.note]));
  const dayAgg = {};
  days.forEach(d=>{dayAgg[d]={contracts:0,volume:0,traffic:0,byProduct:{}};});
  data.production.forEach(p=>{if(dayAgg[p.date]){dayAgg[p.date].contracts+=p.contracts||0;dayAgg[p.date].volume+=parseFloat(p.volume||0);const combo=comboMap[p.combo_id];if(combo){if(!dayAgg[p.date].byProduct[combo.product]) dayAgg[p.date].byProduct[combo.product]={contracts:0,volume:0};dayAgg[p.date].byProduct[combo.product].contracts+=p.contracts||0;dayAgg[p.date].byProduct[combo.product].volume+=parseFloat(p.volume||0);}}});
  data.traffic.forEach(t=>{if(dayAgg[t.date]) dayAgg[t.date].traffic+=parseFloat(t.amount||0);});
  const filledDays = days.filter(d=>(bdMap[d]===true||(bdMap[d]===undefined&&!isWeekend(d)))&&dayAgg[d]?.contracts>0);
  const avgC = filledDays.length>0?filledDays.reduce((s,d)=>s+dayAgg[d].contracts,0)/filledDays.length:0;

  return (
    <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden" }}>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
          <thead><tr style={{ background:C.accentSoft }}>
            <th style={{ padding:"10px 12px",textAlign:"left",color:C.muted,fontSize:11,fontWeight:700,position:"sticky",left:0,background:C.card,zIndex:2,minWidth:60 }}>Dia</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.accent,fontWeight:700 }}>CLT #</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.accent,fontWeight:700 }}>CLT R$</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.purple,fontWeight:700 }}>FGTS #</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.purple,fontWeight:700 }}>FGTS R$</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.green,fontWeight:700 }}>Total #</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.green,fontWeight:700 }}>Total R$</th>
            <th style={{ padding:"10px 8px",textAlign:"right",color:C.amber,fontWeight:700 }}>Tráfego</th>
            <th style={{ padding:"10px 12px",textAlign:"left",color:C.muted,fontWeight:700,minWidth:120 }}>Obs</th>
          </tr></thead>
          <tbody>
            {days.map(d=>{const isBd=bdMap[d]===true||(bdMap[d]===undefined&&!isWeekend(d));if(!isBd) return null;const a=dayAgg[d];const clt=a.byProduct["CLT"]||{contracts:0,volume:0};const fgts=a.byProduct["FGTS"]||{contracts:0,volume:0};const isPast=d<=today();const isGood=a.contracts>=avgC&&avgC>0;const isBad=a.contracts>0&&a.contracts<avgC*0.5;const rowBg=!isPast?"transparent":isGood?"rgba(34,197,94,0.04)":isBad?"rgba(239,68,68,0.04)":"transparent";
              return <tr key={d} style={{ background:rowBg,borderTop:`1px solid ${C.border}` }}>
                <td style={{ padding:"8px 12px",fontWeight:600,color:d===today()?C.accent:C.text,position:"sticky",left:0,background:C.card,zIndex:1 }}>{dayLabel(d)}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:clt.contracts>0?C.text:C.dim }}>{clt.contracts||"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:clt.volume>0?C.text:C.dim }}>{clt.volume>0?fmt(clt.volume):"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:fgts.contracts>0?C.text:C.dim }}>{fgts.contracts||"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:fgts.volume>0?C.text:C.dim }}>{fgts.volume>0?fmt(fgts.volume):"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:a.contracts>0?C.green:C.dim }}>{a.contracts||"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:a.volume>0?C.green:C.dim }}>{a.volume>0?fmt(a.volume):"—"}</td>
                <td style={{ padding:"8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:a.traffic>0?C.amber:C.dim }}>{a.traffic>0?fmt(a.traffic):"—"}</td>
                <td style={{ padding:"8px 12px",fontSize:11,color:C.dim,fontStyle:"italic",maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{noteMap[d]||""}</td>
              </tr>;})}
          </tbody>
          <tfoot><tr style={{ borderTop:`2px solid ${C.accent}`,background:C.accentSoft }}>
            <td style={{ padding:"10px 12px",fontWeight:700,color:C.text,position:"sticky",left:0,background:C.card }}>TOTAL</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.accent }}>{fmtInt(Object.values(dayAgg).reduce((s,d)=>s+(d.byProduct?.CLT?.contracts||0),0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.accent }}>{fmt(Object.values(dayAgg).reduce((s,d)=>s+(d.byProduct?.CLT?.volume||0),0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.purple }}>{fmtInt(Object.values(dayAgg).reduce((s,d)=>s+(d.byProduct?.FGTS?.contracts||0),0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.purple }}>{fmt(Object.values(dayAgg).reduce((s,d)=>s+(d.byProduct?.FGTS?.volume||0),0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.green }}>{fmtInt(Object.values(dayAgg).reduce((s,d)=>s+d.contracts,0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.green }}>{fmt(Object.values(dayAgg).reduce((s,d)=>s+d.volume,0))}</td>
            <td style={{ padding:"10px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.amber }}>{fmt(Object.values(dayAgg).reduce((s,d)=>s+d.traffic,0))}</td>
            <td/>
          </tr></tfoot>
        </table>
      </div>
    </div>
  );
}

// ─── DOWNLOAD TAB ────────────────────────────────────────────
function DownloadTab({ selectedMonth, C, showToast }) {
  const [exporting, setExporting] = useState(false);
  const exportJSON = async () => {
    setExporting(true);
    try {
      const days=daysInMonth(selectedMonth);const s=days[0],e=days[days.length-1];
      const [combos,sellers,prod,traf,disp,notes,config,bd]=await Promise.all([
        supabase.from("product_combos").select("*"),supabase.from("sellers").select("*"),
        supabase.from("daily_production").select("*").gte("date",s).lte("date",e),
        supabase.from("daily_traffic").select("*").gte("date",s).lte("date",e),
        supabase.from("daily_dispatches").select("*").gte("date",s).lte("date",e),
        supabase.from("daily_notes").select("*").gte("date",s).lte("date",e),
        supabase.from("monthly_config").select("*").eq("month",selectedMonth).maybeSingle(),
        supabase.from("business_days").select("*").gte("date",s).lte("date",e),
      ]);
      const data={month:selectedMonth,exported_at:new Date().toISOString(),combos:combos.data,sellers:sellers.data,production:prod.data,traffic:traf.data,dispatches:disp.data,notes:notes.data,config:config.data,business_days:bd.data};
      const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`rbs_vendas_${selectedMonth}.json`;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
      showToast("JSON exportado");
    } catch(e){showToast("Erro: "+e.message,"err");} setExporting(false);
  };
  const exportCSV = async () => {
    setExporting(true);
    try {
      const days=daysInMonth(selectedMonth);
      const [combos,sellers,prod]=await Promise.all([
        supabase.from("product_combos").select("*"),supabase.from("sellers").select("*"),
        supabase.from("daily_production").select("*").gte("date",days[0]).lte("date",days[days.length-1]),
      ]);
      const cm=Object.fromEntries((combos.data||[]).map(c=>[c.id,c]));const sm=Object.fromEntries((sellers.data||[]).map(s=>[s.id,s]));
      let csv="Data,Vendedor,Produto,Banco,Contratos,Volume\n";
      (prod.data||[]).forEach(p=>{const c=cm[p.combo_id]||{};const s=sm[p.seller_id]||{};csv+=`${p.date},${s.name||""},${c.product||""},${c.bank||""},${p.contracts},${p.volume}\n`;});
      const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`rbs_vendas_${selectedMonth}.csv`;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
      showToast("CSV exportado");
    } catch(e){showToast("Erro: "+e.message,"err");} setExporting(false);
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
      <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:20 }}>
        <p style={{ fontSize:16,fontWeight:700,margin:"0 0 6px",color:C.text }}>⬇️ Exportar — {monthLabel(selectedMonth)}</p>
        <p style={{ fontSize:13,color:C.muted,margin:"0 0 18px" }}>Baixe dados para análise ou backup.</p>
        <div style={{ display:"flex",gap:10,flexWrap:"wrap" }}>
          <button onClick={exportJSON} disabled={exporting} style={{ background:C.accent,border:"none",color:"#fff",borderRadius:8,padding:"10px 18px",fontSize:13,cursor:"pointer",fontWeight:700 }}>📦 JSON (IA / backup)</button>
          <button onClick={exportCSV} disabled={exporting} style={{ background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"10px 18px",fontSize:12,cursor:"pointer",fontWeight:600 }}>📊 CSV (Excel)</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState(()=>localStorage.getItem("rbs_theme")||"dark");
  const [tab, setTab] = useState("pulse");
  const [selectedMonth, setSelectedMonth] = useState(toMonthKey(today()));
  const [selectedDate, setSelectedDate] = useState(today());
  const [combos, setCombos] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [monthConfig, setMonthConfig] = useState(null);
  const [businessDays, setBusinessDays] = useState([]);
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const T = THEMES[theme] || THEMES.dark;
  C = T; // Update module-level C for child components

  const showToast = (msg,type="ok") => { setToast({msg,type}); setTimeout(()=>setToast(null),3500); };
  const toggleTheme = () => { const next=theme==="dark"?"light":"dark"; setTheme(next); localStorage.setItem("rbs_theme",next); };

  const loadBase = useCallback(async()=>{
    const days=daysInMonth(selectedMonth);
    const [combosRes,sellersRes,configRes,bdRes]=await Promise.all([
      supabase.from("product_combos").select("*").order("sort_order"),
      supabase.from("sellers").select("*").order("sort_order"),
      supabase.from("monthly_config").select("*").eq("month",selectedMonth).maybeSingle(),
      supabase.from("business_days").select("*").gte("date",days[0]).lte("date",days[days.length-1]),
    ]);
    setCombos(combosRes.data||[]);setSellers(sellersRes.data||[]);setMonthConfig(configRes.data||null);setBusinessDays(bdRes.data||[]);setLoaded(true);
  },[selectedMonth]);

  useEffect(()=>{loadBase();},[loadBase]);
  useEffect(()=>{const mk=toMonthKey(today());if(selectedMonth===mk) setSelectedDate(today()); else setSelectedDate(`${selectedMonth}-01`);},[selectedMonth]);

  const tabs = [
    {id:"pulse",label:"Pulso",icon:"🏠"},
    {id:"input",label:"Entrada",icon:"✏️"},
    {id:"month",label:"Mês",icon:"📅"},
    {id:"download",label:"Export",icon:"⬇️"},
    {id:"config",label:"Config",icon:"⚙️"},
  ];

  if (!loaded) return <div style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:T.bg }}><p style={{ color:T.muted,fontFamily:"'DM Sans',sans-serif" }}>Conectando...</p></div>;

  return (
    <div style={{ background:T.bg,minHeight:"100vh",fontFamily:"'DM Sans',sans-serif",color:T.text,transition:"background 0.3s" }}>
      <div style={{ maxWidth:1200,margin:"0 auto",padding:"0 20px 100px" }}>
        {/* Header */}
        <div style={{ position:"sticky",top:0,zIndex:50,background:T.bg,paddingTop:14,paddingBottom:10,borderBottom:`1px solid ${T.border}` }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,flexWrap:"wrap",gap:10 }}>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <img src={LOGO_B64} alt="RBS" style={{ height:36,filter:T.logoFilter,objectFit:"contain" }} />
              <div>
                <h1 style={{ margin:0,fontSize:20,fontWeight:700,letterSpacing:"-0.02em" }}>RBS Vendas</h1>
                <p style={{ margin:"1px 0 0",fontSize:11,color:T.dim }}>Painel de performance comercial</p>
              </div>
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:8 }}>
              <button onClick={toggleTheme} title={theme==="dark"?"Modo claro":"Modo escuro"} style={{ background:T.card,border:`1px solid ${T.border}`,color:T.text,borderRadius:8,padding:"6px 12px",cursor:"pointer",fontSize:14 }}>{theme==="dark"?"☀️":"🌙"}</button>
              <button onClick={()=>{const i=MONTHS_LIST.indexOf(selectedMonth);if(i>0)setSelectedMonth(MONTHS_LIST[i-1]);}} style={{ background:T.card,border:`1px solid ${T.border}`,color:T.text,borderRadius:8,padding:"6px 12px",cursor:"pointer" }}>◀</button>
              <span style={{ fontSize:14,fontWeight:700,color:T.accent,minWidth:90,textAlign:"center" }}>{monthLabel(selectedMonth)}</span>
              <button onClick={()=>{const i=MONTHS_LIST.indexOf(selectedMonth);if(i<MONTHS_LIST.length-1)setSelectedMonth(MONTHS_LIST[i+1]);}} style={{ background:T.card,border:`1px solid ${T.border}`,color:T.text,borderRadius:8,padding:"6px 12px",cursor:"pointer" }}>▶</button>
            </div>
          </div>
          <div style={{ display:"flex",gap:2,background:T.card,borderRadius:10,padding:3 }}>
            {tabs.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1,padding:"10px 4px",border:"none",borderRadius:8,cursor:"pointer",background:tab===t.id?T.accent:"transparent",color:tab===t.id?"#fff":T.muted,fontWeight:600,fontSize:13,transition:"background 0.2s" }}>{t.icon} {t.label}</button>)}
          </div>
        </div>
        <div style={{ paddingTop:14 }}>
          {tab==="pulse"&&<PulseTab combos={combos} sellers={sellers} selectedMonth={selectedMonth} monthConfig={monthConfig} businessDays={businessDays} C={T} />}
          {tab==="input"&&<InputTab combos={combos} sellers={sellers} selectedDate={selectedDate} setSelectedDate={setSelectedDate} selectedMonth={selectedMonth} businessDays={businessDays} showToast={showToast} C={T} onRefresh={loadBase} />}
          {tab==="month"&&<MonthTableTab combos={combos} sellers={sellers} selectedMonth={selectedMonth} businessDays={businessDays} C={T} />}
          {tab==="download"&&<DownloadTab selectedMonth={selectedMonth} C={T} showToast={showToast} />}
          {tab==="config"&&<SettingsTab combos={combos} sellers={sellers} monthConfig={monthConfig} businessDays={businessDays} selectedMonth={selectedMonth} onRefresh={loadBase} showToast={showToast} C={T} />}
        </div>
        <Toast toast={toast} C={T} />
      </div>
    </div>
  );
}
