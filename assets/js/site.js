class DCLogic{constructor(p){this.props=p||{};}
 setState(o){this.state=Object.assign({},this.state,o);this.update();}
 update(){const v=this.renderVals();const root=document.querySelector('.ug');
  root.querySelectorAll('[data-if]').forEach(e=>{e.style.display=v[e.dataset.if]?'contents':'none';});
  root.querySelectorAll('[data-sel]').forEach(e=>e.setAttribute('aria-selected',v[e.dataset.sel]?'true':'false'));
  root.querySelectorAll('[data-exp]').forEach(e=>e.setAttribute('aria-expanded',v[e.dataset.exp]?'true':'false'));
  root.querySelectorAll('[data-text]').forEach(e=>{e.textContent=v[e.dataset.text];});
  const fx=root.querySelector('.fx');
  if(fx&&this._rk!==v.ripples){this._rk=v.ripples;fx.innerHTML=v.ripples.map(r=>'<div class="'+r.cls+'" style="left:'+r.x+'px;top:'+r.y+'px"><span class="rip-ring"></span><span class="rip-ring rip-ring2"></span>'+r.parts.map(p=>'<span class="rip-arm" style="transform:rotate('+p.a+'deg)"><span class="'+p.cls+'"></span></span>').join('')+'</div>').join('');}
 }}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { svc: 0, q: 0, menu: false, ripples: [], sent: false };
    this.rip = [];
    this.tx = 0; this.ty = 0; this.cx = 0; this.cy = 0;
    this.seen = false; this.hov = false; this.inHero = false; this.inFoot = false;
    this.gOn = false; this.gx = 0; this.gy = 0; this.gTx = 0; this.gTy = 0; this.gi = 0.95; this.gTi = 0.95;
    this.raf = 0; this.scrollRaf = 0;
    this.lastTilt = null; this.lastMag = null;
    this.parts = [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => ({ a: a + 20, cls: i % 2 ? 'pb' : 'pa' }));
    const mq = ['Web Development', 'SEO Services', 'Google Ads (PPC)', 'Meta Ads', 'Social Media Management', 'SSL Security', 'Shopify Websites', 'WordPress Websites', 'E-commerce SEO', 'Local SEO', 'Landing Pages', 'Logo Design', 'Graphic Design'];
    this.marquee = mq.concat(mq);

    this.rootRef = (el) => { if (el) this.rootEl = el; };
    this.ringRef = (el) => { if (el) this.ringEl = el; };
    this.heroRef = (el) => { if (el) this.heroEl = el; };
    this.barRef = (el) => { if (el) this.barEl = el; };
    this.headerRef = (el) => { if (el) this.headerEl = el; };
    this.footRef = (el) => { if (el) this.footEl = el; };
    this.giantRef = (el) => { if (el) this.giantEl = el; };

    this.pickS = [0, 1, 2, 3].map((i) => () => this.setState({ svc: i }));
    this.pickQ = [0, 1, 2].map((i) => () => this.setState({ q: i }));
    this.prevQ = () => this.setState({ q: (((this.state && this.state.q) || 0) + 2) % 3 });
    this.nextQ = () => this.setState({ q: (((this.state && this.state.q) || 0) + 1) % 3 });
    this.toggleMenu = () => this.setState({ menu: !(this.state && this.state.menu) });
    this.closeMenu = () => this.setState({ menu: false });
    this.submit = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const form = e && e.target && e.target.closest ? e.target.closest('form') : null;
      if (!form || (this.state && this.state.status === 'sending')) return;
      if (form.reportValidity && !form.reportValidity()) return;
      this.setState({ status: 'sending' });
      clearTimeout(this.sentT);
      fetch(form.getAttribute('action') || 'thankyou.php', { method: 'POST', body: new FormData(form) })
        .then((r) => r.text().then((t) => ({ ok: r.ok, t: t })))
        .then((res) => {
          const good = res.ok && /thank you/i.test(res.t);
          if (good) form.reset();
          this.setState({ status: good ? 'sent' : 'failed' });
        })
        .catch(() => this.setState({ status: 'failed' }))
        .then(() => { this.sentT = setTimeout(() => this.setState({ status: 'idle' }), 4000); });
    };

    this.spot = (el, x, y) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', Math.round(x - r.left) + 'px');
      el.style.setProperty('--sy', Math.round(y - r.top) + 'px');
    };
    this.release = (el, a, b, v) => {
      if (!el) return;
      el.style.setProperty(a, v);
      el.style.setProperty(b, v);
    };
    this.resetHero = () => {
      const h = this.heroEl;
      if (!h) return;
      h.style.setProperty('--mx', '-999px');
      h.style.setProperty('--my', '-999px');
      h.style.setProperty('--hx', '0');
      h.style.setProperty('--hy', '0');
    };

    this.kick = () => { if (!this.raf) this.raf = requestAnimationFrame(this.tick); };
    this.tick = () => {
      this.raf = 0;
      let busy = false;
      const ring = this.ringEl;
      if (ring && this.seen) {
        this.cx += (this.tx - this.cx) * 0.2;
        this.cy += (this.ty - this.cy) * 0.2;
        ring.style.transform = 'translate3d(' + this.cx.toFixed(1) + 'px,' + this.cy.toFixed(1) + 'px,0)';
        if (Math.abs(this.tx - this.cx) + Math.abs(this.ty - this.cy) > 0.4) busy = true;
      }
      const gm = this.giantEl;
      if (gm && this.gOn) {
        this.gx += (this.gTx - this.gx) * 0.12;
        this.gy += (this.gTy - this.gy) * 0.12;
        this.gi += (this.gTi - this.gi) * 0.12;
        gm.style.setProperty('--sx', this.gx.toFixed(1) + 'px');
        gm.style.setProperty('--sy', this.gy.toFixed(1) + 'px');
        gm.style.setProperty('--gi', this.gi.toFixed(3));
        if (Math.abs(this.gTx - this.gx) + Math.abs(this.gTy - this.gy) > 0.5 || Math.abs(this.gTi - this.gi) > 0.004) busy = true;
      }
      if (busy) this.raf = requestAnimationFrame(this.tick);
    };

    this.aimGiant = (x, y) => {
      const gm = this.giantEl;
      if (!gm || !gm.parentElement) return;
      const box = gm.parentElement.getBoundingClientRect();
      const w = box.width, h = box.height;
      if (!this.gOn) { this.gOn = true; this.gx = w / 2; this.gy = h * 1.4; this.gi = 0.95; }
      const ly = y - box.top;
      this.gTx = x - box.left;
      this.gTy = Math.max(h * -0.3, Math.min(h * 1.3, ly));
      const dist = Math.max(0, -ly, ly - h);
      this.gTi = Math.max(0.6, 1 - dist / 800);
      this.kick();
    };

    this.resetFoot = () => {
      const f = this.footEl;
      if (f) {
        f.style.setProperty('--mx', '-999px');
        f.style.setProperty('--my', '-999px');
        f.style.setProperty('--fx', '0');
        f.style.setProperty('--fy', '0');
        f.removeAttribute('data-active');
      }
      const gm = this.giantEl;
      if (gm && this.gOn && gm.parentElement) {
        const box = gm.parentElement.getBoundingClientRect();
        this.gTx = box.width / 2;
        this.gTy = box.height * 1.4;
        this.gTi = 0.95;
        this.kick();
      }
    };

    this.onMove = (e) => {
      if (!this.rootEl && e.currentTarget) this.rootEl = e.currentTarget;
      this.grab();
      const x = e.clientX, y = e.clientY;
      this.tx = x; this.ty = y;
      if (!this.seen) { this.seen = true; this.cx = x; this.cy = y; }
      const ring = this.ringEl;
      if (ring) {
        if (!ring.hasAttribute('data-on')) ring.setAttribute('data-on', '');
        this.kick();
      }
      const hero = this.heroEl;
      if (hero) {
        const r = hero.getBoundingClientRect();
        if (y >= r.top && r.bottom >= y) {
          const hs = hero.style;
          hs.setProperty('--mx', Math.round(x - r.left) + 'px');
          hs.setProperty('--my', Math.round(y - r.top) + 'px');
          hs.setProperty('--hx', (((x - r.left) / r.width) * 2 - 1).toFixed(3));
          hs.setProperty('--hy', (((y - r.top) / r.height) * 2 - 1).toFixed(3));
          this.inHero = true;
        } else if (this.inHero) {
          this.inHero = false;
          this.resetHero();
        }
      }
      const foot = this.footEl;
      if (foot) {
        const r = foot.getBoundingClientRect();
        if (y >= r.top && r.bottom >= y) {
          const fs = foot.style;
          fs.setProperty('--mx', Math.round(x - r.left) + 'px');
          fs.setProperty('--my', Math.round(y - r.top) + 'px');
          fs.setProperty('--fx', (((x - r.left) / r.width) * 2 - 1).toFixed(3));
          fs.setProperty('--fy', (((y - r.top) / r.height) * 2 - 1).toFixed(3));
          if (!this.inFoot) { this.inFoot = true; foot.setAttribute('data-active', ''); }
          this.aimGiant(x, y);
        } else if (this.inFoot) {
          this.inFoot = false;
          this.resetFoot();
        }
      }
      const t = e.target;
      if (!t || !t.closest) return;
      const g = t.closest('[data-glow]');
      if (g) {
        g.querySelectorAll('[data-spot]').forEach((c) => this.spot(c, x, y));
      } else {
        const sp = t.closest('[data-spot]');
        if (sp) this.spot(sp, x, y);
      }
      const tl = t.closest('[data-tilt]');
      if (tl !== this.lastTilt) { this.release(this.lastTilt, '--rx', '--ry', '0deg'); this.lastTilt = tl; }
      if (tl) {
        const r = tl.getBoundingClientRect();
        const px = (x - r.left) / r.width - 0.5;
        const py = (y - r.top) / r.height - 0.5;
        tl.style.setProperty('--rx', (py * -6).toFixed(2) + 'deg');
        tl.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
      }
      const m = t.closest('[data-magnet]');
      if (m !== this.lastMag) { this.release(this.lastMag, '--mgx', '--mgy', '0px'); this.lastMag = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.setProperty('--mgx', ((x - r.left - r.width / 2) * 0.14).toFixed(1) + 'px');
        m.style.setProperty('--mgy', ((y - r.top - r.height / 2) * 0.28).toFixed(1) + 'px');
      }
      if (ring) {
        const hov = !!t.closest('a, button, input, textarea, label, [data-hover]');
        if (hov !== this.hov) {
          this.hov = hov;
          if (hov) ring.setAttribute('data-hover', ''); else ring.removeAttribute('data-hover');
        }
      }
    };

    this.onLeave = () => {
      if (this.ringEl) this.ringEl.removeAttribute('data-on');
      this.seen = false;
      this.inHero = false;
      this.resetHero();
      this.inFoot = false;
      this.resetFoot();
      this.release(this.lastTilt, '--rx', '--ry', '0deg'); this.lastTilt = null;
      this.release(this.lastMag, '--mgx', '--mgy', '0px'); this.lastMag = null;
    };

    this.addRipple = (x, y, big) => {
      if (this.rip.length >= 24) return;
      this.rip = this.rip.concat([{ x: Math.round(x), y: Math.round(y), cls: big ? 'rip rip-big' : 'rip', parts: this.parts }]);
      this.setState({ ripples: this.rip });
      clearTimeout(this.ripT);
      this.ripT = setTimeout(() => { this.rip = []; this.setState({ ripples: [] }); }, 1400);
    };

    this.burst = () => {
      const h = this.heroEl;
      if (!h) return;
      h.removeAttribute('data-burst');
      void h.offsetWidth;
      h.setAttribute('data-burst', '');
      clearTimeout(this.burstT);
      this.burstT = setTimeout(() => h.removeAttribute('data-burst'), 1400);
    };

    this.onDown = (e) => {
      if (!this.rootEl && e.currentTarget) this.rootEl = e.currentTarget;
      this.grab();
      if (this.ringEl) this.ringEl.setAttribute('data-down', '');
      if (typeof e.button === 'number' && e.button !== 0) return;
      const root = this.rootEl;
      if (!root) return;
      const core = e.target && e.target.closest ? e.target.closest('[data-core]') : null;
      if (!core && this.props.cursorEffects === false) return;
      const r = root.getBoundingClientRect();
      this.addRipple(e.clientX - r.left, e.clientY - r.top, !!core);
      if (core) this.burst();
    };

    this.onUp = () => {
      if (this.ringEl) this.ringEl.removeAttribute('data-down');
    };

    this.coreClick = (e) => {
      if (!e || e.detail !== 0) return;
      this.grab();
      const root = this.rootEl, core = e.currentTarget;
      if (root && core) {
        const r = root.getBoundingClientRect(), c = core.getBoundingClientRect();
        this.addRipple(c.left + c.width / 2 - r.left, c.top + c.height / 2 - r.top, true);
      }
      this.burst();
    };

    this.grab = () => {
      if (!this.rootEl) this.rootEl = document.querySelector('.ug');
      const root = this.rootEl;
      if (!root) return;
      if (!this.heroEl) this.heroEl = root.querySelector('.hero');
      if (!this.ringEl) this.ringEl = root.querySelector('.cur');
      if (!this.barEl) this.barEl = root.querySelector('.progress');
      if (!this.headerEl) this.headerEl = root.querySelector('.hdr');
      if (!this.footEl) this.footEl = root.querySelector('.foot');
      if (!this.giantEl) this.giantEl = root.querySelector('.giant:not(.giant-echo)');
    };

    this.onScroll = () => {
      if (this.scrollRaf) return;
      this.scrollRaf = requestAnimationFrame(() => {
        this.scrollRaf = 0;
        const se = document.scrollingElement || document.documentElement;
        if (!se) return;
        const max = se.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, se.scrollTop / max) : 0;
        if (this.barEl) this.barEl.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        if (this.headerEl) {
          if (se.scrollTop > 8) this.headerEl.setAttribute('data-scrolled', '');
          else this.headerEl.removeAttribute('data-scrolled');
        }
      });
    };

    this.setupReveal = () => {
      this.grab();
      const root = this.rootEl;
      if (!root || typeof IntersectionObserver === 'undefined') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const se = document.scrollingElement || document.documentElement;
      const vh = window.innerHeight;
      if (!se || vh * 1.6 > se.scrollHeight) return;
      const els = Array.prototype.slice.call(root.querySelectorAll('[data-reveal]'));
      els.forEach((el) => { if (vh * 0.95 > el.getBoundingClientRect().top) el.setAttribute('data-in', ''); });
      this.io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.setAttribute('data-in', ''); this.io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      els.forEach((el) => { if (!el.hasAttribute('data-in')) this.io.observe(el); });
      root.setAttribute('data-anim', '');
    };
  }

  componentDidMount() {
    this.grab();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.onScroll();
    this.revealT = setTimeout(this.setupReveal, 120);
  }

  componentWillUnmount() {
    window.removeEventListener('scroll', this.onScroll);
    if (this.io) this.io.disconnect();
    if (this.raf) cancelAnimationFrame(this.raf);
    clearTimeout(this.ripT);
    clearTimeout(this.burstT);
    clearTimeout(this.sentT);
    clearTimeout(this.revealT);
  }

  renderVals() {
    const s = this.state || {};
    const svc = s.svc || 0;
    const q = s.q || 0;
    return {
      rootRef: this.rootRef,
      ringRef: this.ringRef,
      heroRef: this.heroRef,
      barRef: this.barRef,
      headerRef: this.headerRef,
      footRef: this.footRef,
      giantRef: this.giantRef,
      onMove: this.onMove,
      onLeave: this.onLeave,
      onDown: this.onDown,
      onUp: this.onUp,
      coreClick: this.coreClick,
      cursorOn: this.props.cursorEffects !== false,
      motionOn: this.props.ambientMotion !== false,
      menuOpen: !!s.menu,
      toggleMenu: this.toggleMenu,
      closeMenu: this.closeMenu,
      s0: svc === 0, s1: svc === 1, s2: svc === 2, s3: svc === 3,
      pickS0: this.pickS[0], pickS1: this.pickS[1], pickS2: this.pickS[2], pickS3: this.pickS[3],
      q0: q === 0, q1: q === 1, q2: q === 2,
      pickQ0: this.pickQ[0], pickQ1: this.pickQ[1], pickQ2: this.pickQ[2],
      prevQ: this.prevQ,
      nextQ: this.nextQ,
      qNum: '0' + (q + 1),
      ripples: s.ripples || [],
      marquee: this.marquee,
      submit: this.submit,
      idle: !s.status || s.status === 'idle',
      sending: s.status === 'sending',
      sent: s.status === 'sent',
      failed: s.status === 'failed'
    };
  }
}

document.addEventListener('DOMContentLoaded',()=>{
 if(!document.querySelector('.ug'))return;
 const c=new Component({cursorEffects:true,ambientMotion:true});
 const v=c.renderVals();
 document.querySelectorAll('*').forEach(el=>{
  for(const a of Array.from(el.attributes)){
   if(a.name.indexOf('data-on-')===0){const fn=v[a.value];if(typeof fn==='function')el.addEventListener(a.name.slice(8),fn);}
  }
 });
 c.componentDidMount();
 c.update();
});
