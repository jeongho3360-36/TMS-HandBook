/* =====================================================================
   TMS업무수첩 — 대기오염물질 발생량 산정 (독립 모듈)
   - index.html의 계산기 목록(CALCS · CALC_UI)에 스스로 등록합니다.
   - 저장 키: stk_emisForm(입력값), stk_emisHist(산정 이력). 다른 기능의 데이터는 건드리지 않습니다.
   - 고시 배출계수 데이터는 emission-factors.js (원문에서 자동 추출)

   근거 (국가법령정보센터 원문 확인: 2026. 12. 15.)
   - 대기환경보전법 시행규칙 제42조 ① : 발생량 = 시간당 발생량 × 일일조업시간 × 연간가동일수
   - 같은 규칙 제43조 : 시간당 발생량은 [별표 10]에서 정한 방법으로 산정
   - 같은 규칙 제44조 : 일일조업시간 24시간, 연간가동일수 365일 기준 (인정 시설 예외)
   - [별표 10] (개정 2025. 5. 23.) 제1호 : 시간당 발생량 = 배출계수 × 시간당 최대 연료사용량
       가목 표 = 아래 FUELS (원문 표 그대로)
       나목 : 가목 외 연료·공정 → 국립환경과학원장 고시
   - 「배출시설의 대기오염물질 배출계수 고시」(국립환경과학원고시 제2026-21호, 2026. 6. 26.)
       제4조 별표 1(연료 사용 시설), 별표 2(연료 미사용 시설), 별표 3(기타연료)
       제5조 혼소 등은 가장 큰 값, 제6조 산정식·대체 방법
   ===================================================================== */
