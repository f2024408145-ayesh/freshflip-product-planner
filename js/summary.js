/* ==========================================================================
   FreshFlip — Print-Friendly One-Page A4 Summary Module
   Combines all key outputs into a single executive sheet with a compact
   break-even SVG chart and a "Print / Save as PDF" button.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var sc = FF.getScorecardResults(st);
    var stageInfo = FF.getStageStats(st);
    var pricing = FF.getPricingMetrics(st);
    var be = FF.getBreakEvenMetrics(st);
    var chk = FF.getChecklistStats(st);
    var dist = FF.getDistributionMetrics(st);

    var top = sc.top;
    var generatedOn = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    container.appendChild(h('div', { className: 'view-header no-print' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'One-Page Summary' }),
        h('p', { className: 'view-lead', text: 'Executive snapshot formatted to fit cleanly onto exactly ONE A4 portrait page when printed or saved as PDF.' })
      ),
      h('div', { className: 'view-actions' },
        h('button', {
          type: 'button',
          className: 'btn btn-primary',
          id: 'btnSummaryPrint',
          onClick: function () { window.print(); }
        }, FF.icon('printer', 16), 'Print / Save as PDF')
      )
    ));

    // Competitor mini comparison bars
    var maxPrice = Math.max(pricing.myPrice, pricing.compPrice, 1);
    var priceBars = h('div', { className: 'comparison-bars mt-1' },
      h('div', { className: 'comp-bar-row' },
        h('div', { className: 'comp-bar-label' },
          h('span', { text: 'FreshFlip' }),
          h('strong', { className: 'num', text: FF.formatMoney(pricing.myPrice, pricing.currency) })
        ),
        h('div', { className: 'comp-bar-track' },
          h('div', { className: 'comp-bar-fill comp-bar-mine', style: 'width:' + Math.max(0, Math.min(100, (pricing.myPrice / maxPrice) * 100)).toFixed(1) + '%' })
        )
      ),
      h('div', { className: 'comp-bar-row' },
        h('div', { className: 'comp-bar-label' },
          h('span', { text: pricing.compName }),
          h('strong', { className: 'num', text: FF.formatMoney(pricing.compPrice, pricing.currency) })
        ),
        h('div', { className: 'comp-bar-track' },
          h('div', { className: 'comp-bar-fill comp-bar-them', style: 'width:' + Math.max(0, Math.min(100, (pricing.compPrice / maxPrice) * 100)).toFixed(1) + '%' })
        )
      )
    );

    // Compact stage bar
    var stageDots = h('div', { className: 'summary-stage-dots', 'aria-hidden': 'true' });
    stageInfo.stages.forEach(function (s) {
      var isCurrent = stageInfo.currentStage && stageInfo.currentStage.id === s.id;
      stageDots.appendChild(h('div', {
        className: 'summary-stage-dot' + (s.status === 'done' ? ' is-done' : (isCurrent ? ' is-current' : '')),
        title: s.name + ': ' + s.status
      }));
    });

    // Break-even mini chart
    var miniChartWrap = h('div', { className: 'summary-mini-chart' });
    if (be.feasible) {
      var built = FF.buildBreakEvenChartSVG(be, { compact: true });
      miniChartWrap.appendChild(built.svg);
    } else {
      miniChartWrap.appendChild(h('p', {
        className: 'muted',
        style: 'padding:12px;text-align:center;',
        text: 'Break-even chart unavailable: selling price must exceed unit variable cost.'
      }));
    }

    var sheet = h('article', { className: 'summary-sheet', id: 'printableSummary' },
      h('header', { className: 'summary-banner' },
        h('div', { className: 'summary-brand' },
          FF.svgEl('svg', { viewBox: '0 0 32 32', width: 34, height: 34, 'aria-hidden': 'true' }, [
            FF.svgEl('rect', { x: 1, y: 1, width: 30, height: 30, rx: 9, fill: '#0f8a55' }),
            FF.svgEl('circle', { cx: 15, cy: 17.5, r: 9, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4 }),
            FF.svgEl('path', { d: 'M15 12.5v5l3.2 2', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
            FF.svgEl('path', { d: 'M19.5 4.5c3.4.2 5.8 1.6 7 4-3 .6-5.4-.8-7-4z', fill: '#a7f3d0' })
          ]),
          h('div', null,
            h('div', { className: 'summary-title', text: (st.productName || 'FreshFlip') + ' — Product Plan Summary' }),
            h('div', { className: 'subtle', text: 'Innovation & Entrepreneurship · Assignment 2: Product Planning & Pricing Tool' })
          )
        ),
        h('div', { className: 'summary-meta' },
          h('div', null, h('strong', { text: 'Generated: ' }), generatedOn),
          h('div', { text: 'Currency: ' + pricing.currency + ' · ' + st.ideas.length + ' ideas evaluated' })
        )
      ),

      h('div', { className: 'summary-grid' },
        // Top-Ranked Idea
        h('section', { className: 'summary-box' },
          h('h3', { text: 'Top-Ranked Idea (Weighted Scorecard)' }),
          top ? h('div', { className: 'flex-wrap justify-between' },
            h('strong', { style: 'font-size:1.02rem;', text: top.idea.title }),
            h('span', { className: 'badge badge-' + top.decision, text: top.score.toFixed(1) + ' / 100 · ' + top.decisionLabel })
          ) : h('p', { className: 'muted', text: 'No ideas added yet.' }),
          top && top.idea.description ? h('p', { className: 'muted', style: 'font-size:0.82rem;', text: top.idea.description }) : null,
          top && top.idea.targetCustomer ? h('p', { className: 'subtle', style: 'font-size:0.8rem;' },
            h('strong', { text: 'Target: ' }), top.idea.targetCustomer
          ) : null
        ),

        // NPD Stage Tracker
        h('section', { className: 'summary-box' },
          h('h3', { text: 'NPD Stage Progress' }),
          h('div', { className: 'flex-wrap justify-between' },
            h('strong', { text: stageInfo.currentStage ? stageInfo.currentStage.name : '—' }),
            h('span', { className: 'badge badge-navy', text: stageInfo.pctComplete + '% Complete' })
          ),
          h('dl', { className: 'summary-kv' },
            h('dt', { text: 'Completed stages' }),
            h('dd', { text: stageInfo.doneCount + ' of ' + stageInfo.totalCount }),
            h('dt', { text: 'Target date' }),
            h('dd', { text: stageInfo.currentStage && stageInfo.currentStage.targetDate ? FF.formatDate(stageInfo.currentStage.targetDate) : 'Not set' })
          ),
          h('div', { className: 'progress-track' },
            h('div', { className: 'progress-fill', style: 'width:' + stageInfo.pctComplete + '%' })
          ),
          stageDots
        ),

        // Pricing & Competitor Comparison
        h('section', { className: 'summary-box' },
          h('h3', { text: 'Pricing & Competitor Comparison' }),
          h('dl', { className: 'summary-kv' },
            h('dt', { text: 'Selling price' }),
            h('dd', { text: FF.formatMoney(pricing.myPrice, pricing.currency) }),
            h('dt', { text: 'Unit variable cost' }),
            h('dd', { text: FF.formatMoney(pricing.varCost, pricing.currency) }),
            h('dt', { text: 'Unit margin' }),
            h('dd', { text: FF.formatMoney(pricing.unitMargin, pricing.currency) + (pricing.unitMarginPct !== null ? ' (' + FF.formatPct(pricing.unitMarginPct) + ')' : '') }),
            h('dt', { text: 'Cost-plus target (' + pricing.desiredMargin + '%)' }),
            h('dd', { text: pricing.suggestedPrice !== null ? FF.formatMoney(pricing.suggestedPrice, pricing.currency) : '—' }),
            h('dt', { text: 'Position vs. ' + pricing.compName }),
            h('dd', { text: pricing.positioning + (pricing.diffPct !== null ? ' (' + (pricing.diffAmount >= 0 ? '+' : '') + FF.formatMoney(pricing.diffAmount, pricing.currency) + ')' : '') })
          ),
          priceBars
        ),

        // Break-Even Analysis
        h('section', { className: 'summary-box' },
          h('h3', { text: 'Break-Even Analysis' }),
          h('dl', { className: 'summary-kv' },
            h('dt', { text: 'Fixed launch costs' }),
            h('dd', { text: FF.formatMoney(be.fixed, be.currency) }),
            h('dt', { text: 'Contribution / unit' }),
            h('dd', { text: FF.formatMoney(be.contribution, be.currency) }),
            h('dt', { text: 'Break-even units' }),
            h('dd', { text: be.feasible ? FF.formatInt(be.units) + ' units' : 'N/A (Price ≤ Cost)' }),
            h('dt', { text: 'Break-even revenue' }),
            h('dd', { text: be.feasible ? FF.formatMoney(be.revenue, be.currency) : '—' })
          ),
          miniChartWrap
        ),

        // Checklist Completion
        h('section', { className: 'summary-box' },
          h('h3', { text: 'Pricing Factors Checklist' }),
          h('dl', { className: 'summary-kv' },
            h('dt', { text: 'Internal factors' }),
            h('dd', { text: chk.internalDone + ' of ' + chk.internalTotal + ' considered' }),
            h('dt', { text: 'External factors' }),
            h('dd', { text: chk.externalDone + ' of ' + chk.externalTotal + ' considered' }),
            h('dt', { text: 'Overall completion' }),
            h('dd', { text: chk.totalDone + ' of ' + chk.totalCount + ' (' + chk.pct + '%)' })
          ),
          h('div', { className: 'progress-track' },
            h('div', { className: 'progress-fill progress-fill-green', style: 'width:' + chk.pct + '%' })
          )
        ),

        // Distribution Channel
        h('section', { className: 'summary-box' },
          h('h3', { text: 'Chosen Distribution Channel' }),
          h('div', { className: 'flex-wrap justify-between' },
            h('strong', { text: dist.chosen.label }),
            h('span', { className: 'badge badge-go', text: FF.formatMoney(dist.chosen.marginAmt, dist.currency) + ' margin/unit' })
          ),
          h('dl', { className: 'summary-kv' },
            h('dt', { text: 'Net revenue / unit' }),
            h('dd', { text: FF.formatMoney(dist.chosen.netPrice, dist.currency) }),
            h('dt', { text: 'Reseller discount' }),
            h('dd', { text: dist.discountPct + '%' })
          ),
          st.distribution.justification ? h('p', { className: 'muted', style: 'font-size:0.8rem;', text: st.distribution.justification }) : null
        )
      ),

      h('footer', { className: 'summary-footer' },
        h('span', { text: 'FreshFlip · Product Planning & Pricing Tool (offline browser app)' }),
        h('span', { text: 'Top idea score: ' + (top ? top.score.toFixed(1) + '/100' : '—') + ' · Weights total: ' + (Math.round(sc.totalWeight * 10) / 10) + '%' })
      )
    );

    container.appendChild(sheet);
  }

  FF.modules.summary = { render: render };
})();
