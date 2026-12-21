/* ==========================================================================
   FreshFlip — State, Storage, Sample Data, Calculations & Safe DOM Helpers
   Uses plain scripts + window.FreshFlip namespace so the app works reliably
   both via file:// (double-click index.html) and on GitHub Pages.
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'freshflip_product_planner_v1';
  var SCHEMA_VERSION = 1;

  var CURRENCIES = {
    USD: { code: 'USD', symbol: '$', label: 'USD ($)', decimals: 2 },
    PKR: { code: 'PKR', symbol: 'Rs ', label: 'PKR (Rs)', decimals: 0 },
    EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', decimals: 2 },
    GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', decimals: 2 }
  };

  var STAGE_DEFINITIONS = [
    {
      id: 'idea-generation',
      name: 'Idea Generation',
      description: 'Gather original product concepts by observing everyday pain points, food waste habits, and customer feedback.'
    },
    {
      id: 'screening',
      name: 'Screening',
      description: 'Score and rank ideas with weighted criteria to eliminate weak concepts early and focus on the strongest winner.'
    },
    {
      id: 'concept-development',
      name: 'Concept Development',
      description: 'Turn the top idea into a clear value proposition, target segment profile, and early lid sketches or mock-ups.'
    },
    {
      id: 'commercial-feasibility',
      name: 'Commercial Feasibility',
      description: 'Validate unit costs, pricing strategy, competitor benchmarks, break-even volume, and distribution margins.'
    },
    {
      id: 'product-development',
      name: 'Product Development',
      description: 'Build working FreshFlip prototypes, test food-safe silicone seals, calibrate the freshness dial/indicator, and finalize BOM.'
    },
    {
      id: 'test-marketing',
      name: 'Test Marketing',
      description: 'Pilot 200–300 lids with students, office workers, and small families to measure durability, repeat interest, and willingness to pay.'
    },
    {
      id: 'commercialization',
      name: 'Commercialization',
      description: 'Start small-batch production, publish the direct web store, onboard retail partners, and execute the launch campaign.'
    }
  ];

  var DEFAULT_CRITERIA = [
    { id: 'market-size', name: 'Market Size', weight: 25, hint: 'Size and growth of target customer demand' },
    { id: 'profit-potential', name: 'Profit Potential', weight: 20, hint: 'Expected gross margin and repeat purchase revenue' },
    { id: 'technical-feasibility', name: 'Technical Feasibility', weight: 15, hint: 'Ease of prototyping and manufacturing reliably' },
    { id: 'differentiation', name: 'Differentiation', weight: 15, hint: 'How clearly it stands out from existing solutions' },
    { id: 'capability-fit', name: 'Fit with Our Capabilities', weight: 15, hint: 'Alignment with team skills, budget, and partners' },
    { id: 'time-to-market', name: 'Time to Market', weight: 10, hint: 'Speed from concept approval to first paid sales' }
  ];

  var DEFAULT_CHECKLIST_INTERNAL = [
    { id: 'int-obj-1', category: 'Marketing Objectives', title: 'Define primary launch objective', detail: 'Decide whether pricing optimizes trial/market share, survival, or early profit.', checked: true, note: 'Drive first-year adoption with fair value-based pricing.' },
    { id: 'int-obj-2', category: 'Marketing Objectives', title: 'Set target payback period', detail: 'Confirm how many months or units are acceptable to recover fixed launch costs.', checked: true, note: 'Aim to break even within 4 months (~834 units).' },
    { id: 'int-obj-3', category: 'Marketing Objectives', title: 'Align with sustainability brand positioning', detail: 'Ensure price reflects a durable, food-waste-reducing product rather than disposable plastics.', checked: true, note: 'Bundle 3-packs to reinforce long-term savings.' },
    { id: 'int-mix-1', category: 'Marketing-Mix Strategy', title: 'Coordinate price with product features', detail: 'Match price tier to dishwasher-safe silicone, dial accuracy, and color-changing indicator.', checked: true, note: 'Two-size universal fit justifies slight premium over plain lids.' },
    { id: 'int-mix-2', category: 'Marketing-Mix Strategy', title: 'Plan launch promotion discounts', detail: 'Budget introductory promos (e.g. student discount) without eroding perceived value.', checked: true, note: '10% campus launch code instead of permanent price cut.' },
    { id: 'int-mix-3', category: 'Marketing-Mix Strategy', title: 'Reserve margin for packaging & channel', detail: 'Ensure box/label design and retail wholesale discounts fit inside the target selling price.', checked: false, note: '' },
    { id: 'int-cost-1', category: 'Costs', title: 'Itemize all unit variable costs', detail: 'Include silicone/PP shell, indicator insert, assembly, packaging, and direct fulfillment.', checked: true, note: 'Estimated at $4.00/unit at 1,000-unit MOQ.' },
    { id: 'int-cost-2', category: 'Costs', title: 'Estimate fixed launch overhead', detail: 'Include mold tooling, testing, branding, website setup, and initial marketing spend.', checked: true, note: 'Tooling + initial launch budget = $5,000.' },
    { id: 'int-cost-3', category: 'Costs', title: 'Check price floor for zero loss', detail: 'Verify selling price strictly exceeds variable cost with buffer for returns/defects.', checked: true, note: 'Minimum floor ~$5.00 before overhead.' },
    { id: 'int-org-1', category: 'Organizational Considerations', title: 'Assign final pricing approval owner', detail: 'Clarify who approves discounts, wholesale quotes, and seasonal price changes.', checked: false, note: '' },
    { id: 'int-org-2', category: 'Organizational Considerations', title: 'Confirm team support for warranty claims', detail: 'Plan replacements for defective timers or seals inside unit margin assumptions.', checked: false, note: '' },
    { id: 'int-org-3', category: 'Organizational Considerations', title: 'Schedule post-launch price review', detail: 'Revisit pricing after 90 days of sales and customer feedback.', checked: false, note: '' }
  ];

  var DEFAULT_CHECKLIST_EXTERNAL = [
    { id: 'ext-mkt-1', category: 'Market and Demand', title: 'Measure customer willingness to pay', detail: 'Survey students, professionals, and small families on acceptable price ranges.', checked: true, note: 'Most surveyed students favored $8–$12 per smart lid.' },
    { id: 'ext-mkt-2', category: 'Market and Demand', title: 'Assess price sensitivity (elasticity)', detail: 'Check whether small price increases drop demand sharply or if uniqueness protects volume.', checked: true, note: 'Moderate sensitivity; multi-pack savings improve conversion.' },
    { id: 'ext-mkt-3', category: 'Market and Demand', title: 'Quantify value of reduced food waste', detail: 'Translate avoided spoiled groceries into a payback story customers understand.', checked: true, note: 'Saving 1 spoiled meal per month pays back the lid quickly.' },
    { id: 'ext-comp-1', category: 'Competitors’ Costs, Prices & Offers', title: 'Benchmark closest competitor prices', detail: 'Compare against standard airtight lids, date-dial containers, and vacuum sets.', checked: true, note: 'LockFresh Snap Lid retails around $12; basic lids $4–$6.' },
    { id: 'ext-comp-2', category: 'Competitors’ Costs, Prices & Offers', title: 'Compare competitor features & quality', detail: 'Note whether rivals offer color-changing freshness indicators or universal fit.', checked: true, note: 'Most rivals only offer static date dials, no visual urgency cue.' },
    { id: 'ext-comp-3', category: 'Competitors’ Costs, Prices & Offers', title: 'Anticipate competitor price reaction', detail: 'Consider whether incumbents might bundle discounts if FreshFlip gains traction.', checked: false, note: '' },
    { id: 'ext-econ-1', category: 'Economy', title: 'Account for inflation & material swings', detail: 'Monitor silicone, resin, and packaging cost fluctuations before locking prices.', checked: false, note: '' },
    { id: 'ext-econ-2', category: 'Economy', title: 'Factor in household budget pressure', detail: 'Emphasize money-saving benefits during periods of higher grocery prices.', checked: true, note: 'Grocery inflation strengthens the "stop wasting food" pitch.' },
    { id: 'ext-res-1', category: 'Resellers / Channel Partners', title: 'Validate retailer margin requirements', detail: 'Confirm typical wholesale discount (20–35%) or marketplace referral fee.', checked: true, note: 'Local kitchen stores requested 25% off MSRP.' },
    { id: 'ext-res-2', category: 'Resellers / Channel Partners', title: 'Include shipping & marketplace fees', detail: 'Estimate courier cost, COD fees, and fulfillment handling per order.', checked: false, note: '' },
    { id: 'ext-gov-1', category: 'Government Regulations', title: 'Verify food-contact safety compliance', detail: 'Confirm BPA-free / FDA or equivalent food-safe silicone certification requirements.', checked: false, note: 'Request supplier food-grade test certificate before pilot.' },
    { id: 'ext-gov-2', category: 'Government Regulations', title: 'Include sales tax / VAT & labeling rules', detail: 'Check whether quoted retail prices must be tax-inclusive and list care instructions.', checked: false, note: '' }
  ];

  /* ------------------------------------------------------------------------
     Safe SVG Icon Library (static paths only, zero external files)
     ------------------------------------------------------------------------ */
  var ICON_PATHS = {
    dashboard: ['M3 12l9-8 9 8', 'M5 10v10h14V10', 'M9 20v-6h6v6'],
    ideas: ['M9 18h6', 'M10 22h4', 'M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z'],
    scorecard: ['M4 20h16', 'M6 16v-5', 'M12 16V6', 'M18 16v-8'],
    stages: ['M5 7h14', 'M5 12h10', 'M5 17h6', 'M17 15l2 2 4-4'],
    pricing: ['M12 2v20', 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
    checklist: ['M9 11l3 3 8-8', 'M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10'],
    breakeven: ['M3 20h18', 'M3 4v16', 'M4 17L20 5', 'M4 13L20 10', 'M12 11a1.6 1.6 0 1 0 0.01 0z'],
    distribution: ['M3 7h11v10H3z', 'M14 10h4l3 3v4h-7z', 'M7 19a2 2 0 1 0 0.01 0z', 'M17 19a2 2 0 1 0 0.01 0z'],
    summary: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12h7', 'M9 16h5'],
    download: ['M12 3v12', 'M7 10l5 5 5-5', 'M5 21h14'],
    upload: ['M12 15V3', 'M7 8l5-5 5 5', 'M5 21h14'],
    refresh: ['M21 12a9 9 0 1 1-3-6.7L21 8', 'M21 3v5h-5'],
    printer: ['M6 9V3h12v6', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v7H6z'],
    plus: ['M12 5v14', 'M5 12h14'],
    edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
    trash: ['M3 6h18', 'M8 6V4h8v2', 'M6 6l1 14h10l1-14', 'M10 11v5', 'M14 11v5'],
    check: ['M5 13l4 4L19 7'],
    warning: ['M12 9v4', 'M12 17h.01', 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'],
    arrowRight: ['M5 12h14', 'M13 6l6 6-6 6']
  };

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) {
          node.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function icon(name, size) {
    var s = size || 18;
    var paths = ICON_PATHS[name] || ICON_PATHS.check;
    return svgEl('svg', {
      viewBox: '0 0 24 24',
      width: s,
      height: s,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false'
    }, paths.map(function (d) { return svgEl('path', { d: d }); }));
  }

  /* ------------------------------------------------------------------------
     Safe DOM Builder (never uses innerHTML for user content)
     ------------------------------------------------------------------------ */
  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val === null || val === undefined || val === false) return;
        if (key === 'className') {
          node.className = val;
        } else if (key === 'text') {
          node.textContent = String(val);
        } else if (key === 'dataset' && typeof val === 'object') {
          Object.keys(val).forEach(function (dk) {
            node.dataset[dk] = String(val[dk]);
          });
        } else if (key.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val === true) {
          node.setAttribute(key, '');
        } else {
          node.setAttribute(key, String(val));
        }
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      appendChild(node, arguments[i]);
    }
    return node;
  }

  function appendChild(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { appendChild(parent, c); });
    } else if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(document.createTextNode(String(child)));
    } else {
      parent.appendChild(child);
    }
  }

  function clear(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ------------------------------------------------------------------------
     Sample Data Factory (FreshFlip)
     ------------------------------------------------------------------------ */
  function createSampleState() {
    var ideas = [
      {
        id: 'idea-freshflip',
        title: 'FreshFlip Smart Lid',
        description: 'A reusable, dishwasher-safe food-container lid with a built-in freshness timer dial and a color-changing indicator strip (green → amber → red) that shows how many days are left before leftovers spoil.',
        targetCustomer: 'University students, busy working professionals, and small families',
        problemSolved: 'Leftovers get pushed to the back of the fridge, forgotten, and thrown out — wasting money and creating unnecessary household food waste.',
        createdAt: '2026-01-14',
        isMain: true
      },
      {
        id: 'idea-packloop',
        title: 'PackLoop Deposit Crate',
        description: 'Foldable reusable grocery crate system with QR deposit tracking designed for neighborhood supermarkets and zero-waste delivery services.',
        targetCustomer: 'Urban households and eco-conscious grocery shoppers',
        problemSolved: 'Single-use plastic bags and soggy cardboard boxes pile up after every weekly grocery trip.',
        createdAt: '2026-01-16',
        isMain: false
      },
      {
        id: 'idea-mealmap',
        title: 'MealMap Fridge Widget',
        description: 'Magnetic e-ink kitchen board paired with a lightweight shared weekly meal plan that helps flatmates track what is already in the fridge.',
        targetCustomer: 'Shared student apartments and young professionals',
        problemSolved: 'Flatmates accidentally buy duplicate ingredients and overspend on last-minute takeout.',
        createdAt: '2026-01-18',
        isMain: false
      },
      {
        id: 'idea-chargenest',
        title: 'ChargeNest Study Organizer',
        description: 'Compact foldable desk caddy with integrated cable channels and a detachable wireless charging pad built for library and dorm tables.',
        targetCustomer: 'University students and remote workers',
        problemSolved: 'Tangled charging cords, missing adapters, and low phone batteries interrupt long study sessions.',
        createdAt: '2026-01-20',
        isMain: false
      },
      {
        id: 'idea-tidystash',
        title: 'TidyStash Under-Shelf Rails',
        description: 'No-drill magnetic under-shelf rails with clear stackable refill pods for spices, tea bags, and snack packets in tight kitchens.',
        targetCustomer: 'Renters and small families in compact apartments',
        problemSolved: 'Wasted vertical cabinet space leaves small pantries cluttered and hard to navigate.',
        createdAt: '2026-01-22',
        isMain: false
      }
    ];

    var scores = {
      'idea-freshflip': {
        'market-size': 5,
        'profit-potential': 4,
        'technical-feasibility': 4,
        'differentiation': 5,
        'capability-fit': 4,
        'time-to-market': 4
      },
      'idea-packloop': {
        'market-size': 4,
        'profit-potential': 3,
        'technical-feasibility': 3,
        'differentiation': 3,
        'capability-fit': 3,
        'time-to-market': 2
      },
      'idea-mealmap': {
        'market-size': 4,
        'profit-potential': 3,
        'technical-feasibility': 5,
        'differentiation': 3,
        'capability-fit': 4,
        'time-to-market': 5
      },
      'idea-chargenest': {
        'market-size': 4,
        'profit-potential': 3,
        'technical-feasibility': 3,
        'differentiation': 4,
        'capability-fit': 3,
        'time-to-market': 3
      },
      'idea-tidystash': {
        'market-size': 3,
        'profit-potential': 3,
        'technical-feasibility': 4,
        'differentiation': 2,
        'capability-fit': 3,
        'time-to-market': 4
      }
    };

    var stages = [
      {
        id: 'idea-generation',
        status: 'done',
        targetDate: '2026-01-25',
        notes: 'Interviewed 12 students and 5 working professionals; forgotten leftovers ranked as the #1 fridge frustration.'
      },
      {
        id: 'screening',
        status: 'done',
        targetDate: '2026-02-05',
        notes: 'FreshFlip scored 88.0/100 on the weighted scorecard — highest differentiation and broad everyday appeal.'
      },
      {
        id: 'concept-development',
        status: 'done',
        targetDate: '2026-02-18',
        notes: 'Selected two universal sizes (round & rectangular) with a 7-day twist dial and green/amber/red freshness strip.'
      },
      {
        id: 'commercial-feasibility',
        status: 'in-progress',
        targetDate: '2026-03-10',
        notes: 'Validating $4.00 unit cost quote, $10.00 launch price vs. $12.00 competitor, and 834-unit break-even target.'
      },
      {
        id: 'product-development',
        status: 'not-started',
        targetDate: '2026-04-05',
        notes: 'Order silicone tooling sample and test indicator strip durability across 50 dishwasher cycles.'
      },
      {
        id: 'test-marketing',
        status: 'not-started',
        targetDate: '2026-04-28',
        notes: 'Run a 200-unit campus & local café pop-up pilot to measure real-world repeat orders.'
      },
      {
        id: 'commercialization',
        status: 'not-started',
        targetDate: '2026-05-20',
        notes: 'Launch FreshFlip online store alongside 3 partner kitchenware shops.'
      }
    ];

    return {
      version: SCHEMA_VERSION,
      productName: 'FreshFlip',
      updatedAt: new Date().toISOString(),
      ideas: ideas,
      criteria: DEFAULT_CRITERIA.map(function (c) { return Object.assign({}, c); }),
      scores: scores,
      stages: stages,
      pricing: {
        currency: 'USD',
        unitVariableCost: 4,
        fixedCosts: 5000,
        sellingPrice: 10,
        competitorName: 'LockFresh Snap Lid',
        competitorPrice: 12,
        desiredMarginPct: 50
      },
      checklist: {
        internal: DEFAULT_CHECKLIST_INTERNAL.map(function (item) { return Object.assign({}, item); }),
        external: DEFAULT_CHECKLIST_EXTERNAL.map(function (item) { return Object.assign({}, item); })
      },
      distribution: {
        selected: 'dual',
        resellerDiscountPct: 25,
        dualDirectSharePct: 40,
        justification: 'A dual channel keeps full margins on early campus/social direct sales while letting kitchenware stores and online marketplaces build trust and reach small families faster.'
      }
    };
  }

  /* ------------------------------------------------------------------------
     Validation & Normalization for Imported / Stored State
     ------------------------------------------------------------------------ */
  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function toNum(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function validateAndNormalizeState(raw) {
    if (!isPlainObject(raw)) {
      return { ok: false, error: 'JSON root must be an object.' };
    }
    if (!Array.isArray(raw.ideas) || !Array.isArray(raw.criteria) || !Array.isArray(raw.stages)) {
      return { ok: false, error: 'File must contain ideas, criteria, and stages arrays.' };
    }
    if (!isPlainObject(raw.pricing) || !isPlainObject(raw.checklist) || !isPlainObject(raw.distribution)) {
      return { ok: false, error: 'File is missing pricing, checklist, or distribution sections.' };
    }
    if (!Array.isArray(raw.checklist.internal) || !Array.isArray(raw.checklist.external)) {
      return { ok: false, error: 'Checklist must include internal and external arrays.' };
    }

    var ideas = [];
    raw.ideas.forEach(function (idea, idx) {
      if (!isPlainObject(idea) || !String(idea.title || '').trim()) return;
      ideas.push({
        id: String(idea.id || ('idea-imp-' + idx)),
        title: String(idea.title).trim().slice(0, 120),
        description: String(idea.description || '').slice(0, 1000),
        targetCustomer: String(idea.targetCustomer || '').slice(0, 240),
        problemSolved: String(idea.problemSolved || '').slice(0, 600),
        createdAt: String(idea.createdAt || todayISO()).slice(0, 10),
        isMain: Boolean(idea.isMain)
      });
    });

    var criteria = [];
    raw.criteria.forEach(function (c, idx) {
      if (!isPlainObject(c) || !String(c.name || '').trim()) return;
      criteria.push({
        id: String(c.id || ('crit-' + idx)),
        name: String(c.name).trim().slice(0, 80),
        weight: Math.max(0, Math.min(100, toNum(c.weight, 0))),
        hint: String(c.hint || '').slice(0, 160)
      });
    });
    if (criteria.length === 0) {
      return { ok: false, error: 'At least one scorecard criterion is required.' };
    }

    var scores = {};
    var rawScores = isPlainObject(raw.scores) ? raw.scores : {};
    ideas.forEach(function (idea) {
      var ideaScores = isPlainObject(rawScores[idea.id]) ? rawScores[idea.id] : {};
      scores[idea.id] = {};
      criteria.forEach(function (c) {
        var val = Math.round(toNum(ideaScores[c.id], 3));
        scores[idea.id][c.id] = Math.max(1, Math.min(5, val));
      });
    });

    var validStatuses = { 'not-started': true, 'in-progress': true, done: true };
    var stages = STAGE_DEFINITIONS.map(function (def) {
      var found = raw.stages.find(function (s) { return isPlainObject(s) && s.id === def.id; });
      return {
        id: def.id,
        status: found && validStatuses[found.status] ? found.status : 'not-started',
        targetDate: found ? String(found.targetDate || '').slice(0, 10) : '',
        notes: found ? String(found.notes || '').slice(0, 1000) : ''
      };
    });

    var currency = CURRENCIES[raw.pricing.currency] ? raw.pricing.currency : 'USD';
    var pricing = {
      currency: currency,
      unitVariableCost: Math.max(0, toNum(raw.pricing.unitVariableCost, 0)),
      fixedCosts: Math.max(0, toNum(raw.pricing.fixedCosts, 0)),
      sellingPrice: Math.max(0, toNum(raw.pricing.sellingPrice, 0)),
      competitorName: String(raw.pricing.competitorName || 'Competitor').slice(0, 100),
      competitorPrice: Math.max(0, toNum(raw.pricing.competitorPrice, 0)),
      desiredMarginPct: Math.max(0, Math.min(99, toNum(raw.pricing.desiredMarginPct, 40)))
    };

    function cleanChecklist(arr, prefix) {
      return arr.filter(isPlainObject).map(function (item, idx) {
        return {
          id: String(item.id || (prefix + '-' + idx)),
          category: String(item.category || 'General').slice(0, 80),
          title: String(item.title || 'Checklist item').slice(0, 160),
          detail: String(item.detail || '').slice(0, 300),
          checked: Boolean(item.checked),
          note: String(item.note || '').slice(0, 500)
        };
      });
    }

    var validChannels = { direct: true, indirect: true, dual: true };
    var distribution = {
      selected: validChannels[raw.distribution.selected] ? raw.distribution.selected : 'dual',
      resellerDiscountPct: Math.max(0, Math.min(80, toNum(raw.distribution.resellerDiscountPct, 25))),
      dualDirectSharePct: Math.max(0, Math.min(100, toNum(raw.distribution.dualDirectSharePct, 40))),
      justification: String(raw.distribution.justification || '').slice(0, 1000)
    };

    return {
      ok: true,
      state: {
        version: SCHEMA_VERSION,
        productName: String(raw.productName || 'FreshFlip').slice(0, 80),
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
        ideas: ideas,
        criteria: criteria,
        scores: scores,
        stages: stages,
        pricing: pricing,
        checklist: {
          internal: cleanChecklist(raw.checklist.internal, 'int'),
          external: cleanChecklist(raw.checklist.external, 'ext')
        },
        distribution: distribution
      }
    };
  }

  /* ------------------------------------------------------------------------
     Storage & Reactive Store
     ------------------------------------------------------------------------ */
  var state = null;
  var listeners = [];
  var storageAvailable = true;
  var saveTimer = null;

  function loadState() {
    try {
      var rawText = window.localStorage.getItem(STORAGE_KEY);
      if (!rawText) {
        return createSampleState();
      }
      var parsed = JSON.parse(rawText);
      var result = validateAndNormalizeState(parsed);
      if (result.ok) {
        return result.state;
      }
      console.warn('Stored state failed validation; falling back to sample data:', result.error);
      return createSampleState();
    } catch (err) {
      storageAvailable = false;
      console.warn('localStorage unavailable or corrupt; using sample data:', err);
      return createSampleState();
    }
  }

  function persistState() {
    var pill = document.getElementById('savedIndicator');
    state.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageAvailable = true;
      if (pill) {
        pill.textContent = 'Saved ✓';
        pill.classList.remove('is-error', 'is-saving');
        pill.classList.add('is-pulse');
        window.clearTimeout(saveTimer);
        saveTimer = window.setTimeout(function () {
          pill.classList.remove('is-pulse');
        }, 320);
      }
    } catch (err) {
      storageAvailable = false;
      if (pill) {
        pill.textContent = 'Not saved';
        pill.classList.remove('is-saving');
        pill.classList.add('is-error');
      }
      console.warn('Could not save to localStorage:', err);
    }
  }

  function notify(source) {
    listeners.forEach(function (fn) {
      try {
        fn(state, source);
      } catch (err) {
        console.error('State listener error:', err);
      }
    });
  }

  function commit(source) {
    persistState();
    notify(source || 'update');
  }

  function getState() {
    if (!state) {
      state = loadState();
      // Persist initial sample state if storage is available and empty
      try {
        if (!window.localStorage.getItem(STORAGE_KEY)) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        }
      } catch (err) {
        storageAvailable = false;
      }
    }
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function resetToSample() {
    state = createSampleState();
    commit('reset');
  }

  function replaceState(newState) {
    state = newState;
    commit('import');
  }

  function exportJSON() {
    var current = getState();
    var payload = JSON.stringify(current, null, 2);
    var blob = new Blob([payload], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var fileName = 'product-plan-' + todayISO() + '.json';
    var a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return fileName;
  }

  /* ------------------------------------------------------------------------
     Formatting Helpers
     ------------------------------------------------------------------------ */
  function todayISO() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function formatDate(iso) {
    if (!iso) return 'Not set';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return String(iso);
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function formatMoney(amount, currencyCode) {
    var cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
    var n = Number(amount);
    if (!Number.isFinite(n)) return '—';
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    var formatted = abs.toLocaleString(undefined, {
      minimumFractionDigits: cfg.decimals,
      maximumFractionDigits: cfg.decimals
    });
    return sign + cfg.symbol + formatted;
  }

  function formatPct(value, digits) {
    if (!Number.isFinite(Number(value))) return '—';
    return Number(value).toFixed(digits === undefined ? 1 : digits) + '%';
  }

  function formatInt(value) {
    if (!Number.isFinite(Number(value))) return '—';
    return Math.round(Number(value)).toLocaleString();
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  /* ------------------------------------------------------------------------
     Shared Domain Calculations (Single Source of Truth)
     ------------------------------------------------------------------------ */
  function getScorecardResults(st) {
    var totalWeight = st.criteria.reduce(function (sum, c) {
      return sum + Math.max(0, Number(c.weight) || 0);
    }, 0);

    var ranked = st.ideas.map(function (idea) {
      var ideaScores = st.scores[idea.id] || {};
      var weightedSum = 0;
      st.criteria.forEach(function (c) {
        var w = Math.max(0, Number(c.weight) || 0);
        var s = Math.max(1, Math.min(5, Number(ideaScores[c.id]) || 3));
        // Normalize score (1-5) to (20-100) scale weighted by share of totalWeight
        weightedSum += (s / 5) * w;
      });
      var normalizedScore = totalWeight > 0 ? (weightedSum / totalWeight) * 100 : 0;
      var decision = normalizedScore >= 70 ? 'go' : (normalizedScore >= 50 ? 'maybe' : 'drop');
      var decisionLabel = decision === 'go' ? 'Go' : (decision === 'maybe' ? 'Maybe' : 'Drop');
      return {
        idea: idea,
        score: normalizedScore,
        decision: decision,
        decisionLabel: decisionLabel
      };
    });

    ranked.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 0.0001) return b.score - a.score;
      return a.idea.title.localeCompare(b.idea.title);
    });

    ranked.forEach(function (entry, idx) {
      entry.rank = idx + 1;
    });

    return {
      totalWeight: totalWeight,
      weightsValid: Math.abs(totalWeight - 100) < 0.05,
      ranked: ranked,
      top: ranked[0] || null
    };
  }

  function getStageStats(st) {
    var merged = STAGE_DEFINITIONS.map(function (def, idx) {
      var saved = st.stages.find(function (s) { return s.id === def.id; }) || {
        id: def.id,
        status: 'not-started',
        targetDate: '',
        notes: ''
      };
      return {
        index: idx,
        id: def.id,
        name: def.name,
        description: def.description,
        status: saved.status,
        targetDate: saved.targetDate,
        notes: saved.notes
      };
    });

    var doneCount = merged.filter(function (s) { return s.status === 'done'; }).length;
    var inProgress = merged.find(function (s) { return s.status === 'in-progress'; });
    var firstPending = merged.find(function (s) { return s.status !== 'done'; });
    var currentStage = inProgress || firstPending || merged[merged.length - 1];
    var pctComplete = Math.round((doneCount / merged.length) * 100);

    return {
      stages: merged,
      doneCount: doneCount,
      totalCount: merged.length,
      pctComplete: pctComplete,
      currentStage: currentStage
    };
  }

  function getPricingMetrics(st) {
    var p = st.pricing;
    var varCost = Math.max(0, Number(p.unitVariableCost) || 0);
    var fixed = Math.max(0, Number(p.fixedCosts) || 0);
    var myPrice = Math.max(0, Number(p.sellingPrice) || 0);
    var compPrice = Math.max(0, Number(p.competitorPrice) || 0);
    var desiredMargin = Math.max(0, Math.min(99, Number(p.desiredMarginPct) || 0));

    var unitMargin = myPrice - varCost;
    var unitMarginPct = myPrice > 0 ? (unitMargin / myPrice) * 100 : null;
    // Cost-plus suggested price using gross margin on selling price: cost / (1 - margin)
    var suggestedPrice = desiredMargin < 100 ? (varCost / (1 - desiredMargin / 100)) : null;

    var diffAmount = myPrice - compPrice;
    var diffPct = compPrice > 0 ? (diffAmount / compPrice) * 100 : null;

    var positioning = 'At parity';
    var posBadge = 'info';
    if (compPrice <= 0) {
      positioning = 'No benchmark';
      posBadge = 'neutral';
    } else if (diffAmount > compPrice * 0.01) {
      positioning = 'Premium';
      posBadge = 'maybe';
    } else if (diffAmount < -compPrice * 0.01) {
      positioning = 'Discount';
      posBadge = 'go';
    }

    var compName = (p.competitorName || 'Competitor').trim() || 'Competitor';
    var interpretation = '';
    if (myPrice <= 0) {
      interpretation = 'Enter a positive selling price to evaluate your unit margin and competitor position.';
    } else if (unitMargin <= 0) {
      interpretation = 'Warning: your selling price (' + formatMoney(myPrice, p.currency) + ') does not cover unit variable cost (' + formatMoney(varCost, p.currency) + '). You lose money on every unit sold until you raise the price or reduce unit costs.';
    } else if (compPrice > 0 && positioning === 'Discount') {
      interpretation = 'At ' + formatMoney(myPrice, p.currency) + ', FreshFlip undercuts ' + compName + ' by ' + formatMoney(Math.abs(diffAmount), p.currency) + ' (' + formatPct(Math.abs(diffPct)) + ' lower), making it attractive for price-sensitive students while earning ' + formatMoney(unitMargin, p.currency) + ' per unit (' + formatPct(unitMarginPct) + ' margin).';
    } else if (compPrice > 0 && positioning === 'Premium') {
      interpretation = 'At ' + formatMoney(myPrice, p.currency) + ', FreshFlip is priced ' + formatMoney(diffAmount, p.currency) + ' (' + formatPct(diffPct) + ') above ' + compName + '. Emphasize the color-changing freshness indicator to justify the premium, keeping ' + formatMoney(unitMargin, p.currency) + ' per unit (' + formatPct(unitMarginPct) + ' margin).';
    } else if (compPrice > 0) {
      interpretation = 'FreshFlip matches ' + compName + ' at roughly ' + formatMoney(myPrice, p.currency) + ' (at parity), competing directly on innovation rather than price while keeping ' + formatMoney(unitMargin, p.currency) + ' per unit (' + formatPct(unitMarginPct) + ' margin).';
    } else {
      interpretation = 'At ' + formatMoney(myPrice, p.currency) + ', each unit contributes ' + formatMoney(unitMargin, p.currency) + ' (' + formatPct(unitMarginPct) + ' margin) toward fixed costs.';
    }

    if (suggestedPrice !== null && myPrice > 0 && myPrice < suggestedPrice - 0.01) {
      interpretation += ' Note: this is below your cost-plus target of ' + formatMoney(suggestedPrice, p.currency) + ' for a ' + desiredMargin + '% margin.';
    }

    return {
      currency: p.currency,
      varCost: varCost,
      fixed: fixed,
      myPrice: myPrice,
      compName: compName,
      compPrice: compPrice,
      desiredMargin: desiredMargin,
      unitMargin: unitMargin,
      unitMarginPct: unitMarginPct,
      suggestedPrice: suggestedPrice,
      diffAmount: diffAmount,
      diffPct: diffPct,
      positioning: positioning,
      posBadge: posBadge,
      interpretation: interpretation
    };
  }

  function getBreakEvenMetrics(st) {
    var p = st.pricing;
    var fixed = Math.max(0, Number(p.fixedCosts) || 0);
    var varCost = Math.max(0, Number(p.unitVariableCost) || 0);
    var price = Math.max(0, Number(p.sellingPrice) || 0);
    var contribution = price - varCost;

    if (price <= varCost) {
      return {
        feasible: false,
        fixed: fixed,
        varCost: varCost,
        price: price,
        contribution: contribution,
        exactUnits: null,
        units: null,
        revenue: null,
        currency: p.currency
      };
    }

    var exactUnits = fixed / contribution;
    var units = Math.ceil(exactUnits);
    var revenue = units * price;

    return {
      feasible: true,
      fixed: fixed,
      varCost: varCost,
      price: price,
      contribution: contribution,
      exactUnits: exactUnits,
      units: units,
      revenue: revenue,
      currency: p.currency
    };
  }

  function getChecklistStats(st) {
    var intTotal = st.checklist.internal.length;
    var intDone = st.checklist.internal.filter(function (i) { return i.checked; }).length;
    var extTotal = st.checklist.external.length;
    var extDone = st.checklist.external.filter(function (i) { return i.checked; }).length;
    return {
      internalDone: intDone,
      internalTotal: intTotal,
      externalDone: extDone,
      externalTotal: extTotal,
      totalDone: intDone + extDone,
      totalCount: intTotal + extTotal,
      pct: (intTotal + extTotal) > 0 ? Math.round(((intDone + extDone) / (intTotal + extTotal)) * 100) : 0
    };
  }

  function getDistributionMetrics(st) {
    var price = Math.max(0, Number(st.pricing.sellingPrice) || 0);
    var varCost = Math.max(0, Number(st.pricing.unitVariableCost) || 0);
    var discountPct = Math.max(0, Math.min(80, Number(st.distribution.resellerDiscountPct) || 0));
    var directSharePct = Math.max(0, Math.min(100, Number(st.distribution.dualDirectSharePct) || 0));

    var directNet = price;
    var indirectNet = price * (1 - discountPct / 100);
    var share = directSharePct / 100;
    var dualNet = share * directNet + (1 - share) * indirectNet;

    function row(key, label, netPrice) {
      var marginAmt = netPrice - varCost;
      var marginPct = netPrice > 0 ? (marginAmt / netPrice) * 100 : null;
      return {
        key: key,
        label: label,
        netPrice: netPrice,
        marginAmt: marginAmt,
        marginPct: marginPct,
        isSelected: st.distribution.selected === key
      };
    }

    var channels = [
      row('direct', 'Direct (Website & Own Store)', directNet),
      row('indirect', 'Indirect (Retailers & Marketplaces)', indirectNet),
      row('dual', 'Dual (' + directSharePct + '% Direct / ' + (100 - directSharePct) + '% Indirect)', dualNet)
    ];

    var chosen = channels.find(function (c) { return c.isSelected; }) || channels[0];
    return {
      currency: st.pricing.currency,
      price: price,
      varCost: varCost,
      discountPct: discountPct,
      directSharePct: directSharePct,
      channels: channels,
      chosen: chosen
    };
  }

  /* ------------------------------------------------------------------------
     Toast & Accessible Modal Helpers
     ------------------------------------------------------------------------ */
  var toastTimer = null;

  function showToast(message, isError) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = String(message);
    el.classList.toggle('is-error', Boolean(isError));
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 3000);
  }

  function openModal(options) {
    var prevFocus = document.activeElement;
    var backdrop = h('div', {
      className: 'modal-backdrop',
      role: 'presentation'
    });

    var titleId = 'modal-title-' + Math.random().toString(36).slice(2, 7);
    var closeBtn = h('button', {
      type: 'button',
      className: 'modal-close',
      'aria-label': 'Close dialog',
      onClick: close
    }, '×');

    var dialog = h('div', {
      className: 'modal-dialog' + (options.small ? ' modal-dialog-sm' : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId
    },
      h('div', { className: 'modal-header' },
        h('h2', { id: titleId, text: options.title || 'Dialog' }),
        closeBtn
      ),
      options.body
    );

    if (options.actions) {
      dialog.appendChild(h('div', { className: 'modal-actions' }, options.actions));
    }

    backdrop.appendChild(dialog);

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    }

    function close() {
      document.removeEventListener('keydown', onKeyDown);
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
      if (typeof options.onClose === 'function') {
        options.onClose();
      }
    }

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(backdrop);

    var focusTarget = options.initialFocus || dialog.querySelector('input, textarea, select, button.btn-primary, button.btn-danger') || closeBtn;
    window.setTimeout(function () {
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
    }, 10);

    return { close: close, dialog: dialog };
  }

  function confirmDialog(options) {
    var modal;
    var cancelBtn = h('button', {
      type: 'button',
      className: 'btn',
      onClick: function () { modal.close(); }
    }, options.cancelLabel || 'Cancel');

    var confirmBtn = h('button', {
      type: 'button',
      className: 'btn ' + (options.danger ? 'btn-danger' : 'btn-primary'),
      onClick: function () {
        modal.close();
        if (typeof options.onConfirm === 'function') options.onConfirm();
      }
    }, options.confirmLabel || 'Confirm');

    modal = openModal({
      title: options.title || 'Please confirm',
      small: true,
      body: h('p', { className: 'muted', text: options.message || 'Are you sure?' }),
      actions: [cancelBtn, confirmBtn],
      initialFocus: options.danger ? cancelBtn : confirmBtn
    });
  }

  /* ------------------------------------------------------------------------
     Reusable Break-Even SVG Chart Builder (shared by Break-Even & Summary)
     ------------------------------------------------------------------------ */
  function buildBreakEvenChartSVG(metrics, opts) {
    opts = opts || {};
    var compact = Boolean(opts.compact);
    var width = compact ? 520 : 680;
    var height = compact ? 235 : 350;
    var pad = compact
      ? { top: 18, right: 20, bottom: 38, left: 58 }
      : { top: 26, right: 28, bottom: 52, left: 74 };

    var plotW = width - pad.left - pad.right;
    var plotH = height - pad.top - pad.bottom;

    var beUnits = metrics.units;
    var maxUnits;
    if (beUnits === 0) {
      maxUnits = 100;
    } else {
      maxUnits = Math.ceil((beUnits * 1.9) / 100) * 100;
      if (maxUnits < beUnits * 1.6) maxUnits = Math.ceil(beUnits * 1.8);
    }
    var maxRev = metrics.price * maxUnits;
    var maxCost = metrics.fixed + metrics.varCost * maxUnits;
    var maxY = Math.max(maxRev, maxCost, metrics.fixed * 1.25, 100);
    // Nice ceiling
    var mag = Math.pow(10, Math.floor(Math.log10(maxY)));
    maxY = Math.ceil(maxY / mag * 2) / 2 * mag;

    function xPos(u) { return pad.left + (u / maxUnits) * plotW; }
    function yPos(v) { return pad.top + plotH - (v / maxY) * plotH; }

    var curCfg = CURRENCIES[metrics.currency] || CURRENCIES.USD;
    function shortMoney(v) {
      if (v >= 1000000) return curCfg.symbol + (v / 1000000).toFixed(1) + 'M';
      if (v >= 1000) return curCfg.symbol + (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'k';
      return curCfg.symbol + Math.round(v);
    }

    var svg = svgEl('svg', {
      class: 'chart-svg',
      viewBox: '0 0 ' + width + ' ' + height,
      role: 'img',
      'aria-label': 'Break-even chart showing fixed costs, total cost, and revenue crossing at ' + beUnits + ' units and ' + formatMoney(metrics.revenue, metrics.currency)
    });

    // Grid lines (Y)
    var yTicks = compact ? 4 : 5;
    for (var i = 0; i <= yTicks; i++) {
      var yVal = (maxY / yTicks) * i;
      var y = yPos(yVal);
      svg.appendChild(svgEl('line', {
        x1: pad.left, y1: y, x2: pad.left + plotW, y2: y,
        stroke: 'var(--chart-grid)', 'stroke-width': 1
      }));
      svg.appendChild(svgEl('text', {
        x: pad.left - 8, y: y + 4,
        'text-anchor': 'end',
        fill: 'var(--chart-axis)',
        'font-size': compact ? 10 : 11
      }, shortMoney(yVal)));
    }

    // Grid lines (X)
    var xTicks = compact ? 4 : 5;
    for (var j = 0; j <= xTicks; j++) {
      var xVal = Math.round((maxUnits / xTicks) * j);
      var x = xPos(xVal);
      svg.appendChild(svgEl('line', {
        x1: x, y1: pad.top, x2: x, y2: pad.top + plotH,
        stroke: 'var(--chart-grid)', 'stroke-width': 1
      }));
      svg.appendChild(svgEl('text', {
        x: x, y: pad.top + plotH + (compact ? 16 : 19),
        'text-anchor': 'middle',
        fill: 'var(--chart-axis)',
        'font-size': compact ? 10 : 11
      }, xVal.toLocaleString()));
    }

    // Shaded Loss & Profit polygons
    var exactX = xPos(Math.min(metrics.exactUnits, maxUnits));
    var exactY = yPos(metrics.exactUnits * metrics.price);

    if (metrics.exactUnits > 0 && metrics.exactUnits < maxUnits) {
      // Loss zone (left of BE)
      svg.appendChild(svgEl('polygon', {
        points: [
          xPos(0) + ',' + yPos(0),
          xPos(0) + ',' + yPos(metrics.fixed),
          exactX + ',' + exactY
        ].join(' '),
        fill: 'var(--chart-loss)'
      }));

      // Profit zone (right of BE)
      svg.appendChild(svgEl('polygon', {
        points: [
          exactX + ',' + exactY,
          xPos(maxUnits) + ',' + yPos(maxRev),
          xPos(maxUnits) + ',' + yPos(maxCost)
        ].join(' '),
        fill: 'var(--chart-profit)'
      }));

      // Subtle zone labels placed strictly inside their respective triangles
      if (!compact) {
        svg.appendChild(svgEl('text', {
          x: pad.left + (exactX - pad.left) * 0.22,
          y: yPos(metrics.fixed * 0.68),
          'text-anchor': 'middle',
          fill: 'var(--red)',
          'font-size': 11,
          'font-weight': 700,
          opacity: 0.9
        }, 'Loss zone'));
        svg.appendChild(svgEl('text', {
          x: exactX + (pad.left + plotW - exactX) * 0.80,
          y: yPos((maxRev * 0.35 + maxCost * 0.65) * 0.92) + 4,
          'text-anchor': 'middle',
          fill: 'var(--green)',
          'font-size': 11,
          'font-weight': 700,
          opacity: 0.95
        }, 'Profit zone'));
      }
    }

    // Axes
    svg.appendChild(svgEl('line', {
      x1: pad.left, y1: pad.top, x2: pad.left, y2: pad.top + plotH,
      stroke: 'var(--chart-axis)', 'stroke-width': 1.5
    }));
    svg.appendChild(svgEl('line', {
      x1: pad.left, y1: pad.top + plotH, x2: pad.left + plotW, y2: pad.top + plotH,
      stroke: 'var(--chart-axis)', 'stroke-width': 1.5
    }));

    // Axis titles
    svg.appendChild(svgEl('text', {
      x: pad.left + plotW / 2,
      y: height - (compact ? 6 : 10),
      'text-anchor': 'middle',
      fill: 'var(--chart-axis)',
      'font-size': compact ? 10 : 12,
      'font-weight': 600
    }, 'Units sold'));

    svg.appendChild(svgEl('text', {
      x: compact ? 12 : 16,
      y: pad.top + plotH / 2,
      'text-anchor': 'middle',
      fill: 'var(--chart-axis)',
      'font-size': compact ? 10 : 12,
      'font-weight': 600,
      transform: 'rotate(-90 ' + (compact ? 12 : 16) + ' ' + (pad.top + plotH / 2) + ')'
    }, 'Amount (' + metrics.currency + ')'));

    // Fixed cost line
    svg.appendChild(svgEl('line', {
      x1: xPos(0), y1: yPos(metrics.fixed),
      x2: xPos(maxUnits), y2: yPos(metrics.fixed),
      stroke: 'var(--chart-fixed)',
      'stroke-width': 2,
      'stroke-dasharray': '6 5'
    }));

    // Total cost line
    svg.appendChild(svgEl('line', {
      x1: xPos(0), y1: yPos(metrics.fixed),
      x2: xPos(maxUnits), y2: yPos(maxCost),
      stroke: 'var(--chart-total)',
      'stroke-width': 2.6
    }));

    // Revenue line
    svg.appendChild(svgEl('line', {
      x1: xPos(0), y1: yPos(0),
      x2: xPos(maxUnits), y2: yPos(maxRev),
      stroke: 'var(--chart-revenue)',
      'stroke-width': 2.8
    }));

    // Break-even guide lines & marker
    if (metrics.exactUnits <= maxUnits) {
      svg.appendChild(svgEl('line', {
        x1: exactX, y1: exactY, x2: exactX, y2: pad.top + plotH,
        stroke: 'var(--green)', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', opacity: 0.75
      }));
      svg.appendChild(svgEl('line', {
        x1: pad.left, y1: exactY, x2: exactX, y2: exactY,
        stroke: 'var(--green)', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', opacity: 0.75
      }));

      svg.appendChild(svgEl('circle', {
        cx: exactX, cy: exactY, r: compact ? 5 : 6.5,
        fill: '#ffffff', stroke: 'var(--green)', 'stroke-width': 3
      }));

      var labelText = 'BE: ' + formatInt(metrics.units) + ' units';
      var labelW = compact ? 86 : 104;
      var labelH = compact ? 18 : 22;
      var labelBoxX = exactX - labelW / 2;
      labelBoxX = Math.max(pad.left + 4, Math.min(pad.left + plotW - labelW - 4, labelBoxX));
      var labelBoxY = Math.max(pad.top + 4, exactY - labelH - (compact ? 10 : 14));

      svg.appendChild(svgEl('rect', {
        x: labelBoxX,
        y: labelBoxY,
        width: labelW,
        height: labelH,
        rx: 5,
        fill: 'var(--surface)',
        stroke: 'var(--green)',
        'stroke-width': 1.2
      }));
      svg.appendChild(svgEl('text', {
        x: labelBoxX + labelW / 2,
        y: labelBoxY + (compact ? 12.5 : 15),
        'text-anchor': 'middle',
        fill: 'var(--text)',
        'font-size': compact ? 9.5 : 11,
        'font-weight': 800
      }, labelText));
    }

    return {
      svg: svg,
      meta: { width: width, height: height, pad: pad, plotW: plotW, plotH: plotH, maxUnits: maxUnits, maxY: maxY, xPos: xPos, yPos: yPos }
    };
  }

  /* ------------------------------------------------------------------------
     Export Public Namespace
     ------------------------------------------------------------------------ */
  window.FreshFlip = {
    STORAGE_KEY: STORAGE_KEY,
    CURRENCIES: CURRENCIES,
    STAGE_DEFINITIONS: STAGE_DEFINITIONS,
    DEFAULT_CRITERIA: DEFAULT_CRITERIA,
    getState: getState,
    subscribe: subscribe,
    commit: commit,
    resetToSample: resetToSample,
    replaceState: replaceState,
    validateAndNormalizeState: validateAndNormalizeState,
    exportJSON: exportJSON,
    storageAvailable: function () { return storageAvailable; },
    // Helpers
    h: h,
    svgEl: svgEl,
    icon: icon,
    clear: clear,
    todayISO: todayISO,
    formatDate: formatDate,
    formatMoney: formatMoney,
    formatPct: formatPct,
    formatInt: formatInt,
    uid: uid,
    showToast: showToast,
    openModal: openModal,
    confirmDialog: confirmDialog,
    // Calculations
    getScorecardResults: getScorecardResults,
    getStageStats: getStageStats,
    getPricingMetrics: getPricingMetrics,
    getBreakEvenMetrics: getBreakEvenMetrics,
    getChecklistStats: getChecklistStats,
    getDistributionMetrics: getDistributionMetrics,
    buildBreakEvenChartSVG: buildBreakEvenChartSVG,
    // Module registry (populated by each feature file)
    modules: {}
  };
})();
