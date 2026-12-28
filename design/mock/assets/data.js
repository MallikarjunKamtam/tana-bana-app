/* Mock data for the Yemul Textiles screens. Every company, person, vehicle and bill number here is invented.
   One chain is kept consistent on all screens (the "hero" chain):
   Y-NOV26-14 yarn lot -> T-NOV26-09 twisted lot -> B-NOV26-031 beam -> R-NOV26-142 roll -> D-NOV26-019 dye lot
   -> cut, stitch, check -> P-DEC26-0231 bale -> invoice INV-1182.
   Code = stage letter + month + running number in that month. Y yarn lot, T twisted (TFO) lot, B beam, R roll, D dye lot, P packed bale. */
window.DB = {
  today: '26 Dec 2026', month: 'December 2026', company: 'Yemul Textiles',

  /* the parent (group) and its own sub-companies. More detail and the entries between them: assets/group.js.
     GSTIN and PAN are dummies. looms = count by type. holds = what this company keeps or does for the whole group. */
  group: { name: 'Yemul Textiles' },
  companies: [
    { id: 'c1', name: 'Yemul Industries', short: 'YI', gstin: '27DUMMY0001A1Z1', pan: 'DUMMY0001A', addr: 'Plot 14, MIDC Akkalkot Road, Solapur 413006', does: '40 jacquard powerlooms, warping, finishing, sales', looms: { JP: 40 }, nos: [1, 40], holds: ['yarn', 'finished', 'sales'], sellsOut: true, buysOut: true, gst: 'own', yarnAt: 'own', finAt: 'own' },
    { id: 'c2', name: 'Yemul Udyog', short: 'YU', gstin: '27DUMMY0002A1Z2', pan: 'DUMMY0002A', addr: 'Plot 22, MIDC Akkalkot Road, Solapur 413006', does: '8 dobby rapier looms', looms: { DR: 8 }, nos: [41, 48], holds: ['sales'], sellsOut: true, buysOut: true, gst: 'own', yarnAt: 'c1', finAt: 'c1' },
    { id: 'c3', name: 'Madhavi Udyog', short: 'MU', gstin: '27DUMMY0003A1Z3', pan: 'DUMMY0003A', addr: 'Shed 7, Chincholi MIDC, Solapur 413255', does: '4 jacquard rapier looms', looms: { JR: 4 }, nos: [49, 52], holds: [], sellsOut: false, buysOut: true, gst: 'own', yarnAt: 'c1', finAt: 'c1' },
  ],

  /* co = the sub-company that owns the unit. c1 has Units 1 to 3, c2 has Unit 4, c3 has Unit 5 */
  units: [
    { id: 'u1', co: 'c1', name: 'Unit 1 · Weaving', does: 'Goods inward, yarn store, 40 jacquard powerlooms, 2 shifts', staff: 52 },
    { id: 'u2', co: 'c1', name: 'Unit 2 · Warping', does: '3 warping machines, beam store', staff: 8 },
    { id: 'u3', co: 'c1', name: 'Unit 3 · Cutting, stitching, packing', does: 'Cutting, 28 sewing machines, checking, packing, finished stock', staff: 46 },
    { id: 'u4', co: 'c2', name: 'Unit 4 · Dobby rapier shed', does: 'Weaving, 8 dobby rapier looms, 2 shifts', staff: 11 },
    { id: 'u5', co: 'c3', name: 'Unit 5 · Jacquard rapier shed', does: 'Weaving, 4 jacquard rapier looms, 2 shifts', staff: 7 },
  ],

  loomTypes: { JP: 'Jacquard powerloom', DR: 'Dobby rapier', JR: 'Jacquard rapier' },
  /* 52 looms, each number used once in the group: 1-40 jacquard powerloom (Unit 1), 41-48 dobby rapier (Unit 4), 49-52 jacquard rapier (Unit 5).
     Looms 39 and 40 were moved from Unit 2 to Unit 1 on 1 Oct 2026 (see loomMoves).
     The board is shift A of 26 Dec at 12:10, so 310 minutes have passed. weaver = who has the loom in this shift.
     eff = running minutes / 310. mtrs = rpm x running minutes / (picks x 39.37), formula 12 in calc.js. */
  looms: (function () {
    const out = [], fill = (list) => { const m = {}; list.forEach(([v, a, b]) => { for (let i = a; i <= (b || a); i++) m[i] = v; }); return m; };
    const weaver = fill([['Shabbir Nadaf', 1, 2], ['Basavraj Koli', 3, 4], ['Ramesh Pawar', 5, 6], ['Mallesh Guntuk', 7, 8], ['Ambadas Yele', 9, 10], ['Mahesh Vanga', 11, 12], ['Sidram Gajul', 13, 14], ['Nagnath Birajdar', 15, 16],
      ['Irfan Pathan', 17, 18], ['Raju Dhotre', 19, 20], ['Gopal Rathod', 21, 22], ['Asha Dornal', 23, 25], ['Akash Waghmare', 26], ['Imran Shaikh', 27, 28], ['Tukaram Chavan', 29, 32], ['Kavita Sapar', 33], ['Srinivas Madur', 34, 36],
      ['Yallappa Kasbe', 37, 38], ['Nilesh Shinde', 39, 40], ['Narsing Bet', 41, 42], ['Devidas Kolhe', 43, 44], ['Sunil Ghodke', 45, 46], ['Devidas Kolhe', 47], ['Sunil Ghodke', 48], ['Arjun Sutar', 49, 50], ['Vishal Takle', 51], ['Arjun Sutar', 52]]);
    const product = fill([['NP-1421-300|Checks|40', 1, 2], ['JT-3060-500|Peacock|50', 3, 14], ['JT-3060-500P|Paisley|50', 15, 20], ['HT-1624-450|Dobby border|44', 21], ['BT-3060-450|Plain dobby|47', 22], ['HT-1624-450|Dobby border|44', 23], ['BT-2754-400|Plain dobby|44', 24],
      ['HT-1624-450|Dobby border|44', 25], ['BT-3060-450|Plain dobby|47', 26, 34], ['KHT-LOTUS|Lotus (KHT)|50', 35, 38], ['BT-2754-400|Plain dobby|44', 39, 40], ['BT-3060-450|Plain dobby|47', 41, 44], ['BT-2754-400|Plain dobby|44', 45, 46],
      ['HT-1624-450|Dobby border|44', 47], ['FT-1212-400|Plain dobby|44', 48], ['JT-3060-500P|Paisley|50', 49, 50], ['JT-3060-500P|Temple border|50', 51], ['JT-3060-500P|Paisley|50', 52]]);
    const stops = { 6: ['breakdown', 'Breakdown · shuttle box', 372], 13: ['beam', 'Beam change', 48], 17: ['breakdown', 'Breakdown · jacquard hook', 365], 22: ['knot', 'Knotting', 35], 29: ['idle', 'No beam', 610], 33: ['emp', 'Weaver went home sick', 240], 38: ['beam', 'Beam change', 20], 41: ['jobber', 'Waiting for jobber', 55] };
    const beams = { 9: 'B-DEC26-104', 22: 'B-DEC26-110', 24: 'B-DEC26-112', 27: 'B-NOV26-031', 29: '', 31: 'B-DEC26-118' };
    for (let i = 1; i <= 52; i++) {
      const type = i <= 40 ? 'JP' : i <= 48 ? 'DR' : 'JR', s = stops[i], [sku, design, ppi] = product[i].split('|');
      const rpm = type === 'JP' ? 150 + (i % 3) * 5 : type === 'DR' ? 230 + (i % 4) * 10 : 210 + (i % 3) * 10;
      /* the power cut 11:05 to 11:27 (22 min) is inside every stop longer than 65 min */
      const run = s ? Math.max(0, 310 - s[2] - (s[2] > 65 ? 0 : 22)) : 0, eff = s ? Math.round((run / 310) * 100) : 74 + ((i * 37) % 19);
      out.push({ no: i, unit: i <= 40 ? 'u1' : i <= 48 ? 'u4' : 'u5', co: i <= 40 ? 'c1' : i <= 48 ? 'c2' : 'c3', type, rpm,
        status: s ? s[0] : 'run', reason: s ? s[1] : '', stopMin: s ? s[2] : 0, eff,
        weaver: weaver[i], sku, design, beam: i in beams ? beams[i] : i % 5 === 0 ? 'B-NOV26-' + (100 + ((i * 7) % 60)) : 'B-DEC26-0' + (40 + ((i * 7) % 60)),
        beamLeft: i === 27 ? 13 : i === 29 ? 0 : i === 24 ? 77 : i === 31 ? 88 : 12 + ((i * 53) % 84), mtrs: Math.round((rpm * 310 * eff) / 100 / (Number(ppi) * 39.37)) });
    }
    return out;
  })(),

  /* a loom belongs to one unit at a time; a move keeps this history and old rolls keep the unit they were woven in */
  loomMoves: [
    { no: 39, from: 'u2', to: 'u1', date: '1 Oct 2026', by: 'Shrikant', why: 'Unit 2 became the warping shed' },
    { no: 40, from: 'u2', to: 'u1', date: '1 Oct 2026', by: 'Shrikant', why: 'Unit 2 became the warping shed' },
  ],

  employees: [
    { id: 'E-001', name: 'Shrikant', role: 'Super admin', job: 'Owner', unit: 'All units', shift: '-', pay: 'Salary' },
    { id: 'E-004', name: 'Meera Kulkarni', role: 'Admin', job: 'Accounts and admin', unit: 'All units', shift: 'General', pay: 'Salary' },
    { id: 'E-011', name: 'Prakash Yemul', role: 'Supervisor', job: 'Weaving supervisor', unit: 'Unit 1', shift: 'A', pay: 'Salary' },
    { id: 'E-012', name: 'Ganesh Kamble', role: 'Supervisor', job: 'Weaving supervisor', unit: 'Unit 1', shift: 'B', pay: 'Salary' },
    { id: 'E-021', name: 'Anil Dasari', role: 'Supervisor', job: 'Store and warping supervisor', unit: 'Unit 2', shift: 'General', pay: 'Salary' },
    { id: 'E-031', name: 'Sunita Jadhav', role: 'Supervisor', job: 'Finishing supervisor', unit: 'Unit 3', shift: 'General', pay: 'Salary' },
    { id: 'E-104', name: 'Imran Shaikh', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 27-28' },
    { id: 'E-107', name: 'Ramesh Pawar', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 5-6' },
    { id: 'E-112', name: 'Lakshmi Bolli', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 9-10' },
    { id: 'E-118', name: 'Sidram Gajul', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 13-14' },
    { id: 'E-141', name: 'Narsing Bet', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'A', pay: 'Per metre', machine: 'Looms 41-42' },
    { id: 'E-131', name: 'Dattatray Gaikwad', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 1', shift: 'A', pay: 'Salary', machine: 'Looms 1-20' },
    { id: 'E-135', name: 'Nagesh Konda', role: 'Employee', job: 'Knotter and beam gaiter', unit: 'Unit 1', shift: 'A', pay: 'Per beam' },
    { id: 'E-201', name: 'Shankar Mhetre', role: 'Employee', job: 'Warper', unit: 'Unit 2', shift: 'General', pay: 'Per metre', machine: 'Warping machine W-2' },
    { id: 'E-206', name: 'Balu Shinde', role: 'Employee', job: 'Store keeper', unit: 'Unit 1', shift: 'General', pay: 'Salary' },
    { id: 'E-301', name: 'Rekha Bhosale', role: 'Employee', job: 'Cutter', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-308', name: 'Savita More', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-07' },
    { id: 'E-314', name: 'Jyoti Kshirsagar', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-11' },
    { id: 'E-322', name: 'Farida Mulla', role: 'Employee', job: 'Checker and folder', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-329', name: 'Yusuf Patel', role: 'Employee', job: 'Packer', unit: 'Unit 3', shift: 'General', pay: 'Daily wage' },
    /* everyone else named on a screen. left = last day, not counted in the unit head counts above */
    { id: 'E-024', name: 'Ramdas Phadke', role: 'Supervisor', job: 'Weaving supervisor', unit: 'Unit 4', shift: 'General', pay: 'Salary' },
    { id: 'E-026', name: 'Shailesh Nandal', role: 'Supervisor', job: 'Weaving supervisor', unit: 'Unit 5', shift: 'General', pay: 'Salary' },
    { id: 'E-102', name: 'Shabbir Nadaf', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 1-2' },
    { id: 'E-103', name: 'Basavraj Koli', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 3-4' },
    { id: 'E-105', name: 'Mallesh Guntuk', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 7-8' },
    { id: 'E-106', name: 'Ambadas Yele', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 9-10' },
    { id: 'E-108', name: 'Mahesh Vanga', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 11-12' },
    { id: 'E-109', name: 'Nagnath Birajdar', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 15-16' },
    { id: 'E-110', name: 'Irfan Pathan', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 17-18' },
    { id: 'E-111', name: 'Raju Dhotre', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 19-20' },
    { id: 'E-113', name: 'Laxman Mane', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 21-22' },
    { id: 'E-122', name: 'Asha Dornal', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 23-25' },
    { id: 'E-114', name: 'Akash Waghmare', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Loom 26' },
    { id: 'E-126', name: 'Tukaram Chavan', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 29-32' },
    { id: 'E-115', name: 'Kavita Sapar', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 33-34' },
    { id: 'E-116', name: 'Srinivas Madur', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 35-36' },
    { id: 'E-117', name: 'Yallappa Kasbe', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 37-38' },
    { id: 'E-119', name: 'Nilesh Shinde', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'A', pay: 'Per metre', machine: 'Looms 39-40' },
    { id: 'E-120', name: 'Hanumant Jadhav', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 1-2' },
    { id: 'E-121', name: 'Ravi Chilveri', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 3-4' },
    { id: 'E-123', name: 'Siddharam Patil', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 5-6' },
    { id: 'E-124', name: 'Mohsin Tamboli', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 7-8' },
    { id: 'E-125', name: 'Yunus Bagali', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 11-12' },
    { id: 'E-127', name: 'Vitthal Sarvade', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 13-14' },
    { id: 'E-128', name: 'Amol Phule', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 15-16' },
    { id: 'E-129', name: 'Satish Nimbal', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 17-18' },
    { id: 'E-130', name: 'Revan Hiremath', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 19-20' },
    { id: 'E-156', name: 'Bharat Londhe', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 21-23' },
    { id: 'E-157', name: 'Kishor Ubale', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 24-25' },
    { id: 'E-158', name: 'Rafiq Bagwan', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 26-28' },
    { id: 'E-159', name: 'Anand Gaddam', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 29-32' },
    { id: 'E-160', name: 'Chetan Survase', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 33-34' },
    { id: 'E-161', name: 'Mahadev Thombre', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 35-37' },
    { id: 'E-162', name: 'Ganpat Yemul', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'B', pay: 'Per metre', machine: 'Looms 38-40' },
    { id: 'E-163', name: 'Gopal Rathod', role: 'Employee', job: 'Weaver, reliever', unit: 'Unit 1', shift: 'A', pay: 'Per metre' },
    { id: 'E-181', name: 'Suresh Adep', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 1', shift: 'A', pay: 'Salary', machine: 'Looms 21-40' },
    { id: 'E-182', name: 'Raghu Vadnal', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 1', shift: 'B', pay: 'Salary', machine: 'Looms 1-20' },
    { id: 'E-183', name: 'Iqbal Sayyad', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 1', shift: 'B', pay: 'Salary', machine: 'Looms 21-40' },
    { id: 'E-184', name: 'Prabhu Naik', role: 'Employee', job: 'Knotter and beam gaiter', unit: 'Unit 1', shift: 'B', pay: 'Per beam' },
    { id: 'E-185', name: 'Ashok Pol', role: 'Employee', job: 'Helper', unit: 'Unit 1', shift: 'A', pay: 'Daily wage', machine: 'Looms 1-14' },
    { id: 'E-186', name: 'Sanjay Kore', role: 'Employee', job: 'Helper', unit: 'Unit 1', shift: 'A', pay: 'Daily wage', machine: 'Looms 15-28' },
    { id: 'E-187', name: 'Maruti Ganje', role: 'Employee', job: 'Helper', unit: 'Unit 1', shift: 'A', pay: 'Daily wage', machine: 'Looms 29-40' },
    { id: 'E-188', name: 'Dilawar Attar', role: 'Employee', job: 'Helper', unit: 'Unit 1', shift: 'B', pay: 'Daily wage', machine: 'Looms 1-20' },
    { id: 'E-189', name: 'Nitin Salgar', role: 'Employee', job: 'Helper', unit: 'Unit 1', shift: 'B', pay: 'Daily wage', machine: 'Looms 21-40' },
    { id: 'E-202', name: 'Vithal Kore', role: 'Employee', job: 'Warper', unit: 'Unit 2', shift: 'General', pay: 'Per metre', machine: 'Warping machine W-1' },
    { id: 'E-203', name: 'Sachin Lavate', role: 'Employee', job: 'Warper', unit: 'Unit 2', shift: 'General', pay: 'Per metre' },
    { id: 'E-204', name: 'Mohan Gavade', role: 'Employee', job: 'Warper', unit: 'Unit 2', shift: 'General', pay: 'Per metre' },
    { id: 'E-205', name: 'Dnyaneshwar Shelke', role: 'Employee', job: 'Warper', unit: 'Unit 2', shift: 'General', pay: 'Per metre' },
    { id: 'E-227', name: 'Ravi Sutar', role: 'Employee', job: 'Helper', unit: 'Unit 2', shift: 'General', pay: 'Daily wage', left: '12 Dec 2026' },
    { id: 'E-142', name: 'Devidas Kolhe', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'A', pay: 'Per metre', machine: 'Looms 43-44' },
    { id: 'E-143', name: 'Sunil Ghodke', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'A', pay: 'Per metre', machine: 'Looms 45-46' },
    { id: 'E-144', name: 'Pandurang Bhise', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'A', pay: 'Per metre', machine: 'Looms 47-48' },
    { id: 'E-145', name: 'Santosh Lokhande', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'B', pay: 'Per metre', machine: 'Looms 41-42' },
    { id: 'E-146', name: 'Kiran Zade', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'B', pay: 'Per metre', machine: 'Looms 43-45' },
    { id: 'E-147', name: 'Firoz Mujawar', role: 'Employee', job: 'Weaver', unit: 'Unit 4', shift: 'B', pay: 'Per metre', machine: 'Looms 46-48' },
    { id: 'E-411', name: 'Maruti Halle', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 4', shift: 'A', pay: 'Salary', machine: 'Looms 41-48' },
    { id: 'E-412', name: 'Suraj Kendre', role: 'Employee', job: 'Helper', unit: 'Unit 4', shift: 'A', pay: 'Daily wage', machine: 'Looms 41-48' },
    { id: 'E-413', name: 'Namdev Kale', role: 'Employee', job: 'Helper', unit: 'Unit 4', shift: 'B', pay: 'Daily wage' },
    { id: 'E-151', name: 'Arjun Sutar', role: 'Employee', job: 'Weaver', unit: 'Unit 5', shift: 'A', pay: 'Per metre', machine: 'Looms 49-52' },
    { id: 'E-153', name: 'Vishal Takle', role: 'Employee', job: 'Weaver', unit: 'Unit 5', shift: 'A', pay: 'Per metre', machine: 'Loom 51' },
    { id: 'E-152', name: 'Umesh Tonpe', role: 'Employee', job: 'Weaver', unit: 'Unit 5', shift: 'B', pay: 'Per metre', machine: 'Looms 49-50' },
    { id: 'E-154', name: 'Dilip Raut', role: 'Employee', job: 'Weaver', unit: 'Unit 5', shift: 'B', pay: 'Per metre', machine: 'Looms 51-52' },
    { id: 'E-430', name: 'Stephen Dsouza', role: 'Employee', job: 'Jobber (loom fitter)', unit: 'Unit 5', shift: 'A', pay: 'Salary', machine: 'Looms 49-52' },
    { id: 'E-431', name: 'Kalavati Rathod', role: 'Employee', job: 'Helper', unit: 'Unit 5', shift: 'A', pay: 'Daily wage' },
    { id: 'E-302', name: 'Nanda Gaikwad', role: 'Employee', job: 'Cutter', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-303', name: 'Mangal Waghmare', role: 'Employee', job: 'Cutter', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-305', name: 'Kalpana Shinde', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-01' },
    { id: 'E-306', name: 'Manisha Pawar', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-04' },
    { id: 'E-316', name: 'Rupali Gore', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-14' },
    { id: 'E-317', name: 'Shabnam Shaikh', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-17' },
    { id: 'E-318', name: 'Pooja Kamble', role: 'Employee', job: 'Stitcher', unit: 'Unit 3', shift: 'General', pay: 'Day wage + piece rate', machine: 'Sewing machine S-27' },
    { id: 'E-323', name: 'Rupali Mane', role: 'Employee', job: 'Checker and folder', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-324', name: 'Shabana Inamdar', role: 'Employee', job: 'Checker and folder', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-325', name: 'Vaishali Thorat', role: 'Employee', job: 'Checker and folder', unit: 'Unit 3', shift: 'General', pay: 'Per piece' },
    { id: 'E-330', name: 'Sachin Dhotre', role: 'Employee', job: 'Packer', unit: 'Unit 3', shift: 'General', pay: 'Daily wage' },
    { id: 'E-155', name: 'Salim Attar', role: 'Employee', job: 'Weaver', unit: 'Unit 1', shift: 'C', pay: 'Per metre' },
  ],

  parties: {
    mills: ['Sri Lakshmi Spinners', 'Godavari Cotspin', 'Krishna Valley Yarns'],
    tfo: ['Balaji Twisters', 'Om Sai Doubling'],
    dyers: ['Rangoli Dye House', 'Indigo Process Works'],
    customers: ['Coastal Linen Traders', 'Deccan Hotel Supplies', 'Northstar Exports', 'Kaveri Home Textiles', 'Sahyadri Weaves'],
    transport: ['Shivneri Roadlines', 'Bhima Cargo', 'Own tempo'],
  },

  products: [
    { sku: 'BT-3060-450', name: 'Bath towel', size: '30 × 60 in', quality: '450 GSM', design: 'Plain dobby', loom: 'DR', wt: 520 },
    { sku: 'BT-2754-400', name: 'Bath towel', size: '27 × 54 in', quality: '400 GSM', design: 'Plain dobby', loom: 'DR', wt: 375 },
    { sku: 'JT-3060-500', name: 'Jacquard bath towel', size: '30 × 60 in', quality: '500 GSM', design: 'Peacock', loom: 'JP', wt: 580 },
    { sku: 'JT-3060-500P', name: 'Jacquard bath towel', size: '30 × 60 in', quality: '500 GSM', design: 'Paisley', loom: 'JR', wt: 580 },
    { sku: 'HT-1624-450', name: 'Hand towel', size: '16 × 24 in', quality: '450 GSM', design: 'Dobby border', loom: 'DR', wt: 112 },
    { sku: 'FT-1212-400', name: 'Face towel', size: '12 × 12 in', quality: '400 GSM', design: 'Plain dobby', loom: 'DR', wt: 37 },
    { sku: 'NP-1421-300', name: 'Napkin', size: '14 × 21 in', quality: '300 GSM', design: 'Checks', loom: 'JP', wt: 57 },
    { sku: 'KHT-LOTUS', name: 'Party design towel', size: '30 × 60 in', quality: '480 GSM', design: 'Lotus (Kaveri Home Textiles)', loom: 'JP', wt: 555 },
  ],

  /* yarn inward lots, newest first. bal = kg still in our store */
  yarnLots: [
    { code: 'Y-DEC26-05', date: '21 Dec 2026', time: '11:20', count: '20s carded', color: 'Grey', mill: 'Godavari Cotspin', bags: 80, kgBag: 50, kg: 4000, rate: 252, bill: 'GC/2231', at: 'Unit 1 gate', transport: 'Bhima Cargo', lr: '55120', truck: 'MH 13 DX 2290', tfo: true, freight: 5200, receiver: 'Balu Shinde', bal: 4000, status: 'In store' },
    { code: 'Y-DEC26-04', date: '18 Dec 2026', time: '16:05', count: '10s OE', color: 'Grey', mill: 'Krishna Valley Yarns', bags: 120, kgBag: 50, kg: 6000, rate: 164, bill: 'KV-9917', at: 'Unit 1 gate', transport: 'Shivneri Roadlines', lr: '88410', truck: 'MH 13 CU 7781', tfo: false, freight: 7800, receiver: 'Balu Shinde', bal: 4350, status: 'In use · weft' },
    { code: 'Y-DEC26-03', date: '12 Dec 2026', time: '10:10', count: '20s carded', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 100, kgBag: 50, kg: 5000, rate: 249, bill: 'SLS/4502', at: 'Unit 1 gate', transport: 'Shivneri Roadlines', lr: '88377', truck: 'MH 13 CU 4127', tfo: true, freight: 6500, receiver: 'Balu Shinde', bal: 2000, status: '3,000 kg at TFO' },
    { code: 'Y-DEC26-02', date: '6 Dec 2026', time: '09:40', count: '16s combed', color: 'Grey', mill: 'Godavari Cotspin', bags: 60, kgBag: 50, kg: 3000, rate: 286, bill: 'GC/2198', at: 'Mill godown', transport: 'Own tempo', lr: '-', truck: 'MH 13 AB 6045', tfo: true, freight: 1800, receiver: 'Anil Dasari', bal: 1200, status: '1,800 kg at TFO' },
    { code: 'Y-DEC26-01', date: '2 Dec 2026', time: '12:30', count: '2/40s dyed', color: 'Maroon', mill: 'Krishna Valley Yarns', bags: 20, kgBag: 30, kg: 600, rate: 412, bill: 'KV-9864', at: 'Unit 1 gate', transport: 'Bhima Cargo', lr: '54988', truck: 'MH 12 KQ 3310', tfo: false, freight: 900, receiver: 'Balu Shinde', bal: 410, status: 'In use · border' },
    { code: 'Y-NOV26-14', date: '12 Nov 2026', time: '10:40', count: '20s carded', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 100, kgBag: 50, kg: 5000, rate: 248, bill: 'SLS/4471', at: 'Unit 1 gate', transport: 'Shivneri Roadlines', lr: '88213', truck: 'MH 13 CU 4127', tfo: true, freight: 6500, receiver: 'Balu Shinde', bal: 0, status: 'Fully used' },
    { code: 'Y-NOV26-11', date: '8 Nov 2026', time: '15:15', count: '10s OE', color: 'Grey', mill: 'Krishna Valley Yarns', bags: 100, kgBag: 50, kg: 5000, rate: 162, bill: 'KV-9790', at: 'Unit 1 gate', transport: 'Shivneri Roadlines', lr: '88170', truck: 'MH 13 CU 7781', tfo: false, freight: 6500, receiver: 'Balu Shinde', bal: 0, status: 'Fully used' },
  ],

  /* TFO jobwork: yarn sent for doubling and twisting. net/loss filled when it comes back. */
  tfoLots: [
    { code: 'T-DEC26-04', from: 'Y-DEC26-03', dc: 'DC-338', date: '14 Dec 2026', party: 'Balaji Twisters', count: '20s → 2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 60, kg: 3000, tpi: 14, through: 'Own tempo', status: 'out', days: 12 },
    { code: 'T-DEC26-03', from: 'Y-DEC26-02', dc: 'DC-331', date: '8 Dec 2026', party: 'Om Sai Doubling', count: '16s → 2/16s', color: 'Grey', mill: 'Godavari Cotspin', bags: 36, kg: 1800, tpi: 12, through: 'Own tempo', status: 'part', days: 18, inDate: '20 Dec 2026', gross: 1228, cone: 38, bag: 12, net: 1178, sentForNet: 1200, loss: 22 },
    { code: 'T-NOV26-12', from: 'Y-NOV26-14', dc: 'DC-319', date: '19 Nov 2026', party: 'Balaji Twisters', count: '20s → 2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 40, kg: 2000, tpi: 14, through: 'Shivneri Roadlines', status: 'in', days: 8, inDate: '27 Nov 2026', gross: 2071, cone: 64, bag: 20, net: 1987, sentForNet: 2000, loss: 13 },
    { code: 'T-NOV26-09', from: 'Y-NOV26-14', dc: 'DC-311', date: '14 Nov 2026', party: 'Balaji Twisters', count: '20s → 2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 60, kg: 3000, tpi: 14, through: 'Own tempo', status: 'in', days: 7, inDate: '21 Nov 2026', gross: 3105, cone: 96, bag: 30, net: 2979, sentForNet: 3000, loss: 21 },
  ],

  beams: [
    { code: 'B-DEC26-118', from: 'T-NOV26-12', date: '22 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 410, bags: 8.2, loom: 31, mtrs: 2350, emp: 'Shankar Mhetre', kind: 'Pile', status: 'On loom' },
    { code: 'B-DEC26-112', from: 'T-NOV26-12', date: '19 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '27 × 54', kg: 385, bags: 7.7, loom: 24, mtrs: 2200, emp: 'Shankar Mhetre', kind: 'Pile', status: 'On loom' },
    { code: 'B-NOV26-031', from: 'T-NOV26-09', date: '23 Nov 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 420, bags: 8.4, loom: 27, mtrs: 2400, emp: 'Shankar Mhetre', kind: 'Pile', status: 'On loom · 310 m left' },
    { code: 'B-NOV26-028', from: 'T-NOV26-09', date: '22 Nov 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 184, bags: 3.7, loom: 27, mtrs: 2400, emp: 'Shankar Mhetre', kind: 'Ground', status: 'On loom' },
    /* the other beams of the same yarn lots, so that every lot adds up in assets/lot-acct.js. A ground beam is much lighter than a pile beam of the same length */
    { code: 'B-DEC26-115', from: 'T-NOV26-09', date: '21 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 418, bags: 8.4, sale: 'SO-0425', mtrs: 2400, emp: 'Shankar Mhetre', kind: 'Ground', status: 'Sold · delivered 22 Dec' },
    { code: 'B-DEC26-113', from: 'T-NOV26-09', date: '20 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 420, bags: 8.4, sale: 'SO-0425', mtrs: 2400, emp: 'Dnyaneshwar Shelke', kind: 'Pile', status: 'Sold · delivered 22 Dec' },
    { code: 'B-NOV26-029', from: 'T-NOV26-09', date: '22 Nov 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 229, bags: 4.6, loom: 28, mtrs: 1310, emp: 'Vithal Kore', kind: 'Pile', status: 'Finished' },
    { code: 'B-NOV26-030', from: 'T-NOV26-09', date: '22 Nov 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 101, bags: 2, loom: 28, mtrs: 1310, emp: 'Vithal Kore', kind: 'Ground', status: 'Finished' },
    { code: 'B-DEC26-091', from: 'T-DEC26-01', date: '13 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 420, bags: 8.4, loom: 33, mtrs: 2300, emp: 'Vithal Kore', kind: 'Pile', status: 'On loom' },
  ],

  /* stoppage reasons exactly as in the notebook; running + these = 100% of shift time */
  lossReasons: [
    { k: 'mseb', t: 'MSEB power cut', c: '#c2362c' }, { k: 'breakdown', t: 'Breakdown', c: '#e07b2e' }, { k: 'beam', t: 'Beam change', c: '#e9ac1c' },
    { k: 'emp', t: 'Employee absent', c: '#7a5fd0' }, { k: 'knot', t: 'Knotting', c: '#3f78d8' }, { k: 'jobber', t: 'Waiting for jobber', c: '#5a657f' },
  ],
  /* month so far, all looms: must add to 100 */
  effSplit: { run: 81.4, mseb: 5.2, breakdown: 3.1, beam: 2.6, emp: 1.9, knot: 3.8, jobber: 2.0 },

  rolls: [
    { code: 'R-DEC26-388', beam: 'B-DEC26-118', date: '25 Dec 2026', loom: 31, size: '30 × 60', quality: '450 GSM plain dobby', kg: 98, pcs: 188, mtrs: 290, weaver: 'Tukaram Chavan', dye: true, status: 'In grey store' },
    { code: 'R-DEC26-381', beam: 'B-DEC26-112', date: '24 Dec 2026', loom: 24, size: '27 × 54', quality: '400 GSM plain dobby', kg: 86, pcs: 228, mtrs: 316, weaver: 'Asha Dornal', dye: true, status: 'In grey store' },
    { code: 'R-DEC26-377', beam: 'B-DEC26-104', date: '24 Dec 2026', loom: 9, size: '30 × 60', quality: '500 GSM jacquard Peacock', kg: 104, pcs: 179, mtrs: 276, weaver: 'Lakshmi Bolli', dye: false, status: 'Yarn dyed · to cutting' },
    { code: 'R-NOV26-142', beam: 'B-NOV26-031', date: '26 Nov 2026', loom: 27, size: '30 × 60', quality: '450 GSM plain dobby', kg: 96, pcs: 184, mtrs: 284, weaver: 'Imran Shaikh', dye: true, status: 'Dyed and packed' },
  ],

  dyeLots: [
    { code: 'D-DEC26-027', memo: 'DM-229', date: '22 Dec 2026', party: 'Rangoli Dye House', quality: '450 GSM plain dobby', desc: 'Bath towel 30 × 60 grey rolls', kg: 482, pcs: 926, color: 'Sky blue', transport: 'Own tempo', status: 'out', days: 4 },
    { code: 'D-DEC26-024', memo: 'DM-224', date: '15 Dec 2026', party: 'Indigo Process Works', quality: '400 GSM plain dobby', desc: 'Bath towel 27 × 54 grey rolls', kg: 640, pcs: 1706, color: 'White (bleach)', transport: 'Own tempo', status: 'part', days: 11, inKg: 402, inPcs: 1080 },
    { code: 'D-NOV26-011', memo: 'DM-196', date: '25 Nov 2026', party: 'Rangoli Dye House', quality: '450 GSM dobby border', desc: 'Hand towel 16 × 24 grey rolls', kg: 310, pcs: 2760, color: 'Bottle green', transport: 'Own tempo', status: 'out', days: 31 },
    { code: 'D-NOV26-019', memo: 'DM-204', date: '28 Nov 2026', party: 'Rangoli Dye House', quality: '450 GSM plain dobby', desc: 'Bath towel 30 × 60 grey rolls', kg: 96, pcs: 184, color: 'Navy', transport: 'Own tempo', status: 'in', days: 5, inDate: '3 Dec 2026', inKg: 94.6, inPcs: 183 },
  ],

  /* finished towel stock (packed, in Unit 3 godown) */
  towelStock: [
    { sku: 'BT-3060-450', size: '30 × 60 in', quality: '450 GSM', design: 'Plain dobby', color: 'Navy', wt: 520, pcs: 8400, reserved: 3000 },
    { sku: 'BT-3060-450', size: '30 × 60 in', quality: '450 GSM', design: 'Plain dobby', color: 'White', wt: 520, pcs: 12600, reserved: 6000 },
    { sku: 'BT-3060-450', size: '30 × 60 in', quality: '450 GSM', design: 'Plain dobby', color: 'Sky blue', wt: 520, pcs: 2100, reserved: 2100 },
    { sku: 'BT-2754-400', size: '27 × 54 in', quality: '400 GSM', design: 'Plain dobby', color: 'White', wt: 375, pcs: 15300, reserved: 4000 },
    { sku: 'JT-3060-500', size: '30 × 60 in', quality: '500 GSM', design: 'Peacock', color: 'Maroon / gold', wt: 580, pcs: 3900, reserved: 1200 },
    { sku: 'JT-3060-500P', size: '30 × 60 in', quality: '500 GSM', design: 'Paisley', color: 'Teal', wt: 580, pcs: 640, reserved: 0 },
    { sku: 'HT-1624-450', size: '16 × 24 in', quality: '450 GSM', design: 'Dobby border', color: 'White', wt: 112, pcs: 28800, reserved: 12000 },
    { sku: 'HT-1624-450', size: '16 × 24 in', quality: '450 GSM', design: 'Dobby border', color: 'Bottle green', wt: 112, pcs: 0, reserved: 0 },
    { sku: 'FT-1212-400', size: '12 × 12 in', quality: '400 GSM', design: 'Plain dobby', color: 'White', wt: 37, pcs: 31200, reserved: 10000 },
    { sku: 'NP-1421-300', size: '14 × 21 in', quality: '300 GSM', design: 'Checks', color: 'Red / white', wt: 57, pcs: 5460, reserved: 0 },
  ],

  orders: [
    { no: 'SO-0418', date: '10 Dec 2026', customer: 'Deccan Hotel Supplies', item: 'Bath towel 30 × 60 · 450 GSM · White', qty: 6000, done: 3720, due: '28 Dec 2026', value: 1116000, status: 'warn' },
    { no: 'SO-0421', date: '14 Dec 2026', customer: 'Coastal Linen Traders', item: 'Hand towel 16 × 24 · 450 GSM · White', qty: 12000, done: 12000, due: '30 Dec 2026', value: 612000, status: 'ok' },
    { no: 'SO-0423', date: '16 Dec 2026', customer: 'Northstar Exports', item: 'Jacquard bath towel · Peacock', qty: 4000, done: 1200, due: '12 Jan 2027', value: 1040000, status: 'ok' },
    { no: 'SO-0425', date: '19 Dec 2026', customer: 'Sahyadri Weaves', item: 'Warp beam 2/20s · 2,400 m', qty: 6, done: 2, due: '2 Jan 2027', value: 594000, status: 'ok', unit: 'beams' },
    { no: 'JW-0052', date: '11 Dec 2026', customer: 'Kaveri Home Textiles', item: 'Party design towel · Lotus (their yarn)', qty: 5000, done: 2850, due: '5 Jan 2027', value: 210000, status: 'ok' },
  ],

  /* 26 working days of December so far: kg woven per day, the same as TB.ls.daily('dec'). The last day is today at the expected output */
  daily: [1237, 1267, 1294, 1236, 1240, 1138, 1228, 1250, 1242, 1242, 1279, 1278, 1157, 1289, 1312, 1290, 1274, 1288, 1325, 1118, 1290, 1228, 1243, 1264, 1235, 1284],
  /* last 6 months */
  months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec*'],
  mWoven: [29350, 30530, 28540, 31770, 32480, 32528],
  mEff: [78.2, 79.6, 77.9, 80.8, 82.1, 81.4],
  mSales: [11390000, 11840000, 11070000, 12320000, 12600000, 12105476],
};