(function(){
"use strict";
if(typeof CALCS === "undefined" || typeof CALC_UI === "undefined") return;
const NT = window.EMIS_NOTICE || { t3:[], proc:[], title:"배출시설의 대기오염물질 배출계수 고시", no:"", date:"", checked:"", url:"" };

/* ---------- 법령 정보 ---------- */
const LAW = {
  rule: "대기환경보전법 시행규칙",
  table: "[별표 10] 배출시설의 시간당 대기오염물질 발생량 산정방법(제43조 관련)",
  tableRev: "2025. 5. 23.",
  checked: "2026. 12. 15.",
  url: "https://www.law.go.kr/법령/대기환경보전법시행규칙",
  jo: n => "https://www.law.go.kr/법령/대기환경보전법시행규칙/제"+n+"조"
};
const NT_CITE = "「"+NT.title+"」("+NT.no+", "+NT.date+")";

/* ---------- 시행규칙 [별표 10] 제1호 가목 <대기오염물질 배출계수> ----------
   값: 숫자 또는 식 { k, x:"S"|"A", add }  →  k × x + add
   h: 난방, i: 산업, p: 발전,  pAlt: 발전 칸에 함께 적힌 주 1)·2) 값
   황산화물은 원문에서 난방·산업·발전 세 칸이 합쳐진 한 값(all)
   S·A 기본값: 비고 1·2 (등유 0.001%는 연료명의 황함량) */
const NOTE_ALT = { 1:"가스터빈", 2:"내연기관" };
const KIND = {
  oil:  { efu:"g/L",  units:["L","kL","m³"], oilM3:true },
  coal: { efu:"g/kg", units:["kg","ton"] },
  lng:  { efu:"g/m³", units:["m³","kg"], bridges:[["mass","gas",1.238,"1 kg = 1.238 ㎥"]] },
  lpg:  { efu:"g/kg", units:["kg","ton","L","m³"], bridges:[["mass","liq",1.97,"1 kg = 1.97 ℓ"],["mass","gas",0.529,"1 kg = 0.529 ㎥"]] }
};
const S_ = (k, add) => ({ k, x:"S", add: add || 0 });
const A_ = k => ({ k, x:"A", add:0 });
const FUELS = [
  { id:"kero0001", name:"등유 (황함량 0.001%)", kind:"oil", S:{ def:0.001, src:"연료명의 황함량" },
    dust:{ h:0.05, i:0.05, p:0.05 }, sox:{ all:S_(17.0) }, nox:{ h:2.16, i:2.16, p:2.16 } },
  { id:"kero01", name:"등유 (황함량 0.1%)", kind:"oil", S:{ def:0.1, src:"비고 2" },
    dust:{ h:0.24, i:0.24, p:0.24, pAlt:{ v:0.07, n:1 } }, sox:{ all:S_(17.0) }, nox:{ h:2.40, i:2.40, p:2.40, pAlt:{ v:14.7, n:1 } } },
  { id:"diesel", name:"경유 (황함량 0.1, 0.05%)", kind:"oil", S:{ choices:[0.1, 0.05], src:"연료명의 황함량" },
    dust:{ h:0.24, i:0.24, p:0.24, pAlt:{ v:1.67, n:2 } }, sox:{ all:S_(17.0) }, nox:{ h:2.40, i:2.40, p:2.40, pAlt:{ v:53.4, n:2 } } },
  { id:"ba", name:"B-A유", kind:"oil",
    dust:{ h:0.84, i:0.84, p:0.84 }, sox:{ all:5.28 }, nox:{ h:5.99, i:5.99, p:5.99 } },
  { id:"bb", name:"B-B유", kind:"oil", S:{ def:1.2, src:"비고 2" },
    dust:{ h:1.20, i:1.20, p:1.20 }, sox:{ all:S_(14.3) }, nox:{ h:2.47, i:2.47, p:2.47 } },
  { id:"bc", name:"B-C유 (황함량 0.3~4.0%)", kind:"oil", S:{ def:"", min:0.3, max:4.0, src:"황 함유분석표 등으로 확인" },
    dust:{ h:S_(1.1, 0.39), i:S_(1.1, 0.39), p:S_(1.1, 0.39) }, sox:{ all:S_(14.3) }, nox:{ h:6.64, i:6.64, p:6.64 } },
  { id:"anth", name:"무연탄", kind:"coal", S:{ def:0.7, src:"비고 2" }, A:{ def:40, src:"비고 1" },
    dust:{ h:A_(5.0), i:A_(5.0), p:A_(5.0) }, sox:{ all:S_(19.5) }, nox:{ h:5.83, i:5.83, p:9.00 } },
  { id:"bitu", name:"유연탄", kind:"coal", S:{ def:0.5, src:"비고 2" }, A:{ def:10, src:"비고 1" },
    dust:{ h:A_(5.0), i:A_(5.0), p:A_(5.0) }, sox:{ all:S_(19.0) }, nox:{ h:4.55, i:5.55, p:7.50 } },
  { id:"lng", name:"액화천연가스(LNG)", kind:"lng",
    dust:{ h:0.03, i:0.03, p:0.03 }, sox:{ all:0.01 }, nox:{ h:3.70, i:3.70, p:6.04, pAlt:{ v:42.9, n:2 } } },
  { id:"lpg", name:"액화석유가스(LPG)", kind:"lpg",
    dust:{ h:0.07, i:0.07, p:0.07 }, sox:{ all:0.01 }, nox:{ h:2.18, i:2.28, p:2.28 } }
];
const POLS = [["dust","먼지"],["sox","황산화물"],["nox","질소산화물"]];
const USES = [["h","난방"],["i","산업"],["p","발전"]];
const SRCS = [["rule","규칙 별표 10"],["n3","고시 별표 3"],["proc","고시 별표 1·2"]];
const LIQ_OTHER = "기타 액체연료";   // 정제연료유는 이 항목으로 적용 (원문에는 '기타 액체연료'로만 기재)

/* ---------- 단위 ---------- */
const QU = { "L":["liq",1], "kL":["liq",1000], "m³":["gas",1], "km3":["gas",1000], "kg":["mass",1], "ton":["mass",1000],
             "m2":["area",1], "구":["ea",1], "raw":["raw",1] };
const EFU = { "g/L":[1,"L"], "g/m³":[1,"m³"], "g/kg":[1,"kg"], "kg/kL":[1000,"kL"], "kg/m³":[1000,"m³"], "kg/km3":[1000,"km3"], "kg/ton":[1000,"ton"] };
const DIRECT_QU = ["L","kL","m³","km3","kg","ton"];
const uLabel = u => ({ "L":"ℓ", "m³":"㎥", "km3":"10³㎥", "kL":"㎘", "m2":"㎡", "raw":"단위량" })[u] || u;
const efuLabel = u => u.replace(/\/(.+)$/, (_, d) => "/"+uLabel(d));

/* 사용량 1 단위(u)를 배출계수 분모 단위(d)로 바꾸는 배수. 근거 없는 환산은 null */
function unitFactor(u, d, ctx){
  if(u === d) return { f:1, how:"" };
  const dim = x => (x === "m³" && ctx.oilM3) ? ["liq", 1000] : QU[x];
  const [du, bu] = dim(u), [dd, bd] = dim(d);
  if(du === dd) return { f: bu / bd, how: uLabel(u)+" → "+uLabel(d)+" (1 "+uLabel(u)+" = "+fmtN(bu / bd, 4)+" "+uLabel(d)+")" };
  for(const [a, b, k, txt] of (ctx.bridges || [])){
    if(du === a && dd === b) return { f: bu * k / bd, how: txt+" ([별표 10] 비고 4)" };
    if(du === b && dd === a) return { f: bu / k / bd, how: txt+" ([별표 10] 비고 4)" };
  }
  return null;
}
/* 고시 단위 글자 → 배출계수 단위 정보 */
function noticeUnit(unit, isProc){
  if(!isProc){
    if(/10³㎥/.test(unit)) return { mul:1000, den:"km3", units:["m³","km3"], ctx:{} };
    if(/㎘/.test(unit))    return { mul:1000, den:"kL",  units:["L","kL","m³"], ctx:{ oilM3:true } };
    return { mul:1000, den:"ton", units:["kg","ton"], ctx:{} };
  }
  const m = unit.match(/\(([^()]*)\)\s*$/), d = m ? m[1] : "";
  if(d === "ton") return { mul:1000, den:"ton", units:["ton","kg"], ctx:{} };
  if(d === "㎡")  return { mul:1000, den:"m2", units:["m2"], ctx:{} };
  if(d === "구")  return { mul:1000, den:"구", units:["구"], ctx:{} };
  return { mul:1000, den:"raw", units:["raw"], ctx:{}, noUnit:true };
}

/* ---------- 숫자 ---------- */
const toN = v => { const s = String(v ?? "").replace(/,/g, "").trim(); if(s === "") return NaN; const n = Number(s); return isFinite(n) ? n : NaN; };
/* 표시할 때만 자릿수 처리 (중간 계산값은 반올림하지 않음) */
const fmtN = (n, d) => isFinite(n) ? n.toLocaleString("ko-KR", { maximumFractionDigits:d }) : "—";
const signed = (n, d) => { if(!isFinite(n)) return "—"; const a = Math.abs(n), shown = Number(a.toFixed(d)); return (shown === 0 ? "" : n > 0 ? "+" : "−")+fmtN(a, d); };
/* 계수 값: 숫자 · {k,x,add} · 원문 문자열("0.24", "17.0S", "5.0A") */
function parseV(v){
  if(v == null || v === "") return null;
  if(typeof v === "number" || typeof v === "object") return v;
  const m = String(v).match(/^([\d.]+)\s*([SA])(?:\+([\d.]+))?$/);
  return m ? { k:Number(m[1]), x:m[2], add: m[3] ? Number(m[3]) : 0, raw:v } : Number(v);
}
const exprTxt = v => v == null ? "—" : typeof v === "number" ? v.toFixed(2) : typeof v === "string" ? v : (v.k.toFixed(1)+v.x+(v.add ? "+"+v.add : ""));

/* ---------- 상태 ---------- */
const N3_LIQ = Math.max(0, NT.t3.findIndex(x => x.name === LIQ_OTHER));
const BLANK = { mode:"law", src:"rule", fac:"", stack:"", fuel:"kero01", n3:String(N3_LIQ), proc:"", pq:"", use:"i", pol:"dust", alt:false, S:"", A:"",
                fuelName:"", polName:"", ef:"", efu:"g/L", efSrc:"", q:"", qu:"L", h:"24", d:"365", eff:"" };
const EXAMPLE = Object.assign({}, BLANK, { mode:"law", src:"n3", n3:String(N3_LIQ), fac:"예시 — 허가증 검산 사례", stack:"1", fuelName:"정제연료유",
                  pol:"dust", q:"354.2", qu:"L", h:"24", d:"180", eff:"70" });
const loadState = () => Object.assign({}, BLANK, store.get("emisForm", {}) || {});
const fuelOf = id => FUELS.find(f => f.id === id) || FUELS[0];
const n3Of = i => NT.t3[+i] || NT.t3[0];
const procOf = i => i === "" ? null : NT.proc[+i] || null;
function resetFuelDefaults(S){
  if(S.src === "rule"){
    const f = fuelOf(S.fuel);
    S.S = f.S ? String(f.S.choices ? f.S.choices[0] : f.S.def) : "";
    S.A = f.A ? String(f.A.def) : "";
    if(!KIND[f.kind].units.includes(S.qu)) S.qu = KIND[f.kind].units[0];
    if(!(f[S.pol] && f[S.pol].pAlt)) S.alt = false;
  }else if(S.src === "n3"){
    const u = noticeUnit(n3Of(S.n3).unit, false); if(!u.units.includes(S.qu)) S.qu = u.units[0];
  }else{
    const p = procOf(S.proc); if(p){ const u = noticeUnit(p.unit, true); if(!u.units.includes(S.qu)) S.qu = u.units[0]; }
  }
}

/* ---------- 산정 ---------- */
function evalV(v, S, r, meta){
  if(typeof v === "number") return v;
  const x = toN(v.x === "S" ? S.S : S.A), nm = v.x === "S" ? "황함량(S)" : "회분함량(A)";
  r.efExpr = v.k.toFixed(1)+" × "+v.x+"("+fmtN(x, 4)+")"+(v.add ? " + "+v.add : "");
  if(!isFinite(x)) r.warn.push(nm+" 값(%)을 입력하세요.");
  else if(meta && meta.min != null && (x < meta.min || x > meta.max)) r.warn.push("입력한 황함량 "+x+"%가 [별표 10] 표의 범위("+meta.min+"~"+meta.max+"%) 밖입니다. 적용 근거 확인 필요.");
  else if(meta && meta.def !== "" && meta.def != null && x !== meta.def) r.warn.push(nm+" "+x+"은(는) [별표 10] "+meta.src+"의 값("+meta.def+")과 다릅니다. 적용 근거 확인 필요.");
  return v.k * x + v.add;
}
function compute(S){
  const r = { warn:[], info:[], ok:false, efExpr:"" };
  let efVal = NaN, efMul, efDen, efUnitTxt, ctx = {}, fuelName, polName = POLS.find(p => p[0] === S.pol)[1], efSrc, basis;
  if(S.mode === "law" && S.src === "rule"){
    const f = fuelOf(S.fuel), k = KIND[f.kind], cell = f[S.pol];
    fuelName = f.name;
    let v = S.pol === "sox" ? cell.all : cell[S.use];
    let useTxt = S.pol === "sox" ? "난방·산업·발전 공통" : USES.find(u => u[0] === S.use)[1];
    if(S.use === "p" && S.alt && cell.pAlt){ v = cell.pAlt.v; useTxt = "발전 · 주 "+cell.pAlt.n+") "+NOTE_ALT[cell.pAlt.n]; }
    efVal = evalV(v, S, r, typeof v === "object" ? f[v.x] : null);
    [efMul, efDen] = EFU[k.efu]; efUnitTxt = efuLabel(k.efu);
    ctx = { oilM3: k.oilM3, bridges: k.bridges };
    efSrc = LAW.rule+" [별표 10] 제1호가목 (개정 "+LAW.tableRev+") · "+fuelName+" · "+polName+" · "+useTxt;
    basis = "「"+LAW.rule+"」 제42조, 제43조 및 [별표 10] 제1호가목";
    if(f.kind === "lng") r.info.push("LNG 배출계수 단위는 ㎥입니다([별표 10] 비고 3). 허가증 사용량이 Nm³ 등 다른 기준이면 기준 상태를 확인하세요.");
  }else if(S.mode === "law" && S.src === "n3"){
    const t = n3Of(S.n3), u = noticeUnit(t.unit, false), v = parseV(t[S.pol]);
    const real = S.fuelName.trim();
    fuelName = real ? real+" (고시 [별표 3] '"+t.name+"' 적용)" : t.name; r.fuelShort = real || t.name;
    if(v == null){ r.warn.push("고시 [별표 3]의 '"+t.name+"'에는 "+polName+" 배출계수가 없습니다(원문 빈칸)."); }
    else efVal = evalV(v, S, r, null);
    efMul = u.mul; efDen = u.den; efUnitTxt = t.unit; ctx = u.ctx;
    efSrc = NT_CITE+" [별표 3] 기타연료 · "+t.name+" · "+polName;
    basis = "「"+LAW.rule+"」 제42조, 제43조, [별표 10] 제1호나목 및 "+NT_CITE+" 제4조·제6조, [별표 3]";
    r.info.push("고시 제5조: 여러 물질을 혼소하거나 배출계수가 각각 다른 경우 해당 배출계수 중 가장 큰 값을 적용합니다.");
  }else if(S.mode === "law" && S.src === "proc"){
    const p = procOf(S.proc);
    if(!p){ r.warn.push("고시 [별표 1·2]에서 배출시설·원료(제품)를 검색해 선택하세요."); Object.assign(r, { fuelName:"-", polName }); return r; }
    const u = noticeUnit(p.unit, true), v = parseV(p[S.pol]);
    fuelName = p.mat+" ("+p.sub+")"; r.fuelShort = p.mat;
    if(v == null) r.warn.push("선택한 항목에는 "+polName+" 배출계수가 없습니다(원문 빈칸).");
    else efVal = v;
    if(u.noUnit) r.warn.push("이 항목의 단위는 원문에 '"+p.unit+"'로만 적혀 있어 분모 단위(ton 등)가 없습니다. 원문 확인 필요.");
    efMul = u.mul; efDen = u.den; efUnitTxt = p.unit; ctx = u.ctx;
    efSrc = NT_CITE+" "+p.src.replace("고시 ","[")+"] · "+p.sub+" · "+p.mat+" · "+polName;
    basis = "「"+LAW.rule+"」 제42조, 제43조, [별표 10] 제1호나목 및 "+NT_CITE+" 제4조·제6조, "+p.src.replace("고시 ","[")+"]";
    r.info.push("고시 제6조 단서: 여러 배출시설이 일련·연속 공정으로 최종배출구로만 배출되면 최종배출구에서의 발생량만 적용합니다.");
    r.info.push("고시 제5조: 배출계수가 각각 다른 경우 해당 배출계수 중 가장 큰 값을 적용합니다.");
  }else{
    fuelName = S.fuelName.trim() || "(연료 미입력)";
    polName = S.polName.trim() || "(오염물질 미입력)";
    efVal = toN(S.ef); [efMul, efDen] = EFU[S.efu] || EFU["g/L"]; efUnitTxt = efuLabel(S.efu);
    efSrc = S.efSrc.trim();
    basis = "「"+LAW.rule+"」 제42조, 제43조 및 [별표 10]";
    r.warn.push("직접 입력한 배출계수입니다. 시행규칙 [별표 10]과 고시 [별표 1~3]에 없는 경우 고시 제6조제2호(국외 공인기관 배출계수, 예: EPA AP-42)에 해당하는지 등 적용 근거 확인 필요.");
    if(!efSrc) r.warn.push("배출계수 출처가 비어 있습니다. 적용 근거 확인 필요.");
  }
  const q = toN(S.q), h = toN(S.h), d = toN(S.d), eff = toN(S.eff);
  const uf = unitFactor(S.qu, efDen, ctx);
  Object.assign(r, { efVal, efMul, efDen, efUnitTxt, efSrc, fuelName, polName, basis, q, h, d, eff, uf });
  if(!uf){ r.warn.unshift("연료사용량 단위("+uLabel(S.qu)+"/hr)와 배출계수 단위("+efUnitTxt+")를 맞출 법령상 환산 근거가 없습니다. 같은 단위로 입력하거나 환산 근거(밀도 등)를 확인하세요."); return r; }
  if(h > 24) r.warn.push("일일 가동시간이 24시간을 넘습니다.");
  if(d > 366) r.warn.push("연간 가동일수가 366일을 넘습니다.");
  if((isFinite(h) && h !== 24) || (isFinite(d) && d !== 365)) r.info.push("시행규칙 제44조: 일일조업시간 24시간·연간가동일수 365일이 기준입니다. 다른 값은 같은 조 단서(인정 시설: 전년도 실적 또는 설치명세서의 예정값)에 해당하는지 확인하세요.");
  r.qConv = q * uf.f;                       // 배출계수 분모 단위로 바꾼 시간당 사용량
  r.gph = efVal * efMul * r.qConv;           // g/hr
  r.kgph = r.gph / 1000;
  r.kgpd = r.gph * h / 1000;
  r.hpy = h * d;
  r.tpy = r.gph * h * d / 1e6;
  if(isFinite(eff)){
    if(eff < 0 || eff > 100) r.warn.push("방지시설 효율은 0~100% 사이로 입력하세요.");
    else{ r.etpy = r.tpy * (1 - eff / 100); r.info.push("배출량 = 발생량 × (1 − 방지시설 효율 ÷ 100). 효율은 고시 제2조제2호에 따라 해당 시설 설치 시 제시된 설계효율을 기준으로 합니다."); }
  }
  r.ok = isFinite(r.tpy);
  return r;
}

/* ---------- 문장 만들기 (복사용) ---------- */
function processLines(S, r){
  const qu = uLabel(S.qu)+"/hr", den = uLabel(r.efDen)+"/hr", efVal = fmtN(r.efVal, 4)+" "+r.efUnitTxt;
  const L = [];
  if(r.uf && r.uf.f !== 1) L.push("0) 사용량 단위 환산 = "+fmtN(r.q, 4)+" "+qu+" × "+fmtN(r.uf.f, 4)+" = "+fmtN(r.qConv, 4)+" "+den+"  ["+r.uf.how+"]");
  if(r.efExpr) L.push("·) 배출계수 = "+r.efExpr+" = "+efVal);
  if(r.efMul === 1000) L.push("·) 단위 맞춤: "+efVal+" = "+fmtN(r.efVal * 1000, 4)+" g/"+uLabel(r.efDen)+" (1 kg = 1,000 g)");
  L.push("1) 시간당 발생량 = "+fmtN(r.efVal * r.efMul, 4)+" g/"+uLabel(r.efDen)+" × "+fmtN(r.qConv, 4)+" "+den+" = "+fmtN(r.gph, 4)+" g/hr ("+fmtN(r.kgph, 4)+" kg/hr)");
  L.push("2) 일일 발생량 = "+fmtN(r.gph, 4)+" g/hr × "+fmtN(r.h, 4)+" hr ÷ 1,000 = "+fmtN(r.kgpd, 4)+" kg/day");
  L.push("3) 연간 가동시간 = "+fmtN(r.h, 4)+" hr × "+fmtN(r.d, 4)+" 일 = "+fmtN(r.hpy, 4)+" hr/yr");
  L.push("4) 연간 발생량 = "+fmtN(r.gph, 4)+" g/hr × "+fmtN(r.h, 4)+" hr × "+fmtN(r.d, 4)+" 일 ÷ 1,000,000 = "+fmtN(r.tpy, 4)+" ton/yr");
  if(isFinite(r.etpy)) L.push("5) 연간 배출량 = "+fmtN(r.tpy, 4)+" ton/yr × (1 − "+fmtN(r.eff, 4)+" ÷ 100) = "+fmtN(r.etpy, 4)+" ton/yr");
  return L;
}
function processText(S, r){
  return ["[대기오염물질 발생량 산정]",
    "배출시설: "+(S.fac.trim() || "-")+" / 배출구: "+(S.stack.trim() || "-"),
    "사용연료(원료): "+r.fuelName+" / 오염물질: "+r.polName,
    "배출계수: "+fmtN(r.efVal, 4)+" "+r.efUnitTxt+" (출처: "+(r.efSrc || "미입력 — 확인 필요")+")",
    "시간당 최대 사용량: "+fmtN(r.q, 4)+" "+uLabel(S.qu)+"/hr",
    "일일 가동시간: "+fmtN(r.h, 4)+" hr / 연간 가동일수: "+fmtN(r.d, 4)+" 일",
    ""].concat(processLines(S, r), ["", "산정 근거: "+r.basis]).join("\n");
}
function opinionText(S, r){
  const name = (S.fac.trim() || "해당 배출시설")+(S.stack.trim() ? "(배출구 "+S.stack.trim()+")" : "");
  const t = [
    "□ 대기오염물질 발생량 검토 — "+name,
    " ○ 산정 근거: "+r.basis,
    " ○ 산정 조건: 사용연료(원료) "+r.fuelName+", 오염물질 "+r.polName+", 시간당 최대 사용량 "+fmtN(r.q, 4)+" "+uLabel(S.qu)+"/hr, "+
      "배출계수 "+fmtN(r.efVal, 4)+" "+r.efUnitTxt+", 일일 조업시간 "+fmtN(r.h, 4)+"시간, 연간 가동일수 "+fmtN(r.d, 4)+"일",
    " ○ 산정 결과: 시간당 발생량 "+fmtN(r.gph, 4)+" g/hr, 연간 발생량 "+fmtN(r.tpy, 4)+" ton/yr"
  ];
  if(isFinite(r.etpy)) t.push(" ○ 배출량: 방지시설 효율 "+fmtN(r.eff, 4)+"% 적용 시 연간 배출량 "+fmtN(r.etpy, 4)+" ton/yr");
  t.push(" ○ 배출계수 출처: "+(r.efSrc || "미입력"));
  if(S.mode !== "law") t.push(" ※ 배출계수는 직접 입력값으로, 적용 근거 확인이 필요함");
  r.warn.filter(w => !/^직접 입력한 배출계수/.test(w)).forEach(w => t.push(" ※ "+w));
  return t.join("\n");
}
function copyText(txt, msg){
  const done = () => toast(msg || "복사했습니다");
  const fallback = () => { const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); done(); }catch(e){ toast("복사하지 못했습니다"); } ta.remove(); };
  if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
}

