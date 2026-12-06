/**
 * ============================================================================
 * Defenders 4 [Medieval] - Unified High-Detail Sprite & Dynamic FX Art Engine
 * 17 unique realistic dark-fantasy sprites (4 Heroes + 8 Enemies + 5 Bosses)
 * + Real-time combat animation, tier evolution auras, muzzle/slash FX & tinting
 * + Automatic vector fallback if sprites are loading or in headless Node VM
 * ============================================================================
 */
(function (global) {
  'use strict';

  const HERO_IDS = ['knight', 'warrior', 'archer', 'cleric'];
  const ENEMY_IDS = [
    'goblin', 'orc', 'skeleton', 'bat', 'golem', 'darkmage', 'berserker', 'ironknight',
    'boss_troll', 'boss_lich', 'boss_ifrit', 'boss_dragon', 'boss_balrog'
  ];
  const ALL_IDS = HERO_IDS.concat(ENEMY_IDS);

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

  function glowOrb(ctx, x, y, r, inner, mid) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(0.5, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHero(ctx, hero, tier, nowSec, swing, blinking) {
    const uid = hero.uid || 1;
    const img = getReadySprite(hero.type);

    // 1. 진화 티어 배후 오라 (Lv.50+ / Lv.75+)
    if (tier >= 2) {
      const pulse = 1 + Math.sin(nowSec * 4.8 + uid) * 0.08;
      glowOrb(
        ctx,
        0,
        -4,
        (tier >= 3 ? 27 : 22) * pulse,
        tier >= 3 ? 'rgba(254, 240, 138, 0.36)' : 'rgba(96, 165, 250, 0.28)',
        tier >= 3 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(56, 189, 248, 0.10)'
      );
      if (tier >= 3) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(0, 16, 17 * pulse, 5.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    if (img) {
      const breath = 1 + Math.sin(nowSec * 3.8 + uid) * 0.022;
      const lungeX = swing * 4.2;
      const tilt = swing * 0.14;
      const drawW = 54;
      const drawH = 54;

      ctx.save();
      ctx.translate(lungeX, 18);
      if (tilt !== 0) ctx.rotate(tilt);
      ctx.scale(1 / Math.sqrt(breath), breath);
      ctx.drawImage(img, -drawW * 0.5, -drawH + 2, drawW, drawH);
      ctx.restore();

      // 방패 버프 시 전방 신성 에너지 방벽 오버레이
      if (hero.shieldBuffTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(4, -4, 22, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.restore();
      }

      // 공격 시 참격 / 시전 빛 이펙트
      if (swing > 0.28) {
        if (hero.type === 'knight' || hero.type === 'warrior') {
          ctx.save();
          ctx.strokeStyle = hero.type === 'warrior' ? 'rgba(251, 146, 60, 0.85)' : 'rgba(186, 230, 253, 0.85)';
          ctx.lineWidth = 2.6 * swing;
          ctx.beginPath();
          ctx.arc(8, -4, 18, -0.95, 0.75);
          ctx.stroke();
          ctx.restore();
        } else if (hero.type === 'cleric') {
          glowOrb(ctx, 14, -18, 9 * swing, '#ffffff', 'rgba(253, 224, 71, 0.75)');
        } else if (hero.type === 'archer') {
          glowOrb(ctx, 17, -6, 6.5 * swing, '#ffffff', 'rgba(74, 222, 128, 0.75)');
        }
      }
      return;
    }

    // 스프라이트 로드 전 또는 헤드리스 VM 폴백
    ctx.save();
    ctx.fillStyle = hero.type === 'knight' ? '#3b82f6' : hero.type === 'warrior' ? '#ef4444' : hero.type === 'archer' ? '#22c55e' : '#eab308';
    ctx.beginPath();
    ctx.arc(0, -4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEnemy(ctx, enemy, nowSec, stride, swing) {
    const model = enemy.visualType || enemy.type;
    const img = getReadySprite(model);
    const useCustom = Boolean(enemy.customColor && isHex(enemy.color));
    const isBoss = Boolean(enemy.isBoss) || String(model).indexOf('boss_') === 0;

    if (img) {
      const renderSrc = useCustom ? getTintedSprite(model, img, enemy.color) : img;
      const uid = enemy.uid || 1;
      const isFlyer = model === 'bat' || model === 'boss_lich';
      const hoverY = isFlyer ? Math.sin(nowSec * (model === 'bat' ? 14 : 4.2) + uid) * (model === 'bat' ? 3.5 : 2.2) : 0;
      const walkTilt = isFlyer ? 0 : Math.sin(stride) * 0.045;
      const attackTilt = -swing * 0.16;
      const breath = 1 + Math.sin(nowSec * 4.2 + uid) * 0.02;
      const drawSize = isBoss ? 56 : model === 'bat' ? 50 : 52;

      ctx.save();
      ctx.translate(-swing * 3.8, 17 + hoverY);
      if (walkTilt + attackTilt !== 0) ctx.rotate(walkTilt + attackTilt);
      ctx.scale(1 / Math.sqrt(breath), breath);
      ctx.drawImage(renderSrc, -drawSize * 0.5, -drawSize + 2, drawSize, drawSize);
      ctx.restore();

      // 공격 시 보스/마법사 에너지 발광 오버레이
      if (swing > 0.3 && (isBoss || model === 'darkmage' || model === 'skeleton')) {
        glowOrb(ctx, -16, -6, (isBoss ? 11 : 7) * swing, '#ffffff', enemy.color || '#f43f5e');
      }
      return;
    }

    // 폴백 (로드 전 / 헤드리스 Node VM)
    ctx.save();
    ctx.fillStyle = enemy.color || '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -4, isBoss ? 16 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function onSpriteLoaded(cb) {
    if (typeof cb === 'function') loadListeners.push(cb);
  }

  preloadSprites();

  global.MedievalArt = {
    drawHero,
    drawEnemy,
    onSpriteLoaded,
    isSpriteReady: function (id) { return Boolean(getReadySprite(id)); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
