(function () {
  'use strict';

  var LAST_ERA_KEY = 'defenders4_last_era_v1';

  function detectEra() {
    var path = (window.location.pathname || '').toLowerCase();
    if (path.indexOf('/medieval') !== -1) return 'medieval';
    if (path.indexOf('/modern') !== -1) return 'modern';
    if (path.indexOf('/space') !== -1) return 'space';
    return '';
  }

  function recordLastEra() {
    var era = detectEra();
    if (!era) return;
    try {
      if (window.localStorage) {
        window.localStorage.setItem(LAST_ERA_KEY, JSON.stringify({
          era: era,
          at: Date.now()
        }));
      }
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
  }

  function injectBackButtonStyles() {
    if (document.getElementById('defenders4-era-bridge-style')) return;
    var style = document.createElement('style');
    style.id = 'defenders4-era-bridge-style';
    style.textContent =
      '.hub-back-btn {' +
      '  background: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(129, 140, 248, 0.24)) !important;' +
      '  border-color: rgba(125, 211, 252, 0.55) !important;' +
      '  color: #e0f2fe !important;' +
      '  font-weight: 700 !important;' +
      '}' +
      '.hub-back-btn:hover {' +
      '  background: linear-gradient(135deg, rgba(56, 189, 248, 0.36), rgba(129, 140, 248, 0.38)) !important;' +
      '  border-color: rgba(186, 230, 253, 0.85) !important;' +
      '}';
    document.head.appendChild(style);
  }

  function navigateToHub(requireConfirm) {
    if (requireConfirm) {
      var ok = window.confirm('메인 시대 선택 화면(중세 · 현대 · 우주)으로 이동할까요?\n필요하다면 먼저 [책갈피]로 현재 진행 상태를 저장하세요.');
      if (!ok) return;
    }
    window.location.href = '../index.html';
  }

  function initBridge() {
    recordLastEra();
    injectBackButtonStyles();

    var hudBackBtn = document.getElementById('hubBackBtn');
    if (hudBackBtn) {
      hudBackBtn.addEventListener('click', function () {
        navigateToHub(true);
      });
    }

    var homeLinks = document.querySelectorAll('[data-hub-home="1"]');
    for (var i = 0; i < homeLinks.length; i++) {
      homeLinks[i].addEventListener('click', function () {
        navigateToHub(false);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBridge);
  } else {
    initBridge();
  }
})();