/* ---------- 화면 조각 ---------- */
const escA = s => esc(String(s ?? ""));
const txtF = (id, label, val, ph) => '<div class="mini-f em-t"><label for="'+id+'">'+label+'</label><div class="inp"><input id="'+id+'" data-k="'+id.slice(2)+'" autocomplete="off" placeholder="'+escA(ph)+'" value="'+escA(val)+'"></div></div>';
const numF = (id, label, val, unit, ph) => '<div class="mini-f"><label for="'+id+'">'+label+'</label><div class="inp"><input id="'+id+'" data-k="'+id.slice(2)+'" inputmode="decimal" autocomplete="off" placeholder="'+escA(ph || "")+'" value="'+escA(val)+'"><span class="u">'+unit+'</span></div></div>';
const selF = (id, label, opts, cur) => '<div class="mini-f"><label for="'+id+'">'+label+'</label><div class="inp"><select id="'+id+'" data-k="'+id.slice(2)+'">'+
  opts.map(o => '<option value="'+escA(o[0])+'"'+(String(o[0]) === String(cur) ? " selected" : "")+'>'+esc(o[1])+'</option>').join("")+'</select></div></div>';
const acc = (icon, title, body, open) => '<details class="card acc"'+(open ? " open" : "")+'><summary><span class="ico">'+ic(icon)+'</span>'+title+ic("down","chev")+'</summary><div class="body">'+body+'</div></details>';
const facShort = f => { const p = f.split(/\s(?=\d+\))/); return p.length > 1 ? p[0]+" 외 "+(p.length - 1)+"개" : f; };

