// کریستال سیتی روی Cloudflare Workers + Durable Objects (همون منطق server.py)
import { DurableObject } from 'cloudflare:workers';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';

export default {
  async fetch(request, env) {
    try {
      if (new URL(request.url).pathname !== '/ws') return await env.ASSETS.fetch(request);
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      return await env.CITY.get(env.CITY.idFromName('city')).fetch(request); // یک شهر مشترک برای همه
    } catch (e) {
      // متن خطا رو نشون می‌ده تا بشه عیب‌یابی کرد
      return new Response('ERROR: ' + (e?.stack || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  }
};

export class City extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.run('CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT,pw TEXT,av INT,col INT,money INT DEFAULT 500,goods INT DEFAULT 0,dirty INT DEFAULT 0,spouse TEXT)');
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }
  run(q, ...a) { return this.ctx.storage.sql.exec(q, ...a).toArray(); }
  row(n) { return this.run('SELECT * FROM users WHERE name=?', n)[0]; }

  fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ n: null, tries: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }

  // بازیکن‌های آنلاین؛ وضعیتشون روی خود سوکت ذخیره می‌شه تا بعد از خواب سرور نپره
  online() {
    const list = new Map();
    for (const ws of this.ctx.getWebSockets()) {
      const p = ws.deserializeAttachment();
      if (p?.n) list.set(p.n, { ws, p });
    }
    return list;
  }
  post(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  send(n, m) { const o = this.online().get(n); if (o) this.post(o.ws, m); }
  everyone(m, skip) { for (const [n, o] of this.online()) if (n !== skip) this.post(o.ws, m); }
  public(p) { const r = this.row(p.n); return { n: p.n, av: r.av, col: r.col, sp: r.spouse, u: p.u, v: p.v }; }
  state(n) { const r = this.row(n); this.send(n, { t: 'state', money: r.money, goods: r.goods, dirty: r.dirty, spouse: r.spouse }); }
  info(n) { const o = this.online().get(n); if (o) this.everyone({ t: 'player', p: this.public(o.p) }); }

  login(m) {
    const n = String(m.name ?? '').trim(), pw = String(m.pw ?? '');
    if (n.length < 2 || n.length > 14 || pw.length < 4 || pw.length > 64) return { err: 'اسم ۲ تا ۱۴ حرف و رمز حداقل ۴ حرف' };
    const r = this.row(n), salt = r ? r.salt : randomBytes(16).toString('hex');
    const h = scryptSync(pw, Buffer.from(salt, 'hex'), 64, { N: 16384, r: 8, p: 1 });
    if (r && !timingSafeEqual(h, Buffer.from(r.pw, 'hex'))) return { err: 'رمز اشتباهه (یا این اسم قبلاً گرفته شده)' };
    const int = (x, mod) => (((Math.trunc(Number(x)) || 0) % mod) + mod) % mod;
    const av = int(m.av, 16), col = int(m.col, 10);
    if (r) this.run('UPDATE users SET av=?,col=? WHERE name=?', av, col, n);
    else this.run('INSERT INTO users(name,salt,pw,av,col) VALUES(?,?,?,?,?)', n, salt, h.toString('hex'), av, col);
    return { n };
  }

  webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > 2048) return ws.close(1009, 'too big');
    try {
      const m = JSON.parse(data);
      let p = ws.deserializeAttachment();
      if (p.gone) return;
      if (p.n) return this.action(ws, p, m);
      if (m.t !== 'login') return;
      const { n, err } = this.login(m);
      if (err) {
        p.tries++;
        ws.serializeAttachment(p);
        this.post(ws, { t: 'error', s: err });
        if (p.tries >= 5) ws.close(1008, 'too many tries');
        return;
      }
      const old = this.online().get(n);
      if (old) { old.ws.serializeAttachment({ n: null, gone: true }); old.ws.close(1000, 'replaced'); }
      p = { n, u: 5, v: 3.6, chat: 0, sale: 0, offers: [] };
      ws.serializeAttachment(p);
      const players = [...this.online().values()].filter(o => o.p.n !== n).map(o => this.public(o.p));
      this.post(ws, { t: 'ok', n, players });
      this.state(n);
      this.everyone({ t: 'player', p: this.public(p) }, n);
    } catch {}
  }

  webSocketClose(ws) { this.leave(ws); try { ws.close(1000); } catch {} }
  webSocketError(ws) { this.leave(ws); }
  leave(ws) {
    const p = ws.deserializeAttachment();
    if (!p?.n) return;
    ws.serializeAttachment({ n: null, gone: true });
    this.everyone({ t: 'left', n: p.n });
  }

  action(ws, p, m) {
    const me = p.n, t = m.t, r = this.row(me), now = Date.now();
    const save = () => ws.serializeAttachment(p);
    if (t === 'move') {
      const u = Number(m.u), v = Number(m.v);
      if (!Number.isFinite(u) || !Number.isFinite(v)) return;
      p.u = Math.max(-10, Math.min(30, u)); p.v = Math.max(-10, Math.min(24, v)); save();
      this.everyone({ t: 'move', n: me, u: p.u, v: p.v }, me);
    } else if (t === 'chat') {
      const s = String(m.s ?? '').trim().slice(0, 120);
      if (s && now - p.chat > 1000) { p.chat = now; save(); this.everyone({ t: 'chat', n: me, s }); }
    } else if (t === 'do') {
      if (m.a === 0 && r.money >= 100) this.run('UPDATE users SET money=money-100,goods=goods+10 WHERE name=?', me);
      else if (m.a === 1) this.run('UPDATE users SET dirty=dirty+goods*25,goods=0 WHERE name=?', me);
      else if (m.a === 2) this.run('UPDATE users SET money=money+dirty*8/10,dirty=0 WHERE name=?', me);
      this.state(me);
    } else if (t === 'sale' && r.goods > 0 && now - p.sale > 2000) {
      p.sale = now; save();
      this.run('UPDATE users SET goods=goods-1,dirty=dirty+25 WHERE name=?', me);
      this.state(me);
    } else {
      const o = String(m.n ?? ''), q = this.row(o), other = this.online().get(o);
      if (!q || o === me || !other) return;
      if (t === 'propose' && !r.spouse && !q.spouse) {
        if (!other.p.offers.includes(me)) other.p.offers = [...other.p.offers, me].slice(-20);
        other.ws.serializeAttachment(other.p);
        this.post(other.ws, { t: 'proposal', n: me });
      } else if (t === 'accept' && p.offers.includes(o) && !r.spouse && !q.spouse) {
        p.offers = []; save();
        this.run('UPDATE users SET spouse=? WHERE name=?', o, me);
        this.run('UPDATE users SET spouse=? WHERE name=?', me, o);
        this.everyone({ t: 'chat', n: '📣', s: `${me} و ${o} ازدواج کردن 💍` });
        for (const x of [me, o]) { this.state(x); this.info(x); }
      } else if (t === 'divorce' && r.spouse === o) {
        this.run('UPDATE users SET spouse=NULL WHERE name IN (?,?)', me, o);
        for (const x of [me, o]) { this.state(x); this.info(x); }
      } else if (t === 'give' && r.money >= 100) {
        this.run('UPDATE users SET money=money-100 WHERE name=?', me);
        this.run('UPDATE users SET money=money+100 WHERE name=?', o);
        this.state(me); this.state(o);
        this.send(o, { t: 'chat', n: '📣', s: `${me} بهت ۱۰۰ دلار داد` });
      }
    }
  }
}
