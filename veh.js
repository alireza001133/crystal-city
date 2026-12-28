// ماشین‌ها، دیلرها، پروفایل و صفحه‌ی ورود
import { PICS, REAR, BG } from './cars.js';
// اسم، قیمت، ظرفیت، خطر
export const CARS={motor:['موتور ۱۲۵',0,10,0],pride:['پراید',8000,25,4],p405:['۴۰۵',25000,60,8],samand:['سمند',60000,120,12],dena:['دنا پلاس',150000,250,16]};
// اسم، ضریب قیمت، خطر
const DEALERS=[['بچه محل',.8,0],['حاجی بازاری',1,4],['خانم عینکی',1.15,8],['موتورسوار',1.3,13],['آقای سفیدپوش',1.6,20],['خارجی',2,30]];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

export function extendVeh(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    const [kind,car,d]=a.split(':');
    if (kind==='steal' && n.startsWith('مهمان')) return this.state(n,'🔒 مهمان نمی‌تونه دزدی کنه');
    if (!['buycar','ship','me'].includes(kind)) return base.call(this,n,a,street);
    const x=this.load(n), {r,b,now}=x; b.cars??=['motor'];
    let note='';
    if (kind==='buycar' && CARS[car]) {
      if (b.cars.includes(car)) note='این ماشین رو داری';
      else if (r.money<CARS[car][1]) note='❌ پول تمیز کافی نداری';
      else { r.money-=CARS[car][1]; b.cars.push(car); note='🚗 '+CARS[car][0]+' خریدی'; }
    } else if (kind==='me') {
      note='👤 '+n+'\nماشین‌ها: '+b.cars.map(c=>CARS[c][0]).join('، ')+'\nپول: '+r.money+'\nدفعات زندان: '+(b.busts||0)+'\nفروش کل: '+b.rep+' واحد';
    } else if (b.cars.includes(car) && DEALERS[d]) {
      const [,, cap, cr]=CARS[car], [name,mult,dr]=DEALERS[d], units=Math.min(r.goods,cap);
      if (b.jail>now) note='⛓ توی زندانی';
      else if (!units) note='❌ محصولی نداری';
      else if (rnd(1,100)<=Math.max(2,Math.min(90,5+b.heat+cr+dr-2*(b.emp?.guard||0)))) {
        const law=b.lawyer>now, fine=Math.min(r.money,law?3000:6000);
        r.money-=fine; r.goods-=units; b.heat=Math.min(100,Math.floor(b.heat/2)+10);
        note='🚔 گیر افتادی: '+units+' واحد ضبط شد، '+fine+' دلار جریمه';
        if (!law && rnd(1,100)<=40) { b.jail=now+600; b.busts=(b.busts||0)+1; note+=' و رفتی زندان'; }
      } else {
        const earn=Math.floor(units*rnd(80,160)*mult);
        r.goods-=units; r.dirty+=earn; b.rep+=units; b.heat=Math.min(100,b.heat+3+(dr>>3));
        note='💰 '+units+' واحد به '+name+' فروختی: '+earn+' دلار';
        b.mis.sell=(b.mis.sell||0)+1; if (b.mis.sell===3) { r.money+=800; note+=' | 🎯 ماموریت فروش: ۸۰۰'; }
      }
    }
    this.store(n,x); this.state(n,note);
  };
}

