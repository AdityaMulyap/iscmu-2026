/* ISCMU site: scroll reveal, skyline strip, photo lightbox. No libraries. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!reduce) root.classList.add('motion');
  else root.classList.remove('motion');

  /* Scroll reveal: .rv gets .seen when it comes into view */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.rv'));
    if (!items.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('seen'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('seen');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Skyline strip: the vehicle rides across the part of the strip the reader can see */
  function initStrip() {
    var svg = document.querySelector('.strip svg');
    var btn = document.querySelector('.strip-toggle');
    if (!svg || typeof svg.pauseAnimations !== 'function') return;

    var travel = null;
    Array.prototype.forEach.call(svg.querySelectorAll('animateTransform'), function (a) {
      if (!travel && a.getAttribute('type') === 'translate' && a.hasAttribute('from') && a.hasAttribute('to')) travel = a;
    });

    var paused = false;
    var dur = 0;
    var speed = 60;
    var y = 0;
    var mover = null;
    var lastWidth = -1;

    function nums(s) { return String(s).trim().split(/[\s,]+/).map(Number); }

    if (travel) {
      var f = nums(travel.getAttribute('from'));
      var t = nums(travel.getAttribute('to'));
      var d = parseFloat(travel.getAttribute('dur')) || 34;
      y = f[1] || 0;
      speed = Math.abs(t[0] - f[0]) / d || 60;
      dur = d;
      mover = travel.parentNode;
    }

    function fit() {
      if (!travel || !mover) return;
      var r = svg.getBoundingClientRect();
      if (!r.width || Math.abs(r.width - lastWidth) < 1) return;
      lastWidth = r.width;
      var ctm = svg.getScreenCTM();
      if (!ctm) return;
      var inv = ctm.inverse();
      var p = svg.createSVGPoint();
      p.x = r.left; p.y = r.top + r.height / 2;
      var left = p.matrixTransform(inv).x;
      p.x = r.right;
      var right = p.matrixTransform(inv).x;
      var vb = svg.viewBox && svg.viewBox.baseVal;
      if (vb && vb.width) {
        left = Math.max(vb.x, left);
        right = Math.min(vb.x + vb.width, right);
      }
      var box;
      try { box = mover.getBBox(); } catch (e) { box = { x: 0, width: 140 }; }
      var from = left - (box.x + box.width) - 6;
      var to = right - box.x + 6;
      var newDur = Math.max(4, (to - from) / speed);

      var now = svg.getCurrentTime();
      var frac = dur ? (now % dur) / dur : 0;

      var next = travel.cloneNode(false);
      next.setAttribute('from', from.toFixed(1) + ' ' + y);
      next.setAttribute('to', to.toFixed(1) + ' ' + y);
      next.setAttribute('dur', newDur.toFixed(2) + 's');
      travel.parentNode.replaceChild(next, travel);
      travel = next;
      dur = newDur;
      svg.setCurrentTime(frac * dur);
    }

    function setPaused(state) {
      paused = state;
      if (paused) svg.pauseAnimations(); else svg.unpauseAnimations();
      if (btn) btn.textContent = paused ? 'Play animation' : 'Pause animation';
    }

    fit();
    if (reduce) {
      setPaused(true);
      if (dur) svg.setCurrentTime(dur * 0.42);
    }

    if (btn) {
      btn.hidden = false;
      btn.textContent = paused ? 'Play animation' : 'Pause animation';
      btn.addEventListener('click', function () { setPaused(!paused); });
    }

    var timer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(fit, 150);
    });
  }

  /* Lightbox: [data-lightbox] holds buttons with an <img>; Previous and Next stay within that group */
  function initLightbox() {
    var groups = document.querySelectorAll('[data-lightbox]');
    if (!groups.length || typeof HTMLDialogElement !== 'function') return;

    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML =
      '<button type="button" class="btn btn-quiet lb-close">Close</button>' +
      '<img class="lb-img" width="1400" height="1050" alt="">' +
      '<div class="lb-bar">' +
      '<button type="button" class="btn btn-quiet lb-prev">Previous</button>' +
      '<button type="button" class="btn btn-quiet lb-next">Next</button>' +
      '</div>';
    document.body.appendChild(dlg);

    var img = dlg.querySelector('.lb-img');
    var bar = dlg.querySelector('.lb-bar');
    var list = [];
    var index = 0;
    var opener = null;

    function show(i) {
      index = (i + list.length) % list.length;
      var src = list[index].querySelector('img');
      img.removeAttribute('src');
      img.width = src.naturalWidth || +src.getAttribute('width') || 0;
      img.height = src.naturalHeight || +src.getAttribute('height') || 0;
      img.src = src.currentSrc || src.getAttribute('src');
      img.alt = src.getAttribute('alt') || '';
      dlg.setAttribute('aria-label', img.alt);
      opener = list[index];
    }

    function move(step) { if (list.length > 1) show(index + step); }

    Array.prototype.forEach.call(groups, function (group) {
      var buttons = Array.prototype.slice.call(group.querySelectorAll('button'));
      buttons.forEach(function (b, i) {
        b.setAttribute('aria-haspopup', 'dialog');
        b.addEventListener('click', function () {
          list = buttons;
          bar.hidden = list.length < 2;
          show(i);
          b.focus();
          dlg.showModal();
          dlg.querySelector('.lb-close').focus();
        });
      });
    });

    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb-prev').addEventListener('click', function () { move(-1); });
    dlg.querySelector('.lb-next').addEventListener('click', function () { move(1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      img.removeAttribute('src');
      var back = opener;
      if (back) setTimeout(function () { back.focus(); }, 0);
    });
  }

  initReveal();
  initStrip();
  initLightbox();
})();
