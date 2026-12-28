// پنل مدیریت و امکانات VIP
export function extendAdmin(biz){
  const base=biz.deal, load=biz.load;
  biz.load=function(n){
    const x=load.call(this,n), {r,b,now}=x; b.vl??=[0,0,0];
    b.vl=b.vl.map(t=>{ if(t&&t<=now){ r.goods+=30; (b.news??=[]).push('👑 آزمایشگاه VIP: ۳۰ واحد برداشت شد'); return 0; } return t; });
    return x;
  };
  const admin=function(n,raw){
    const reply=m=>this.send(n,{t:'admin',...m});
    let q; try{q=JSON.parse(raw)}catch{return}
    const secret=this.env.ADMIN_PASSWORD;
    if(!secret||secret.length<8) return reply({err:'اول ADMIN_PASSWORD (حداقل ۸ حرف) رو توی کلودفلر بساز'});
    this.fails??=new Map();
    const f=this.fails.get(n)||{c:0,until:0};
    this.afail=(this.afail||[]).filter(t=>Date.now()-t<900000);
    if(Date.now()<f.until||this.afail.length>=20) return reply({err:'چند بار اشتباه زدی، ۱۵ دقیقه صبر کن'});
    if(q.pw!==secret){ this.afail.push(Date.now()); f.c++; if(f.c>=5){f.c=0;f.until=Date.now()+900000} this.fails.set(n,f); return reply({err:'رمز اشتباهه'}); }
    this.fails.delete(n);
    let msg='';
    if(q.cmd!=='list'&&this.row(q.name)){
      const x=this.load(q.name), {r,b}=x;
      if(q.cmd==='money'){ const v=Math.trunc(Number(q.v)); if(Number.isFinite(v)&&Math.abs(v)<=1e9){ r.money=Math.max(0,r.money+v); msg='پول تغییر کرد'; } }
      if(q.cmd==='free'){ b.jail=0; b.heat=0; msg='آزاد شد'; }
      if(q.cmd==='vip'){ b.vip=!b.vip; msg=b.vip?'VIP شد':'VIP برداشته شد'; }
      if(q.cmd==='ban'&&q.name!==n){ b.ban=!b.ban; msg=b.ban?'مسدود شد':'رفع مسدودی شد'; }
      this.store(q.name,x);
      if(b.ban) this.online().get(q.name)?.ws.close(1008,'banned');
      else if(msg) this.state(q.name,'🛠 مدیر: '+msg);
    }
    const on=this.online(), find=String(q.find||'').slice(0,14);
    const users=this.run('SELECT name,money,dirty,biz FROM users WHERE instr(name,?)>0 OR ?=\'\'',find,find)
      .map(u=>{const b=JSON.parse(u.biz||'{}');return{n:u.name,m:u.money,d:u.dirty,on:on.has(u.name),vip:!!b.vip,ban:!!b.ban,jail:(b.jail||0)>Date.now()/1000}})
      .sort((a,b)=>b.on-a.on||b.m-a.m);
    reply({msg,users:users.slice(0,60),total:users.length,online:on.size});
  };
  biz.deal=function(n,a,street){
    if(a.startsWith('adm:')) return admin.call(this,n,a.slice(4));
    const [kind,i]=a.split(':');
    if(kind==='vlab'||kind==='vhome'){
      const x=this.load(n), {b,now}=x; let note='';
      if(!b.vip) note='🔒 فقط برای VIP';
      else if(b.jail>now) note='⛓ توی زندانی';
      else if(kind==='vhome'){ if(now-(b.vh||0)<3600) note='⏳ هر یک ساعت یک بار'; else { b.vh=now; b.food=b.energy=b.mood=b.health=100; note='🏙 توی ویلای بالاشهر سرحال شدی'; } }
      else if([0,1,2].includes(+i)){
        if(b.vl[i]) note='⏳ '+Math.ceil((b.vl[i]-now)/60)+' دقیقه مونده';
        else if(b.ingr<5) note='❌ مواد اولیه نداری';
        else { b.ingr-=5; b.vl[i]=now+300; note='👑 پخت در آزمایشگاه '+(+i+1)+' شروع شد'; }
      }
      this.store(n,x); return this.state(n,note);
    }
    const sale=kind==='ship'||kind==='sell';
    const before=sale?this.row(n).dirty:0;
    base.call(this,n,a,street);
    if(sale){
      const x=this.load(n), gain=x.r.dirty-before;
      if(x.b.vip&&gain>0){ const bonus=Math.floor(gain/2); x.r.dirty+=bonus; this.store(n,x); this.state(n,'👑 سود VIP: '+bonus+' دلار'); }
    }
  };
}

