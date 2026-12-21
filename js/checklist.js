/* ==========================================================================
   FreshFlip — Pricing Factors Checklist Module
   Grouped into Internal factors and External factors, each item has a
   checkbox plus an optional note, with live progress ("7 of 12 considered").
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  function renderGroup(title, subtitle, items, onToggle) {
    var progressText = h('span', { className: 'badge badge-go' });
    var progressFill = h('div', { className: 'progress-fill progress-fill-green' });

    function updateGroupProgress() {
      var done = items.filter(function (i) { return i.checked; }).length;
      var total = items.length;
      var pct = total > 0 ? Math.round((done / total) * 100) : 0;
      progressText.textContent = done + ' of ' + total + ' considered';
      progressText.className = 'badge ' + (done === total ? 'badge-go' : (done > 0 ? 'badge-info' : 'badge-neutral'));
      progressFill.style.width = pct + '%';
    }

    // Group items by category while preserving order
    var groups = [];
    var groupMap = {};
    items.forEach(function (item) {
      if (!groupMap[item.category]) {
        groupMap[item.category] = [];
        groups.push({ name: item.category, items: groupMap[item.category] });
      }
      groupMap[item.category].push(item);
    });

    var card = h('section', { className: 'card stack-sm' },
      h('div', { className: 'card-header' },
        h('div', null,
          h('h2', { text: title }),
          h('p', { className: 'card-subtitle', text: subtitle })
        ),
        progressText
      ),
      h('div', { className: 'progress-track' }, progressFill)
    );

    groups.forEach(function (g) {
      var list = h('div', { className: 'checklist-list' });
      g.items.forEach(function (item) {
        var checkId = 'chk-' + item.id;
        var noteId = 'note-' + item.id;

        var rowWrap = h('div', { className: 'checklist-item' + (item.checked ? ' is-checked' : '') });
        var checkbox = h('input', {
          type: 'checkbox',
          id: checkId,
          checked: item.checked
        });
        var noteInput = h('input', {
          type: 'text',
          id: noteId,
          className: 'input',
          maxlength: 500,
          placeholder: 'Optional note or evidence...',
          'aria-label': 'Note for ' + item.title,
          value: item.note || ''
        });

        checkbox.addEventListener('change', function () {
          item.checked = checkbox.checked;
          rowWrap.classList.toggle('is-checked', item.checked);
          updateGroupProgress();
          FF.commit('checklist-live');
          onToggle();
        });

        noteInput.addEventListener('input', function () {
          item.note = noteInput.value;
          FF.commit('checklist-live');
        });

        rowWrap.appendChild(h('label', { className: 'checklist-row', for: checkId },
          checkbox,
          h('span', { className: 'checklist-text' },
            h('span', { className: 'checklist-title', text: item.title }),
            h('span', { className: 'checklist-desc', text: item.detail })
          )
        ));
        rowWrap.appendChild(noteInput);
        list.appendChild(rowWrap);
      });

      card.appendChild(h('div', { className: 'stack-sm mt-1' },
        h('h3', { className: 'subtle', style: 'text-transform:uppercase;letter-spacing:0.04em;font-weight:800;', text: g.name }),
        list
      ));
    });

    updateGroupProgress();
    return card;
  }

  function render(container) {
    FF.clear(container);
    var st = FF.getState();

    var overallBadge = h('span', { className: 'badge badge-navy', id: 'checklistOverallBadge' });
    function updateOverall() {
      var stats = FF.getChecklistStats(st);
      overallBadge.textContent = stats.totalDone + ' of ' + stats.totalCount + ' total (' + stats.pct + '%)';
    }
    updateOverall();

    container.appendChild(h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Pricing Factors Checklist' }),
        h('p', { className: 'view-lead', text: 'Verify both internal and external pricing factors before locking your launch price. Add short notes to document evidence.' })
      ),
      h('div', { className: 'view-actions' }, overallBadge)
    ));

    container.appendChild(h('div', { className: 'grid-2' },
      renderGroup(
        'Internal Factors',
        'Marketing objectives, marketing-mix strategy, costs, and organizational considerations.',
        st.checklist.internal,
        updateOverall
      ),
      renderGroup(
        'External Factors',
        'Market and demand, competitors, economy, resellers/channels, and government regulations.',
        st.checklist.external,
        updateOverall
      )
    ));
  }

  FF.modules.checklist = { render: render };
})();
