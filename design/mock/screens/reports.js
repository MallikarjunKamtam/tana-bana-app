/* Report library: every report as the question it answers, its format and when it is sent. Plus a simple report builder. */
TB.screen({
  id: 'reports',
  title: 'Report library',
  sub: 'Ready reports, grouped by when you need them · each one answers one question · any report can be sent on a schedule',
  actions: () => TB.btn('Scheduled reports') + TB.btn('Open monthly report', 'primary', '#/monthly'),
  render({ db }) {
    const css = `<style>
      .rp-g { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 16px; padding: 14px 0; border-top: 1px solid var(--line); }
      .rp-g:first-child { border-top: 0; padding-top: 0; }
      .rp-g h3 { margin: 0; font-size: 15px; color: var(--head); }
      .rp-g .gs { font-size: 12px; color: var(--muted); margin-top: 2px; }
      .rp-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr)); gap: 10px; }
      .rp-c { display: flex; flex-direction: column; gap: 6px; background: var(--surface); border: 1px solid var(--line); border-radius: 9px; padding: 11px 12px; color: var(--text); min-width: 0; }
      a.rp-c:hover { border-color: var(--brand); text-decoration: none; box-shadow: var(--shadow); }
      .rp-c.star { border: 1.5px solid var(--brand); background: linear-gradient(180deg, var(--brand-soft), var(--surface) 60%); }
      .rp-c b { font-size: 13.5px; color: var(--head); }
      .rp-c q { font-size: 12.5px; color: color-mix(in srgb, var(--text) 35%, var(--muted)); quotes: none; line-height: 1.4; }
      .rp-c .rp-ft { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 6px; border-top: 1px dashed var(--line); font-size: 11.5px; color: var(--muted); }
      .rp-fmt { font-size: 10.5px; font-weight: 800; letter-spacing: .04em; padding: 1px 6px; border-radius: 4px; }
      .rp-fmt.pdf { background: var(--bad-soft); color: var(--bad); } .rp-fmt.xls { background: var(--ok-soft); color: var(--ok); }
      .rp-sch { display: inline-flex; align-items: center; gap: 5px; }
      .rp-sch.on::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--ok); }
      .rp-b { display: grid; grid-template-columns: 290px minmax(0, 1fr); gap: 18px; }
      .rp-b h4 { margin: 0 0 6px; font-size: 12px; color: var(--muted); font-weight: 650; }
      .rp-b .chips { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
      .rp-pv td.h { font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
      .rp-pv td.hi { background: var(--ok-soft); color: var(--ok); } .rp-pv td.md { background: var(--warn-soft); color: var(--warn); } .rp-pv td.lo { background: var(--bad-soft); color: var(--bad); }
      .rp-pv th.c { text-align: center; }
      @media (max-width: 1100px) { .rp-b { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 600px) {
        .rp-g { grid-template-columns: minmax(0, 1fr); gap: 10px; }
      }
    </style>`;

    const P = TB.purchase, co = P.co(), show = (c) => P.show(c), many = P.firms().length > 1;
    const kpis = () => `<div class="grid g4">
      ${TB.kpi({ label: 'Ready reports', value: G.reduce((s, g) => s + g[2].length, 0), sub: `in ${G.length} groups · for ${P.whose()}`, tone: 'brand' })}
      ${TB.kpi({ label: 'Sent on a schedule', value: G.reduce((s, g) => s + g[2].filter((x) => x[3]).length, 0), sub: 'to the owner, admins or supervisors', tone: 'ok' })}
      ${TB.kpi({ label: 'Sent this month', value: '186', sub: 'PDF on the phone, Excel by email', tone: 'brand' })}
      ${TB.kpi({ label: 'Next to go out', value: '18:00', sub: 'Towel stock and Orders due, today', tone: 'brand' })}
    </div>`;

    /* name, question, format, schedule (empty = on demand), link */
    const G = [
      ['Daily', 'Every morning or after each shift', [
        ['Daily production summary', 'How much did each unit make yesterday, and where was loom time lost?', 'PDF', 'Every day 07:30 · owner and admins'],
        ['Weaving shift sheet', 'What did each loom make in the shift, and why did it stop?', 'PDF', 'After each approval · supervisor'],
        ['Loom stoppages today', 'Which looms stopped in each unit, for how long and for which reason?', 'Excel', ''],
        ['Attendance today', 'Who came, who did not, who is on half day?', 'PDF', 'Every day 10:00 · supervisors'],
      ]],
      ['Monthly', 'Sent on the 1st for the month just gone', [
        ['Monthly report', 'How did the month go across every process, from yarn in to towels out?', 'PDF', '1st of every month · to the owner', '#/monthly', true],
        ['Loom efficiency by loom', 'Which looms in each unit, and which loom types, stayed under 85%, and why?', 'Excel', '1st of every month · owner, weaving'],
        ['Warping and beams', 'How many beams and metres, by warper and machine?', 'Excel', '1st of every month · Anil Dasari'],
        ['Finishing yield', 'From kg of dyed fabric to good pieces: where were pieces lost?', 'PDF', '1st of every month · owner'],
      ].concat(many ? [['Between our companies', 'What did our companies sell, lend and work for each other, and what is still open?', 'Excel', '', '#/inter-company']] : [])],
      ['Stock', 'What is lying where, and for how long', [
        ['Yarn stock by lot', 'How much yarn of each count is in store, and how old is it?', 'Excel', 'Every Monday 09:00 · owner'],
        ['Grey roll stock', 'Which rolls are waiting for dyeing or cutting, and for how long?', 'Excel', ''],
        ['Towel stock', 'How many packed pieces of each product, free and reserved?', 'PDF', 'Every day 18:00 · sales'],
        ['Packing material and spares', 'What will run out in the next 15 days?', 'PDF', 'Every Monday · Sunita Jadhav'],
      ]],
      ['Jobwork', 'Material sitting with outside parties', [
        ['TFO balance and loss', 'How much yarn is at each TFO party, and what weight was lost?', 'Excel', 'Every Monday · owner'],
        ['Dyeing balance', 'Which dye lots are out, for how many days, and short by how much?', 'PDF', 'Every Monday · owner'],
        ['Work for other parties', 'How much of each party\'s yarn did we use, return and bill?', 'Excel', ''],
      ]],
      ['People', 'Admins and the owner only', [
        ['Wage sheet', 'What does each person earn this month, less advances?', 'Excel', '30th of every month · Meera Kulkarni'],
        ['Performance ranking', 'Who met target, and whose defects came back?', 'PDF', '1st of every month · owner'],
        ['Tasks overdue', 'Which tasks are late, and who has them?', 'PDF', 'Every Saturday · supervisors'],
      ]],
      ['Sales', 'Orders, dispatch and money', [
        ['Orders due and ready', 'What is due this week, what is packed, what is short?', 'PDF', 'Every day 18:00 · owner'],
        ['Sales by customer', 'Who bought what this month, at what rate per piece?', 'Excel', '1st of every month · owner'],
        ['Beam and yarn sales', 'What did we sell to other manufacturers, and is it paid?', 'Excel', ''],
      ]],
      ['Trace', 'From any lot code, back to the yarn bill', [
        ['Lot trace', 'Where did this bale, roll or beam come from, step by step?', 'PDF', '', '#/trace?code=P-DEC26-0231'],
        ['Yarn lot use', 'Where did every kg of one yarn lot go?', 'Excel', '', '#/trace?code=Y-NOV26-14'],
        ['Defects traced back', 'Which looms, weavers and parties caused seconds this month?', 'Excel', '1st of every month · owner'],
      ]],
    ];
    const card = ([n, q, f, sch, href, star]) => {
      const inner = `<b>${n}</b><q>${q}</q><div class="rp-ft"><span class="rp-fmt ${f === 'PDF' ? 'pdf' : 'xls'}">${f}</span><span class="rp-sch${sch ? ' on' : ''}">${sch || 'On demand'}</span></div>`;
      return href ? `<a class="rp-c${star ? ' star' : ''}" href="${href}">${inner}</a>` : `<div class="rp-c">${inner}</div>`;
    };
    const lib = TB.card({
      title: 'All reports', sub: 'Green dot = sent on a schedule. Click a report to open it.',
      right: `<input type="search" id="rp-q" style="height:32px;border:1px solid var(--line);border-radius:7px;padding:0 10px;width:240px;max-width:100%;background:var(--field)" placeholder="Find a report" aria-label="Find a report">`,
      body: G.map(([g, gs, items]) => `<div class="rp-g"><div><h3>${g}</h3><div class="gs">${gs}</div><div class="gs">${items.length} reports</div></div><div class="rp-cards">${items.map(card).join('')}</div></div>`).join(''),
    });

    /* simple builder: loom type by month, efficiency */
    const rows = [['JP', [77.3, 78.7, 77.0, 79.9]], ['DR', [82.5, 83.8, 82.1, 84.9]], ['JR', [78.4, 80.1, 78.3, 81.6]]].map(([k, o]) => { const id = { JP: 'c1', DR: 'c2', JR: 'c3' }[k], v = o.concat(['nov', 'dec'].map((m) => Math.round(TB.ls.month(m, { co: id }).eff * 10) / 10)); const L = db.looms.filter((l) => l.type === k && show(l.co)); return [db.loomTypes[k], L.length, v, L[0] && L[0].co]; }).filter((x) => x[1]);
    const nAll = rows.reduce((s, x) => s + x[1], 0), nUnits = new Set(db.looms.filter((l) => show(l.co)).map((l) => l.unit)).size, tot = P.co() === 'all' && nAll === db.looms.length ? db.mEff : db.months.map((_, i) => rows.reduce((s, x) => s + x[1] * x[2][i], 0) / (nAll || 1));
    const cls = (v) => (v >= 85 ? 'hi' : v >= 80 ? 'md' : 'lo');
    const chip = (t, on) => `<span class="chip${on ? ' on' : ''}">${t}</span>`;
    const builder = TB.card({
      title: 'Make your own report', sub: 'Pick what goes down the side and what to count. The preview fills in at once.',
      right: TB.btn('Download Excel', 'sm') + TB.btn('Schedule it', 'sm') + TB.btn('Save as report', 'sm primary'),
      body: `<div class="rp-b"><div>
          <h4>Rows</h4><div class="chips" data-single="1">${(many ? ['Company'] : []).concat(['Unit', 'Loom', 'Loom type', 'Product', 'Quality', 'Design', 'Employee', 'Party', 'Shift']).map((t) => chip(t, t === 'Loom type')).join('')}</div>
          <h4>Columns</h4><div class="chips" data-single="1">${['Day', 'Week', 'Month', 'Unit'].map((t) => chip(t, t === 'Month')).join('')}</div>
          <h4>Measure</h4><div class="chips" data-single="1">${['kg', 'metres', 'pieces', 'efficiency', 'loss', 'rupees'].map((t) => chip(t, t === 'efficiency')).join('')}</div>
          <h4>Period</h4><select id="rp-per" style="height:32px;border:1px solid var(--line);border-radius:7px;padding:0 8px;width:100%;background:var(--field)"><option>Jul to Dec 2026</option><option>FY 2026-27 so far</option><option>Last 30 days</option></select>
        </div>
        <div><div class="sm b" style="margin-bottom:8px">Preview: loom efficiency by loom type and month (%)</div>
          <div class="scroll-x"><table class="tbl rp-pv"><thead><tr><th>Loom type</th><th class="num">Looms</th>${db.months.map((m) => `<th class="c">${m}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(([t, n, v, c]) => `<tr><td><b>${t}</b> ${P.tag(c)}</td><td class="num">${n}</td>${v.map((x) => `<td class="h ${cls(x)}">${TB.n(x, 1)}</td>`).join('')}</tr>`).join('')}</tbody>
          <tfoot><tr><td>${co === 'all' ? 'All' : TB.esc(P.whose())}, ${nAll} looms in ${nUnits} ${nUnits > 1 ? 'units' : 'unit'}</td><td class="num">${nAll}</td>${tot.map((x) => `<td class="h">${TB.n(x, 1)}</td>`).join('')}</tr></tfoot></table></div>
          <div class="row between" style="margin-top:8px">${TB.legend([{ c: 'var(--ok-soft)', t: '85% and above' }, { c: 'var(--warn-soft)', t: '80 to 85%' }, { c: 'var(--bad-soft)', t: 'Below 80%' }])}<span class="sm muted">* December is month so far</span></div>
          <p class="sm muted" style="margin-top:8px">${show('c1') ? 'Jacquard powerlooms crossed 80% in November, the target is 85%. ' : ''}${show('c2') ? 'Dobby rapiers crossed 85% in November. ' : ''}${show('c3') ? 'Jacquard rapiers are still under the target of 85%. ' : ''}Pick Loom for rows and every row shows its unit, for example ${TB.loom(show('c1') ? 27 : show('c2') ? 43 : 50)}.</p>
        </div></div>`,
    });

    return css + `<div class="stack">
      ${kpis()}
      ${lib}
      ${TB.note('Each card says the question first, so the owner picks by what he wants to know, not by a report name. Open question: should scheduled PDFs go to the phone app, by email, or both?')}
      ${builder}
      ${TB.note('The builder is kept small on purpose: one choice for rows, one for columns, one measure. Anything saved here becomes a card in the library and can be put on a schedule.')}
    </div>`;
  },
});
