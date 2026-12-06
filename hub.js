(function () {
  'use strict';

  var ERAS = {
    medieval: {
      label: '🏰 중세 : 왕국 수호전',
      url: './medieval/index.html',
      bookmarkKey: 'defenders1_bookmarks_v1',
      statusId: 'status-medieval'
    },
    modern: {
      label: '🏙️ 현대 : 도시 수호전',
      url: './modern/index.html',
      bookmarkKey: 'defenders3_bookmarks_v1',
      statusId: 'status-modern'
    },
    space: {
      label: '🪐 우주 : 성간 행성 수호전',
      url: './space/index.html',
      bookmarkKey: 'defenders2_bookmarks_v1',
      statusId: 'status-space'
    }
  };

  var LAST_ERA_KEY = 'defenders4_last_era_v1';

  function readBookmarkSummary(storageKey) {
    try {
      if (!window.localStorage) return null;
      var raw = window.localStorage.getItem(storageKey);
      if (!raw) return null;
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) return null;

      var count = 0;
      var maxWave = 0;
      for (var i = 0; i < list.length; i++) {
        var slot = list[i];
        if (!slot || typeof slot !== 'object') continue;
        count += 1;
        var waveNum = Number(slot.wave || (typeof slot.waveIndex === 'number' ? slot.waveIndex + 1 : 0));
        if (waveNum > maxWave) maxWave = waveNum;
      }
      if (count === 0) return null;
      return { count: count, maxWave: maxWave };
    } catch (_) {
      return null;
    }
  }

  function renderEraStatuses() {
    Object.keys(ERAS).forEach(function (eraId) {
      var cfg = ERAS[eraId];
      var el = document.getElementById(cfg.statusId);
      if (!el) return;

      var summary = readBookmarkSummary(cfg.bookmarkKey);
      if (summary) {
        el.textContent = summary.maxWave > 0
          ? '🔖 책갈피 ' + summary.count + '개 · 최고 WAVE ' + summary.maxWave
          : '🔖 책갈피 ' + summary.count + '개 저장됨';
        el.classList.add('has-save');
      } else {
        el.textContent = '✨ 새 캠페인 준비 완료';
        el.classList.remove('has-save');
      }
    });
  }

  function renderLastPlayed() {
    var btn = document.getElementById('continueLastBtn');
    if (!btn) return;
    try {
      if (!window.localStorage) return;
      var raw = window.localStorage.getItem(LAST_ERA_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      var era = parsed && ERAS[parsed.era];
      if (!era) return;

      btn.href = era.url;
      btn.textContent = '▶ 최근 전장 : ' + era.label;
      btn.classList.remove('hidden');

      var card = document.querySelector('.era-card[data-era="' + parsed.era + '"]');
      if (card) card.classList.add('is-recent');
    } catch (_) {
      // Ignore storage parsing errors
    }
  }

  function bindFullscreenButton() {
    var fsBtn = document.getElementById('hubFullscreenBtn');
    if (!fsBtn) return;

    function syncLabel() {
      var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      fsBtn.textContent = active ? '✕ 전체화면 종료' : '⛶ 전체화면';
    }

    fsBtn.addEventListener('click', function () {
      var doc = document;
      var root = doc.documentElement;
      var active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
      if (!active) {
        if (root.requestFullscreen) {
          root.requestFullscreen().catch(function () {});
        } else if (root.webkitRequestFullscreen) {
          root.webkitRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          doc.exitFullscreen().catch(function () {});
        } else if (doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        }
      }
    });

    document.addEventListener('fullscreenchange', syncLabel);
    document.addEventListener('webkitfullscreenchange', syncLabel);
    syncLabel();
  }

  function bindKeyboardShortcuts() {
    window.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === '1') window.location.href = ERAS.medieval.url;
      if (e.key === '2') window.location.href = ERAS.modern.url;
      if (e.key === '3') window.location.href = ERAS.space.url;
    });
  }

  function registerServiceWorker() {
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then(function (reg) {
          reg.update().catch(function () {});
        })
        .catch(function () {});
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    renderEraStatuses();
    renderLastPlayed();
    bindFullscreenButton();
    bindKeyboardShortcuts();
    registerServiceWorker();
  });
})();