export const AUI=`<script>
(()=>{
let pw='',vip=false,find='',sel='';
const box=document.createElement('div');
box.style.cssText='display:none;position:fixed;inset:0;z-index:60;overflow:auto;padding:14px;background:rgba(10,14,24,.96);color:#fff;font:15px/1.7 Arad,Tahoma;direction:rtl;text-align:center';
document.body.append(box);
const el=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;e.style.cssText=tag=='button'?'margin:3px;padding:10px;border:0;border-radius:10px;font:inherit;background:#f5c33b;color:#111':tag=='input'?'width:90%;padding:10px;border-radius:10px;border:0;font:inherit;margin:4px':'';box.append(e);return e};
const send=(cmd,extra)=>tx({t:'biz',a:'adm:'+JSON.stringify({pw,cmd,find,...extra})});
const login=msg=>{box.innerHTML='';box.style.display='block';el('h3','🛠 مدیریت');if(msg)el('div',msg);const i=el('input','');i.type='password';i.placeholder='رمز ادمین';el('button','ورود',()=>{pw=i.value;send('list')});el('button','بستن',()=>box.style.display='none')};
const panel=m=>{box.innerHTML='';el('h3','آنلاین: '+m.online+' | کاربرها: '+m.total);if(m.msg)el('div','✅ '+m.msg);
  const s=el('input','');s.placeholder='جستجوی اسم';s.value=find;el('button','بگرد',()=>{find=s.value.trim();send('list')});el('button','بستن',()=>{box.style.display='none';pw=''});
  for(const u of m.users){const row=el('div','');row.style.cssText='border-top:1px solid #334;padding:6px';
    row.textContent=(u.on?'🟢 ':'⚪ ')+u.n+(u.vip?' 👑':'')+(u.ban?' 🚫':'')+(u.jail?' ⛓':'')+' | 💵 '+u.m+' | کثیف '+u.d;
    row.onclick=()=>{sel=sel==u.n?'':u.n;panel(m)};
    if(sel==u.n){const amt=el('input','');amt.type='number';amt.placeholder='مبلغ (منفی = کم کردن)';
      el('button','💵 اعمال پول',()=>send('money',{name:u.n,v:amt.value}));el('button',u.vip?'لغو VIP':'👑 VIP',()=>send('vip',{name:u.n}));
      el('button','🔓 آزاد از زندان',()=>send('free',{name:u.n}));el('button',u.ban?'رفع مسدودی':'🚫 مسدود',()=>send('ban',{name:u.n}))}}
};
const prev=use;use=i=>{
  if(i==22)return login();
  if(i==20)return popup('👑 بالاشهر',vip?'امکانات مخصوص تو':'فقط برای VIP. از مدیر بازی بگیر.',vip?[['🧪 آزمایشگاه ۱',()=>tx({t:'biz',a:'vlab:0'})],['🧪 آزمایشگاه ۲',()=>tx({t:'biz',a:'vlab:1'})],['🧪 آزمایشگاه ۳',()=>tx({t:'biz',a:'vlab:2'})],['🏙 استراحت در ویلا',()=>tx({t:'biz',a:'vhome'})]]:[]);
  prev(i)};
const old=net;net=m=>{if(m.t=='admin'){if(box.style.display=='none')return;return m.err?login(m.err):panel(m)}if(m.t=='state'&&m.biz)vip=!!m.biz.vip;old(m)};
})();
</script>`;
