/* ==========================================================================
   FreshFlip — Distribution Picker Module
   Direct / Indirect / Dual selectable cards with pros, cons, FreshFlip
   examples, justification note, and estimated margin impact calculator.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  var CHANNELS = [
    {
      key: 'direct',
      title: 'Direct Channel',
      subtitle: 'Own website & direct store',
      description: 'Sell FreshFlip straight to students, professionals, and families through our own e-commerce site, Instagram/WhatsApp shop, and campus pop-up stalls.',
      pros: [
        'Keep 100% of the selling price and highest unit margin',
        'Own customer relationships and gather direct feedback',
        'Full control over bundling, promos, and brand story'
      ],
      cons: [
        'Higher marketing effort to build initial traffic and trust',
        'Team handles individual order packing, shipping, and support',
        'Slower offline discovery by everyday grocery shoppers'
      ],
      examples: 'FreshFlip.shop store, campus kiosk, direct Instagram DMs, starter 3-pack subscriptions.'
    },
    {
      key: 'indirect',
      title: 'Indirect Channel',
      subtitle: 'Retailers & online marketplaces',
      description: 'Distribute through kitchenware retailers, supermarkets, and third-party marketplaces where target shoppers already browse home goods.',
      pros: [
        'Immediate reach and built-in shopper foot traffic',
        'Higher credibility from trusted retail store shelves',
        'Bulk shipments simplify order fulfillment logistics'
      ],
      cons: [
        'Retailer discount or marketplace fee reduces margin per unit',
        'Less direct access to buyer emails and usage feedback',
        'Shelf-space competition with established lid brands'
      ],
      examples: 'Local kitchenware stores, Daraz/Amazon listings, eco-living boutiques, supermarket home aisles.'
    },
    {
      key: 'dual',
      title: 'Dual Channel',
      subtitle: 'Both direct & indirect',
      description: 'Combine our own online store for high-margin bundles with selected retail and marketplace partners for wide discovery and credibility.',
      pros: [
        'Blends strong direct margins with broader retail reach',
        'Diversifies sales risk across multiple customer touchpoints',
        'Retail shoppers can later reorder refills or packs directly'
      ],
      cons: [
        'Needs careful price parity so direct and retail do not clash',
        'More inventory coordination across own stock and partners',
        'Slightly higher operational complexity for a small team'
      ],
      examples: 'Direct FreshFlip store for 3-packs + 3 local kitchenware shops & one marketplace listing for singles.'
    }
  ];

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var d = st.distribution;

    container.appendChild(h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Distribution Picker' }),
        h('p', { className: 'view-lead', text: 'Choose how FreshFlip reaches customers and compare how wholesale discounts affect your estimated net margin per unit.' })
      )
    ));

    var cardsGrid = h('div', { className: 'grid-3', role: 'radiogroup', 'aria-label': 'Distribution channel' });
    var impactBody = h('div', { id: 'distImpactBody' });
    var cardEls = {};

    CHANNELS.forEach(function (ch) {
      var isSelected = d.selected === ch.key;
      var cardBtn = h('button', {
        type: 'button',
        className: 'channel-card' + (isSelected ? ' is-selected' : ''),
        role: 'radio',
        'aria-checked': isSelected ? 'true' : 'false',
        dataset: { channel: ch.key },
        onClick: function () {
          d.selected = ch.key;
          FF.commit('distribution-live');
          syncSelection();
          renderImpact();
        }
      },
        h('div', { className: 'channel-head' },
          h('div', null,
            h('h2', { text: ch.title }),
            h('div', { className: 'subtle', text: ch.subtitle })
          ),
          h('span', { className: 'radio-mark', 'aria-hidden': 'true' })
        ),
        h('p', { className: 'muted', style: 'font-size:0.88rem;', text: ch.description }),
        h('div', { className: 'channel-lists' },
          h('div', null,
            h('strong', { style: 'color:var(--green);font-size:0.8rem;', text: 'Pros' }),
            h('ul', null, ch.pros.map(function (p) { return h('li', { text: p }); }))
          ),
          h('div', null,
            h('strong', { style: 'color:var(--red-ink);font-size:0.8rem;', text: 'Cons' }),
            h('ul', null, ch.cons.map(function (c) { return h('li', { text: c }); }))
          )
        ),
        h('div', { className: 'channel-examples' },
          h('strong', { text: 'FreshFlip examples: ' }),
          ch.examples
        )
      );
      cardEls[ch.key] = cardBtn;
      cardsGrid.appendChild(cardBtn);
    });

    function syncSelection() {
      CHANNELS.forEach(function (ch) {
        var el = cardEls[ch.key];
        var sel = d.selected === ch.key;
        el.classList.toggle('is-selected', sel);
        el.setAttribute('aria-checked', sel ? 'true' : 'false');
      });
    }

    var discountInput = h('input', {
      type: 'number',
      id: 'distResellerDiscount',
      className: 'input',
      min: 0,
      max: 80,
      step: 1,
      value: d.resellerDiscountPct
    });

    var shareInput = h('input', {
      type: 'range',
      id: 'distDirectShare',
      className: 'range-input',
      min: 0,
      max: 100,
      step: 5,
      value: d.dualDirectSharePct
    });
    var shareLabel = h('strong', { className: 'mono', text: d.dualDirectSharePct + '% Direct / ' + (100 - d.dualDirectSharePct) + '% Indirect' });

    discountInput.addEventListener('input', function () {
      var val = Number(discountInput.value);
      if (!Number.isFinite(val)) return;
      d.resellerDiscountPct = Math.max(0, Math.min(80, val));
      FF.commit('distribution-live');
      renderImpact();
    });

    shareInput.addEventListener('input', function () {
      d.dualDirectSharePct = Number(shareInput.value);
      shareLabel.textContent = d.dualDirectSharePct + '% Direct / ' + (100 - d.dualDirectSharePct) + '% Indirect';
      FF.commit('distribution-live');
      renderImpact();
    });

    var justificationInput = h('textarea', {
      id: 'distJustification',
      className: 'textarea',
      maxlength: 1000,
      placeholder: 'Explain why this distribution strategy fits FreshFlip and its target customers...'
    }, d.justification || '');

    justificationInput.addEventListener('input', function () {
      d.justification = justificationInput.value;
      FF.commit('distribution-live');
    });

    function renderImpact() {
      FF.clear(impactBody);
      var m = FF.getDistributionMetrics(st);
      var tbody = h('tbody');

      m.channels.forEach(function (ch) {
        var isNeg = ch.marginAmt <= 0;
        tbody.appendChild(h('tr', { className: ch.isSelected ? 'is-rank-1' : '' },
          h('td', null,
            h('strong', { text: ch.label }),
            ch.isSelected ? h('span', { className: 'badge badge-go', style: 'margin-left:8px;', text: 'Chosen' }) : null
          ),
          h('td', { className: 'num text-right', text: FF.formatMoney(ch.netPrice, m.currency) }),
          h('td', { className: 'num text-right', text: FF.formatMoney(m.varCost, m.currency) }),
          h('td', { className: 'num text-right' },
            h('strong', {
              style: isNeg ? 'color:var(--red-ink);' : 'color:var(--green-ink);',
              text: FF.formatMoney(ch.marginAmt, m.currency)
            })
          ),
          h('td', { className: 'num text-right', text: ch.marginPct !== null ? FF.formatPct(ch.marginPct) : '—' })
        ));
      });

      impactBody.appendChild(h('div', { className: 'table-scroll' },
        h('table', { className: 'data-table' },
          h('thead', null,
            h('tr', null,
              h('th', { text: 'Channel' }),
              h('th', { className: 'text-right', text: 'Net Revenue / Unit' }),
              h('th', { className: 'text-right', text: 'Variable Cost' }),
              h('th', { className: 'text-right', text: 'Est. Margin / Unit' }),
              h('th', { className: 'text-right', text: 'Margin %' })
            )
          ),
          tbody
        )
      ));

      var chosen = m.chosen;
      var diffFromDirect = m.price - chosen.netPrice;
      impactBody.appendChild(h('div', { className: 'interpretation-box mt-2' },
        h('strong', { text: 'Estimated impact for ' + chosen.label + ': ' }),
        h('span', {
          text: 'At a selling price of ' + FF.formatMoney(m.price, m.currency) + ' and a ' + m.discountPct + '% reseller discount, you keep ' + FF.formatMoney(chosen.marginAmt, m.currency) + ' per unit (' + (chosen.marginPct !== null ? FF.formatPct(chosen.marginPct) : '—') + ')' + (diffFromDirect > 0.005 ? ', which is ' + FF.formatMoney(diffFromDirect, m.currency) + ' less per unit than pure direct sales.' : ' — full retail margin preserved.')
        })
      ));
    }

    renderImpact();

    var impactCard = h('div', { className: 'card stack-sm' },
      h('h2', { text: 'Estimated Margin Impact' }),
      h('div', { className: 'field-row' },
        h('div', { className: 'field' },
          h('label', { for: 'distResellerDiscount', text: 'Reseller / marketplace discount (%)' }),
          h('div', { className: 'input-prefix-wrap has-suffix' },
            discountInput,
            h('span', { className: 'input-suffix', text: '%' })
          ),
          h('span', { className: 'field-hint', text: 'Typical retail margin or marketplace fee: 20%–35%.' })
        ),
        h('div', { className: 'field' },
          h('label', { for: 'distDirectShare', text: 'Dual channel sales mix' }),
          shareInput,
          shareLabel
        )
      ),
      impactBody
    );

    var noteCard = h('div', { className: 'card stack-sm' },
      h('label', { for: 'distJustification', style: 'font-size:1rem;font-weight:700;', text: 'Channel Justification Note' }),
      h('p', { className: 'card-subtitle', text: 'Document why your chosen channel works best for FreshFlip at launch.' }),
      justificationInput
    );

    container.appendChild(h('div', { className: 'stack' }, cardsGrid, impactCard, noteCard));
  }

  FF.modules.distribution = { render: render };
})();
