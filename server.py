import os,json,time,sqlite3,hashlib,hmac,secrets,asyncio
import base64,struct
DIR=os.path.dirname(os.path.abspath(__file__))
db=sqlite3.connect(os.environ.get('DB_PATH',os.path.join(DIR,'city.db')))
db.execute('CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt BLOB,pw BLOB,av INT,col INT,money INT DEFAULT 500,goods INT DEFAULT 0,dirty INT DEFAULT 0,spouse TEXT)')
db.row_factory=sqlite3.Row
online={}   # name -> player
def row(n): return db.execute('SELECT * FROM users WHERE name=?',(n,)).fetchone()
def run(q,*a): db.execute(q,a);db.commit()
def public(p):
    r=row(p['name']);return {'n':p['name'],'av':r['av'],'col':r['col'],'sp':r['spouse'],'u':p['u'],'v':p['v']}
async def send(name,**m):
    p=online.get(name)
    if p:
        try: await p['ws'].send_json(m)
        except ConnectionError: pass
async def everyone(skip=None,**m):
    for n in list(online):
        if n!=skip: await send(n,**m)
async def state(n):
    r=row(n);await send(n,t='state',money=r['money'],goods=r['goods'],dirty=r['dirty'],spouse=r['spouse'])
async def info(n):
    if n in online: await everyone(t='player',p=public(online[n]))
def login(m):
    n=str(m.get('name','')).strip();pw=str(m.get('pw',''))
    if not 2<=len(n)<=14 or not 4<=len(pw)<=64: return None,'اسم ۲ تا ۱۴ حرف و رمز حداقل ۴ حرف'
    r=row(n);salt=r['salt'] if r else secrets.token_bytes(16)
    h=hashlib.scrypt(pw.encode(),salt=salt,n=2**14,r=8,p=1)
    if r and not hmac.compare_digest(h,r['pw']): return None,'رمز اشتباهه (یا این اسم قبلاً گرفته شده)'
    av=int(m.get('av',0))%16;col=int(m.get('col',0))%10
    if r: run('UPDATE users SET av=?,col=? WHERE name=?',av,col,n)
    else: run('INSERT INTO users(name,salt,pw,av,col) VALUES(?,?,?,?,?)',n,salt,h,av,col)
    return n,None
async def action(me,p,m):
    t=m.get('t');r=row(me);now=time.time()
    if t=='move':
        p['u']=max(-10,min(30,float(m['u'])));p['v']=max(-10,min(24,float(m['v'])))
        await everyone(me,t='move',n=me,u=p['u'],v=p['v'])
    elif t=='chat':
        s=str(m.get('s','')).strip()[:120]
        if s and now-p['chat']>1: p['chat']=now;await everyone(t='chat',n=me,s=s)
    elif t=='do':
        a=m.get('a')
        if a==0 and r['money']>=100: run('UPDATE users SET money=money-100,goods=goods+10 WHERE name=?',me)
        elif a==1: run('UPDATE users SET dirty=dirty+goods*25,goods=0 WHERE name=?',me)
        elif a==2: run('UPDATE users SET money=money+dirty*8/10,dirty=0 WHERE name=?',me)
        await state(me)
    elif t=='sale' and r['goods']>0 and now-p['sale']>2:
        p['sale']=now;run('UPDATE users SET goods=goods-1,dirty=dirty+25 WHERE name=?',me);await state(me)
    else:
        o=str(m.get('n',''));q=row(o)
        if not q or o==me or o not in online: return
        if t=='propose' and not r['spouse'] and not q['spouse']:
            online[o]['offers'].add(me);await send(o,t='proposal',n=me)
        elif t=='accept' and o in p['offers'] and not r['spouse'] and not q['spouse']:
            p['offers'].clear()
            run('UPDATE users SET spouse=? WHERE name=?',o,me);run('UPDATE users SET spouse=? WHERE name=?',me,o)
            await everyone(t='chat',n='📣',s=f'{me} و {o} ازدواج کردن 💍')
            for x in (me,o): await state(x);await info(x)
        elif t=='divorce' and r['spouse']==o:
            run('UPDATE users SET spouse=NULL WHERE name IN (?,?)',me,o)
            for x in (me,o): await state(x);await info(x)
        elif t=='give' and r['money']>=100:
            run('UPDATE users SET money=money-100 WHERE name=?',me);run('UPDATE users SET money=money+100 WHERE name=?',o)
            await state(me);await state(o);await send(o,t='chat',n='📣',s=f'{me} بهت ۱۰۰ دلار داد')
