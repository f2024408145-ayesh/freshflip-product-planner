/* ==========================================================================
   FreshFlip — App Shell, Dashboard, Navigation & Import/Export Orchestration
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  var TABS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'ideas', label: 'Ideas', icon: 'ideas' },
    { id: 'scorecard', label: 'Scorecard', icon: 'scorecard' },
    { id: 'stages', label: 'Stages', icon: 'stages' },
    { id: 'pricing', label: 'Pricing', icon: 'pricing' },
    { id: 'checklist', label: 'Checklist', icon: 'checklist' },
    { id: 'breakeven', label: 'Break-Even', icon: 'breakeven' },
    { id: 'distribution', label: 'Distribution', icon: 'distribution' },
    { id: 'summary', label: 'Summary', icon: 'summary' }
  ];

  var activeTab = 'dashboard';

  function renderDashboard(container) {
    FF.clear(container);
    var st = FF.getState();
    var sc = FF.getScorecardResults(st);
    var stages = FF.getStageStats(st);
    var pricing = FF.getPricingMetrics(st);
    var be = FF.getBreakEvenMetrics(st);
    var chk = FF.getChecklistStats(st);
    var dist = FF.getDistributionMetrics(st);
    var top = sc.top;

    var storageBanner = !FF.storageAvailable()
      ? h('div', { className: 'alert alert-warning', role: 'alert' },
          h('span', { text: 'Browser storage (localStorage) is unavailable or blocked. Changes work during this session — use Export to save a JSON backup.' })
        )
      : null;

    var hero = h('section', { className: 'hero-card' },
      h('div', null,
        h('span', { className: 'hero-eyebrow', text: 'Featured Product Concept' }),
        h('h1', { text: top ? top.idea.title : 'FreshFlip Smart Lid' }),
        h('p', {
          className: 'hero-desc',
          text: top && top.idea.description
            ? top.idea.description
            : 'A reusable food-container lid with a built-in freshness timer and color-changing indicator showing days left before leftovers spoil.'
        }),
        h('div', { className: 'freshflip-indicators', 'aria-label': 'Freshness indicator colors' },
          h('span', { className: 'indicator-chip' }, h('span', { className: 'dot dot-green' }), 'Days 5–7 · Fresh'),
          h('span', { className: 'indicator-chip' }, h('span', { className: 'dot dot-amber' }), 'Days 2–4 · Use Soon'),
          h('span', { className: 'indicator-chip' }, h('span', { className: 'dot dot-red' }), 'Day 0–1 · Spoiling')
        ),
        h('div', { className: 'hero-actions' },
          h('button', {
            type: 'button',
            className: 'btn btn-primary',
            onClick: function () { navigate('summary'); }
          }, FF.icon('summary', 16), 'Open 1-Page Summary'),
          h('button', {
            type: 'button',
            className: 'btn btn-ghost-light',
            onClick: function () { navigate('scorecard'); }
          }, FF.icon('scorecard', 16), 'View Scorecard')
        )
      ),
      h('div', { className: 'hero-status' },
        h('div', { className: 'hero-status-row' },
          h('span', { text: 'Current NPD stage' }),
          h('strong', { text: stages.currentStage ? stages.currentStage.name : '—' })
        ),
        h('div', { className: 'hero-status-row' },
          h('span', { text: 'Launch price vs. rival' }),
          h('strong', { text: FF.formatMoney(pricing.myPrice, pricing.currency) + ' (' + pricing.positioning + ')' })
        ),
        h('div', { className: 'hero-status-row' },
          h('span', { text: 'Unit margin' }),
          h('strong', { text: FF.formatMoney(pricing.unitMargin, pricing.currency) + (pricing.unitMarginPct !== null ? ' · ' + FF.formatPct(pricing.unitMarginPct) : '') })
        ),
        h('div', { className: 'hero-status-row' },
          h('span', { text: 'Checklist completion' }),
          h('strong', { text: chk.totalDone + ' of ' + chk.totalCount + ' (' + chk.pct + '%)' })
        )
      )
    );

    var stats = h('section', { className: 'stats-grid', 'aria-label': 'Key product metrics' },
      h('button', {
        type: 'button',
        className: 'stat-card',
        onClick: function () { navigate('ideas'); }
      },
        h('span', { className: 'stat-label', text: 'Ideas' }),
        h('span', { className: 'stat-value num', text: String(st.ideas.length) }),
        h('span', { className: 'stat-note', text: 'Active on Idea Board' })
      ),
      h('button', {
        type: 'button',
        className: 'stat-card stat-card-highlight',
        onClick: function () { navigate('scorecard'); }
      },
        h('span', { className: 'stat-label', text: 'Top Idea' }),
        h('span', { className: 'stat-value num', text: top ? top.score.toFixed(1) + '/100' : '—' }),
        h('span', { className: 'stat-note', text: top ? top.idea.title + ' · ' + top.decisionLabel : 'Add an idea' })
      ),
      h('button', {
        type: 'button',
        className: 'stat-card',
        onClick: function () { navigate('stages'); }
      },
        h('span', { className: 'stat-label', text: 'Stage Progress' }),
        h('span', { className: 'stat-value num', text: stages.pctComplete + '%' }),
        h('span', { className: 'stat-note', text: stages.doneCount + ' of ' + stages.totalCount + ' done' })
      ),
      h('button', {
        type: 'button',
        className: 'stat-card',
        onClick: function () { navigate('breakeven'); }
      },
        h('span', { className: 'stat-label', text: 'Break-Even Units' }),
        h('span', { className: 'stat-value num', text: be.feasible ? FF.formatInt(be.units) : 'N/A' }),
        h('span', { className: 'stat-note', text: be.feasible ? FF.formatMoney(be.revenue, be.currency) + ' revenue' : 'Price ≤ variable cost' })
      ),
      h('button', {
        type: 'button',
        className: 'stat-card',
        onClick: function () { navigate('distribution'); }
      },
        h('span', { className: 'stat-label', text: 'Distribution' }),
        h('span', { className: 'stat-value', text: dist.chosen.key.charAt(0).toUpperCase() + dist.chosen.key.slice(1) }),
        h('span', { className: 'stat-note', text: FF.formatMoney(dist.chosen.marginAmt, dist.currency) + ' margin/unit' })
      )
    );

    // Quick mini stage progress card + top 3 ideas ranking
    var topList = h('div', { className: 'stack-sm' });
    sc.ranked.slice(0, 5).forEach(function (entry) {
      topList.appendChild(h('div', { className: 'flex-wrap justify-between', style: 'gap:8px;padding:6px 0;border-bottom:1px solid var(--border);' },
        h('div', { className: 'flex-wrap' },
          h('span', { className: 'rank-pill' + (entry.rank === 1 ? ' rank-pill-1' : ''), text: String(entry.rank) }),
          h('strong', { text: entry.idea.title })
        ),
        h('div', { className: 'flex-wrap' },
          h('span', { className: 'mono', style: 'font-weight:700;', text: entry.score.toFixed(1) }),
          h('span', { className: 'badge badge-' + entry.decision, text: entry.decisionLabel })
        )
      ));
    });

    var quickGrid = h('div', { className: 'grid-2' },
      h('div', { className: 'card stack-sm' },
        h('div', { className: 'card-header' },
          h('h2', { text: 'Scorecard Leaderboard' }),
          h('button', { type: 'button', className: 'btn-link', onClick: function () { navigate('scorecard'); } }, 'Edit scores', FF.icon('arrowRight', 15))
        ),
        topList
      ),
      h('div', { className: 'card stack-sm' },
        h('div', { className: 'card-header' },
          h('h2', { text: 'Stage Roadmap' }),
          h('button', { type: 'button', className: 'btn-link', onClick: function () { navigate('stages'); } }, 'Update stages', FF.icon('arrowRight', 15))
        ),
        h('div', { className: 'progress-track progress-track-lg' },
          h('div', { className: 'progress-fill', style: 'width:' + stages.pctComplete + '%' })
        ),
        h('p', { className: 'muted', style: 'font-size:0.88rem;', text: 'Currently on stage ' + (stages.currentStage ? (stages.currentStage.index + 1) + ' (' + stages.currentStage.name + ')' : '—') + '.' }),
        h('div', { className: 'stack-sm mt-1' },
          stages.stages.map(function (s) {
            return h('div', { className: 'flex-wrap justify-between', style: 'font-size:0.85rem;' },
              h('span', { text: (s.index + 1) + '. ' + s.name }),
              h('span', {
                className: 'badge ' + (s.status === 'done' ? 'badge-go' : (s.status === 'in-progress' ? 'badge-info' : 'badge-neutral')),
                text: s.status === 'done' ? 'Done' : (s.status === 'in-progress' ? 'In progress' : 'Not started')
              })
            );
          })
        )
      )
    );

    var quickActions = h('div', { className: 'quick-links' },
      [
        { tab: 'ideas', label: 'Add / Edit Ideas', icon: 'ideas' },
        { tab: 'pricing', label: 'Pricing Calculator', icon: 'pricing' },
        { tab: 'checklist', label: 'Factors Checklist', icon: 'checklist' },
        { tab: 'breakeven', label: 'Break-Even Chart', icon: 'breakeven' }
      ].map(function (q) {
        return h('button', {
          type: 'button',
          className: 'quick-link',
          onClick: function () { navigate(q.tab); }
        },
          h('span', { className: 'quick-link-icon' }, FF.icon(q.icon, 18)),
          h('span', { text: q.label })
        );
      })
    );

    container.appendChild(h('div', { className: 'stack' },
      storageBanner,
      hero,
      stats,
      quickGrid,
      quickActions
    ));
  }

  function renderView(tabId) {
    var container = document.getElementById('view-' + tabId);
    if (!container) return;
    if (tabId === 'dashboard') {
      renderDashboard(container);
    } else if (FF.modules[tabId] && typeof FF.modules[tabId].render === 'function') {
      FF.modules[tabId].render(container);
    }
  }

  function buildTabBar() {
    var tabBar = document.getElementById('tabBar');
    FF.clear(tabBar);

    TABS.forEach(function (tab, idx) {
      var btn = h('button', {
        type: 'button',
        className: 'tab-btn',
        id: 'tab-' + tab.id,
        role: 'tab',
        'aria-selected': tab.id === activeTab ? 'true' : 'false',
        'aria-controls': 'view-' + tab.id,
        tabindex: tab.id === activeTab ? '0' : '-1',
        onClick: function () { navigate(tab.id); }
      },
        FF.icon(tab.icon, 17),
        h('span', { text: tab.label })
      );

      btn.addEventListener('keydown', function (e) {
        var nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = TABS.length - 1;
        else return;
        e.preventDefault();
        var nextTab = TABS[nextIdx];
        navigate(nextTab.id);
        var nextBtn = document.getElementById('tab-' + nextTab.id);
        if (nextBtn) nextBtn.focus();
      });

      tabBar.appendChild(btn);
    });
  }

  function navigate(tabId, skipHash) {
    var valid = TABS.some(function (t) { return t.id === tabId; });
    if (!valid) tabId = 'dashboard';
    activeTab = tabId;

    TABS.forEach(function (tab) {
      var btn = document.getElementById('tab-' + tab.id);
      var view = document.getElementById('view-' + tab.id);
      var active = tab.id === tabId;
      if (btn) {
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active && typeof btn.scrollIntoView === 'function') {
          try { btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (err) {}
        }
      }
      if (view) {
        view.hidden = !active;
      }
    });

    renderView(tabId);
    // Keep Summary up to date in DOM so printing from ANY tab always prints fresh data
    if (tabId !== 'summary') {
      renderView('summary');
    }

    if (!skipHash && window.location.hash !== '#' + tabId) {
      try {
        window.history.replaceState(null, '', '#' + tabId);
      } catch (err) {
        window.location.hash = tabId;
      }
    }
    window.scrollTo(0, 0);
  }

  function wireHeaderControls() {
    // Hydrate static icon placeholders inside header buttons
    document.querySelectorAll('[data-icon]').forEach(function (slot) {
      FF.clear(slot);
      slot.appendChild(FF.icon(slot.getAttribute('data-icon'), 16));
    });

    var brandLink = document.getElementById('brandLink');
    if (brandLink) {
      brandLink.addEventListener('click', function (e) {
        e.preventDefault();
        navigate('dashboard');
      });
    }

    document.getElementById('btnExport').addEventListener('click', function () {
      var fileName = FF.exportJSON();
      FF.showToast('Exported ' + fileName);
    });

    var fileInput = document.getElementById('importFile');
    document.getElementById('btnImport').addEventListener('click', function () {
      fileInput.value = '';
      fileInput.click();
    });

    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''));
          var result = FF.validateAndNormalizeState(parsed);
          if (!result.ok) {
            FF.showToast('Invalid JSON: ' + result.error, true);
            return;
          }
          FF.replaceState(result.state);
          FF.showToast('Imported plan from ' + file.name);
        } catch (err) {
          FF.showToast('Could not parse JSON file. Please select a valid export.', true);
        }
      };
      reader.onerror = function () {
        FF.showToast('Could not read the selected file.', true);
      };
      reader.readAsText(file);
    });

    document.getElementById('btnReset').addEventListener('click', function () {
      FF.confirmDialog({
        title: 'Reset to sample data?',
        message: 'This replaces all your current ideas, scores, stages, pricing, checklist notes, and distribution choice with the original FreshFlip sample plan.',
        confirmLabel: 'Reset data',
        danger: true,
        onConfirm: function () {
          FF.resetToSample();
          FF.showToast('Restored FreshFlip sample data');
        }
      });
    });

    document.getElementById('btnPrint').addEventListener('click', function () {
      renderView('summary');
      window.print();
    });

    // Always refresh printable summary right before print dialog opens
    window.addEventListener('beforeprint', function () {
      renderView('summary');
    });
  }

  function init() {
    // Ensure state is loaded immediately
    FF.getState();

    buildTabBar();
    wireHeaderControls();

    // Subscribe to state updates; avoid destroying active input focus on live typing
    FF.subscribe(function (_st, source) {
      var isLive = typeof source === 'string' && source.indexOf('-live') !== -1;
      if (!isLive) {
        renderView(activeTab);
      }
      if (activeTab !== 'summary') {
        renderView('summary');
      }
    });

    var hashTab = (window.location.hash || '').replace(/^#/, '');
    navigate(hashTab || 'dashboard', true);

    window.addEventListener('hashchange', function () {
      var next = (window.location.hash || '').replace(/^#/, '') || 'dashboard';
      if (next !== activeTab) {
        navigate(next, true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
