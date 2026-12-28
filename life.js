// ملک روی نقشه، دوئل، تاس، هدیه، و سرعت دادن به پخت و شست‌وشو
const GIFT={flower:['💐 دسته گل',500,10],choco:['🍫 شکلات',1500,20],ring:['💍 انگشتر',20000,50]};
const BEATS={0:1,1:2,2:0};

export function extendLife(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    if(!a.startsWith('l:')) return base.call(this,n,a,street);
    let q; try{q=JSON.parse(a.slice(2))}catch{return}
    const x=this.load(n), {r,b,now}=x, on=this.online();
    let note='';
    const save=()=>{this.store(n,x);this.state(n,note)};
    this.duels??=new Map();
    if(q.c==='homes'){
      const list=this.run("SELECT name,biz FROM users WHERE biz LIKE '%\"house\":%' OR biz LIKE '%\"cars\":%' ORDER BY name LIMIT 24")
        .map(u=>{const z=JSON.parse(u.biz);return{n:u.name,h:z.house||0,car:(z.cars||[]).at(-1)}}).filter(u=>u.h||(u.car&&u.car!=='motor'));
      return this.send(n,{t:'homes',list});
    }
    if(q.c==='boost'){
      const k=q.k==='wash'?'wash':'cook';
      if(b[k]<=now) note='چیزی در حال انجام نیست';
      else if(now-(b.boost||0)<20) note='⏳ چند ثانیه صبر کن';
      else { b.boost=now; b[k]=Math.max(now,b[k]-60); note='⚡ یک دقیقه جلو افتاد'; }
      return save();
    }
    if(q.c==='gift'){
      const g=GIFT[q.g];
      if(!g) return;
      if(!r.spouse) note='اول ازدواج کن: روی یه بازیکن بزن و خواستگاری کن';
      else if(r.money<g[1]) note='❌ پول تمیز کافی نداری';
      else { r.money-=g[1]; b.mood=Math.min(100,b.mood+g[2]/2); const y=this.load(r.spouse); y.b.mood=Math.min(100,y.b.mood+g[2]); this.store(r.spouse,y); this.state(r.spouse,n+' برات '+g[0]+' فرستاد ❤️'); note=g[0]+' برای '+r.spouse+' فرستادی'; }
      return save();
    }
    // دوئل (سنگ کاغذ قیچی) و تاس، شرط ۱۰۰۰
    const o=String(q.to||'');
    if(o===n||!on.has(o)||n.startsWith('مهمان')) { note='بازی ممکن نیست'; return save(); }
    if(r.money<1000) { note='❌ برای شرط ۱۰۰۰ دلار لازمه'; return save(); }
    const game=q.g==='dice'?'dice':'fight', move=[0,1,2].includes(q.m)?q.m:0;
    if(q.c==='ask'){ this.duels.set(n+'>'+o,{game,move,at:now}); this.send(o,{t:'duel',from:n,game}); note='منتظر جواب '+o+'...'; return save(); }
    if(q.c==='answer'){
      const d=this.duels.get(o+'>'+n); this.duels.delete(o+'>'+n);
      const y=this.load(o);
      if(!d||now-d.at>60||y.r.money<1000){ note='این دعوت تموم شده'; return save(); }
      let win, how; // win: آیا جواب‌دهنده برد
      if(d.game==='dice'){ const me=1+Math.floor(Math.random()*6), him=1+Math.floor(Math.random()*6); win=me===him?null:me>him; how='تاس '+me+' مقابل '+him; }
      else { win=move===d.move?null:BEATS[move]===d.move; how='دعوا'; }
      if(win!==null){ const s=win?1000:-1000; r.money+=s; y.r.money-=s; if(win)b.rep+=20; else y.b.rep+=20; }
      this.store(o,y);
      this.state(o,'🥊 '+how+' با '+n+': '+(win===null?'مساوی':win?'باختی':'بردی ۱۰۰۰'));
      note='🥊 '+how+' با '+o+': '+(win===null?'مساوی':win?'بردی ۱۰۰۰':'باختی');
      return save();
    }
  };
}

