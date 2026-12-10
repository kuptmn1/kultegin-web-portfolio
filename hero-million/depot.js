// Profile, campaign map and checkpoints shared by the entrance and the game.
const Depot = (() => {
  const memory = new Map();
  const store = {
    get(key) {
      if (memory.has(key)) return memory.get(key);
      try { return JSON.parse(localStorage.getItem(key)); } catch {return null;}
    },
    put(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); memory.delete(key); }
      catch { memory.set(key, value); }
    }
  };
  const worlds = window.depotWorlds;
  const order = ['dorm','sf','kabul','shanghai','wall'];
  function hero() {
    const p = store.get('depot.hero');
    return p && typeof p.name === 'string' && p.name.trim() && ['m','f'].includes(p.gender) ? p : null;
  }
  function stageNumber(world,c,i) {
    return worlds[world]?.stages.findIndex(step=>step.c===c && step.i===i) ?? -1;
  }
  function map() { return store.get('depot.map') || {}; }
  function remember(state, elapsed) {
    const world=state.world || 'dorm', n=stageNumber(world,state.ch,state.i);
    if (n<0 || state.bk || state.ended) return;
    const route=map();
    const key='depot.start.'+world+'.'+n;
    if (!store.get(key)) store.put(key,{...state, world, elapsed, _auto:1});
    if ((route[world] ?? -1)<n) {
      route[world]=n;
      store.put('depot.map',route);
    }
  }
  function saved() {
    for(const key of ['pg_auto_v1','pg_save_v1']) {
      const s=store.get(key);
      if(s && !s.ended && !s.bk && stageNumber(s.world||'dorm',s.ch,s.i)>=0) return s;
    }
    return null;
  }
  function available(world,n) {
    if (!order.includes(world) || !Number.isInteger(n) || !worlds[world].stages[n]) return false;
    if(n===0) return world==='dorm' || map().dorm>=1 || Object.hasOwn(map(),world);
    return Boolean(store.get('depot.start.'+world+'.'+n));
  }
  function checkpoint(world,n) {return store.get('depot.start.'+world+'.'+n);}
  return {store,worlds,order,hero,remember,map,saved,available,checkpoint,stageNumber};
})();
