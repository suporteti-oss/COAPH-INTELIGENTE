/*
 * Widget do Cooperadinho: botão flutuante no canto da tela que abre o chat.
 * Para usar em qualquer página (ex.: intranet), cole antes de </body>:
 *   <script src="https://SEU-ENDERECO/widget.js" defer></script>
 * Opcional: data-position="left" para colocar o botão no canto esquerdo.
 */
(function () {
  'use strict';
  if (window.__cooperadinhoWidget) return;
  window.__cooperadinhoWidget = true;

  var script = document.currentScript;
  var baseUrl = new URL('.', script ? script.src : location.href);
  var chatUrl = new URL('index.html?embed=1', baseUrl).href;
  var iconUrl = new URL('chatbot-icon.png', baseUrl).href;
  var chatOrigin = baseUrl.origin;
  var side = script && script.getAttribute('data-position') === 'left' ? 'left' : 'right';

  var css =
    '.cpd-launcher{position:fixed;bottom:22px;' + side + ':22px;z-index:2147483000;width:64px;height:64px;border-radius:50%;border:0;padding:0;cursor:pointer;background:#fff;box-shadow:0 8px 24px rgba(16,52,91,.35),0 0 0 3px #10345b;display:grid;place-items:center;transition:transform .18s}' +
    '.cpd-launcher:hover{transform:scale(1.06)}' +
    '.cpd-launcher:focus-visible{outline:3px solid #82b2df;outline-offset:4px}' +
    '.cpd-launcher img{width:48px;height:48px;object-fit:contain;display:block}' +
    '.cpd-launcher .cpd-x{display:none;color:#fff;font:600 30px/1 system-ui,sans-serif}' +
    '.cpd-open .cpd-launcher{background:#c92026;box-shadow:0 8px 24px rgba(201,32,38,.35)}' +
    '.cpd-open .cpd-launcher img,.cpd-open .cpd-dot,.cpd-open .cpd-hint{display:none}' +
    '.cpd-open .cpd-launcher .cpd-x{display:block}' +
    '.cpd-dot{position:absolute;top:3px;' + (side === 'right' ? 'right' : 'left') + ':3px;width:14px;height:14px;border-radius:50%;background:#59d6a0;border:2px solid #fff}' +
    '.cpd-hint{position:fixed;bottom:34px;' + side + ':98px;z-index:2147483000;background:#fff;color:#10345b;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;padding:10px 14px;border-radius:14px;box-shadow:0 6px 20px rgba(16,52,91,.2);max-width:230px;cursor:pointer;animation:cpd-in .3s ease both}' +
    '.cpd-hint b{color:#c92026}' +
    '.cpd-hint button{border:0;background:none;color:#8a99a8;font-size:16px;margin-left:6px;cursor:pointer;padding:0 2px;vertical-align:middle}' +
    '.cpd-panel{position:fixed;bottom:100px;' + side + ':22px;z-index:2147483000;width:400px;height:min(640px,calc(100vh - 130px));border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 18px 50px rgba(16,52,91,.35);opacity:0;transform:translateY(16px) scale(.98);pointer-events:none;visibility:hidden;transition:opacity .18s,transform .18s,visibility .18s}' +
    '.cpd-open .cpd-panel{opacity:1;transform:none;pointer-events:auto;visibility:visible}' +
    '.cpd-panel iframe{width:100%;height:100%;border:0;display:block}' +
    '@keyframes cpd-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@media (max-width:600px){.cpd-panel{inset:0;width:100%;height:100%;border-radius:0;bottom:0}.cpd-open .cpd-launcher{display:none}.cpd-launcher{bottom:16px;' + side + ':16px;width:58px;height:58px}.cpd-hint{bottom:26px;' + side + ':86px}}' +
    '@media (prefers-reduced-motion:reduce){.cpd-panel,.cpd-launcher{transition:none}.cpd-hint{animation:none}}';

  function init() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.className = 'cpd-root';

    var panel = document.createElement('div');
    panel.className = 'cpd-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat com o Cooperadinho');

    var btn = document.createElement('button');
    btn.className = 'cpd-launcher';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Abrir chat com o Cooperadinho');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<img alt="" src="' + iconUrl + '"><span class="cpd-x" aria-hidden="true">×</span><span class="cpd-dot" aria-hidden="true"></span>';

    var hint = document.createElement('div');
    hint.className = 'cpd-hint';
    hint.innerHTML = 'Dúvidas? Fale com o <b>Cooperadinho</b> 👋<button type="button" aria-label="Fechar aviso">×</button>';

    root.appendChild(panel);
    root.appendChild(btn);
    var hintClosed = false;
    try { hintClosed = sessionStorage.getItem('cpd-hint') === '0'; } catch (e) {}
    if (!hintClosed) root.appendChild(hint);
    document.body.appendChild(root);

    var frame = null;
    function setOpen(open) {
      if (open && !frame) {
        frame = document.createElement('iframe');
        frame.src = chatUrl;
        frame.title = 'Cooperadinho: assistente virtual da COAPH';
        frame.allow = 'clipboard-write';
        panel.appendChild(frame);
      }
      root.classList.toggle('cpd-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Fechar chat' : 'Abrir chat com o Cooperadinho');
      if (open) {
        removeHint();
        if (frame && frame.contentWindow) try { frame.contentWindow.postMessage({ type: 'cooperadinho:focus' }, chatOrigin); } catch (e) {}
      } else {
        btn.focus();
      }
    }
    function removeHint() {
      if (hint.parentNode) hint.parentNode.removeChild(hint);
      try { sessionStorage.setItem('cpd-hint', '0'); } catch (e) {}
    }

    btn.addEventListener('click', function () { setOpen(!root.classList.contains('cpd-open')); });
    hint.addEventListener('click', function (e) {
      if (e.target.tagName === 'BUTTON') { e.stopPropagation(); removeHint(); return; }
      setOpen(true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('cpd-open')) setOpen(false);
    });
    window.addEventListener('message', function (e) {
      if (e.origin !== chatOrigin || !e.data || e.data.type !== 'cooperadinho:close') return;
      setOpen(false);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