const CLIENT=`<script>
(()=>{
const CARS=__CARS__,DEALERS=__DEALERS__,REAR=__REAR__,BG=__BG__;
Object.assign(PIC,__PICS__);
const act=a=>tx({t:'biz',a});
let mine=['motor'],goods=0,car=0,img=[new Image(),new Image()],prev=0;
const spot=i=>{const d=i/6|0,n=i%6;return[[0,14,0,14][d]+2.6+n%3*4.4,[0,0,11,11][d]+3+(n/3|0)*4.6]};
const go=(c,d)=>{if(car)return say('ماشین توی راهه، صبر کن');img[0].src=PIC[c];img[1].src=REAR[c];const a=spot(3);
  car=W(C[5],[[a[0],11],[28,11],[28,22],[27,21.6]],{once:1,sp:c=='motor'?4.5:3.2,done:()=>car=0});car.u=a[0];car.v=a[1];setTimeout(()=>car=0,15000);act('ship:'+c+':'+d)};
const dealers=c=>popup('کدوم دیلر؟','قیمت بالاتر، خطر بیشتر',DEALERS.map((d,i)=>[d[0]+' ×'+d[1]+' | خطر '+d[2]+'٪',()=>go(c,i),'d'+i]));
const prev_use=use;use=i=>{
  if(i==3){if(!goods)return say('محصولی برای فروش نداری');return popup('انبار: '+goods+' محصول','با کدوم ماشین؟',mine.map(c=>[CARS[c][0]+' | '+CARS[c][2]+' تا',()=>dealers(c),c]))}
  if(i==8)return popup('نمایشگاه ماشین','ظرفیت بیشتر، دیده‌شدن بیشتر',Object.keys(CARS).map(k=>[CARS[k][0]+' | '+(mine.includes(k)?'داری':CARS[k][1].toLocaleString('fa')),()=>act('buycar:'+k),k]));
  prev_use(i)};
const oldNet=net;net=m=>{if(m.t=='state'){goods=m.goods;if(m.biz&&m.biz.cars)mine=m.biz.cars}
  if(m.note&&m.note.startsWith('👤')){oldNet({...m,note:''});return popup('پروفایل',m.note,[])}
  oldNet(m)};
const oldFrame=frame;frame=t=>{oldFrame(t);const dt=Math.min(.05,(t-prev)/1000);prev=t;if(!car)return;const v=car;step(v,dt);if(!car)return;
  const[x,y]=xy(v.u,v.v),im=img[v.du+v.dv<0?1:0];if(!Q.size){px=c.width/2-x*z;py=c.height/2-y*z;fit()}if(!im.width)return;
  const w=150,h=im.height*w/im.width;g.save();g.translate(x,y);if(v.du-v.dv>0)g.scale(-1,1);g.drawImage(im,-w/2,-h*.75,w,h);g.restore()};
// پروفایل
const pb=document.createElement('button');pb.textContent='👤';pb.hidden=true;pb.style.cssText='position:fixed;right:12px;bottom:130px;z-index:20;width:52px;height:52px;border-radius:50%;border:2px solid #f5c33b;background:#122236;font-size:24px';pb.onclick=()=>act('me');document.body.append(pb);
// صفحه ورود
const join=document.getElementById('join');if(!join)return;
new MutationObserver(()=>{if(!join.isConnected)pb.hidden=false}).observe(document.body,{childList:true});
document.head.insertAdjacentHTML('beforeend','<style>#join{background:#140c1c url('+BG+') center top/cover!important;display:flex;flex-direction:column;align-items:center}#join h3{font:900 46px Arad,Tahoma;margin:8px 0 auto;color:#ffd75e;text-shadow:0 3px 0 #7a3d00,0 0 18px #000}#box{width:100%;max-width:380px;padding:10px;border-radius:18px;border:2px solid #b8913d;background:rgba(14,18,28,.62);backdrop-filter:blur(8px)}#join input{width:90%!important;margin:2px;padding:6px!important}#av{display:flex;overflow-x:auto;gap:4px}#co{display:flex;justify-content:center;flex-wrap:wrap}#co button{min-width:28px!important;min-height:28px!important}#av img{height:40px!important}#join #go,#guest{width:90%;height:42px!important;margin:2px;border-radius:12px!important;border:0!important;background:#f5b72e!important;color:#221400!important;font:bold 18px Arad,Tahoma;text-shadow:none}#join #guest{background:#35608a!important;color:#fff!important}#join p{margin:0;background:none!important;padding:0!important;width:100%}</style>');
join.querySelector('h3').textContent='کریستال سیتی';
const box=document.createElement('div');box.id='box';for(const e of [...join.children].slice(1))box.append(e);join.append(box);
const guest=document.createElement('button');guest.id='guest';guest.textContent='ورود مهمان';box.append(guest);
document.getElementById('go').textContent='ورود / ساخت حساب';
guest.onclick=()=>{const go=document.getElementById('go');if(!go.onclick)return say('یه لحظه صبر کن');let s;try{s=JSON.parse(localStorage.getItem('cc_guest'))}catch(e){}
  if(!s){s=['مهمان'+(1000+Math.random()*9000|0),Math.random().toString(36).slice(2,10)];try{localStorage.setItem('cc_guest',JSON.stringify(s))}catch(e){}}
  document.getElementById('nm').value=s[0];document.getElementById('pw').value=s[1];go.click()};
})();
</script>`;
export const VUI = CLIENT.replace(/__(CARS|DEALERS|REAR|BG|PICS)__/g, (_, k) => JSON.stringify({CARS,DEALERS,REAR,BG,PICS}[k]));
