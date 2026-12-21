/* ==========================================================================
   FreshFlip — Pricing Calculator Module
   Shares cost/price inputs with Break-Even & Distribution so numbers always
   stay consistent. Prevents negative values and divide-by-zero errors.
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
        h('h1', { text: 'Pricing Calculator' }),
        h('p', { className: 'view-lead', text: 'Model unit margin, cost-plus suggested price, and how FreshFlip compares against a competitor. Inputs stay synced with Break-Even and Distribution.' })
      )
    ));

    var outputCard = h('div', { className: 'stack', id: 'pricingOutputWrap' });

    function makeNumericField(id, label, value, opts, onValid) {
      opts = opts || {};
      var prefix = opts.prefix ? h('span', { className: 'input-prefix', text: opts.prefix }) : null;
      var suffix = opts.suffix ? h('span', { className: 'input-suffix', text: opts.suffix }) : null;
      var input = h('input', {
        type: 'number',
        id: id,
        className: 'input',
        min: opts.min !== undefined ? opts.min : 0,
        max: opts.max !== undefined ? opts.max : undefined,
        step: opts.step !== undefined ? opts.step : 'any',
        value: value
      });
      var err = h('span', { className: 'field-error', hidden: true });

      input.addEventListener('input', function () {
        var raw = input.value.trim();
        var num = Number(raw);
        if (raw === '' || !Number.isFinite(num)) {
          input.classList.add('is-invalid');
          err.textContent = 'Enter a valid number.';
          err.hidden = false;
          return;
        }
        if (num < (opts.min !== undefined ? opts.min : 0)) {
          input.classList.add('is-invalid');
          err.textContent = 'Cannot be negative.';
          err.hidden = false;
          return;
        }
        if (opts.max !== undefined && num > opts.max) {
          input.classList.add('is-invalid');
          err.textContent = 'Must be ' + opts.max + ' or less.';
          err.hidden = false;
          return;
        }
        input.classList.remove('is-invalid');
        err.hidden = true;
        onValid(num);
        FF.commit('pricing-live');
        updateOutputs();
      });

      var wrap = (prefix || suffix)
        ? h('div', { className: 'input-prefix-wrap' + (suffix ? ' has-suffix' : '') }, prefix, input, suffix)
        : input;

      return {
        node: h('div', { className: 'field' },
          h('label', { for: id, text: label }),
          wrap,
          opts.hint ? h('span', { className: 'field-hint', text: opts.hint }) : null,
          err
        ),
        prefixEl: prefix
      };
    }

    var curSelect = h('select', { id: 'pricingCurrency', className: 'select' },
      Object.keys(FF.CURRENCIES).map(function (code) {
        return h('option', { value: code, selected: p.currency === code, text: FF.CURRENCIES[code].label });
      })
    );

    var curSymbol = FF.CURRENCIES[p.currency].symbol.trim();
    var varCostF = makeNumericField('priceVarCost', 'Unit variable cost', p.unitVariableCost, { prefix: curSymbol, min: 0, step: 0.1, hint: 'Silicone lid, indicator strip, packaging & direct unit cost.' }, function (v) { p.unitVariableCost = v; });
    var fixedF = makeNumericField('priceFixedCosts', 'Fixed launch costs', p.fixedCosts, { prefix: curSymbol, min: 0, step: 50, hint: 'Tooling, mold, branding, website & initial marketing.' }, function (v) { p.fixedCosts = v; });
    var sellF = makeNumericField('priceSelling', 'My selling price', p.sellingPrice, { prefix: curSymbol, min: 0, step: 0.5, hint: 'Planned retail selling price per FreshFlip lid.' }, function (v) { p.sellingPrice = v; });
    var compPriceF = makeNumericField('priceCompPrice', 'Competitor price', p.competitorPrice, { prefix: curSymbol, min: 0, step: 0.5 }, function (v) { p.competitorPrice = v; });
    var marginF = makeNumericField('priceDesiredMargin', 'Desired profit margin', p.desiredMarginPct, { suffix: '%', min: 0, max: 95, step: 1, hint: 'Used to compute cost-plus suggested price = Cost ÷ (1 − Margin).' }, function (v) { p.desiredMarginPct = v; });

    var compNameInput = h('input', {
      type: 'text',
      id: 'priceCompName',
      className: 'input',
      maxlength: 100,
      placeholder: 'e.g. LockFresh Snap Lid',
      value: p.competitorName || ''
    });

    compNameInput.addEventListener('input', function () {
      p.competitorName = compNameInput.value;
      FF.commit('pricing-live');
      updateOutputs();
    });

    curSelect.addEventListener('change', function () {
      p.currency = curSelect.value;
      var sym = FF.CURRENCIES[p.currency].symbol.trim();
      [varCostF, fixedF, sellF, compPriceF].forEach(function (f) {
        if (f.prefixEl) f.prefixEl.textContent = sym;
      });
      FF.commit('pricing-live');
      updateOutputs();
    });

    var formCard = h('div', { className: 'card stack-sm' },
      h('h2', { text: 'Inputs' }),
      h('div', { className: 'field' },
        h('label', { for: 'pricingCurrency', text: 'Currency' }),
        curSelect
      ),
      varCostF.node,
      fixedF.node,
      sellF.node,
      marginF.node,
      h('hr', { style: 'border:0;border-top:1px solid var(--border);margin:4px 0;' }),
      h('div', { className: 'field' },
        h('label', { for: 'priceCompName', text: 'Competitor name' }),
        compNameInput
      ),
      compPriceF.node
    );

    function updateOutputs() {
      FF.clear(outputCard);
      var m = FF.getPricingMetrics(st);
      var be = FF.getBreakEvenMetrics(st);

      var alerts = null;
      if (m.myPrice > 0 && m.unitMargin <= 0) {
        alerts = h('div', { className: 'alert alert-danger', role: 'alert' },
          h('strong', { text: 'Negative or zero unit margin: ' }),
          h('span', { text: 'Your selling price must be higher than unit variable cost (' + FF.formatMoney(m.varCost, m.currency) + ') to earn money per unit.' })
        );
      }

      var kpis = h('div', { className: 'card stack-sm' },
        h('div', { className: 'card-header' },
          h('h2', { text: 'Pricing Summary' }),
          h('span', { className: 'badge badge-' + m.posBadge, text: m.positioning })
        ),
        alerts,
        h('div', { className: 'kpi-grid' },
          h('div', { className: 'kpi-box ' + (m.unitMargin > 0 ? 'kpi-box-accent' : '') },
            h('span', { className: 'kpi-label', text: 'Unit margin' }),
            h('span', { className: 'kpi-value', text: FF.formatMoney(m.unitMargin, m.currency) }),
            h('span', { className: 'kpi-sub', text: m.unitMarginPct !== null ? FF.formatPct(m.unitMarginPct) + ' of selling price' : 'Enter price > 0' })
          ),
          h('div', { className: 'kpi-box' },
            h('span', { className: 'kpi-label', text: 'Cost-plus suggested' }),
            h('span', { className: 'kpi-value', text: m.suggestedPrice !== null ? FF.formatMoney(m.suggestedPrice, m.currency) : '—' }),
            h('span', { className: 'kpi-sub', text: 'For ' + m.desiredMargin + '% desired margin' })
          ),
          h('div', { className: 'kpi-box' },
            h('span', { className: 'kpi-label', text: 'Vs. ' + m.compName }),
            h('span', {
              className: 'kpi-value',
              text: (m.diffAmount > 0 ? '+' : '') + FF.formatMoney(m.diffAmount, m.currency)
            }),
            h('span', {
              className: 'kpi-sub',
              text: m.diffPct !== null ? ((m.diffPct > 0 ? '+' : '') + FF.formatPct(m.diffPct) + ' difference') : 'Enter competitor price > 0'
            })
          ),
          h('div', { className: 'kpi-box' },
            h('span', { className: 'kpi-label', text: 'Break-even units' }),
            h('span', { className: 'kpi-value', text: be.feasible ? FF.formatInt(be.units) + ' units' : 'N/A' }),
            h('span', { className: 'kpi-sub', text: be.feasible ? FF.formatMoney(be.revenue, m.currency) + ' revenue' : 'Price ≤ variable cost' })
          )
        )
      );

      // Bar comparison
      var maxBar = Math.max(m.myPrice, m.compPrice, m.suggestedPrice || 0, 1);
      var bars = h('div', { className: 'card stack-sm' },
        h('h2', { text: 'Price Comparison' }),
        h('div', { className: 'comparison-bars' },
          h('div', { className: 'comp-bar-row' },
            h('div', { className: 'comp-bar-label' },
              h('span', { text: 'FreshFlip (Your price)' }),
              h('strong', { className: 'num', text: FF.formatMoney(m.myPrice, m.currency) })
            ),
            h('div', { className: 'comp-bar-track' },
              h('div', {
                className: 'comp-bar-fill comp-bar-mine',
                style: 'width:' + Math.max(0, Math.min(100, (m.myPrice / maxBar) * 100)).toFixed(1) + '%'
              })
            )
          ),
          h('div', { className: 'comp-bar-row' },
            h('div', { className: 'comp-bar-label' },
              h('span', { text: m.compName + ' (Competitor)' }),
              h('strong', { className: 'num', text: FF.formatMoney(m.compPrice, m.currency) })
            ),
            h('div', { className: 'comp-bar-track' },
              h('div', {
                className: 'comp-bar-fill comp-bar-them',
                style: 'width:' + Math.max(0, Math.min(100, (m.compPrice / maxBar) * 100)).toFixed(1) + '%'
              })
            )
          ),
          m.suggestedPrice !== null ? h('div', { className: 'comp-bar-row' },
            h('div', { className: 'comp-bar-label' },
              h('span', { text: 'Cost-plus target (' + m.desiredMargin + '% margin)' }),
              h('strong', { className: 'num', text: FF.formatMoney(m.suggestedPrice, m.currency) })
            ),
            h('div', { className: 'comp-bar-track' },
              h('div', {
                className: 'comp-bar-fill',
                style: 'background:var(--amber);width:' + Math.max(0, Math.min(100, (m.suggestedPrice / maxBar) * 100)).toFixed(1) + '%'
              })
            )
          ) : null
        ),
        h('div', { className: 'interpretation-box' },
          h('strong', { text: 'Interpretation: ' }),
          h('span', { text: m.interpretation })
        )
      );

      outputCard.appendChild(kpis);
      outputCard.appendChild(bars);
    }

    updateOutputs();
    container.appendChild(h('div', { className: 'grid-2-uneven' }, formCard, outputCard));
  }

  FF.modules.pricing = { render: render };
})();
