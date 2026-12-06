/**
 * ============================================================================
 * Defenders 4 [Modern] - Unified High-Detail Military Sprite & Dynamic FX Engine
 * 17 unique realistic tactical units (4 Squads + 8 Enemies + 5 Boss Weapons)
 * + Live recoil, muzzle flash, backblast, drone hover, tier glow & custom tinting
 * + Automatic safe fallback in headless Node VM or prior to image load
 * ============================================================================
 */
(function (global) {
  'use strict';

  const HERO_IDS = ['vanguard', 'antitank', 'sniper', 'medic'];
  const ENEMY_IDS = [
    'militia', 'humvee', 'rpg_trooper', 'drone', 'apc', 'artillery', 'specops', 'mbt',
    'boss_juggernaut', 'boss_carrier', 'boss_thermobaric', 'boss_gunship', 'boss_railmech'
  ];
  const ALL_IDS = HERO_IDS.concat(ENEMY_IDS);
  const DEFAULT_HERO_COLORS = {
    vanguard: '#38bdf8',
    antitank: '#f97316',
    sniper: '#22c55e',
    medic: '#facc15'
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
      c.globalAlpha = 0.34;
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

  function glow(ctx, x, y, r, inner, mid) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHero(ctx, type, tier, nowSec, swing, accentColor) {
    const img = getReadySprite(type);
    const bob = Math.sin(nowSec * 4.4) * 1.0;

    // 진화 티어 배후 전술 오라 (Lv.50+ / Lv.75+)
    if (tier >= 2) {
      const pulse = 1 + Math.sin(nowSec * 5.0) * 0.07;
      glow(
        ctx,
        0,
        -2,
        (tier >= 3 ? 28 : 22) * pulse,
        tier >= 3 ? 'rgba(253, 224, 71, 0.32)' : 'rgba(56, 189, 248, 0.25)',
        tier >= 3 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(14, 165, 233, 0.08)'
      );
    }

    if (img) {
      const defColor = DEFAULT_HERO_COLORS[type] || '';
      const isCustomTint = Boolean(accentColor && isHex(accentColor) && accentColor.toLowerCase() !== defColor);
      const renderSrc = isCustomTint ? getTintedSprite(type, img, accentColor) : img;
      const recoilX = -swing * (type === 'sniper' || type === 'antitank' ? 3.5 : 2.0);
      const drawSize = 54;

      ctx.save();
      ctx.translate(recoilX, 19 + bob);
      ctx.drawImage(renderSrc, -drawSize * 0.5, -drawSize + 2, drawSize, drawSize);
      ctx.restore();

      // 실전 사격 화염 / 백블라스트 / 레이저 조준선 오버레이
      if (swing > 0.22) {
        if (type === 'antitank') {
          glow(ctx, 22, -13, 9.5 * swing, '#ffffff', 'rgba(251, 146, 60, 0.85)');
          glow(ctx, -20, -13, 8.5 * swing, '#fde047', 'rgba(239, 68, 68, 0.65)');
        } else if (type === 'sniper') {
          glow(ctx, 26, -8, 8.5 * swing, '#ffffff', tier >= 2 ? 'rgba(56, 189, 248, 0.88)' : 'rgba(253, 224, 71, 0.88)');
        } else if (type === 'vanguard') {
          glow(ctx, 22, -7, 7.5 * swing, '#ffffff', 'rgba(251, 146, 60, 0.85)');
        } else {
          glow(ctx, 18, -8, 6.5 * swing, '#ffffff', 'rgba(250, 204, 21, 0.8)');
        }
      } else if (type === 'sniper') {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.34)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(22, -16);
        ctx.lineTo(38, -16);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // 폴백 (로드 전 / 헤드리스 VM)
    ctx.save();
    ctx.fillStyle = accentColor || DEFAULT_HERO_COLORS[type] || '#38bdf8';
    ctx.fillRect(-10, -14, 20, 30);
    ctx.restore();
  }

  function drawEnemy(ctx, enemy, nowSec, swing) {
    const id = enemy.type;
    const img = getReadySprite(id);
    const uid = enemy.uid || 0;
    const isBoss = Boolean(enemy.isBoss) || String(id).indexOf('boss_') === 0;
    const isInfantry = id === 'militia' || id === 'rpg_trooper' || id === 'specops';
    const isAir = id === 'drone' || id === 'boss_gunship';

    if (img) {
      const useCustom = Boolean(enemy.customColor && isHex(enemy.color));
      const renderSrc = useCustom ? getTintedSprite(id, img, enemy.color) : img;

      let drawSize = 56;
      let baseY = 17;
      if (isInfantry) {
        drawSize = 50;
        baseY = 17 + Math.sin(nowSec * 9 + uid) * 1.4;
      } else if (id === 'drone') {
        drawSize = 44;
        baseY = 10 + Math.sin(nowSec * 12 + uid) * 3.8;
      } else if (id === 'humvee') {
        drawSize = 62;
        baseY = 17 + Math.sin(nowSec * 16 + uid) * 0.5;
      } else if (id === 'apc' || id === 'artillery') {
        drawSize = 68;
        baseY = 18 + Math.sin(nowSec * 14 + uid) * 0.5;
      } else if (id === 'mbt') {
        drawSize = 74;
        baseY = 18 + Math.sin(nowSec * 12 + uid) * 0.4;
      } else if (id === 'boss_gunship') {
        drawSize = 98;
        baseY = 20 + Math.sin(nowSec * 5 + uid) * 4.2;
      } else if (isBoss) {
        drawSize = 98;
        baseY = 25 + Math.sin(nowSec * 10 + uid) * 0.5;
      }

      const recoilX = -swing * (isBoss ? 4.2 : 2.2);
      const tilt = isAir ? 0.06 : isInfantry ? Math.sin(nowSec * 9 + uid) * 0.04 : 0;

      ctx.save();
      ctx.translate(recoilX, baseY);
      if (tilt !== 0) ctx.rotate(tilt);
      ctx.drawImage(renderSrc, -drawSize * 0.5, -drawSize + 4, drawSize, drawSize);
      ctx.restore();

      // 사격 화염 / 레일건 방전 이펙트
      if (swing > 0.25) {
        const fxX = isBoss ? 36 : isInfantry ? 20 : 28;
        const fxY = isBoss ? -18 : -8;
        glow(ctx, fxX, fxY, (isBoss ? 12 : 7) * swing, '#ffffff', id === 'boss_gunship' ? 'rgba(34,211,238,0.88)' : 'rgba(251,146,60,0.88)');
      }
      return;
    }

    // 폴백 (로드 전 / 헤드리스 VM)
    ctx.save();
    ctx.fillStyle = enemy.color || '#ef4444';
    ctx.fillRect(-14, -12, 28, 24);
    ctx.restore();
  }

  function onSpriteLoaded(cb) {
    if (typeof cb === 'function') loadListeners.push(cb);
  }

  preloadSprites();

  global.ModernArt = {
    drawHero,
    drawEnemy,
    onSpriteLoaded,
    isSpriteReady: function (id) { return Boolean(getReadySprite(id)); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