class WS:
    """وب‌سوکت کوچک با کتابخانه‌ی استاندارد"""
    def __init__(s,r,w): s.r,s.w=r,w
    def frame(s,op,d):
        n=len(d);h=bytes([128|op])+(bytes([n]) if n<126 else bytes([126])+struct.pack('>H',n) if n<65536 else bytes([127])+struct.pack('>Q',n))
        s.w.write(h+d)
    async def send_json(s,m):
        if s.w.is_closing(): return
        if s.w.transport.get_write_buffer_size()>200000: s.w.close();return
        s.frame(1,json.dumps(m,ensure_ascii=False).encode())
    async def close(s):
        if not s.w.is_closing(): s.frame(8,b'');s.w.close()
    async def recv(s):
        try:
            while True:
                a,b=await asyncio.wait_for(s.r.readexactly(2),70)
                op,n=a&15,b&127
                if n==126: n=struct.unpack('>H',await s.r.readexactly(2))[0]
                if n>2048 or n==127 or not b&128 or not a&128: return None
                k=await s.r.readexactly(4)
                d=bytes(c^k[i%4] for i,c in enumerate(await s.r.readexactly(n)))
                if op==1: return d.decode('utf-8','replace')
                if op==8: return None
                if op==9: s.frame(10,d)
        except (asyncio.TimeoutError,asyncio.IncompleteReadError,OSError): return None

async def ws_handler(ws):
    me=None;tries=0
    while True:
        data=await ws.recv()
        if data is None: break
        try:
            m=json.loads(data)
            if me is None:
                if m.get('t')!='login': continue
                me,err=login(m)
                if err:
                    tries+=1;await asyncio.sleep(1);await ws.send_json({'t':'error','s':err})
                    if tries>=5: break
                    continue
                if me in online: await online[me]['ws'].close()
                p=online[me]={'ws':ws,'name':me,'u':5.0,'v':3.6,'chat':0,'sale':0,'offers':set()}
                await send(me,t='ok',n=me,players=[public(x) for x in online.values() if x is not p])
                await state(me);await everyone(me,t='player',p=public(p))
            elif online.get(me,{}).get('ws') is ws: await action(me,online[me],m)
        except (ValueError,TypeError,KeyError,AttributeError): pass
    if me and online.get(me,{}).get('ws') is ws:
        del online[me];await everyone(t='left',n=me)
    await ws.close()
FILES={'/':('index.html','text/html; charset=utf-8'),'/manifest.json':('manifest.json','application/manifest+json'),
       '/icon192.png':('icon192.png','image/png'),'/icon512.png':('icon512.png','image/png')}
async def client(r,w):
    try:
        head=(await asyncio.wait_for(r.readuntil(b'\r\n\r\n'),15)).decode('latin1').split('\r\n')
        path=head[0].split(' ')[1].split('?')[0]
        hdr={k.lower():v.strip() for k,_,v in (x.partition(':') for x in head[1:] if x)}
        if path=='/ws' and 'sec-websocket-key' in hdr:
            acc=base64.b64encode(hashlib.sha1((hdr['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
            w.write(f'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {acc}\r\n\r\n'.encode())
            await ws_handler(WS(r,w));return
        if path in FILES:
            name,kind=FILES[path]
            with open(os.path.join(DIR,name),'rb') as f: body=f.read()
            status='200 OK'
        else: status,kind,body='404 Not Found','text/plain',b'404'
        w.write(f'HTTP/1.1 {status}\r\nContent-Type: {kind}\r\nContent-Length: {len(body)}\r\nConnection: close\r\n\r\n'.encode()+body)
        await w.drain()
    except (asyncio.TimeoutError,asyncio.IncompleteReadError,asyncio.LimitOverrunError,OSError,IndexError): pass
    finally: w.close()
async def main():
    srv=await asyncio.start_server(client,'0.0.0.0',int(os.environ.get('PORT',8080)))
    async with srv: await srv.serve_forever()
if __name__=='__main__': asyncio.run(main())
