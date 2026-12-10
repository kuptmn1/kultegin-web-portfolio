const META_KEY = 'pg_meta_v1';
const COST = {undo:3, rest:3, rescue:6};
function meta(){ try{ return JSON.parse(localStorage.getItem(META_KEY)||'null')||{}; }catch(e){ return {}; } }
function setMeta(m){ try{ localStorage.setItem(META_KEY, JSON.stringify(m)); }catch(e){} }
function metaE(){ return meta().energy||0; }
function spendMeta(n){ const m=meta(); if ((m.energy||0)<n) return false; m.energy-=n; setMeta(m); return true; }
function localDay(off){ const d=new Date(Date.now()+off*864e5); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }
// Первый вход: 10 энергии. Каждый день подряд: +2, +3, … до +7. Пропустил день — снова +2.
function dailyBonus(){
  const m=meta(), today=localDay(0);
  if (m.day===today) return null;
  const first = m.energy===undefined;
  if (first) m.energy=10;
  m.streak = (m.day===localDay(-1)) ? (m.streak||1)+1 : 1;
  const bonus = Math.min(7, m.streak+1);
  m.energy += bonus; m.day=today; setMeta(m);
  return {first, bonus, streak:m.streak};
}
