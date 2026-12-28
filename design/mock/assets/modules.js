/* Modules: a textile company says what it does and gets only the parts of the portal it needs.
   Loaded after assets/app.js and before the screens.

   Contract with app.js
     TB.MODULES                  catalogue: groups of modules { key, name, desc, nav: [menu ids], needs: [module keys], core, planned }
     TB.PRESETS                  business types, each a ready set of answers
     TB.state.setup              the current set-up { answers, on, why, chain, isDefault }. Default = Yemul Textiles, composite mill.
     TB.modOn(key)               is a module on now
     TB.navAllowedByModules(id)  is a menu screen on now (true for ids no module controls, and for 'register' and 'modules')
     TB.applySetup(answers)      change the set-up, then calls TB.refreshNav() when app.js has it
     TB.resetSetup()             back to the Yemul Textiles set-up
     TB.setupBanner()            banner html while a trial set-up is on, '' for the default set-up

   Answers: for each process "own" (we do it in our own unit), "out" (we send it out on jobwork) or "no" (we do not do it),
   plus "also for other parties", what is traded, what is sold, where raw material comes from, units, looms and machines, people. */
(function () {
  const TB = window.TB;
  if (!TB) return;
  const esc = TB.esc;
  const ALWAYS = ['register', 'modules'];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uniq = (arr) => [...new Set(arr)];
  const joinAnd = (arr) => (arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]);

  /* ---------- what a company can answer ---------- */
  TB.PROCESSES = [
    { k: 'tfo', t: 'TFO and doubling', short: 'TFO', st: 'tfo', g: 'Yarn preparation', out: true, hint: 'Twist and double yarn on TFO machines' },
    { k: 'warp', t: 'Warping', short: 'warping', st: 'warp', g: 'Yarn preparation', out: true, hint: 'Yarn from cones onto a warp beam' },
    { k: 'size', t: 'Sizing', short: 'sizing', st: 'warp', g: 'Yarn preparation', out: true, hint: 'Coat the warp so it does not break on the loom' },
    { k: 'weave', t: 'Weaving', short: 'weaving', st: 'weave', g: 'Weaving', out: true, hint: 'Beam and weft yarn become fabric rolls' },
    { k: 'dye', t: 'Dyeing and bleaching', short: 'dyeing', st: 'dye', g: 'Dyeing', out: true, hint: 'Grey fabric or yarn is dyed or bleached' },
    { k: 'cut', t: 'Cutting', short: 'cutting', st: 'cut', g: 'Made-ups', out: false, hint: 'Rolls are cut into pieces' },
    { k: 'stitch', t: 'Stitching', short: 'stitching', st: 'stitch', g: 'Made-ups', out: true, hint: 'Hems, sides and labels' },
    { k: 'check', t: 'Checking and folding', short: 'checking', st: 'check', g: 'Made-ups', out: false, hint: 'Sort firsts and seconds, fold' },
    { k: 'pack', t: 'Packing', short: 'packing', st: 'pack', g: 'Made-ups', out: false, hint: 'Pack into bales or cartons' },
  ];
  const ALLP = TB.PROCESSES.map((p) => p.k);
  const PN = Object.fromEntries(TB.PROCESSES.map((p) => [p.k, p]));
  TB.CHOICES = { own: 'Own unit', out: 'Send out', no: 'Not done' };
  TB.CHOICE_LONG = { own: 'We do it in our own unit', out: 'We send it out (jobwork)', no: 'We do not do it' };
  TB.LOOM_TYPES = [
    { k: 'PP', t: 'Plain powerloom' }, { k: 'DP', t: 'Dobby powerloom' }, { k: 'JP', t: 'Jacquard powerloom' },
    { k: 'DR', t: 'Rapier dobby' }, { k: 'JR', t: 'Rapier jacquard' }, { k: 'AJ', t: 'Air jet' }, { k: 'WJ', t: 'Water jet' }, { k: 'OT', t: 'Other' },
  ];
  TB.OTHER_MACHINES = [
    { k: 'tfo', t: 'TFO machines', p: 'tfo' }, { k: 'warp', t: 'Warping machines', p: 'warp' }, { k: 'size', t: 'Sizing machines', p: 'size' },
    { k: 'dye', t: 'Dyeing machines', p: 'dye' }, { k: 'sew', t: 'Sewing machines', p: 'stitch' },
  ];
  TB.TRADE = [{ k: 'yarn', t: 'Yarn' }, { k: 'fabric', t: 'Grey fabric' }, { k: 'finished', t: 'Finished goods' }, { k: 'other', t: 'Other material' }];
  TB.SELLS = [{ k: 'finished', t: 'Finished products in bulk' }, { k: 'beams', t: 'Warp beams' }, { k: 'yarn', t: 'Yarn' }, { k: 'fabric', t: 'Grey fabric' }];
  TB.RAW = [{ k: 'local', t: 'Local purchase' }, { k: 'import', t: 'Import (bill of entry)' }, { k: 'party', t: 'Party gives the material' }];

  /* ---------- rule helpers ---------- */
  const P = (a, p) => (a.proc && a.proc[p]) || 'no';
  const own = (a, ...ps) => ps.some((p) => P(a, p) === 'own');
  const out = (a, ...ps) => ps.some((p) => P(a, p) === 'out');
  const done = (a, ...ps) => ps.some((p) => P(a, p) !== 'no');
  const ownAny = (a) => ALLP.some((p) => own(a, p));
  const buys = (a) => a.raw.includes('local') || a.raw.includes('import');
  const forOthers = (a) => ALLP.filter((p) => a.others[p] && own(a, p));
  const names = (ps) => joinAnd(ps.map((p) => PN[p].short));
  const tradeNames = (a) => joinAnd(a.trade.map((k) => (k === 'other' && a.tradeOther ? a.tradeOther : TB.TRADE.find((x) => x.k === k).t).toLowerCase()));
  TB.forOthers = forOthers;

  /* ---------- the catalogue ---------- */
  const M = (o) => Object.assign({ nav: [], needs: [], roles: [], users: '', report: '', tile: '', stage: null, ctl: null, on: () => '' }, o);
  const G = (k, t, navg, d, mods) => ({ k, t, navg, d, mods });
  const jwOut = (p, extra) => M(Object.assign({ key: 'jw-' + p, ctl: { p, v: 'out' }, users: 'Admin, jobwork clerk', roles: ['Jobwork clerk'], on: (a) => (out(a, p) ? 'You send ' + PN[p].short + ' out' : '') }, extra));
  TB.MODULES = [
    G('core', 'Always on', 'Overview', 'Every company gets these. They cannot be turned off.', [
      M({ key: 'home', name: 'Home dashboard', ico: 'home', core: true, nav: ['home', 'start'], desc: 'Tiles only for the parts you use.', users: 'Everyone, each sees their own tiles' }),
      M({ key: 'company', name: 'Company and units', ico: 'machines', core: true, nav: ['machines'], desc: 'Units, godowns and machines. Every entry carries its unit.', users: 'Owner' }),
      M({ key: 'users', name: 'Users and roles', ico: 'users', core: true, nav: ['users', 'languages'], desc: 'Who logs in and what each role may do.', users: 'Owner' }),
      M({ key: 'parties', name: 'Buyers and suppliers', ico: 'parties', core: true, nav: ['parties', 'buyers', 'suppliers'], desc: 'One list of everyone you buy from, sell to or work with.', users: 'Owner, accounts', report: 'Party balances' }),
      M({ key: 'products', name: 'Products and items', ico: 'products', core: true, nav: ['products'], desc: 'What you make, buy or trade, with sizes and qualities.', users: 'Owner, accounts' }),
      M({ key: 'trace', name: 'Lot codes and trace', ico: 'trace', core: true, nav: ['trace'], desc: 'Every lot gets a code. The chain follows what you do.', users: 'Everyone' }),
      M({ key: 'reports', name: 'Reports', ico: 'reports', core: true, nav: ['monthly', 'reports', 'wa-summary'], desc: 'Monthly report and report library, with sections only for modules that are on.', users: 'Owner, accounts', report: 'Summary page' }),
    ]),
    G('group', 'Group and sub-companies', 'Between our companies', 'One owner, several firms. Off for a single company.', [
      M({ key: 'group', name: 'Group and sub-companies', ico: 'group', nav: ['group', 'inter-company', 'loans'], ctl: { group: true }, desc: 'All firms in one place, sale and jobwork between them, material loans in kind.', users: 'Owner, admins, store keepers', report: 'Group report', tile: 'Material loans open',
        on: (a) => (a.group ? 'You have ' + a.group.companies.length + ' sub-companies' : '') }),
    ]),
    G('buy', 'Buying and stock', 'Buying and stores', 'What comes in and what sits in the store.', [
      M({ key: 'inward', name: 'Goods inward', ico: 'inward', nav: ['inward', 'returns', 'documents'], stage: ['yarn', 'Y'], ctl: { raw: 'local' }, desc: 'Record every purchase at the gate: bill, weight, transport.', users: 'Store keeper, admin', roles: ['Store keeper'], report: 'Purchases', tile: 'Material received this week',
        on: (a) => (buys(a) ? 'You buy material' : '') }),
      M({ key: 'import', name: 'Import purchase', ico: 'ship', needs: ['inward'], ctl: { raw: 'import' }, planned: 'Bill of entry, port and duty fields on Goods inward', desc: 'Adds bill of entry, port and customs duty to goods inward.', users: 'Admin', report: 'Import duty paid',
        on: (a) => (a.raw.includes('import') ? 'You import material' : '') }),
      M({ key: 'yarn', name: 'Yarn stock', ico: 'yarn-stock', nav: ['yarn-stock'], desc: 'Yarn by lot, count and colour, in the store and at jobworkers.', users: 'Store keeper, supervisors', report: 'Yarn stock and use', tile: 'Yarn in store',
        on: (a) => (buys(a) && done(a, 'tfo', 'warp', 'weave') ? 'You buy yarn to twist, warp or weave' : buys(a) && a.sells.includes('yarn') ? 'You sell yarn' : '') }),
      M({ key: 'stores', name: 'Packing and spares', ico: 'stores', nav: ['stores'], desc: 'Machine spares and packing material, with reorder levels.', users: 'Store keeper', report: 'Spares used', tile: 'Spares to reorder',
        on: (a) => (ownAny(a) ? 'You run machines in your own unit' : '') }),
      M({ key: 'trading', name: 'Trading', ico: 'scale', stage: ['yarn', 'L'], ctl: { trade: true }, planned: 'A Trading screen: buy a lot, keep it in stock, sell the lot, margin per lot', desc: 'Buy a lot, keep it, sell it as it is. Margin per lot.', users: 'Owner, accounts, godown keeper', roles: ['Purchase and sales clerk'], report: 'Trading margin per lot', tile: 'Trading stock and margin',
        on: (a) => (a.trade.length ? 'You trade ' + tradeNames(a) : '') }),
    ]),
    G('jw', 'Jobwork', 'Jobwork', 'Work you send out, and work you do for other parties.', [
      jwOut('tfo', { name: 'TFO sent out', ico: 'jw-tfo', nav: ['jw-tfo'], stage: ['tfo', 'T'], desc: 'Send yarn for twisting, get it back, see the loss.', report: 'TFO loss and days out', tile: 'Yarn at TFO' }),
      jwOut('warp', { name: 'Warping sent out', ico: 'warping', planned: 'A warping jobwork screen like TFO sent out', stage: ['warp', 'B'], desc: 'Send yarn to a warper, get beams back.', report: 'Warping jobwork' }),
      jwOut('size', { name: 'Sizing sent out', ico: 'size', planned: 'A sizing jobwork screen like TFO sent out', desc: 'Send beams for sizing, get them back.', report: 'Sizing jobwork' }),
      jwOut('weave', { name: 'Weaving sent out', ico: 'weaving', planned: 'A weaving jobwork screen: beams out, rolls back, metres and rate', stage: ['roll', 'R'], desc: 'Give beams and weft to another weaver, get rolls back.', report: 'Weaving jobwork', tile: 'Beams at weavers' }),
      jwOut('dye', { name: 'Dyeing sent out', ico: 'jw-dye', nav: ['jw-dye'], stage: ['dye', 'D'], desc: 'Send grey rolls to the dyer, get them back by lot.', report: 'Dyeing loss and days out', tile: 'Lots at the dyer' }),
      jwOut('stitch', { name: 'Stitching sent out', ico: 'finishing', planned: 'A stitching jobwork screen: pieces out, pieces back, rate per piece', desc: 'Send cut pieces to a stitching unit, get them back.', report: 'Stitching jobwork' }),
      M({ key: 'jw-in', name: 'Work for other parties', ico: 'jw-in', nav: ['jw-in'], ctl: { others: true }, desc: 'Party gives the material, you do the work and bill the charge.', users: 'Admin, supervisors', roles: ['Jobwork clerk'], report: 'Jobwork income', tile: 'Party work due',
        on: (a) => (forOthers(a).length ? 'You do ' + names(forOthers(a)) + ' for other parties' : '') }),
      M({ key: 'jw-ledger', name: 'Jobwork balance', ico: 'jw-ledger', nav: ['jw-ledger', 'jw-control'], desc: 'Whose material is where, in kg and pieces, per party.', users: 'Owner, admin', report: 'Material at parties',
        on: (a) => (ALLP.some((p) => out(a, p)) ? 'Your material sits at jobworkers' : forOthers(a).length ? 'Party material sits with you' : '') }),
    ]),
    G('prod', 'Production', 'Production', 'What you make in your own units.', [
      M({ key: 'tfo-own', name: 'TFO in own unit', ico: 'jw-tfo', ownOf: 'tfo', ctl: { p: 'tfo', v: 'own' }, stage: ['tfo', 'T'], planned: 'A TFO production screen: output per machine and shift', desc: 'Output per TFO machine and shift, twist and loss.', users: 'TFO supervisor', roles: ['TFO supervisor'], report: 'TFO output', tile: 'TFO output today',
        on: (a) => (own(a, 'tfo') ? 'You twist yarn in your own unit' : '') }),
      M({ key: 'warping', name: 'Warping', ico: 'warping', ownOf: 'warp', nav: ['warping'], ctl: { p: 'warp', v: 'own' }, stage: ['warp', 'B'], desc: 'Beams made per machine, metres, ends and weight.', users: 'Warpers, supervisor', roles: ['Warper'], report: 'Warping output', tile: 'Beams made this week',
        on: (a) => (own(a, 'warp') ? 'You warp in your own unit' : '') }),
      M({ key: 'sizing', name: 'Sizing', ico: 'size', ownOf: 'size', ctl: { p: 'size', v: 'own' }, planned: 'A sizing step between warping and weaving. The beam keeps its code', desc: 'Size the beam before weaving. The beam keeps its code.', users: 'Sizing operator', report: 'Sizing output',
        on: (a) => (own(a, 'size') ? 'You size beams in your own unit' : '') }),
      M({ key: 'weaving', name: 'Looms and weaving', ico: 'looms', ownOf: 'weave', nav: ['looms', 'loom-allot', 'loom-spec', 'weaving'], ctl: { p: 'weave', v: 'own' }, stage: ['weave', 'R'], desc: 'Loom floor, shift entry, efficiency and stops, per loom type.', users: 'Weaving supervisor, weavers', roles: ['Weaving supervisor', 'Weavers on the phone'], report: 'Loom efficiency and stops', tile: 'Looms running now',
        on: (a) => (own(a, 'weave') ? 'You weave in your own unit' : '') }),
      M({ key: 'rolls', name: 'Fabric rolls', ico: 'rolls', nav: ['rolls'], stage: ['roll', 'R'], desc: 'Grey fabric rolls in store, by loom, quality and weight.', users: 'Supervisors, store keeper', report: 'Grey fabric', tile: 'Rolls in grey store',
        on: (a) => (done(a, 'weave') ? 'You weave or get rolls back from a weaver' : own(a, 'cut') ? 'You cut fabric into pieces' : '') }),
      M({ key: 'dye-own', name: 'Dyeing in own unit', ico: 'jw-dye', ownOf: 'dye', ctl: { p: 'dye', v: 'own' }, stage: ['dye', 'D'], planned: 'A dye house screen: batch, machine, recipe, shade OK', desc: 'Batches per dyeing machine, recipe and shade.', users: 'Dye master', roles: ['Dye master'], report: 'Dyeing output and re-dye', tile: 'Batches in machines',
        on: (a) => (own(a, 'dye') ? 'You dye in your own unit' : '') }),
      M({ key: 'finishing', name: 'Cutting to packing', ico: 'finishing', ownOf: 'cut', nav: ['finishing', 'jw-control'], ctl: { p: ['cut', 'stitch', 'check', 'pack'], v: 'own' }, stage: ['cut', ''], desc: 'Cutting, stitching, checking and packing per piece.', users: 'Finishing supervisor, stitchers, checkers', roles: ['Finishing supervisor', 'Stitchers and checkers on the phone'], report: 'Cutting to packing, seconds', tile: 'Pieces packed today',
        on: (a) => (own(a, 'cut', 'stitch', 'check', 'pack') ? 'You do ' + names(['cut', 'stitch', 'check', 'pack'].filter((p) => own(a, p))) + ' in your own unit' : '') }),
    ]),
    G('sale', 'Stock and sales', 'Stock and sales', 'What is ready and who buys it.', [
      M({ key: 'goods', name: 'Finished goods stock', ico: 'towel-stock', nav: ['towel-stock', 'stock-plan'], stage: ['pack', 'P'], desc: 'Packed stock by product, size, colour and bale.', users: 'Owner, admin, godown keeper', report: 'Finished stock', tile: 'Finished stock',
        on: (a) => (done(a, 'stitch', 'pack') ? 'You make finished goods' : '') }),
      M({ key: 'sales', name: 'Orders and dispatch', ico: 'sales', nav: ['sales', 'enquiry', 'buyer-returns', 'documents'], stage: ['sale', ''], desc: 'Sales orders, dispatch, invoices and money to collect.', users: 'Owner, admin', roles: ['Sales and dispatch clerk'], report: 'Sales and dues', tile: 'Orders due this week',
        on: (a) => (a.sells.length ? 'You sell ' + joinAnd(a.sells.map((k) => TB.SELLS.find((x) => x.k === k).t.toLowerCase())) : a.trade.length ? 'You sell what you trade' : '') }),
    ]),
    G('people', 'People', 'People', 'Your people, their work and their pay.', [
      M({ key: 'employees', name: 'Employees and attendance', ico: 'employees', nav: ['employees', 'advances'], ctl: { people: 'employees' }, desc: 'Who works where, attendance and shifts.', users: 'Admin, supervisors', roles: ['Accounts for wages'], report: 'Attendance', tile: 'People present today',
        on: (a) => (a.people.employees ? 'You chose it' : '') }),
      M({ key: 'wages', name: 'Piece-rate wages', ico: 'rupee', needs: ['employees'], ctl: { people: 'wages' }, part: 'Wages tab on Employees', desc: 'Pay by metre, piece or beam from approved entries.', users: 'Admin', report: 'Wages',
        on: (a) => (a.people.wages ? 'You chose it' : '') }),
      M({ key: 'targets', name: 'Tasks and targets', ico: 'targets', nav: ['targets'], needs: ['employees'], ctl: { people: 'targets' }, desc: 'Daily tasks and targets per person, machine and shift.', users: 'Supervisors, employees', report: 'Targets met', tile: 'Tasks open',
        on: (a) => (a.people.targets ? 'You chose it' : '') }),
      M({ key: 'performance', name: 'Performance', ico: 'performance', nav: ['performance'], needs: ['employees'], ctl: { people: 'performance' }, desc: 'Monthly score per person from output, quality and attendance.', users: 'Owner, admin', report: 'Performance',
        on: (a) => (a.people.performance ? 'You chose it' : '') }),
      M({ key: 'phone', name: 'Floor entry on the phone', ico: 'phone', nav: ['phone'], needs: ['employees'], ctl: { people: 'phone' }, desc: 'Workers enter their own output and see their tasks.', users: 'Employees', roles: ['Employees with a phone login'], tile: 'Entries waiting for approval',
        on: (a) => (a.people.phone && ownAny(a) ? 'Workers enter their own output' : '') }),
    ]),
  ];
  TB.modList = TB.MODULES.flatMap((g) => g.mods.map((m) => Object.assign(m, { group: g.k })));
  TB.mod = (key) => TB.modList.find((m) => m.key === key);
  TB.JW_PROC = { 'jw-tfo': 'tfo', 'jw-warp': 'warp', 'jw-size': 'size', 'jw-weave': 'weave', 'jw-dye': 'dye', 'jw-stitch': 'stitch' };
  TB.groupColor = (g) => { const n = (TB.NAV || []).find((x) => x.g === g.navg); return n ? n.c : 'var(--muted)'; };

  /* ---------- group: the parent and its sub-companies ----------
     mods = modules this sub-company uses, a choice inside the modules of the group. Core modules are always on. */
  const WEAVER_MODS = ['inward', 'yarn', 'stores', 'jw-ledger', 'jw-in', 'weaving', 'rolls', 'employees', 'wages', 'targets', 'performance', 'phone'];
  const CO_MODS = { c2: WEAVER_MODS.filter((k) => k !== 'jw-in').concat('sales'), c3: WEAVER_MODS };
  const CO_DOES = { c1: ['warp', 'weave', 'cut', 'stitch', 'check', 'pack'], c2: ['weave'], c3: ['weave'] };
  TB.groupDefault = () => { const db = window.DB || {}; return db.group ? { name: db.group.name, companies: clone(db.companies || []).map((c) => ({ id: c.id, name: c.name, short: c.short, gstin: c.gstin, addr: c.addr, looms: c.looms, does: CO_DOES[c.id] || [], holds: c.holds || [], sellsOut: c.sellsOut !== false, buysOut: c.buysOut !== false, gst: c.gst || 'own', yarnAt: c.yarnAt || 'own', finAt: c.finAt || 'own', mods: CO_MODS[c.id] || null })), access: { admin: ['c1', 'c2'], sup: ['c1', 'c2'] }, shared: ['parties', 'products', 'employees'] } : null; };
  /* a single company that becomes a group: it is the first sub-company, everything it has stays with it */
  TB.groupFrom = (a) => ({ name: (a.company || 'New') + ' Group', companies: [{ id: 's1', name: a.company || 'First company', gstin: a.gstin || '', addr: a.city || '', looms: Object.fromEntries(TB.loomTypesOf(a).filter((t) => t.n).map((t) => [t.k, t.n])), does: ALLP.filter((p) => own(a, p)), holds: ['yarn', 'finished', 'sales'], sellsOut: true, buysOut: true, gst: 'own', yarnAt: 'own', finAt: 'own', mods: null }], access: { admin: ['s1'], sup: ['s1'] }, shared: ['parties', 'products', 'employees'] });
  /* is a module on inside one sub-company. mods null = it uses everything the group has */
  TB.coMod = (co, key) => { const m = TB.mod(key); return !!m && (m.core || key === 'group' || !co.mods || co.mods.includes(key)); };

  /* ---------- business types ---------- */
  const U = (id, name, does) => ({ id, name, does });
  const ALL_PEOPLE = { employees: true, wages: true, targets: true, performance: true, phone: true };
  const base = () => ({
    preset: '', company: '', owner: '', mobile: '', gstin: '', city: '', state: 'Maharashtra', lang: 'English',
    proc: Object.fromEntries(ALLP.map((p) => [p, 'no'])), others: {}, trade: [], tradeOther: '', sells: [], raw: [],
    units: [U('u1', 'Unit 1', 'Main unit')], looms: {}, otherLoom: '', mach: {},
    people: { employees: true, wages: true, targets: false, performance: false, phone: false },
    users: { admin: 1, sup: 1, emp: 0 }, closing: [], group: null, // group = { name, companies: [...], access } for a parent with sub-companies
  });
  const dbUnits = ((window.DB || {}).units || []).map((u) => U(u.id, u.name, u.does));
  const preset = (k, t, line, ico, o) => ({ k, t, line, ico, a: o });
  TB.PRESETS = [
    preset('composite', 'Composite mill', 'Yarn to finished towel, most steps in your own units', 'towel-stock', {
      proc: { tfo: 'out', warp: 'own', weave: 'own', dye: 'out', cut: 'own', stitch: 'own', check: 'own', pack: 'own' }, others: { weave: true },
      sells: ['finished', 'beams'], raw: ['local'],
      units: dbUnits.length ? dbUnits : [U('u1', 'Unit 1 · Weaving', 'Weaving'), U('u2', 'Unit 2 · Warping', 'Warping'), U('u3', 'Unit 3 · Cutting, stitching, packing', 'Finishing'), U('u4', 'Unit 4 · Dobby rapier shed', 'Weaving'), U('u5', 'Unit 5 · Jacquard rapier shed', 'Weaving')],
      looms: { JP: { u1: 40 }, DR: { u4: 8 }, JR: { u5: 4 } }, mach: { warp: { n: 3, u: 'u2' }, sew: { n: 28, u: 'u3' } },
      people: ALL_PEOPLE, users: { admin: 1, sup: 4, emp: 9 } }),
    preset('weaving', 'Weaving unit', 'Buys yarn or beams, sells grey fabric', 'looms', {
      proc: { warp: 'own', size: 'out', weave: 'own' }, sells: ['fabric'], raw: ['local'],
      units: [U('u1', 'Unit 1 · Weaving shed', 'Warping and weaving')], looms: { DP: { u1: 16 }, DR: { u1: 8 } }, mach: { warp: { n: 1, u: 'u1' } },
      people: { employees: true, wages: true, targets: true, performance: false, phone: true }, users: { admin: 1, sup: 2, emp: 6 } }),
    preset('rapier-jw', 'Rapier weaving on jobwork', 'Party gives the beams, rapier looms only', 'jw-in', {
      proc: { weave: 'own' }, others: { weave: true }, raw: ['party'],
      units: [U('u1', 'Unit 1 · Rapier shed', 'Weaving party beams on rapier looms')], looms: { DR: { u1: 12 }, JR: { u1: 6 } },
      people: { employees: true, wages: true, targets: true, performance: false, phone: true }, users: { admin: 1, sup: 1, emp: 5 } }),
    preset('airjet', 'Air jet weaving unit', 'Air jet looms, sells grey fabric', 'air', {
      proc: { warp: 'own', size: 'own', weave: 'own' }, sells: ['fabric'], raw: ['local', 'import'],
      units: [U('u1', 'Unit 1 · Air jet shed', 'Warping, sizing and weaving')], looms: { AJ: { u1: 24 } }, mach: { warp: { n: 2, u: 'u1' }, size: { n: 1, u: 'u1' } },
      people: ALL_PEOPLE, users: { admin: 1, sup: 3, emp: 8 } }),
    preset('warping', 'Warping unit', 'Makes warp beams and sells them', 'warping', {
      proc: { warp: 'own', size: 'own' }, others: { warp: true }, sells: ['beams'], raw: ['local'],
      units: [U('u1', 'Unit 1 · Warping', 'Warping and sizing')], mach: { warp: { n: 4, u: 'u1' }, size: { n: 1, u: 'u1' } },
      people: { employees: true, wages: true, targets: true, performance: false, phone: true }, users: { admin: 1, sup: 1, emp: 4 } }),
    preset('tfo', 'TFO and doubling unit', 'Twists and doubles yarn for other parties', 'jw-tfo', {
      proc: { tfo: 'own' }, others: { tfo: true }, raw: ['party'],
      units: [U('u1', 'Unit 1 · TFO shed', 'Doubling and twisting')], mach: { tfo: { n: 12, u: 'u1' } },
      people: { employees: true, wages: true, targets: false, performance: false, phone: true }, users: { admin: 1, sup: 1, emp: 3 } }),
    preset('process', 'Process house', 'Dyes and bleaches for other parties', 'jw-dye', {
      proc: { dye: 'own' }, others: { dye: true }, raw: ['party'],
      units: [U('u1', 'Unit 1 · Dye house', 'Bleaching and dyeing')], mach: { dye: { n: 6, u: 'u1' } },
      people: { employees: true, wages: true, targets: true, performance: false, phone: true }, users: { admin: 1, sup: 2, emp: 4 } }),
    preset('stitching', 'Stitching and made-ups unit', 'Buys fabric, cuts, stitches and packs', 'finishing', {
      proc: { cut: 'own', stitch: 'own', check: 'own', pack: 'own' }, sells: ['finished'], raw: ['local'],
      units: [U('u1', 'Unit 1 · Made-ups', 'Cutting, stitching, checking and packing')], mach: { sew: { n: 40, u: 'u1' } },
      people: ALL_PEOPLE, users: { admin: 1, sup: 2, emp: 12 } }),
    preset('trader', 'Trader', 'Yarn, fabric or finished goods, no production', 'scale', {
      trade: ['yarn', 'fabric', 'finished'], raw: ['local'],
      units: [U('u1', 'Godown 1 · Main', 'Stock of yarn, fabric and finished goods')],
      people: { employees: true, wages: false, targets: false, performance: false, phone: false }, users: { admin: 1, sup: 0, emp: 2 } }),
  ];
  TB.preset = (k) => TB.PRESETS.find((p) => p.k === k);
  const COMPANY = ['company', 'owner', 'mobile', 'gstin', 'city', 'state', 'lang', 'group'];
  TB.COMPANY_FIELDS = COMPANY;

  /* fill in every field, so older or partial answers still work */
  const norm = (a) => {
    const b = base(), x = clone(a || {});
    const r = Object.assign(b, x);
    r.proc = Object.assign(base().proc, x.proc || {});
    r.people = Object.assign(base().people, x.people || {});
    r.users = Object.assign(base().users, x.users || {});
    ['others', 'looms', 'mach'].forEach((k) => { r[k] = r[k] || {}; });
    ['trade', 'sells', 'raw', 'units', 'closing'].forEach((k) => { r[k] = r[k] || []; });
    ALLP.forEach((p) => { if (r.others[p] && r.proc[p] !== 'own') delete r.others[p]; });
    return r;
  };
  TB.presetAnswers = (k, company) => {
    const p = TB.preset(k); const a = norm(Object.assign(clone(p.a), { preset: k }));
    if (company) COMPANY.forEach((f) => { if (company[f] != null) a[f] = company[f]; });
    return a;
  };
  TB.DEFAULT_ANSWERS = TB.presetAnswers('composite', { company: (window.DB || {}).company || 'Yemul Textiles', owner: 'Shrikant', mobile: '+91 90000 10001', gstin: '27DUMMY0001A1Z1', city: 'Solapur', state: 'Maharashtra', lang: 'English', group: TB.groupDefault() });
  const stable = (o) => (Array.isArray(o) ? '[' + o.map(stable).join(',') + ']'
    : o && typeof o === 'object' ? '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + stable(o[k])).join(',') + '}' : JSON.stringify(o));

  /* ---------- lot code chain ---------- */
  TB.chainOf = (a) => {
    const chains = [], party = a.raw.includes('party') && !buys(a);
    const first = ALLP.find((p) => done(a, p));
    if (first) {
      const c = [];
      if (first === 'tfo' || first === 'warp') c.push(['yarn', 'Y', party ? 'Party yarn' : 'Yarn lot']);
      else if (first === 'size' || first === 'weave') c.push(['warp', 'B', party ? 'Party beam' : 'Beam bought']);
      else c.push(['roll', 'R', party ? 'Party fabric' : 'Fabric bought']);
      if (done(a, 'tfo')) c.push(['tfo', 'T', 'Twisted lot']);
      if (done(a, 'warp')) c.push(['warp', 'B', 'Beam']);
      if (done(a, 'weave')) c.push(['roll', 'R', 'Roll']);
      if (done(a, 'dye')) c.push(['dye', 'D', 'Dye lot']);
      if (done(a, 'pack')) c.push(['pack', 'P', 'Bale']);
      const sells = a.sells.length > 0, oth = forOthers(a).length > 0;
      c.push(['sale', '', sells && oth ? 'Sale or back to party' : sells ? 'Sale' : oth ? 'Back to party' : 'Own use']);
      chains.push({ t: 'Production', c, quiet: ['size', 'cut', 'stitch', 'check'].filter((p) => done(a, p)) });
    }
    if (a.trade.length) chains.push({ t: 'Trading', c: [['yarn', 'L', 'Purchase lot'], ['sale', '', 'Sale']], quiet: [] });
    return chains;
  };

  /* ---------- build a set-up from answers ---------- */
  TB.buildSetup = (answers) => {
    const a = norm(answers), on = {}, why = {}, ruleOn = {};
    TB.modList.forEach((m) => { const r = m.core ? 'Always on' : m.on(a); on[m.key] = !!r; why[m.key] = r || ''; });
    for (let i = 0; i < 2; i++) TB.modList.forEach((m) => { if (on[m.key] && m.needs.some((n) => !on[n])) { on[m.key] = false; why[m.key] = ''; } });
    Object.assign(ruleOn, on);
    a.closing = a.closing.filter((k) => !ruleOn[k]);
    a.closing.forEach((k) => { on[k] = true; why[k] = 'Kept on until its open lots come back, then read-only'; });
    return { answers: a, on, why, ruleOn, chain: TB.chainOf(a), isDefault: stable(a) === stable(TB.DEFAULT_ANSWERS) };
  };

  TB.state.setup = TB.buildSetup(TB.DEFAULT_ANSWERS);
  TB.modOn = (key) => !!TB.state.setup.on[key];
  TB.navAllowedByModules = (id, setup) => {
    if (ALWAYS.includes(id)) return true;
    const s = setup || TB.state.setup, ms = TB.modList.filter((m) => m.nav.includes(id));
    /* with one sub-company picked in the top bar, the menu follows the modules of that company */
    const cid = !setup && s.answers.group && typeof TB.co === 'function' ? TB.co() : 'all', co = cid !== 'all' && s.answers.group.companies.find((c) => c.id === cid);
    return !ms.length || ms.some((m) => s.on[m.key] && (!co || TB.coMod(co, m.key)));
  };
  TB.screenIds = () => uniq((TB.NAV || []).flatMap((g) => g.items.map((it) => it.id)).concat(ALWAYS));
  TB.screenCount = (s) => { const ids = TB.screenIds(); return { on: ids.filter((id) => TB.navAllowedByModules(id, s)).length, total: ids.length }; };

  /* ---------- what a set-up means in plain words ---------- */
  TB.leftOut = (s) => {
    const a = s.answers, no = ALLP.filter((p) => !done(a, p));
    if (no.length === ALLP.length) return 'No production and no jobwork: those screens and report sections are hidden.';
    if (!no.length) return 'Every process is in. Nothing is hidden.';
    let words = no.map((p) => PN[p].short);
    if (['cut', 'stitch', 'check', 'pack'].every((p) => no.includes(p))) words = no.filter((p) => !['cut', 'stitch', 'check', 'pack'].includes(p)).map((p) => PN[p].short).concat('cutting to packing');
    const txt = words.map((w) => 'no ' + w).join(', ');
    return txt.charAt(0).toUpperCase() + txt.slice(1) + ': those screens and report sections are hidden.';
  };
  TB.loomTypesOf = (a) => TB.LOOM_TYPES.map((t) => {
    const per = (a.looms && a.looms[t.k]) || {}, n = Object.values(per).reduce((x, y) => x + (Number(y) || 0), 0);
    return { k: t.k, t: t.k === 'OT' && a.otherLoom ? a.otherLoom : t.t, per, n, listed: !!(a.looms && a.looms[t.k]) };
  }).filter((t) => t.listed);
  TB.loomLine = (a) => {
    if (P(a, 'weave') === 'no') return 'No weaving: no loom step at all.';
    if (P(a, 'weave') === 'out') return 'Weaving is sent out: no looms of your own.';
    const t = TB.loomTypesOf(a).filter((x) => x.n > 0);
    return t.length ? 'Weaving entry, targets and reports show only ' + joinAnd(t.map((x) => x.t + ' (' + x.n + ')')) + '.' : 'Add your loom types to see weaving fields.';
  };
  TB.tilesOf = (s) => uniq(TB.modList.filter((m) => s.on[m.key] && m.tile).map((m) => m.tile));
  TB.rolesOf = (s) => uniq(['Owner · super admin', 'Accounts · admin'].concat(TB.modList.filter((m) => s.on[m.key]).flatMap((m) => m.roles)));
  TB.reportsOf = (s) => uniq(TB.modList.filter((m) => s.on[m.key] && m.report).map((m) => m.report));
  TB.modState = (key, s) => {
    s = s || TB.state.setup; const m = TB.mod(key);
    if (m.core) return ['Always on', 'ok'];
    if (!s.on[key]) return ['Off', ''];
    if (!s.ruleOn[key]) return ['Closing', 'bad'];
    if (TB.JW_PROC[key]) return ['Sent out', 'warn'];
    if (m.ownOf) return ['Own unit', 'ok'];
    return ['On', 'ok'];
  };

  /* ---------- records that stop a module from being turned off (only the mock company has records) ---------- */
  TB.modLock = (key, s) => {
    s = s || TB.state.setup;
    const m = TB.mod(key), db = window.DB;
    if (!m) return '';
    if (m.core) return 'Every company needs this.';
    if (!db || s.answers.company !== db.company) return '';
    const list = (arr) => arr.slice(0, 3).join(', ') + (arr.length > 3 ? ' and ' + (arr.length - 3) + ' more' : '');
    const f = (arr, fn) => (arr || []).filter(fn);
    let o;
    switch (key) {
      case 'jw-tfo': o = f(db.tfoLots, (x) => x.status !== 'in'); return o.length ? `TFO sent out has ${o.length} open lots (${list(o.map((x) => x.code))}). Close them first.` : '';
      case 'jw-dye': o = f(db.dyeLots, (x) => x.status !== 'in'); return o.length ? `Dyeing sent out has ${o.length} open lots (${list(o.map((x) => x.code))}). Close them first.` : '';
      case 'jw-in': o = f(db.orders, (x) => /^JW/.test(x.no) && x.done < x.qty); return o.length ? `Order ${o[0].no} for ${o[0].customer} is open, ${TB.n(o[0].done)} of ${TB.n(o[0].qty)} done. Finish or close it first.` : '';
      case 'jw-ledger': return TB.modLock('jw-tfo', s) || TB.modLock('jw-dye', s) ? 'Our yarn and rolls are still at jobworkers. Bring them back first.' : '';
      case 'yarn': o = f(db.yarnLots, (x) => x.bal > 0); return o.length ? `${o.length} yarn lots still have stock (${list(o.map((x) => x.code))}). Use or sell them first.` : '';
      case 'warping': return 'Beam B-DEC26-119 is still on warping machine W-2. Finish it first.';
      case 'weaving': o = f(db.looms, (x) => x.status !== 'idle'); return o.length ? `${o.length} looms have a beam on them. Take the beams off first.` : '';
      case 'rolls': o = f(db.rolls, (x) => /grey store/i.test(x.status)); return o.length ? `${o.length} rolls are in the grey store (${list(o.map((x) => x.code))}). Move them first.` : '';
      case 'finishing': o = f(db.rolls, (x) => /cutting/i.test(x.status)); return o.length ? `Roll ${o[0].code} is waiting for cutting. Finish it first.` : '';
      case 'goods': o = (db.towelStock || []).reduce((t, x) => t + x.pcs, 0); return o ? `${TB.n(o)} pieces are in finished stock. Sell or move them first.` : '';
      case 'sales': o = f(db.orders, (x) => x.done < x.qty); return o.length ? `${o.length} orders are still open (${list(o.map((x) => x.no))}). Dispatch or close them first.` : '';
      case 'stores': return 'Spares and packing material are in the store. Use or move them first.';
      case 'employees': o = (db.units || []).reduce((t, u) => t + (u.staff || 0), 0); return o ? `${o} people have attendance this month. Pay December wages first.` : '';
      case 'wages': return 'December wages are not paid yet. Pay them first.';
      case 'group': return typeof TB.groupLock === 'function' ? TB.groupLock() : '';
      default: return '';
    }
  };

  /* a change that would turn off a module with open records is blocked.
     Moving a process from "send out" to "own unit" is allowed: the jobwork module stays on, closing, until its lots come back. */
  TB.checkChange = (cur, next) => {
    const a = norm(next), s1 = TB.buildSetup(a), blocked = [], closing = [];
    TB.modList.forEach((m) => {
      if (!cur.on[m.key] || s1.on[m.key]) return;
      const r = TB.modLock(m.key, cur);
      if (!r) return;
      const p = TB.JW_PROC[m.key];
      if (p && a.proc[p] === 'own') closing.push(m.key); else blocked.push({ key: m.key, name: m.name, reason: r });
    });
    a.closing = uniq(a.closing.concat(closing));
    return { blocked, closing, answers: a, setup: TB.buildSetup(a) };
  };

  /* what one module switch does to the answers. null = the module follows other answers and has no switch of its own */
  TB.toggleAnswers = (answers, key, turnOn) => {
    const m = TB.mod(key), c = m && m.ctl;
    if (!c) return null;
    const a = norm(answers);
    if (c.p) {
      const ps = [].concat(c.p);
      ps.forEach((p) => { if (turnOn && (ps.length === 1 || a.proc[p] === 'no')) a.proc[p] = c.v; if (!turnOn && a.proc[p] === c.v) a.proc[p] = 'no'; });
    } else if (c.people) {
      a.people[c.people] = turnOn;
    } else if (c.raw) {
      a.raw = turnOn ? uniq(a.raw.concat(c.raw)) : a.raw.filter((x) => x !== c.raw);
    } else if (c.group) {
      a.group = !turnOn ? null : a.company === (window.DB || {}).company ? TB.groupDefault() : TB.groupFrom(a);
    } else if (c.trade) {
      a.trade = turnOn ? (a.trade.length ? a.trade : ['yarn']) : [];
    } else if (c.others) {
      if (turnOn) { const p = ['weave'].concat(ALLP).find((x) => own(a, x)); if (!p) return null; a.others[p] = true; } else a.others = {};
    }
    return norm(a);
  };

  /* ---------- apply ---------- */
  TB.applySetup = (answers) => {
    TB.state.setup = TB.buildSetup(answers);
    if (typeof TB.refreshNav === 'function') TB.refreshNav(); else navFallback();
    document.dispatchEvent(new CustomEvent('tb:setup'));
    return TB.state.setup;
  };
  TB.resetSetup = () => TB.applySetup(TB.DEFAULT_ANSWERS);
  TB.setupBanner = () => {
    const s = TB.state.setup;
    if (!s || s.isDefault) return '';
    const p = TB.preset(s.answers.preset), c = TB.screenCount(s);
    return `<div class="banner md-trial"><span>Trying the set-up of <b>${esc(s.answers.company || 'a new company')}</b>${p ? ' · ' + esc(p.t) : ''} · the menu shows ${c.on} of ${c.total} screens.</span><button type="button" class="btn sm" data-tb-reset>Back to Yemul Textiles set-up</button></div>`;
  };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-tb-reset]')) TB.resetSetup(); });

  /* until app.js has TB.refreshNav, hide menu links of modules that are off straight in the drawn menu */
  function navFallback() {
    const nav = document.getElementById('nav');
    if (!nav || typeof TB.refreshNav === 'function') return;
    nav.querySelectorAll('.nav-items a[href^="#/"]').forEach((a) => { a.style.display = TB.navAllowedByModules(a.getAttribute('href').slice(2).split('?')[0]) ? '' : 'none'; });
    nav.querySelectorAll('.nav-g').forEach((g) => { g.style.display = [...g.querySelectorAll('.nav-items a')].some((a) => a.style.display !== 'none') ? '' : 'none'; });
  }
  const later = () => { if (typeof TB.refreshNav !== 'function' && !TB.state.setup.isDefault) setTimeout(navFallback, 0); };
  window.addEventListener('hashchange', later);
  document.addEventListener('click', later);

  /* ---------- shared drawing for the Register and Modules screens ---------- */
  const MOD_ICONS = {
    scale: '<path d="M12 4v16M8 20h8M4 7h16"/><path d="M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
    ship: '<path d="M3 15l2 5h14l2-5z"/><path d="M6 15V9h12v6"/><path d="M12 9V4"/>',
    size: '<rect x="3" y="10" width="18" height="6" rx="3"/><path d="M7 4v3M12 4v3M17 4v3"/><path d="M5 20h14"/>',
    rupee: '<path d="M7 4h10M7 8h10"/><path d="M8 4c6 0 6 8 0 8h-1l8 8"/>',
    air: '<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  };
  TB.modIcon = (k) => `<svg class="ico md-ico" viewBox="0 0 24 24" aria-hidden="true">${TB.ICONS[k] || MOD_ICONS[k] || '<circle cx="12" cy="12" r="3"/>'}</svg>`;

  TB.chainHtml = (s) => {
    if (!s.chain.length) return '<p class="muted sm">No lot codes yet. Pick what you do.</p>';
    return s.chain.map((ch) => `<div class="md-chain">${s.chain.length > 1 ? `<span class="md-ct">${ch.t}</span>` : ''}${ch.c.map(([k, code, t]) => TB.stage(k, code ? code + ' · ' + t : t)).join('<span class="md-arr" aria-hidden="true">›</span>')}</div>${ch.quiet.length ? `<div class="md-quiet">${esc(joinAnd(ch.quiet.map((p) => PN[p].short)).replace(/^./, (c) => c.toUpperCase()))} keep the code of the lot they work on.</div>` : ''}`).join('');
  };

  /* mini copy of the real sidebar: same groups, colours and icons, only the screens this set-up gets */
  TB.railHtml = (s) => {
    const off = (it) => !TB.navAllowedByModules(it.id, s);
    const groups = (TB.NAV || []).map((g) => {
      const on = g.items.filter((it) => !off(it)), hid = g.items.filter(off);
      if (!on.length) return `<div class="md-rg off" style="--gc:${g.c}"><div class="md-rh"><i></i><span>${esc(g.g)}</span><em>hidden</em></div></div>`;
      return `<div class="md-rg" style="--gc:${g.c}"><div class="md-rh"><i></i><span>${esc(g.g)}</span></div>${on.map((it) => `<div class="md-ri">${TB.icon(it.id)}<span>${esc(it.t)}</span></div>`).join('')}${hid.length ? `<div class="md-rx">Hidden: ${hid.map((it) => esc(it.t)).join(', ')}</div>` : ''}</div>`;
    }).join('');
    const planned = TB.modList.filter((m) => m.planned && s.on[m.key]);
    const pl = planned.length ? `<div class="md-rg plan"><div class="md-rh"><i></i><span>Planned for you</span></div>${planned.map((m) => `<div class="md-ri plan">${TB.modIcon(m.ico)}<span>${esc(m.name)}</span><em>no screen yet</em></div>`).join('')}</div>` : '';
    return `<div class="md-rail" aria-label="Preview of the menu"><div class="md-rb"><span class="md-mark"></span><b>${esc(s.answers.company || 'Your company')}</b></div>${groups}${pl}</div>`;
  };

  /* process rows with the three-way choice. Buttons carry data-proc and data-v, the tick carries data-oth */
  TB.procRows = (a, o = {}) => {
    const grp = uniq(TB.PROCESSES.map((p) => p.g));
    return grp.map((g) => `<div class="md-pg"><div class="md-pgh">${esc(g)}</div>${TB.PROCESSES.filter((p) => p.g === g).map((p) => {
      const v = P(a, p.k);
      const seg = ['own', 'out', 'no'].map((c) => {
        const dis = o.disabled || (c === 'out' && !p.out);
        return `<button type="button" role="radio" aria-checked="${v === c}" class="${c}${v === c ? ' on' : ''}" data-proc="${p.k}" data-v="${c}"${dis ? ' disabled' : ''} title="${c === 'out' && !p.out ? 'Not common. Tell us if you send this out.' : TB.CHOICE_LONG[c]}">${TB.CHOICES[c]}</button>`;
      }).join('');
      const ownNow = v === 'own';
      return `<div class="md-pr"><div class="md-pn">${TB.stage(p.st, p.t)}<span>${esc(p.hint)}</span></div><div class="md-seg" role="radiogroup" aria-label="${esc(p.t)}">${seg}</div><label class="md-oth${ownNow && !o.disabled ? '' : ' dis'}"><input type="checkbox" data-oth="${p.k}"${a.others[p.k] && ownNow ? ' checked' : ''}${ownNow && !o.disabled ? '' : ' disabled'}><span>Also for other parties</span></label></div>`;
    }).join('')}</div>`).join('');
  };
  TB.procLegend = () => `<div class="md-legend">${['own', 'out', 'no'].map((c) => `<span class="${c}"><b>${TB.CHOICES[c]}</b> ${TB.CHOICE_LONG[c].toLowerCase()}</span>`).join('')}</div>`;

  /* trading, selling and raw material choices as tick chips with data-arr and data-v */
  TB.choiceChips = (a, o = {}) => {
    const chips = (arr, list) => `<div class="md-chips">${list.map((x) => `<button type="button" class="md-chip${a[arr].includes(x.k) ? ' on' : ''}" aria-pressed="${a[arr].includes(x.k)}" data-arr="${arr}" data-v="${x.k}"${o.disabled ? ' disabled' : ''}>${esc(x.t)}</button>`).join('')}</div>`;
    return `<div class="md-cq"><b>What you trade without making it</b><span>Buy a lot and sell it as it is</span>${chips('trade', TB.TRADE)}${a.trade.includes('other') ? `<input class="md-in" data-f="tradeOther" value="${esc(a.tradeOther)}" placeholder="Name the material, e.g. cotton waste" aria-label="Other material">` : ''}</div>
      <div class="md-cq"><b>What you sell</b><span>Things you make and sell</span>${chips('sells', TB.SELLS)}</div>
      <div class="md-cq"><b>Where your raw material comes from</b><span>Tick all that apply</span>${chips('raw', TB.RAW)}</div>`;
  };

  /* screen-local CSS shared by Register and Modules. Colours only from the CSS variables in app.css */
  TB.MOD_CSS = `<style>
    .md-ico { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .md-trial { justify-content: space-between; flex-wrap: wrap; }
    .md-chain { display: flex; flex-wrap: wrap; gap: 5px 3px; align-items: center; }
    .md-chain + .md-chain, .md-quiet + .md-chain { margin-top: 8px; }
    .md-ct { width: 100%; font-size: 11px; font-weight: 650; color: var(--muted); }
    .md-arr { color: var(--muted); font-weight: 700; padding: 0 1px; }
    .md-quiet { font-size: 11.5px; color: var(--muted); margin-top: 5px; }

    .md-rail { --rf: var(--rail-fg); background: var(--rail); color: var(--rail-fg); border-radius: 10px; padding: 6px 6px 10px; font-size: 12.5px; }
    .md-rb { display: flex; gap: 8px; align-items: center; padding: 6px 8px 8px; }
    .md-rb b { color: var(--on-rail); font-size: 13.5px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .md-mark { width: 18px; height: 18px; border-radius: 5px; flex: none; background: repeating-linear-gradient(0deg, transparent 0 3px, var(--rail-fg) 3px 4px), repeating-linear-gradient(90deg, var(--haldi) 0 3px, transparent 3px 5px), var(--rail-2); }
    .md-rg { padding: 4px 2px 2px; }
    .md-rg + .md-rg { border-top: 1px solid color-mix(in srgb, var(--rf) 12%, transparent); }
    .md-rh { display: flex; align-items: center; gap: 7px; padding: 3px 6px 3px 8px; font-size: 9.5px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--rail-muted); }
    .md-rh i { width: 6px; height: 6px; border-radius: 2px; background: var(--gc); flex: none; }
    .md-rh em { margin-left: auto; font-style: normal; letter-spacing: .02em; text-transform: none; font-weight: 600; }
    .md-rg.off .md-rh { color: var(--rail-dim); }
    .md-rg.off .md-rh span { text-decoration: line-through; }
    .md-rg.plan { --gc: var(--rf); }
    .md-ri { display: flex; align-items: center; gap: 8px; padding: 2px 6px; min-width: 0; }
    .md-ri span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .md-ri .ico { width: 20px; height: 20px; padding: 3px; border-radius: 5px; flex: none; fill: none; stroke: var(--gc); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; background: color-mix(in srgb, var(--rf) 9%, transparent); }
    .md-ri.plan { color: color-mix(in srgb, var(--rf) 78%, transparent); }
    .md-ri.plan .ico { background: none; outline: 1px dashed color-mix(in srgb, var(--rf) 45%, transparent); outline-offset: -1px; stroke: var(--rf); }
    .md-ri em { margin-left: auto; font-style: normal; font-size: 10px; white-space: nowrap; color: var(--rail-muted); }
    .md-rx { font-size: 10.5px; line-height: 1.3; padding: 2px 6px 3px 34px; color: var(--rail-dim); }

    .md-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; color: var(--muted); margin-bottom: 4px; }
    .md-legend b { display: inline-block; padding: 0 7px; border-radius: 5px; margin-right: 3px; font-weight: 700; }
    .md-legend .own b { background: var(--ok-soft); color: var(--ok); } .md-legend .out b { background: var(--warn-soft); color: var(--warn); } .md-legend .no b { background: var(--line-2); color: var(--text); }
    .md-pg + .md-pg { margin-top: 6px; }
    .md-pgh { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; padding: 10px 0 2px; }
    .md-pr { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 8px 0; border-bottom: 1px solid var(--line-2); }
    .md-pn { flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .md-pn .stage { align-self: flex-start; font-size: 12.5px; }
    .md-pn > span:last-child { font-size: 12px; color: var(--muted); }
    .md-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 9px; overflow: hidden; background: var(--surface); flex: none; max-width: 100%; }
    .md-seg button { min-height: 40px; min-width: 84px; padding: 0 10px; border: 0; border-right: 1px solid var(--line); background: transparent; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .md-seg button:last-child { border-right: 0; }
    .md-seg button:hover:not(:disabled) { color: var(--text); background: var(--surface-2); }
    .md-seg button.on.own { background: var(--ok-soft); color: var(--ok); }
    .md-seg button.on.out { background: var(--warn-soft); color: var(--warn); }
    .md-seg button.on.no { background: var(--line-2); color: var(--text); }
    .md-seg button.on::before { content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin-right: 6px; vertical-align: 1px; }
    .md-seg button:disabled { opacity: .4; cursor: not-allowed; }
    .md-oth { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; width: 180px; font-size: 12.5px; cursor: pointer; }
    .md-oth input { width: 18px; height: 18px; accent-color: var(--brand); flex: none; }
    .md-oth.dis { color: var(--muted); opacity: .55; cursor: default; }
    .md-cq { display: flex; flex-direction: column; gap: 4px; padding: 12px 0 4px; }
    .md-cq + .md-cq { border-top: 1px dashed var(--line); }
    .md-cq > b { color: var(--head); font-size: 13.5px; }
    .md-cq > span { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
    .md-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .md-chip { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); color: var(--text); font-size: 13px; cursor: pointer; }
    .md-chip::before { content: ""; width: 14px; height: 14px; border: 1.5px solid var(--muted); border-radius: 4px; flex: none; }
    .md-chip.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); font-weight: 650; }
    .md-chip.on::before { border-color: var(--brand); background: var(--brand); box-shadow: inset 0 0 0 2.5px var(--brand-soft); }
    .md-chip:disabled { opacity: .5; cursor: not-allowed; }
    .md-in { height: 38px; border: 1px solid var(--line); border-radius: 7px; padding: 0 10px; background: var(--field); border-color: var(--field-line); color: var(--text); font-size: 13.5px; width: 100%; max-width: 360px; margin-top: 6px; }
    .md-sw { position: relative; width: 48px; height: 28px; border-radius: 14px; border: 0; padding: 0; background: var(--line); cursor: pointer; flex: none; }
    .md-sw::after { content: ""; position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; border-radius: 50%; background: var(--surface); box-shadow: var(--shadow); transition: left .15s; }
    .md-sw[aria-checked="true"] { background: var(--brand); }
    .md-sw[aria-checked="true"]::after { left: 24px; background: var(--on-brand); }
    .md-sw:disabled { opacity: .45; cursor: not-allowed; }
    @media (max-width: 600px) {
      .md-seg { display: flex; width: 100%; }
      .md-seg button { flex: 1 1 0; min-width: 0; padding: 0 6px; }
      .md-oth { width: auto; }
    }
  </style>`;
})();
