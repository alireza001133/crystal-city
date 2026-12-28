// ضدتقلب: آخرین لایه روی همه‌ی کارها
const WORDS=Object.getOwnPropertyNames(Object.prototype).concat('length','prototype');
const BAD=new RegExp('(^|[:"])('+WORDS.join('|')+')($|[:"])');
const lvl=b=>Math.floor(Math.sqrt((b.rep||0)/15))+1;

export function extendGuard(biz){
  const base=biz.deal, store=biz.store;
  biz.store=function(n,x){
    for(const k of ['money','goods','dirty']){ if(!Number.isFinite(x.r[k])) throw new Error('bad '+k); x.r[k]=Math.max(0,Math.min(1e12,Math.floor(x.r[k]))); }
    return store.call(this,n,x);
  };
  biz.deal=function(n,a,street){
    a=String(a);
    if(a.startsWith('adm:')) return base.call(this,n,a,street);
    if(a.length>200||BAD.test(a)) return;
    // ضد ساخت حساب فرعی برای پول: وام، دزدی، دوئل از لول ۳
    if(a==='loan'||a.startsWith('steal:')||(a.startsWith('l:')&&/"c":"(ask|answer)"/.test(a))){
      if(lvl(JSON.parse(this.row(n).biz||'{}'))<3) return this.state(n,'🔒 از لول ۳ باز می‌شه');
    }
    if(a==='g:deliver:win'){ const o=JSON.parse(this.row(n).biz||'{}').order; if(!o?.chase||Date.now()/1000-o.born<10) a='g:deliver:ok'; }
    if(a.startsWith('l:')&&a.includes('"boost"')){
      const x=this.load(n), {b}=x, k=a.includes('"wash"')?'wash':'cook', id=b[k+'Start']||0;
      if(b.boostJob!==id){ b.boostJob=id; b.boosts=0; }
      if(b.boosts>=2) return this.state(n,'⚡ هر کار فقط دو بار جلو می‌افته');
      b.boosts++; this.store(n,x);
    }
    const before=a==='cook'||a==='wash';
    base.call(this,n,a,street);
    if(before){ const x=this.load(n); if(x.b[a]){ x.b[a+'Start']=x.now; this.store(n,x); } }
  };
}
