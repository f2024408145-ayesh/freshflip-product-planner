/* ==========================================================================
   FreshFlip — Weighted Scorecard Module
   Editable criteria weights (default sum 100%), 1–5 scores per idea,
   live-ranked table with bar visual, #1 highlight, Go/Maybe/Drop badges,
   and warning + "Normalize weights" button if sum ≠ 100%.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  function normalizeWeights(st) {
    var total = st.criteria.reduce(function (s, c) { return s + Math.max(0, Number(c.weight) || 0); }, 0);
    if (total <= 0) {
      var equal = Math.floor(100 / st.criteria.length);
      var rem = 100 - equal * st.criteria.length;
      st.criteria.forEach(function (c, idx) {
        c.weight = equal + (idx === 0 ? rem : 0);
      });
    } else {
      // Largest-remainder rounding so normalized integer weights sum to exactly 100
      var exact = st.criteria.map(function (c, idx) {
        var raw = (Math.max(0, Number(c.weight) || 0) / total) * 100;
        return { idx: idx, floored: Math.floor(raw), frac: raw - Math.floor(raw) };
      });
      var sumFloored = exact.reduce(function (s, e) { return s + e.floored; }, 0);
      var remaining = 100 - sumFloored;
      exact.sort(function (a, b) { return b.frac - a.frac; });
      for (var i = 0; i < remaining; i++) {
        exact[i % exact.length].floored += 1;
      }
      exact.forEach(function (e) {
        st.criteria[e.idx].weight = e.floored;
      });
    }
    FF.commit('scorecard');
    FF.showToast('Weights normalized to 100%');
  }

  function renderWeightsCard(st, sc, onLiveChange) {
    var warningSlot = h('div', { id: 'weightWarningSlot' });
    var totalBadge = h('span', { className: 'badge' });

    function updateWeightStatus() {
      var res = FF.getScorecardResults(st);
      var rounded = Math.round(res.totalWeight * 10) / 10;
      totalBadge.className = 'badge ' + (res.weightsValid ? 'badge-go' : 'badge-maybe');
      totalBadge.textContent = 'Total: ' + rounded + '%';
      FF.clear(warningSlot);
      if (!res.weightsValid) {
        warningSlot.appendChild(h('div', { className: 'alert alert-warning mt-2', role: 'alert' },
          h('span', {
            text: 'Weights currently sum to ' + rounded + '% instead of 100%. Scores are still normalized automatically, or click Normalize weights to scale them to 100%.'
          }),
          h('button', {
            type: 'button',
            className: 'btn btn-sm btn-primary',
            id: 'btnNormalizeWeights',
            onClick: function () { normalizeWeights(st); }
          }, 'Normalize weights')
        ));
      }
    }

    var grid = h('div', { className: 'weights-grid' });
    st.criteria.forEach(function (criterion) {
      var weightInput = h('input', {
        type: 'number',
        className: 'input',
        id: 'weight-' + criterion.id,
        min: 0,
        max: 100,
        step: 1,
        'aria-label': criterion.name + ' weight percent',
        value: criterion.weight
      });
      var nameInput = h('input', {
        type: 'text',
        className: 'input',
        maxlength: 60,
        'aria-label': 'Criterion name',
        value: criterion.name,
        style: 'min-height:38px;font-weight:600;font-size:0.88rem;padding:4px 8px;'
      });

      nameInput.addEventListener('change', function () {
        var next = nameInput.value.trim();
        if (next) {
          criterion.name = next;
          FF.commit('scorecard-live');
          onLiveChange();
        } else {
          nameInput.value = criterion.name;
        }
      });

      weightInput.addEventListener('input', function () {
        var val = Number(weightInput.value);
        if (!Number.isFinite(val)) val = 0;
        val = Math.max(0, Math.min(100, val));
        criterion.weight = val;
        FF.commit('scorecard-live');
        updateWeightStatus();
        onLiveChange();
      });

      grid.appendChild(h('div', { className: 'weight-item' },
        h('div', { className: 'weight-item-top' },
          nameInput,
          h('div', { className: 'input-prefix-wrap has-suffix' },
            weightInput,
            h('span', { className: 'input-suffix', text: '%' })
          )
        ),
        h('span', { className: 'field-hint', text: criterion.hint || 'Weighted criterion' })
      ));
    });

    updateWeightStatus();

    return h('div', { className: 'card' },
      h('div', { className: 'card-header' },
        h('div', null,
          h('h2', { text: 'Criteria & Weights' }),
          h('p', { className: 'card-subtitle', text: 'Edit names or percentage weights. Ideal total is 100%.' })
        ),
        h('div', { className: 'flex-wrap' },
          totalBadge,
          h('button', {
            type: 'button',
            className: 'btn btn-sm',
            onClick: function () { normalizeWeights(st); }
          }, 'Normalize to 100%')
        )
      ),
      grid,
      warningSlot
    );
  }

  function renderRankingTable(target, st) {
    FF.clear(target);
    var res = FF.getScorecardResults(st);
    if (res.ranked.length === 0) {
      target.appendChild(h('p', { className: 'muted', text: 'Add ideas on the Idea Board to see rankings here.' }));
      return;
    }

    var tbody = h('tbody');
    res.ranked.forEach(function (entry) {
      var fillClass = entry.decision === 'go'
        ? 'progress-fill-green'
        : (entry.decision === 'maybe' ? 'progress-fill-amber' : 'progress-fill-red');

      tbody.appendChild(h('tr', { className: entry.rank === 1 ? 'is-rank-1' : '' },
        h('td', null,
          h('span', {
            className: 'rank-pill' + (entry.rank === 1 ? ' rank-pill-1' : ''),
            text: String(entry.rank)
          })
        ),
        h('td', null,
          h('strong', { text: entry.idea.title }),
          entry.rank === 1 ? h('div', { className: 'subtle', text: 'Top-ranked concept' }) : null
        ),
        h('td', { className: 'num nowrap' },
          h('strong', { text: entry.score.toFixed(1) }),
          h('span', { className: 'subtle', text: ' / 100' })
        ),
        h('td', { className: 'score-bar-cell' },
          h('div', {
            className: 'progress-track',
            role: 'progressbar',
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(entry.score),
            'aria-label': entry.idea.title + ' score ' + entry.score.toFixed(1) + ' out of 100'
          },
            h('div', {
              className: 'progress-fill ' + fillClass,
              style: 'width:' + Math.max(0, Math.min(100, entry.score)).toFixed(1) + '%'
            })
          )
        ),
        h('td', null,
          h('span', { className: 'badge badge-' + entry.decision, text: entry.decisionLabel })
        )
      ));
    });

    target.appendChild(h('div', { className: 'table-scroll' },
      h('table', { className: 'data-table' },
        h('thead', null,
          h('tr', null,
            h('th', { text: 'Rank' }),
            h('th', { text: 'Idea' }),
            h('th', { text: 'Score' }),
            h('th', { text: 'Visual' }),
            h('th', { text: 'Decision' })
          )
        ),
        tbody
      )
    ));
  }

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var sc = FF.getScorecardResults(st);

    container.appendChild(h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Weighted Scorecard' }),
        h('p', { className: 'view-lead', text: 'Score every idea from 1 to 5 on each criterion. Weighted totals normalize to 100: ≥70 Go, 50–69 Maybe, <50 Drop.' })
      ),
      h('div', { className: 'view-actions' },
        h('span', { className: 'badge badge-go', text: 'Go ≥ 70' }),
        h('span', { className: 'badge badge-maybe', text: 'Maybe 50–69' }),
        h('span', { className: 'badge badge-drop', text: 'Drop < 50' })
      )
    ));

    var rankTableBody = h('div', { id: 'scorecardRankingContainer' });
    var ideaScoreBadges = {};

    function refreshLive() {
      renderRankingTable(rankTableBody, st);
      var latest = FF.getScorecardResults(st);
      latest.ranked.forEach(function (entry) {
        var slot = ideaScoreBadges[entry.idea.id];
        if (slot) {
          slot.score.textContent = entry.score.toFixed(1) + ' / 100';
          slot.badge.className = 'badge badge-' + entry.decision;
          slot.badge.textContent = '#' + entry.rank + ' · ' + entry.decisionLabel;
          slot.panel.classList.toggle('is-top', entry.rank === 1);
        }
      });
    }

    var stack = h('div', { className: 'stack' });
    stack.appendChild(renderWeightsCard(st, sc, refreshLive));

    stack.appendChild(h('div', { className: 'card' },
      h('div', { className: 'card-header' },
        h('div', null,
          h('h2', { text: 'Live Ranking' }),
          h('p', { className: 'card-subtitle', text: 'Updates instantly as you adjust weights or idea scores.' })
        )
      ),
      rankTableBody
    ));

    renderRankingTable(rankTableBody, st);

    // Scoring sliders per idea
    var scoringCard = h('div', { className: 'card' },
      h('div', { className: 'card-header' },
        h('div', null,
          h('h2', { text: 'Score Each Idea (1–5)' }),
          h('p', { className: 'card-subtitle', text: '1 = Very weak · 3 = Average · 5 = Exceptional' })
        )
      )
    );

    if (st.ideas.length === 0) {
      scoringCard.appendChild(h('p', { className: 'muted', text: 'No ideas available to score. Add ideas first.' }));
    } else {
      var list = h('div', { className: 'score-card-list' });
      sc.ranked.forEach(function (entry) {
        var idea = entry.idea;
        if (!st.scores[idea.id]) st.scores[idea.id] = {};

        var scoreSpan = h('strong', { className: 'mono', text: entry.score.toFixed(1) + ' / 100' });
        var badgeSpan = h('span', {
          className: 'badge badge-' + entry.decision,
          text: '#' + entry.rank + ' · ' + entry.decisionLabel
        });

        var critGrid = h('div', { className: 'score-criteria-grid' });
        st.criteria.forEach(function (criterion) {
          var currentVal = Math.max(1, Math.min(5, Number(st.scores[idea.id][criterion.id]) || 3));
          st.scores[idea.id][criterion.id] = currentVal;
          var inputId = 'score-' + idea.id + '-' + criterion.id;
          var valLabel = h('span', { className: 'score-value', text: currentVal + ' / 5' });
          var slider = h('input', {
            type: 'range',
            id: inputId,
            className: 'range-input',
            min: 1,
            max: 5,
            step: 1,
            value: currentVal,
            'aria-label': idea.title + ' score for ' + criterion.name
          });

          slider.addEventListener('input', function () {
            var v = Number(slider.value);
            st.scores[idea.id][criterion.id] = v;
            valLabel.textContent = v + ' / 5';
            FF.commit('scorecard-live');
            refreshLive();
          });

          critGrid.appendChild(h('div', { className: 'score-control' },
            h('div', { className: 'score-control-top' },
              h('label', { for: inputId, text: criterion.name }),
              valLabel
            ),
            slider
          ));
        });

        var panel = h('div', { className: 'score-idea-panel' + (entry.rank === 1 ? ' is-top' : '') },
          h('div', { className: 'score-idea-head' },
            h('h3', { text: idea.title }),
            h('div', { className: 'flex-wrap' }, scoreSpan, badgeSpan)
          ),
          critGrid
        );

        ideaScoreBadges[idea.id] = { score: scoreSpan, badge: badgeSpan, panel: panel };
        list.appendChild(panel);
      });
      scoringCard.appendChild(list);
    }

    stack.appendChild(scoringCard);
    container.appendChild(stack);
  }

  FF.modules.scorecard = { render: render };
})();
