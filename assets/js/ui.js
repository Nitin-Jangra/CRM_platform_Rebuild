/* ============================================================
   UI — interaction engine
   tabs · menus · modals · drawers · toasts · table engine ·
   kanban dnd · sidebar · timers · svg charts
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () { UI.init(); });

  const UI = {
    init() {
      this.initSidebar();
      this.initMenus();
      this.initTabs();
      this.initModals();
      this.initDrawers();
      this.initToasts();
      this.initTables();
      this.initKanban();
      this.initClocks();
      this.initMisc();
      // hash-based pre-states, e.g. #state=collapsed&menu=notifications
      this.applyHashState();
    },

    /* ---------- Sidebar ---------- */
    initSidebar() {
      const app = document.querySelector('.app');
      if (!app) return;
      document.querySelectorAll('[data-sidebar-collapse]').forEach(btn => {
        btn.addEventListener('click', () => {
          app.classList.toggle('sidebar-collapsed');
          try { localStorage.setItem('sb-collapsed', app.classList.contains('sidebar-collapsed') ? '1' : '0'); } catch (e) {}
        });
      });
      try { if (localStorage.getItem('sb-collapsed') === '1' && document.querySelector('.app-not-collapsible') === null) app.classList.add('sidebar-collapsed'); } catch (e) {}
      // mobile
      const burger = document.querySelector('[data-sidebar-open]');
      const scrim = document.querySelector('.sidebar-scrim');
      if (burger && scrim) {
        burger.addEventListener('click', () => { app.classList.add('sidebar-open'); scrim.classList.add('open'); });
        scrim.addEventListener('click', () => { app.classList.remove('sidebar-open'); scrim.classList.remove('open'); });
      }
      if (window.innerWidth <= 1024) app.classList.add('app-not-collapsible');
    },

    /* ---------- Menus / dropdowns ---------- */
    initMenus() {
      const closeAll = (except) => {
        document.querySelectorAll('.menu.open').forEach(m => { if (m !== except) { m.classList.remove('open'); m._anchor && m._anchor.classList.remove('open'); } });
        document.querySelectorAll('[data-menu].open').forEach(b => { if (b._menu !== except) b.classList.remove('open'); });
      };
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-menu]');
        if (btn) {
          const menu = document.getElementById(btn.getAttribute('data-menu')) || (btn.parentElement && btn.parentElement.querySelector('.menu'));
          if (menu) {
            const willOpen = !menu.classList.contains('open');
            closeAll(menu);
            if (willOpen) {
              // position: default below-left of anchor; .menu-up flips
              menu._anchor = btn; btn.classList.add('open');
              menu.classList.add('open');
              const align = menu.getAttribute('data-align') || (btn.getAttribute('data-menu-align'));
              if (align === 'right') { menu.style.right = '0'; menu.style.left = 'auto'; }
              if (menu.classList.contains('tb-menu') || menu.classList.contains('fixed-pos')) {
                const r = btn.getBoundingClientRect();
                menu.style.top = (r.bottom + 8) + 'px';
                if (align === 'right') { menu.style.right = Math.max(12, window.innerWidth - r.right) + 'px'; menu.style.left = 'auto'; }
                else { menu.style.left = r.left + 'px'; menu.style.right = 'auto'; }
              }
              const input = menu.querySelector('.menu-search input');
              if (input) setTimeout(() => input.focus(), 40);
            }
          }
          e.stopPropagation();
          return;
        }
        if (!e.target.closest('.menu')) closeAll();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
      // menu search
      document.querySelectorAll('.menu-search input').forEach(inp => {
        inp.addEventListener('input', () => {
          const q = inp.value.trim().toLowerCase();
          const menu = inp.closest('.menu');
          menu.querySelectorAll('[data-menu-option]').forEach(opt => {
            opt.style.display = !q || opt.textContent.toLowerCase().includes(q) ? '' : 'none';
          });
        });
      });
      // single-select menu options
      document.querySelectorAll('.menu.selectable').forEach(menu => {
        menu.addEventListener('click', (e) => {
          const opt = e.target.closest('[data-menu-option]');
          if (!opt) return;
          menu.querySelectorAll('[data-menu-option]').forEach(o => o.classList.remove('on'));
          opt.classList.add('on');
          menu.dataset.value = opt.dataset.value || opt.textContent.trim();
          // update trigger label
          const btn = menu._anchor;
          if (btn) {
            const valEl = btn.querySelector('.val');
            if (valEl) valEl.textContent = opt.textContent.trim();
            btn.classList.toggle('set', menu.dataset.value !== opt.dataset.allValue);
          }
          UI._emitFilter(menu);
          closeAll();
          setTimeout(() => closeAll(), 0);
        });
      });
    },

    /* ---------- Tabs ---------- */
    initTabs() {
      document.querySelectorAll('[data-tabs]').forEach(group => {
        const tabs = group.querySelectorAll('[data-tab]');
        const targetId = group.getAttribute('data-tabs');
        const panes = targetId ? document.querySelectorAll('[data-pane="' + targetId + '"]') : [];
        tabs.forEach(tab => {
          tab.addEventListener('click', () => {
            const key = tab.getAttribute('data-tab');
            tabs.forEach(t => t.classList.toggle('on', t === tab));
            panes.forEach(p => p.classList.toggle('hidden', p.getAttribute('data-pane-key') !== key));
            group.dispatchEvent(new CustomEvent('tabchange', { detail: { key, tab }, bubbles: true }));
            // if tab filters a table
            const filterTable = group.getAttribute('data-filter-table');
            if (filterTable) {
              const filterKey = group.getAttribute('data-filter-key') || 'status';
              const engine = UI._tables[filterTable];
              if (engine) { engine.setFilter(filterKey, key === 'all' ? null : key); }
            }
          });
        });
      });
    },

    /* ---------- Modals ---------- */
    initModals() {
      document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-modal-open]');
        if (opener) { e.preventDefault(); UI.modal(opener.getAttribute('data-modal-open'), true); return; }
        const closer = e.target.closest('[data-modal-close]');
        if (closer) { UI.modal(closer.closest('.modal').id, false); return; }
        const m = e.target.closest('.modal');
        if (m && !e.target.closest('.modal-body') && !e.target.closest('.modal-head') && !e.target.closest('.modal-foot')) {
          // scrim click handled by global
        }
      });
      document.querySelectorAll('.modal').forEach(m => {
        m.addEventListener('click', (e) => { if (e.target === m) UI.modal(m.id, false); });
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') document.querySelectorAll('.modal.open').forEach(m => UI.modal(m.id, false));
      });
      // modal tab switching
      document.querySelectorAll('.modal [data-mtabs]').forEach(group => {
        group.querySelectorAll('[data-mtab]').forEach(t => {
          t.addEventListener('click', () => {
            group.querySelectorAll('[data-mtab]').forEach(x => x.classList.remove('on'));
            t.classList.add('on');
            const root = group.closest('.modal');
            root.querySelectorAll('[data-mpane]').forEach(p => {
              p.classList.toggle('hidden', p.getAttribute('data-mpane') !== t.getAttribute('data-mtab'));
            });
          });
        });
      });
    },
    modal(id, open) {
      const m = document.getElementById(id);
      if (!m) return;
      const scrim = m._scrim || (m._scrim = (() => {
        const s = document.createElement('div'); s.className = 'scrim'; document.body.appendChild(s);
        s.addEventListener('click', () => UI.modal(id, false)); return s;
      })());
      m.classList.toggle('open', open);
      scrim.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    },

    /* ---------- Drawers ---------- */
    initDrawers() {
      document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-drawer-open]');
        if (opener) { e.preventDefault(); UI.drawer(opener.getAttribute('data-drawer-open'), true); return; }
        const closer = e.target.closest('[data-drawer-close]');
        if (closer) { UI.drawer(closer.closest('.drawer').id, false); return; }
      });
      document.querySelectorAll('.drawer').forEach(d => {
        d._scrim = document.createElement('div'); d._scrim.className = 'scrim'; document.body.appendChild(d._scrim);
        d._scrim.addEventListener('click', () => UI.drawer(d.id, false));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') document.querySelectorAll('.drawer.open').forEach(d => UI.drawer(d.id, false));
      });
    },
    drawer(id, open) {
      const d = document.getElementById(id);
      if (!d) return;
      d.classList.toggle('open', open);
      d._scrim.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    },

    /* ---------- Toasts ---------- */
    initToasts() {
      this._toasts = document.createElement('div');
      this._toasts.className = 'toasts';
      document.body.appendChild(this._toasts);
      document.addEventListener('click', (e) => {
        const el = e.target.closest('[data-toast]');
        if (!el) return;
        const [msg, kind, sub] = el.getAttribute('data-toast').split('|');
        UI.toast(msg, kind || 'success', sub);
      });
    },
    toast(msg, kind, sub) {
      kind = kind || 'success';
      const ico = { success: 'check-circle', error: 'alert-circle', info: 'info' }[kind] || 'info';
      const t = document.createElement('div');
      t.className = 'toast ' + kind;
      t.innerHTML = '<span class="t-ico">' + I(ico, 13) + '</span><div class="t-msg">' + msg + (sub ? '<div class="t-sub">' + sub + '</div>' : '') + '</div><button class="btn-icon sm t-x">' + I('x', 13) + '</button>';
      this._toasts.appendChild(t);
      t.querySelector('.t-x').addEventListener('click', () => UI._killToast(t));
      setTimeout(() => UI._killToast(t), 3800);
    },
    _killToast(t) {
      if (!t.isConnected) return;
      t.classList.add('leaving');
      setTimeout(() => t.remove(), 240);
    },

    /* ---------- Table engine ---------- */
    _tables: {},
    initTables() {
      document.querySelectorAll('table[data-table]').forEach(table => {
        const id = table.getAttribute('data-table');
        const eng = new TableEngine(table);
        this._tables[id] = eng;
      });
    },

    _emitFilter(menu) {
      const tableId = menu.getAttribute('data-filter-table');
      if (!tableId) return;
      const key = menu.getAttribute('data-filter-key');
      const val = menu.dataset.value;
      const eng = UI._tables[tableId];
      if (!eng) return;
      if (val === '__all') eng.setFilter(key, null);
      else eng.setFilter(key, val);
    },

    /* ---------- Kanban ---------- */
    initKanban() {
      let dragged = null;
      document.querySelectorAll('.kb-card').forEach(card => {
        card.draggable = true;
        card.addEventListener('dragstart', (e) => { dragged = card; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
        card.addEventListener('dragend', () => { card.classList.remove('dragging'); document.querySelectorAll('.kb-col').forEach(c => c.classList.remove('drop-hint')); });
      });
      document.querySelectorAll('[data-kanban-col]').forEach(col => {
        const list = col.querySelector('.kb-cards');
        col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drop-hint'); });
        col.addEventListener('dragleave', () => col.classList.remove('drop-hint'));
        col.addEventListener('drop', (e) => {
          e.preventDefault(); col.classList.remove('drop-hint');
          if (!dragged) return;
          if (list && dragged.parentElement !== list) {
            list.appendChild(dragged);
            const colName = col.getAttribute('data-kanban-col');
            UI.refreshCounts();
            const title = dragged.querySelector('.kb-title');
            UI.toast('Task moved to “' + colName + '”', 'info', title ? title.textContent.trim() : '');
          }
          dragged = null;
        });
      });
    },

    /* ---------- Clocks & timers ---------- */
    initClocks() {
      document.querySelectorAll('[data-clock]').forEach(el => {
        const tick = () => {
          const n = new Date();
          el.textContent = n.toLocaleTimeString('en-IN', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        };
        tick(); setInterval(tick, 1000);
      });
      document.querySelectorAll('[data-timer]').forEach(el => {
        let secs = parseInt(el.getAttribute('data-timer-seconds') || '0', 10);
        const render = () => {
          const h = String(Math.floor(secs / 3600)).padStart(2, '0');
          const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
          const s = String(secs % 60).padStart(2, '0');
          el.textContent = h + ':' + m + ':' + s;
        };
        render();
        el._iv = setInterval(() => { secs++; render(); }, 1000);
        if (el.getAttribute('data-timer-stop') !== null) { clearInterval(el._iv); }
      });
      const checkBtn = document.querySelector('[data-checkin]');
      if (checkBtn) {
        checkBtn.addEventListener('click', () => {
          const card = checkBtn.closest('[data-checkin-card]');
          const timerEl = card && card.querySelector('[data-timer]');
          const live = card && card.querySelector('[data-live-badge]');
          if (!timerEl) return;
          const wasRunning = !!timerEl._iv;
          if (wasRunning) {
            clearInterval(timerEl._iv); timerEl._iv = null;
            checkBtn.innerHTML = I('play', 15) + ' Check in';
            checkBtn.classList.remove('btn-white'); checkBtn.classList.add('btn-primary');
            if (live) { live.className = 'chip gray'; live.innerHTML = '<span class="dot"></span>Not started'; }
            UI.toast('Checked out', 'info', 'Working time recorded for today');
          } else {
            timerEl._iv = setInterval(() => {
              let secs = parseInt(timerEl.getAttribute('data-timer-seconds') || '0', 10) + 1;
              timerEl.setAttribute('data-timer-seconds', secs);
              const h = String(Math.floor(secs / 3600)).padStart(2, '0');
              const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
              const s = String(secs % 60).padStart(2, '0');
              timerEl.textContent = h + ':' + m + ':' + s;
            }, 1000);
            checkBtn.innerHTML = I('pause', 15) + ' Check out';
            checkBtn.classList.remove('btn-primary'); checkBtn.classList.add('btn-white');
            if (live) { live.className = 'chip green'; live.innerHTML = '<span class="dot pulse"></span>Live · in progress'; }
            UI.toast('Checked in', 'success', 'Timer started for today’s shift');
          }
        });
      }
    },

    /* ---------- Misc ---------- */
    initMisc() {
      // chip group single-select (e.g. date pills)
      document.querySelectorAll('[data-chipgroup]').forEach(g => {
        g.querySelectorAll('[data-chip]').forEach(c => {
          c.addEventListener('click', () => {
            g.querySelectorAll('[data-chip]').forEach(x => x.classList.remove('on'));
            c.classList.add('on');
            g.dispatchEvent(new CustomEvent('chipchange', { detail: { key: c.getAttribute('data-chip') }, bubbles: true }));
          });
        });
      });
      // checklist toggles
      document.querySelectorAll('.checkbox input[type=checkbox]').forEach(cb => {
        cb.addEventListener('change', () => {
          const row = cb.closest('[data-checkrow]');
          if (row) row.classList.toggle('done', cb.checked);
        });
      });
      // confirm-demo buttons
      document.querySelectorAll('[data-confirm]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [msg, sub] = btn.getAttribute('data-confirm').split('|');
          UI.toast(msg, 'success', sub);
          const modal = btn.closest('.modal');
          if (modal) UI.modal(modal.id, false);
        });
      });
    },

    /* ---------- Hash states (#state=x) ---------- */
    applyHashState() {
      if (!location.hash) return;
      const params = new URLSearchParams(location.hash.slice(1));
      const st = params.get('state');
      if (st === 'collapsed') {
        const app = document.querySelector('.app');
        if (app) app.classList.add('sidebar-collapsed');
      }
      if (st === 'mobile') {
        document.body.style.minWidth = '390px';
        const shell = document.createElement('div');
        shell.style.cssText = 'position:fixed;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#5458E8,#8A4FDB);z-index:300;';
        document.body.appendChild(shell);
      }
      const openMenu = params.get('open');
      if (openMenu) {
        setTimeout(() => {
          const m = document.getElementById(openMenu);
          const btn = document.querySelector('[data-menu="' + openMenu + '"]');
          if (m && btn) {
            btn.classList.add('open'); m.classList.add('open'); m._anchor = btn;
            const r = btn.getBoundingClientRect();
            m.style.top = (r.bottom + 8) + 'px';
            if (m.classList.contains('align-right') || btn.getAttribute('data-menu-align') === 'right') { m.style.right = Math.max(12, window.innerWidth - r.right) + 'px'; m.style.left = 'auto'; }
            else { m.style.left = r.left + 'px'; }
          }
        }, 120);
      }
      const modalOpen = params.get('modal');
      if (modalOpen) setTimeout(() => UI.modal(modalOpen, true), 120);
    },

    /* ---------- Counts helper ---------- */
    refreshCounts() {
      document.querySelectorAll('[data-count-of]').forEach(el => {
        const sel = el.getAttribute('data-count-of');
        el.textContent = document.querySelectorAll(sel).length;
      });
    }
  };
  window.UI = UI;

  /* ============================================================
     TableEngine — filter / search / sort / paginate / bulk
     Row data via data-* attributes on <tr data-row>.
     ============================================================ */
  function TableEngine(table) {
    this.table = table;
    this.rows = Array.from(table.querySelectorAll('tbody tr[data-row]'));
    this.filters = {};         // key -> value | null
    this.search = '';
    this.sortKey = null; this.sortDir = 1;
    this.page = 1;
    this.pageSize = parseInt(table.getAttribute('data-page-size') || '0', 10) || 0;
    this.selectAll = table.parentElement.querySelector('[data-select-all]') || table.querySelector('[data-select-all]');
    this.bulkBar = document.getElementById(table.getAttribute('data-bulk-bar') || '') || null;
    this.bind();
    this.apply();
  }
  TableEngine.prototype.bind = function () {
    const self = this;
    const tableId = this.table.getAttribute('data-table');
    // search
    document.querySelectorAll('[data-table-search="' + tableId + '"]').forEach(inp => {
      inp.addEventListener('input', () => { self.search = inp.value.trim().toLowerCase(); self.page = 1; self.apply(); });
    });
    // clearable search chip
    // sorts
    this.table.querySelectorAll('th[data-sort]').forEach(th => {
      th.classList.add('sortable');
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        if (self.sortKey === key) self.sortDir *= -1; else { self.sortKey = key; self.sortDir = 1; }
        self.table.querySelectorAll('th[data-sort]').forEach(t => t.classList.remove('sorted', 'asc', 'desc'));
        th.classList.add('sorted', self.sortDir === 1 ? 'asc' : 'desc');
        self.apply();
      });
    });
    // row checkboxes
    this.table.querySelectorAll('tbody tr[data-row] input[type=checkbox]').forEach(cb => {
      cb.addEventListener('click', (e) => e.stopPropagation());
      cb.addEventListener('change', () => {
        cb.closest('tr').classList.toggle('selected', cb.checked);
        self.syncBulk();
      });
    });
    // select all
    if (this.selectAll) {
      this.selectAll.addEventListener('change', () => {
        const vis = self.visibleRows();
        vis.forEach(r => {
          const cb = r.querySelector('input[type=checkbox]');
          if (cb) { cb.checked = self.selectAll.checked; r.classList.toggle('selected', cb.checked); }
        });
        self.syncBulk();
      });
    }
    // pager
    const pager = this.table.parentElement.parentElement.querySelector('[data-pager]') ||
                 (this.table.closest('[data-table-root]') || document).querySelector('[data-pager="' + tableId + '"]');
    if (pager) {
      pager.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page-to]');
        if (!btn) return;
        const to = btn.getAttribute('data-page-to');
        if (to === 'prev') self.page = Math.max(1, self.page - 1);
        else if (to === 'next') self.page = Math.min(self.pageCount, self.page + 1);
        else self.page = parseInt(to, 10);
        self.apply();
      });
      this.pager = pager;
    }
    // filter menus wired via data-filter-table
    document.querySelectorAll('.menu[data-filter-table="' + tableId + '"]').forEach(menu => {
      menu.setAttribute('data-filter-key', menu.getAttribute('data-filter-key') || menu.getAttribute('data-filter-key'));
    });
  };
  TableEngine.prototype.setFilter = function (key, value) {
    if (value === null || value === '__all' || value === undefined || value === '') delete this.filters[key];
    else this.filters[key] = value;
    this.page = 1;
    this.apply();
  };
  TableEngine.prototype.matches = function (row) {
    for (const key in this.filters) {
      const want = String(this.filters[key]).toLowerCase();
      const have = String(row.getAttribute('data-' + key) || '').toLowerCase();
      if (have !== want) return false;
    }
    if (this.search) {
      const txt = (row.getAttribute('data-search') || row.textContent).toLowerCase();
      if (!txt.includes(this.search)) return false;
    }
    return true;
  };
  TableEngine.prototype.visibleRows = function () { return this.rows.filter(r => this.matches(r)); };
  TableEngine.prototype.apply = function () {
    const self = this;
    let vis = this.rows.filter(r => this.matches(r));
    // sort
    if (this.sortKey) {
      vis = vis.slice().sort((a, b) => {
        const av = (a.getAttribute('data-sort-' + self.sortKey) || a.getAttribute('data-' + self.sortKey) || a.textContent).trim();
        const bv = (b.getAttribute('data-sort-' + self.sortKey) || b.getAttribute('data-' + self.sortKey) || b.textContent).trim();
        const an = parseFloat(av), bn = parseFloat(bv);
        let cmp;
        if (!isNaN(an) && !isNaN(bn) && av !== '' && bv !== '') cmp = an - bn;
        else cmp = av.localeCompare(bv);
        return cmp * self.sortDir;
      });
    }
    // paginate
    const total = vis.length;
    this.pageCount = this.pageSize ? Math.max(1, Math.ceil(total / this.pageSize)) : 1;
    if (this.page > this.pageCount) this.page = this.pageCount;
    const slice = this.pageSize ? vis.slice((this.page - 1) * this.pageSize, this.page * this.pageSize) : vis;
    // render
    this.rows.forEach(r => { r.style.display = 'none'; });
    slice.forEach(r => { r.style.display = ''; });
    // empty state
    const emptyEl = document.getElementById(this.table.getAttribute('data-empty') || '');
    if (emptyEl) emptyEl.classList.toggle('hidden', total !== 0);
    // pager info
    if (this.pager) {
      const info = this.pager.querySelector('.info');
      if (info) info.textContent = 'Showing ' + (total === 0 ? 0 : (this.page - 1) * this.pageSize + 1) + '–' + Math.min(total, this.page * this.pageSize) + ' of ' + total;
      const pages = this.pager.querySelector('.pages');
      if (pages) {
        let html = '<button class="pg" data-page-to="prev" aria-label="Previous">' + I('chevron-left', 14) + '</button>';
        const win = [];
        for (let p = 1; p <= this.pageCount; p++) {
          if (p === 1 || p === this.pageCount || Math.abs(p - this.page) <= 1) win.push(p);
        }
        let last = 0;
        win.forEach(p => {
          if (p - last > 1) html += '<span class="pg faint">…</span>';
          html += '<button class="pg' + (p === this.page ? ' on' : '') + '" data-page-to="' + p + '">' + p + '</button>';
          last = p;
        });
        html += '<button class="pg" data-page-to="next" aria-label="Next">' + I('chevron-right', 14) + '</button>';
        pages.innerHTML = html;
      }
    }
    // count targets
    document.querySelectorAll('[data-live-count="' + this.table.getAttribute('data-table') + '"]').forEach(el => {
      const key = el.getAttribute('data-count-key');
      if (key) { el.textContent = vis.filter(r => (r.getAttribute('data-' + key) || '').toLowerCase() === key).length; }
      else el.textContent = vis.length;
    });
    this.syncBulk();
  };
  TableEngine.prototype.syncBulk = function () {
    if (!this.bulkBar) return;
    const checked = this.rows.filter(r => r.classList.contains('selected')).length;
    this.bulkBar.classList.toggle('hidden', checked === 0);
    const count = this.bulkBar.querySelector('[data-bulk-count]');
    if (count) count.textContent = checked;
  };
  window.TableEngine = TableEngine;

  /* ============================================================
     CHARTS — tiny SVG chart builders
     ============================================================ */
  window.Charts = {
    spark(values, w, h, color, opts) {
      w = w || 120; h = h || 34; color = color || 'var(--primary)';
      opts = opts || {};
      const max = Math.max(...values), min = Math.min(...values);
      const span = max - min || 1;
      const step = w / (values.length - 1 || 1);
      const pts = values.map((v, i) => [i * step, h - 3 - ((v - min) / span) * (h - 8)]);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const area = opts.fill ? '<path d="' + path + ' L' + w + ',' + h + ' L0,' + h + ' Z" fill="' + color + '" opacity="0.10"/>' : '';
      const dot = opts.dot ? '<circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="2.6" fill="' + color + '"/>' : '';
      return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" fill="none">' + area + '<path d="' + path + '" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' + dot + '</svg>';
    },
    donut(segments, size, thickness) {
      size = size || 120; thickness = thickness || 14;
      const total = segments.reduce((a, s) => a + s.value, 0) || 1;
      const r = (size - thickness) / 2;
      const c = size / 2;
      let acc = 0;
      const seg = segments.map(s => {
        const frac = s.value / total;
        const a0 = acc * Math.PI * 2 - Math.PI / 2; acc += frac;
        const a1 = acc * Math.PI * 2 - Math.PI / 2;
        const large = (a1 - a0) > Math.PI ? 1 : 0;
        const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0);
        const x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
        if (frac >= 0.999) return '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" stroke="' + s.color + '" stroke-width="' + thickness + '" fill="none"/>';
        return '<path d="M' + x0.toFixed(2) + ',' + y0.toFixed(2) + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ',' + y1.toFixed(2) + '" stroke="' + s.color + '" stroke-width="' + thickness + '" fill="none" stroke-linecap="butt"/>';
      }).join('');
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' + seg + '</svg>';
    },
    bars(items, w, h) {
      // items: [{label, value, color}]
      w = w || 560; h = h || 180;
      const max = Math.max(...items.map(i => i.value)) || 1;
      const gap = 26; const bw = Math.min(44, (w - gap * (items.length - 1)) / items.length);
      let x = (w - (items.length * bw + gap * (items.length - 1))) / 2;
      const parts = items.map(it => {
        const bh = Math.max(4, (it.value / max) * (h - 30));
        const y = h - 22 - bh;
        const label = '<text x="' + (x + bw / 2) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="10.5" fill="var(--text-3)" font-weight="600">' + it.label + '</text>';
        const val = '<text x="' + (x + bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" fill="var(--text-2)" font-weight="700">' + it.value + '</text>';
        const bar = '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="6" fill="' + (it.color || 'var(--primary)') + '"/>' + (it.hover ? '' : '');
        const out = '<g>' + val + bar + label + '</g>';
        x += bw + gap;
        return out;
      }).join('');
      return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img">' + parts + '</svg>';
    },
    line(series, w, h, opts) {
      // series: [{name,color,values[]}] ; opts.xLabels[]
      w = w || 620; h = h || 220; opts = opts || {};
      const padL = 34, padB = 24, padT = 12, padR = 10;
      const iw = w - padL - padR, ih = h - padB - padT;
      const all = series.flatMap(s => s.values);
      const max = Math.max(...all) * 1.15 || 1;
      const n = series[0].values.length;
      let out = '';
      // grid
      for (let g = 0; g <= 4; g++) {
        const y = padT + (ih / 4) * g;
        out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="var(--border)" stroke-width="1"/>';
        out += '<text x="' + (padL - 8) + '" y="' + (y + 3) + '" text-anchor="end" font-size="10" fill="var(--text-3)">' + Math.round(max - (max / 4) * g) + '</text>';
      }
      if (opts.xLabels) {
        opts.xLabels.forEach((lb, i) => {
          const x = padL + (iw / (n - 1)) * i;
          out += '<text x="' + x + '" y="' + (h - 6) + '" text-anchor="middle" font-size="10" fill="var(--text-3)">' + lb + '</text>';
        });
      }
      series.forEach(s => {
        const step = iw / (n - 1 || 1);
        const pts = s.values.map((v, i) => [padL + i * step, padT + ih - (v / max) * ih]);
        const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
        out += '<path d="' + path + '" stroke="' + s.color + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
        pts.forEach(p => { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.8" fill="var(--surface)" stroke="' + s.color + '" stroke-width="2"/>'; });
      });
      return '<svg width="100%" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" style="max-width:' + w + 'px">' + out + '</svg>';
    }
  };
})();
