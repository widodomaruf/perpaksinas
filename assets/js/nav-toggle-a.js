    (function () {
      var b = document.querySelector('.menu-toggle'), n = document.getElementById('nav-main');
      if (!b || !n) return;
      b.addEventListener('click', function () {
        var open = n.classList.toggle('open');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        b.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      });
    })();