function lawBody(){
  const a = (n, t) => '<a href="'+LAW.jo(n)+'" target="_blank" rel="noopener">시행규칙 제'+n+'조 '+t+'</a>';
  return '<div class="em-law">'+
    '<p class="em-h">대기환경보전법 시행규칙</p>'+
    '<p><b>제42조 ①</b> 대기오염물질 발생량은 예비용 시설을 제외한 사업장의 모든 배출시설별 발생량을 더하여 산정하되, 배출시설별 발생량은</p>'+
    '<div class="formula">배출시설의 시간당 대기오염물질 발생량\n  × 일일조업시간 × 연간가동일수</div>'+
    '<p><b>제43조</b> 배출시설의 시간당 대기오염물질 발생량은 [별표 10]에서 정한 방법으로 산정한다.</p>'+
    '<p><b>제44조</b> 일일조업시간 또는 연간가동일수는 각각 24시간과 365일을 기준으로 산정한다. 다만, 난방용 보일러 등 일정 시간·기간만 가동한다고 인정하는 시설은 ① 기존 시설: 전년도 일일평균조업시간·연간가동일수 ② 신설 시설: 설치명세서의 일일조업예정시간·연간가동예정일로 본다.</p>'+
    '<p><b>[별표 10] 제1호</b> 대기오염물질 배출계수에 의한 방법 <span class="muted">(개정 '+LAW.tableRev+')</span></p>'+
    '<div class="formula">시간당 발생량 = 배출계수 × 시간당 최대 연료사용량</div>'+
    '<p>가목: 연료별 배출계수 표 · 나목: 가목 외 연료·에너지·공정의 배출계수는 <b>국립환경과학원장이 정하여 고시</b></p>'+
    '<p><b>[별표 10] 제2호</b> 실측에 의한 방법 — 제1호로 산정할 수 없는 경우</p>'+
    '<div class="formula">시간당 발생량 = 방지시설 유입 전의 배출농도 × 가스유량</div>'+
    '<p class="em-h">'+esc(NT.title)+' <span class="muted">('+esc(NT.no)+', '+esc(NT.date)+')</span></p>'+
    '<p><b>제2조</b> "대기오염물질 배출계수"는 단위연료 사용량, 단위제품 생산량, 단위원료 사용량, 단위폐기물 소각량 또는 처리량(단위량)당 발생하는 대기오염물질량. "기타연료"는 [별표 10] 제1호가목 외의 연료.</p>'+
    '<p><b>제3조</b> 적용 대상: [별표 10] 가목 계수를 적용받는 연소시설 외의 연료사용시설·기타연료 사용시설, 연료를 사용하지 않는 먼지·황산화물·질소산화물 배출시설</p>'+
    '<p><b>제4조</b> 배출계수는 별표 1(연료 사용 시설), 별표 2(연료 미사용 시설), 별표 3(기타연료)</p>'+
    '<p><b>제5조</b> 여러 물질을 혼소하거나 배출계수가 각각 다른 경우 해당 배출계수 중 <b>가장 큰 값</b>을 적용</p>'+
    '<p><b>제6조</b> 산정방법</p>'+
    '<div class="formula">시간당 발생량(kg/시간)\n  = 배출계수(kg/톤, kg/㎘, kg/10³㎥)\n  × 시간당 단위량(톤/시간, ㎘/시간, 10³㎥/시간 등)\n연간 발생량(톤/년)\n  = 시간당 발생량 × 일일가동시간 × 연간가동일수</div>'+
    '<ul><li>단서: 여러 배출시설이 일련·연속 공정으로 최종배출구로만 배출되면 최종배출구에서의 발생량만 적용</li>'+
    '<li>2호: 제1호로 산정이 불가능하면 국외 공인기관 배출계수(예: EPA AP-42 등) 적용 가능</li>'+
    '<li>3호: 1·2호를 적용할 수 없으면 [별표 10] 제2호 실측으로 산정 가능</li>'+
    '<li>4호: 배출계수를 전혀 적용할 수 없으면 이론 산정 자료를 행정관청에 제출해 인정받으면 적용 가능</li>'+
    '<li>5호: 정해진 시설의 방지시설에서 제거된 먼지 전량이 원료·제품으로 자동 회수되면 방지시설 효율에 따른 먼지 발생량을 감할 수 있음</li></ul>'+
    '<div class="em-links">'+a(42,"발생량 산정방법")+a(43,"시간당 발생량")+a(44,"일일조업시간·연간가동일수")+
    '<a href="'+LAW.url+'" target="_blank" rel="noopener">시행규칙 전문 · [별표 10]은 본문 하단 \'별표/서식\'</a>'+
    (NT.url ? '<a href="'+escA(NT.url)+'" target="_blank" rel="noopener">배출계수 고시 원문 · 별표 1~3은 본문 하단</a>' : '')+'</div>'+
    '<p class="muted">원문 확인일 '+LAW.checked+' · 법령·고시가 개정되면 원문과 다시 대조하세요.</p></div>';
}
function tableBody(tab, use){
  if(tab === "n3"){
    return '<div class="em-tbl-wrap"><table class="em-tbl"><thead><tr><th>연료명</th><th>먼지</th><th>황산화물</th><th>질소산화물</th></tr></thead><tbody>'+
      NT.t3.map(t => '<tr><td>'+esc(t.name)+(t.name === LIQ_OTHER ? ' <span class="em-tag">정제연료유</span>' : '')+'<small>'+esc(t.unit)+'</small></td><td>'+exprTxt(t.dust)+'</td><td>'+exprTxt(t.sox)+'</td><td>'+exprTxt(t.nox)+'</td></tr>').join("")+
      '</tbody></table></div><p class="note">※ C1·C2·C3는 탄소 수. S는 연료 중 황 함량(%), A는 연료 중 회분 함량(%). 빈칸(—)은 원문에 계수가 없는 칸.<br>'+
      '정제연료유는 \'기타 액체연료\'로 적용합니다(원문에는 정제연료유 명칭이 따로 없음).<br>출처: '+esc(NT_CITE)+' [별표 3] 기타연료의 대기오염물질 배출계수(제4조 관련)</p>';
  }
  const cellTxt = (f, pol) => {
    const c = f[pol]; const v = pol === "sox" ? c.all : c[use];
    return exprTxt(v)+(use === "p" && c.pAlt ? '<br><span class="alt">'+fmtN(c.pAlt.v, 2)+'<sup>'+c.pAlt.n+')</sup></span>' : "");
  };
  return segUI("emTblUse", USES, use)+
    '<div class="em-tbl-wrap"><table class="em-tbl"><thead><tr><th>연료</th><th>먼지</th><th>황산화물</th><th>질소산화물</th></tr></thead><tbody>'+
    FUELS.map(f => '<tr><td>'+esc(f.name)+'<small>'+efuLabel(KIND[f.kind].efu)+'</small></td><td>'+cellTxt(f,"dust")+'</td><td>'+cellTxt(f,"sox")+'</td><td>'+cellTxt(f,"nox")+'</td></tr>').join("")+
    '</tbody></table></div>'+
    '<p class="note">비고 1. A(회분함량): 무연탄 40, 유연탄 10 · 2. S(황함량): 등유(0.1%) 0.1, B-A유 1.5, B-B유 1.2, 무연탄 0.7, 유연탄 0.5 · '+
    '3. 단위: 유류 g/ℓ, 석탄 g/㎏, LNG g/㎥, LPG g/㎏ · 4. 환산: LNG 1㎏=1.238㎥, LPG 1㎏=1.97ℓ=0.529㎥ · 5. 주 1) 가스터빈, 주 2) 내연기관<br>'+
    '출처: '+esc(LAW.rule)+' '+esc(LAW.table)+' (개정 '+LAW.tableRev+') · 원문 확인 '+LAW.checked+'</p>';
}
function procHits(q){
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!words.length) return [];
  return NT.proc.map((p, i) => [p, i]).filter(([p]) => { const s = (p.mat+" "+p.sub+" "+p.fac+" "+p.unit).toLowerCase(); return words.every(w => s.includes(w)); });
}

