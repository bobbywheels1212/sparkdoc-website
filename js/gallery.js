/* Spark Doc Electric — Gallery filters and lightbox */
(function () {
  'use strict';

  var grid = document.getElementById('gallery-grid');
  var lightbox = document.getElementById('gallery-lightbox');
  if (!grid || !lightbox) return;

  var items = Array.prototype.slice.call(grid.querySelectorAll('.gallery-item'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('.gallery-filter'));
  var dialog = lightbox.querySelector('.lightbox-dialog');
  var img = document.getElementById('lightbox-image');
  var webpSource = document.getElementById('lightbox-webp');
  var captionEl = document.getElementById('lightbox-caption');
  var counterEl = document.getElementById('lightbox-counter');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var prevBtn = lightbox.querySelector('.lightbox-prev');
  var nextBtn = lightbox.querySelector('.lightbox-next');
  var floatCta = document.getElementById('float-cta');

  var visibleItems = items.slice();
  var currentIndex = 0;
  var lastFocus = null;
  var touchStartX = 0;
  var touchStartY = 0;
  var ignoreClick = false;

  function setFilter(category) {
    visibleItems = [];
    items.forEach(function (item) {
      var match = category === 'all' || item.getAttribute('data-category') === category;
      item.hidden = !match;
      if (match) visibleItems.push(item);
    });
    filters.forEach(function (btn) {
      var active = btn.getAttribute('data-filter') === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFilter(btn.getAttribute('data-filter'));
    });
  });

  function visibleIndexFromItem(item) {
    return visibleItems.indexOf(item);
  }

  function showImage(index) {
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    var item = visibleItems[currentIndex];
    var jpg = item.getAttribute('data-full-jpg');
    var webp = item.getAttribute('data-full-webp');
    var alt = item.getAttribute('data-alt') || '';
    var caption = item.getAttribute('data-caption') || '';
    var width = item.getAttribute('data-width');
    var height = item.getAttribute('data-height');

    webpSource.setAttribute('srcset', webp);
    img.setAttribute('src', jpg);
    img.setAttribute('alt', alt);
    if (width) img.setAttribute('width', width);
    if (height) img.setAttribute('height', height);
    captionEl.textContent = caption;
    counterEl.textContent = (currentIndex + 1) + ' of ' + visibleItems.length;
  }

  function openLightbox(item) {
    var index = visibleIndexFromItem(item);
    if (index < 0) return;
    lastFocus = item;
    showImage(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (floatCta) floatCta.style.display = 'none';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (floatCta) floatCta.style.display = '';
    img.removeAttribute('src');
    webpSource.removeAttribute('srcset');
    if (lastFocus) lastFocus.focus();
  }

  function isOpen() {
    return !lightbox.hidden;
  }

  items.forEach(function (item) {
    item.addEventListener('click', function () {
      openLightbox(item);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', function () { showImage(currentIndex - 1); });
  nextBtn.addEventListener('click', function () { showImage(currentIndex + 1); });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showImage(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showImage(currentIndex + 1);
    } else if (e.key === 'Tab') {
      var focusable = [closeBtn, prevBtn, nextBtn];
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  dialog.addEventListener('touchstart', function (e) {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  dialog.addEventListener('touchend', function (e) {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    var dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    ignoreClick = true;
    if (dx < 0) showImage(currentIndex + 1);
    else showImage(currentIndex - 1);
    window.setTimeout(function () { ignoreClick = false; }, 300);
  }, { passive: true });

  dialog.addEventListener('click', function (e) {
    if (ignoreClick) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
