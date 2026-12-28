/* Start here: what these mock screens are, how the notebook pages map to them, and what is still open. */
TB.screen({
  id: 'start',
  title: 'Start here',
  sub: 'Mock screens only. Nothing is saved and every number, name and bill is invented. Click through, then tell me what to change.',
  render() {
    const css = `<style>
      .sh-flow { display: grid; grid-template-columns: repeat(6, minmax(140px, 1fr)); gap: 12px 26px; overflow-x: auto; padding: 2px 0 6px; }
      .sh-b { position: relative; border: 1px solid var(--line); border-top: 4px solid var(--c); border-radius: 9px; background: var(--surface); padding: 10px 11px; display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; }
      .sh-b::after { content: ""; position: absolute; right: -20px; top: 50%; width: 14px; height: 2px; background: var(--muted); }
      .sh-b::before { content: ""; position: absolute; right: -21px; top: calc(50% - 4px); border: 5px solid transparent; border-left-color: var(--muted); border-right: 0; }
      .sh-b.last::after, .sh-b.last::before { display: none; }
      .sh-b.out { background: repeating-linear-gradient(135deg, var(--surface) 0 9px, var(--paper) 9px 13px); }
      .sh-b .stage, .sh-b .tag { align-self: flex-start; }
      .sh-b b { color: var(--head); font-size: 13.5px; }
      .sh-b .w { color: var(--muted); font-size: 11.5px; }
      .sh-b a { font-weight: 600; }
      .sh-how { display: grid; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr)); gap: 12px; }
      .sh-how div { border: 1px solid var(--line); border-radius: 9px; padding: 11px 12px; background: var(--surface); font-size: 13px; }
      .sh-how b { display: block; color: var(--head); margin-bottom: 2px; }
      .sh-d { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 22px; margin: 0; padding: 0; list-style: none; font-size: 13px; }
      .sh-d li { padding: 8px 0; border-bottom: 1px solid var(--line-2); }
      .sh-q { counter-reset: q; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 22px; margin: 0; padding: 0; list-style: none; }
      .sh-q li { counter-increment: q; display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 8px; font-size: 13px; padding: 7px 0; border-bottom: 1px solid var(--line-2); }
      .sh-q li::before { content: counter(q); width: 24px; height: 24px; border-radius: 50%; background: var(--inv); color: var(--on-inv); font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; }
      .sh-q b { display: block; }
      @media (max-width: 1100px) { .sh-how { grid-template-columns: repeat(2, minmax(0, 1fr)); } .sh-q, .sh-d { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 600px) {
        .sh-how { grid-template-columns: minmax(0, 1fr); }
        /* the two notebook tables are sentences, not numbers: on a phone each row becomes a small card */
        .sh-t .scroll-x > table, .sh-t tbody, .sh-t tr, .sh-t td { display: block; width: auto; min-width: 0; }
        .sh-t thead { display: none; }
        .sh-t tbody tr { padding: 10px 12px; border-bottom: 1px solid var(--line-2); }
        .sh-t tbody tr:hover td { background: transparent; }
        .sh-t td { border: 0; padding: 2px 0; }
        .sh-t td:not(:first-child)::before { display: block; font-size: 10.5px; letter-spacing: .05em; text-transform: uppercase; color: var(--muted); font-weight: 650; margin-top: 4px; }
        .sh-map td:nth-child(2)::before { content: "${TB.t('Items')}"; }
        .sh-map td:nth-child(3)::before { content: "${TB.t('Screen')}"; }
        .sh-map td:nth-child(4)::before { content: "${TB.t('What I added around it')}"; }
        .sh-ext td:nth-child(2)::before { content: "${TB.t('Screen')}"; }
      }
    </style>`;
    const b = (st, name, where, code, link, label, cls = '') => `<div class="sh-b ${cls}" style="--c:var(--st-${st})">${TB.stage(st, name)}<span class="w">${where}</span>${code ? `<span>${code}</span>` : ''}<a href="#/${link}">${label}</a></div>`;

    const how = `<div class="sh-how">
      <div><b>Menu on the left</b>${TB.NAV.reduce((n, g) => n + g.items.length, 0)} screens in ${TB.NAV.length} groups, in the order the work flows: buying, jobwork, production, stock and sales, between our companies, people, reports, setup.</div>
      <div><b>“Company” at the top</b>One parent, Yemul Textiles, with 3 companies: Yemul Industries (Units 1, 2 and 3), Yemul Udyog (Unit 4) and Madhavi Udyog (Unit 5). Pick one, or all together.</div>
      <div><b>“View as” at the top</b>Switch between super admin, admin, supervisor and employee to see what each one gets in the menu. Supervisors do not see rupees.</div>
      <div><b>Design notes</b>Yellow boxes explain a choice or ask a question. Small blue numbers on form fields are the item numbers from your notebook. Green “added” marks a field I propose. Switch them off at the top.</div>
      <div><b>Yellow tags are lot codes</b>Click any tag, for example ${TB.tag('R-NOV26-142')}, to see the full journey of that item.</div>
    </div>`;

    const flow = TB.card({
      title: 'The flow these screens follow',
      sub: 'Read from your notebook pages. Striped boxes happen outside, at jobworkers. Each box names the code that is created there.',
      body: `<div class="sh-flow">
        ${b('yarn', 'Yarn inward', 'Unit 1 · from mills', 'Makes ' + TB.tag('Y-NOV26-14'), 'inward', 'Goods inward')}
        ${b('tfo', 'TFO twisting', 'Jobwork · out and back', 'Makes ' + TB.tag('T-NOV26-09'), 'jw-tfo', 'TFO sent out', 'out')}
        ${b('warp', 'Warping', 'Unit 2 · 3 machines', 'Makes ' + TB.tag('B-NOV26-031'), 'warping', 'Warping')}
        ${b('weave', 'Weaving', 'Units 1, 4 and 5 · 52 looms', 'Shift entry per loom', 'weaving', 'Weaving entry')}
        ${b('roll', 'Fabric roll', 'Unit 1 · grey store', 'Makes ' + TB.tag('R-NOV26-142'), 'rolls', 'Fabric rolls')}
        ${b('dye', 'Dyeing', 'Jobwork · out and back', 'Makes ' + TB.tag('D-NOV26-019'), 'jw-dye', 'Dyeing sent out', 'out')}
        ${b('cut', 'Cutting', 'Unit 3', 'Works on the dye lot', 'finishing', 'Cutting to packing')}
        ${b('stitch', 'Stitching and cleaning', 'Unit 3 · 28 machines', 'Piece rate per employee', 'finishing', 'Cutting to packing')}
        ${b('check', 'Checking and folding', 'Unit 3', 'Good, seconds, rejected', 'finishing', 'Cutting to packing')}
        ${b('pack', 'Packing', 'Unit 3 · godown', 'Makes ' + TB.tag('P-DEC26-0231'), 'towel-stock', 'Towel stock')}
        ${b('sale', 'Dispatch', 'Towels, beams or yarn', 'Invoice INV-1182', 'sales', 'Orders and dispatch', 'last')}
      </div>
      <p class="sm muted" style="margin-top:8px">Side doors: warp beams and yarn can be sold straight to other manufacturers (from warping or yarn stock). Other parties' designs come in as jobwork and run on the same looms, with their material kept apart. Our own companies also sell, lend and do jobwork for each other.</p>`,
    });

    const map = TB.card({
      title: 'Your notebook pages and where each one went', flush: true, cls: 'sh-t sh-map',
      body: TB.table({
        cols: [{ k: 'p', t: 'Written in the notebook' }, { k: 'f', t: 'Items' }, { k: 's', t: 'Screen' }, { k: 'n', t: 'What I added around it' }],
        rows: [
          { p: '<b>Yarn stock</b>', f: '14 items, plus date / time and receiver', s: '<a href="#/inward">Goods inward</a>, <a href="#/yarn-stock">Yarn stock</a>', n: 'Lot code on save, bag tags, balance per lot, days of cover' },
          { p: '<b>TFO outward</b> and <b>TFO inward</b>', f: '13 and 17 items, “code generate”, weight loss in kg and rupees', s: '<a href="#/jw-tfo">TFO sent out</a>', n: 'Net and loss worked out on screen, loss limit warning, part receipts' },
          { p: '<b>Jobwork TFO dashboard</b>', f: 'Code and 7 items', s: '<a href="#/jw-tfo">TFO sent out</a>, first tab', n: 'Days out for every lot' },
          { p: '<b>Warping</b>', f: '12 items', s: '<a href="#/warping">Warping</a>', n: 'Beam code, pile or ground beam, beam for own loom or for sale' },
          { p: '<b>Weaving</b> and the list that adds to 100', f: '5 items; MSEB, breakdown, beam, emp, knotting, jobber', s: '<a href="#/weaving">Weaving entry</a>, <a href="#/looms">Loom floor</a>', n: 'One sheet per shift, live loom board, one-tap stoppage on the phone' },
          { p: '<b>Towel in roll form / fabric</b>', f: '6 items, eligible for dyeing', s: '<a href="#/rolls">Fabric rolls</a>', n: 'Roll code and tag, grey inspection' },
          { p: '<b>Jobwork fabric dyeing</b> outward and inward', f: '9 items, 10th left open', s: '<a href="#/jw-dye">Dyeing sent out</a>', n: 'Received kg and pieces, shortage, shade check' },
          { p: '<b>Jobwork dashboard</b>, “outward − inward = balance”', f: '4 items', s: '<a href="#/jw-ledger">Jobwork balance</a>', n: 'Age of each lot, loss % by party, party statement' },
          { p: '<b>Towel / fabric cutting</b>, <b>stitching and cleaning</b>, <b>checking and folding</b>', f: '5, 7 and 6 items', s: '<a href="#/finishing">Cutting to packing</a>', n: 'Packing into coded bales, good / seconds / rejected, piece-rate amount' },
          { p: '<b>Towel stock dashboard</b>', f: '6 items', s: '<a href="#/towel-stock">Towel stock</a>', n: 'Reserved against orders, free to sell, bale list' },
          { p: '<b>Raw material and packing material</b>', f: 'Yarn in all types, packing material, spare parts', s: '<a href="#/inward">Goods inward</a>, <a href="#/stores">Packing and spares</a>', n: 'Minimum levels, spares issued to a loom against a breakdown' },
        ],
      }),
    });

    const extra = TB.card({
      title: 'Asked for in your message, not in the notebook', flush: true, cls: 'sh-t sh-ext',
      body: TB.table({
        cols: [{ k: 'a', t: 'You asked for' }, { k: 's', t: 'Screen' }],
        rows: [
          { a: 'Trace a raw-material batch to the product, with a code that is easy to read', s: '<a href="#/trace">Trace a lot code</a>' },
          { a: 'Dashboards and insights', s: '<a href="#/home">Home</a>, <a href="#/looms">Loom floor</a>, each stock screen' },
          { a: 'Employee tasks, targets and progress', s: '<a href="#/targets">Tasks and targets</a>, <a href="#/performance">Performance</a>, <a href="#/employees">Employees</a>' },
          { a: 'Monthly reports on processes, KPIs, employees, products', s: '<a href="#/monthly">Monthly report</a>, <a href="#/reports">Report library</a>' },
          { a: 'Bulk sale of towels, warp beams to other manufacturers', s: '<a href="#/sales">Orders and dispatch</a>' },
          { a: 'Other parties\' designs made by you (incoming jobwork)', s: '<a href="#/jw-in">Work for other parties</a>' },
          { a: 'Units, looms (jacquard powerloom, dobby rapier, jacquard rapier), employees, supervisors, admins, super admin', s: '<a href="#/machines">Units and machines</a>, <a href="#/users">Users and roles</a>' },
          { a: 'Entry from the shop floor', s: '<a href="#/phone">Floor entry (phone)</a>' },
          { a: 'One parent with several companies, seen together or one by one', s: '<a href="#/group">Group view</a>, <a href="#/inter-company">Sale and jobwork</a>, <a href="#/loans">Material loans</a>' },
          { a: 'Suppliers and buyers with history, returns, and debit and credit notes', s: '<a href="#/suppliers">Suppliers</a>, <a href="#/buyers">Buyers</a>, <a href="#/returns">Returns and notes</a>, <a href="#/buyer-returns">Buyer returns and notes</a>' },
          { a: 'Control over jobworkers: loss, damage, late lots, things to come back, payment hold', s: '<a href="#/jw-control">Jobwork control</a>, <a href="#/jw-ledger">Jobwork balance</a>' },
          { a: 'Which weaver runs which looms, and a fair target for 2, 3 or 4 looms', s: '<a href="#/loom-allot">Loom allocation</a>' },
          { a: 'GSM, weight and picks of each loom against the standard, and change orders', s: '<a href="#/loom-spec">Loom spec control</a>, <a href="#/calc">Yield calculator</a>' },
          { a: 'What to make next, and how many days the stock lasts', s: '<a href="#/stock-plan">Stock planning</a>' },
          { a: 'Can we finish a new order in so many days, and how much goes to jobwork', s: '<a href="#/enquiry">Order enquiry check</a>' },
          { a: 'Advances to employees, kharchi and wage deductions', s: '<a href="#/advances">Advances and deductions</a>' },
          { a: 'A short day message on WhatsApp, and all papers in one place', s: '<a href="#/wa-summary">WhatsApp summary</a>, <a href="#/documents">Documents</a>' },
          { a: 'Hindi, Marathi, Tamil and Telugu beside English', s: '<a href="#/languages">Languages</a>' },
          { a: 'One product for mills of different kinds: weaving only, warping only, TFO, trading', s: '<a href="#/register">Register a company</a>, <a href="#/modules">Modules</a>' },
          { a: `Looms spread over more than one unit: how do I know which unit a loom is in? Every loom label carries its unit, ${TB.loom(27)} in tables and "Unit 1 · Loom 27" in sentences`, s: '<a href="#/looms">Loom floor</a> (one block per unit), <a href="#/machines">Units and machines</a> (loom moves), <a href="#/weaving">Weaving entry</a>, every screen that names a loom' },
        ],
      }),
    });

    const decided = TB.card({
      title: 'Decided by you, and built this way',
      body: `<ul class="sh-d">
        <li><b>Companies.</b> The parent and its sub-companies are set when the company registers. Each company has its own GSTIN. <a href="#/register">Register a company</a></li>
        <li><b>Material loans.</b> In kind only, and only between our own companies. Outside parties get an invoice. <a href="#/loans">Material loans</a></li>
        <li><b>Languages.</b> English is the default. Each user may pick Hindi, Marathi, Tamil or Telugu. <a href="#/languages">Languages</a></li>
        <li><b>Towels across the loom.</b> Mostly 1 across. The product has an option for more. <a href="#/products">Products and designs</a></li>
        <li><b>Towel weight.</b> One setting for all companies: product names show GSM or grams per piece. <a href="#/products">Products and designs</a></li>
        <li><b>Settings, not fixed rules.</b> An admin or the super admin edits shifts, loss limits, payment holds, waste to return, wage cuts, returnables, who approves loans and prices, and the price warning limits. <a href="#/jw-control?tab=limits">Limits and rules</a></li>
        <li><b>Buying.</b> Direct from the supplier or through an agent. <a href="#/parties?tab=agents">Agents</a></li>
        <li><b>Advances.</b> No interest. They are taken back in parts from the wages. <a href="#/advances">Advances and deductions</a></li>
        <li><b>Stitching defects.</b> The stitcher's wage is cut for defects, after an admin approves. <a href="#/finishing?tab=defects">Stitching defects</a></li>
      </ul>`,
    });

    const qs = TB.card({
      title: 'Still open: questions to answer before the designs are final',
      body: `<ol class="sh-q">
        <li><span><b>TFO and dyeing: always outside?</b>The notebook shows both as jobwork, so this set-up sends both out. The registration can also switch on your own TFO or dyeing.</span></li>
        <li><span><b>Is there sizing?</b>It is not in the notebook. If beams are sized, it becomes a step between warping and weaving.</span></li>
        <li><span><b>How are weavers paid?</b>Per metre, per pick, per piece, or daily wage. The mock assumes per metre. Stitching rate per piece is from the notebook.</span></li>
        <li><span><b>Standards and limits</b>The loss limits, weights and pick rates in this mock are sample values. Please give the real ones for your mill.</span></li>
        <li><span><b>When is a roll made?</b>At the end of each shift, or when the cloth roller is full? And are pieces counted at the loom or only at cutting?</span></li>
        <li><span><b>Can lots be mixed?</b>May one beam take twisted yarn from two yarn lots? The mock allows it and links both.</span></li>
        <li><span><b>Is the code format right?</b>${TB.tag('R-NOV26-142')} reads “roll, Nov 26, number 142”. Tell me if you prefer your current numbering.</span></li>
        <li><span><b>Invoices</b>Should GST invoices be made here, or stay in your accounting software with only the dispatch recorded here?</span></li>
        <li><span><b>Phones on the floor</b>Does each employee use his own phone, or is there one shared device per shed?</span></li>
        <li><span><b>Real sizes</b>How many units, looms of each type, sewing machines and employees? This mock uses 3 companies, 5 units, 52 looms (40 in Unit 1, 8 in Unit 4, 4 in Unit 5), 124 people.</span></li>
        <li><span><b>Loom numbers across units</b>Do loom numbers repeat in each unit (Unit 2 also has a loom 1), or is each number used once in the company? How often does a loom move to another unit? The label always carries the unit, so both work.</span></li>
      </ol>`,
    });

    return css + `<div class="stack">
      ${how}
      ${flow}
      ${map}
      ${extra}
      ${decided}
      ${qs}
    </div>`;
  },
});
