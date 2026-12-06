/**
 * ============================================================================
 * Defenders 4 [Space] - Unified High-Detail Top-Down Starship Sprite & FX Engine
 * 17 unique realistic top-down starships (4 Ally Ships + 8 Pirates + 5 Bosses)
 * + Live ion thruster flames, evolution auras, shield arcs, recoil & custom tint
 * + Automatic safe fallback in headless Node VM or prior to image load
 * ============================================================================
 */
(function (global) {
  'use strict';

  const ALLY_IDS = ['aegis', 'striker', 'railgun', 'repair'];
  const PIRATE_IDS = [
    'raider', 'corsair', 'sniper_drone', 'interceptor',
    'dread_hulk', 'jammer_ship', 'rammer', 'iron_frigate',
    'boss_krag', 'boss_wraith', 'boss_nova', 'boss_leviathan', 'boss_emperor'
  ];
  const ALL_IDS = ALLY_IDS.concat(PIRATE_IDS);
  const DEFAULT_PIRATE_COLORS = {
    raider: '#4ade80',
    corsair: '#fb923c',
    sniper_drone: '#cbd5e1',
    interceptor: '#38bdf8',
    dread_hulk: '#a855f7',
    jammer_ship: '#c084fc',
    rammer: '#fb7185',
    iron_frigate: '#94a3b8',
    boss_krag: '#10b981',
    boss_wraith: '#8b5cf6',
    boss_nova: '#f97316',
    boss_leviathan: '#06b6d4',
    boss_emperor: '#e11d48'
  };

  const spriteCache = {};
  const tintedCache = {};
  const loadListeners = [];

  function isHex(v) {
    return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim());
  }

  function preloadSprites() {
    if (typeof Image === 'undefined') return;
    for (let i = 0; i < ALL_IDS.length; i++) {
      const id = ALL_IDS[i];
      if (spriteCache[id]) continue;
      const img = new Image();
      img.decoding = 'async';
      img._ready = false;
      img.onload = function () {
        img._ready = true;
        for (let k = 0; k < loadListeners.length; k++) {
          try { loadListeners[k](id); } catch (_) {}
        }
      };
      img.onerror = function () {
        img._failed = true;
      };
      img.src = './sprites/' + id + '.png?v=4';
      spriteCache[id] = img;
    }
  }

  function getReadySprite(id) {
    const img = spriteCache[id];
    if (img && img._ready && img.naturalWidth > 0) return img;
    return null;
  }

  function getTintedSprite(id, img, hexColor) {
    if (!hexColor || !isHex(hexColor) || typeof document === 'undefined') return img;
    const key = id + '|' + hexColor.toLowerCase();
    if (tintedCache[key]) return tintedCache[key];
    try {
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c = cv.getContext('2d');
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = 0.36;
      c.fillStyle = hexColor;
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      tintedCache[key] = cv;
      return cv;
    } catch (_) {
      return img;
    }
  }

  function thrusterPlume(ctx, x, y, len, halfW, color, pulse) {
    const l = len * (0.8 + pulse * 0.4);
    const g = ctx.createLinearGradient(x, y, x - l, y);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - halfW);
    ctx.lineTo(x - l, y);
    ctx.lineTo(x, y + halfW);
    ctx.closePath();
    ctx.fill();
  }

  function drawAllyShip(ctx, heroType, tier, nowSec, attackAnim, shieldActive) {
    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 8.5);
    const recoil = attackAnim > 0 ? Math.sin(Math.min(1, attackAnim / 0.18) * Math.PI) : 0;
    const img = getReadySprite(heroType);

    // 1. 진화 등급 외곽 오라 (Lv.50+ / Lv.75+)
    if (tier >= 2) {
      ctx.save();
      ctx.strokeStyle = tier >= 3 ? 'rgba(250, 204, 21, 0.58)' : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = tier >= 3 ? 2.0 : 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 23 + pulse * 2.0, nowSec * 1.4, nowSec * 1.4 + Math.PI * 1.75);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 2. 실시간 맥동 추진기 불꽃 (후방 -X)
    const flameC = tier >= 3 ? '#fde047' : heroType === 'striker' ? '#f43f5e' : heroType === 'railgun' ? '#4ade80' : '#38bdf8';
    thrusterPlume(ctx, -15, -5.5, 11, 2.4, flameC, pulse);
    thrusterPlume(ctx, -15, 5.5, 11, 2.4, flameC, pulse);

    if (img) {
      const kick = heroType === 'striker' ? recoil * 3.0 : -recoil * 2.5;
      const drawSize = 46;
      ctx.save();
      ctx.translate(kick, 0);
      ctx.drawImage(img, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();

      // 이지스함 위상 보호막 활성 시 전방 에너지 아크 강화
      if (shieldActive || (heroType === 'aegis' && tier >= 2)) {
        ctx.save();
        ctx.strokeStyle = shieldActive ? '#facc15' : 'rgba(125, 211, 252, 0.72)';
        ctx.lineWidth = shieldActive ? 2.8 : 1.6;
        ctx.beginPath();
        ctx.arc(3, 0, 22, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // 폴백 (로드 전 / 헤드리스 VM)
    ctx.save();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(16, 0); ctx.lineTo(-14, -12); ctx.lineTo(-14, 12); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPirateShip(ctx, enemyId, color, radius, nowSec, isBoss) {
    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 9.0);
    const r = radius || 18;
    const img = getReadySprite(enemyId);

    // 보스 외곽 경고 펄스 링
    if (isBoss) {
      ctx.save();
      ctx.strokeStyle = color || '#f43f5e';
      ctx.globalAlpha = 0.34 + pulse * 0.24;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 실시간 맥동 엔진 추진 화염 (후방 -X)
    thrusterPlume(ctx, -r * 0.72, 0, r * 0.62, r * 0.22, isBoss ? '#fb7185' : '#f97316', pulse);

    if (img) {
      const defC = DEFAULT_PIRATE_COLORS[enemyId] || '';
      const isCustom = Boolean(color && isHex(color) && defC && color.toLowerCase() !== defC);
      const renderSrc = isCustom ? getTintedSprite(enemyId, img, color) : img;
      const drawSize = r * (isBoss ? 2.55 : 2.5);
      ctx.drawImage(renderSrc, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      return;
    }

    // 폴백 (로드 전 / 헤드리스 VM)
    ctx.save();
    ctx.fillStyle = color || '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function onSpriteLoaded(cb) {
    if (typeof cb === 'function') loadListeners.push(cb);
  }

  preloadSprites();

  global.SpaceArt = {
    drawAllyShip,
    drawPirateShip,
    onSpriteLoaded,
    isSpriteReady: function (id) { return Boolean(getReadySprite(id)); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