/* ---------- 허가증 양식 표 ---------- */
const PT_HEAD = ["배출구","대기오염물질\n종류","연료 및 원료\n사용량","배출계수","발생량\n(톤/년)","배출량\n(톤/년)","방지시설\n효율(%)"];
const hd = (x, br) => esc(x).replace(/\n/g, br);
function ptRow(S, r){
  const fuel = r.fuelShort || r.fuelName;
  return [S.stack.trim() || "-", r.polName, [fuel, fmtN(r.q, 4)+uLabel(S.qu)+"/hr"], fmtN(r.efVal, 4)+" "+r.efUnitTxt,
          fmtN(r.tpy, 4), isFinite(r.etpy) ? fmtN(r.etpy, 4) : "-", isFinite(r.etpy) ? fmtN(r.eff, 4) : "-"];
}
function permitTable(pairs){
  const cell = c => Array.isArray(c) ? c.map(esc).join("<br>") : esc(c);
  return '<div class="em-tbl-wrap"><table class="em-ptbl"><thead><tr>'+PT_HEAD.map(x => '<th>'+hd(x, "<br>")+'</th>').join("")+'</tr></thead><tbody>'+
    pairs.map(([S, r]) => '<tr>'+ptRow(S, r).map((c, i) => '<td'+(i === 4 ? ' class="em-gen"' : i === 2 ? ' class="em-fuel"' : '')+'>'+cell(c)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'+
    '<p class="em-swipe">표가 화면보다 넓으면 옆으로 밀어서 보세요.</p>';
}
function copyTable(pairs){
  const rows = pairs.map(([S, r]) => ptRow(S, r));
  const tsv = [PT_HEAD.map(x => x.replace(/\n/g, " "))].concat(rows.map(rw => rw.map(c => Array.isArray(c) ? c.join(" ") : c))).map(rw => rw.join("\t")).join("\n");
  const td = c => '<td style="border:1px solid #000;padding:4px 6px;text-align:center">'+(Array.isArray(c) ? c.map(esc).join("<br>") : esc(c))+'</td>';
  const html = '<table style="border-collapse:collapse"><tr>'+PT_HEAD.map(x => '<td style="border:1px solid #000;padding:4px 6px;text-align:center;background:#eee"><b>'+hd(x, "<br>")+'</b></td>').join("")+'</tr>'+
    rows.map(rw => '<tr>'+rw.map(td).join("")+'</tr>').join("")+'</table>';
  if(navigator.clipboard && window.isSecureContext && window.ClipboardItem){
    navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type:"text/html" }), "text/plain": new Blob([tsv], { type:"text/plain" }) })])
      .then(() => toast("표를 복사했습니다"), () => copyText(tsv, "표를 복사했습니다 (텍스트)"));
  }else copyText(tsv, "표를 복사했습니다 (텍스트)");
}

