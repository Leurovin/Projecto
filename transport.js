/* Transport de l'accès GitHub Pages : reproduit google.script.run en envoyant { fn, args } à l'adresse /exec. */
(function () {
  'use strict';
  var CLE = 'projecto_url_app', DELAI_MS = 90000;
  function lire() { try { return localStorage.getItem(CLE) || ''; } catch (e) { return ''; } }
  function adresse() { return lire() || ((window.PROJECTO_CONFIG && window.PROJECTO_CONFIG.url) || '').trim(); }
  function valide(u) { return /^https:\/\/script\.google\.com\/(macros\/s\/[^\/\s]+|a\/[^\/\s]+\/macros\/s\/[^\/\s]+)\/exec$/.test(u); }

  function envoyer(fn, args) {
    var url = adresse();
    if (!valide(url)) return Promise.reject(new Error('Adresse de l\'application non renseignée (réglage de l\'adresse).'));
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var minuterie = ctl ? setTimeout(function () { ctl.abort(); }, DELAI_MS) : null;
    return fetch(url, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // pas de pré-requête CORS
      body: JSON.stringify({ fn: fn, args: args }), signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (minuterie) clearTimeout(minuterie);
      return r.text();
    }).then(function (txt) {
      var o; try { o = JSON.parse(txt); } catch (e) {
        throw new Error('Réponse inattendue du serveur : vérifiez que l\'application est déployée avec « Accès : tout le monde » et redéployée en nouvelle version.');
      }
      if (!o.ok) throw new Error(o.e || 'Erreur du serveur.');
      return o.v;
    }, function (e) {
      if (minuterie) clearTimeout(minuterie);
      if (e && e.name === 'AbortError') throw new Error('Délai dépassé (timeout) : le serveur ne répond pas.');
      throw e;   // « Failed to fetch » / « Load failed » : reconnu comme une coupure réseau (mode hors ligne)
    });
  }

  function creer(ok, ko) {
    return new Proxy({}, { get: function (_, nom) {
      if (nom === 'withSuccessHandler') return function (f) { return creer(f, ko); };
      if (nom === 'withFailureHandler') return function (f) { return creer(ok, f); };
      return function () {
        var args = Array.prototype.slice.call(arguments);
        envoyer(String(nom), args).then(function (v) { if (ok) ok(v); }, function (e) { if (ko) ko(e); });
      };
    } });
  }
  window.google = { script: { run: creer(null, null) } };

  /* Écran d'adresse (premier lancement ou changement de serveur) */
  function ecran(force) {
    var z = document.createElement('div');
    z.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#edf0f5;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Figtree,Arial,sans-serif';
    z.innerHTML = '<form style="background:#fff;border-radius:14px;padding:22px;max-width:460px;width:100%;box-shadow:0 8px 30px #0002">' +
      '<h2 style="margin:0 0 8px;color:#1b2333">Adresse de l\'application</h2>' +
      '<p style="margin:0 0 12px;color:#667085;font-size:14px">Collez l\'adresse du déploiement Projecto (elle se termine par <b>/exec</b>). Elle est gardée sur cet appareil.</p>' +
      '<input id="pjUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #dde2ea;border-radius:8px;font-size:16px">' +
      '<div id="pjErr" style="color:#d93025;font-size:13px;min-height:18px;margin:6px 0"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' + (force ? '<button type="button" id="pjAnn" style="padding:9px 14px;border:1px solid #dde2ea;background:#fff;border-radius:8px;font-size:15px">Annuler</button>' : '') +
      '<button type="submit" style="padding:9px 16px;border:0;background:#2747c7;color:#fff;border-radius:8px;font-size:15px;font-weight:600">Enregistrer</button></div></form>';
    document.body.appendChild(z);
    var inp = z.querySelector('#pjUrl'); inp.value = adresse();
    z.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault();
      var u = inp.value.trim();
      if (!valide(u)) { z.querySelector('#pjErr').textContent = 'Adresse non reconnue : elle doit commencer par https://script.google.com/ et se terminer par /exec.'; return; }
      try { localStorage.setItem(CLE, u); } catch (e) {}
      location.reload();
    };
    var ann = z.querySelector('#pjAnn'); if (ann) ann.onclick = function () { z.remove(); };
  }
  window.PROJECTO_ADRESSE = ecran;
  document.addEventListener('DOMContentLoaded', function () {
    if (!valide(adresse())) { ecran(false); return; }
    var c = document.getElementById('connexion');
    if (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = '⚙ Adresse du serveur';
      b.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:50;border:0;background:transparent;color:#667085;font-size:12px;text-decoration:underline;cursor:pointer';
      b.onclick = function () { ecran(true); };
      c.appendChild(b);
    }
  });
})();
