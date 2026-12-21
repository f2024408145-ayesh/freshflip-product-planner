/* ==========================================================================
   FreshFlip — 7-Stage NPD Tracker Module
   Visual stepper, overall % complete, highlighted current stage,
   editable status (Not started / In progress / Done), target date & notes.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  var STATUS_LABELS = {
    'not-started': 'Not started',
    'in-progress': 'In progress',
    done: 'Done'
  };

  function statusBadgeClass(status) {
    if (status === 'done') return 'badge-go';
    if (status === 'in-progress') return 'badge-info';
    return 'badge-neutral';
  }

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var info = FF.getStageStats(st);

    container.appendChild(h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Stage Tracker' }),
        h('p', { className: 'view-lead', text: 'Track FreshFlip through all 7 new-product-development stages from Idea Generation to Commercialization.' })
      ),
      h('div', { className: 'view-actions' },
        h('span', {
          className: 'badge ' + (info.pctComplete === 100 ? 'badge-go' : 'badge-navy'),
          id: 'stageHeaderPct',
          text: info.pctComplete + '% Complete (' + info.doneCount + '/' + info.totalCount + ')'
        })
      )
    ));

    // Overall progress + clickable visual stepper
    var stepperList = h('ol', { className: 'stepper', 'aria-label': '7 NPD stages' });
    info.stages.forEach(function (stage) {
      var isCurrent = info.currentStage && info.currentStage.id === stage.id;
      var cls = 'step-node';
      if (stage.status === 'done') cls += ' is-done';
      if (isCurrent && stage.status !== 'done') cls += ' is-current';

      stepperList.appendChild(h('li', null,
        h('button', {
          type: 'button',
          className: cls,
          onClick: function () {
            var targetCard = document.getElementById('stage-card-' + stage.id);
            if (targetCard) {
              targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
              var sel = targetCard.querySelector('select');
              if (sel) sel.focus();
            }
          }
        },
          h('span', { className: 'step-num', text: stage.status === 'done' ? '✓' : String(stage.index + 1) }),
          h('span', { className: 'step-label', text: stage.name }),
          h('span', { className: 'step-status', text: isCurrent && stage.status !== 'done' ? 'Current · ' + STATUS_LABELS[stage.status] : STATUS_LABELS[stage.status] })
        )
      ));
    });

    var overviewCard = h('div', { className: 'card stack-sm' },
      h('div', { className: 'flex-wrap justify-between' },
        h('div', null,
          h('strong', { text: 'Current stage: ' + (info.currentStage ? info.currentStage.name : '—') }),
          h('div', { className: 'subtle', text: info.doneCount + ' of ' + info.totalCount + ' stages marked Done' })
        ),
        h('strong', { className: 'mono', text: info.pctComplete + '%' })
      ),
      h('div', {
        className: 'progress-track progress-track-lg',
        role: 'progressbar',
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': info.pctComplete,
        'aria-label': 'Overall stage completion'
      },
        h('div', { className: 'progress-fill', style: 'width:' + info.pctComplete + '%' })
      ),
      stepperList
    );

    var stack = h('div', { className: 'stack' }, overviewCard);

    // Individual stage editor cards
    info.stages.forEach(function (stage) {
      var savedObj = st.stages.find(function (s) { return s.id === stage.id; });
      if (!savedObj) {
        savedObj = { id: stage.id, status: stage.status, targetDate: stage.targetDate, notes: stage.notes };
        st.stages.push(savedObj);
      }

      var isCurrent = info.currentStage && info.currentStage.id === stage.id;
      var cardCls = 'stage-card';
      if (stage.status === 'done') cardCls += ' is-done';
      else if (isCurrent) cardCls += ' is-current';

      var statusSelect = h('select', {
        id: 'status-' + stage.id,
        className: 'select',
        'aria-label': stage.name + ' status'
      },
        h('option', { value: 'not-started', selected: stage.status === 'not-started', text: 'Not started' }),
        h('option', { value: 'in-progress', selected: stage.status === 'in-progress', text: 'In progress' }),
        h('option', { value: 'done', selected: stage.status === 'done', text: 'Done' })
      );

      var dateInput = h('input', {
        type: 'date',
        id: 'date-' + stage.id,
        className: 'input',
        value: stage.targetDate || ''
      });

      var notesInput = h('textarea', {
        id: 'notes-' + stage.id,
        className: 'textarea',
        maxlength: 1000,
        placeholder: 'Add deliverables, observations, or decisions for this stage...'
      }, stage.notes || '');

      statusSelect.addEventListener('change', function () {
        savedObj.status = statusSelect.value;
        FF.commit('stages');
      });

      dateInput.addEventListener('change', function () {
        savedObj.targetDate = dateInput.value;
        FF.commit('stages-live');
      });

      notesInput.addEventListener('input', function () {
        savedObj.notes = notesInput.value;
        FF.commit('stages-live');
      });

      stack.appendChild(h('article', { className: cardCls, id: 'stage-card-' + stage.id },
        h('div', { className: 'stage-card-head' },
          h('div', { className: 'stage-card-title-row' },
            h('span', { className: 'rank-pill' + (stage.status === 'done' ? ' rank-pill-1' : ''), text: String(stage.index + 1) }),
            h('h2', { text: stage.name }),
            isCurrent && stage.status !== 'done' ? h('span', { className: 'badge badge-navy', text: 'Current stage' }) : null
          ),
          h('span', { className: 'badge ' + statusBadgeClass(stage.status), text: STATUS_LABELS[stage.status] })
        ),
        h('p', { className: 'muted', text: stage.description }),
        h('div', { className: 'field-row' },
          h('div', { className: 'field' },
            h('label', { for: 'status-' + stage.id, text: 'Stage status' }),
            statusSelect
          ),
          h('div', { className: 'field' },
            h('label', { for: 'date-' + stage.id, text: 'Target date' }),
            dateInput
          )
        ),
        h('div', { className: 'field' },
          h('label', { for: 'notes-' + stage.id, text: 'Stage notes' }),
          notesInput
        )
      ));
    });

    container.appendChild(stack);
  }

  FF.modules.stages = { render: render };
})();
