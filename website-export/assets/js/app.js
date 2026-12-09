/**
 * British Sports IPTV - Standalone Interactive Application Script
 * 100% Client-side, CORS-free, works on local file:/// or any web server.
 */

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '+447418378240';
  var TELEGRAM_URL = 'https://t.me/RanafaisalSKP';

  var CURRENCIES = {
    GBP: { symbol: '£', rate: 1.0 },
    USD: { symbol: '$', rate: 1.28 },
    EUR: { symbol: '€', rate: 1.17 }
  };
  var currentCurrency = 'GBP';

  var PLAN_PRICES = {
    starter: { gbp: 19.99, monthlyGbp: 6.66, label: '/ 3 months' },
    premium: { gbp: 29.99, monthlyGbp: 4.99, label: '/ 6 months' },
    pro: { gbp: 45.00, monthlyGbp: 3.75, label: '/ year' },
    lifetime: { gbp: 350.00, monthlyGbp: 0, label: 'one-time' }
  };

  var CHANNELS_DATA = [
    { id: 'sky-sports-pl', name: 'Sky Sports Premier League 4K', cat: 'Premier League Live', res: '4K UHD', badge: 'SP', color: '#DC2626', epgNow: 'Arsenal vs Manchester City (LIVE 78\')', epgNext: 'Super Sunday Post-Match Reactions & Analysis', desc: 'Exclusive live 4K Premier League football with full pre-match analysis.' },
    { id: 'tnt-sports-1', name: 'TNT Sports 1 Ultimate', cat: 'UK Sports', res: '4K UHD', badge: 'TNT', color: '#2563EB', epgNow: 'UEFA Champions League Matchday Live', epgNext: 'European Football Show', desc: 'UEFA Champions League, Europa League, Premiership Rugby, and UFC.' },
    { id: 'sky-sports-main', name: 'Sky Sports Main Event', cat: 'UK Sports', res: '4K UHD', badge: 'SKY', color: '#0284C7', epgNow: 'Premier League Super Sunday Live', epgNext: 'F1 Highlights & Paddock Uncut', desc: 'Flagship live sporting spectacles from across the United Kingdom.' },
    { id: 'sky-sports-f1', name: 'Sky Sports F1 4K', cat: 'UK Sports', res: '4K UHD', badge: 'F1', color: '#EA580C', epgNow: 'British Grand Prix - Race Build Up', epgNext: 'Chequered Flag Analysis', desc: '24/7 dedicated coverage of all Formula 1 practice and race sessions.' },
    { id: 'tnt-sports-box', name: 'TNT Sports Box Office / PPV', cat: 'UK Sports', res: '4K UHD', badge: 'PPV', color: '#7C3AED', epgNow: 'World Heavyweight Championship Undercard', epgNext: 'Main Event: Fury vs Usyk II', desc: 'Heavyweight championship boxing, mega-fights, and UFC Main Cards.' },
    { id: 'sky-cinema-prem', name: 'Sky Cinema Premiere 4K', cat: 'Movies & Cinema 4K', res: '4K UHD', badge: 'MV', color: '#84CC16', epgNow: 'Dune: Part Two (4K HDR - Dolby Atmos)', epgNext: 'Oppenheimer (Director\'s Cut)', desc: 'Brand new blockbuster cinema releases fresh from theatrical premiere.' },
    { id: 'bbc-one-hd', name: 'BBC One HD UK', cat: 'UK Entertainment', res: 'FHD 60fps', badge: 'BBC', color: '#E11D48', epgNow: 'Match of the Day - Premier League Highlights', epgNext: 'BBC News at Ten & Weather', desc: 'The flagship British public broadcaster with regional programming.' },
    { id: 'itv1-hd', name: 'ITV 1 HD', cat: 'UK Entertainment', res: 'FHD 60fps', badge: 'ITV', color: '#059669', epgNow: 'The 1% Club - Prime Time Special', epgNext: 'ITV News at Ten', desc: 'Britain\'s leading commercial television network featuring drama and sports.' },
    { id: 'channel4-hd', name: 'Channel 4 HD', cat: 'UK Entertainment', res: 'FHD 60fps', badge: 'C4', color: '#D97706', epgNow: 'Gogglebox - Season Premiere', epgNext: 'Formula 1 Free-to-Air Highlights', desc: 'Innovative British comedy, investigative journalism, and cutting-edge shows.' },
    { id: 'sky-atlantic', name: 'Sky Atlantic HD', cat: 'UK Entertainment', res: 'FHD 60fps', badge: 'ATL', color: '#4F46E5', epgNow: 'House of the Dragon (Episode 7)', epgNext: 'The Last of Us - Behind the Curtain', desc: 'The British home of HBO masterpieces, prestige drama, and series.' },
    { id: 'sky-cinema-action', name: 'Sky Cinema Action 4K', cat: 'Movies & Cinema 4K', res: '4K UHD', badge: 'ACT', color: '#BE123C', epgNow: 'John Wick: Chapter 4 (Ultra HD)', epgNext: 'Mission: Impossible - Dead Reckoning', desc: 'High-octane action, thrillers, superhero adventures, and sci-fi epics.' },
    { id: 'bbc-news-24', name: 'BBC News 24 HD', cat: 'Documentary & News', res: 'FHD 60fps', badge: 'NW', color: '#B91C1C', epgNow: 'World Business Report & UK Focus', epgNext: 'BBC Sportsday Live', desc: 'Round-the-clock live British and international news coverage.' },
    { id: 'national-geographic', name: 'National Geographic Wild 4K', cat: 'Documentary & News', res: '4K UHD', badge: 'GEO', color: '#EAB308', epgNow: 'Predators of the Serengeti in 4K', epgNext: 'Secrets of the Deep Oceans', desc: 'Breathtaking wildlife photography and deep-planet explorations.' },
    { id: 'cartoon-network', name: 'Cartoon Network UK', cat: 'Kids & Animation', res: 'FHD 60fps', badge: 'KD', color: '#06B6D4', epgNow: 'Teen Titans Go! Marathon', epgNext: 'The Amazing World of Gumball', desc: 'Exciting animated shows and family entertainment for children.' },
    { id: 'bein-sports-1', name: 'beIN Sports 1 English 4K', cat: 'International Feeds', res: '4K UHD', badge: 'BEIN', color: '#8B5CF6', epgNow: 'La Liga Live: Atletico Madrid vs Barcelona', epgNext: 'Global Sports Express', desc: 'English commentary 4K broadcasts of international leagues & La Liga.' },
    { id: 'supersport-pl', name: 'SuperSport Premier League 4K', cat: 'International Feeds', res: '4K UHD', badge: 'SS', color: '#10B981', epgNow: 'Live Premier League Multiview Matchday', epgNext: 'Premier League Today Special', desc: 'Dedicated 24/7 Premier League channel covering 3:00 PM Saturday fixtures.' }
  ];

  document.addEventListener('DOMContentLoaded', function () {
    initCurrencySwitcher();
    initFaqAccordion();
    initMobileNav();
    initLiveTvSimulator();
    initModals();
    initChannelSearch();
    initDeviceTabs();
  });

  // 1. Currency Switcher
  function initCurrencySwitcher() {
    var buttons = document.querySelectorAll('[data-currency-btn]');
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = this.getAttribute('data-currency-btn');
        if (!CURRENCIES[code]) return;
        currentCurrency = code;

        // Update active style
        buttons.forEach(function (b) {
          if (b.getAttribute('data-currency-btn') === code) {
            b.className = 'px-2 py-0.5 text-xs font-semibold rounded transition-colors bg-blue-600 text-white shadow-sm';
          } else {
            b.className = 'px-2 py-0.5 text-xs font-semibold rounded transition-colors text-slate-400 hover:text-white';
          }
        });

        // Update price DOM elements
        var curr = CURRENCIES[currentCurrency];
        for (var planKey in PLAN_PRICES) {
          var p = PLAN_PRICES[planKey];
          var elPrice = document.querySelector('[data-price-val="' + planKey + '"]');
          var elMonthly = document.querySelector('[data-monthly-val="' + planKey + '"]');
          var elSymbol = document.querySelectorAll('[data-currency-symbol]');

          var converted = (p.gbp * curr.rate).toFixed(2);
          if (elPrice) elPrice.textContent = converted;

          if (elMonthly && p.monthlyGbp > 0) {
            var mConverted = (p.monthlyGbp * curr.rate).toFixed(2);
            elMonthly.textContent = '≈ ' + curr.symbol + mConverted + ' / month equivalent';
          }
        }

        elSymbol.forEach(function (s) {
          s.textContent = curr.symbol;
        });
      });
    });
  }

  // 2. FAQ Accordion
  function initFaqAccordion() {
    var items = document.querySelectorAll('[data-faq-item]');
    items.forEach(function (item) {
      var btn = item.querySelector('button');
      var content = item.querySelector('[data-faq-content]');
      var arrow = item.querySelector('svg');

      if (btn && content) {
        btn.addEventListener('click', function () {
          var isExpanded = content.style.display === 'block';
          // Close others
          items.forEach(function (other) {
            var oContent = other.querySelector('[data-faq-content]');
            var oArrow = other.querySelector('svg');
            if (oContent) oContent.style.display = 'none';
            if (oArrow) oArrow.style.transform = 'rotate(0deg)';
          });

          if (!isExpanded) {
            content.style.display = 'block';
            if (arrow) arrow.style.transform = 'rotate(180deg)';
          }
        });
      }
    });
  }

  // 3. Mobile Navigation Drawer
  function initMobileNav() {
    var toggleBtn = document.querySelector('[data-mobile-toggle]');
    var drawer = document.querySelector('[data-mobile-drawer]');
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener('click', function () {
      var isHidden = drawer.style.display === 'none' || !drawer.style.display;
      drawer.style.display = isHidden ? 'block' : 'none';
    });
  }

  // 4. Live TV Broadcast Simulator
  function initLiveTvSimulator() {
    var buttons = document.querySelectorAll('[data-tv-ch-btn]');
    var titleEl = document.querySelector('[data-tv-title]');
    var nextEl = document.querySelector('[data-tv-next]');
    var nameEl = document.querySelector('[data-tv-name]');
    var catEl = document.querySelector('[data-tv-cat]');
    var nextBtn = document.querySelector('[data-tv-next-btn]');
    var muteBtn = document.querySelector('[data-tv-mute-btn]');
    var playBtn = document.querySelector('[data-tv-play-btn]');

    if (!buttons.length) return;
    var activeIdx = 0;

    function setChannel(idx) {
      activeIdx = idx % buttons.length;
      var ch = CHANNELS_DATA[activeIdx];
      if (!ch) return;

      buttons.forEach(function (b, i) {
        if (i === activeIdx) {
          b.className = 'w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors bg-blue-600 text-white font-bold';
        } else {
          b.className = 'w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors text-slate-300 hover:bg-slate-800';
        }
      });

      if (titleEl) titleEl.textContent = ch.epgNow;
      if (nextEl) nextEl.textContent = 'Next: ' + ch.epgNext;
      if (nameEl) nameEl.textContent = ch.name;
      if (catEl) catEl.textContent = ch.cat;
    }

    buttons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        setChannel(idx);
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        setChannel(activeIdx + 1);
      });
    }

    if (muteBtn) {
      var muted = true;
      muteBtn.addEventListener('click', function () {
        muted = !muted;
        this.innerHTML = muted
          ? '<svg class="w-3.5 h-3.5 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg>'
          : '<svg class="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>';
      });
    }

    if (playBtn) {
      var playing = true;
      playBtn.addEventListener('click', function () {
        playing = !playing;
        this.innerHTML = playing
          ? '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>'
          : '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>';
      });
    }
  }

  // 5. Modals Management (Trial Modal & Checkout Modal)
  function initModals() {
    var trialModal = document.getElementById('trial-modal');
    var checkoutModal = document.getElementById('checkout-modal');

    // Open Trial
    document.querySelectorAll('[data-open-trial]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (trialModal) trialModal.style.display = 'flex';
      });
    });

    // Close Modals
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (trialModal) trialModal.style.display = 'none';
        if (checkoutModal) checkoutModal.style.display = 'none';
      });
    });

    // Open Checkout from Plan buttons
    document.querySelectorAll('[data-select-plan]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var planName = this.getAttribute('data-select-plan');
        var planKey = this.getAttribute('data-plan-key');
        var p = PLAN_PRICES[planKey] || { gbp: 29.99, label: '/ 6 months' };
        var curr = CURRENCIES[currentCurrency];
        var conv = (p.gbp * curr.rate).toFixed(2);

        var titleEl = document.getElementById('checkout-plan-title');
        var priceEl = document.getElementById('checkout-price-display');
        var waBtn = document.getElementById('checkout-wa-btn');

        if (titleEl) titleEl.textContent = planName;
        if (priceEl) priceEl.textContent = curr.symbol + conv + ' ' + p.label;

        if (waBtn) {
          var msg = encodeURIComponent('Hello British Sports IPTV team! I want to order the [' + planName + '] for ' + curr.symbol + conv + '. Please send activation details.');
          waBtn.setAttribute('href', 'https://wa.me/' + WHATSAPP_NUMBER.replace('+', '') + '?text=' + msg);
        }

        if (checkoutModal) checkoutModal.style.display = 'flex';
      });
    });

    // Trial Form Submit
    var trialForm = document.getElementById('trial-form');
    var trialSuccess = document.getElementById('trial-success');
    var trialWaBtn = document.getElementById('trial-wa-btn');

    if (trialForm) {
      trialForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var dev = document.getElementById('trial-device-select').value;
        var app = document.getElementById('trial-app-select').value;
        var contact = document.getElementById('trial-contact-input').value;

        var msg = encodeURIComponent('Hello British Sports IPTV team! I want a Free 6-Hour Trial for my ' + dev + ' using ' + app + '. Contact: ' + (contact || 'via WhatsApp') + '. Please send my credentials.');
        if (trialWaBtn) {
          trialWaBtn.setAttribute('href', 'https://wa.me/' + WHATSAPP_NUMBER.replace('+', '') + '?text=' + msg);
        }

        trialForm.style.display = 'none';
        if (trialSuccess) trialSuccess.style.display = 'block';
      });
    }
  }

  // 6. Channel Directory Search & Category Filter (for channel-list.html)
  function initChannelSearch() {
    var searchInput = document.getElementById('channel-search-input');
    var clearBtn = document.getElementById('channel-search-clear');
    var catButtons = document.querySelectorAll('[data-cat-btn]');
    var resButtons = document.querySelectorAll('[data-res-btn]');
    var channelCards = document.querySelectorAll('[data-channel-card]');
    var countEl = document.getElementById('channel-count-display');
    var emptyEl = document.getElementById('channel-empty-state');

    if (!channelCards.length) return;

    var selectedCat = 'All Channels';
    var selectedRes = 'All';
    var query = '';

    function filterChannels() {
      var visible = 0;
      channelCards.forEach(function (card) {
        var cardCat = card.getAttribute('data-card-cat') || '';
        var cardRes = card.getAttribute('data-card-res') || '';
        var cardName = (card.getAttribute('data-card-name') || '').toLowerCase();
        var cardDesc = (card.getAttribute('data-card-desc') || '').toLowerCase();
        var cardNow = (card.getAttribute('data-card-now') || '').toLowerCase();

        var matchesCat = (selectedCat === 'All Channels' || cardCat === selectedCat);
        var matchesRes = (selectedRes === 'All' || cardRes.includes(selectedRes));
        var matchesQuery = (query === '' || cardName.includes(query) || cardDesc.includes(query) || cardNow.includes(query));

        if (matchesCat && matchesRes && matchesQuery) {
          card.style.display = 'flex';
          visible++;
        } else {
          card.style.display = 'none';
        }
      });

      if (countEl) countEl.textContent = visible;
      if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        query = this.value.trim().toLowerCase();
        if (clearBtn) clearBtn.style.display = query ? 'block' : 'none';
        filterChannels();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        query = '';
        this.style.display = 'none';
        filterChannels();
      });
    }

    catButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedCat = this.getAttribute('data-cat-btn');
        catButtons.forEach(function (b) {
          b.className = (b.getAttribute('data-cat-btn') === selectedCat)
            ? 'px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors bg-blue-600 text-white shadow'
            : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800';
        });
        filterChannels();
      });
    });

    resButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedRes = this.getAttribute('data-res-btn');
        resButtons.forEach(function (b) {
          b.className = (b.getAttribute('data-res-btn') === selectedRes)
            ? 'py-1.5 rounded-lg font-semibold transition-colors bg-blue-600 text-white'
            : 'py-1.5 rounded-lg font-semibold transition-colors text-slate-400 hover:text-white';
        });
        filterChannels();
      });
    });
  }

  // 7. Device Tabs Switcher (for devices.html)
  function initDeviceTabs() {
    var devTabs = document.querySelectorAll('[data-device-tab]');
    var devPanels = document.querySelectorAll('[data-device-panel]');

    if (!devTabs.length || !devPanels.length) return;

    devTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var devId = this.getAttribute('data-device-tab');

        devTabs.forEach(function (t) {
          if (t.getAttribute('data-device-tab') === devId) {
            t.className = 'p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/20 scale-[1.02]';
          } else {
            t.className = 'p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80';
          }
        });

        devPanels.forEach(function (panel) {
          if (panel.getAttribute('data-device-panel') === devId) {
            panel.style.display = 'grid';
          } else {
            panel.style.display = 'none';
          }
        });
      });
    });
  }

})();
