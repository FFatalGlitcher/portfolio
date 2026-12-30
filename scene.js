/*
  Сцены из частиц (Canvas 2D, без внешних библиотек).
  Hero: облако-«стопка» из точек + зелёные орбиты-осколки.
  Story: частицы перетекают из формы в форму по мере прокрутки.
  Если canvas недоступен или включён режим «меньше движения»,
  сайт остаётся рабочим: hero показывает фон, story — обычный список фраз.
*/
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var docEl = document.documentElement;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { return (r() + r() + r() + r() - 2) / 1.1547; }

  /* ---------- Формы облака точек ---------- */

  function inRS(x, z, half, rad) {
    var ax = Math.abs(x), az = Math.abs(z);
    if (ax > half || az > half) return false;
    var cx = Math.max(ax - (half - rad), 0), cz = Math.max(az - (half - rad), 0);
    return cx * cx + cz * cz <= rad * rad;
  }
  function sampleRS(r, half, rad, shell) {
    for (var k = 0; k < 400; k++) {
      var x = (r() * 2 - 1) * half, z = (r() * 2 - 1) * half;
      if (!inRS(x, z, half, rad)) continue;
      if (shell > 0 && inRS(x, z, half - shell, Math.max(rad - shell, 0.02))) continue;
      return [x, z];
    }
    return [half, 0];
  }

  // Три светящихся скруглённых слоя друг над другом — «full stack».
  function makeStack(N, seed) {
    var r = rng(seed), a = new Float32Array(N * 3);
    var layers = [-0.5, 0, 0.5], half = 0.56, thick = 0.1, rad = 0.17, shell = 0.06;
    for (var i = 0; i < N; i++) {
      var L = layers[Math.floor(r() * 3) % 3], p, y;
      if (r() < 0.5) {
        p = sampleRS(r, half, rad, 0);
        y = L + (r() < 0.55 ? 1 : -1) * thick * 0.55;
      } else {
        p = sampleRS(r, half, rad, shell);
        y = L + (r() - 0.5) * thick * 0.95;
      }
      a[i * 3] = p[0];
      a[i * 3 + 1] = y;
      a[i * 3 + 2] = p[1];
    }
    return a;
  }

  function makeSphere(N, seed) {
    var r = rng(seed), a = new Float32Array(N * 3);
    var inc = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var k = i + 0.5;
      var phi = Math.acos(1 - 2 * k / N);
      var theta = inc * k;
      var rr = 1.02 + (r() - 0.5) * 0.07;
      if (r() < 0.08) rr = 0.35 + r() * 0.55;
      a[i * 3] = rr * Math.sin(phi) * Math.cos(theta);
      a[i * 3 + 1] = rr * Math.cos(phi);
      a[i * 3 + 2] = rr * Math.sin(phi) * Math.sin(theta);
    }
    return a;
  }

  function makeTorus(N, seed) {
    var r = rng(seed), a = new Float32Array(N * 3);
    var R = 0.82, rr = 0.3;
    for (var i = 0; i < N; i++) {
      var u = r() * TAU, v = r() * TAU;
      var rad = R + rr * Math.cos(v) + (r() - 0.5) * 0.05;
      a[i * 3] = rad * Math.cos(u);
      a[i * 3 + 1] = rr * Math.sin(v) + (r() - 0.5) * 0.05;
      a[i * 3 + 2] = rad * Math.sin(u);
    }
    return a;
  }

  // Воронка, раскрытая вверх (как воронка из зелёных частиц).
  function makeCone(N, seed) {
    var r = rng(seed), a = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var t = r();
      var y = -0.85 + 1.7 * t;
      var rad = 0.08 + 1.4 * Math.pow(t, 1.45) + (r() - 0.5) * 0.09;
      var ang = r() * TAU;
      a[i * 3] = Math.cos(ang) * rad;
      a[i * 3 + 1] = y;
      a[i * 3 + 2] = Math.sin(ang) * rad;
    }
    return a;
  }

  // Спиральная галактика.
  function makeGalaxy(N, seed) {
    var r = rng(seed), a = new Float32Array(N * 3);
    var arms = 3;
    for (var i = 0; i < N; i++) {
      if (r() < 0.16) {
        a[i * 3] = gauss(r) * 0.2;
        a[i * 3 + 1] = gauss(r) * 0.16;
        a[i * 3 + 2] = gauss(r) * 0.2;
        continue;
      }
      var t = Math.pow(r(), 0.72);
      var rad = 0.14 + t * 1.4;
      var arm = Math.floor(r() * arms);
      var ang = arm * TAU / arms + t * 3.6 + gauss(r) * 0.26 * (0.4 + 0.6 * t);
      a[i * 3] = Math.cos(ang) * rad;
      a[i * 3 + 1] = gauss(r) * 0.07 * (1 - 0.4 * t);
      a[i * 3 + 2] = Math.sin(ang) * rad;
    }
    return a;
  }

  /* ---------- Цвета и спрайты ---------- */

  function parseColor(str) {
    str = (str || '').trim();
    var m = /^#([0-9a-f]{6})$/i.exec(str);
    if (!m) return { r: 246, g: 240, b: 228 };
    var n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgba(c, a) { return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')'; }

  var spriteCache = {};
  function makeSprite(colorStr) {
    if (spriteCache[colorStr]) return spriteCache[colorStr];
    var c = parseColor(colorStr);
    var cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    var g = cv.getContext('2d');
    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, rgba(c, 1));
    grd.addColorStop(0.14, rgba(c, 0.95));
    grd.addColorStop(0.34, rgba(c, 0.32));
    grd.addColorStop(0.7, rgba(c, 0.07));
    grd.addColorStop(1, rgba(c, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    spriteCache[colorStr] = cv;
    return cv;
  }

  function readPalette() {
    var cs = getComputedStyle(docEl);
    return {
      coreStr: cs.getPropertyValue('--scene-core').trim() || '#f6f0e4',
      accentStr: cs.getPropertyValue('--scene-accent').trim() || '#c2f76a',
      warmStr: cs.getPropertyValue('--scene-warm').trim() || '#f2a35c'
    };
  }

  /* ---------- Сцена ---------- */

  function Scene(canvas, kind) {
    this.canvas = canvas;
    this.kind = kind;
    this.ctx = null;
    try { this.ctx = canvas.getContext('2d'); } catch (e) { this.ctx = null; }
    if (!this.ctx) return;
    this.w = 0; this.h = 0; this.dpr = 1;
    this.visible = false;
    this.running = false;
    this.time = 0; this.last = 0; this.raf = 0;
    this.px = 0; this.py = 0; this.tx = 0; this.ty = 0;
    this.refreshPalette();
    this.setup();
    var self = this;
    window.addEventListener('resize', function () { self.onResize(); });
    document.addEventListener('themechange', function () {
      self.refreshPalette();
      if (reduced && self.visible) self.draw();
    });
  }

  Scene.prototype.refreshPalette = function () {
    this.pal = readPalette();
    this.spr = {
      core: makeSprite(this.pal.coreStr),
      accent: makeSprite(this.pal.accentStr),
      warm: makeSprite(this.pal.warmStr)
    };
    this.col = {
      accent: parseColor(this.pal.accentStr),
      warm: parseColor(this.pal.warmStr)
    };
  };

  Scene.prototype.onResize = function () {
    if (!this.visible && !this.measure()) return;
    this.resize();
    if (reduced) this.draw();
  };

  Scene.prototype.measure = function () {
    var host = this.canvas.parentElement || this.canvas;
    var rect = host.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    this.w = rect.width;
    this.h = rect.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.w * this.h * dpr * dpr > 3800000) dpr = Math.max(1, Math.sqrt(3800000 / (this.w * this.h)));
    this.dpr = dpr;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  };

  Scene.prototype.resize = function () {
    if (!this.measure()) return;
    if (!this.running && this.visible) this.draw();
  };

  Scene.prototype.setVisible = function (v) {
    if (!this.ctx) return;
    if (v === this.visible) return;
    this.visible = v;
    if (v) {
      this.resize();
      if (reduced) { this.draw(); return; }
      this.start();
    } else {
      this.stop();
    }
  };

  Scene.prototype.start = function () {
    if (this.running || reduced) return;
    this.running = true;
    this.last = 0;
    var self = this;
    var tick = function (now) {
      if (!self.running) return;
      if (!self.last) self.last = now;
      var dt = Math.min(0.05, (now - self.last) / 1000);
      self.last = now;
      self.time += dt;
      var k = 1 - Math.pow(0.001, dt);
      self.px += (self.tx - self.px) * k;
      self.py += (self.ty - self.py) * k;
      self.draw();
      self.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  };

  Scene.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  };

  /* ---------- Hero ---------- */

  Scene.prototype.setup = function () {
    if (this.kind === 'hero') {
      var small = window.innerWidth < 720;
      this.N = small ? 1200 : 3000;
      this.stack = makeStack(this.N, 7);
      this.pRnd = new Float32Array(this.N);
      var r = rng(99);
      for (var i = 0; i < this.N; i++) this.pRnd[i] = r();
      this.flecks = [];
      var rings = [
        { rad: 1.34, n: 78, speed: 0.16, tilt: 0.34, yc: 0.02, size: 7.5 },
        { rad: 1.74, n: 112, speed: -0.11, tilt: -0.24, yc: -0.06, size: 8.5 },
        { rad: 2.16, n: 142, speed: 0.075, tilt: 0.2, yc: 0.05, size: 10 }
      ];
      var rf = rng(1234);
      for (var q = 0; q < rings.length; q++) {
        var ring = rings[q];
        for (var j = 0; j < ring.n; j++) {
          this.flecks.push({
            ring: q,
            a: (j / ring.n) * TAU + rf() * 0.12,
            rad: ring.rad + (rf() - 0.5) * 0.14,
            size: ring.size * (0.5 + rf() * 0.9),
            rot: rf() * TAU,
            spin: (rf() - 0.5) * 0.7,
            warm: rf() < 0.11,
            alpha: 0.45 + rf() * 0.5
          });
        }
      }
      // Россыпь осколков за орбитами
      for (var s = 0; s < 46; s++) {
        var ang = rf() * TAU, rad2 = 2.3 + rf() * 1.1;
        this.flecks.push({
          ring: -1, fx: Math.cos(ang) * rad2, fy: (rf() - 0.5) * 2.6, fz: Math.sin(ang) * rad2,
          size: 6 + rf() * 8, rot: rf() * TAU, spin: (rf() - 0.5) * 0.5,
          warm: rf() < 0.2, alpha: 0.25 + rf() * 0.35
        });
      }
      this.rings = rings;
      this.heroObserver();
    }

    if (this.kind === 'story') {
      var smallS = window.innerWidth < 720;
      this.N = smallS ? 1500 : 3600;
      // 4 этапа — 4 формы: сфера, тор, воронка, галактика.
      this.shapes = [
        makeSphere(this.N, 22),
        makeTorus(this.N, 23),
        makeCone(this.N, 24),
        makeGalaxy(this.N, 25)
      ];
      this.pRnd = new Float32Array(this.N);
      var rs = rng(33);
      for (var k = 0; k < this.N; k++) this.pRnd[k] = rs();
      this.cur = { a: this.shapes[0], b: this.shapes[0], f: 0 };
      this.snap = new Float32Array(this.N * 3);
      this.visFrom = 0; this.visTo = 0;
      this.morph = null;
      this.index = 0;
    }
  };

  Scene.prototype.heroObserver = function () {
    var self = this;
    var host = this.canvas.closest('.hero') || this.canvas;
    if (!('IntersectionObserver' in window)) {
      this.visible = true; this.resize(); if (reduced) this.draw(); else this.start();
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      self.setVisible(entries[0].isIntersecting);
    }, { rootMargin: '40px' });
    io.observe(host);
  };

  Scene.prototype.draw = function () {
    if (!this.ctx || !this.w) return;
    if (this.kind === 'hero') this.drawHero();
    else this.drawStory();
  };

  Scene.prototype.drawHero = function () {
    var ctx = this.ctx, w = this.w, h = this.h, t = this.time;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    var unit = Math.min(w * 1.6, h * 1.35);
    var base = unit * (w < 720 ? 0.295 : 0.315);
    var cx = w * 0.5, cy = h * (w < 720 ? 0.45 : 0.455);
    var focal = 4.0;
    var yaw = Math.sin(t * 0.11) * 0.17 + this.px * 0.34 + 0.25;
    var pitch = 0.56 + Math.sin(t * 0.17) * 0.03 - this.py * 0.15;
    var cyw = Math.cos(yaw), syw = Math.sin(yaw);
    var cpp = Math.cos(pitch), spp = Math.sin(pitch);
    var bob = Math.sin(t * 0.6) * 0.035;

    var i, X, Y, Z, s, sx, sy, depth;

    // Осколки на орбитах
    var rings = this.rings;
    for (i = 0; i < this.flecks.length; i++) {
      var f = this.flecks[i];
      var x, y, z;
      if (f.ring >= 0) {
        var rg = rings[f.ring];
        var an = f.a + t * rg.speed;
        var rx = Math.cos(an) * f.rad * 1.0;
        var rz = Math.sin(an) * f.rad * 1.0;
        x = rx * cyw + rz * syw;
        var z1 = -rx * syw + rz * cyw;
        var ry0 = rz * Math.sin(rg.tilt) * 0.8;
        var z2a = rz * Math.cos(rg.tilt) * 0.75;
        y = ry0 + rg.yc;
        var tmpZ = z1 * 0.75 + z2a;
        var Y1 = (y) * cpp - tmpZ * spp;
        Z = (y) * spp + tmpZ * cpp;
        X = x;
        Y = Y1;
      } else {
        x = f.fx * cyw + f.fz * syw;
        var zz1 = -f.fx * syw + f.fz * cyw;
        X = x;
        Y = f.fy * cpp - zz1 * spp + Math.sin(t * 0.3 + f.rot) * 0.05;
        Z = f.fy * spp + zz1 * cpp;
      }
      s = focal / (focal + Z);
      sx = cx + X * base * s * 1.0;
      sy = cy + Y * base * s * 1.0;
      var size = f.size * (unit / 1100) * s;
      if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;
      depth = clamp(0.35 + (1 - (Z + 2.4) / 4.8) * 0.65, 0.28, 1);
      var col = f.warm ? this.col.warm : this.col.accent;
      ctx.fillStyle = rgba(col, f.alpha * depth);
      var r0 = f.rot + t * f.spin;
      var a1 = r0, a2 = r0 + 2.25, a3 = r0 + 4.15;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a1) * size, sy + Math.sin(a1) * size);
      ctx.lineTo(sx + Math.cos(a2) * size * 0.86, sy + Math.sin(a2) * size * 0.86);
      ctx.lineTo(sx + Math.cos(a3) * size * 0.9, sy + Math.sin(a3) * size * 0.9);
      ctx.closePath();
      ctx.fill();
    }

    // Светящееся облако-стопка
    var arr = this.stack, N = this.N, rnd = this.pRnd, spr = this.spr.core;
    var dot = (unit / 1100) * (w < 720 ? 12 : 13.5);
    for (i = 0; i < N; i++) {
      var ox = arr[i * 3], oy = arr[i * 3 + 1] + bob, oz = arr[i * 3 + 2];
      var x1 = ox * cyw + oz * syw;
      var z1b = -ox * syw + oz * cyw;
      var y1 = oy * cpp - z1b * spp;
      var z2 = oy * spp + z1b * cpp;
      s = focal / (focal + z2);
      sx = cx + x1 * base * s;
      sy = cy - y1 * base * s;
      var sz = dot * s * (0.72 + rnd[i] * 0.72);
      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;
      ctx.globalAlpha = 0.42 + 0.34 * clamp((z2 + 1.2) / 2.0, 0, 1);
      ctx.drawImage(spr, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  /* ---------- Story ---------- */

  // Текущий визуальный номер формы (0..1): нужен для наклона и поворота.
  Scene.prototype.visP = function () {
    return this.visFrom + (this.visTo - this.visFrom) * smooth(this.cur.f);
  };

  // Снимок текущего положения всех частиц — чтобы плавно уйти в новую форму
  // из любого промежуточного состояния.
  Scene.prototype.snapshotCurrent = function () {
    var cur = this.cur, a = cur.a, b = cur.b, f = smooth(cur.f), out = this.snap, n = this.N * 3, i;
    if (a === b || f <= 0) {
      for (i = 0; i < n; i++) out[i] = a[i];
    } else {
      for (i = 0; i < n; i++) out[i] = a[i] + (b[i] - a[i]) * f;
    }
    return out;
  };

  // Принудительный проход по прокрутке: p от 0 до 1 ведёт от формы 1 к форме 4.
  Scene.prototype.setScrollBlend = function (p) {
    var shapes = this.shapes, last = shapes.length - 1;
    p = clamp(p, 0, 1);
    this.morph = null;
    if (p >= 0.999) {
      this.cur.a = shapes[last]; this.cur.b = shapes[last]; this.cur.f = 0;
      this.index = last;
    } else {
      var pos = p * last;
      var i0 = Math.min(last - 1, Math.floor(pos));
      this.cur.a = shapes[i0]; this.cur.b = shapes[i0 + 1]; this.cur.f = pos - i0;
    }
    this.visFrom = p; this.visTo = p;
  };

  // Плавное перетекание из текущей картинки в форму idx (из любой формы в любую).
  Scene.prototype.morphTo = function (idx, durMs) {
    var last = this.shapes.length - 1;
    idx = clamp(idx | 0, 0, last);
    if (this.morph) { if (this.morph.to === idx) return; }
    else if (idx === this.index) return;
    var fromP = this.visP();
    var snap = this.snapshotCurrent();
    this.cur.a = snap; this.cur.b = this.shapes[idx]; this.cur.f = 0;
    this.visFrom = fromP; this.visTo = idx / last;
    this.index = idx;
    this.morph = { start: this.time, dur: Math.max(0.2, (durMs || 1500) / 1000), to: idx };
  };

  Scene.prototype.drawStory = function () {
    var ctx = this.ctx, w = this.w, h = this.h, t = this.time;
    var cur = this.cur, shapes = this.shapes, last = shapes.length - 1;

    // Продвижение ручного перехода между формами.
    if (this.morph) {
      var m = this.morph;
      var mt = clamp((t - m.start) / m.dur, 0, 1);
      cur.f = mt;
      if (mt >= 1) {
        cur.a = cur.b; cur.f = 0;
        this.visFrom = this.visTo = m.to / last;
        this.morph = null;
      }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    var f = smooth(cur.f);
    var A = cur.a, B = cur.b;
    var p = this.visFrom + (this.visTo - this.visFrom) * f;

    var unit = Math.min(w * 1.6, h * 1.35);
    var grow = 1 + 0.08 * p;
    var base = unit * (w < 720 ? 0.3 : 0.35) * grow;
    var cx = w * 0.5, cy = h * 0.5;
    var focal = 4.0;
    var yaw = t * 0.13 + p * 3.1 + this.px * 0.3;
    var pitch = 0.46 - 0.18 * Math.sin(p * Math.PI) - this.py * 0.12;
    var cyw = Math.cos(yaw), syw = Math.sin(yaw);
    var cpp = Math.cos(pitch), spp = Math.sin(pitch);
    var bob = Math.sin(t * 0.5) * 0.03;

    var N = this.N, rnd = this.pRnd;
    var sprA = this.spr.accent, sprC = this.spr.core, sprW = this.spr.warm;
    var dot = (unit / 1100) * (w < 720 ? 12 : 13.5);

    for (var i = 0; i < N; i++) {
      var o = i * 3;
      var ox = A[o] + (B[o] - A[o]) * f;
      var oy = A[o + 1] + (B[o + 1] - A[o + 1]) * f + bob;
      var oz = A[o + 2] + (B[o + 2] - A[o + 2]) * f;
      var x1 = ox * cyw + oz * syw;
      var z1 = -ox * syw + oz * cyw;
      var y1 = oy * cpp - z1 * spp;
      var z2 = oy * spp + z1 * cpp;
      var s = focal / (focal + z2);
      var sx = cx + x1 * base * s;
      var sy = cy - y1 * base * s;
      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;
      var sz = dot * s * (0.72 + rnd[i] * 0.72);
      var rv = rnd[(i * 7 + 13) % N];
      var spr = rv < 0.82 ? sprA : (rv < 0.93 ? sprC : sprW);
      ctx.globalAlpha = 0.32 + 0.36 * clamp((z2 + 1.2) / 2.0, 0, 1);
      ctx.drawImage(spr, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  /* ---------- Запуск ---------- */

  function initHero() {
    var canvas = document.querySelector('[data-scene="hero"]');
    if (!canvas) return;
    var scene = new Scene(canvas, 'hero');
    if (!scene.ctx) return;
    docEl.classList.add('hero-ready');
    window.__heroScene = scene;
  }

  function initStory() {
    var section = document.querySelector('[data-story]');
    if (!section) return;
    var canvas = section.querySelector('[data-scene="story"]');
    if (!canvas) return;
    var scene = new Scene(canvas, 'story');
    if (!scene.ctx) return;

    var phrases = Array.prototype.slice.call(section.querySelectorAll('.story__phrase'));
    var steps = Array.prototype.slice.call(section.querySelectorAll('[data-story-step]'));
    var K = phrases.length;
    var STAGES = Math.min(K, scene.shapes.length);
    if (!K) return;

    if (reduced) {
      // Без движения: обычный список фраз, без прилипания и анимации.
      return;
    }

    section.classList.add('is-live');

    // idle → run (один принудительный проход по прокрутке) → free (свободный слайд,
    // формы переключаются кнопками 01–04, частицы плавно перетекают).
    var mode = 'idle';
    var extra = 0;
    var active = -1;

    function setActive(idx) {
      idx = clamp(idx, 0, STAGES - 1);
      if (idx === active) return;
      active = idx;
      for (var i = 0; i < K; i++) phrases[i].classList.toggle('is-active', i === idx);
      for (var j = 0; j < steps.length; j++) {
        var on = j === idx;
        steps[j].classList.toggle('is-active', on);
        steps[j].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    setActive(0);

    function startRun() {
      if (mode !== 'idle') return;
      mode = 'run';
      section.classList.add('is-run');
      extra = Math.max(0, section.offsetHeight - window.innerHeight);
    }

    // Завершение принудительного прохода: слайд становится обычным экраном
    // и прокрутка идёт дальше свободно. Позицию страницы сохраняем.
    function finishRun() {
      if (mode !== 'run') return;
      mode = 'free';
      var extraH = extra;
      var top = section.getBoundingClientRect().top + (window.pageYOffset || 0);
      section.classList.remove('is-run');
      section.classList.add('is-free');
      extra = 0;
      if (extraH > 0) {
        var root = document.documentElement;
        var old = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, Math.max(top, (window.pageYOffset || 0) - extraH));
        root.style.scrollBehavior = old;
      }
    }

    function update() {
      if (mode === 'free') return;
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      if (mode === 'idle') {
        if (rect.top <= 96 && rect.bottom > vh * 0.5) startRun();
        else return;
      }
      extra = Math.max(0, section.offsetHeight - vh);
      var p = extra > 0 ? clamp(-rect.top / extra, 0, 1) : 1;
      scene.setScrollBlend(p);
      setActive(Math.round(p * (STAGES - 1)));
      if (p >= 0.995 || rect.bottom <= vh * 0.4) finishRun();
    }

    steps.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        if (i >= STAGES) return;
        if (mode === 'idle') { mode = 'free'; section.classList.add('is-free'); }
        else if (mode === 'run') finishRun();
        setActive(i);
        scene.morphTo(i, 1500);
      });
    });

    scene.update = update;
    var origDraw = scene.draw.bind(scene);
    scene.draw = function () { if (scene.visible) update(); origDraw(); };

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        scene.setVisible(entries[0].isIntersecting);
        if (entries[0].isIntersecting) update();
      }, { rootMargin: '60px' });
      io.observe(section);
    } else {
      scene.visible = true; scene.resize(); scene.start();
    }
    update();
    window.addEventListener('resize', function () { if (scene.visible) update(); });
    window.addEventListener('scroll', function () { if (scene.visible && mode !== 'free') update(); }, { passive: true });
    window.__storyScene = scene;
    window.__storyMode = function () { return mode; };
  }

  // Параллакс от указателя — общий для обеих сцен.
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var nx = (e.clientX / window.innerWidth) * 2 - 1;
    var ny = (e.clientY / window.innerHeight) * 2 - 1;
    [window.__heroScene, window.__storyScene].forEach(function (sc) {
      if (sc && sc.ctx) { sc.tx = nx; sc.ty = ny; }
    });
  }, { passive: true });

  function init() { initHero(); initStory(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
