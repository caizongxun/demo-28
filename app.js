(function () {
  'use strict';

  var THEME_KEY = 'cl_theme_v1';
  var VALID_THEMES = ['linen-ledger', 'parchment-warm', 'walnut-night'];
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Persistent 3-Theme Switcher */
  function applyTheme(theme) {
    if (VALID_THEMES.indexOf(theme) === -1) theme = 'linen-ledger';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-theme-pick') === theme;
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  var initTheme = document.documentElement.getAttribute('data-theme') || 'linen-ledger';
  try {
    var saved = localStorage.getItem(THEME_KEY);
    if (VALID_THEMES.indexOf(saved) !== -1) initTheme = saved;
  } catch (e) {}
  applyTheme(initTheme);

  var themeBtns = document.querySelectorAll('[data-theme-pick]');
  for (var t = 0; t < themeBtns.length; t++) {
    themeBtns[t].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme-pick'));
    });
  }

  /* 2. Header Elevation & Mobile Drawer */
  var header = document.querySelector('.cl-header');
  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 12) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }, { passive: true });
  }

  var menuBtn = document.getElementById('clMenuBtn');
  var drawer = document.getElementById('clMobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    var drawerLinks = drawer.querySelectorAll('a');
    for (var d = 0; d < drawerLinks.length; d++) {
      drawerLinks[d].addEventListener('click', function () {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    }
  }

  /* 3. Gentle rAF Hero Parallax */
  var parallaxImg = document.querySelector('[data-cl-parallax]');
  if (parallaxImg && !reducedMotion) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          var shift = Math.min(12, Math.max(0, window.scrollY * 0.03));
          parallaxImg.style.transform = 'translateY(' + shift.toFixed(1) + 'px) scale(1.03)';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* 4. Balanced-Column Ledger Scroll Reveal */
  var rows = document.querySelectorAll('[data-cl-row]');
  if (rows.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      for (var r = 0; r < rows.length; r++) rows[r].classList.add('is-revealed');
    } else {
      var io = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            entries[e].target.classList.add('is-revealed');
            io.unobserve(entries[e].target);
          }
        }
      }, { threshold: 0.16 });
      for (var k = 0; k < rows.length; k++) io.observe(rows[k]);
    }
  }

  /* 5. Live Treasury Scenario Switcher (Hero) */
  var SCENARIOS = {
    reserve: {
      title: 'Operating Reserve · Same-Day Liquidity',
      apy: '4.85% APY',
      desc: 'Idle checking balances automatically sweep above your floor into short-duration US Treasury bills with zero lockup.'
    },
    payroll: {
      title: 'Payroll Runway · Ring-Fenced Buffer',
      apy: '4.60% APY',
      desc: 'Automatically sets aside 90 days of payroll obligations into a dedicated sub-ledger earning daily accrued yield.'
    },
    tax: {
      title: 'Quarterly Tax Vault · Automated Set-Aside',
      apy: '5.05% APY',
      desc: 'Routes a fixed percentage of every incoming client wire into an isolated tax reserve ready for quarterly filings.'
    }
  };

  var pulseBtns = document.querySelectorAll('[data-pulse-pick]');
  var pulseTitle = document.getElementById('clPulseTitle');
  var pulseApy = document.getElementById('clPulseApy');
  var pulseDesc = document.getElementById('clPulseDesc');

  for (var p = 0; p < pulseBtns.length; p++) {
    pulseBtns[p].addEventListener('click', function () {
      var key = this.getAttribute('data-pulse-pick');
      var sc = SCENARIOS[key];
      if (!sc) return;
      for (var j = 0; j < pulseBtns.length; j++) {
        pulseBtns[j].setAttribute('aria-selected', pulseBtns[j] === this ? 'true' : 'false');
      }
      if (pulseTitle) pulseTitle.textContent = sc.title;
      if (pulseApy) pulseApy.textContent = sc.apy;
      if (pulseDesc) pulseDesc.textContent = sc.desc;
    });
  }

  /* 6. Interactive Treasury Yield & Runway Simulator */
  var cashRange = document.getElementById('clCashRange');
  var cashVal = document.getElementById('clCashVal');
  var annualOut = document.getElementById('clAnnualOut');
  var monthlyOut = document.getElementById('clMonthlyOut');
  var runwayOut = document.getElementById('clRunwayOut');
  var barCheck = document.getElementById('clBarCheck');
  var barSweep = document.getElementById('clBarSweep');
  var barLadder = document.getElementById('clBarLadder');
  var lblCheck = document.getElementById('clLblCheck');
  var lblSweep = document.getElementById('clLblSweep');
  var lblLadder = document.getElementById('clLblLadder');

  if (cashRange && annualOut) {
    var sim = {
      cashK: parseInt(cashRange.value, 10) || 450,
      burnK: 45,
      apy: 4.85,
      split: [20, 50, 30]
    };

    function fmtUsd(v) {
      return '$' + Math.round(v).toLocaleString('en-US');
    }

    function updateSim() {
      var cash = sim.cashK * 1000;
      var burn = sim.burnK * 1000;
      var annual = cash * (sim.apy / 100);
      var monthly = annual / 12;
      var extraMonths = annual / burn;

      if (cashVal) cashVal.textContent = fmtUsd(cash);
      annualOut.textContent = fmtUsd(annual) + ' / yr';
      if (monthlyOut) monthlyOut.textContent = fmtUsd(monthly) + ' / mo';
      if (runwayOut) runwayOut.textContent = '+' + extraMonths.toFixed(1) + ' months runway';

      var p0 = sim.split[0], p1 = sim.split[1], p2 = sim.split[2];
      if (barCheck) barCheck.style.width = p0 + '%';
      if (barSweep) barSweep.style.width = p1 + '%';
      if (barLadder) barLadder.style.width = p2 + '%';
      if (lblCheck) lblCheck.textContent = fmtUsd(cash * p0 / 100);
      if (lblSweep) lblSweep.textContent = fmtUsd(cash * p1 / 100);
      if (lblLadder) lblLadder.textContent = fmtUsd(cash * p2 / 100);
    }

    cashRange.addEventListener('input', function () {
      sim.cashK = parseInt(this.value, 10) || 450;
      updateSim();
    });

    var burnBtns = document.querySelectorAll('[data-cl-burn]');
    for (var b = 0; b < burnBtns.length; b++) {
      burnBtns[b].addEventListener('click', function () {
        for (var j = 0; j < burnBtns.length; j++) {
          burnBtns[j].setAttribute('aria-pressed', burnBtns[j] === this ? 'true' : 'false');
        }
        sim.burnK = parseInt(this.getAttribute('data-cl-burn'), 10);
        updateSim();
      });
    }

    var apyBtns = document.querySelectorAll('[data-cl-apy]');
    for (var a = 0; a < apyBtns.length; a++) {
      apyBtns[a].addEventListener('click', function () {
        for (var j = 0; j < apyBtns.length; j++) {
          apyBtns[j].setAttribute('aria-pressed', apyBtns[j] === this ? 'true' : 'false');
        }
        sim.apy = parseFloat(this.getAttribute('data-cl-apy'));
        var parts = (this.getAttribute('data-cl-split') || '20,50,30').split(',');
        sim.split = [parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2], 10)];
        updateSim();
      });
    }

    updateSim();
  }

  /* 7. Private Onboarding Form */
  var form = document.getElementById('clAccessForm');
  var statusBox = document.getElementById('clAccessStatus');
  if (form && statusBox) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('clName').value || '').trim();
      var company = (document.getElementById('clCompany').value || '').trim();
      var email = (document.getElementById('clEmail').value || '').trim();
      var focus = (document.getElementById('clFocus').value || '').trim();

      if (!name || !company || !email || email.indexOf('@') === -1) {
        statusBox.className = 'status-box is-error';
        statusBox.textContent = "Please enter your name, company name, and a valid work email so our treasury desk can prepare your onboarding brief.";
        return;
      }
      var code = 'CL-' + String(3100 + ((name.length * 149 + company.length * 83) % 6500));
      statusBox.className = 'status-box is-shown';
      statusBox.textContent = 'Onboarding pass ' + code + ' issued for ' + company + ' (' + focus + '). A dedicated treasury specialist will reach out to ' + name + '.';
      form.reset();
    });
  }
})();
