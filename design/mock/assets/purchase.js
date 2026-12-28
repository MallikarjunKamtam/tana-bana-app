/* Returns, claims, debit and credit notes, freight terms and documents: demo data and shared parts.
   Used by screens/returns.js (buying side), screens/buyer-returns.js (selling side) and screens/documents.js.
   One case = one chain of linked records. Values are before GST, like the other buying and selling screens.
   All names, numbers and papers are invented. CSS prefix: pu-.
   A jobworker case carries job { lot, process, limit } and defects [{ t, qty, u }], so a jobwork control screen can link to it. */
(function () {
  const P = (TB.purchase = {});
  const D = (TB.docs = {});
  const esc = TB.esc;

  /* ---------- roles: rupee amounts are for the super admin and admins ---------- */
  P.money = () => ['super', 'admin'].includes(TB.state.role);
  /* also empties input boxes whose unit is rupees, so a supervisor form never carries an amount */
  P.mask = (html) => (P.money() ? html : html.replace(/₹\s?[\d,.]*\d( (L|Cr)\b)?/g, '₹ hidden').replace(/₹ hidden<small>(L|Cr)<\/small>/g, '₹ hidden').replace(/value="[^"]*"([^>]*)><span class="u">₹/g, 'value="hidden" disabled$1><span class="u">₹'));

  /* ---------- sub-companies ----------
     Every record here has co. The helpers follow the company switch and still work when there is no group.
     Parent name is only a brand: a bill or a challan carries the firm that made it. */
  const OWNER = { 'RC-DEC26-03': 'c2', 'DN-034': 'c2', 'PRP-618': 'c2', 'Y-DEC26-09': 'c2', 'GC/2241': 'c2', 'Y-DEC26-08': 'c3', 'GC/2239': 'c3' };
  P.co = () => (TB.co ? TB.co() : 'all');
  P.show = (co) => (TB.coShow ? TB.coShow(co || 'c1') : true);
  P.firms = () => window.DB.companies || [];
  P.firm = (co) => { const id = co || 'c1', c = P.firms().find((x) => x.id === id), g = TB.grp; return c ? Object.assign({}, c, { gstin: g && g.gstin ? g.gstin(id) : c.gstin }) : { name: window.DB.company, gstin: '27DUMMY0001A1Z1', addr: 'MIDC, Solapur' }; };
  /* settings of each company (Modules, Sub-companies): who buys outside, who sells outside, whose store it uses */
  P.set = (id) => (TB.grp && TB.grp.set1 ? TB.grp.set1(id) : {});
  P.buyers = () => P.firms().filter((c) => P.set(c.id).buysOut !== false && P.show(c.id));
  P.sellers = () => P.firms().filter((c) => P.set(c.id).sellsOut !== false && P.show(c.id));
  P.head = (id, key) => (TB.grp && TB.grp.setHead ? TB.grp.setHead(TB.coList(), id, key) : id);
  P.storeOf = (key) => { const co = P.co(); if (co === 'all') return ''; const h = P.head(co, key); return h === co ? '' : `<div class="sm muted">${esc(P.whose())} has no ${key === 'finAt' ? 'finished stock room' : 'main yarn store'} of its own. It uses the ${key === 'finAt' ? 'finished stock' : 'yarn store'} of <b>${esc(TB.coName(h))}</b>.</div>`; };
  /* chip in a list, only when more than one company is on the screen */
  P.multi = () => P.co() === 'all' && !!(TB.coAllowed && TB.coAllowed().length > 1);
  P.tag = (co) => (P.multi() ? TB.coTag(co || 'c1') : '');
  P.tags = (list) => (P.multi() ? `<span class="row" style="display:inline-flex;gap:4px">${list.filter(P.show).map((c) => TB.coTag(c)).join('')}</span>` : '');
  P.whose = () => (P.co() === 'all' ? 'All companies' : TB.coName(P.co()));
  /* unit that holds the yarn store and the inward gate, by its name in DB.units */
  P.unitName = (id) => ((window.DB.units || []).find((u) => u.id === id) || { name: 'Unit ' + String(id).slice(1) }).name;
  P.unitNo = (id) => P.unitName(id).split(' · ')[0];
  P.store = () => P.unitNo((window.DB.units.find((u) => /yarn store/i.test(u.does || '')) || { id: 'u1' }).id);
  P.none = (what, why) => `<div class="card"><div class="empty"><b>${esc(P.whose())} has no ${what}.</b><br>${why || 'Pick another company, or All companies, in the top bar.'}</div></div>`;
  const G = () => TB.grp || { LOANS: [], DOCS: [] };

  /* ---------- lists ---------- */
  P.REASONS = {
    inward: ['Damaged or torn bags', 'Short weight', 'Wrong count or quality', 'Low strength in test', 'Moisture, wet bags', 'Mixed lots', 'Wrong item', 'Late delivery', 'Rate not as agreed', 'No documents'],
    later: ['Colour bleeds or shade is wrong', 'Low strength found on the loom', 'Wrong count found at TFO or warping', 'Part wears out early', 'Wrong item', 'Not needed, supplier agreed'],
    jobwork: ['Loss over the limit', 'Pieces short', 'Shade wrong', 'Damaged by the jobworker', 'Oil or dirt stains', 'Bad stitching', 'Late return', 'Material missing'],
    buyer: ['Shade not as approved', 'Weight or GSM low', 'Pieces short in a bale', 'Stains', 'Stitching faults', 'Wrong size or design', 'Wrong label', 'Damaged or wet in transit', 'Late delivery', 'Rate not as agreed', 'Buyer cancelled'],
    us: ['Rate increase', 'Extra freight', 'Interest on late payment'],
  };
  P.FREIGHT = {
    sup: { t: 'Supplier pays (delivered price)', b: 'We pay (delivered price)', to: 'Nothing is added to the lot cost. The transporter bills the supplier.', tob: 'We pay the transporter. It is our selling cost.' },
    we: { t: 'We pay the transporter', b: 'Buyer pays the transporter', to: 'The transporter bills us. The freight is added to the landed cost per kg of the lot.', tob: 'The transporter bills the buyer. Nothing for us.' },
    bill: { t: 'Supplier pays and adds it to the bill', b: 'We pay and add it to the invoice', to: 'It comes in the supplier\'s bill and is added to the landed cost per kg of the lot.', tob: 'We pay the transporter and collect it in the invoice.' },
    share: { t: 'Shared by percent', b: 'Shared by percent', to: 'Our share is added to the landed cost. If we paid all of it, their share is recovered with a debit note.', tob: 'Our share is our selling cost. If we paid all of it, their share goes on a debit note.' },
    rec: { t: 'We pay now, recover from the supplier', b: 'We pay now, recover from the party at fault', to: 'The transporter bills us. The same amount goes on our debit note, so the lot cost does not change.', tob: 'The transporter bills us. The same amount goes on a debit note to the party at fault.' },
  };
  const STATE = {
    draft: ['Waiting for approval', 'warn'], raised: ['Raised', 'warn'], accepted: ['Accepted', 'info'], cn: ['Credit note received', 'ok'],
    issued: ['Credit note sent', 'ok'], adjusted: ['Adjusted in payment', 'ok'], disputed: ['Disputed', 'bad'], none: ['No note needed', ''],
  };
  P.STATE = STATE;
  P.statePill = (s) => TB.pill(STATE[s][0], STATE[s][1]);
  const KIND = {
    dn: 'Our debit note', cn: 'Credit note received', sdn: 'Supplier\'s debit note on us',
    scn: 'Our credit note', bdn: 'Buyer\'s debit note', odn: 'Our debit note on the buyer',
  };
  P.NOTE_KIND = KIND;

  /* ---------- notes. lines: [what, quantity, unit, rate, GST %] ---------- */
  TB.NOTES = [
    { no: 'DN-031', side: 'buy', kind: 'dn', party: 'Sri Lakshmi Spinners', date: '30 Nov 2026', cs: 'RC-NOV26-04', bill: 'SLS/4488', lot: 'Y-NOV26-18', why: 'Short weight', lines: [['20s carded, 3 kg short in 2 bags', 3, 'kg', 250, 5]], state: 'cn', next: 'Set off in the 12 Jan payment' },
    { no: 'SLS/CN/118', side: 'buy', kind: 'cn', party: 'Sri Lakshmi Spinners', date: '9 Dec 2026', cs: 'RC-NOV26-04', bill: 'SLS/4488', lot: 'Y-NOV26-18', why: 'Against our DN-031', lines: [['20s carded, 3 kg short in 2 bags', 3, 'kg', 250, 5]], state: 'cn', next: 'Set off in the 12 Jan payment', pair: 'DN-031' },
    { no: 'DN-032', side: 'buy', kind: 'dn', party: 'Rangoli Dye House', date: '3 Dec 2026', cs: 'RC-DEC26-01', bill: 'DM-204', lot: 'D-NOV26-019', why: 'Pieces short', lines: [['Bath towel 30 × 60 grey, 1 piece not returned', 1, 'pc', 290, 0]], state: 'adjusted', next: 'Taken off the 15 Dec payment' },
    { no: 'DN-033', side: 'buy', kind: 'dn', party: 'Indigo Process Works', date: '8 Dec 2026', cs: 'RC-DEC26-02', bill: 'DM-207', lot: 'D-NOV26-022', why: 'Pieces short', lines: [['Bath towel 27 × 54 grey, 2 pieces not returned', 2, 'pcs', 210, 0]], state: 'accepted', next: 'Take off the 10 Jan payment' },
    { no: 'DN-034', side: 'buy', kind: 'dn', party: 'Precision Rapier Parts', date: '14 Dec 2026', cs: 'RC-DEC26-03', bill: 'PRP-618', lot: '', why: 'Part wears out early', lines: [['Rapier tape 2.5 m, unused life of 5 tapes = 2 tapes', 2, 'pcs', 2850, 18], ['Courier we paid, docket NC-448812', 1, '', 450, 0]], state: 'raised', next: 'Waiting for 2 new tapes or a credit note' },
    { no: 'DN-035', side: 'buy', kind: 'dn', party: 'Om Sai Doubling', date: '21 Dec 2026', cs: 'RC-DEC26-05', bill: 'DC-331', lot: 'T-DEC26-03', why: 'Loss over the limit', lines: [['16s combed, twisting loss above 1.5%', 4, 'kg', 286, 0]], state: 'accepted', next: 'Take off the 15 Jan payment' },
    { no: 'DN-036', side: 'buy', kind: 'dn', party: 'Rangoli Dye House', date: '22 Dec 2026', cs: 'RC-DEC26-06', bill: 'DM-171', lot: 'D-OCT26-004', why: 'Shade wrong', lines: [['Navy towels sold as seconds, price lost', 114, 'pcs', 55, 0], ['Navy towels scrapped, making cost', 6, 'pcs', 128, 0]], state: 'raised', next: 'They answer by 29 Dec' },
    { no: 'GC/DN/044', side: 'buy', kind: 'sdn', party: 'Godavari Cotspin', date: '22 Dec 2026', cs: 'RC-DEC26-07', bill: 'GC/2231', lot: 'Y-DEC26-05', why: 'Rate increase', lines: [['20s carded, rate up from ₹252 to ₹256', 4000, 'kg', 4, 5]], state: 'disputed', next: 'Our reply sent 24 Dec. Not in the balance' },
    { no: 'DN-037', side: 'buy', kind: 'dn', party: 'Krishna Valley Yarns', date: '24 Dec 2026', cs: 'RC-DEC26-08', bill: 'KV-9864', lot: 'Y-DEC26-01', why: 'Colour bleeds', lines: [['2/40s dyed maroon, goods going back', 410, 'kg', 412, 5], ['Fix wash of 4 towel rolls made with it', 412, 'kg', 30, 5], ['Inward freight we paid on the part going back', 410, 'kg', 1.5, 0]], state: 'raised', next: 'Waiting for their credit note' },
    { no: 'DN-038', side: 'buy', kind: 'dn', party: 'Krishna Valley Yarns', date: '26 Dec 2026', cs: 'RC-DEC26-09', bill: 'KV-10042', lot: 'Y-DEC26-06', why: 'Torn bags', lines: [['10s OE grey, 2 torn bags sent back', 100, 'kg', 165, 5], ['Inward freight we paid on those bags', 100, 'kg', 1.3, 0]], state: 'accepted', next: 'Waiting for their credit note' },

    { no: 'CN-012', side: 'sell', kind: 'scn', party: 'Coastal Linen Traders', date: '15 Dec 2026', cs: 'RB-DEC26-02', bill: 'INV-1182', lot: 'P-DEC26-0238', why: 'Stains', lines: [['Bath towel 30 × 60 navy, 20% off on 40 stained pieces', 40, 'pcs', 31, 5]], state: 'issued', next: 'Set off when INV-1206 is paid, 20 Jan' },
    { no: 'NX/DN/0092', side: 'sell', kind: 'bdn', party: 'Northstar Exports', date: '16 Dec 2026', cs: 'RB-DEC26-03', bill: 'INV-1185', lot: 'P-DEC26-0265', why: 'Wet in transit', lines: [['Bath towel 27 × 54 white, 1 wet bale', 240, 'pcs', 112, 5]], state: 'raised', next: 'We answer after the bale is inspected' },
    { no: 'CN-013', side: 'sell', kind: 'scn', party: 'Deccan Hotel Supplies', date: '18 Dec 2026', cs: 'RB-DEC26-04', bill: 'INV-1192', lot: 'P-DEC26-0455', why: 'Pieces short in a bale', lines: [['Hand towel 16 × 24 white, 12 pieces short', 12, 'pcs', 51, 5]], state: 'issued', next: 'Set off when INV-1211 is paid, 24 Jan' },
    { no: 'CN-014', side: 'sell', kind: 'scn', party: 'Coastal Linen Traders', date: '22 Dec 2026', cs: 'RB-DEC26-01', bill: 'INV-1098', lot: 'D-OCT26-004', why: 'Shade not as approved', lines: [['Bath towel 30 × 60 navy, came back', 300, 'pcs', 155, 5]], state: 'draft', next: 'Shrikant to approve, then INV-1098 is paid' },
    { no: 'BDN-004', side: 'sell', kind: 'odn', party: 'Coastal Linen Traders', date: '24 Dec 2026', cs: 'RB-DEC26-06', bill: 'INV-1131', lot: '', why: 'Interest on late payment', lines: [['12% a year on ₹5,90,000 for 20 days', 1, '', 3880, 0]], state: 'disputed', next: 'Not added to what they owe' },
    { no: 'CN-015', side: 'sell', kind: 'scn', party: 'Northstar Exports', date: '26 Dec 2026', cs: 'RB-DEC26-05', bill: 'INV-1201', lot: 'P-DEC26-0680', why: 'Stitching faults', lines: [['Jacquard bath towel Peacock, 1 bale refused', 150, 'pcs', 260, 5]], state: 'draft', next: 'Shrikant to approve' },
  ];
  P.val = (n) => n.lines.reduce((s, l) => s + l[1] * l[3], 0);
  P.gst = (n) => n.lines.reduce((s, l) => s + (l[1] * l[3] * l[4]) / 100, 0);
  P.rs = (v) => TB.inr(v, Math.abs(v - Math.round(v)) > 0.004 ? 2 : 0);
  P.note = (no) => TB.NOTES.find((n) => n.no === no);

  /* ---------- cases ----------
     lines: bag lines [what, bags, nett kg per bag, cones per bag, gross, tare, nett, [[bag no, kg], ...] when weighed one by one]
     sum: [[label, value], ...] the quantities that must add up: first = all the others together. u = unit.
     chain: [title, state done|now|wait|skip, text]. changed: [what, text, link] */
  const ACC = ' <span class="pu-acc">confirm with your accountant</span>';
  TB.CASES = [
    /* ===== buying side, newest first ===== */
    { id: 'RC-DEC26-09', side: 'buy', type: 'reject', open: true, party: 'Krishna Valley Yarns', date: '26 Dec 2026', title: '2 torn bags, truck at the gate now', item: '10s OE grey', lot: 'Y-DEC26-06', bill: 'KV-10042', reason: 'Damaged or torn bags', u: 'kg', note: 'DN-038', agent: 'AG-01', chase: 'Jignesh Mehta asks the mill for the credit note. He calls us by 30 Dec.',
      text: 'Bags 37 and 88 have a torn cover and dirty cones on top. The other 118 bags are good.',
      lines: [['Received', 120, 50, 20, 6132, 132, 6000], ['Rejected', 2, 50, 20, 102.2, 2.2, 100, [[37, 49.8], [88, 50.2]]]],
      sum: [['Received', 6000], ['Accepted', 5900], ['Rejected', 100]],
      went: 'Back on the same truck', decide: 'Supplier takes them back. Vinod Patil agreed on the phone at 10:40.',
      fr: { in: 'we', ret: 'sup' },
      chain: [['Rate agreed', 'done', '₹165 per kg'], ['Goods inward', 'done', 'KV-10042, 120 bags'], ['Rejection note', 'done', 'RJ-DEC26-02, 2 bags'], ['Return challan', 'now', 'RCH-DEC26-02, being loaded'], ['Debit note', 'now', 'DN-038, credit note awaited'], ['Payment', 'wait', 'Less ₹16,630']],
      changed: [
        ['Stock', '118 bags, 5,900 kg go into store. 10s OE goes from 4,350 to <b>10,250 kg</b>. The 2 torn bags never enter stock, so 118 tags are printed.', 'yarn-stock'],
        ['Lot cost', 'Bill rate ₹165.00 + freight ₹1.30 + agent ₹1.65 = <b>₹167.95 per kg</b>. Freight is ₹7,800 less ₹130 recovered, on 5,900 kg.'],
        ['Agent commission', 'Mehta Yarn Agency gets 1% on the 5,900 kg we keep: ₹9,735, not ₹9,900. <b>₹165 is taken off</b> for the 2 rejected bags.', 'parties?tab=commission'],
        ['Supplier balance', 'When the inward is saved the bill adds ₹9,90,000. ₹16,630 of it is under claim, so <b>₹9,73,370</b> is to be paid. The ₹12,30,000 due on 1 Jan does not change.', 'suppliers'],
        ['GST input credit', 'Take ₹48,675, not ₹49,500. The ₹825 on the 2 bags is not ours.' + ACC],
        ['Transporter', 'Shivneri Roadlines bills us ₹7,800 for L.R. 88533. Krishna pays ₹300 at Sangli for the 2 bags going back.'],
        ['Scorecard', 'Krishna Valley Yarns: 100 kg rejected at the gate this month.'],
        ['Lot trace', 'Y-DEC26-06 shows 2 bags rejected and the claim.', 'trace?code=Y-DEC26-06'],
        ['Monthly report', 'Rejected at the gate: +100 kg.', 'monthly']],
      tl: [['26 Dec · 10:09', 'Balu Shinde', 'Took the bill photo and counted 120 bags'], ['26 Dec · 10:20', 'Balu Shinde', 'Found 2 torn bags, took photos and weighed them'], ['26 Dec · 10:40', 'Anil Dasari', 'Called Vinod Patil. The mill takes the bags back'], ['26 Dec · 11:05', 'Meera Kulkarni', 'Made debit note DN-038']] },

    { id: 'RC-DEC26-08', side: 'buy', type: 'return', open: true, party: 'Krishna Valley Yarns', date: '23 Dec 2026', title: 'Maroon border yarn bleeds in the wash', item: '2/40s dyed maroon', lot: 'Y-DEC26-01', bill: 'KV-9864', reason: 'Colour bleeds or shade is wrong', u: 'kg', note: 'DN-037', hold: 410, agent: 'AG-01', chase: 'Jignesh Mehta follows up the credit note and the fix wash. Last call 26 Dec.',
      text: 'Wash fastness is grade 2, the mill promised grade 4. The maroon runs into the gold ground. Found after 190 kg was already woven.',
      lines: [['Going back, full bags', 13, 30, 24, 408.2, 18.2, 390], ['Going back, opened bag', 1, 20, 16, 21, 1, 20, [[7, 20]]]],
      sum: [['Lot received', 600], ['In store, on hold', 410], ['At jobworkers', 0], ['Used', 190], ['Returned so far', 0]],
      after: 'After the truck leaves on 28 Dec: 600 = 0 in store + 0 at jobworkers + 190 used + 410 returned.',
      went: 'In the hold area, not for use', decide: 'Mill agreed to take the yarn back. It has not answered on the fix wash.',
      proof: ['R-DEC26-377', 'R-DEC26-371', 'R-DEC26-366', 'R-DEC26-359'], proofText: 'The 190 kg went into the borders of 26 Peacock rolls. These 4 rolls (412 kg) failed the wash test and need a fix wash. The other 22 passed or are still being tested, so the claim can grow.',
      fr: { in: 'bill', ret: 'sup' },
      chain: [['Rate agreed', 'done', '₹412 per kg'], ['Goods inward', 'done', '2 Dec, 20 bags'], ['Rejection', 'skip', 'Accepted at the gate'], ['Return challan', 'now', 'RCH-DEC26-03, pickup 28 Dec'], ['Debit note', 'now', 'DN-037, credit note awaited'], ['Payment', 'wait', 'Hold ₹1,81,895 on 1 Jan']],
      changed: [
        ['Stock', '14 bags, <b>410 kg on hold</b>, not for use. Border yarn cover falls from 9 days to 0, so a new lot must be ordered now.', 'yarn-stock'],
        ['Lot cost', 'The 190 kg we used stays at ₹417.62 per kg (₹412 + ₹1.50 freight + ₹4.12 agent). The fix wash of ₹12,360 is on the claim, not on the towels.'],
        ['Agent commission', 'Mehta Yarn Agency earned ₹2,472 on this lot. <b>₹1,689.20 is taken off</b> for the 410 kg going back, so we pay ₹782.80.', 'parties?tab=commission'],
        ['Supplier balance', 'We owe ₹12,30,000, due 1 Jan. ₹1,81,895 of it is <b>under claim, inside the balance</b>. Suggested: pay ₹10,48,105 and hold the rest.', 'suppliers'],
        ['GST input credit', 'Reverse ₹8,446 on the 410 kg when it goes back. ₹618 on the wash claim only if they give a credit note for it.' + ACC],
        ['Transporter', 'Bhima Cargo carries it to Sangli for ₹700, paid there by Krishna. The ₹615 inward freight on this part is on the debit note.'],
        ['Scorecard', 'Krishna Valley Yarns: 1 colour fastness failure, 410 kg returned later.'],
        ['Lot trace', 'Y-DEC26-01 shows the return, the claim and the rolls that used it.', 'trace?code=Y-DEC26-01'],
        ['Monthly report', 'Returned later: 410 kg once the truck leaves.', 'monthly']],
      tl: [['23 Dec · 15:20', 'Sunita Jadhav', 'Wash test of roll R-DEC26-377 failed'], ['23 Dec · 16:00', 'Anil Dasari', 'Moved 14 bags to the hold area'], ['24 Dec · 11:30', 'Meera Kulkarni', 'Sent debit note DN-037'], ['26 Dec · 09:50', 'Balu Shinde', 'Return challan and e-way bill made']] },

    { id: 'RC-DEC26-07', side: 'buy', type: 'sdn', open: true, party: 'Godavari Cotspin', date: '23 Dec 2026', title: 'Mill wants ₹4 more per kg', item: '20s carded grey', lot: 'Y-DEC26-05', bill: 'GC/2231', reason: 'Rate increase', u: 'kg', note: 'GC/DN/044',
      text: 'Their new price list starts on 19 Dec. Our rate of ₹252 was agreed on 16 Dec, before it.',
      lines: [['Received', 80, 50, 24, 4096, 96, 4000]], sum: [['Received', 4000], ['Accepted', 4000], ['Rejected', 0]],
      went: 'Nothing goes back', decide: 'We do not accept. Reply sent with the agreed rate.', fr: { in: 'we' },
      chain: [['Rate agreed', 'done', '₹252, by message'], ['Goods inward', 'done', '21 Dec, 80 bags'], ['Rejection', 'skip', 'Goods are fine'], ['Return', 'skip', 'Nothing goes back'], ['Their debit note', 'now', 'GC/DN/044, disputed'], ['Payment', 'wait', 'Pay the bill as it is']],
      changed: [
        ['Stock', 'No change. 4,000 kg stays in use.'], ['Lot cost', 'Stays ₹253.30 per kg. It would be ₹257.30 if we accept.'],
        ['Supplier balance', 'Yemul Industries owes them ₹10,74,160, due 5 Jan. The ₹16,000 they ask for is <b>not in this balance</b> until we accept it.', 'suppliers'],
        ['GST input credit', 'Do not take the ₹800 on their note while it is disputed.' + ACC], ['Transporter', 'No change.'],
        ['Scorecard', 'Godavari Cotspin: 1 rate dispute.'], ['Lot trace', 'Y-DEC26-05 shows the open dispute.', 'trace?code=Y-DEC26-05'], ['Monthly report', 'Disputed by suppliers: ₹16,000.', 'monthly']],
      tl: [['23 Dec · 12:15', 'Meera Kulkarni', 'Received their debit note by post'], ['24 Dec · 10:00', 'Shrikant', 'Refused it'], ['24 Dec · 10:40', 'Meera Kulkarni', 'Sent the reply with the agreed rate']] },

    { id: 'RC-DEC26-06', side: 'buy', type: 'jwclaim', open: true, party: 'Rangoli Dye House', date: '22 Dec 2026', title: 'Navy shade wrong, buyer sent towels back', item: 'Bath towel 30 × 60 navy', lot: 'D-OCT26-004', bill: 'DM-171', reason: 'Shade wrong', u: 'pcs', note: 'DN-036', from: 'RB-DEC26-01',
      job: { lot: 'D-OCT26-004', process: 'dye' }, defects: [{ t: 'Shade off, can be dyed again', qty: 180, u: 'pcs' }, { t: 'Shade off, seconds', qty: 114, u: 'pcs' }, { t: 'Patchy, scrap', qty: 6, u: 'pcs' }],
      text: 'Coastal Linen Traders sent back 300 navy towels. The dye lot does not match the lab dip. We ask Rangoli to pay for what we lose and to dye 180 pieces again free.',
      sum: [['Came back from the buyer', 300], ['Dye again, free', 180], ['Seconds', 114], ['Scrap', 6]],
      went: '180 pieces go back to Rangoli for dyeing again', decide: 'Waiting for their answer by 29 Dec.', fr: { ret: 'sup' },
      chain: [['Sent for dyeing', 'done', 'DM-171, 1 Oct'], ['Came back', 'done', '7 Oct'], ['Buyer complaint', 'done', 'RB-DEC26-01'], ['Dye again', 'wait', '180 pieces, free'], ['Debit note', 'now', 'DN-036, raised'], ['Payment', 'wait', 'Less ₹7,038']],
      changed: [
        ['Stock', '180 towels wait for dyeing. They are kept in the returns area, not in finished stock.'], ['Lot cost', 'No extra dyeing cost if Rangoli accepts. At the normal re-dye rate of ₹30 per kg it would be ₹2,808.'],
        ['Supplier balance', 'We owe ₹37,547, due 2 Jan. ₹7,038 of it is <b>under claim, inside the balance</b>. {{hold}}', 'suppliers'],
        ['GST input credit', 'None. This is a claim for goods lost, not a price cut.' + ACC], ['Transporter', 'Rangoli collects and brings back.'],
        ['Scorecard', 'Rangoli Dye House: 1 lot of 24 with a wrong shade this year.'], ['Lot trace', 'D-OCT26-004 shows the buyer return and this claim.', 'trace?code=D-OCT26-004'], ['Monthly report', 'Recovered from jobworkers: ₹7,038 when they accept.', 'monthly']],
      tl: [['21 Dec · 16:30', 'Sunita Jadhav', 'Checked the 300 towels against lab dip LD-71'], ['22 Dec · 12:10', 'Meera Kulkarni', 'Sent debit note DN-036']] },

    { id: 'RC-DEC26-05', side: 'buy', type: 'jwclaim', open: true, party: 'Om Sai Doubling', date: '20 Dec 2026', title: 'Twisting loss over the limit', item: '16s combed to 2/16s', lot: 'T-DEC26-03', bill: 'DC-331', reason: 'Loss over the limit', u: 'kg', note: 'DN-035',
      job: { lot: 'T-DEC26-03', process: 'tfo', limit: 1.5 }, defects: [{ t: 'Weight lost above the limit', qty: 4, u: 'kg' }],
      text: 'Part of the lot came back: 1,200 kg settled, 22 kg lost. That is 1.83%, the limit is 1.5% (18 kg). We claim the 4 kg above it. The other 600 kg is 8 days late.',
      sum: [['Sent, part settled', 1200], ['Came back, nett', 1178], ['Normal loss, up to 1.5%', 18], ['Loss over the limit', 4]],
      went: 'Nothing goes back', decide: 'Sainath Gurram accepted on 23 Dec.', fr: { in: 'we' },
      chain: [['Sent for TFO', 'done', 'DC-331, 1,800 kg'], ['Part came back', 'done', '20 Dec, 1,178 kg'], ['Loss checked', 'done', '1.83% of 1.5%'], ['Return', 'skip', 'Nothing goes back'], ['Debit note', 'done', 'DN-035, accepted'], ['Payment', 'wait', 'Less ₹1,144']],
      changed: [
        ['Stock', 'No change. 1,178 kg is booked, 600 kg is still with them.', 'yarn-stock'], ['Lot cost', 'The lot gets ₹1,144 back, about ₹1 per kg of twisted yarn.'],
        ['Supplier balance', 'We owe ₹83,636, due 15 Jan. ₹1,144 is <b>under claim, inside the balance</b>. {{hold}}', 'suppliers'],
        ['GST input credit', 'None. This is a claim for our own yarn lost.' + ACC], ['Transporter', 'Own tempo, no bill.'],
        ['Scorecard', 'Om Sai Doubling: 1 lot over the loss limit, 1 lot late.'], ['Lot trace', 'T-DEC26-03 shows the loss and the claim.', 'trace?code=T-DEC26-03'], ['Monthly report', 'Recovered from jobworkers: ₹1,144.', 'monthly']],
      tl: [['20 Dec · 17:10', 'Balu Shinde', 'Weighed the bags: 1,228 − 38 − 12 = 1,178 kg'], ['21 Dec · 10:30', 'Meera Kulkarni', 'Sent debit note DN-035'], ['23 Dec · 13:00', 'Anil Dasari', 'Sainath Gurram accepted on the phone']] },

    { id: 'RC-DEC26-04', side: 'buy', type: 'reject', open: false, party: 'Godavari Cotspin', date: '15 Dec 2026', title: 'Whole truck refused, wrong count', item: '30s combed grey', lot: '', bill: 'GC/2207', reason: 'Wrong count or quality', u: 'kg', note: '', cancelled: true, agent: 'AG-02', chase: 'Nitin Kale got the bill cancelled. He follows up the tested yarn, due 5 Jan.',
      text: 'Our test of 10 cones gave count 27.6 on average, the bill says 30. Two bag sizes came on one truck because it carried two orders.',
      lines: [['Order 1', 40, 60, 24, 2456, 56, 2400], ['Order 2, export bags', 30, 45.36, 20, 1398, 37.2, 1360.8]],
      sum: [['Received', 3760.8], ['Accepted', 0], ['Rejected', 3760.8]],
      went: 'Whole truck went back the same day', decide: 'Mill cancelled its bill the same day and will send tested yarn by 5 Jan.', fr: { in: 'sup', ret: 'sup' },
      chain: [['Rate agreed', 'done', '₹268 per kg'], ['At the gate', 'done', 'GC/2207, 70 bags'], ['Rejection note', 'done', 'RJ-DEC26-01, all 70'], ['Went back', 'done', 'Same truck, 15 Dec'], ['Note', 'skip', 'Not needed, bill cancelled'], ['Payment', 'skip', 'Nothing to pay']],
      changed: [
        ['Stock', 'Nothing came in. 30s combed stays at 12,180 kg.', 'yarn-stock'], ['Lot cost', 'No lot was made.'],
        ['Agent commission', 'Kale Cotton Brokers gets nothing for this truck. ₹3,760.80 at ₹1 per kg was cancelled. Godavari pays him, so our cost does not change.', 'parties?tab=commission'],
        ['Supplier balance', 'The bill of ₹10,07,894 was never booked. Yemul Industries still owes ₹10,74,160.', 'suppliers'],
        ['GST input credit', 'Nothing to reverse. The mill cancelled its e-invoice within 24 hours. After that it must give a credit note.' + ACC], ['Transporter', 'Bhima Cargo bills Godavari ₹11,200 for both trips. We pay nothing.'],
        ['Scorecard', 'Godavari Cotspin: 3,760.8 of 10,760.8 kg refused at Yemul Industries this month, 34.9%.'], ['Lot trace', 'No lot code. The test report stays on this case.'], ['Monthly report', 'Rejected at the gate: 3,760.8 kg.', 'monthly']],
      tl: [['15 Dec · 11:30', 'Balu Shinde', 'Truck came with 70 bags in two sizes'], ['15 Dec · 13:10', 'Anil Dasari', 'Count test failed, truck refused'], ['15 Dec · 14:40', 'Balu Shinde', 'Truck left with all 70 bags'], ['15 Dec · 17:40', 'Meera Kulkarni', 'Mill sent proof that the bill is cancelled']] },

    { id: 'RC-DEC26-03', side: 'buy', type: 'return', open: true, party: 'Precision Rapier Parts', date: '14 Dec 2026', title: 'Rapier tapes wear out in 6 weeks, not 10', item: 'Rapier tape 2.5 m', lot: '', bill: 'PRP-618', reason: 'Part wears out early', u: 'pcs', note: 'DN-034',
      text: '5 of 6 tapes that Yemul Udyog bought in October wore out after 6 weeks. The supplier promised 10. We lost 40% of the life of 5 tapes, which is 2 tapes.',
      sum: [['Bought on PRP-618', 6], ['In store', 0], ['Still on a loom', 1], ['Worn and returned', 5]],
      went: 'Sent to Surat by courier to be checked', decide: 'Supplier to send 2 new tapes or a credit note. 12 days, no answer.', fr: { in: 'sup', ret: 'rec' },
      chain: [['Bought', 'done', 'PRP-618, 14 Oct'], ['Fitted on looms', 'done', '20 to 24 Oct'], ['Rejection', 'skip', 'Found later'], ['Return challan', 'done', 'RCH-DEC26-01, 14 Dec'], ['Debit note', 'now', 'DN-034, no answer yet'], ['Payment', 'wait', 'Hold ₹6,150 on 2 Jan']],
      changed: [
        ['Stock', 'No change. The worn tapes were already issued. 2 new tapes will be added if they send them.', 'stores'], ['Lot cost', 'A tape cost ₹475 a week of use, planned ₹285.'],
        ['Supplier balance', 'We owe ₹17,100, due 2 Jan. ₹6,150 is <b>under claim, inside the balance</b>. Suggested: pay ₹10,950.', 'suppliers'],
        ['GST input credit', 'Reverse ₹1,026 when a credit note comes. Nothing if they send new tapes.' + ACC], ['Transporter', 'We paid ₹450 to Navbharat Couriers. It is on the debit note.'],
        ['Scorecard', 'Precision Rapier Parts: 1 early wear claim.'], ['Lot trace', 'Spares have no lot code. The looms and dates are on the case.'], ['Monthly report', 'Spares under claim: ₹6,150.', 'monthly']],
      tl: [['12 Dec · 09:15', 'Dattatray Gaikwad', 'Fifth tape from the same bill worn out'], ['14 Dec · 12:00', 'Anil Dasari', 'Sent 5 tapes by courier'], ['14 Dec · 15:30', 'Meera Kulkarni', 'Sent debit note DN-034']] },

    { id: 'RC-DEC26-02', side: 'buy', type: 'jwclaim', open: true, party: 'Indigo Process Works', date: '8 Dec 2026', title: '2 pieces short from bleaching', item: 'Bath towel 27 × 54', lot: 'D-NOV26-022', bill: 'DM-207', reason: 'Pieces short', u: 'pcs', note: 'DN-033',
      job: { lot: 'D-NOV26-022', process: 'dye' }, defects: [{ t: 'Pieces not returned', qty: 2, u: 'pcs' }],
      text: '1,600 grey towels went out, 1,598 came back.', sum: [['Sent', 1600], ['Came back', 1598], ['Short', 2]],
      went: 'Nothing goes back', decide: 'Accepted on 10 Dec.', fr: { in: 'we' },
      chain: [['Sent for dyeing', 'done', 'DM-207'], ['Came back', 'done', '8 Dec'], ['Counted', 'done', '2 short'], ['Return', 'skip', 'Nothing goes back'], ['Debit note', 'done', 'DN-033, accepted'], ['Payment', 'wait', 'Less ₹420']],
      changed: [['Stock', 'No change. Only the pieces counted back are booked.'], ['Supplier balance', 'We owe ₹47,539, due 10 Jan. ₹420 is <b>under claim, inside the balance</b>. {{hold}}', 'suppliers'], ['GST input credit', 'None. This is a claim for goods lost.' + ACC], ['Scorecard', 'Indigo Process Works: 2 pieces short this month.'], ['Lot trace', 'D-NOV26-022 shows the shortage.', 'trace?code=D-NOV26-022'], ['Monthly report', 'Pieces short at jobworkers: 2.', 'monthly']],
      tl: [['8 Dec · 16:20', 'Sunita Jadhav', 'Counted 1,598 pieces'], ['8 Dec · 17:00', 'Meera Kulkarni', 'Sent debit note DN-033'], ['10 Dec · 11:00', 'Meera Kulkarni', 'Abhijit Mane accepted']] },

    { id: 'RC-DEC26-01', side: 'buy', type: 'jwclaim', open: false, party: 'Rangoli Dye House', date: '3 Dec 2026', title: '1 piece short from dyeing', item: 'Bath towel 30 × 60 navy', lot: 'D-NOV26-019', bill: 'DM-204', reason: 'Pieces short', u: 'pcs', note: 'DN-032',
      job: { lot: 'D-NOV26-019', process: 'dye' }, defects: [{ t: 'Piece cut for a shade test', qty: 1, u: 'pc' }],
      text: '184 pieces went out, 183 came back. The dye house cut one for a shade test.', sum: [['Sent', 184], ['Came back', 183], ['Short', 1]],
      went: 'Nothing goes back', decide: 'Accepted and closed.', fr: { in: 'we' },
      chain: [['Sent for dyeing', 'done', 'DM-204, 28 Nov'], ['Came back', 'done', '3 Dec'], ['Counted', 'done', '1 short'], ['Return', 'skip', 'Nothing goes back'], ['Debit note', 'done', 'DN-032, accepted'], ['Payment', 'done', '15 Dec, less ₹290']],
      changed: [['Stock', '183 pieces went to cutting.'], ['Supplier balance', '₹290 was taken off the 15 Dec payment. The ₹37,547 now due is after it.', 'suppliers'], ['Scorecard', 'Rangoli Dye House: 1 piece short this month.'], ['Lot trace', 'D-NOV26-019 shows the shortage.', 'trace?code=D-NOV26-019'], ['Monthly report', 'Pieces short at jobworkers: 1.', 'monthly']],
      tl: [['3 Dec · 15:45', 'Sunita Jadhav', 'Counted 183 pieces'], ['3 Dec · 17:10', 'Meera Kulkarni', 'Sent debit note DN-032'], ['15 Dec · 12:00', 'Meera Kulkarni', 'Paid the bill less ₹290']] },

    { id: 'RC-NOV26-04', side: 'buy', type: 'claim', open: true, party: 'Sri Lakshmi Spinners', date: '28 Nov 2026', title: '3 kg short in 2 bags', item: '20s carded grey', lot: 'Y-NOV26-18', bill: 'SLS/4488', reason: 'Short weight', u: 'kg', note: 'DN-031',
      text: 'Bill weight 15,000 kg, our scale 14,997 kg. Bags 141 and 212 were light. We kept the yarn.',
      lines: [['Received, bill says 15,000 kg', 300, 50, 24, 15357, 360, 14997, [[141, 48.4], [212, 48.6]]]],
      sum: [['Weight on the bill', 15000], ['Weighed and accepted', 14997], ['Rejected', 0], ['Short', 3]],
      went: 'Nothing goes back', decide: 'Credit note SLS/CN/118 received on 9 Dec.', fr: { in: 'we' },
      chain: [['Rate agreed', 'done', '₹250 per kg'], ['Goods inward', 'done', '28 Nov, 300 bags'], ['Rejection', 'skip', 'Kept all bags'], ['Return', 'skip', 'Nothing goes back'], ['Notes', 'done', 'DN-031 and SLS/CN/118'], ['Payment', 'now', '12 Jan, less ₹750']],
      changed: [
        ['Stock', 'The lot counts as <b>14,997 kg</b>, the weight on our scale, not the weight on the bill.', 'yarn-stock'], ['Lot cost', '₹250.00 + ₹1.30 freight = ₹251.30 per kg.'],
        ['Supplier balance', 'We owe ₹21,40,000 on their bills. The credit note is not taken off yet. On 12 Jan we pay ₹8,94,250 in place of ₹8,95,000.', 'suppliers'],
        ['GST input credit', 'Reverse ₹37.50 in the December return, the month of the credit note.' + ACC], ['Transporter', 'No change.'], ['Scorecard', 'Sri Lakshmi Spinners: 3 kg short in 15,000 kg, 0.02%.'], ['Lot trace', 'Y-NOV26-18 shows the shortage and both notes.', 'trace?code=Y-NOV26-18'], ['Monthly report', 'Claims settled: ₹750.', 'monthly']],
      tl: [['28 Nov · 14:50', 'Balu Shinde', 'Weighed the bags, 2 were light'], ['30 Nov · 11:00', 'Meera Kulkarni', 'Sent debit note DN-031'], ['9 Dec · 16:00', 'Meera Kulkarni', 'Received credit note SLS/CN/118']] },

    /* ===== selling side, newest first ===== */
    { id: 'RB-DEC26-06', side: 'sell', type: 'odn', open: true, party: 'Coastal Linen Traders', date: '24 Dec 2026', title: 'Interest on a late payment', item: 'INV-1131 of 6 Nov', lot: '', bill: 'INV-1131', reason: 'Interest on late payment', u: 'days', note: 'BDN-004',
      text: '₹5,90,000 is 20 days late. We asked for 12% a year. They say interest was never agreed.', sum: [['Days since the invoice', 50], ['Days allowed', 30], ['Days late', 20]],
      went: 'No goods in this case', decide: 'Buyer refused. Shrikant to decide.', fr: {},
      chain: [['Order', 'done', '30 days terms'], ['Invoice', 'done', 'INV-1131, 6 Nov'], ['Complaint', 'skip', 'None'], ['Goods back', 'skip', 'None'], ['Our debit note', 'now', 'BDN-004, disputed'], ['Payment', 'wait', '₹5,90,000 overdue']],
      changed: [['Buyer balance', 'They owe ₹33,85,900, of which ₹13,30,000 is overdue. The ₹3,880 is <b>not added</b> while they dispute it.', 'buyers'], ['GST output tax', 'Interest on a late bill can carry GST.' + ACC], ['Scorecard', 'Coastal pays in 38 days on average, terms are 30.'], ['Monthly report', 'Disputed by buyers: ₹3,880.', 'monthly']],
      tl: [['24 Dec · 12:00', 'Meera Kulkarni', 'Sent debit note BDN-004'], ['24 Dec · 17:20', 'Meera Kulkarni', 'Farhan Merchant refused it on the phone']] },

    { id: 'RB-DEC26-05', side: 'sell', type: 'breturn', open: true, party: 'Northstar Exports', date: '21 Dec 2026', title: '1 bale refused, open stitches', item: 'Jacquard bath towel · Peacock', lot: 'P-DEC26-0680', bill: 'INV-1201', reason: 'Stitching faults', u: 'pcs', note: 'CN-015',
      text: 'Their inspector opened one bale at the gate and found open side hems. They kept 7 bales and refused this one.', where: 'At their gate, part of the load',
      sum: [['Sent', 1200], ['Buyer kept', 1050], ['Came back', 150]], out: { firsts: 42, rework: 96, seconds: 12, scrap: 0, how: 'Stitch the hem again' },
      went: '1 bale back on 24 Dec', decide: 'Credit note for the full bale. Send 150 good pieces with SO-0423.', fr: { in: 'sup', ret: 'sup' },
      root: [['Bale', 'P-DEC26-0680', 'Packed by Yusuf Patel, 16 Dec'], ['Checked', '', 'Farida Mulla, missed it'], ['Stitched', '', 'Jyoti Kshirsagar, S-11, 15 Dec', true], ['Roll', 'R-DEC26-271', 'Loom 9, Lakshmi Bolli'], ['Dye lot', '', 'Yarn dyed, no dye house']],
      fault: 'Stitching. Machine S-11 had a loose tension spring from 14 to 16 Dec, so it is marked as part machine, part stitcher.',
      chain: [['Order', 'done', 'SO-0423'], ['Dispatch', 'done', 'INV-1201, 8 bales'], ['Refused at gate', 'done', '21 Dec, 1 bale'], ['Goods back', 'done', '24 Dec, 150 pcs'], ['Inspected', 'done', '26 Dec'], ['Credit note', 'now', 'CN-015, to approve'], ['Payment', 'wait', 'Less ₹40,950']],
      changed: [
        ['Finished stock', '42 back as firsts, 96 to stitching again, 12 to seconds. They stay in the returns area until the credit note is approved.', 'towel-stock'],
        ['Buyer balance', 'They owe ₹46,98,288. ₹40,950 with GST is <b>under claim, inside the balance</b>.', 'buyers'],
        ['Sales this month', 'Down by ₹39,000 when the credit note is approved.', 'sales'], ['GST output tax', 'Down by ₹1,950 in the month of our credit note.' + ACC],
        ['Seconds stock', '12 pieces at about ₹170 = ₹2,040.'], ['Transporter', 'Bhima Cargo bills us ₹1,400 for the trip back. It is our fault, so it is our cost.'],
        ['Scorecard', 'Jyoti Kshirsagar: 108 open stitches. Farida Mulla: 1 bale passed by mistake. The machine fault is noted too.', 'performance'],
        ['Lot trace', 'P-DEC26-0680 shows refused, back and inspected.', 'trace?code=P-DEC26-0680'], ['Monthly report', 'Buyer returns: 150 pcs.', 'monthly']],
      tl: [['21 Dec · 15:00', 'Meera Kulkarni', 'Karthik Rajan sent a message with photos'], ['24 Dec · 11:20', 'Yusuf Patel', 'Bale came back on L.R. 55231'], ['26 Dec · 10:00', 'Sunita Jadhav', 'Inspected all 150 pieces'], ['26 Dec · 11:15', 'Meera Kulkarni', 'Prepared credit note CN-015']] },

    { id: 'RB-DEC26-04', side: 'sell', type: 'bclaim', open: true, party: 'Deccan Hotel Supplies', date: '17 Dec 2026', title: '12 hand towels short in a bale', item: 'Hand towel 16 × 24 · White', lot: 'P-DEC26-0455', bill: 'INV-1192', reason: 'Pieces short in a bale', u: 'pcs', note: 'CN-013',
      text: 'The tag says 500 pieces, they counted 488. The bale weight on our packing slip agrees with them.', where: 'After delivery', sum: [['Sent on the invoice', 6000], ['Received by the buyer', 5988], ['Short', 12]],
      went: 'Nothing comes back', decide: 'Settled with a credit note for 12 pieces.', fr: {},
      root: [['Bale', 'P-DEC26-0455', 'Packed by Yusuf Patel, 11 Dec', true], ['Checked', '', 'Rupali Mane'], ['Dye lot', 'D-DEC26-006', 'Indigo Process Works']], fault: 'Packing count. The bale was 1.3 kg light and nobody stopped it.',
      chain: [['Order', 'done', 'White hand towels'], ['Dispatch', 'done', 'INV-1192, 12 bales'], ['Complaint', 'done', '17 Dec'], ['Goods back', 'skip', 'None'], ['Inspection', 'skip', 'Weight slip checked'], ['Credit note', 'done', 'CN-013 sent'], ['Payment', 'wait', '24 Jan, less ₹642.60']],
      changed: [['Finished stock', 'No change. The 12 pieces were never in the bale. A count of white hand towels is asked for.', 'towel-stock'], ['Buyer balance', 'They owe ₹42,72,950. ₹642.60 is <b>inside the balance</b> until it is set off.', 'buyers'], ['Sales this month', 'Down by ₹612.', 'sales'], ['GST output tax', 'Down by ₹30.60.' + ACC], ['Scorecard', 'Yusuf Patel: 1 wrong count.', 'performance'], ['Lot trace', 'P-DEC26-0455 shows 488 pieces.', 'trace?code=P-DEC26-0455'], ['Monthly report', 'Buyer claims without return: ₹612.', 'monthly']],
      tl: [['17 Dec · 10:10', 'Meera Kulkarni', 'Srinivas Reddy called'], ['17 Dec · 12:00', 'Sunita Jadhav', 'Checked the bale weight slip'], ['18 Dec · 11:00', 'Shrikant', 'Approved credit note CN-013']] },

    { id: 'RB-DEC26-03', side: 'sell', type: 'breturn', open: true, party: 'Northstar Exports', date: '13 Dec 2026', title: '1 bale came wet', item: 'Bath towel 27 × 54 · White', lot: 'P-DEC26-0265', bill: 'INV-1185', reason: 'Damaged or wet in transit', u: 'pcs', note: 'NX/DN/0092',
      text: 'One of 12 bales was wet from rain through the truck cover. The driver signed for it on the L.R. The bale is still at Tiruppur.', where: 'After delivery', sum: [['Sent', 2880], ['Buyer kept', 2640], ['To come back', 240]],
      went: 'Bale leaves Tiruppur on 27 Dec, expected 29 Dec', decide: 'We answer their debit note after we see the bale.', fr: { in: 'sup', ret: 'rec' },
      root: [['Bale', 'P-DEC26-0265', 'Packed dry, 7 Dec'], ['Transport', '', 'Bhima Cargo, L.R. 55140', true]], fault: 'The transporter. We hold its ₹18,600 until the claim is settled.',
      chain: [['Order', 'done', 'White bath towels'], ['Dispatch', 'done', 'INV-1185, 12 bales'], ['Complaint', 'done', '13 Dec, 1 wet bale'], ['Goods back', 'now', 'Expected 29 Dec'], ['Inspection', 'wait', 'Wash or seconds'], ['Their debit note', 'now', 'NX/DN/0092'], ['Payment', 'wait', 'Overdue, held back']],
      changed: [['Finished stock', 'No change until the bale is back and inspected.', 'towel-stock'], ['Buyer balance', 'They owe ₹46,98,288, ₹3,38,688 is overdue. ₹28,224 with GST is <b>under claim, inside the balance</b>.', 'buyers'], ['Sales this month', 'No change yet.'], ['GST output tax', 'A buyer\'s debit note does not change our tax. Only our own credit note does.' + ACC], ['Transporter', 'We pay ₹1,600 for the trip back and claim it from Bhima Cargo. We owe them ₹18,600, due 5 Jan.', 'suppliers'], ['Scorecard', 'Bhima Cargo: 1 wet bale.'], ['Lot trace', 'P-DEC26-0265 shows wet in transit.', 'trace?code=P-DEC26-0265'], ['Monthly report', 'Buyer returns on the way: 240 pcs.', 'monthly']],
      tl: [['13 Dec · 14:00', 'Meera Kulkarni', 'Karthik Rajan sent photos of the wet bale'], ['18 Dec · 10:30', 'Meera Kulkarni', 'Their debit note came'], ['19 Dec · 11:00', 'Meera Kulkarni', 'Wrote to Bhima Cargo']] },

    { id: 'RB-DEC26-02', side: 'sell', type: 'bclaim', open: true, party: 'Coastal Linen Traders', date: '11 Dec 2026', title: 'Oil stains on 40 towels, settled by discount', item: 'Bath towel 30 × 60 · Navy', lot: 'P-DEC26-0238', bill: 'INV-1182', reason: 'Stains', u: 'pcs', note: 'CN-012',
      text: '40 of 200 pieces in this bale have small oil marks. The buyer keeps them for 20% off.', where: 'After delivery', sum: [['In the bale', 200], ['Good', 160], ['Stained, kept at a discount', 40]],
      went: 'Nothing comes back', decide: '20% off on 40 pieces.', fr: {},
      root: [['Bale', 'P-DEC26-0238', 'Packed by Yusuf Patel, 7 Dec'], ['Checked', '', 'Shabana Inamdar'], ['Dye lot', 'D-NOV26-015', 'Rangoli Dye House, shade OK'], ['Roll', 'R-NOV26-128', 'Loom 24, Asha Dornal', true]], fault: 'The machine. Loom 24 leaked oil. It is not charged to the weaver.',
      chain: [['Order', 'done', 'Navy bath towels'], ['Dispatch', 'done', 'INV-1182, 15 bales'], ['Complaint', 'done', '11 Dec, 40 pieces'], ['Goods back', 'skip', 'Buyer keeps them'], ['Inspection', 'skip', 'From photos'], ['Credit note', 'done', 'CN-012 sent'], ['Payment', 'wait', '20 Jan, less ₹1,302']],
      changed: [['Finished stock', 'No change.'], ['Buyer balance', 'They owe ₹33,85,900 of a ₹40,00,000 limit. ₹1,302 is <b>inside the balance</b> until it is set off. INV-1182 stays paid.', 'buyers'], ['Sales this month', 'Down by ₹1,240.', 'sales'], ['GST output tax', 'Down by ₹62.' + ACC], ['Scorecard', 'Loom 24: oil leak, 40 pieces. Shabana Inamdar: 40 pieces missed.', 'performance'], ['Lot trace', 'P-DEC26-0238 shows the complaint.', 'trace?code=P-DEC26-0238'], ['Monthly report', 'Buyer claims without return: ₹1,240.', 'monthly']],
      tl: [['11 Dec · 12:30', 'Meera Kulkarni', 'Farhan Merchant sent photos'], ['14 Dec · 10:00', 'Shrikant', 'Agreed 20% off'], ['15 Dec · 11:00', 'Meera Kulkarni', 'Sent credit note CN-012']] },

    { id: 'RB-DEC26-01', side: 'sell', type: 'breturn', open: true, party: 'Coastal Linen Traders', date: '2 Dec 2026', title: '300 navy towels, shade not as approved', item: 'Bath towel 30 × 60 · Navy', lot: 'D-OCT26-004', bill: 'INV-1098', reason: 'Shade not as approved', u: 'pcs', note: 'CN-014', claim: 'RC-DEC26-06',
      text: 'The navy is lighter than the approved piece. They hold back the whole invoice until this is settled.', where: 'Return later, after delivery', sum: [['In the 2 bales', 400], ['Buyer kept', 100], ['Came back', 300]], out: { firsts: 0, rework: 180, seconds: 114, scrap: 6, how: 'Dye again, free at Rangoli' },
      went: '2 bales back on 12 Dec', decide: 'Credit note for 300 pieces, then the buyer pays INV-1098.', fr: { in: 'sup', ret: 'sup' },
      root: [['Bales', 'P-OCT26-0388', 'and P-OCT26-0391, packed 12 Oct'], ['Checked', '', 'Farida Mulla, shade check skipped'], ['Dye lot', 'D-OCT26-004', 'Rangoli Dye House, 1 to 7 Oct', true], ['Roll', 'R-SEP26-311', 'Loom 28, Imran Shaikh, no fault']], fault: 'The dye house. A claim on Rangoli is linked, so part of this credit note comes back to us.',
      chain: [['Order', 'done', 'Navy bath towels'], ['Dispatch', 'done', 'INV-1098, 14 Oct'], ['Complaint', 'done', '2 Dec, 300 pieces'], ['Goods back', 'done', '12 Dec, 2 bales'], ['Inspected', 'done', '21 Dec'], ['Credit note', 'now', 'CN-014, to approve'], ['Payment', 'wait', '₹7,40,000 less ₹48,825']],
      changed: [
        ['Finished stock', '180 to dyeing again, 114 to seconds, 6 to scrap. They stay in the returns area until the credit note is approved.', 'towel-stock'],
        ['Buyer balance', 'They owe ₹33,85,900 of a ₹40,00,000 limit. ₹48,825 with GST is <b>under claim, inside the balance</b>. After this credit note INV-1098 is ₹6,91,175.', 'buyers'],
        ['Sales this month', 'Down by ₹46,500 when approved.', 'sales'], ['GST output tax', 'Down by ₹2,325 in the month of our credit note.' + ACC],
        ['Seconds stock', '114 pieces at about ₹100 = ₹11,400.'], ['Transporter', 'Shivneri Roadlines billed us ₹1,800 for the trip back.'],
        ['Recovered', '₹7,038 claimed from Rangoli Dye House in RC-DEC26-06, plus free dyeing of 180 pieces.', 'returns?case=RC-DEC26-06'],
        ['Scorecard', 'Rangoli Dye House: 1 wrong shade. Farida Mulla: shade check skipped.', 'suppliers'], ['Lot trace', 'D-OCT26-004 shows the return and the claim.', 'trace?code=D-OCT26-004'], ['Monthly report', 'Buyer returns: 300 pcs.', 'monthly']],
      tl: [['2 Dec · 11:00', 'Meera Kulkarni', 'Farhan Merchant sent the complaint letter'], ['12 Dec · 16:10', 'Yusuf Patel', '2 bales came back on L.R. 88447'], ['21 Dec · 16:30', 'Sunita Jadhav', 'Inspected all 300 pieces'], ['22 Dec · 12:30', 'Meera Kulkarni', 'Prepared credit note CN-014']] },

    { id: 'RB-NOV26-03', side: 'sell', type: 'breturn', open: false, party: 'Sahyadri Weaves', date: '27 Nov 2026', title: 'Both beams refused, wrong length', item: 'Warp beam 2/20s', lot: 'B-NOV26-040', bill: 'INV-1158', reason: 'Wrong size or design', u: 'beams', note: '', cancelled: true,
      text: 'They ordered 2,400 m beams, we sent two of 2,200 m. The whole load was refused at the gate.', where: 'At their gate, full load', sum: [['Sent', 2], ['Buyer kept', 0], ['Came back', 2]], out: { firsts: 2, rework: 0, seconds: 0, scrap: 0, how: '' },
      went: 'Back on our own tempo the same day', decide: 'Invoice cancelled the same day. Right beams sent on INV-1179.', fr: { in: 'sup', ret: 'sup' },
      root: [['Beam', 'B-NOV26-040', 'and B-NOV26-041, Shankar Mhetre'], ['Dispatch', '', 'Beam length not checked at loading', true]], fault: 'Loading. The beams themselves are good.',
      chain: [['Order', 'done', '2,400 m beams'], ['Dispatch', 'done', 'INV-1158, 2 beams'], ['Refused at gate', 'done', '27 Nov, all'], ['Goods back', 'done', 'Same day'], ['Inspected', 'done', 'Both good'], ['Credit note', 'skip', 'Invoice cancelled'], ['Payment', 'skip', 'Nothing to pay']],
      changed: [['Finished stock', 'Both beams back in the beam store, used on our own looms.'], ['Buyer balance', 'No change. The invoice was cancelled the same day.', 'buyers'], ['GST output tax', 'Nothing to change. Cancelled within 24 hours.' + ACC], ['Transporter', 'Own tempo, both ways at our cost.'], ['Lot trace', 'B-NOV26-040 shows refused and back.', 'trace?code=B-NOV26-040'], ['Monthly report', 'November: 2 beams refused.', 'monthly']],
      tl: [['27 Nov · 12:00', 'Anil Dasari', 'Rohit Chougule refused both beams'], ['27 Nov · 15:30', 'Meera Kulkarni', 'Cancelled invoice INV-1158']] },
  ];
  P.get = (id) => TB.CASES.find((c) => c.id === id);

  /* ---------- agents: brokers and indenting agents who bring a supplier and take a commission ----------
     basis pct (% of the bill before GST) | kg | bag | fixed. pays we | sup | share. year = 1 Apr to 26 Dec 2026, only what came through the agent */
  P.BASIS = { pct: '% of bill value', kg: '₹ per kg', bag: '₹ per bag', fixed: 'Fixed for the deal' };
  P.PAYS = { we: 'We pay', sup: 'Supplier pays', share: 'Shared' };
  TB.AGENTS = [
    { id: 'AG-01', n: 'Mehta Yarn Agency', kind: 'Yarn broker', city: 'Solapur', c: 'Jignesh Mehta', p: 10081, g: '27DUMMY0081A1Z1', pan: 'DUMMY0081M', sup: ['Krishna Valley Yarns'], basis: 'pct', rate: 1, pays: 'we', due: 'When the mill is paid', days: 15,
      year: { val: 7840000, kg: 46000, back: 510, bills: 9, late: 2 }, cmp: '10s OE ₹165, direct ₹164' },
    { id: 'AG-02', n: 'Kale Cotton Brokers', kind: 'Yarn broker', city: 'Aurangabad', c: 'Nitin Kale', p: 10082, g: '27DUMMY0082A1Z2', pan: 'DUMMY0082K', sup: ['Godavari Cotspin'], basis: 'kg', rate: 1, pays: 'sup', due: 'On inward', days: 0,
      year: { val: 12200000, kg: 48760.8, back: 3760.8, bills: 6, late: 1 }, cmp: '30s combed ₹268, not bought direct' },
    { id: 'AG-03', n: 'Kapadia Indenting Agency', kind: 'Indenting agent, imports', city: 'Mumbai', c: 'Rehan Kapadia', p: 10014, g: '27DUMMY0083A1Z3', pan: 'DUMMY0083K', sup: ['Nilecot Fine Yarns'], basis: 'pct', rate: 2, pays: 'sup', inPrice: true, due: 'Paid by the mill in dollars', days: 0,
      year: { val: 3840000, kg: 9072, back: 0, bills: 2, late: 0 }, cmp: 'Egypt cotton, only through him' },
  ];
  /* purchases that came through an agent. Everything else was bought direct. back = rejected or returned kg */
  TB.THROUGH = {
    'Y-DEC26-06': { ag: 'AG-01', bill: 'KV-10042', date: '26 Dec 2026', kg: 6000, back: 100, rate: 165, cs: 'RC-DEC26-09' },
    'Y-DEC26-01': { ag: 'AG-01', bill: 'KV-9864', date: '2 Dec 2026', kg: 600, back: 410, rate: 412, cs: 'RC-DEC26-08' },
    'GC/2207': { ag: 'AG-02', bill: 'GC/2207', date: '15 Dec 2026', kg: 3760.8, back: 3760.8, rate: 268, cs: 'RC-DEC26-04' },
    'Y-NOV26-16': { ag: 'AG-02', bill: 'GC/2164', date: '24 Nov 2026', kg: 15000, back: 0, rate: 268 },
    'Y-OCT26-07': { ag: 'AG-03', bill: 'NFY-EX-0418', date: '9 Oct 2026', kg: 4536, back: 0, rate: 404.8, usd: 4.6, fx: 88 },
  };
  P.agent = (id) => TB.AGENTS.find((a) => a.id === id);
  P.agentOf = (party) => TB.AGENTS.find((a) => a.sup.includes(party));
  P.feeAmt = (basis, rate, kg, value, bags) => (basis === 'pct' ? (value * rate) / 100 : basis === 'kg' ? kg * rate : basis === 'bag' ? (bags || 0) * rate : rate);
  /* commission of one purchase: full on what came, back on what was rejected or returned, net to pay */
  P.fee = (id) => { const t = TB.THROUGH[id]; if (!t) return null; const a = P.agent(t.ag), f = (kg) => P.feeAmt(a.basis, a.rate, kg, kg * t.rate); return { t, a, full: f(t.kg), off: f(t.back), net: f(t.kg) - f(t.back) }; };
  P.via = (id) => { const t = TB.THROUGH[id]; return t ? `through ${P.agent(t.ag).n}` : 'direct from supplier'; };
  P.rateText = (a) => (a.basis === 'pct' ? `${a.rate}% of bill value` : `${P.rs(a.rate)} per ${a.basis === 'fixed' ? 'deal' : a.basis}`);
  /* what each agent with money from us was paid and is owed. d, what, amount (+ earned, - paid or taken off), kind */
  TB.AGENT_LINES = [
    { ag: 'AG-01', d: '24 Oct 2026', what: '1% on KV-9701, 4,000 kg 10s OE', ref: 'MYA/0188', amt: 6480, k: 'earned' },
    { ag: 'AG-01', d: '2 Dec 2026', what: '1% on KV-9864, 600 kg maroon', ref: 'MYA/0212', id: 'Y-DEC26-01', amt: 2472, k: 'earned' },
    { ag: 'AG-01', d: '5 Dec 2026', what: 'Paid for KV-9701', ref: 'Bank transfer', amt: -6480, k: 'paid' },
    { ag: 'AG-01', d: '24 Dec 2026', what: '410 kg of KV-9864 goes back', ref: 'DN-037', cs: 'RC-DEC26-08', amt: -1689.2, k: 'off' },
    { ag: 'AG-01', d: '26 Dec 2026', what: '1% on KV-10042, 6,000 kg 10s OE', ref: 'Bill at month end', id: 'Y-DEC26-06', amt: 9900, k: 'earned', soon: 1 },
    { ag: 'AG-01', d: '26 Dec 2026', what: '100 kg of KV-10042 rejected', ref: 'DN-038', cs: 'RC-DEC26-09', amt: -165, k: 'off', soon: 1 },
  ];
  /* balance today leaves out today's truck, because its inward is not saved yet. after = when it is saved */
  P.agentBal = (id) => { const l = TB.AGENT_LINES.filter((x) => x.ag === id && P.show(x.co)), s = (f) => l.filter(f).reduce((t, x) => t + x.amt, 0); return { now: s((x) => !x.soon), after: s(() => true), earned: s((x) => x.k === 'earned' && !x.soon), paid: -s((x) => x.k === 'paid'), off: -s((x) => x.k === 'off' && !x.soon) }; };

  /* ---------- open claims of one party, and cases that touch one code ---------- */
  /* booked = the bill is in the balance. Today's KV-10042 is not booked until the inward is saved */
  P.claim = (party) => { const n = TB.NOTES.filter((x) => x.party === party && P.show(x.co) && ['dn', 'scn', 'bdn'].includes(x.kind) && x.state !== 'adjusted'), s = (a, f) => a.reduce((t, x) => t + f(x), 0), b = n.filter((x) => x.no !== 'DN-038'); return { n: n.length, val: s(n, P.val), booked: s(b, P.val), gst: s(b, P.gst), open: TB.CASES.filter((c) => c.party === party && c.open && P.show(c.co)).length }; };
  P.casesOf = (code) => TB.CASES.filter((c) => P.show(c.co)).filter((c) => c.lot === code || c.bill === code || (c.root || []).some((x) => x[1] === code) || (c.proof || []).includes(code) || (TB.DOCS || []).some((d) => d.recs.includes(c.id) && d.recs.includes(code)));
  /* short links to the cases of a code or bill, with the state of the note */
  P.chips = (code) => P.casesOf(code).map((c) => `<span class="pu-cc">${P.link(c.id)} ${c.note ? P.statePill(P.note(c.note).state) : TB.pill(c.open ? 'Open' : 'Closed', c.open ? 'warn' : 'ok')}</span>`).join(' ');

  /* ---------- bags left in each lot, by bag size: [bags, nett kg each, words]. A lot can hold more than one size ---------- */
  P.BAGS = {
    'Y-DEC26-05': [[80, 50]], 'Y-DEC26-04': [[87, 50]], 'Y-DEC26-03': [[40, 50]], 'Y-DEC26-02': [[24, 50]], 'Y-DEC26-01': [[13, 30], [1, 20, 'opened']],
    'Y-NOV26-18': [[287, 50], [1, 48.4, 'light'], [1, 48.6, 'light'], [1, 13, 'opened']], 'Y-NOV26-16': [[179, 60], [1, 40, 'opened']], 'Y-DEC26-08': [[6, 50]],
    'Y-OCT26-09@c2': [[8, 50], [1, 20, 'opened']], 'Y-DEC26-04@c2': [[2, 50], [1, 30, 'opened']], 'Y-DEC26-09@c2': [[6, 50]], 'Y-DEC26-08@c3': [[2, 50]], 'Y-NOV26-19@c3': [[5, 30]],
    'T-DEC26-03': [[26, 45], [1, 8, 'opened']], 'T-DEC26-02': [[102, 45]], 'T-DEC26-01': [[52, 45]], 'T-NOV26-12': [[26, 45], [1, 22, 'opened']], 'T-NOV26-12@c1': [[13, 45], [1, 7, 'opened']], 'T-NOV26-12@c2': [[13, 45], [1, 15, 'opened']],
  };
  /* the same mill lot can lie at two of our companies. co picks the bags of that company */
  P.bagsOf = (code, co) => P.BAGS[`${code}@${co}`] || P.BAGS[code] || [];
  P.bagText = (code, co) => P.bagsOf(code, co).map(([b, k, w]) => (b === 1 ? `1 ${w || 'bag'}, ${P.nk(k)} kg` : `${TB.n(b)} × ${P.nk(k)} kg`)).join('<br>');
  /* a lot on hold must not be issued. Returns the case, or undefined */
  P.onHold = (code) => TB.CASES.find((c) => c.open && c.hold && c.lot === code);

  /* ---------- every yarn lot, with its owner ----------
     kg = what this company received, tfoKg = sent for twisting, out = [[kg, words, link]] everything else that left. bal = kg - tfoKg - out.
     own = it came from one of our own companies, so it is not counted again in the group's purchases. The mill's lot code never changes */
  const MOVED = { 'Y-DEC26-04': [0, [[400, 'sold to Yemul Udyog', 'inter-company?doc=IS-DEC26-06'], [1250, 'weft']]], 'Y-DEC26-03': [3000], 'Y-DEC26-02': [1800], 'Y-DEC26-01': [0, [[190, 'border']]], 'Y-NOV26-14': [5000], 'Y-NOV26-11': [0, [[5000, 'weft']]] };
  const Y = (o) => Object.assign({ co: 'c1', time: '', color: 'Grey', kgBag: 50, tfo: true, tfoKg: 0, out: [], freight: 0, lr: '-', truck: '-' }, o);
  const MORE = [
    Y({ code: 'Y-NOV26-18', date: '28 Nov 2026', time: '14:50', count: '20s carded', mill: 'Sri Lakshmi Spinners', bags: 300, kg: 14997, billKg: 15000, rate: 250, bill: 'SLS/4488', transport: 'Shivneri Roadlines', lr: '88296', truck: 'MH 13 CU 4127', freight: 19500, receiver: 'Balu Shinde', out: [[500, 'lent to Madhavi Udyog', 'loans?loan=ML-DEC26-04'], [37, 'warping']], bal: 14460 }),
    Y({ code: 'Y-NOV26-16', date: '24 Nov 2026', time: '11:05', count: '30s combed', mill: 'Godavari Cotspin', bags: 250, kgBag: 60, kg: 15000, rate: 268, bill: 'GC/2164', at: 'Mill godown', transport: 'Bhima Cargo', lr: '54871', truck: 'MH 12 KQ 3310', freight: 16800, receiver: 'Anil Dasari', tfoKg: 2820, out: [[1300, 'sold, INV-1198', 'sales?tab=reg'], [100, 'warping']], bal: 10780 }),
    Y({ code: 'Y-DEC26-08', date: '24 Dec 2026', time: '16:10', count: '20s carded', mill: 'Godavari Cotspin', bags: 6, kg: 300, rate: 252, bill: 'GC/2239', transport: 'Own tempo', receiver: 'Balu Shinde', own: 'back from Madhavi Udyog on loan ML-DEC26-04', link: 'loans?loan=ML-DEC26-04', bal: 300 }),
    Y({ co: 'c2', code: 'Y-DEC26-09', date: '24 Dec 2026', time: '12:20', count: '20s combed', mill: 'Godavari Cotspin', bags: 18, kg: 900, rate: 271, bill: 'GC/2241', transport: 'Bhima Cargo', lr: '55133', truck: 'MH 13 DX 2290', freight: 1170, receiver: 'Anil Dasari', out: [[300, 'given back to Yemul Industries, being checked', 'loans?loan=ML-NOV26-04'], [300, 'warping']], bal: 300 }),
    Y({ co: 'c2', code: 'Y-DEC26-04', date: '22 Dec 2026', time: '15:30', count: '10s OE', mill: 'Krishna Valley Yarns', bags: 8, kg: 400, rate: 165.3, bill: 'YI/IC/041', transport: 'Own tempo', tfo: false, receiver: 'Anil Dasari', own: 'bought from Yemul Industries, IS-DEC26-06', link: 'inter-company?doc=IS-DEC26-06', out: [[270, 'weft']], bal: 130 }),
    Y({ co: 'c2', code: 'Y-OCT26-09', date: '14 Oct 2026', time: '11:40', count: '16s combed', mill: 'Godavari Cotspin', bags: 30, kg: 1500, rate: 284, bill: 'GC/2093', transport: 'Bhima Cargo', lr: '54655', truck: 'MH 13 DX 2290', freight: 1950, receiver: 'Anil Dasari', out: [[300, 'lent to Madhavi Udyog', 'loans?loan=ML-NOV26-02'], [780, 'warping']], bal: 420 }),
    Y({ co: 'c3', code: 'Y-DEC26-08', date: '24 Dec 2026', time: '10:50', count: '20s carded', mill: 'Godavari Cotspin', bags: 8, kg: 400, rate: 252, bill: 'GC/2239', transport: 'Bhima Cargo', lr: '55131', truck: 'MH 13 DX 2290', freight: 520, receiver: 'Arjun Sutar', out: [[300, 'given back to Yemul Industries', 'loans?loan=ML-DEC26-04']], bal: 100 }),
    Y({ co: 'c3', code: 'Y-NOV26-19', date: '29 Nov 2026', time: '13:15', count: '2/40s dyed', color: 'Gold', mill: 'Krishna Valley Yarns', bags: 7, kgBag: 30, kg: 210, rate: 349, bill: 'KV-9836', transport: 'Bhima Cargo', lr: '54960', truck: 'MH 12 KQ 3310', tfo: false, freight: 320, receiver: 'Arjun Sutar', out: [[60, 'border']], bal: 150 }),
  ];
  const age = (d) => Math.round((Date.parse('26 Dec 2026') - Date.parse(d)) / 864e5), nice = (l) => Object.assign(l, { at: (l.at || 'Unit 2 gate').replace(/^Unit 2 gate$/, `${l.co === 'c1' ? P.store() : P.unitNo(l.co === 'c2' ? 'u4' : 'u5')} gate`), age: age(l.date), issued: l.out.reduce((t, x) => t + x[0], 0) });
  /* newest first. o.all = also the companies that are not picked */
  P.lots = (o = {}) => window.DB.yarnLots.map((l) => { const m = MOVED[l.code] || [0]; return Object.assign({ co: 'c1' }, l, { tfoKg: m[0], out: m[1] || [] }); }).concat(MORE.map((l) => Object.assign({}, l))).filter((l) => o.all || P.show(l.co)).map(nice).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  P.IMPORT = Object.freeze({ co: 'c1', code: 'Y-OCT26-07', date: '9 Oct 2026', time: '12:40', count: '30s combed', color: 'Grey, Egypt', mill: 'Nilecot Fine Yarns', bags: 100, kgBag: 45.36, kg: 4536, rate: 404.8, bill: 'NFY-EX-0418', at: 'Nhava Sheva port', transport: 'Bhima Cargo', lr: '54620', truck: 'MH 12 KQ 3310', tfo: true, freight: 21000, receiver: 'Balu Shinde', imp: true });

  /* ---------- outside sales: every December invoice, and the older ones not paid yet ----------
     Buyers, Orders and dispatch, Parties and the month totals below all read this list, so no total is typed twice.
     [invoice, day in December, buyer, kind, pieces (beams or kg for the other kinds), amount before GST, what left, o]
     kind: pack = towels, warp = beams, yarn, tfo = jobwork charges. o.paid = nothing open, o.adv = part paid in advance, o.co = company on the invoice, o.od = overdue */
  const CLT = 'Coastal Linen Traders', DHS = 'Deccan Hotel Supplies', NXE = 'Northstar Exports', SHW = 'Sahyadri Weaves', PTM = 'Pune Towel Mart', GHE = 'Gulf Home Exports', RTA = 'Raghunath Textile Agency', KRL = 'Konkan Resorts Linen', MHL = 'Malabar Hospitality Linen', KHT = 'Kaveri Home Textiles';
  P.SALES = [
    ['INV-1171', 1, NXE, 'pack', 3000, 780000, 'Jacquard bath towel · Peacock'], ['INV-1172', 1, DHS, 'pack', 898, 139190, 'Bath towel 30 × 60 · White'], ['INV-1173', 2, PTM, 'pack', 1200, 134400, 'Bath towel 27 × 54 · White'],
    ['INV-1174', 2, KHT, 'tfo', 800, 33600, 'Weaving, Lotus design', { paid: true }], ['INV-1175', 3, GHE, 'pack', 800, 216000, 'Jacquard bath towel, export packing', { paid: true }], ['INV-1176', 3, SHW, 'warp', 2, 198000, 'Warp beam 2/20s · 2,400 m'],
    ['INV-1177', 4, RTA, 'pack', 1440, 161280, 'Bath towel 27 × 54 · White'], ['INV-1178', 4, KRL, 'pack', 1000, 260000, 'Jacquard bath towel · Beige'], ['INV-1179', 5, SHW, 'warp', 3, 292500, 'Warp beam 2/20s · 2,400 m'],
    ['INV-1180', 6, CLT, 'pack', 6000, 930000, 'Bath towel 30 × 60 · White'], ['INV-1181', 7, MHL, 'pack', 1360, 69360, 'Hand towel 16 × 24 · White'], ['INV-1182', 8, CLT, 'pack', 3000, 465000, 'Bath towel 30 × 60 · 450 GSM · Navy', { paid: true }],
    ['INV-1183', 8, NXE, 'pack', 3000, 780000, 'Jacquard bath towel · Paisley'], ['INV-1184', 9, DHS, 'pack', 2000, 520000, 'Jacquard bath towel · Maroon'], ['INV-1185', 9, NXE, 'pack', 2880, 322560, 'Bath towel 27 × 54 · White', { od: true }],
    ['INV-1186', 9, PTM, 'pack', 1300, 338000, 'Jacquard bath towel · Navy'], ['INV-1187', 10, GHE, 'pack', 600, 162000, 'Jacquard bath towel, export packing', { paid: true }], ['INV-1188', 10, CLT, 'pack', 6000, 105000, 'Face towel 12 × 12 · White', { paid: true }],
    ['INV-1189', 11, DHS, 'pack', 3000, 84000, 'Napkin 14 × 21 · Red and white'], ['INV-1190', 12, NXE, 'pack', 3000, 780000, 'Jacquard bath towel · Peacock'], ['INV-1191', 12, KRL, 'pack', 898, 100576, 'Bath towel 27 × 54 · White'],
    ['INV-1192', 13, DHS, 'pack', 6000, 306000, 'Hand towel 16 × 24 · White', { paid: true }], ['INV-1193', 13, RTA, 'pack', 1200, 134400, 'Bath towel 27 × 54 · Sky blue'], ['INV-1194', 14, MHL, 'pack', 2065, 252660, 'Hand towels and jacquard bath towels'],
    ['INV-1195', 15, PTM, 'pack', 1640, 62200, 'Hand towels and face towels'], ['INV-1196', 15, SHW, 'yarn', 1000, 298000, 'Yarn 16s combed · Grey', { paid: true }], ['INV-1197', 16, GHE, 'pack', 525, 141750, 'Jacquard bath towel, export packing', { adv: 0.3 }],
    ['INV-1198', 16, SHW, 'yarn', 1300, 382200, 'Yarn 30s combed · Grey'], ['INV-1199', 17, CLT, 'pack', 8000, 408000, 'Hand towel 16 × 24 · White'], ['INV-1200', 17, DHS, 'pack', 2000, 520000, 'Jacquard bath towel · Navy'],
    ['INV-1201', 18, NXE, 'pack', 1200, 312000, 'Jacquard bath towel · Peacock'], ['INV-1202', 19, KRL, 'pack', 2000, 79000, 'Hand towels and napkins'], ['INV-1203', 19, KHT, 'tfo', 800, 33600, 'Weaving, Lotus design'],
    ['INV-1204', 20, KHT, 'tfo', 800, 33600, 'Weaving, Lotus design'], ['INV-1205', 20, RTA, 'pack', 2400, 345600, 'Jacquard bath towels and napkins'], ['INV-1206', 21, CLT, 'pack', 4000, 620000, 'Bath towel 30 × 60 · Navy'],
    ['INV-1207', 22, GHE, 'pack', 600, 162000, 'Jacquard bath towel, export packing', { adv: 0.3 }], ['INV-1208', 23, 'Annapurna Cloth Stores', 'pack', 10950, 235000, 'Seconds: 10,000 face towels at ₹14, 950 bath towels at ₹100', { paid: true, co: 'c2' }], ['INV-1209', 23, SHW, 'warp', 2, 198000, 'Warp beam 2/20s · 2,400 m'],
    ['INV-1210', 24, PTM, 'pack', 1300, 338000, 'Jacquard bath towel · Navy'], ['INV-1211', 25, DHS, 'pack', 2000, 372000, 'Bath towel 30 × 60 · White'],
  ].map(([no, d, by, k, q, amt, what, o]) => { const x = Object.assign({ no, d: `${d} Dec 2026`, by, k, q, amt, what, co: 'c1' }, o); x.open = x.paid ? 0 : Math.round(amt * 1.05 * (1 - (x.adv || 0))); return x; });
  /* older invoices still open, with GST. late = days after the due date */
  P.OLDOPEN = [
    ['INV-1066', '23 Sep 2026', DHS, 980000, 64], ['INV-1078', '1 Oct 2026', DHS, 610000, 56], ['INV-1098', '14 Oct 2026', CLT, 740000, 43], ['INV-1131', '6 Nov 2026', CLT, 590000, 20], ['INV-1141', '14 Nov 2026', PTM, 378000], ['INV-1145', '17 Nov 2026', MHL, 241500], ['INV-1148', '19 Nov 2026', RTA, 336000], ['INV-1150', '20 Nov 2026', KRL, 262500],
    ['INV-1156', '26 Nov 2026', PTM, 294000], ['INV-1157', '27 Nov 2026', NXE, 756000], ['INV-1160', '28 Nov 2026', DHS, 546000], ['INV-1161', '28 Nov 2026', NXE, 819000], ['INV-1162', '28 Nov 2026', 'Madhav Powerloom Works', 140000], ['INV-1165', '30 Nov 2026', DHS, 420000], ['INV-1166', '30 Nov 2026', SHW, 252000],
  ].map(([no, d, by, open, late]) => ({ no, d, by, open, late: late || 0, od: !!late, co: 'c1' }));
  /* one buyer: m = sold in December, n = invoices, open = owes us with GST, od = overdue part. No name = all buyers of these companies */
  P.owes = (by, co) => { const f = (x) => (!by || x.by === by) && (!co || x.co === co), a = P.SALES.filter(f), b = a.concat(P.OLDOPEN.filter(f)), s = (l, k) => l.reduce((t, x) => t + x[k], 0); return { m: s(a, 'amt'), n: a.length, open: s(b, 'open'), od: s(b.filter((x) => x.od), 'open'), odN: new Set(b.filter((x) => x.od).map((x) => x.by)).size }; };
  P.kindSum = (k, co) => { const l = P.SALES.filter((x) => (!k || x.k === k) && (!co || x.co === co)); return { n: l.length, q: l.reduce((s, x) => s + x.q, 0), amt: l.reduce((s, x) => s + x.amt, 0) }; };

  /* ---------- month totals of outside trade, the same figure for every screen ----------
     P.month('dec' or 'nov', { co }) : no co = all three companies. Rupees of sales are before GST, open balances are with GST.
     November is closed and is typed here once. December is worked out from the invoices, the yarn lots and the looms */
  const NOVM = {
    c1: { salesTowels: 11010000, beams: 840000, yarn: 450000, jobwork: 150000, pcsDispatched: 90180, invoices: 45, receivable: 18840000, overdue: 3610000, payable: 11320000, yarnBoughtKg: 55997 },
    c2: { salesTowels: 150000, beams: 0, yarn: 0, jobwork: 0, pcsDispatched: 1220, invoices: 1, receivable: 0, overdue: 0, payable: 360000, yarnBoughtKg: 0 },
    c3: { salesTowels: 0, beams: 0, yarn: 0, jobwork: 0, pcsDispatched: 0, invoices: 0, receivable: 0, overdue: 0, payable: 180000, yarnBoughtKg: 210 },
  };
  /* twisted yarn in December by count, kg: back from TFO, put on beams, waiting now. The rest was in the store on 1 December.
     Beams took 23,320 kg, but only 9,728 kg came back from TFO, so the stock fell. Yemul Udyog owns 600 kg of the 2/20s all month */
  P.TWIST = [['2/20s', 3960, 13890, 3532], ['2/30s', 4590, 8541, 4590], ['2/16s', 1178, 889, 1178]];
  P.twist = (co) => { const r = P.TWIST.map(([c, back, out, now]) => { const own = c === '2/20s' ? 600 : 0; return co === 'c2' ? { c, back: 0, out: 0, now: own, open: own } : co === 'c3' ? { c, back: 0, out: 0, now: 0, open: 0 } : { c, back, out, now: now - (co === 'c1' ? own : 0), open: now + out - back - (co === 'c1' ? own : 0) }; }).filter((x) => x.now || x.open), t = (k) => r.reduce((s, x) => s + x[k], 0); return { rows: r, open: t('open'), back: t('back'), out: t('out'), now: t('now') }; };
  P.PAYABLE = { c1: 4858202, c2: 327100, c3: 105840 }; // the balances on Suppliers, 52,91,142 in all
  /* yarn put into the towels woven, by company: the total of Stock planning, shared by pieces × yarn per towel */
  const usedBy = (period, co) => {
    const S = TB.stock; if (!S || !TB.ls) return 0;
    const w = (l) => l.reduce((s, x) => { const k = TB.ls.loom(x.no).sku, p = TB.calc.perTowel(k); return s + x.pcs * (p ? p.total : (window.DB.products.find((y) => y.sku === k) || { wt: 0 }).wt * 1.06); }, 0), all = S.cells(period);
    return Math.round((S.yarnUsed(period) * w(all.filter((x) => x.co === co))) / (w(all) || 1));
  };
  P.month = (period, o) => {
    const nov = period === 'nov', co = (o || {}).co, ids = co && co !== 'all' ? [co] : ['c1', 'c2', 'c3'], K = ['salesOutside', 'salesTowels', 'beams', 'yarn', 'jobwork', 'pcsDispatched', 'invoices', 'receivable', 'overdue', 'payable', 'yarnBoughtKg', 'yarnUsedKg'];
    const one = (c) => {
      if (nov) { const x = NOVM[c]; return x && Object.assign({ salesOutside: x.salesTowels + x.beams + x.yarn + x.jobwork, yarnUsedKg: usedBy('nov', c) }, x); }
      const w = P.owes('', c), k = (t) => P.kindSum(t, c), t = k('pack');
      return { salesOutside: w.m, salesTowels: t.amt, beams: k('warp').amt, yarn: k('yarn').amt, jobwork: k('tfo').amt, pcsDispatched: t.q, invoices: w.n, receivable: w.open, overdue: w.od, payable: P.PAYABLE[c] || 0,
        yarnBoughtKg: P.lots({ all: true }).filter((l) => l.co === c && !l.own && l.date.includes('Dec 2026')).reduce((s, l) => s + l.kg, 0), yarnUsedKg: usedBy('dec', c) };
    };
    const a = ids.map(one).filter(Boolean), r = {}; K.forEach((k) => { r[k] = a.reduce((s, x) => s + (x[k] || 0), 0); }); return r;
  };
  /* the same totals for the companies on the screen now */
  P.monthNow = (period) => { const a = (P.firms().length ? P.firms().map((c) => c.id) : ['c1']).filter(P.show).map((co) => P.month(period, { co })), r = {}; a.forEach((x) => Object.keys(x).forEach((k) => { r[k] = (r[k] || 0) + x[k]; })); return r; };

  /* ---------- lent, borrowed, and at an own company for jobwork ----------
     Read from the Group data (assets/group.js), never typed here. One row per open loan or jobwork.
     kinds: yarn, beam, grey, towel, spare, oil, pack. dir: lent = our goods are away, bor = their goods are with us, all = both ends are on the screen */
  P.away = (kinds) => {
    const g = G(), co = P.co(), out = [], see = (x) => P.show(x.from) || P.show(x.to), side = (x) => (co === 'all' ? 'all' : x.from === co ? 'lent' : 'bor'), U = (v, u) => `${nk(v)} ${u}`;
    if (!g.ln || !P.firms().length) return out;
    g.LOANS.filter(see).filter((l) => kinds.includes(l.k)).forEach((l) => { const x = g.ln(l); if (x.bal > 0) out.push({ t: 'loan', no: l.no, link: `loans?loan=${l.no}`, dir: side(l), from: l.from, to: l.to, item: l.item, lots: l.lot ? [l.lot] : [], q: x.bal, u: l.u, text: U(x.bal, l.u), st: x.s, due: x.due, k: l.k }); });
    g.DOCS.filter((d) => d.kind === 'jw' && see(d)).forEach((d) => {
      const k = { finish: 'grey', warp: 'beam' }[d.proc] || 'yarn', x = g.jw(d); if (!kinds.includes(k) || !x.left) return;
      out.push({ t: 'jw', no: d.no, link: `inter-company?doc=${d.no}`, dir: side(d), from: d.from, to: d.to, item: d.item.split('. ')[0], lots: d.mats.map((m) => m[1]), q: x.left, u: 'kg', text: U(x.left, 'kg'), st: g.state(d), due: d.due, k });
    });
    return out;
  };
  P.awaySum = (rows) => { const S = (f) => rows.filter(f).reduce((s, x) => s + (x.u === 'kg' ? x.q : 0), 0); return { lent: S((x) => x.t === 'loan' && x.dir !== 'bor'), bor: S((x) => x.t === 'loan' && x.dir === 'bor'), jw: S((x) => x.t === 'jw' && x.dir !== 'bor'), jwIn: S((x) => x.t === 'jw' && x.dir === 'bor') }; };
  P.awayCard = (kinds, sub) => {
    const rows = P.away(kinds); if (!rows.length) return '';
    const name = (r) => (r.dir === 'all' ? (r.t === 'loan' ? 'Lent' : 'For jobwork') : r.dir === 'lent' ? (r.t === 'loan' ? 'Lent' : 'With own company for jobwork') : r.t === 'loan' ? 'Borrowed' : 'Their material, for jobwork');
    return TB.card({ title: 'Lent, borrowed and with own company for jobwork', sub: sub || 'Not part of the stock above. Borrowed goods keep the lot code of the lender.', flush: true, right: TB.btn('Material loans', 'sm', '#/loans') + TB.btn('Between our companies', 'sm', '#/inter-company'), body: TB.table({ cols: [
      { k: 'dir', t: 'What', nowrap: true, f: (v, r) => TB.pill(name(r), r.dir === 'bor' ? 'warn' : r.t === 'jw' ? 'info' : '') + `<span class="sub"><a href="#/${r.link}">${r.no}</a></span>` },
      { k: 'from', t: 'Owner and holder', nowrap: true, f: (v, r) => `<span class="row" style="display:inline-flex;gap:6px;align-items:center">${TB.coTag(r.from)} to ${TB.coTag(r.to)}</span>` },
      { k: 'item', t: 'Goods', f: (v, r) => `<b>${esc(v)}</b><span class="sub">${r.lots.map((c) => TB.tag(c)).join(' ')}</span>` },
      { k: 'text', t: 'Still open', num: true, nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'due', t: 'Due', nowrap: true }, { k: 'st', t: 'State', f: (v) => TB.pill(v[0], v[1]) },
    ], rows }) });
  };

  /* ---------- our own companies as buyer or supplier: kept out of the outside lists and totals ---------- */
  P.ownPairs = (side) => {
    const g = G(), co = P.co(), ids = P.firms().map((c) => c.id), out = []; if (!g.month || !g.owes) return out;
    ids.forEach((a) => ids.forEach((b) => { if (a === b || (co === 'all' ? !(P.show(a) || P.show(b)) : (side === 'sell' ? a : b) !== co)) return; const mine = (d) => g.biller(d) === a && g.payer(d) === b, docs = g.DOCS.filter(mine); if (docs.length) out.push({ a, b, docs, sale: g.month((d) => mine(d) && d.kind === 'sale'), jw: g.month((d) => mine(d) && d.kind === 'jw'), owe: g.owes(b, a) }); }));
    return out;
  };
  P.ownMonth = (side) => P.ownPairs(side).reduce((s, x) => s + x.sale + x.jw, 0);
  P.ownCard = (side) => {
    const rows = P.ownPairs(side), money = P.money(), S = (k) => rows.reduce((s, x) => s + x[k], 0); if (!rows.length) return '';
    return TB.card({ title: side === 'sell' ? 'Own company as buyer' : 'Own company as supplier', sub: 'December · not an outside party, so not in the list, the totals or the balances above', flush: true, right: TB.pill('Own company', 'info') + TB.btn('Between our companies', 'sm', '#/inter-company'), body: TB.table({ cols: [
      { k: 'a', t: 'Who sells or does the work', f: (v) => `${TB.coTag(v)} <b>${esc(TB.coName(v))}</b>` }, { k: 'b', t: 'Who gets it', f: (v) => `${TB.coTag(v)} <b>${esc(TB.coName(v))}</b>` },
      { k: 'docs', t: 'Last entry', nowrap: true, f: (v) => `<a href="#/inter-company?doc=${v[0].no}">${v[0].no}</a><span class="sub">${v[0].date} · ${v.length} ${v.length > 1 ? 'entries' : 'entry'}</span>` },
      { k: 'sale', t: 'Sale', num: true, m: 1, f: (v) => (v ? TB.inr(v) : '-') }, { k: 'jw', t: 'Jobwork', num: true, m: 1, f: (v) => (v ? TB.inr(v) : '-') }, { k: 'owe', t: 'Still to pay, with GST', num: true, m: 1, f: (v) => (v ? `<b>${TB.inr(v)}</b>` : 'Nothing open') },
    ].filter((c) => money || !c.m), rows, foot: money ? { a: 'Between our companies', sale: TB.inr(S('sale')), jw: TB.inr(S('jw')), owe: TB.inr(S('owe')) } : null }) });
  };

  /* ---------- a lot that went through a loan, a sale or a jobwork between our companies: steps for the trace ---------- */
  P.ownSteps = (code) => {
    const g = G(), out = []; if (!g.ln || !P.firms().length) return out;
    const nm = (id) => TB.coName(id), see = (x) => P.show(x.from) || P.show(x.to);
    g.LOANS.filter((l) => see(l) && l.on).forEach((l) => {
      const lent = l.lot === code, back = l.rets.find((x) => x.lot === code), pend = l.pend && l.pend.lot === code ? l.pend : null, x = g.ln(l);
      if (lent) out.push({ d: l.on, st: l.k === 'grey' ? 'roll' : l.k === 'beam' ? 'warp' : 'yarn', t: `Lent to ${nm(l.to)}`, link: `loans?loan=${l.no}`, no: l.no, x: l, facts: [['Loan slip', l.no], ['Quantity', `${nk(l.qty)} ${l.u}, ${l.pk}`], ['Due', x.due], ['Came back', `${nk(x.back)} ${l.u}`], ['Still with them', `${nk(x.bal)} ${l.u}`]], rem: `It keeps the code ${code} at ${nm(l.to)}, marked as borrowed. ${l.rets.length ? 'Came back as ' + l.rets.map((q) => q.lot || q.note).join(', ') + '.' : ''}` });
      if (back || pend) { const q = back || pend; out.push({ d: q.date, st: l.k === 'grey' ? 'roll' : l.k === 'beam' ? 'warp' : 'yarn', t: `Given to ${nm(l.from)} for a loan`, link: `loans?loan=${l.no}`, no: l.no, x: { from: l.to, to: l.from }, facts: [['Loan slip', l.no], ['Quantity', `${nk(q.qty)} ${l.u}`], ['In place of', l.lot || l.item]], rem: q.note + (pend ? ' Yemul Industries has not accepted it yet.' : ''), warn: !!pend }); }
    });
    g.DOCS.filter((d) => see(d) && ((d.lots || []).includes(code) || (d.mats || []).some((m) => m[1] === code))).forEach((d) => {
      const sale = d.kind === 'sale', m = (d.mats || []).find((q) => q[1] === code), x = sale ? null : g.jw(d);
      out.push({ d: d.date, st: sale ? { grey: 'roll', beam: 'warp', towel: 'pack' }[d.cat] || 'yarn' : d.proc === 'warp' ? 'warp' : d.proc === 'finish' ? 'cut' : 'weave', t: sale ? `Sold to ${nm(d.to)}` : `Sent to ${nm(d.to)} for jobwork`, link: `inter-company?doc=${d.no}`, no: d.no, x: d,
        facts: sale ? [['Entry', d.no], ['Goods', d.item], ['Quantity', `${nk(d.qty)} ${d.u}`], ['Bill', d.bills.map((b) => b.no).join(', ') || 'not made yet']] : [['Entry', d.no], ['Challan', d.ch], ['This lot', `${nk(m[2])} kg`], ['Work', d.item], ['Came back', d.recv.map((q) => `${q.ch}, ${nk(q.kg)} kg on ${q.date.replace(' 2026', '')}`).join(' and ') || 'not yet']],
        rem: sale ? `The code ${code} stays the same at ${nm(d.to)}, so the mill is still known.` : `It stays the property of ${nm(d.from)}.${x.over ? ' Loss was over the limit.' : ''}`, warn: !!(x && x.over) });
    });
    return out.sort((a, b) => Date.parse(a.d) - Date.parse(b.d));
  };
  /* codes that only our own companies passed to each other: is there a chain back to the mill */
  P.loanChain = (code) => { const l = (G().LOANS || []).find((x) => x.trace && (x.lot === code || x.rets.some((q) => q.lot === code) || x.trace.some((q) => q[0] === code))); return l && (P.show(l.from) || P.show(l.to)) ? l : null; };

  /* ---------- counts for Home, Stock and summary, WhatsApp ---------- */
  P.alerts = () => {
    const CS = TB.CASES.filter((c) => P.show(c.co)), draft = TB.NOTES.filter((n) => n.state === 'draft' && P.show(n.co)), hold = CS.filter((c) => c.open && c.hold), late = CS.filter((c) => c.open && D.check(c.type, c.id).some((x) => x.k.startsWith('cn') && x.st === 'late'));
    return { toApprove: draft.length, toApproveValue: draft.reduce((s, n) => s + P.val(n), 0), lateCredit: late.length, lateCreditParty: late.map((c) => c.party).join(', '), holdKg: hold.reduce((s, c) => s + c.hold, 0), holdLots: hold.map((c) => c.lot), missingPapers: D.gaps().length, openBuy: CS.filter((c) => c.side === 'buy' && c.open).length, openSell: CS.filter((c) => c.side === 'sell' && c.open).length, returnsPcs: P.show('c1') ? 450 : 0 };
  };
  P.cases = (side) => TB.CASES.filter((c) => c.side === side && P.show(c.co));
  P.notes = (side) => TB.NOTES.filter((n) => n.side === side && P.show(n.co));
  P.freight = (side) => TB.FREIGHT_LINES.filter((f) => f.side === side && P.show(f.co));

  /* ---------- freight, one line per trip. go = where the money goes ---------- */
  TB.FREIGHT_LINES = [
    { side: 'buy', d: '26 Dec', what: 'Inward KV-10042', cs: 'RC-DEC26-09', by: 'Shivneri Roadlines', term: 'we', amt: 7800, ours: 7670, rec: 130, go: '₹1.30 per kg on Y-DEC26-06. ₹130 for the 2 torn bags is on DN-038' },
    { side: 'buy', d: '26 Dec', what: 'Return of 2 torn bags', cs: 'RC-DEC26-09', by: 'Shivneri Roadlines', term: 'sup', amt: 300, ours: 0, rec: 0, go: 'Krishna pays at Sangli' },
    { side: 'buy', d: '28 Dec', what: 'Return of 14 bags maroon', cs: 'RC-DEC26-08', by: 'Bhima Cargo', term: 'sup', amt: 700, ours: 0, rec: 0, go: 'Krishna pays at Sangli' },
    { side: 'buy', d: '25 Dec', what: 'Inward cartons MC-5521', cs: '', by: 'Local tempo', term: 'share', pct: 50, amt: 1200, ours: 600, rec: 0, go: 'Half each. ₹0.75 per carton for us' },
    { side: 'buy', d: '21 Dec', what: 'Inward GC/2231', cs: 'RC-DEC26-07', by: 'Bhima Cargo', term: 'we', amt: 5200, ours: 5200, rec: 0, go: '₹1.30 per kg on Y-DEC26-05' },
    { side: 'buy', d: '15 Dec', what: 'Refused truck GC/2207, both trips', cs: 'RC-DEC26-04', by: 'Bhima Cargo', term: 'sup', amt: 11200, ours: 0, rec: 0, go: 'Godavari pays, it was at fault' },
    { side: 'buy', d: '14 Dec', what: 'Courier of 5 worn tapes', cs: 'RC-DEC26-03', by: 'Navbharat Couriers', term: 'rec', amt: 450, ours: 0, rec: 450, go: 'We paid, on DN-034 to get it back' },
    { side: 'buy', d: '2 Dec', what: 'Inward KV-9864', cs: 'RC-DEC26-08', by: 'Bhima Cargo', term: 'bill', amt: 900, ours: 285, rec: 615, go: '₹1.50 per kg on Y-DEC26-01. ₹615 for the part going back is on DN-037' },
    { side: 'sell', d: '24 Dec', what: '1 refused bale back from Tiruppur', cs: 'RB-DEC26-05', by: 'Bhima Cargo', term: 'sup', amt: 1400, ours: 1400, rec: 0, go: 'Our fault, our cost' },
    { side: 'sell', d: '29 Dec', what: '1 wet bale back from Tiruppur', cs: 'RB-DEC26-03', by: 'Bhima Cargo', term: 'rec', amt: 1600, ours: 0, rec: 1600, go: 'Transporter at fault, taken off its bill' },
    { side: 'sell', d: '12 Dec', what: '2 bales back from Mumbai', cs: 'RB-DEC26-01', by: 'Shivneri Roadlines', term: 'sup', amt: 1800, ours: 1800, rec: 0, go: 'Our cost. Not asked from the dye house yet' },
    { side: 'sell', d: '27 Nov', what: '2 beams back from Ichalkaranji', cs: 'RB-NOV26-03', by: 'Own tempo', term: 'sup', amt: 0, ours: 0, rec: 0, go: 'Our own vehicle, no bill' },
  ];

  /* ---------- documents ---------- */
  D.TYPES = {
    inv: ['Supplier invoice', 'page', 1], ewb: ['E-way bill', 'bar'], lr: ['L.R. or transport receipt', 'stamp'], wb: ['Weighbridge or scale slip', 'slip'], test: ['Test report', 'graph'], photo: ['Photo', 'photo'],
    po: ['Purchase order', 'page', 1], boe: ['Bill of entry', 'grid', 1], slip: ['Inward slip', 'own'], rj: ['Rejection note', 'own'], rc: ['Return challan', 'own'], dn: ['Our debit note', 'own', 1], cn: ['Supplier\'s credit note', 'stamp', 1], sdn: ['Supplier\'s debit note', 'stamp', 1],
    reply: ['Reply or message', 'page', 1], pay: ['Payment advice', 'page', 1], out: ['Delivery challan', 'own'], pch: ['Party\'s challan', 'page'], can: ['Proof of cancelled bill', 'stamp', 1],
    sinv: ['Our invoice', 'own', 1], comp: ['Buyer complaint', 'page'], insp: ['Inspection report', 'graph'], bch: ['Buyer\'s return challan', 'page'], scn: ['Our credit note', 'own', 1], bdn: ['Buyer\'s debit note', 'stamp', 1], odn: ['Our debit note on the buyer', 'own', 1],
    comm: ['Agent\'s commission bill or brokerage note', 'page', 1],
  };
  /* checklist per kind of record. a|b = one of them is enough */
  D.NEED = {
    inward: ['inv', 'ewb', 'lr', 'wb', 'test', 'po'],
    import: ['inv', 'boe', 'lr', 'test', 'po'],
    reject: ['inv', 'ewb', 'lr', 'photo', 'wb|test', 'rj', 'cn|can'],
    return: ['inv', 'photo|test', 'rc', 'ewb', 'lr', 'dn', 'cn'],
    claim: ['inv', 'wb|test|photo', 'dn', 'cn', 'pay'],
    sdn: ['inv', 'po', 'sdn', 'reply'],
    jwclaim: ['out', 'pch', 'wb|insp|photo', 'dn', 'pay'],
    breturn: ['comp', 'photo', 'bch', 'ewb', 'lr', 'insp', 'scn|can', 'bdn', 'pay'],
    bclaim: ['comp', 'photo|wb', 'scn', 'pay'],
    odn: ['sinv', 'odn', 'pay'],
    dispatch: ['sinv', 'out', 'ewb', 'lr'],
  };
  D.RECTYPE = { inward: 'Goods inward', import: 'Import inward', reject: 'Rejection at inward', return: 'Return to supplier', claim: 'Claim, goods kept', sdn: 'Supplier\'s debit note', jwclaim: 'Jobworker claim', breturn: 'Buyer return', bclaim: 'Buyer claim, goods kept', odn: 'Our debit note on a buyer', dispatch: 'Dispatch' };
  /* papers that are not attached: na = not needed, wait = will come, late = should be here. No entry = missing */
  const UNDER = 'Goods are worth less than ₹50,000. Limits differ by state for some goods';
  const WAY = {
    'RC-DEC26-09': { cn: ['wait', 'Mill sends it after the bags reach Sangli'] },
    'RC-DEC26-08': { lr: ['wait', 'Bhima Cargo gives it on 28 Dec'], cn: ['wait', 'Asked on 24 Dec'] },
    'RC-DEC26-07': {},
    'RC-DEC26-06': { pay: ['wait', 'With the next payment, 2 Jan'] },
    'RC-DEC26-05': { pay: ['wait', 'With the 15 Jan payment'] },
    'RC-DEC26-03': { ewb: ['na', 'Worn parts sent for checking, low value'], cn: ['late', 'Tapes went back 12 days ago'] },
    'RC-DEC26-02': { pay: ['wait', 'With the 10 Jan payment'] },
    'RC-NOV26-04': { pay: ['wait', 'With the 12 Jan payment'] },
    'RB-DEC26-06': { pay: ['wait', 'When they pay INV-1131'] },
    'RB-DEC26-05': { ewb: ['na', UNDER], bdn: ['na', 'We give a credit note'], pay: ['wait', 'INV-1201 is due 17 Jan'] },
    'RB-DEC26-04': { pay: ['wait', 'With INV-1211, 24 Jan'] },
    'RB-DEC26-03': { bch: ['wait', 'Comes with the bale'], ewb: ['na', UNDER], lr: ['wait', 'Comes with the bale'], insp: ['wait', 'After 29 Dec'], scn: ['wait', 'After inspection'], pay: ['wait', 'Buyer holds it back'] },
    'RB-DEC26-02': { pay: ['wait', 'With INV-1206, 20 Jan'] },
    'RB-DEC26-01': { ewb: ['na', UNDER], bdn: ['na', 'We give a credit note'], pay: ['wait', 'After the credit note'] },
    'RB-NOV26-03': { photo: ['na', 'Length read from the beam tag'], bdn: ['na', 'Invoice cancelled'], pay: ['na', 'Nothing to pay'], lr: ['na', 'Own tempo'] },
    'Y-DEC26-06': { test: ['wait', 'Yarn test is done on the first day'], comm: ['wait', 'Mehta Yarn Agency bills at month end'] },
    'Y-DEC26-02': { lr: ['na', 'Own tempo, no transporter'] },
  };
  TB.DOCS = [];
  const add = (type, name, recs, party, date, by, unit, x) => TB.DOCS.push(Object.assign({ id: 'doc' + (TB.DOCS.length + 1), type, name, recs, party, date, by, unit }, x || {}));
  const BS = 'Balu Shinde', MK = 'Meera Kulkarni', AD = 'Anil Dasari', SJ = 'Sunita Jadhav', YP = 'Yusuf Patel';
  const KV = 'Krishna Valley Yarns', SL = 'Sri Lakshmi Spinners', GC = 'Godavari Cotspin', RD = 'Rangoli Dye House', IP = 'Indigo Process Works', PR = 'Precision Rapier Parts', OS = 'Om Sai Doubling', CL = 'Coastal Linen Traders', DH = 'Deccan Hotel Supplies', NX = 'Northstar Exports', SW = 'Sahyadri Weaves';
  /* 26 Dec, torn bags */
  let r = ['RC-DEC26-09', 'Y-DEC26-06', 'KV-10042'];
  add('inv', 'KV-10042', r, KV, '26 Dec 2026', BS, 'u1'); add('lr', 'L.R. 88533', r, KV, '26 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 120 bags', r, KV, '26 Dec 2026', BS, 'u1');
  add('photo', 'Torn bag 37', r, KV, '26 Dec 2026', BS, 'u1'); add('photo', 'Torn bag 88', r, KV, '26 Dec 2026', BS, 'u1');
  add('slip', 'IW-0187', r, KV, '26 Dec 2026', BS, 'u1'); add('rj', 'RJ-DEC26-02', r, KV, '26 Dec 2026', BS, 'u1'); add('rc', 'RCH-DEC26-02', r, KV, '26 Dec 2026', BS, 'u1'); add('dn', 'DN-038', r, KV, '26 Dec 2026', MK, '');
  add('po', 'PO-DEC26-14', r, KV, '22 Dec 2026', MK, '');
  /* maroon yarn */
  r = ['RC-DEC26-08', 'Y-DEC26-01', 'KV-9864'];
  add('inv', 'KV-9864', r, KV, '2 Dec 2026', BS, 'u1'); add('ewb', '3215 8790 6614', ['Y-DEC26-01', 'KV-9864'], KV, '2 Dec 2026', BS, 'u1'); add('lr', 'L.R. 54988', ['Y-DEC26-01', 'KV-9864'], KV, '2 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 20 bags', ['Y-DEC26-01'], KV, '2 Dec 2026', BS, 'u1'); add('po', 'PO-NOV26-31', ['Y-DEC26-01'], KV, '26 Nov 2026', MK, '');
  add('test', 'Wash test TR-DEC26-09', r.concat('R-DEC26-377'), KV, '23 Dec 2026', SJ, 'u3'); add('photo', 'Maroon on gold after wash', r.concat('R-DEC26-377'), KV, '23 Dec 2026', SJ, 'u3'); add('photo', '14 bags in the hold area', r, KV, '23 Dec 2026', AD, 'u1');
  add('dn', 'DN-037', r, KV, '24 Dec 2026', MK, ''); add('rc', 'RCH-DEC26-03', r, KV, '26 Dec 2026', BS, 'u1'); add('ewb', '3215 9012 4471', ['RC-DEC26-08'], KV, '26 Dec 2026', BS, 'u1');
  /* Godavari rate note */
  r = ['RC-DEC26-07', 'Y-DEC26-05', 'GC/2231'];
  add('inv', 'GC/2231', r, GC, '21 Dec 2026', BS, 'u1'); add('ewb', '3215 8846 0192', ['Y-DEC26-05', 'GC/2231'], GC, '21 Dec 2026', BS, 'u1'); add('lr', 'L.R. 55120', ['Y-DEC26-05', 'GC/2231'], GC, '21 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 80 bags', ['Y-DEC26-05'], GC, '21 Dec 2026', BS, 'u1'); add('test', 'Yarn test TR-DEC26-08', ['Y-DEC26-05'], GC, '22 Dec 2026', AD, 'u1');
  add('sdn', 'GC/DN/044', r, GC, '23 Dec 2026', MK, ''); add('reply', 'Message: rate ₹252 agreed', r, GC, '16 Dec 2026', 'Shrikant', ''); add('reply', 'Our reply, 24 Dec', r, GC, '24 Dec 2026', MK, '');
  /* Rangoli shade */
  r = ['RC-DEC26-06', 'D-OCT26-004'];
  add('out', 'DM-171', r, RD, '1 Oct 2026', SJ, 'u3'); add('pch', 'RDH/OUT/0744', r, RD, '7 Oct 2026', SJ, 'u3'); add('dn', 'DN-036', r, RD, '22 Dec 2026', MK, '');
  /* Om Sai */
  r = ['RC-DEC26-05', 'T-DEC26-03'];
  add('out', 'DC-331', r, OS, '8 Dec 2026', BS, 'u1'); add('pch', 'OSD/218', r, OS, '20 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 1,228 kg gross', r, OS, '20 Dec 2026', BS, 'u1'); add('dn', 'DN-035', r, OS, '21 Dec 2026', MK, '');
  /* refused truck */
  r = ['RC-DEC26-04', 'GC/2207'];
  add('inv', 'GC/2207, copy', r, GC, '15 Dec 2026', BS, 'u1'); add('ewb', '3215 8829 7705', r, GC, '15 Dec 2026', BS, 'u1'); add('lr', 'L.R. 55087, marked refused', r, GC, '15 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, two bag sizes', r, GC, '15 Dec 2026', BS, 'u1'); add('test', 'Count test TR-DEC26-06', r, GC, '15 Dec 2026', AD, 'u1'); add('photo', 'Cones on the test bench', r, GC, '15 Dec 2026', AD, 'u1'); add('rj', 'RJ-DEC26-01', r, GC, '15 Dec 2026', BS, 'u1'); add('can', 'GC/2207 cancelled', r, GC, '15 Dec 2026', MK, '');
  /* tapes */
  r = ['RC-DEC26-03', 'PRP-618'];
  add('inv', 'PRP-618', r, PR, '14 Oct 2026', AD, 'u4'); add('photo', '5 worn tapes', r, PR, '12 Dec 2026', 'Dattatray Gaikwad', 'u4'); add('rc', 'RCH-DEC26-01', r, PR, '14 Dec 2026', AD, 'u4'); add('lr', 'Courier NC-448812', r, PR, '14 Dec 2026', AD, 'u4'); add('dn', 'DN-034', r, PR, '14 Dec 2026', MK, '');
  /* Indigo, Rangoli short pieces */
  r = ['RC-DEC26-02', 'D-NOV26-022'];
  add('out', 'DM-207', r, IP, '30 Nov 2026', SJ, 'u3'); add('pch', 'IPW/RC/1142', r, IP, '8 Dec 2026', SJ, 'u3'); add('wb', 'Count sheet, 1,598 pcs', r, IP, '8 Dec 2026', SJ, 'u3'); add('dn', 'DN-033', r, IP, '8 Dec 2026', MK, '');
  r = ['RC-DEC26-01', 'D-NOV26-019'];
  add('out', 'DM-204', r, RD, '28 Nov 2026', SJ, 'u3'); add('pch', 'RDH/OUT/0871', r, RD, '3 Dec 2026', SJ, 'u3'); add('wb', 'Count sheet, 183 pcs', r, RD, '3 Dec 2026', SJ, 'u3'); add('dn', 'DN-032', r, RD, '3 Dec 2026', MK, ''); add('pay', 'Payment of 15 Dec', r, RD, '15 Dec 2026', MK, '');
  /* short weight */
  r = ['RC-NOV26-04', 'Y-NOV26-18', 'SLS/4488'];
  add('inv', 'SLS/4488', r, SL, '28 Nov 2026', BS, 'u1'); add('wb', 'Bag weights, 2 light', r, SL, '28 Nov 2026', BS, 'u1'); add('photo', 'Bag 141 on the scale', r, SL, '28 Nov 2026', BS, 'u1'); add('dn', 'DN-031', r, SL, '30 Nov 2026', MK, ''); add('cn', 'SLS/CN/118', r, SL, '9 Dec 2026', MK, '');
  add('ewb', '3215 8744 3320', ['Y-NOV26-18'], SL, '28 Nov 2026', BS, 'u1'); add('lr', 'L.R. 88296', ['Y-NOV26-18'], SL, '28 Nov 2026', BS, 'u1'); add('test', 'Yarn test TR-NOV26-11', ['Y-NOV26-18'], SL, '29 Nov 2026', AD, 'u1'); add('po', 'PO-NOV26-27', ['Y-NOV26-18'], SL, '20 Nov 2026', MK, '');
  /* plain inwards */
  r = ['Y-DEC26-04', 'KV-9917'];
  add('inv', 'KV-9917', r, KV, '18 Dec 2026', BS, 'u1'); add('ewb', '3215 8838 5521', r, KV, '18 Dec 2026', BS, 'u1'); add('lr', 'L.R. 88410', r, KV, '18 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 120 bags', r, KV, '18 Dec 2026', BS, 'u1'); add('po', 'PO-DEC26-09', r, KV, '12 Dec 2026', MK, '');
  r = ['Y-DEC26-03', 'SLS/4502'];
  add('inv', 'SLS/4502', r, SL, '12 Dec 2026', BS, 'u1'); add('ewb', '3215 8812 7740', r, SL, '12 Dec 2026', BS, 'u1'); add('lr', 'L.R. 88377', r, SL, '12 Dec 2026', BS, 'u1'); add('wb', 'Scale slip, 100 bags', r, SL, '12 Dec 2026', BS, 'u1'); add('test', 'Yarn test TR-DEC26-05', r, SL, '12 Dec 2026', AD, 'u1'); add('po', 'PO-DEC26-05', r, SL, '5 Dec 2026', MK, '');
  r = ['Y-DEC26-02', 'GC/2198'];
  add('inv', 'GC/2198', r, GC, '6 Dec 2026', AD, 'u1'); add('ewb', '3215 8801 2093', r, GC, '6 Dec 2026', AD, 'u1'); add('test', 'Yarn test TR-DEC26-03', r, GC, '7 Dec 2026', AD, 'u1'); add('po', 'PO-DEC26-01', r, GC, '1 Dec 2026', MK, '');
  r = ['Y-NOV26-14', 'SLS/4471'];
  add('inv', 'SLS/4471', r, SL, '12 Nov 2026', BS, 'u1'); add('ewb', '3215 8702 1183', r, SL, '12 Nov 2026', BS, 'u1'); add('lr', 'L.R. 88213', r, SL, '12 Nov 2026', BS, 'u1'); add('wb', 'Scale slip, 100 bags', r, SL, '12 Nov 2026', BS, 'u1'); add('test', 'Yarn test TR-NOV26-06', r, SL, '12 Nov 2026', AD, 'u1'); add('photo', '2 wet bags, dried', r, SL, '12 Nov 2026', BS, 'u1'); add('po', 'PO-NOV26-10', r, SL, '5 Nov 2026', MK, '');
  r = ['Y-OCT26-07'];
  add('inv', 'NFY-EX-0418', r, 'Nilecot Fine Yarns', '9 Oct 2026', MK, ''); add('boe', 'Bill of entry 7741902', r, 'Nilecot Fine Yarns', '9 Oct 2026', MK, ''); add('lr', 'L.R. 54620', r, 'Nilecot Fine Yarns', '9 Oct 2026', BS, 'u1'); add('test', 'Yarn test TR-OCT26-04', r, 'Nilecot Fine Yarns', '10 Oct 2026', AD, 'u1'); add('po', 'PO-AUG26-12', r, 'Nilecot Fine Yarns', '20 Aug 2026', MK, '');
  /* agents' commission papers */
  add('comm', 'MYA/0212, 1% commission', ['Y-DEC26-01', 'KV-9864'], 'Mehta Yarn Agency', '3 Dec 2026', MK, ''); add('comm', 'Indent KIA/31, 2% in the price', ['Y-OCT26-07'], 'Kapadia Indenting Agency', '20 Aug 2026', MK, '');
  /* yarn bought by the other two companies */
  r = ['Y-DEC26-09', 'GC/2241'];
  add('inv', 'GC/2241', r, GC, '24 Dec 2026', AD, 'u4'); add('ewb', '3215 8851 2207', r, GC, '24 Dec 2026', AD, 'u4'); add('lr', 'L.R. 55133', r, GC, '24 Dec 2026', AD, 'u4'); add('wb', 'Scale slip, 18 bags', r, GC, '24 Dec 2026', AD, 'u4'); add('test', 'Yarn test TR-DEC26-10', r, GC, '24 Dec 2026', AD, 'u4'); add('po', 'PO-YU-DEC26-03', r, GC, '17 Dec 2026', MK, '');
  r = ['Y-DEC26-08', 'GC/2239'];
  add('inv', 'GC/2239', r, GC, '24 Dec 2026', 'Arjun Sutar', 'u5'); add('ewb', '3215 8851 1964', r, GC, '24 Dec 2026', 'Arjun Sutar', 'u5'); add('lr', 'L.R. 55131', r, GC, '24 Dec 2026', 'Arjun Sutar', 'u5'); add('wb', 'Scale slip, 8 bags', r, GC, '24 Dec 2026', 'Arjun Sutar', 'u5'); add('test', 'Mill test sheet, 20s carded', r, GC, '24 Dec 2026', 'Arjun Sutar', 'u5'); add('po', 'PO-MU-DEC26-02', r, GC, '10 Dec 2026', MK, '');
  /* selling side */
  r = ['RB-DEC26-06', 'INV-1131']; add('sinv', 'INV-1131', r, CL, '6 Nov 2026', MK, ''); add('odn', 'BDN-004', r, CL, '24 Dec 2026', MK, '');
  r = ['RB-DEC26-05', 'INV-1201', 'P-DEC26-0680'];
  add('comp', 'Message from Karthik Rajan', r, NX, '21 Dec 2026', MK, 'u3'); add('photo', 'Open hem, 3 photos', r, NX, '21 Dec 2026', MK, 'u3'); add('bch', 'NX/RET/0311', r, NX, '24 Dec 2026', YP, 'u3'); add('lr', 'L.R. 55231', r, NX, '24 Dec 2026', YP, 'u3'); add('insp', 'Inspection of 150 pcs', r, NX, '26 Dec 2026', SJ, 'u3'); add('scn', 'CN-015, draft', r, NX, '26 Dec 2026', MK, '', { print: 'CN-015' });
  r = ['RB-DEC26-04', 'INV-1192', 'P-DEC26-0455']; add('comp', 'Call note, Srinivas Reddy', r, DH, '17 Dec 2026', MK, 'u3'); add('wb', 'Bale weight slip', r, DH, '11 Dec 2026', YP, 'u3'); add('scn', 'CN-013', r, DH, '18 Dec 2026', MK, '');
  r = ['RB-DEC26-03', 'INV-1185', 'P-DEC26-0265']; add('comp', 'Message about the wet bale', r, NX, '13 Dec 2026', MK, 'u3'); add('photo', 'Wet bale at Tiruppur', r, NX, '13 Dec 2026', MK, 'u3'); add('bdn', 'NX/DN/0092', r, NX, '18 Dec 2026', MK, '');
  r = ['RB-DEC26-02', 'INV-1182', 'P-DEC26-0238']; add('comp', 'Message from Farhan Merchant', r, CL, '11 Dec 2026', MK, 'u3'); add('photo', 'Oil marks, 4 photos', r, CL, '11 Dec 2026', MK, 'u3'); add('scn', 'CN-012', r, CL, '15 Dec 2026', MK, '');
  r = ['INV-1182', 'P-DEC26-0231']; add('sinv', 'INV-1182', r, CL, '8 Dec 2026', MK, ''); add('out', 'Gate pass GP-0612', r, CL, '8 Dec 2026', YP, 'u3'); add('ewb', '3215 8806 1182', r, CL, '8 Dec 2026', MK, 'u3'); add('lr', 'L.R. 88402', r, CL, '8 Dec 2026', YP, 'u3');
  r = ['RB-DEC26-01', 'INV-1098', 'D-OCT26-004'];
  add('comp', 'Complaint letter, 2 Dec', r, CL, '2 Dec 2026', MK, 'u3'); add('photo', 'Navy next to the approved piece', r, CL, '2 Dec 2026', MK, 'u3'); add('bch', 'CLT/RET/118', r, CL, '12 Dec 2026', YP, 'u3'); add('lr', 'L.R. 88447', r, CL, '12 Dec 2026', YP, 'u3'); add('insp', 'Inspection of 300 pcs', r.concat('RC-DEC26-06'), CL, '21 Dec 2026', SJ, 'u3'); add('scn', 'CN-014, draft', r, CL, '22 Dec 2026', MK, '', { print: 'CN-014' });
  r = ['RB-NOV26-03', 'INV-1158', 'B-NOV26-040']; add('comp', 'Refusal on the gate pass', r, SW, '27 Nov 2026', AD, 'u2'); add('bch', 'SW/OUT/77', r, SW, '27 Nov 2026', AD, 'u2'); add('ewb', '3215 8741 0098', r, SW, '27 Nov 2026', AD, 'u2'); add('insp', 'Beam check, 2 beams', r, SW, '27 Nov 2026', AD, 'u2'); add('can', 'INV-1158 cancelled', r, SW, '27 Nov 2026', MK, '');

  /* every record that has a checklist */
  D.RECORDS = [
    ['inward', 'Y-DEC26-06', KV, '26 Dec 2026'], ['inward', 'Y-DEC26-09', GC, '24 Dec 2026'], ['inward', 'Y-DEC26-08', GC, '24 Dec 2026'], ['inward', 'Y-DEC26-05', GC, '21 Dec 2026'], ['inward', 'Y-DEC26-04', KV, '18 Dec 2026'], ['inward', 'Y-DEC26-03', SL, '12 Dec 2026'], ['inward', 'Y-DEC26-02', GC, '6 Dec 2026'], ['inward', 'Y-DEC26-01', KV, '2 Dec 2026'], ['inward', 'Y-NOV26-18', SL, '28 Nov 2026'], ['inward', 'Y-NOV26-14', SL, '12 Nov 2026'], ['import', 'Y-OCT26-07', 'Nilecot Fine Yarns', '9 Oct 2026'], ['dispatch', 'INV-1182', CL, '8 Dec 2026'],
  ].concat(TB.CASES.map((c) => [c.type, c.id, c.party, c.date])).map(([type, id, party, date]) => ({ type, id, party, date }));
  /* every record belongs to one company. Not in OWNER = Yemul Industries, which keeps the store, finishing and outside sales */
  const own = (list, ids) => list.forEach((x) => { x.co = x.co || ids(x).map((i) => OWNER[i]).find(Boolean) || 'c1'; });
  own(TB.CASES, (c) => [c.id]); own(TB.NOTES, (n) => [n.no]); own(D.RECORDS, (q) => [q.id]); own(TB.DOCS, (d) => d.recs); own(TB.FREIGHT_LINES, (f) => [f.cs]); own(TB.AGENT_LINES, () => []);

  D.isMoney = (d) => !!D.TYPES[d.type][2];
  D.visible = (d) => P.show(d.co) && (P.money() || !D.isMoney(d));
  D.of = (id) => TB.DOCS.filter((d) => d.recs.includes(id));
  /* checklist rows: [{ t, st: have|na|wait|late|missing, why, doc }] */
  D.check = (type, id) => {
    const have = D.of(id), w = WAY[id] || {};
    return (D.NEED[type] || []).concat(TB.THROUGH[id] ? 'comm' : []).map((k) => {
      const ks = k.split('|'), doc = have.find((d) => ks.includes(d.type)), t = ks.map((x) => D.TYPES[x][0]).join(' or '), o = ks.map((x) => w[x]).find(Boolean);
      if (doc) return { k, t, st: 'have', doc, why: doc.name };
      return o ? { k, t, st: o[0], why: o[1] } : { k, t, st: 'missing', why: 'Not added yet' };
    });
  };
  /* missing or late papers. The same paper can be on the inward and on its case: one line, both records */
  D.gaps = (recs) => { const g = []; (recs || D.RECORDS.filter((x) => P.show(x.co))).forEach((r0) => D.check(r0.type, r0.id).filter((c) => c.st === 'missing' || c.st === 'late').forEach((c) => { const cs = P.get(r0.id), old = cs && g.find((x) => x.r.id === cs.lot && x.c.t === c.t); if (old) old.also = r0.id; else g.push({ r: r0, c }); })); return g; };
  D.count = (type, id) => { const c = D.check(type, id); return { files: D.of(id).length, need: c.filter((x) => x.st !== 'na').length, have: c.filter((x) => x.st === 'have').length, missing: c.filter((x) => x.st === 'missing' || x.st === 'late').length }; };

  /* drawn paper, no real files */
  D.thumb = (type, cls = '', name = 'bag') => {
    const kind = D.TYPES[type][1], L = (y, x2, x1 = 8) => `<rect class="ln" x="${x1}" y="${y}" width="${x2 - x1}" height="2.4" rx="1"/>`;
    if (kind === 'photo' && !/bag/i.test(name)) return `<span class="pu-th photo ${cls}" aria-hidden="true"><svg viewBox="0 0 60 78"><rect class="bg" width="60" height="78"/><rect class="fl" y="62" width="60" height="16"/><rect class="b1" x="9" y="12" width="42" height="56" rx="2"/><path class="b2" d="M9 20h42v5H9zM9 55h42v5H9z"/><path class="tr" d="M34 34l-4 5 6 3-4 6"/></svg></span>`;
    if (kind === 'photo') return `<span class="pu-th photo ${cls}" aria-hidden="true"><svg viewBox="0 0 60 78"><rect class="bg" width="60" height="78"/><rect class="fl" y="56" width="60" height="22"/><path class="b1" d="M8 62V30q8-7 17 0v32z"/><path class="b2" d="M27 66V26q12-8 24 0v40z"/><path class="tr" d="M33 40l5 5-3 4 7 5"/></svg></span>`;
    let s = '';
    if (kind === 'own') s = `<rect class="bd" x="8" y="8" width="44" height="6" rx="1"/>${L(20, 34)}${L(26, 44)}<rect class="bx" x="8" y="33" width="44" height="22"/>${L(38, 48, 12)}${L(44, 40, 12)}${L(50, 44, 12)}${L(64, 24)}${L(64, 52, 36)}`;
    if (kind === 'page') s = `${L(9, 30)}${L(15, 24)}${L(26, 52)}${L(32, 48)}${L(38, 52)}${L(44, 40)}<rect class="bx" x="30" y="54" width="22" height="12"/>`;
    if (kind === 'stamp') s = `${L(9, 34)}${L(15, 26)}${L(26, 52)}${L(32, 46)}${L(38, 50)}<circle class="st" cx="40" cy="57" r="9.500"/><path class="st" d="M34 57h12"/>`;
    if (kind === 'bar') s = `${L(9, 36)}<g class="bk">${[8, 11, 13, 17, 19, 23, 26, 28, 32, 35, 38, 40, 44, 47, 50].map((x, i) => `<rect x="${x}" y="18" width="${i % 3 ? 1 : 2}" height="11"/>`).join('')}</g>${L(36, 50)}${L(42, 44)}<g class="bk"><path d="M34 50h7v7h-7zM45 50h7v7h-7zM34 61h7v7h-7zM46 62h4v5h-4z"/></g>${L(52, 28)}${L(58, 24)}`;
    if (kind === 'slip') return `<span class="pu-th paper-light ${cls}" aria-hidden="true"><svg viewBox="0 0 60 78"><path class="pg" d="M14 4h32v66l-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4z"/>${L(11, 40, 20)}${L(20, 34, 20)}${L(27, 40, 20)}${L(34, 36, 20)}<rect class="bd" x="20" y="44" width="20" height="5" rx="1"/>${L(56, 38, 20)}</svg></span>`;
    if (kind === 'graph') s = `${L(9, 34)}${L(15, 44)}<path class="ax" d="M10 26v28h42"/><path class="gr" d="M13 50q9-2 13-14t10 2 8 10 7 3"/>${L(62, 40)}${L(68, 30)}`;
    if (kind === 'grid') s = `${L(8, 36)}<path class="ax" d="M8 16h44v50H8zM8 26h44M8 36h44M8 46h44M8 56h44M23 16v50M38 16v50"/>`;
    return `<span class="pu-th paper-light ${cls}" aria-hidden="true"><svg viewBox="0 0 60 78"><rect class="pg" x=".5" y=".5" width="59" height="77" rx="2"/>${s}</svg></span>`;
  };
  /* own papers open as a print preview */
  D.printNo = (d) => (['rj', 'rc', 'dn', 'slip', 'scn', 'odn'].includes(d.type) ? d.print || d.name : '');
  D.href = (d) => { const p = D.printNo(d); return p ? `#/${['scn', 'odn'].includes(d.type) ? 'buyer-returns' : 'returns'}?print=${encodeURIComponent(p)}` : `#/documents?doc=${d.id}`; };
  const DAY = (d) => d.replace(' 2026', '');
  const ST = { have: ['ok', 'Attached'], na: ['', 'Not needed'], wait: ['info', 'Will come'], late: ['bad', 'Late'], missing: ['bad', 'Missing'] };
  D.panel = (type, id, o = {}) => {
    const all = D.of(id), docs = all.filter(D.visible), hid = all.length - docs.length, chk = D.check(type, id), c = D.count(type, id);
    const body = `<div class="pu-docs">${docs.map((d) => `<a class="pu-doc" href="${D.href(d)}" title="${esc(d.name)}">${D.thumb(d.type, '', d.name)}<span><b>${esc(D.TYPES[d.type][0])}</b><i>${esc(d.name)}</i><small>${esc(d.by)} · ${DAY(d.date)}</small></span></a>`).join('') || '<p class="sm muted">No papers yet.</p>'}</div>
      ${hid ? `<p class="sm muted" style="margin-top:8px">${hid} papers with rupee amounts are seen only by admins.</p>` : ''}
      <div class="pu-sec">Needed for this record · ${c.have} of ${c.need}</div>
      <ul class="pu-chk">${chk.map((x) => `<li class="${x.st}"><i aria-hidden="true"></i><span>${esc(x.t)}<small>${esc(x.st === 'have' && !D.visible(x.doc) ? 'Kept by accounts' : x.why)}</small></span>${x.st === 'have' ? '' : TB.pill(ST[x.st][1], ST[x.st][0])}</li>`).join('')}</ul>
      <div class="row pu-add"><button type="button" class="btn sm" data-pu-add>Take a photo</button><button type="button" class="btn sm" data-pu-add>Add a file</button><span class="sm muted" data-pu-said></span></div>`;
    return o.bare ? body : TB.card({ title: o.title || 'Documents', sub: `${all.length} attached${c.missing ? ` · <span class="badc b">${c.missing} missing</span>` : ' · none missing'}`, body });
  };

  /* ---------- shared parts ---------- */
  P.link = (id) => { const c = P.get(id); return c ? `<a class="pu-id" href="#/${c.side === 'buy' ? 'returns' : 'buyer-returns'}?case=${id}">${id}</a>` : esc(id); };
  P.chain = (id) => { const c = P.get(id); return `<ol class="pu-chain" aria-label="Linked records">${c.chain.map(([t, s, d]) => `<li class="${s}"><i aria-hidden="true"></i><b>${esc(t)}</b><span>${esc(d)}</span><em class="vh">${{ done: 'done', now: 'open now', wait: 'still to come', skip: 'not needed' }[s]}</em></li>`).join('')}</ol>`; };
  /* payment holds on a jobworker come from the jobwork rules, TB.jw.pay in assets/jobwork.js */
  P.pay = (party) => { try { return TB.jw.pay(party); } catch (e) { return null; } };
  P.holdText = (party) => { const p = P.pay(party); return p ? `${p.other ? `${P.rs(p.other)} more is held for <a href="#/jw-control">other open flags</a>. ` : ''}<b>${P.rs(p.now)}</b> can be paid now.` : ''; };
  P.changed = (id) => `<dl class="pu-chg">${P.get(id).changed.map(([k, v, h]) => `<dt>${esc(k)}</dt><dd>${v.replace('{{hold}}', P.holdText(P.get(id).party))}${h ? ` <a href="#/${h}">Open</a>` : ''}</dd>`).join('')}</dl>`;
  P.nk = (v) => TB.n(v, Math.abs(v - Math.round(v)) > 0.001 ? (Math.abs(v * 10 - Math.round(v * 10)) > 0.001 ? 2 : 1) : 0);
  const nk = P.nk;
  P.sum = (c) => `<div class="pu-eq">${c.sum.map(([k, v], i) => `${i ? `<span class="op">${i === 1 ? '=' : '+'}</span>` : ''}<div><span>${esc(k)}</span><b>${nk(v)}</b> ${esc(c.u)}</div>`).join('')}</div>`;
  P.bagTable = (lines) => TB.table({ dense: true, cols: [
    { k: 0, t: 'Bag line', f: (v, r) => `<span class="pu-bl"><b>${esc(v)}</b>${r[7] ? `<span class="sub" style="white-space:normal">weighed one by one: ${r[7].map(([n, k]) => `bag ${n} ${nk(k)} kg`).join(', ')}</span>` : ''}</span>` },
    { k: 1, t: 'Bags × kg', num: true, f: (v, r) => `${TB.n(v)} × ${nk(r[2])}` }, { k: 3, t: 'Cones a bag', num: true },
    { k: 4, t: 'Gross', num: true, f: nk }, { k: 5, t: 'Tare', num: true, f: nk }, { k: 6, t: 'Nett kg', num: true, f: (v) => `<b>${nk(v)}</b>` },
  ], rows: lines });
  P.timeline = (c) => `<ol class="pu-tl">${c.tl.map(([w, who, t]) => `<li><b>${esc(t)}</b><span>${esc(w)} · ${esc(who)}</span></li>`).join('')}</ol>`;
  P.noteBlock = (no) => {
    const n = P.note(no); if (!n) return '';
    const v = P.val(n), g = P.gst(n);
    return `<div class="pu-note"><div class="row between"><b>${KIND[n.kind]} ${esc(n.no)}</b>${P.statePill(n.state)}</div>
      ${n.lines.map((l) => `<div class="l"><span>${esc(l[0])}<small>${l[2] ? `${nk(l[1])} ${l[2]} × ${P.rs(l[3])}` : ''}${l[4] ? ` · GST ${l[4]}%` : ' · no GST added'}</small></span><b>${P.rs(l[1] * l[3])}</b></div>`).join('')}
      <div class="l t"><span>Before GST</span><b>${P.rs(v)}</b></div><div class="l"><span>GST</span><b>${P.rs(g)}</b></div><div class="l t"><span>Total</span><b>${P.rs(v + g)}</b></div>
      <p class="sm muted">${esc(n.next)}.</p>${['cn', 'sdn', 'bdn'].includes(n.kind) ? '' : `<a class="btn sm" href="#/${n.side === 'buy' ? 'returns' : 'buyer-returns'}?print=${encodeURIComponent(n.no)}">Print preview</a>`}</div>`;
  };
  P.term = (k, side) => (k ? P.FREIGHT[k][side === 'sell' ? 'b' : 't'] : '');

  /* one case in full */
  P.detail = (id) => {
    const c = P.get(id), sell = c.side === 'sell', pics = D.of(id).filter((d) => ['photo', 'test', 'insp', 'wb'].includes(d.type) && D.visible(d));
    const sec = (t, h) => (h ? `<div class="pu-sec">${t}</div>${h}` : '');
    const o = c.out, claims = TB.CASES.filter((x) => x.id === c.claim || x.id === c.from);
    const out = o ? `<div class="pu-out">${[['Good, back to stock', o.firsts, 'ok'], ['Rework', o.rework, 'info'], ['Seconds', o.seconds, 'warn'], ['Scrap', o.scrap, 'bad']].map(([t, v, k]) => `<div class="${k}"><b>${TB.n(v)}</b><span>${t}</span></div>`).join('')}</div>${o.how ? `<p class="sm muted">Rework: ${esc(o.how)}.</p>` : ''}` : '';
    const root = c.root ? `<ul class="pu-root">${c.root.map(([k, code, t, bad]) => `<li class="${bad ? 'bad' : ''}"><span>${esc(k)}</span><div>${code ? TB.tag(code) + ' ' : ''}${esc(t)}</div>${bad ? TB.pill('Fault here', 'bad') : ''}</li>`).join('')}</ul><p class="sm" style="margin-top:6px">${esc(c.fault)}</p>` : '';
    const left = `<div>${sec('Quantities', P.sum(c) + (c.lines ? P.bagTable(c.lines) : '') + (c.after ? `<p class="sm muted" style="margin-top:6px">${c.after}</p>` : ''))}
      ${sec('Reason', `<p><b>${esc(c.reason)}.</b> ${esc(c.text)}</p>`)}
      ${sec('Photos and tests', pics.length ? `<div class="pu-pics">${pics.map((d) => `<a href="${D.href(d)}">${D.thumb(d.type, '', d.name)}<small>${esc(d.name)}</small></a>`).join('')}</div>` : '')}
      ${sec('After inspection', out)}
      ${sec('Where it went wrong', root)}
      ${sec('Used part, proof for the claim', c.proof ? `<div class="row" style="gap:5px">${c.proof.map((x) => TB.tag(x)).join('')}</div><p class="sm muted" style="margin-top:6px">${esc(c.proofText)}</p>` : '')}
      ${sec('Defects found', c.defects ? `<div class="pu-out n">${c.defects.map((x) => `<div><b>${nk(x.qty)}</b><span>${esc(x.u)} · ${esc(x.t)}</span></div>`).join('')}</div>` : '')}
      ${sec('Decision', TB.dl([['Goods', esc(c.went)], ['Agreed', esc(c.decide)]].concat(!sell && !c.job ? [['Bought', c.agent ? `<a href="#/parties?tab=agents">Through ${esc(P.agent(c.agent).n)}</a>` : 'Direct from supplier']] : [], c.agent ? [['Who is chasing', esc(c.chase)]] : [], c.fr.in ? [[sell ? 'Freight out' : 'Freight in', P.term(c.fr.in, c.side)]] : [], c.fr.ret ? [['Freight back', P.term(c.fr.ret, c.side)]] : [])))}
      ${sec('Linked case', claims.map((x) => `${P.link(x.id)} ${esc(x.title)}, ${esc(x.party)}`).join('<br>'))}
      ${sec('Note', c.note ? P.noteBlock(c.note) : '<p>No note needed. The bill was cancelled the same day.</p>')}</div>`;
    const right = `<div>${sec('What this changed', P.changed(id))}${sec('Documents', D.panel(c.type, id, { bare: true }))}${sec('Who did what', P.timeline(c))}</div>`;
    return TB.card({ title: `${c.id} · ${c.title}`, sub: `${P.firms().length ? esc(P.firm(c.co).name) + ' · ' : ''}${esc(c.party)} · ${esc(c.item)} · ${sell ? 'invoice' : 'bill'} ${esc(c.bill)} · ${c.date} ${c.lot ? TB.tag(c.lot) : ''}`, right: c.open ? TB.pill('Open', 'warn') : TB.pill('Closed', 'ok'), body: P.chain(id) + `<div class="pu-2">${left}${right}</div>` });
  };

  /* list of cases to pick from */
  P.list = (side, cur) => `<div class="toolbar"><div class="chips row" data-single="1" data-pu-filter><button type="button" class="chip on" data-f="open">Open</button><button type="button" class="chip" data-f="closed">Closed</button><button type="button" class="chip" data-f="all">All</button></div></div>
    <div class="pu-list">${P.cases(side).map((c) => { const n = P.note(c.note); return `<button type="button" class="pu-row${c.id === cur ? ' on' : ''}" data-case="${c.id}" data-open="${c.open ? 1 : 0}"${c.open ? '' : ' hidden'}><span class="a"><b>${esc(c.title)}</b> ${P.tag(c.co)}<small>${esc(c.party)} · ${esc(c.bill)}${c.agent ? ' · through ' + esc(P.agent(c.agent).n) : ''}</small></span><span class="m"><small>${c.id} · ${DAY(c.date)}</small>${n ? P.statePill(n.state) : TB.pill('No note needed')}</span><span class="v">${n ? `<b>${P.rs(P.val(n))}</b>` : ''}<small>${TB.CASES.length ? { reject: 'Rejected', return: 'Returned', claim: 'Claim', sdn: 'On us', jwclaim: 'Jobworker', breturn: 'Goods back', bclaim: 'Discount', odn: 'On buyer' }[c.type] : ''}</small></span></button>`; }).join('')}</div>`;

  /* freight terms: select, percent box and one line on where the money goes. side sell changes the words */
  P.freightField = (value, o = {}) => {
    const k = value || 'we', side = o.side || 'buy', keys = Object.keys(P.FREIGHT), id = 'pu-fr-' + (TB._fid = (TB._fid || 0) + 1);
    return `<div class="f pu-fr${o.span ? ' span' + o.span : ''}" data-side="${side}"><label for="${id}">${esc(o.l || 'Who pays the freight')}<span class="add" title="Not in the notebook. Proposed.">added</span></label><div class="pu-frw"><select id="${id}">${keys.map((x) => `<option value="${x}"${x === k ? ' selected' : ''}>${P.term(x, side)}</option>`).join('')}</select><span class="inwrap pct"${k === 'share' ? '' : ' hidden'}><input type="text" value="${o.pct || 50}" aria-label="Our share in percent"><span class="u">% ours</span></span></div><span class="hint">${P.FREIGHT[k][side === 'sell' ? 'tob' : 'to']}</span></div>`;
  };

  /* Bought direct or through an agent. A new entry starts with direct. on = agent id */
  P.boughtFields = (on, party) => {
    const a = on ? P.agent(on) : P.agentOf(party) || TB.AGENTS[0], F = (o) => TB.field(Object.assign({ add: true }, o)), order = (o, k) => [o[k], Object.values(o).filter((x) => x !== o[k])];
    const [b0, b1] = order(P.BASIS, a.basis), [p0, p1] = order(P.PAYS, a.pays), way = ['Direct from supplier', 'Through an agent'];
    return F({ l: 'Bought', id: 'pu-way', type: 'select', v: way[on ? 1 : 0], opts: [way[on ? 0 : 1]], hint: 'A new entry starts with direct' })
      + `<div class="pu-ag"${on ? '' : ' hidden'}>${F({ l: 'Agent', id: 'pu-agent', type: 'select', v: a.n, opts: TB.AGENTS.filter((x) => x !== a).map((x) => x.n), hint: 'Fills the next boxes from the agent\'s record' })}${F({ l: 'Commission by', id: 'pu-basis', type: 'select', v: b0, opts: b1 })}${F({ l: 'Commission rate', id: 'pu-rate', v: String(a.rate) })}${F({ l: 'Who pays the agent', id: 'pu-pays', type: 'select', v: p0, opts: p1 })}${F({ l: 'Pay the agent', id: 'pu-due', type: 'select', v: 'When the mill is paid', opts: ['On inward', 'Paid by the mill'] })}${F({ l: 'Commission bill no.', v: '', hint: 'Comes at month end' })}</div>`;
  };
  /* reads the boxes above. value and kg are the accepted part. ours = what goes into our cost */
  P.boughtRead = (el, kg, value, bags) => {
    const q = (k) => el.querySelector(`[id^="f-${k}-"]`), key = (o, v) => Object.keys(o).find((k) => o[k] === v);
    if (!q('pu-way') || !q('pu-way').value.startsWith('Through')) return { on: false, amt: 0, ours: 0 };
    const basis = key(P.BASIS, q('pu-basis').value), pays = key(P.PAYS, q('pu-pays').value), rate = num(q('pu-rate').value), amt = P.feeAmt(basis, rate, kg, value, bags);
    return { on: true, name: q('pu-agent').value, basis, pays, rate, amt, ours: pays === 'we' ? amt : pays === 'share' ? amt / 2 : 0 };
  };
  P.boughtMount = (el, upd) => {
    const q = (k) => el.querySelector(`[id^="f-${k}-"]`), box = el.querySelector('.pu-ag'); if (!box) return;
    q('pu-way').addEventListener('change', (e) => { box.hidden = !e.target.value.startsWith('Through'); upd(); });
    q('pu-agent').addEventListener('change', (e) => { const a = TB.AGENTS.find((x) => x.n === e.target.value); q('pu-basis').value = P.BASIS[a.basis]; q('pu-pays').value = P.PAYS[a.pays]; q('pu-rate').value = a.rate; upd(); });
    ['pu-basis', 'pu-pays', 'pu-rate'].forEach((k) => q(k).addEventListener('input', upd));
  };

  /* bag lines you can type in. lines: [bags, bill kg per bag, cones per bag, tare kg per bag, [[bag no, nett kg]]] */
  const inp = (k, v, l) => `<input data-k="${k}" type="text" inputmode="decimal" value="${v}" aria-label="${l}">`;
  const bagRow = (l) => `<tr><td>${inp('b', l[0], 'Bags')}</td><td>${inp('k', l[1], 'Kg per bag on the bill')}</td><td>${inp('c', l[2], 'Cones per bag')}</td><td>${inp('g', nk(l[0] * l[1] + l[0] * l[3] + (l[4] || []).reduce((s, e) => s + e[1] - l[1], 0)).replace(/,/g, ''), 'Gross kg on our scale')}</td><td>${inp('t', nk(l[0] * l[3]).replace(/,/g, ''), 'Tare kg, bags and cones')}</td><td class="num"><b data-o="n"></b></td><td class="num"><span data-o="d"></span></td></tr><tr class="ea" hidden><td colspan="7"><div class="pu-each">${(l[4] || [[1, l[1]]]).map((e) => `<span><input type="text" data-e="n" value="${e[0]}" aria-label="Bag number"><input type="text" data-e="k" value="${nk(e[1])}" aria-label="Nett kg of this bag"></span>`).join('')}<button type="button" class="btn sm" data-eadd>Add a bag</button></div></td></tr>`;
  P.bagEditor = (key, title, lines, o = {}) => `<div class="pu-bags span4" data-bags="${key}"><div class="hd"><b>${esc(title)}</b><label class="ck"><input type="checkbox" data-weigh${o.weigh ? ' checked' : ''}> Weigh each bag</label></div>
    <div class="scroll-x"><table class="tbl dense"><thead><tr><th>Bags</th><th>Bill kg a bag</th><th>Cones a bag</th><th>Gross kg</th><th>Tare kg</th><th class="num">Nett kg</th><th class="num">Against bill</th></tr></thead><tbody>${lines.map(bagRow).join('')}</tbody><tfoot><tr><td data-o="B"></td><td data-o="Bill"></td><td></td><td data-o="G"></td><td data-o="T"></td><td class="num" data-o="N"></td><td class="num" data-o="D"></td></tr></tfoot></table></div>
    <div class="row" style="padding:8px 10px"><button type="button" class="btn sm" data-addline>Add a bag line</button><span class="sm muted">Use one line for each bag size. Nett = gross − tare.</span></div></div>`;
  const num = (v) => Number(String(v).replace(/[^0-9.]/g, '')) || 0;
  P.num = num;
  P.bagTotals = (box) => {
    const w = box.querySelector('[data-weigh]').checked, T = { b: 0, bill: 0, g: 0, t: 0, n: 0 };
    [...box.querySelectorAll('tbody tr:not(.ea)')].forEach((tr) => {
      const v = (k) => tr.querySelector(`[data-k="${k}"]`), ea = tr.nextElementSibling, bags = num(v('b').value), kg = num(v('k').value), tare = num(v('t').value);
      ea.hidden = !w; v('g').readOnly = w;
      let n = num(v('g').value) - tare;
      if (w) { const list = [...ea.querySelectorAll('[data-e="k"]')].map((i) => num(i.value)).filter(Boolean).slice(0, bags); n = list.reduce((s, x) => s + x, 0) + (bags - list.length) * kg; v('g').value = String(Math.round((n + tare) * 100) / 100); }
      const bill = bags * kg, d = n - bill;
      tr.querySelector('[data-o="n"]').textContent = nk(n);
      tr.querySelector('[data-o="d"]').innerHTML = Math.abs(d) < 0.005 ? '<span class="good">same</span>' : `<span class="${d < 0 ? 'badc' : 'warnc'} b">${nk(Math.abs(d))} ${d < 0 ? 'short' : 'more'}</span>`;
      T.b += bags; T.bill += bill; T.g += num(v('g').value); T.t += tare; T.n += n;
    });
    const s = (k, t) => { box.querySelector(`[data-o="${k}"]`).textContent = t; };
    s('B', TB.n(T.b) + ' bags'); s('Bill', nk(T.bill) + ' kg'); s('G', nk(T.g)); s('T', nk(T.t)); s('N', nk(T.n)); const d = T.n - T.bill; s('D', Math.abs(d) < 0.005 ? 'same' : nk(Math.abs(d)) + (d < 0 ? ' short' : ' more'));
    return T;
  };

  /* listeners for everything above. onBags runs after bag lines change, onPick after a case is picked */
  /* on a phone the tab opened by a link can be outside the tab row: bring it into view without moving the page */
  P.showTab = (el) => { const t = el.querySelector('.tabs'), b = t && t.querySelector('.on'); if (b) t.scrollLeft = b.offsetLeft - t.offsetLeft - 40; };
  P.mount = (page, o = {}) => {
    /* listeners sit on this screen's own box, because the page element stays when the screen changes */
    const el = page.querySelector('.stack') || page;
    P.showTab(el);
    el.addEventListener('change', (e) => {
      const f = e.target.closest('.pu-fr'); if (!f || e.target.tagName !== 'SELECT') return;
      f.querySelector('.pct').hidden = e.target.value !== 'share'; f.querySelector('.hint').textContent = P.FREIGHT[e.target.value][f.dataset.side === 'sell' ? 'tob' : 'to'];
    });
    const boxes = () => { const t = {}; el.querySelectorAll('[data-bags]').forEach((b) => { t[b.dataset.bags] = P.bagTotals(b); }); if (o.onBags) o.onBags(t); };
    const tare = (i) => { const tr = i.closest('tr'), g = (k) => tr.querySelector(`[data-k="${k}"]`), per = tr.dataset.per; const t = num(g('b').value) * per; g('t').value = nk(t).replace(/,/g, ''); g('g').value = nk(num(g('b').value) * num(g('k').value) + t).replace(/,/g, ''); };
    const per = () => el.querySelectorAll('[data-bags] tbody tr:not(.ea)').forEach((tr) => { if (!tr.dataset.per) tr.dataset.per = num(tr.querySelector('[data-k="t"]').value) / (num(tr.querySelector('[data-k="b"]').value) || 1) || 1; });
    per();
    el.addEventListener('input', (e) => { if (!e.target.closest('[data-bags]')) return; if (['b', 'k'].includes(e.target.dataset.k)) tare(e.target); boxes(); });
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-addline]'); if (a) { a.closest('[data-bags]').querySelector('tbody').insertAdjacentHTML('beforeend', bagRow([10, 45.36, 20, 1.2])); per(); boxes(); return; }
      const n = e.target.closest('[data-eadd]'); if (n) { n.insertAdjacentHTML('beforebegin', '<span><input type="text" data-e="n" value="" placeholder="no." aria-label="Bag number"><input type="text" data-e="k" value="" placeholder="kg" aria-label="Nett kg of this bag"></span>'); return; }
      const d = e.target.closest('[data-pu-add]'); if (d) { d.parentNode.querySelector('[data-pu-said]').textContent = 'In the real app the camera or file list opens here.'; return; }
      const f = e.target.closest('[data-pu-filter] .chip'); if (f) { el.querySelectorAll('.pu-row').forEach((r0) => { r0.hidden = !(f.dataset.f === 'all' || (f.dataset.f === 'open') === (r0.dataset.open === '1')); }); return; }
      const c = e.target.closest('.pu-row[data-case]');
      if (c) {
        el.querySelectorAll('.pu-row').forEach((x) => x.classList.toggle('on', x === c));
        const box = el.querySelector('#pu-detail'); box.innerHTML = P.mask(P.detail(c.dataset.case)); TB.edges(box);
        try { history.replaceState(null, '', location.hash.split('?')[0] + '?case=' + c.dataset.case); } catch (x) { /* blocked on some file pages, the case is still shown */ }
        const y = box.getBoundingClientRect().top; if (y > innerHeight * 0.6) window.scrollBy({ top: y - (document.getElementById('top') || { offsetHeight: 0 }).offsetHeight - 10, behavior: 'smooth' });
      }
    });
    boxes();
  };

  /* ---------- print previews: slip, rejection note, return challan, debit and credit notes ---------- */
  const PARTY = {
    [KV]: ['Sangli', '27DUMMY0013A1Z3'], [SL]: ['Coimbatore', '33DUMMY0011A1Z1'], [GC]: ['Aurangabad', '27DUMMY0012A1Z2'], [RD]: ['Solapur', '27DUMMY0043A1Z3'], [IP]: ['Ichalkaranji', '27DUMMY0044A1Z4'], [PR]: ['Surat', '24DUMMY0032A1Z8'], [OS]: ['Solapur', '27DUMMY0042A1Z2'],
    [CL]: ['Mumbai', '27DUMMY0051A1Z5'], [DH]: ['Hyderabad', '36DUMMY0052A1Z6'], [NX]: ['Tiruppur', '33DUMMY0053A1Z7'], [SW]: ['Ichalkaranji', '27DUMMY0055A1Z9'],
  };
  const CHALLAN = {
    'RCH-DEC26-03': { cs: 'RC-DEC26-08', date: '26 Dec 2026', ewb: '3215 9012 4471', by: 'Bhima Cargo', truck: 'MH 12 KQ 3310', lr: 'Given at pickup, 28 Dec', rate: 412, hsn: '5205' },
    'RCH-DEC26-02': { cs: 'RC-DEC26-09', date: '26 Dec 2026', ewb: 'Not needed, goods under ₹50,000', by: 'Shivneri Roadlines', truck: 'MH 13 CU 7781', lr: '88533, same truck', rate: 165, hsn: '5205', only: 1 },
    'RCH-DEC26-01': { cs: 'RC-DEC26-03', date: '14 Dec 2026', ewb: 'Not needed, worn parts for checking', by: 'Navbharat Couriers', truck: '-', lr: 'NC-448812', pcs: [['Rapier tape 2.5 m, worn', '5 pcs']], hsn: '8448' },
  };
  const kv = (rows) => `<div class="kv">${rows.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>`;
  const sheet = (co, title, no, date, party, meta, body, signs) => { const p = PARTY[party], f = P.firm(co); return `<article class="pu-paper paper-light"><header><div><b class="co">${esc(f.name)}</b><small>${esc(f.addr || '')}</small><small>GSTIN ${esc(f.gstin || '')}${f.pan ? ' · PAN ' + esc(f.pan) : ''} (dummy)</small></div><div class="r"><h2>${title}</h2><small>No. ${esc(no)} · ${date}</small></div></header><div class="two"><div><small>${title === 'Goods inward slip' ? 'From' : 'To'}</small><b>${esc(party)}</b><small>${p[0]} · GSTIN ${p[1]} (dummy)</small></div>${kv(meta)}</div>${body}<footer>${signs.map((s) => `<span>${s}</span>`).join('')}</footer></article>`; };
  P.paper = (no) => {
    if (no === 'IW-0187') { const c = P.get('RC-DEC26-09'); return sheet(c.co, 'Goods inward slip', no, c.date, c.party, [['Bill', c.bill], ['Lot code', c.lot], ['Truck', 'MH 13 CU 7781'], ['L.R.', '88533']], P.bagTable(c.lines) + `<p>Accepted <b>118 bags, 5,900 kg</b>. Rejected <b>2 bags, 100 kg</b>, see RJ-DEC26-02.</p>`, ['Store keeper', 'Driver', 'Supervisor']); }
    if (no.startsWith('RJ-')) {
      const c = TB.CASES.find((x) => x.type === 'reject' && D.of(x.id).some((d) => d.name === no)); if (!c) return '';
      return sheet(c.co, 'Rejection note', no, c.date, c.party, [['Bill', c.bill], ['Item', c.item], ['Lot code', c.lot || 'None made'], ['Truck', c.lot ? 'MH 13 CU 7781' : 'MH 12 KQ 3310']], P.bagTable(c.lines) + P.sum(c) + `<p><b>Reason: ${esc(c.reason)}.</b> ${esc(c.text)}</p><p>${esc(c.went)}. Freight back: ${P.term(c.fr.ret).toLowerCase()}.</p>`, ['Store keeper', 'Driver, received back', 'Supervisor']);
    }
    if (CHALLAN[no]) {
      const h = CHALLAN[no], c = P.get(h.cs), ln = c.lines ? (h.only ? c.lines.slice(1) : c.lines) : null, kg = ln ? ln.reduce((s, l) => s + l[6], 0) : 0, bags = ln ? ln.reduce((s, l) => s + l[1], 0) : 0;
      return sheet(c.co, 'Return challan', no, h.date, c.party, [['Against bill', c.bill], ['Lot code', c.lot || '-'], ['E-way bill', h.ewb], ['Transport', h.by], ['Truck', h.truck], ['L.R.', h.lr]],
        (ln ? P.bagTable(ln) + `<p>${esc(c.item)}, HSN ${h.hsn}. <b>${bags} bags, ${nk(kg)} kg nett</b>. Value ${P.rs(kg * h.rate)} + GST 5% ${P.rs(kg * h.rate * 0.05)}, for transport only.</p>` : `<p><b>${h.pcs.map((x) => x.join(', ')).join('<br>')}</b>, HSN ${h.hsn}. For checking, not for sale.</p>`) + `<p><b>Reason: ${esc(c.reason)}.</b> Freight: ${P.term(c.fr.ret).toLowerCase()}.</p>`, ['Store keeper', 'Driver', 'Received by supplier']);
    }
    const n = P.note(no); if (!n) return '';
    const v = P.val(n), g = P.gst(n), cn = n.kind === 'scn';
    return sheet(n.co, cn ? 'Credit note' : 'Debit note', n.no, n.date, n.party, [[n.side === 'sell' ? 'Our invoice' : 'Your bill', n.bill], ['Lot code', n.lot || '-'], ['Case', n.cs], ['Reason', n.why]],
      `${n.state === 'draft' ? '<p class="wm">Draft. Not sent until it is approved.</p>' : ''}` + TB.table({ dense: true, cols: [{ k: 0, t: 'What' }, { k: 1, t: 'Quantity', num: true, f: (x, l) => (l[2] ? `${nk(x)} ${l[2]}` : '') }, { k: 3, t: 'Rate', num: true, f: (x) => P.rs(x) }, { k: 4, t: 'GST', num: true, f: (x) => x + '%' }, { k: 'a', t: 'Amount', num: true, f: (x, l) => P.rs(l[1] * l[3]) }], rows: n.lines })
      + `<div class="tot"><span>Before GST</span><b>${P.rs(v)}</b><span>GST</span><b>${P.rs(g)}</b><span>Total</span><b>${P.rs(v + g)}</b></div>`
      + `<p class="sm">${cn ? 'GST credit note under section 34, given by the seller. It lowers our output tax. Confirm with your accountant.' : n.side === 'sell' ? 'Claim on the buyer. Confirm the GST with your accountant.' : 'This is a claim. Where goods went back or the price is cut, please send your GST credit note under section 34. Confirm with your accountant.'}</p>`, ['Prepared by', 'Approved by', 'For ' + esc(n.party)]);
  };
  /* a paper opens for every company this role may see, whatever is picked in the top bar */
  const allowed = (no) => { const n = P.note(no), h = CHALLAN[no], co = n ? n.co : h ? P.get(h.cs).co : 'c1'; return !P.firms().length || !TB.coAllowed || !TB.coList().length || TB.coAllowed().includes(co); };
  P.printPage = (no, back) => {
    const isNote = /^(DN|CN|BDN)-/.test(no);
    const p = isNote && !P.money() ? '<div class="card"><div class="empty">Debit and credit notes are opened only by admins.</div></div>' : P.mask(allowed(no) ? P.paper(no) : '') || '<div class="card"><div class="empty">This paper is not in the mock.</div></div>';
    return `<div class="stack"><div class="row pu-pbar"><a class="btn" href="#/${back}">Back</a><button type="button" class="btn primary" onclick="window.print()">Print</button><span class="sm muted">Print preview. It prints on white in both themes.</span></div>${p}</div>`;
  };

  /* ---------- styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .pu-acc { display: inline-block; font-size: 11px; font-weight: 650; color: var(--warn); background: var(--warn-soft); border-radius: 4px; padding: 0 5px; }
  .pu-cc { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; }
  .pu-ag { display: contents; } .pu-ag[hidden] { display: none; }
  .pu-fee { display: grid; grid-template-columns: 1fr max-content; gap: 6px 12px; font-size: 13px; } .pu-fee b { text-align: right; font-variant-numeric: tabular-nums; } .pu-fee .t { border-top: 1px solid var(--line); padding-top: 6px; }
  .pu-id { font-family: var(--f-mono); font-size: 12px; font-weight: 600; white-space: nowrap; }
  .pu-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 18px 0 8px; }
  .pu-2 > div > .pu-sec:first-child { margin-top: 0; }
  .pu-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; margin-top: 20px; }
  .pu-chain { list-style: none; margin: 0; padding: 0; display: flex; }
  .pu-chain li { flex: 1 1 0; min-width: 0; position: relative; padding: 22px 10px 0 0; font-size: 12.5px; }
  .pu-chain li::before { content: ""; position: absolute; left: 0; right: 0; top: 7px; height: 2px; background: var(--line-strong); }
  .pu-chain li:last-child::before { right: auto; width: 0; }
  .pu-chain li > i { position: absolute; left: 0; top: 0; width: 16px; height: 16px; border-radius: 50%; background: var(--surface); border: 2px solid var(--line-strong); }
  .pu-chain li.done > i { background: var(--ok); border-color: var(--ok); } .pu-chain li.done::before { background: var(--ok); }
  .pu-chain li.now > i { border-color: var(--haldi); background: var(--haldi); box-shadow: 0 0 0 4px var(--haldi-soft); }
  .pu-chain li.skip > i { border-style: dashed; } .pu-chain li.skip b, .pu-chain li.skip span { color: var(--muted); font-weight: 400; }
  .pu-chain b { display: block; color: var(--head); } .pu-chain span { color: var(--muted); display: block; overflow-wrap: anywhere; }
  .pu-eq { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; font-size: 12.5px; }
  .pu-eq > div { background: var(--surface-2); border-radius: 8px; padding: 6px 12px; } .pu-eq div span { display: block; color: var(--muted); font-size: 11.5px; }
  .pu-eq b { font-size: 17px; color: var(--head); font-variant-numeric: tabular-nums; } .pu-eq .op { color: var(--muted); font-weight: 700; font-size: 16px; }
  .pu-chg { display: grid; grid-template-columns: 124px minmax(0, 1fr); margin: 0; font-size: 13px; }
  .pu-chg dt { font-weight: 650; color: var(--head); padding: 8px 10px 8px 0; border-top: 1px solid var(--line-2); } .pu-chg dd { margin: 0; padding: 8px 0; border-top: 1px solid var(--line-2); overflow-wrap: break-word; }
  .pu-chg dt:first-of-type, .pu-chg dd:first-of-type { border-top: 0; padding-top: 0; }
  .pu-th { display: inline-block; flex: none; width: 38px; } .pu-th svg { width: 100%; height: auto; border-radius: 3px; border: 1px solid var(--line-strong); }
  .pu-th.big { width: 210px; max-width: 100%; }
  .pu-th .pg { fill: var(--surface); stroke: var(--line-strong); stroke-width: .6; } .pu-th .ln { fill: var(--line-strong); } .pu-th .bd { fill: var(--brand); } .pu-th .bk { fill: var(--head); } .pu-th .bx { fill: var(--surface-2); stroke: var(--line-strong); stroke-width: .7; }
  .pu-th .st { fill: none; stroke: var(--bad); stroke-width: 1.4; } .pu-th .ax { fill: none; stroke: var(--line-strong); stroke-width: .9; } .pu-th .gr { fill: none; stroke: var(--brand); stroke-width: 1.6; }
  .pu-th.photo .bg { fill: var(--surface-2); } .pu-th.photo .fl { fill: var(--line-strong); } .pu-th.photo .b1 { fill: var(--st-yarn); opacity: .65; } .pu-th.photo .b2 { fill: var(--st-yarn); } .pu-th.photo .tr { fill: none; stroke: var(--bad); stroke-width: 2.2; }
  .pu-docs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr)); gap: 8px; }
  .pu-doc { display: flex; gap: 10px; align-items: center; padding: 7px 9px; border: 1px solid var(--line); border-radius: 8px; color: var(--text); min-width: 0; } .pu-doc:hover { border-color: var(--line-strong); text-decoration: none; background: var(--row-hover); }
  .pu-doc > span:last-child { min-width: 0; font-size: 12.5px; } .pu-doc b, .pu-doc i, .pu-doc small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pu-doc i { font-style: normal; } .pu-doc small { color: var(--muted); font-size: 11.5px; }
  .pu-chk { list-style: none; margin: 0; padding: 0; font-size: 13px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); column-gap: 28px; align-items: start; } .pu-chk li { display: flex; gap: 9px; align-items: center; padding: 5px 0; } .pu-chk li > span:nth-child(2) { flex: 1; min-width: 0; } .pu-chk small { display: block; color: var(--muted); font-size: 11.5px; overflow-wrap: anywhere; }
  .pu-chk li > i { width: 15px; height: 15px; border-radius: 4px; border: 1.5px solid var(--line-strong); flex: none; position: relative; } .pu-chk .have > i { background: var(--ok); border-color: var(--ok); } .pu-chk .have > i::after { content: ""; position: absolute; left: 3.5px; top: 0; width: 4px; height: 8px; border: solid var(--surface); border-width: 0 2px 2px 0; transform: rotate(45deg); }
  .pu-chk .missing > i, .pu-chk .late > i { border-color: var(--bad); } .pu-chk .na { color: var(--muted); }
  .pu-add { margin-top: 10px; }
  .pu-pics { display: flex; flex-wrap: wrap; gap: 12px; } .pu-pics a { width: 78px; color: var(--muted); font-size: 11.5px; line-height: 1.25; } .pu-pics .pu-th { width: 60px; display: block; margin-bottom: 3px; }
  .pu-note { background: var(--surface-2); border-radius: 9px; padding: 12px 14px; font-size: 13px; } .pu-note .l { display: flex; justify-content: space-between; gap: 14px; padding: 5px 0; } .pu-note .l small { display: block; color: var(--muted); } .pu-note .l b { font-variant-numeric: tabular-nums; white-space: nowrap; } .pu-note .t { border-top: 1px solid var(--line); } .pu-note .btn { margin-top: 8px; }
  .pu-out { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; font-size: 12px; margin-bottom: 6px; } .pu-out > div { border-radius: 8px; padding: 7px 10px; background: var(--surface-2); } .pu-out.n { grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); } .pu-out b { display: block; font-size: 18px; color: var(--head); font-variant-numeric: tabular-nums; } .pu-out span { color: var(--muted); }
  .pu-out .ok b { color: var(--ok); } .pu-out .info b { color: var(--info); } .pu-out .warn b { color: var(--warn); } .pu-out .bad b { color: var(--bad); }
  .pu-root { list-style: none; margin: 0; padding: 0; font-size: 13px; } .pu-root li { display: grid; grid-template-columns: 76px minmax(0, 1fr) max-content; gap: 8px; align-items: center; padding: 6px 8px; border-radius: 7px; } .pu-root li > span:first-child { color: var(--muted); } .pu-root li.bad { background: var(--bad-soft); }
  .pu-tl { list-style: none; margin: 0; padding: 0 0 0 16px; border-left: 2px solid var(--line); font-size: 13px; } .pu-tl li { padding-bottom: 10px; } .pu-tl b { display: block; font-weight: 600; } .pu-tl span { color: var(--muted); font-size: 12px; }
  .pu-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(150px, max-content) 118px; gap: 14px; width: 100%; text-align: left; align-items: center; border: 0; border-bottom: 1px solid var(--line-2); background: transparent; padding: 10px 16px; cursor: pointer; font-size: 13.5px; } .pu-row[hidden] { display: none; } .pu-row:last-child { border-bottom: 0; } .pu-row:hover { background: var(--row-hover); } .pu-row.on { background: var(--brand-soft); box-shadow: inset 3px 0 0 var(--brand); }
  .pu-row small { display: block; color: var(--muted); font-size: 12px; } .pu-row .v { text-align: right; font-variant-numeric: tabular-nums; }
  .pu-frw { display: flex; gap: 6px; } .pu-frw select { flex: 1; min-width: 0; } .pu-frw .pct { width: 118px; flex: none; } .pu-frw .pct[hidden] { display: none; }
  .pu-bags { grid-column: 1 / -1; border: 1px solid var(--line); border-radius: 9px; min-width: 0; overflow: hidden; } .pu-bags .hd { display: flex; justify-content: space-between; gap: 10px; align-items: center; padding: 8px 12px; flex-wrap: wrap; } .pu-bags .ck { display: flex; gap: 7px; align-items: center; font-size: 13px; min-height: 28px; } .pu-bags .ck input { width: 17px; height: 17px; accent-color: var(--brand); }
  .pu-bags input[type="text"] { width: 84px; height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 8px; font-variant-numeric: tabular-nums; } .pu-bags input[readonly] { background: var(--field-auto); border-style: dashed; } .pu-bags tfoot td { white-space: nowrap; }
  .pu-each { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .pu-each span { display: flex; } .pu-each input[data-e="n"] { width: 52px; border-radius: 7px 0 0 7px; border-right: 0; background: var(--surface-2); } .pu-each input[data-e="k"] { width: 74px; border-radius: 0 7px 7px 0; }
  .pu-paper { background: var(--surface); border: 1px solid var(--line-strong); border-radius: 4px; padding: 26px 30px; max-width: 800px; font-size: 13px; display: flex; flex-direction: column; gap: 14px; }
  .pu-paper header, .pu-paper .two { display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; } .pu-paper header { border-bottom: 2px solid var(--head); padding-bottom: 10px; } .pu-paper small { display: block; color: var(--muted); font-size: 11.5px; } .pu-paper .co { font-size: 18px; color: var(--head); } .pu-paper h2 { font-size: 18px; color: var(--head); } .pu-paper .r { text-align: right; }
  .pu-paper .kv { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 2px 12px; font-size: 12.5px; } .pu-paper .kv span { color: var(--muted); } .pu-paper .tot { display: grid; grid-template-columns: max-content max-content; gap: 3px 24px; justify-content: end; text-align: right; } .pu-paper .wm { color: var(--bad); font-weight: 650; }
  .pu-paper footer { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 34px; } .pu-paper footer span { border-top: 1px solid var(--line-strong); padding-top: 4px; font-size: 11.5px; color: var(--muted); } .pu-paper .pu-eq { margin: 0; }
  @media (max-width: 1100px) { .pu-2 { grid-template-columns: minmax(0, 1fr); gap: 20px; } }
  @media (max-width: 600px) {
    .pu-bl { display: block; width: 116px; white-space: normal; }
    .pu-chain { display: block; } .pu-chain li { padding: 0 0 14px 28px; } .pu-chain li::before { left: 7px; right: auto; width: 2px; top: 4px; bottom: -4px; height: auto; } .pu-chain li:last-child::before { display: none; } .pu-chain li > i { top: 1px; }
    .pu-chg { grid-template-columns: minmax(0, 1fr); } .pu-chg dt { padding-bottom: 0; } .pu-chg dd { border-top: 0; padding-top: 2px; }
    .pu-row { grid-template-columns: minmax(0, 1fr) max-content; padding: 10px 12px; gap: 4px 10px; } .pu-row .a { grid-column: 1 / -1; } .pu-row .m { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; } .pu-row .v small { display: none; }
    .pu-out { grid-template-columns: repeat(2, minmax(0, 1fr)); } .pu-out.n { grid-template-columns: minmax(0, 1fr); }
    .pu-bags input[type="text"] { height: 40px; } .pu-bags .ck { min-height: 40px; } .pu-root li { grid-template-columns: 66px minmax(0, 1fr); } .pu-root .pill { grid-column: 2; justify-self: start; }
    .pu-paper { padding: 16px 14px; } .pu-paper .r { text-align: left; } .pu-paper footer { gap: 10px; } .pu-doc { min-height: 52px; }
  }
  @media print { .pu-pbar, .ph { display: none !important; } .pu-paper { border: 0; padding: 0; max-width: none; } }`;
  document.head.appendChild(st);
})();
