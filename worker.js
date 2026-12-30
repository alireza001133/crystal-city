// کریستال سیتی روی Cloudflare Workers + Durable Objects (همون منطق server.py)
import { DurableObject } from 'cloudflare:workers';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import HTML from './index.html';
import { biz, UI } from './biz.js';
import { MANIFEST2, SW, APPICONS } from './pwa.js';

const ICONS = {
  '/icon192.png': 'iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAADR0lEQVR4nO3csa1kRQBEURaRySZACBvIpoBHGHgkRkgYSBggYPk187qqdU4C0691q8359PnL1+/go74/fQC2CYiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICI/HD6AE/48ddfjvzubz/9fOR3n+QFIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIiIiAiAiIiICICIiIgIgIicn9Ap/4k+uxPP+b+gHirywM6/gYcP8C7XR4Q73ZzQCXrLznGm9wcEA+4NqCq3Vcd5rWuDYhn3BlQ4eILj/QSdwbEYy4MqHbrtQdLXBgQT7otoPKVlx/vA24LiIddFdDEvicO+e2uCojn3RPQ0LKHjvqf7gmIIy4JaG7Tcwf+J5cExCk3BDS65tFj/8UNAXHQfEDTO54+/B/mA+Ks7YAuWPD6J2wHxHHDAa1v90/THzIcEA1WA5pe7d/tfs5qQJSYDGh3r/9i9KMmA6LHXkCjS/0Wi5+2FxBVxgJa3Oj/MveBYwHRZimguXV+zNZnLgVEoZmAtnYZGvrYmYDotBHQ0CJfZeWTNwKi1kBAK1t8uYkPHwiIZu0BTazwffo/vz0gylUH1L+/B5RfQnVA9OsNqHx5T2q+it6AmFAaUPPmjqi9kNKAWNEYUO3azuq8lsaAGFIXUOfOShReTl1AbOkKqHBhbdquqCsg5hQF1LatWlUXVRQQi1oCqlpVv57ragmIURUB9expSMmlVQTErvMBlSxpUcPVnQ+IaYcDatjQtOMX6AUicjKg4+u5w9lr9AIRORaQ5+eFDl6mF4jImYA8Py936kq9QEQOBOT5eZMjF+sFIvLp85evp8/AMC8QEQERERARAREREBEBEREQEQERERARAREREBEBEREQEQERERARAREREBEBEREQEQERERARAREREBEBEREQEQERERARAREREBEBEREQEQERERARAREREBEBEREQkd8BhBNpc896UZIAAAAASUVORK5CYII=',
  '/icon512.png': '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'
};
const MANIFEST = "{\"name\": \"کریستال سیتی\", \"short_name\": \"کریستال سیتی\", \"start_url\": \"./\", \"display\": \"standalone\", \"orientation\": \"portrait\", \"background_color\": \"#23405c\", \"theme_color\": \"#23405c\", \"icons\": [{\"src\": \"icon192.png\", \"sizes\": \"192x192\", \"type\": \"image/png\"}, {\"src\": \"icon512.png\", \"sizes\": \"512x512\", \"type\": \"image/png\"}]}";
const reply = (body, type) => new Response(body, { headers: { 'content-type': type } });