/* ---------- 화면 ---------- */
CALC_UI.emis = function(){
  let S = loadState(), tblTab = "rule", tblUse = "i";
  const save = () => store.set("emisForm", S);

  const polSeg = (getV) => segUI("emPol", POLS.map(p => [p[0], p[1]+(getV && getV(p[0]) == null ? " —" : "")]), S.pol);

  const draw = () => {
    let h = segUI("emMode", [["law","법령·고시 배출계수"],["direct","배출계수 직접 입력"]], S.mode);

    h += '<div class="card calc-sec"><h3>배출시설</h3><div class="grid-in">'+
         txtF("e_fac","배출시설명",S.fac,"예: 보일러 #1")+txtF("e_stack","배출구 번호",S.stack,"예: 1")+'</div></div>';

    h += '<div class="card calc-sec"><h3>연료 · 배출계수</h3>';
    let qUnits = DIRECT_QU, qLabel = "시간당 최대 연료사용량";
    if(S.mode === "law"){
      h += '<div class="em-lb" style="margin-top:0">배출계수 출처</div>'+segUI("emSrc", SRCS, S.src);
      if(S.src === "rule"){
        const f = fuelOf(S.fuel), k = KIND[f.kind], cell = f[S.pol];
        qUnits = k.units;
        h += selF("e_fuel","사용연료",FUELS.map(x => [x.id, x.name]),S.fuel)+
             '<div class="em-lb">오염물질</div>'+polSeg()+
             '<div class="em-lb">시설 구분</div>'+segUI("emUse", USES, S.use);
        if(S.use === "p" && cell.pAlt && S.pol !== "sox")
          h += segUI("emAlt", [["0","발전 "+exprTxt(cell.p)],["1","주 "+cell.pAlt.n+") "+NOTE_ALT[cell.pAlt.n]+" "+fmtN(cell.pAlt.v,2)]], S.alt ? "1" : "0");
        const v = S.pol === "sox" ? cell.all : cell[S.use];
        const usesX = x => typeof v === "object" && v.x === x;
        if(usesX("S") || usesX("A")) h += '<div class="grid-in" style="margin-top:4px">'+
          (usesX("S") ? (f.S.choices ? selF("e_S","황함량 S (%)",f.S.choices.map(c => [String(c), c+" %"]),S.S) : numF("e_S","황함량 S",S.S,"%",f.S.min != null ? f.S.min+"~"+f.S.max : "")) : "")+
          (usesX("A") ? numF("e_A","회분함량 A",S.A,"%") : "")+'</div>';
        h += '<p class="note em-hint">표에 없는 연료는 [별표 10] 제1호나목에 따라 \'고시 별표 3\'(기타연료) 또는 \'고시 별표 1·2\'(공정)를 고르세요.</p>';
      }else if(S.src === "n3"){
        const t = n3Of(S.n3), v = parseV(t[S.pol]);
        qUnits = noticeUnit(t.unit, false).units;
        h += selF("e_n3","연료명 (고시 [별표 3])",NT.t3.map((x, i) => [String(i), x.name+(x.name === LIQ_OTHER ? " (정제연료유 등)" : "")]),S.n3)+
             '<div style="margin-top:8px">'+txtF("e_fuelName","실제 사용연료명 (선택)",S.fuelName, t.name === LIQ_OTHER ? "예: 정제연료유" : "예: "+t.name)+'</div>'+
             '<div class="em-lb">오염물질</div>'+polSeg(p => t[p]);
        if(v && typeof v === "object") h += '<div class="grid-in" style="margin-top:4px">'+(v.x === "S" ? numF("e_S","황함량 S",S.S,"%","연료 중 황 함량") : numF("e_A","회분함량 A",S.A,"%","연료 중 회분 함량"))+'</div>';
        if(t.name === LIQ_OTHER) h += '<p class="note em-hint">정제연료유는 고시 [별표 3]의 \'기타 액체연료\'로 적용합니다. 원문에는 정제연료유 명칭이 따로 없습니다.</p>';
      }else{
        const p = procOf(S.proc);
        h += '<div class="mini-f em-t"><label for="e_pq">배출시설 · 원료(제품) 검색 <span class="muted">('+NT.proc.length+'개 항목)</span></label><div class="inp"><input id="e_pq" data-k="pq" autocomplete="off" placeholder="예: 석회, 소각, 아스팔트, 건조시설" value="'+escA(S.pq)+'"></div></div>'+
             '<div id="emProcList" class="em-plist"></div>';
        if(p){
          qUnits = noticeUnit(p.unit, true).units;
          qLabel = "시간당 단위량";
          h += '<div class="em-pick"><span class="em-tag">'+esc(p.src)+'</span><b>'+esc(p.mat)+'</b><small>'+esc(p.sub)+' · '+esc(p.fac)+'</small>'+
               '<div class="em-pvals">먼지 '+exprTxt(p.dust)+' · 황산화물 '+exprTxt(p.sox)+' · 질소산화물 '+exprTxt(p.nox)+' <span class="muted">('+esc(p.unit)+')</span></div></div>'+
               '<div class="em-lb">오염물질</div>'+polSeg(x => p[x]);
        }
      }
      h += '<div class="em-ef"><span>적용 배출계수</span><b id="emEf">—</b><small id="emEfSrc"></small></div>';
    }else{
      h += '<div class="grid-in">'+txtF("e_fuelName","사용연료(원료)",S.fuelName,"예: 정제연료유")+txtF("e_polName","오염물질",S.polName,"예: 먼지")+
           numF("e_ef","배출계수",S.ef,"")+selF("e_efu","배출계수 단위",Object.keys(EFU).map(u => [u, efuLabel(u)]),S.efu)+'</div>'+
           '<div style="margin-top:8px">'+txtF("e_efSrc","배출계수 출처",S.efSrc,"예: EPA AP-42 Table ○○")+'</div>';
    }
    h += '</div>';

    if(!qUnits.includes(S.qu)) S.qu = qUnits[0];
    h += '<div class="card calc-sec"><h3>사용량 · 가동조건</h3><div class="grid-in">'+
         numF("e_q",qLabel,S.q,"/hr")+selF("e_qu","사용량 단위",qUnits.map(u => [u, uLabel(u)+"/hr"]),S.qu)+
         numF("e_h","일일 가동시간",S.h,"hr")+numF("e_d","연간 가동일수",S.d,"일")+'</div>'+
         '<div style="margin-top:8px">'+numF("e_eff","방지시설 효율 (선택 · 설계효율)",S.eff,"%")+'</div></div>';

    h += '<div class="card calc-sec result" id="emOut"></div>';
    h += '<div class="card calc-sec" id="emTable"></div>';
    h += '<div id="emWarn"></div>';
    h += '<div class="btn-line em-btns"><button class="btn" id="emCopyCalc">'+ic("clip")+'계산 과정 복사</button><button class="btn" id="emCopyOp">'+ic("note")+'검토의견 복사</button></div>'+
         '<div class="btn-line em-btns" style="margin-bottom:var(--gap)"><button class="btn" id="emSave">'+ic("download")+'이력 저장</button><button class="btn" id="emEx">'+ic("file")+'예시 불러오기</button><button class="btn" id="emReset">'+ic("reset")+'초기화</button></div>';

    h += acc("sigma","계산 과정",'<div class="formula em-proc" id="emProc"></div>', true);
    h += acc("note","검토의견 (한글 보고서용)",'<div class="em-op" id="emOp"></div><p class="note" style="padding:0;margin-top:8px">\'검토의견 복사\'로 복사해 한글 문서에 붙여 넣으세요. 이 화면은 적합·부적합을 판정하지 않습니다.</p>');
    h += acc("info","발생량과 배출량의 구분",
      '<ul><li><b>발생량</b>: 방지시설을 <b>통과하기 전</b>의 대기오염물질 양. 사업장 종별 구분(제1종~제5종)의 기준이 되며, 이 화면이 산정하는 값입니다. [별표 10] 제2호의 실측 방법도 <b>방지시설 유입 전</b> 배출농도를 씁니다.</li>'+
      '<li><b>배출량</b>: 방지시설을 <b>통과한 후</b> 실제로 대기 중에 내보내는 양. 방지시설 효율을 반영하므로 발생량과 다릅니다.</li>'+
      '<li>허가증의 \'발생량\'과 \'배출량\' 칸을 혼동하지 않도록 비교 대상을 확인하세요.</li></ul>');
    h += acc("scale","법적 근거 · 원문 링크", lawBody());
    h += acc("list","배출계수표 조회",'<div id="emTbl"></div>');
    h += acc("calendar","산정 이력",'<div id="emHist"></div>');
    h += '<p class="note">※ 계산 결과는 허가증 검토 참고용입니다. 적용 배출계수와 가동조건은 법령·고시 원문과 대조하세요.</p>';

    $("view").innerHTML = h;
    bind();
    drawTbl();
    drawProcList();
    calc();
    drawHist();
  };

  const drawTbl = () => {
    $("emTbl").innerHTML = segUI("emTblTab", [["rule","시행규칙 별표 10"],["n3","고시 별표 3"]], tblTab)+tableBody(tblTab, tblUse);
    onSeg("emTblTab", v => { tblTab = v; drawTbl(); });
    if($("emTblUse")) onSeg("emTblUse", v => { tblUse = v; drawTbl(); });
  };
  const drawProcList = () => {
    const box = $("emProcList"); if(!box) return;
    const hits = procHits(S.pq), cur = S.proc;
    if(!S.pq.trim()){ box.innerHTML = cur === "" ? '<p class="note em-hint">공정·원료·제품 이름으로 검색해 고르세요. 연료를 쓰는 시설은 별표 1, 쓰지 않는 시설은 별표 2입니다.</p>' : ''; return; }
    box.innerHTML = !hits.length ? '<p class="note em-hint">검색 결과가 없습니다.</p>' :
      '<div class="em-plist-in">'+hits.slice(0, 40).map(([p, i]) =>
        '<button class="em-prow'+(String(i) === cur ? " on" : "")+'" data-pi="'+i+'"><b>'+esc(p.mat)+'</b><small>'+esc(p.sub)+' · '+esc(facShort(p.fac))+' · '+esc(p.src.replace("고시 ",""))+'</small></button>').join("")+'</div>'+
      (hits.length > 40 ? '<p class="note em-hint">'+hits.length+'건 중 40건만 표시 — 검색어를 더 넣으세요.</p>' : '');
    box.querySelectorAll("[data-pi]").forEach(b => b.onclick = () => {
      S.proc = b.dataset.pi; S.pq = ""; const p = procOf(S.proc);
      if(p && p[S.pol] == null) S.pol = ["dust","sox","nox"].find(x => p[x] != null) || S.pol;
      resetFuelDefaults(S); save(); draw();
    });
  };

  const calc = () => {
    const r = compute(S);
    if($("emEf")){
      $("emEf").textContent = isFinite(r.efVal) ? fmtN(r.efVal, 4)+" "+(r.efUnitTxt || "") : "—";
      $("emEfSrc").textContent = (r.efExpr ? r.efExpr+" · " : "")+(r.efSrc || "");
    }
    const ok = r.ok;
    const rows = [
      ["시간당 발생량", ok ? fmtN(r.gph, 4)+" g/hr" : "—"],
      ["", ok ? fmtN(r.kgph, 4)+" kg/hr" : "—"],
      ["일일 발생량", ok ? fmtN(r.kgpd, 4)+" kg/day" : "—"],
      ["연간 가동시간", isFinite(r.hpy) ? fmtN(r.hpy, 4)+" hr/yr" : "—"]
    ];
    if(isFinite(r.etpy)) rows.push(["연간 배출량 (효율 "+fmtN(r.eff, 4)+"%)", fmtN(r.etpy, 4)+" ton/yr"]);
    $("emOut").innerHTML = '<h3>연간 발생량</h3><div class="res-main">'+(ok ? fmtN(r.tpy, 4) : "—")+'<small>ton/yr</small></div>'+
      '<div class="res-sub">'+rows.map(x => '<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join("")+'</div>';
    $("emTable").innerHTML = '<h3>허가증 양식</h3>'+(ok ? permitTable([[S, r]]) : '<div class="empty" style="margin:0">입력값을 채우면 표가 만들어집니다.</div>')+
      (ok ? '<div class="btn-line"><button class="btn" id="emCopyTbl">'+ic("clip")+'표 복사 (한글 붙여넣기)</button></div>' : '');
    if($("emCopyTbl")) $("emCopyTbl").onclick = () => copyTable([[S, r]]);
    $("emWarn").innerHTML =
      (r.warn.length ? '<div class="card em-warn"><b>'+ic("alert")+'확인 필요</b><ul>'+r.warn.map(w => '<li>'+esc(w)+'</li>').join("")+'</ul></div>' : '')+
      (r.info.length ? '<div class="card em-info"><ul>'+r.info.map(w => '<li>'+esc(w)+'</li>').join("")+'</ul></div>' : '');
    $("emProc").textContent = ok ? processLines(S, r).join("\n") : "입력값을 채우면 계산 과정이 표시됩니다.";
    $("emOp").textContent = ok ? opinionText(S, r) : "입력값을 채우면 검토의견이 만들어집니다.";
    return r;
  };

  const bind = () => {
    onSeg("emMode", v => { S.mode = v; if(v === "direct" && !EFU[S.efu]) S.efu = "g/L"; if(v === "law") resetFuelDefaults(S); save(); draw(); });
    if($("emSrc")) onSeg("emSrc", v => { S.src = v; resetFuelDefaults(S); save(); draw(); });
    if($("emPol")) onSeg("emPol", v => { S.pol = v; if(S.src === "rule" && !(fuelOf(S.fuel)[v].pAlt)) S.alt = false; save(); draw(); });
    if($("emUse")) onSeg("emUse", v => { S.use = v; if(v !== "p") S.alt = false; save(); draw(); });
    if($("emAlt")) onSeg("emAlt", v => { S.alt = v === "1"; save(); draw(); });
    $("view").querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", () => {
      S[el.dataset.k] = el.value; save();
      if(el.dataset.k === "pq") drawProcList(); else calc();
    }));
    $("view").querySelectorAll("select[data-k]").forEach(el => el.addEventListener("change", () => {
      S[el.dataset.k] = el.value;
      if(el.dataset.k === "fuel" || el.dataset.k === "n3"){ if(el.dataset.k === "n3"){ S.S = ""; S.A = ""; } resetFuelDefaults(S); }
      save(); draw();
    }));
    $("emCopyCalc").onclick = () => { const r = compute(S); r.ok ? copyText(processText(S, r), "계산 과정을 복사했습니다") : toast("입력값을 먼저 채우세요"); };
    $("emCopyOp").onclick = () => { const r = compute(S); r.ok ? copyText(opinionText(S, r), "검토의견을 복사했습니다") : toast("입력값을 먼저 채우세요"); };
    $("emSave").onclick = () => {
      const r = compute(S); if(!r.ok){ toast("입력값을 먼저 채우세요"); return; }
      const list = store.get("emisHist", []) || [];
      list.unshift({ id: Date.now().toString(36), at: new Date().toISOString(), state: Object.assign({}, S), tpy: r.tpy, fuel: r.fuelName, pol: r.polName });
      store.set("emisHist", list.slice(0, 100)); drawHist(); toast("산정 이력에 저장했습니다");
    };
    $("emEx").onclick = () => { S = Object.assign({}, EXAMPLE); save(); draw(); toast("예시 사례를 불러왔습니다"); };
    $("emReset").onclick = () => { if(!confirm("입력값을 모두 지울까요? (저장한 이력은 그대로 둡니다)")) return; S = Object.assign({}, BLANK); resetFuelDefaults(S); save(); draw(); };
  };

  const drawHist = () => {
    const list = store.get("emisHist", []) || [];
    const pairs = list.map(x => { const st = Object.assign({}, BLANK, x.state); return [st, compute(st)]; }).filter(x => x[1].ok);
    $("emHist").innerHTML = !list.length ? '<div class="empty" style="margin:0">저장한 산정 이력이 없습니다.</div>' :
      (pairs.length ? '<p class="note" style="padding:0;margin:4px 0 6px">저장한 배출구를 허가증 양식으로 모아 봅니다.</p>'+permitTable(pairs)+
        '<div class="btn-line" style="margin-bottom:10px"><button class="btn" id="emCopyHist">'+ic("clip")+'이력 표 전체 복사</button></div>' : '')+
      list.map(x => '<div class="em-hrow"><div class="t"><b>'+esc(x.state.fac || "(시설명 없음)")+(x.state.stack ? ' · 배출구 '+esc(x.state.stack) : '')+'</b>'+
        '<small>'+esc(x.fuel)+' · '+esc(x.pol)+' · '+fmtN(x.tpy, 4)+' ton/yr · '+esc(x.at.slice(0,10))+'</small></div>'+
        '<button class="em-hb" data-load="'+x.id+'">불러오기</button><button class="em-hb del" data-del="'+x.id+'">삭제</button></div>').join("");
    if($("emCopyHist")) $("emCopyHist").onclick = () => copyTable(pairs);
    $("emHist").querySelectorAll("[data-load]").forEach(b => b.onclick = () => {
      const it = list.find(x => x.id === b.dataset.load); if(!it) return;
      S = Object.assign({}, BLANK, it.state); save(); draw(); window.scrollTo(0, 0); toast("이력을 불러왔습니다");
    });
    $("emHist").querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      if(!confirm("이 산정 이력을 삭제할까요?")) return;
      store.set("emisHist", list.filter(x => x.id !== b.dataset.del)); drawHist();
    });
  };

  if(S.mode === "law" && S.src === "rule" && S.S === "" && S.A === "") resetFuelDefaults(S);
  draw();
};

