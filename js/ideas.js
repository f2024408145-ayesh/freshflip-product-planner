/* ==========================================================================
   FreshFlip — Idea Board Module
   CRUD for product ideas shown as cards, modal form with validation
   (title required), confirmation before deleting, live scorecard rank badge.
   ========================================================================== */

(function () {
  'use strict';
  var FF = window.FreshFlip;
  var h = FF.h;

  function openIdeaModal(existing) {
    var isEdit = Boolean(existing);
    var titleInput = h('input', {
      type: 'text',
      id: 'ideaTitleInput',
      className: 'input',
      maxlength: 120,
      required: true,
      placeholder: 'e.g. FreshFlip Smart Lid',
      value: isEdit ? existing.title : ''
    });
    var titleError = h('span', { className: 'field-error', id: 'ideaTitleError', hidden: true });

    var descInput = h('textarea', {
      id: 'ideaDescInput',
      className: 'textarea',
      maxlength: 1000,
      placeholder: 'What does the product do and how does it work?'
    }, isEdit ? existing.description : '');

    var targetInput = h('input', {
      type: 'text',
      id: 'ideaTargetInput',
      className: 'input',
      maxlength: 240,
      placeholder: 'e.g. Students, working professionals, small families',
      value: isEdit ? existing.targetCustomer : ''
    });

    var problemInput = h('textarea', {
      id: 'ideaProblemInput',
      className: 'textarea',
      maxlength: 600,
      placeholder: 'What real customer pain point does this solve?'
    }, isEdit ? existing.problemSolved : '');

    var dateInput = h('input', {
      type: 'date',
      id: 'ideaDateInput',
      className: 'input',
      value: isEdit ? existing.createdAt : FF.todayISO()
    });

    var form = h('form', {
      className: 'stack-sm',
      novalidate: true
    },
      h('div', { className: 'field' },
        h('label', { for: 'ideaTitleInput' }, 'Idea title ', h('span', { className: 'field-error', text: '*' })),
        titleInput,
        titleError
      ),
      h('div', { className: 'field' },
        h('label', { for: 'ideaDescInput', text: 'Description' }),
        descInput
      ),
      h('div', { className: 'field-row' },
        h('div', { className: 'field' },
          h('label', { for: 'ideaTargetInput', text: 'Target customer' }),
          targetInput
        ),
        h('div', { className: 'field' },
          h('label', { for: 'ideaDateInput', text: 'Date created' }),
          dateInput
        )
      ),
      h('div', { className: 'field' },
        h('label', { for: 'ideaProblemInput', text: 'Problem solved' }),
        problemInput
      )
    );

    var modal;

    function handleSave(e) {
      if (e) e.preventDefault();
      var title = titleInput.value.trim();
      if (!title) {
        titleInput.classList.add('is-invalid');
        titleError.textContent = 'Please enter a title for this idea.';
        titleError.hidden = false;
        titleInput.focus();
        return;
      }
      titleInput.classList.remove('is-invalid');
      titleError.hidden = true;

      var st = FF.getState();
      if (isEdit) {
        existing.title = title;
        existing.description = descInput.value.trim();
        existing.targetCustomer = targetInput.value.trim();
        existing.problemSolved = problemInput.value.trim();
        existing.createdAt = dateInput.value || existing.createdAt || FF.todayISO();
        FF.commit('ideas');
        FF.showToast('Updated "' + title + '"');
      } else {
        var newId = FF.uid('idea');
        st.ideas.push({
          id: newId,
          title: title,
          description: descInput.value.trim(),
          targetCustomer: targetInput.value.trim(),
          problemSolved: problemInput.value.trim(),
          createdAt: dateInput.value || FF.todayISO(),
          isMain: false
        });
        st.scores[newId] = {};
        st.criteria.forEach(function (c) {
          st.scores[newId][c.id] = 3;
        });
        FF.commit('ideas');
        FF.showToast('Added "' + title + '" — score it in the Scorecard!');
      }
      modal.close();
    }

    titleInput.addEventListener('input', function () {
      if (titleInput.value.trim()) {
        titleInput.classList.remove('is-invalid');
        titleError.hidden = true;
      }
    });
    form.addEventListener('submit', handleSave);

    modal = FF.openModal({
      title: isEdit ? 'Edit Idea' : 'Add New Product Idea',
      body: form,
      actions: [
        h('button', { type: 'button', className: 'btn', onClick: function () { modal.close(); } }, 'Cancel'),
        h('button', { type: 'button', className: 'btn btn-primary', onClick: handleSave }, isEdit ? 'Save changes' : 'Add idea')
      ],
      initialFocus: titleInput
    });
  }

  function confirmDeleteIdea(idea) {
    FF.confirmDialog({
      title: 'Delete idea?',
      message: 'Are you sure you want to delete "' + idea.title + '"? Its scorecard ratings will also be removed.',
      confirmLabel: 'Delete idea',
      danger: true,
      onConfirm: function () {
        var st = FF.getState();
        st.ideas = st.ideas.filter(function (item) { return item.id !== idea.id; });
        delete st.scores[idea.id];
        FF.commit('ideas');
        FF.showToast('Deleted "' + idea.title + '"');
      }
    });
  }

  function render(container) {
    FF.clear(container);
    var st = FF.getState();
    var sc = FF.getScorecardResults(st);
    var rankMap = {};
    sc.ranked.forEach(function (entry) { rankMap[entry.idea.id] = entry; });

    var header = h('div', { className: 'view-header' },
      h('div', { className: 'view-title-group' },
        h('h1', { text: 'Idea Board' }),
        h('p', { className: 'view-lead', text: 'Capture, refine, and compare product ideas before investing in development. Every idea feeds straight into the Weighted Scorecard.' })
      ),
      h('div', { className: 'view-actions' },
        h('span', { className: 'badge badge-neutral', text: st.ideas.length + (st.ideas.length === 1 ? ' idea' : ' ideas') }),
        h('button', {
          type: 'button',
          className: 'btn btn-primary',
          id: 'btnAddIdea',
          onClick: function () { openIdeaModal(null); }
        }, FF.icon('plus', 16), 'Add Idea')
      )
    );

    container.appendChild(header);

    if (st.ideas.length === 0) {
      container.appendChild(h('div', { className: 'empty-state' },
        FF.icon('ideas', 36),
        h('h2', { text: 'No ideas yet' }),
        h('p', { text: 'Add your first product idea or reset to the FreshFlip sample plan.' }),
        h('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: function () { openIdeaModal(null); }
        }, FF.icon('plus', 16), 'Add your first idea')
      ));
      return;
    }

    var grid = h('div', { className: 'grid-cards' });
    st.ideas.forEach(function (idea) {
      var rankInfo = rankMap[idea.id];
      var isTop = rankInfo && rankInfo.rank === 1;
      var badges = h('div', { className: 'flex-wrap' });

      if (rankInfo) {
        badges.appendChild(h('span', {
          className: 'badge ' + (isTop ? 'badge-navy' : 'badge-neutral'),
          text: '#' + rankInfo.rank + ' · ' + rankInfo.score.toFixed(1)
        }));
        badges.appendChild(h('span', {
          className: 'badge badge-' + rankInfo.decision,
          text: rankInfo.decisionLabel
        }));
      }

      var card = h('article', {
        className: 'idea-card' + (isTop ? ' is-top' : ''),
        dataset: { ideaId: idea.id }
      },
        h('div', { className: 'idea-card-head' },
          h('h2', { className: 'idea-card-title', text: idea.title })
        ),
        badges,
        h('p', {
          className: 'idea-card-desc',
          text: idea.description || 'No description added yet.'
        }),
        h('div', { className: 'idea-meta' },
          h('div', { className: 'idea-meta-row' },
            h('span', { className: 'idea-meta-label', text: 'Target customer' }),
            h('span', { text: idea.targetCustomer || 'Not specified' })
          ),
          h('div', { className: 'idea-meta-row' },
            h('span', { className: 'idea-meta-label', text: 'Problem solved' }),
            h('span', { text: idea.problemSolved || 'Not specified' })
          )
        ),
        h('div', { className: 'idea-card-foot' },
          h('span', { className: 'subtle', text: 'Created ' + FF.formatDate(idea.createdAt) }),
          h('div', { className: 'idea-card-actions' },
            h('button', {
              type: 'button',
              className: 'btn btn-sm',
              'aria-label': 'Edit ' + idea.title,
              onClick: function () { openIdeaModal(idea); }
            }, FF.icon('edit', 15), 'Edit'),
            h('button', {
              type: 'button',
              className: 'btn btn-sm btn-danger',
              'aria-label': 'Delete ' + idea.title,
              onClick: function () { confirmDeleteIdea(idea); }
            }, FF.icon('trash', 15), 'Delete')
          )
        )
      );

      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  FF.modules.ideas = { render: render, openIdeaModal: openIdeaModal };
})();
