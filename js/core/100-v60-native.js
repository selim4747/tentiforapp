/* TentiforApp 6.0 native bridge: safe no-op on ordinary web/PWA. */
(function () {
  'use strict';
  var capPlugin = function (name) {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name] || null;
  };
  var nativePlugin = function () {
    return capPlugin('TentiforNative');
  };
  var isNative = function () {
    return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  };
  var notify = function (message) {
    if (typeof window.eckaBildir === 'function') window.eckaBildir(message);
    else if (typeof window.alert === 'function') window.alert(message);
  };

  var splashHidden = false;
  function hideSplash() {
    if (splashHidden || !isNative()) return;
    splashHidden = true;
    var splash = capPlugin('SplashScreen');
    if (splash && typeof splash.hide === 'function') {
      try { Promise.resolve(splash.hide({ fadeOutDuration: 220 })).catch(function () {}); } catch (_) {}
    }
  }

  function isDarkTheme() {
    var attr = document.documentElement && document.documentElement.getAttribute('data-ayar-tema');
    if (attr === 'gece') return true;
    if (attr === 'gunduz' || attr === 'acik') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  var lastStatusBarDark = null;
  function syncStatusBar(force) {
    if (!isNative()) return;
    var statusBar = capPlugin('StatusBar');
    if (!statusBar) return;
    var dark = isDarkTheme();
    if (!force && lastStatusBarDark === dark) return;
    lastStatusBarDark = dark;
    try {
      if (typeof statusBar.setStyle === 'function') {
        Promise.resolve(statusBar.setStyle({ style: dark ? 'DARK' : 'LIGHT' })).catch(function () {});
      }
      if (typeof statusBar.setBackgroundColor === 'function') {
        Promise.resolve(statusBar.setBackgroundColor({ color: dark ? '#0B1017' : '#F4F9FD' })).catch(function () {});
      }
    } catch (_) {}
  }

  var handledRouteIds = {};
  function applyNativeRoute(event) {
    var detail = event && event.detail || {};
    if (detail.id) {
      if (handledRouteIds[detail.id]) return;
      handledRouteIds[detail.id] = true;
    }
    var route = detail.route;
    if (typeof route === 'string' && /^#\//.test(route)) window.location.hash = route;
    if (detail.text || detail.uri) {
      window.dispatchEvent(new CustomEvent('tentifor-native-share', { detail: detail }));
    }
  }

  function pullPendingRoutes() {
    if (!isNative()) return Promise.resolve([]);
    var plugin = nativePlugin();
    if (!plugin || typeof plugin.consumePendingRoutes !== 'function') return Promise.resolve([]);
    return Promise.resolve(plugin.consumePendingRoutes()).then(function (res) {
      var list = res && Array.isArray(res.routes) ? res.routes : [];
      list.forEach(function (detail) {
        if (detail && typeof detail === 'object') applyNativeRoute({ detail: detail });
      });
      return list;
    }).catch(function () { return []; });
  }

  function initNativeNetwork() {
    if (!isNative()) return;
    var network = capPlugin('Network');
    if (!network || typeof network.addListener !== 'function') return;
    try {
      network.addListener('networkStatusChange', function (status) {
        if (!status) return;
        try {
          window.dispatchEvent(new CustomEvent('tf-native-network-change', { detail: status }));
          window.dispatchEvent(new Event(status.connected ? 'online' : 'offline'));
        } catch (_) {}
      });
    } catch (_) {}
  }

  window.TentiforNative6 = {
    available: isNative,
    capabilities: function () {
      var plugin = nativePlugin();
      return plugin && plugin.capabilities ? plugin.capabilities() : Promise.resolve({});
    },
    authenticate: function () {
      var plugin = nativePlugin();
      if (!plugin || !plugin.authenticate) return Promise.reject(new Error('Native doğrulama bu ortamda yok.'));
      return plugin.authenticate({
        title: 'Gizli Tentifor içeriği',
        subtitle: 'Devam etmek için cihaz kilidini doğrula.'
      });
    },
    keepScreenOn: function (enabled) {
      var plugin = nativePlugin();
      if (!plugin || !plugin.keepScreenOn) return Promise.resolve({ enabled: false });
      return plugin.keepScreenOn({ enabled: !!enabled });
    },
    hideSplash: hideSplash,
    syncStatusBar: syncStatusBar,
    pullPendingRoutes: pullPendingRoutes
  };

  window.__tfQueueNativeRoute = function (detail) {
    if (detail && typeof detail === 'object') applyNativeRoute({ detail: detail });
  };
  window.addEventListener('tentifor-native-route', applyNativeRoute);
  (window.__tfPendingNativeRoutes || []).splice(0).forEach(function (detail) {
    window.__tfQueueNativeRoute(detail);
  });
  window.__tfPendingNativeRoutes = [];

  if (isNative()) {
    pullPendingRoutes();
    syncStatusBar(true);
    initNativeNetwork();
    window.addEventListener('capacitorResume', function () {
      pullPendingRoutes();
      syncStatusBar(false);
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        requestAnimationFrame(hideSplash);
      }, { once: true });
    } else {
      requestAnimationFrame(hideSplash);
    }
    setTimeout(hideSplash, 2200);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq && typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', function () { syncStatusBar(false); });
      }
    }
    new MutationObserver(function () { syncStatusBar(false); }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ayar-tema']
    });
  }

  function addNativeTools() {
    if (!isNative()) return;
    var menu = document.querySelector('#mobilMenu .mm-eylemler');
    if (!menu || menu.querySelector('[data-tf60-action]')) return;
    var box = document.createElement('div');
    box.className = 'tf60-native-tools';
    box.innerHTML = '<button class="mm-eylem" type="button" data-tf60-action="biometric" data-tf62-secret-info>▣ Gizli içeriği aç (cihaz doğrulaması)</button>' +
      '<button class="mm-eylem" type="button" data-tf60-action="screen">▤ Ekranı açık tut</button>';
    menu.appendChild(box);
  }
  new MutationObserver(addNativeTools).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', function (event) {
    var action = event.target.closest && event.target.closest('[data-tf60-action]');
    if (!action) return;
    if (action.dataset.tf60Action === 'biometric') {
      if (action.hasAttribute('data-tf62-secret-info')) return;
      TentiforNative6.authenticate().then(function () { if (window.Tentifor6_2) window.Tentifor6_2.unlock(); notify('Gizli içerik oturumu açıldı. Kilitli katmanlar yine kendi koşullarıyla açılır.'); }).catch(function (error) {
        notify(error && error.message ? error.message : 'Doğrulama başarısız.');
      });
    }
    if (action.dataset.tf60Action === 'screen') {
      var enabled = action.dataset.enabled !== '1';
      TentiforNative6.keepScreenOn(enabled).then(function () {
        action.dataset.enabled = enabled ? '1' : '0';
        action.textContent = enabled ? '▤ Ekranı açık tut (açık)' : '▤ Ekranı açık tut';
        notify(enabled ? 'Ekran kapanması engellendi.' : 'Ekran kapanması yeniden etkin.');
      }).catch(function () { notify('Ekran ayarı bu cihazda kullanılamıyor.'); });
    }
  });
}());