export const LUI=`<script>
(()=>{
const act=o=>tx({t:'biz',a:'l:'+JSON.stringify(o)}),img=k=>{const i=new Image();if(PIC[k])i.src=PIC[k];return i};
let homes=[],s=null,got=0;const cache={},pic=k=>cache[k]||(cache[k]=img(k));
const MOVES=[['👊 مشت',0],['🦵 لگد',1],['🛡 دفاع',2]];
const pick=(title,fn)=>popup(title,'دفاع مشت رو می‌بره، مشت لگد رو، لگد دفاع رو',MOVES.map(([l,m])=>[l,()=>fn(m)]));
const players=(title,fn)=>{const w=Object.keys(others);popup(title,w.length?'با کی؟':'کسی آنلاین نیست',w.slice(0,8).map(n=>[n,()=>fn(n)]))};
// مینی‌بازی: ۵ بار روی هدف بزن
const tap=k=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:70;background:#000b;color:#ffd75e;font:bold 20px Arad,Tahoma;text-align:center;padding-top:60px';d.textContent='۵ بار بزن روی شعله';const b=document.createElement('button');b.textContent='🔥';b.style.cssText='position:absolute;width:74px;height:74px;font-size:36px;border:0;border-radius:50%;background:#f5c33b';d.append(b);document.body.append(d);let n=0;
  const move=()=>{b.style.left=10+Math.random()*70+'%';b.style.top=20+Math.random()*60+'%'};move();const t=setTimeout(()=>d.remove(),8000);b.onclick=()=>{if(++n<5)return move();clearTimeout(t);d.remove();act({c:'boost',k})}};
const left=k=>s?s.biz[k]-(Date.now()-got)/1000:0;
const menu=()=>popup('🎮 سرگرمی','بازی دونفره، هدیه و کار سریع',[
  ['🥊 دعوا (۱۰۰۰)',()=>players('دعوا',n=>pick('حرکتت؟',m=>act({c:'ask',g:'fight',to:n,m})))],
  ['🎲 تاس دونفره (۱۰۰۰)',()=>players('تاس',n=>act({c:'ask',g:'dice',to:n}))],
  ['💐 گل‌فروشی',()=>popup('هدیه به همسر','روحیه‌ش می‌ره بالا',[['💐 دسته گل ۵۰۰','flower'],['🍫 شکلات ۱۵۰۰','choco'],['💍 انگشتر ۲۰۰۰۰','ring']].map(([l,g])=>[l,()=>act({c:'gift',g})]))],
  ...(left('cook')>0?[['⚡ سریع‌تر بپز',()=>tap('cook')]]:[]),...(left('wash')>0?[['⚡ سریع‌تر بشور',()=>tap('wash')]]:[])]);
const fb=document.createElement('button');fb.textContent='🎮';fb.style.cssText='position:fixed;right:8px;top:92px;z-index:24;display:none;width:46px;height:46px;border-radius:50%;border:2px solid #f5c33b;background:#12151f;font-size:22px';fb.onclick=menu;document.body.append(fb);
const old=net;net=m=>{
  if(m.t=='homes'){homes=m.list;return}
  if(m.t=='duel'){const go=x=>act({c:'answer',g:m.game,to:m.from,...x});return popup(m.from+(m.game=='dice'?' تاس می‌خواد':' دعوا می‌خواد'),'شرط ۱۰۰۰ دلار',[['✅ قبول',()=>m.game=='dice'?go({}):pick('حرکتت؟',v=>go({m:v}))]])}
  if(m.t=='state'&&m.biz){s=m;got=Date.now()}
  old(m)};
setInterval(()=>{fb.style.display=document.getElementById('join')?'none':'block'},500);
setInterval(()=>{if(!document.getElementById('join'))act({c:'homes'})},12000);
const oldFrame=frame;frame=t=>{oldFrame(t);g.save();g.textAlign='center';g.direction='rtl';g.font='bold 22px Arad,Tahoma';
  homes.forEach((h,i)=>{const[x,y]=xy(2+(i%12)*3.6,28+Math.floor(i/12)*3.4),a=pic('h'+h.h);if(a.width){const w=200,ht=a.height*w/a.width;g.drawImage(a,x-w/2,y-ht+40,w,ht)}
    if(h.car){const c2=pic(h.car);if(c2.width)g.drawImage(c2,x+40,y+10,110,c2.height*110/c2.width)}
    g.lineWidth=5;g.strokeStyle='#12151f';g.strokeText('خونه‌ی '+h.n,x,y+75);g.fillStyle='#ffe9a8';g.fillText('خونه‌ی '+h.n,x,y+75)});g.restore()};
})();
</script>`;
