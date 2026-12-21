/* ==========================================================================
   FreshFlip — Break-Even Analysis & Interactive SVG Chart Module
   Shares inputs directly with Pricing Calculator so numbers stay consistent.
   Handles price ≤ variable cost cleanly with a clear warning.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var p = st.pricing;

    container.appendChild(h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Break-Even Chart' }),
        h('p', { className: 'view-lead', text: 'Break-even units = Fixed Costs ÷ (Selling Price − Variable Cost), rounded up. Inputs are shared with the Pricing Calculator.' })
      ),
      h('div', { className: 'view-actions' },
        h('span', { className: 'badge badge-neutral', text: 'Currency: ' + p.currency })
      )
    ));

    var chartSlot = h('div', { className: 'stack', id: 'beChartSlot' });

    function makeSharedInput(id, label, value, key) {
      var input = h('input', {
        type: 'number',
        id: id,
        className: 'input',
        min: 0,
        step: key === 'fixedCosts' ? 50 : 0.5,
        value: value
      });
      var err = h('span', { className: 'field-error', hidden: true });
      input.addEventListener('input', function () {
        var raw = input.value.trim();
        var num = Number(raw);
        if (raw === '' || !Number.isFinite(num) || num < 0) {
          input.classList.add('is-invalid');
          err.textContent = 'Enter 0 or a positive number.';
          err.hidden = false;
          return;
        }
        input.classList.remove('is-invalid');
        err.hidden = true;
        p[key] = num;
        FF.commit('breakeven-live');
        drawChart();
      });
      return h('div', { className: 'field' },
        h('label', { for: id, text: label }),
        h('div', { className: 'input-prefix-wrap' },
          h('span', { className: 'input-prefix', text: FF.CURRENCIES[p.currency].symbol.trim() }),
          input
        ),
        err
      );
    }

    var controlsCard = h('div', { className: 'card stack-sm' },
      h('h2', { text: 'Shared Cost & Price Inputs' }),
      h('div', { className: 'grid-3' },
        makeSharedInput('beFixed', 'Fixed costs', p.fixedCosts, 'fixedCosts'),
        makeSharedInput('beVariable', 'Unit variable cost', p.unitVariableCost, 'unitVariableCost'),
        makeSharedInput('bePrice', 'Selling price', p.sellingPrice, 'sellingPrice')
      )
    );

    function drawChart() {
      FF.clear(chartSlot);
      var m = FF.getBreakEvenMetrics(st);

      var kpiRow = h('div', { className: 'kpi-grid', style: 'grid-template-columns:repeat(auto-fit,minmax(145px,1fr));' },
        h('div', { className: 'kpi-box ' + (m.feasible ? 'kpi-box-accent' : '') },
          h('span', { className: 'kpi-label', text: 'Break-even units' }),
          h('span', { className: 'kpi-value', id: 'beUnitsValue', text: m.feasible ? FF.formatInt(m.units) + ' units' : 'Cannot break even' }),
          h('span', { className: 'kpi-sub', text: m.feasible ? 'Exact: ' + m.exactUnits.toFixed(2) + ' (rounded up)' : 'Price ≤ variable cost' })
        ),
        h('div', { className: 'kpi-box' },
          h('span', { className: 'kpi-label', text: 'Break-even revenue' }),
          h('span', { className: 'kpi-value', id: 'beRevenueValue', text: m.feasible ? FF.formatMoney(m.revenue, m.currency) : '—' }),
          h('span', { className: 'kpi-sub', text: m.feasible ? FF.formatInt(m.units) + ' × ' + FF.formatMoney(m.price, m.currency) : 'Fix price or cost first' })
        ),
        h('div', { className: 'kpi-box' },
          h('span', { className: 'kpi-label', text: 'Contribution / unit' }),
          h('span', { className: 'kpi-value', text: FF.formatMoney(m.contribution, m.currency) }),
          h('span', { className: 'kpi-sub', text: FF.formatMoney(m.price, m.currency) + ' − ' + FF.formatMoney(m.varCost, m.currency) })
        ),
        h('div', { className: 'kpi-box' },
          h('span', { className: 'kpi-label', text: 'Fixed costs' }),
          h('span', { className: 'kpi-value', text: FF.formatMoney(m.fixed, m.currency) }),
          h('span', { className: 'kpi-sub', text: 'Covered before profit starts' })
        )
      );

      chartSlot.appendChild(kpiRow);

      if (!m.feasible) {
        chartSlot.appendChild(h('div', { className: 'alert alert-danger', role: 'alert' },
          h('div', { className: 'stack-sm' },
            h('strong', { text: 'Break-even is impossible with the current price and cost.' }),
            h('span', {
              text: 'Your selling price (' + FF.formatMoney(m.price, m.currency) + ') must be greater than your unit variable cost (' + FF.formatMoney(m.varCost, m.currency) + '). Right now each unit contributes ' + FF.formatMoney(m.contribution, m.currency) + ', so fixed costs of ' + FF.formatMoney(m.fixed, m.currency) + ' can never be recovered.'
            })
          )
        ));
        return;
      }

      var built = FF.buildBreakEvenChartSVG(m, { compact: false });
      var tooltip = h('div', { className: 'chart-tooltip', hidden: true });
      var wrap = h('div', { className: 'chart-wrap' }, built.svg, tooltip);

      // Interactive hover/touch crosshair line
      var hoverLine = FF.svgEl('line', {
        x1: 0, y1: built.meta.pad.top, x2: 0, y2: built.meta.pad.top + built.meta.plotH,
        stroke: 'var(--text-subtle)', 'stroke-width': 1, 'stroke-dasharray': '3 3',
        visibility: 'hidden'
      });
      built.svg.appendChild(hoverLine);

      function handlePointer(evt) {
        var rect = built.svg.getBoundingClientRect();
        var clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
        var svgX = ((clientX - rect.left) / rect.width) * built.meta.width;
        var clampedX = Math.max(built.meta.pad.left, Math.min(built.meta.pad.left + built.meta.plotW, svgX));
        var ratio = (clampedX - built.meta.pad.left) / built.meta.plotW;
        var units = Math.round(ratio * built.meta.maxUnits);
        var rev = units * m.price;
        var totalCost = m.fixed + units * m.varCost;
        var profit = rev - totalCost;

        hoverLine.setAttribute('x1', String(clampedX));
        hoverLine.setAttribute('x2', String(clampedX));
        hoverLine.setAttribute('visibility', 'visible');

        FF.clear(tooltip);
        tooltip.appendChild(h('div', null, h('strong', { text: FF.formatInt(units) + ' units' })));
        tooltip.appendChild(h('div', { text: 'Revenue: ' + FF.formatMoney(rev, m.currency) }));
        tooltip.appendChild(h('div', { text: 'Total Cost: ' + FF.formatMoney(totalCost, m.currency) }));
        tooltip.appendChild(h('div', {
          text: (profit >= 0 ? 'Profit: +' : 'Loss: ') + FF.formatMoney(profit, m.currency),
          style: 'color:' + (profit >= 0 ? '#6ee7b7' : '#fca5a5') + ';font-weight:700;'
        }));
        tooltip.hidden = false;

        var leftPct = ((clampedX / built.meta.width) * 100);
        tooltip.style.top = '16px';
        if (leftPct > 58) {
          tooltip.style.left = 'auto';
          tooltip.style.right = '18px';
        } else {
          tooltip.style.right = 'auto';
          tooltip.style.left = Math.max(12, ((clientX - rect.left) + 14)) + 'px';
        }
      }

      built.svg.addEventListener('mousemove', handlePointer);
      built.svg.addEventListener('touchstart', handlePointer, { passive: true });
      built.svg.addEventListener('touchmove', handlePointer, { passive: true });
      built.svg.addEventListener('mouseleave', function () {
        hoverLine.setAttribute('visibility', 'hidden');
        tooltip.hidden = true;
      });

      var legend = h('div', { className: 'chart-legend' },
        h('span', { className: 'legend-item' }, h('span', { className: 'legend-swatch', style: 'background:var(--chart-revenue);' }), 'Total Revenue'),
        h('span', { className: 'legend-item' }, h('span', { className: 'legend-swatch', style: 'background:var(--chart-total);' }), 'Total Cost'),
        h('span', { className: 'legend-item' }, h('span', { className: 'legend-swatch legend-swatch-dashed' }), 'Fixed Cost'),
        h('span', { className: 'legend-item' }, h('span', { className: 'legend-box', style: 'background:var(--chart-loss);' }), 'Loss Zone'),
        h('span', { className: 'legend-item' }, h('span', { className: 'legend-box', style: 'background:var(--chart-profit);' }), 'Profit Zone')
      );

      wrap.appendChild(legend);
      chartSlot.appendChild(wrap);
      chartSlot.appendChild(h('p', {
        className: 'subtle',
        text: 'Tip: hover or drag across the chart to inspect revenue, total cost, and profit/loss at any unit volume.'
      }));
    }

    drawChart();
    container.appendChild(h('div', { className: 'stack' }, controlsCard, chartSlot));
  }

  FF.modules.breakeven = { render: render };
})();