export default {
  async fetch(request, env) {
    try {
      const path = new URL(request.url).pathname;
      if (path === '/health') return await env.CITY.get(env.CITY.idFromName('city')).fetch(request);
      if (path === '/') return reply(HTML + UI, 'text/html; charset=utf-8');
      if (path === '/manifest.json') return reply(MANIFEST2, 'application/manifest+json');
      if (APPICONS[path]) return reply(Buffer.from(APPICONS[path], 'base64'), 'image/png');
      if (path === '/sw.js') return reply(SW, 'text/javascript; charset=utf-8');
      if (ICONS[path]) return reply(Buffer.from(ICONS[path], 'base64'), 'image/png');
      if (path !== '/ws') return new Response('404', { status: 404 });
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      return await env.CITY.get(env.CITY.idFromName('city')).fetch(request); // یک شهر مشترک برای همه
    } catch (e) {
      return new Response('ERROR: ' + (e?.stack || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  }
};

export class City extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.run('CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT,pw TEXT,av INT,col INT,money INT DEFAULT 500,goods INT DEFAULT 0,dirty INT DEFAULT 0,spouse TEXT)');
    try { this.run('ALTER TABLE users ADD COLUMN biz TEXT'); } catch {} // حساب‌های قبلی می‌مونن
    for (const k of ['money', 'goods', 'dirty']) this.run(`UPDATE users SET ${k}=${k === 'money' ? 500 : 0} WHERE ${k} IS NULL`);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }
  run(q, ...a) { return this.ctx.storage.sql.exec(q, ...a).toArray(); }
  row(n) { return this.run('SELECT * FROM users WHERE name=?', n)[0]; }

  fetch(request) {
    if (request && new URL(request.url).pathname === '/health') {
      try {
        this.run('CREATE TABLE IF NOT EXISTS health(id INTEGER PRIMARY KEY, t INT)');
        this.run('INSERT OR REPLACE INTO health VALUES(1,?)', Date.now());
        return new Response('OK | users: ' + this.run('SELECT COUNT(*) AS k FROM users')[0].k);
      } catch (e) {
        return new Response('ERROR: ' + (e?.message || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }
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
  info(n) { const o = this.online().get(n); if (o) this.everyone({ t: 'player', p: this.public(o.p) }); }

  login(m) {
    const n = String(m.name ?? '').trim(), pw = String(m.pw ?? '');
    if (n.length < 2 || n.length > 14 || pw.length < 4 || pw.length > 64) return { err: 'اسم ۲ تا ۱۴ حرف و رمز حداقل ۴ حرف' };
    const r = this.row(n);
    const t = Date.now(); this.lock ??= new Map(); this.born ??= [];
    const l = this.lock.get(n) || { c: 0, until: 0 };
    if (t < l.until) return { err: 'تلاش زیاد بود، ۱۰ دقیقه دیگه' };
    if (!r) {
      if (!/^[\p{L}\p{N} _.()\-\u200c]+$/u.test(n)) return { err: 'اسم فقط حرف و عدد و فاصله و _ . - ( )' };
      this.born = this.born.filter(x => t - x < 60000);
      if (this.born.length >= 20) return { err: 'ثبت‌نام شلوغه، یه دقیقه دیگه' };
    }
    const salt = r ? r.salt : randomBytes(16).toString('hex');
    const h = scryptSync(pw, Buffer.from(salt, 'hex'), 64, { N: 16384, r: 8, p: 1 });
    if (r && !timingSafeEqual(h, Buffer.from(r.pw, 'hex'))) {
      if (++l.c >= 8) { l.c = 0; l.until = t + 600000; }
      this.lock.set(n, l);
      return { err: 'رمز اشتباهه (یا این اسم قبلاً گرفته شده)' };
    }
    this.lock.delete(n);
    if (!r) this.born.push(t);
    const int = (x, mod) => (((Math.trunc(Number(x)) || 0) % mod) + mod) % mod;
    const av = int(m.av, 16), col = int(m.col, 10);
    if (r) this.run('UPDATE users SET av=?,col=? WHERE name=?', av, col, n);
    else this.run('INSERT INTO users(name,salt,pw,av,col) VALUES(?,?,?,?,?)', n, salt, h.toString('hex'), av, col);
    if (r && JSON.parse(r.biz || '{}').ban) return { err: 'این حساب مسدود شده' };
    return { n };
  }

  webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > 2048) return ws.close(1009, 'too big');
    try {
      this.rate ??= new WeakMap();
      const now = Date.now(); let q = this.rate.get(ws);
      if (!q || now - q.t > 5000) this.rate.set(ws, q = { t: now, c: 0 });
      if (++q.c > 80) return ws.close(1008, 'flood');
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
    if (me.startsWith('مهمان') && ['chat','give','propose'].includes(t)) return this.send(me, { t: 'chat', n: '🔒', s: 'برای این کار حساب بساز' });
    const save = () => ws.serializeAttachment(p);
    if (t === 'move') {
      const u = Number(m.u), v = Number(m.v);
      if (!Number.isFinite(u) || !Number.isFinite(v)) return;
      p.u = Math.max(-10, Math.min(82, u)); p.v = Math.max(-10, Math.min(58, v));
      if (!JSON.parse(r.biz || '{}').vip && p.u > 28.4 && p.u < 43.6 && p.v < 22.4) p.u = 28.4; save();
      this.everyone({ t: 'move', n: me, u: p.u, v: p.v }, me);
    } else if (t === 'chat') {
      const s = String(m.s ?? '').trim().slice(0, 120);
      if (s && now - p.chat > 1000) { p.chat = now; save(); this.everyone({ t: 'chat', n: me, s }); }
    } else if (t === 'biz') {
      this.deal(me, String(m.a));
    } else if (t === 'do') {
      this.deal(me, ['buy', 'sell', 'wash'][m.a] ?? 'get');
    } else if (t === 'sale') {
      if (now - p.sale > 2000) { p.sale = now; save(); this.deal(me, 'sell', true); }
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
      } else if (t === 'give' && r.money >= 100 && JSON.parse(r.biz || '{}').rep >= 60) {
        this.run('UPDATE users SET money=money-100 WHERE name=?', me);
        this.run('UPDATE users SET money=money+100 WHERE name=?', o);
        this.state(me); this.state(o);
        this.send(o, { t: 'chat', n: '📣', s: `${me} بهت ۱۰۰ دلار داد` });
      }
    }
  }
}

Object.assign(City.prototype, biz);
