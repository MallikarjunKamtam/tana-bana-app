/* Users and roles: four roles, what each can do per area, who logs in, and the audit log of changes. Super admin only. */
TB.screen({
  id: 'users',
  title: 'Users and roles',
  sub: 'Super admin only · 4 roles · login by phone number and a one-time code · every change after approval is kept with its reason',
  actions: () => TB.btn('Download audit log') + TB.btn('Add user', 'primary'),
  render({ db }) {
    const css = `<style>
      .us-roles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .us-r { border: 1px solid var(--line); border-top: 4px solid var(--c); border-radius: 10px; padding: 11px 13px; background: var(--surface); box-shadow: var(--shadow); }
      .us-r b { display: block; font-size: 14px; color: var(--head); }
      .us-r p { font-size: 12.5px; color: color-mix(in srgb, var(--text) 35%, var(--muted)); margin: 4px 0 8px; }
      .us-r span { font-size: 11.5px; color: var(--muted); }
      .us-mx td, .us-mx th { text-align: center; }
      .us-mx td:first-child, .us-mx th:first-child { text-align: left; }
      .us-c { display: inline-flex; flex-direction: column; align-items: center; gap: 1px; }
      .us-c i { font-style: normal; font-size: 12px; font-weight: 700; padding: 2px 10px; border-radius: 5px; min-width: 76px; }
      .us-c small { font-size: 10.5px; color: var(--muted); }
      .us-ap { background: var(--ok); color: var(--surface); } .us-en { background: var(--info-soft); color: var(--info); }
      .us-vw { background: var(--line-2); color: color-mix(in srgb, var(--text) 35%, var(--muted)); } .us-no { background: transparent; color: color-mix(in srgb, var(--muted) 50%, var(--surface)); border: 1px dashed color-mix(in srgb, var(--line-strong) 60%, var(--surface)); }
      .us-rules { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
      .us-rules li { display: flex; gap: 10px; font-size: 13px; align-items: flex-start; }
      .us-rules li b { flex: none; width: 22px; height: 22px; border-radius: 50%; background: var(--inv); color: var(--on-inv); font-size: 11px; display: inline-flex; align-items: center; justify-content: center; }
      .us-co { display: flex; gap: 5px; } .us-co button { border: 1px solid transparent; background: none; padding: 2px; border-radius: 7px; cursor: pointer; } .us-co button[aria-pressed="true"] { border-color: var(--brand); } .us-co button[aria-pressed="false"] .co-tag { background: transparent; color: var(--muted); text-decoration: line-through; font-weight: 500; }
      .us-was { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .us-wa { display: flex; gap: 10px; align-items: flex-start; border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; cursor: pointer; } .us-wa:has(:checked) { border-color: var(--brand); background: var(--brand-soft); }
      .us-wa input { width: 18px; height: 18px; margin: 1px 0 0; accent-color: var(--brand); flex: none; } .us-wa b { display: block; font-size: 13.5px; } .us-wa small { color: var(--muted); font-size: 12px; }
      .us-nm { min-width: 190px; }
      .us-chg { font-variant-numeric: tabular-nums; }
      .us-chg s { color: var(--bad); text-decoration-thickness: 1.5px; }
      .us-chg ins { color: var(--ok); text-decoration: none; font-weight: 700; }
      @media (max-width: 1100px) { .us-roles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 600px) { .us-was { grid-template-columns: minmax(0, 1fr); } .us-roles { grid-template-columns: minmax(0, 1fr); gap: 10px; } }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .us-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;

    /* which sub-companies a person may open. The top bar offers only these. Owner: all, always. Mock: Meera is the admin and Prakash the supervisor of "View as" */
    const G = typeof TB.coList === 'function' && TB.coList().length > 1 && TB.state.setup.answers.group, ROLE_OF = { 'E-004': 'admin', 'E-011': 'sup' }, open = (TB.state.coOpen = TB.state.coOpen || {});
    const coOf = (e) => (e.id === 'E-001' ? TB.coList().map((c) => c.id) : (ROLE_OF[e.id] && G.access && G.access[ROLE_OF[e.id]]) || open[e.id] || [e.co || (db.units.find((u) => u.name.split(' · ')[0] === e.unit) || {}).co || 'c1']);
    const coCell = (e) => { const mine = coOf(e), fix = e.id === 'E-001' || e.role === 'Employee' || TB.state.role !== 'super'; return `<div class="us-co">${TB.coList().filter((c) => !fix || mine.includes(c.id)).map((c) => (fix ? TB.coTag(c.id) : `<button type="button" data-us-co="${e.id}|${c.id}" aria-pressed="${mine.includes(c.id)}" aria-label="${TB.esc(e.name)} may open ${TB.esc(c.name)}" title="${TB.esc(c.name)}">${TB.coTag(c.id)}</button>`)).join('')}</div>`; };

    const roles = `<div class="us-roles">
      <div class="us-r" style="--c:var(--bad)"><b>Super admin</b><p>Sees and changes everything, sets roles and targets, and can unlock any approved entry.</p><span>1 user · Shrikant</span></div>
      <div class="us-r" style="--c:var(--warn)"><b>Admin</b><p>Approves entries, sees rupee values, runs wages and reports. Cannot change roles.</p><span>1 user · Meera Kulkarni</span></div>
      <div class="us-r" style="--c:var(--info)"><b>Supervisor</b><p>Enters production for their own unit and shift and sends it for approval. Sees quantities, never rupees.</p><span>${db.employees.filter((e) => e.role === 'Supervisor').length} users</span></div>
      <div class="us-r" style="--c:var(--muted)"><b>Employee</b><p>Uses the phone only: own tasks, own output and attendance, and floor entries where allowed.</p><span>9 of ${db.units.reduce((t, u) => t + u.staff, 0) - db.employees.filter((e) => e.role !== 'Employee').length} have a login</span></div>
    </div>`;

    const C = { A: ['Approve', 'us-ap'], E: ['Enter', 'us-en'], V: ['View', 'us-vw'], N: ['No access', 'us-no'], Y: ['Allowed', 'us-ap'], O: ['Optional', 'us-en'] };
    const cell = (s) => { const [k, note] = s.split('|'); return `<span class="us-c"><i class="${C[k][1]}">${C[k][0]}</i>${note ? `<small>${note}</small>` : ''}</span>`; };
    const W = TB.waSummary, sups = W.PEOPLE.filter((p) => p.role === 'sup');
    const lim = TB.adv ? TB.inr(TB.adv.R.admin) : 'the limit';
    const M = [
      ['Goods inward', 'A', 'A', 'E|no ₹', 'N'],
      ['Jobwork (TFO, dyeing, other parties)', 'A', 'A', 'E|no ₹', 'N'],
      ['Warping', 'A', 'A', 'E', 'E|own beams, phone'],
      ['Weaving entry', 'A', 'A', 'E|own unit and shift', 'V|own looms'],
      ['Finishing (cutting to packing)', 'A', 'A', 'E', 'E|own pieces, phone'],
      ['Stock (yarn, rolls, towels, stores)', 'A', 'A', 'V|no ₹', 'N'],
      ['Sales and dispatch', 'A', 'A', 'N', 'N'],
      ['Employees and wages', 'A', 'A', 'V|attendance only', 'V|own'],
      ['Advances: recommend', 'Y', 'Y', 'Y|own unit, sees no amounts', 'N|asks from the phone'],
      ['Advances: approve inside the limit', 'Y', `Y|up to ${lim}`, 'N', 'N'],
      ['Advances: approve any amount', 'Y', 'N', 'N', 'N'],
      ['Advances: write off a balance', 'Y|with a reason', 'N', 'N', 'N'],
      ['Targets and tasks', 'A', 'E', 'E|tasks only', 'V|own tasks'],
      ['Reports', 'V|all', 'V|all', 'V|own unit, no ₹', 'N'],
      ['WhatsApp summary: on demand', 'Y|all parts', 'Y|own companies', W.PERM.sup.demand ? `O|${sups.filter((p) => p.demand).length} of ${sups.length}, own unit, no ₹` : 'N|you can allow it', 'N'],
      ['WhatsApp summary: manage schedules', 'Y', 'Y|own companies', W.PERM.sup.plan ? 'O|own unit, no ₹' : 'N|you can allow it', 'N'],
      ['Setup (products, machines, parties)', 'E', 'E', 'V', 'N'],
      ['Users and roles', 'E', 'N', 'N', 'N'],
    ];
    const matrix = TB.card({
      title: 'What each role can do', sub: 'Approve includes Enter and View. "no ₹" means rates, wages and prices are hidden.', flush: true,
      right: TB.legend([{ c: 'var(--ok)', t: 'Approve' }, { c: 'var(--info)', t: 'Enter' }, { c: 'color-mix(in srgb, var(--muted) 40%, var(--surface))', t: 'View' }, { c: 'var(--line-2)', t: 'No access' }]),
      body: `<div class="scroll-x"><table class="tbl us-mx"><thead><tr><th>Area</th><th>Super admin</th><th>Admin</th><th>Supervisor</th><th>Employee</th></tr></thead>
        <tbody>${M.map(([a, ...r]) => `<tr><td><b>${a}</b></td>${r.map((x) => `<td>${cell(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    });

    /* WhatsApp summary: super admin and admin always may, supervisors only when it is switched on here */
    const wsw = (key, t, d) => `<label class="us-wa"><input type="checkbox" role="switch" data-us-wa="${key}"${W.PERM.sup[key] ? ' checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`;
    const wa = TB.card({
      title: 'WhatsApp summary for supervisors', sub: 'Super admin and admin: always on. Employee: always off.', right: TB.btn('Pick the people', 'sm', '#/wa-summary?tab=who'),
      body: `<div class="us-was">${wsw('demand', 'May ask for it on demand', 'Own unit, no rupee amounts, 6 a day')}${wsw('plan', 'May manage schedules', 'Only for the own unit and the own number')}</div>`,
    });

    /* users who log in, from DB.employees */
    const scope = { 'E-001': 'All units', 'E-004': 'All units', 'E-011': 'Unit 1 · shift A', 'E-012': 'Unit 1 · shift B', 'E-021': 'Unit 2 · store and warping', 'E-031': 'Unit 3', 'E-024': 'Unit 4', 'E-026': 'Unit 5' };
    const seen = { 'E-001': ['Today 07:41', 'ok'], 'E-004': ['Today 14:50', 'ok'], 'E-011': ['Today 15:12', 'ok'], 'E-012': ['Today 15:20', 'ok'], 'E-021': ['Today 13:45', 'ok'], 'E-031': ['Today 15:05', 'ok'], 'E-024': ['Today 14:32', 'ok'], 'E-026': ['Today 13:58', 'ok'],
      'E-104': ['Today 15:06', 'ok'], 'E-107': ['Today 14:58', 'ok'], 'E-131': ['Today 08:10', 'ok'], 'E-201': ['Today 13:41', 'ok'], 'E-206': ['Yesterday 18:02', ''], 'E-308': ['Today 12:30', 'ok'],
      'E-322': ['22 Dec', 'warn'], 'E-329': ['Today 11:15', 'ok'], 'E-135': ['Today 09:02', 'ok'] };
    const phone = (id) => '98xxx x' + String((parseInt(id.slice(2), 10) * 389) % 9000 + 1000);
    const users = db.employees.filter((e) => seen[e.id]);
    const roleTone = { 'Super admin': 'bad', Admin: 'warn', Supervisor: 'info', Employee: '' };
    const list = TB.card({
      title: 'Users who log in', sub: users.length + ' of 124 people have a login.' + (G ? ' Press a company to open or close it for that person.' : ''), flush: true,
      right: `<div class="seg" data-single="1"><button class="on">All</button><button>Admins</button><button>Supervisors</button><button>Employees</button></div>`,
      body: TB.table({
        dense: true,
        cols: [
          { k: 'name', t: 'Name', f: (v, r) => `<div class="us-nm">${TB.emp(v, r.id + ' · ' + r.job)}</div>` },
          { k: 'role', t: 'Role', f: (v) => TB.pill(v, roleTone[v]) },
          { k: 'id', t: 'Unit scope', nowrap: true, f: (v, r) => scope[v] || (r.machine && /^Looms? \d/.test(r.machine) ? TB.loom(r.machine, { long: true }) : r.unit + (r.machine ? ' · ' + r.machine.replace('Sewing machine ', '').replace('Warping machine ', '') : '')) },
          ...(G ? [{ k: 'co', t: 'Companies', f: (v, r) => coCell(r) }] : []),
          { k: 'ph', t: 'Phone login', nowrap: true, f: (v, r) => `<span class="mono">${phone(r.id)}</span><span class="sub">one-time code</span>` },
          { k: 'ls', t: 'Last seen', nowrap: true, f: (v, r) => TB.pill(seen[r.id][0], seen[r.id][1]) },
        ],
        rows: users,
      }),
    });

    const audit = TB.card({
      title: 'Audit log', sub: 'Who changed what and when. Changes after approval always carry a reason.', flush: true,
      right: `<div class="seg" data-single="1"><button>After approval</button><button class="on">All changes</button></div>`,
      body: TB.table({
        dense: true,
        cols: [
          { k: 'w', t: 'When', nowrap: true }, { k: 'u', t: 'Who', f: (v) => TB.emp(v) },
          { k: 'what', t: 'What changed' }, { k: 'chg', t: 'Change', nowrap: true, f: (v) => (v ? `<span class="us-chg"><s>${v[0]}</s> to <ins>${v[1]}</ins></span>` : '<span class="muted">-</span>') },
          { k: 'why', t: 'Reason', f: (v) => (v ? `"${v}"` : '<span class="muted">not needed</span>') }, { k: 'st', t: 'Entry was', f: (v) => TB.pill(v, v === 'Approved' ? 'ok' : v === 'Unlocked' ? 'bad' : '') },
        ],
        rows: [
          { w: '26 Dec 15:10', u: 'Prakash Yemul', what: `Sent shift sheet, ${TB.loom([1, 20], { long: true })}, 26 Dec shift A, for approval`, chg: null, why: '', st: 'Draft' },
          { w: '25 Dec 17:40', u: 'Sunita Jadhav', what: 'Seconds on dye lot D-DEC26-016, checking 25 Dec', chg: ['34', '36'], why: '', st: 'Draft' },
          { w: '21 Dec 12:05', u: 'Meera Kulkarni', what: 'Approved yarn inward Y-DEC26-05, 4,000 kg', chg: null, why: '', st: 'Approved' },
          { w: '20 Dec 18:30', u: 'Shrikant', what: 'Unlocked dyeing inward of D-DEC26-024 and changed pieces', chg: ['1,060', '1,080'], why: 'Dyer\'s second challan found', st: 'Unlocked' },
          { w: '1 Dec 10:00', u: 'Meera Kulkarni', what: 'Stitching rate, bath towel 30 × 60', chg: ['₹1.70', '₹1.80'], why: 'New rate list from 1 Dec', st: 'Approved' },
          { w: '1 Dec 09:15', u: 'Shrikant', what: 'Role of Anil Dasari', chg: ['Employee', 'Supervisor'], why: 'Now in charge of Unit 2', st: 'Approved' },
          { w: '27 Nov 10:12', u: 'Meera Kulkarni', what: `Metres in the shift entry, ${TB.loom(27, { long: true })}, 26 Nov shift A. Roll R-NOV26-142 went from 280 to 284 m`, chg: ['29', '33'], why: 'recount', st: 'Approved' },
          { w: '1 Oct 09:00', u: 'Shrikant', what: 'Unit of looms 39 and 40 (loom moved, history kept)', chg: ['Unit 2', 'Unit 1'], why: 'Unit 2 became the warping shed', st: 'Approved' },
        ],
      }),
    });

    const rules = TB.card({
      title: 'Rules', sub: 'Short and the same for every area',
      body: `<ul class="us-rules">
        <li><b>1</b><span>An entry locks when an admin approves it.</span></li>
        <li><b>2</b><span>A change after approval needs a reason. The old and the new value are both kept.</span></li>
        <li><b>3</b><span>Admins and the super admin can change an approved entry. Supervisors cannot.</span></li>
        <li><b>4</b><span>Supervisors never see rupees: rates, wages, purchase and sale prices are hidden.</span></li>
        <li><b>5</b><span>A user sees only the companies and units in their scope. A supervisor's Home shows only the own unit.</span></li>
        <li><b>6</b><span>Nothing is deleted. A wrong entry is cancelled with a reason and stays in the log.</span></li>
      </ul>`,
    });

    const html = css + `<div class="stack us-page">
      ${roles}
      ${matrix}
      ${wa}
      ${TB.note('Login is by phone number and a one-time code, so nobody shares a password and the log always shows a real person. Open question for the owner: may a supervisor correct their own entry for one hour after approval without asking an admin?')}
      <div class="grid s21">${list}<div class="stack">${rules}${TB.note('The log keeps changes to drafts too, but they need no reason because the entry is still being filled. "After approval" shows only the changes that needed a reason.')}</div></div>
      ${audit}
    </div>`;
    return TB.purchase && TB.purchase.mask ? TB.purchase.mask(html) : html; // no rupees for a role that may not see them
  },
  mount(el) {
    const db = window.DB;
    el.querySelectorAll('[data-us-co]').forEach((b) => b.addEventListener('click', () => {
      const [id, co] = b.dataset.usCo.split('|'), key = { 'E-004': 'admin', 'E-011': 'sup' }[id], g = TB.state.setup.answers.group, e = db.employees.find((x) => x.id === id), own = (db.units.find((u) => u.name.split(' · ')[0] === e.unit) || {}).co || 'c1';
      const now = (key && g.access && g.access[key]) || TB.state.coOpen[id] || [own], next = now.includes(co) ? now.filter((x) => x !== co) : TB.coList().map((c) => c.id).filter((x) => now.includes(x) || x === co);
      if (!next.length || (e.role === 'Supervisor' && !next.includes(own))) return; // at least one company, and a supervisor keeps the own one
      if (key) (g.access = g.access || {})[key] = next; else TB.state.coOpen[id] = next;
      const y = scrollY, box = b.closest('.scroll-x'), x = box ? box.scrollLeft : 0; TB.render(); scrollTo(0, y);
      const nb = document.querySelector(`[data-us-co="${id}|${co}"]`); if (nb) { nb.closest('.scroll-x').scrollLeft = x; nb.focus({ preventScroll: true }); }
    }));
    el.querySelectorAll('[data-us-wa]').forEach((i) => i.addEventListener('change', () => {
      const k = i.dataset.usWa, y = scrollY; TB.waSummary.setPerm('sup', k, i.checked); TB.render(); scrollTo(0, y);
      const n = document.querySelector(`[data-us-wa="${k}"]`); if (n) n.focus({ preventScroll: true });
    }));
  },
});
