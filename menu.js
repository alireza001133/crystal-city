// منوی بالا، اعلان کوچیک پایین، نتیجه‌ی فروش
export const MENU=`<script>
(()=>{
document.head.insertAdjacentHTML('beforeend','<style>#hud,#logo,#toasts{display:none!important}#mb{position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:26;white-space:nowrap;padding:5px 18px;border:2px solid #d9a83f;border-radius:16px;background:#12151fe6;color:#ffd75e;font:bold 15px Arad,Tahoma}#mp{display:none;position:fixed;top:46px;left:10px;right:10px;z-index:26;padding:10px;border:2px solid #d9a83f;border-radius:14px;background:rgba(14,18,28,.82);backdrop-filter:blur(8px);color:#fff;text-align:center;direction:rtl}#st{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;font:12px/1.5 Arad,Tahoma}#st img{height:22px}#mp button{margin:8px 3px 0;padding:8px 12px;border:0;border-radius:10px;background:#f5c33b;font:bold 14px Arad,Tahoma}#pill{display:none;position:fixed;bottom:112px;right:10px;max-width:72%;z-index:24;padding:3px 10px;border-radius:12px;border:1px solid #d9a83f;background:#12151fd9;color:#fff;font:12px/1.7 Arad,Tahoma;direction:rtl;pointer-events:none}#sheet{direction:rtl;top:60px!important;max-height:calc(100vh - 150px)!important}</style>');
document.body.insertAdjacentHTML('beforeend','<button id="mb" hidden>💎 کریستال سیتی ▾</button><div id="mp"><div id="st"></div></div><div id="pill"></div>');
const $$=id=>document.getElementById(id),mb=$$('mb'),mp=$$('mp'),st2=$$('st'),pill=$$('pill');
const draw=()=>st2.innerHTML=$$('hud').innerHTML;
const shut=()=>mp.style.display='none';
const add=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;mp.append(b)};
add('🏆 رتبه‌بندی',()=>{shut();tx({t:'biz',a:'top'})});add('👤 پروفایل',()=>{shut();tx({t:'biz',a:'me'})});add('✖ بستن',shut);
mb.onclick=()=>{const open=mp.style.display!='block';mp.style.display=open?'block':'none';if(open)draw()};
setInterval(()=>{mb.hidden=!!$$('join');if(mp.style.display=='block')draw();
  for(const b of document.body.querySelectorAll(':scope>button'))if(b.textContent=='👤')b.style.display='none'},500);
let n=0,sum=0,last=0,timer;
const show=text=>{pill.textContent=text;pill.style.display='block';clearTimeout(timer);timer=setTimeout(()=>pill.style.display='none',3500)};
new MutationObserver(()=>{const text=$$('m').textContent;if(!text)return;
  const m=text.match(/^💰 (\\d+) واحد فروختی: (\\d+)/);
  if(!m)return show(text.startsWith('🏆')?'🏆 رتبه‌بندی باز شد':text);
  if(Date.now()-last>15000)n=sum=0;last=Date.now();n+=+m[1];sum+=+m[2];show('💰 فروش خیابونی: '+n+' واحد، '+sum.toLocaleString('fa')+' دلار')}).observe($$('m'),{childList:true});
const old=net;net=m=>{old(m);const t=m.note||'';if(/واحد به .* فروختی|گیر افتادی/.test(t))popup('نتیجه‌ی فروش',t.split(' | ').join(String.fromCharCode(10)),[])};
})();
</script>`;