/* ---------- 계산기 목록에 등록 ---------- */
CALCS.push({ id:"emis", name:"대기오염물질 발생량 산정", sub:"허가증 검토 · 시행규칙 [별표 10] · 배출계수 고시 · ton/yr" });

/* ---------- 이 모듈 전용 스타일 ---------- */
const st = document.createElement("style");
st.textContent = `
.em-t .inp input{ text-align:left; padding-right:10px; font-weight:500; }
.em-lb{ font-size:12.5px; font-weight:600; color:var(--muted); margin:10px 0 3px 2px; }
.em-hint{ margin-top:8px; padding:0; }
.muted{ color:var(--muted); font-weight:500; }
.em-ef{ display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 10px; background:var(--blue-soft); border-radius:10px; padding:10px 12px; margin-top:10px; }
.em-ef span{ font-size:12.5px; font-weight:700; color:var(--muted); }
.em-ef b{ font-size:19px; font-weight:800; color:var(--blue); font-variant-numeric:tabular-nums; }
.em-ef small{ flex-basis:100%; font-size:12px; color:var(--muted); line-height:1.45; }
.em-tag{ display:inline-block; font-size:11px; font-weight:700; color:var(--blue); background:var(--blue-soft); border-radius:99px; padding:1px 7px; vertical-align:1px; }
.em-plist-in{ display:flex; flex-direction:column; border:1px solid var(--line); border-radius:10px; margin-top:8px; max-height:300px; overflow:auto; }
.em-prow{ text-align:left; border:none; border-bottom:1px solid var(--line); background:var(--card); padding:9px 12px; cursor:pointer; }
.em-prow:last-child{ border-bottom:none; }
.em-prow.on{ background:var(--blue-soft); }
.em-prow b{ display:block; font-size:14px; }
.em-prow small{ display:block; font-size:12px; color:var(--muted); line-height:1.4; }
.em-pick{ border:1px solid var(--blue); border-radius:10px; padding:10px 12px; margin-top:8px; }
.em-pick b{ display:block; font-size:15px; margin-top:4px; }
.em-pick small{ display:block; font-size:12px; color:var(--muted); line-height:1.45; }
.em-pvals{ font-size:13px; margin-top:6px; font-variant-numeric:tabular-nums; }
.em-ptbl{ width:100%; border-collapse:collapse; font-size:12.5px; font-variant-numeric:tabular-nums; }
.em-ptbl th,.em-ptbl td{ border:1px solid var(--line); padding:7px 5px; text-align:center; vertical-align:middle; line-height:1.35; white-space:nowrap; }
.em-ptbl td.em-fuel{ white-space:normal; min-width:84px; }
.em-ptbl th{ background:var(--bg); font-size:11.5px; font-weight:700; color:var(--muted); }
.em-swipe{ font-size:11.5px; color:var(--muted); margin:6px 2px 0; }
@media (min-width:600px){ .em-swipe{ display:none; } }
.em-ptbl td.em-gen{ font-weight:800; color:var(--blue); }
.em-warn,.em-info{ padding:12px 14px; margin-bottom:var(--gap); font-size:13.5px; line-height:1.5; }
.em-warn{ background:#FFF6E5; border-color:#F2D29B; color:#7A4A00; }
:root[data-theme="dark"] .em-warn{ background:#33270F; border-color:#5C4518; color:#F5CF8A; }
.em-warn b{ display:flex; align-items:center; gap:6px; font-weight:800; }
.em-warn b svg.i{ width:17px; height:17px; }
.em-warn ul,.em-info ul{ margin:6px 0 0; padding-left:18px; }
.em-info{ color:var(--muted); }
.em-info ul{ margin:0; }
.em-btns .btn{ font-size:13.5px; padding:0 6px; }
.em-proc{ white-space:pre-wrap; word-break:break-all; font-size:13px; }
.em-op{ white-space:pre-wrap; font-size:13.5px; line-height:1.6; background:var(--bg); border-radius:10px; padding:12px; margin-top:10px; }
.em-law p{ margin:10px 0 6px; font-size:14px; line-height:1.55; }
.em-law .em-h{ font-size:13px; font-weight:800; color:var(--blue); margin-top:16px; padding-top:10px; border-top:1px solid var(--line); }
.em-law .em-h:first-child{ border-top:none; padding-top:0; margin-top:10px; }
.em-law .muted{ font-size:12.5px; }
.em-law .formula{ white-space:pre-wrap; }
.em-law ul{ font-size:13.5px; line-height:1.5; }
.em-links{ display:flex; flex-direction:column; gap:6px; margin-top:12px; }
.em-links a{ display:block; padding:10px 12px; border:1px solid var(--line); border-radius:10px; color:var(--blue); font-weight:700; font-size:13.5px; text-decoration:none; }
#emTbl .seg{ margin-top:10px; }
.em-tbl-wrap{ overflow-x:auto; }
.em-tbl{ width:100%; border-collapse:collapse; font-size:13px; font-variant-numeric:tabular-nums; }
.em-tbl th{ white-space:nowrap; font-size:12px; color:var(--muted); font-weight:700; padding:6px 4px; border-bottom:1px solid var(--line); text-align:right; }
.em-tbl th:first-child,.em-tbl td:first-child{ text-align:left; }
.em-tbl td{ padding:7px 4px; border-bottom:1px solid var(--line); text-align:right; vertical-align:top; }
.em-tbl td small{ display:block; color:var(--muted); font-size:11px; }
.em-tbl .alt{ color:var(--muted); font-size:12px; }
.em-hrow{ display:flex; align-items:center; gap:8px; padding:10px 0; border-bottom:1px solid var(--line); }
.em-hrow:last-child{ border-bottom:none; }
.em-hrow .t{ flex:1; min-width:0; }
.em-hrow .t b{ display:block; font-size:14px; }
.em-hrow .t small{ display:block; font-size:12px; color:var(--muted); }
.em-hb{ height:34px; padding:0 10px; border-radius:9px; border:1px solid var(--line); background:var(--card); font-size:12.5px; font-weight:700; cursor:pointer; }
.em-hb.del{ color:var(--red); }
`;
document.head.appendChild(st);

/* 이 모듈이 늦게 읽혔을 때 현재 화면이 계산기면 다시 그림 */
if(/^#\/?calc/.test(location.hash)) render();
})();
