# System design: textile operations portal

Status: draft 5, 27 Dec 2026. Working name `tana-bana-app`. The product name and the domain are not final, so no product name is used in code.

This file is the single design reference for building the product. It was written from the clickable mock (about 45 screens) and the owner's decisions. Where the mock used sample numbers, this file calls them "sample default": they are settings, not fixed rules.

## Contents

1. [Purpose and scope](#1-purpose-and-scope)
2. [Design principles](#2-design-principles)
3. [Users and roles](#3-users-and-roles)
4. [Company model](#4-company-model)
5. [Modules and business types](#5-modules-and-business-types)
6. [Material flow, lot codes and trace](#6-material-flow-lot-codes-and-trace)
7. [Functional design by area](#7-functional-design-by-area)
8. [Rules and settings](#8-rules-and-settings)
9. [Formulas](#9-formulas)
10. [Money rules](#10-money-rules)
11. [Stock rules](#11-stock-rules)
12. [Numbering of papers](#12-numbering-of-papers)
13. [WhatsApp summary](#13-whatsapp-summary)
14. [Languages](#14-languages)
15. [Architecture](#15-architecture)
16. [Data model](#16-data-model)
17. [API](#17-api)
18. [Login, permissions and audit](#18-login-permissions-and-audit)
19. [Background jobs](#19-background-jobs)
20. [Files, print and codes to scan](#20-files-print-and-codes-to-scan)
21. [Phone and weak network](#21-phone-and-weak-network)
22. [Security, hosting and backup](#22-security-hosting-and-backup)
23. [Testing](#23-testing)
24. [Build phases](#24-build-phases)
25. [Open questions](#25-open-questions)

## 1. Purpose and scope

A web portal for textile mills to run daily operations: buying, stores, jobwork, production, stock, sales, people and reports, with every lot traceable from raw yarn to the dispatched bale.

The first user is a terry towel business with several firms under one owner. The product is built for many textile companies, not one mill. A company says at registration what it does (weaving only, warping only, TFO, dyeing, made-ups, trading) and gets only the parts it needs.

In scope:

- Records of material and work at every step, with quantities in kg, metres and pieces.
- Lot codes and a trace screen that goes both ways.
- Jobwork sent out and jobwork done for other parties, with balance, loss and control.
- Finished stock, orders, dispatch, returns, credit and debit notes.
- Employees, attendance, piece-rate wages, advances, targets and performance.
- A parent with several companies: one view of all, sale, jobwork and material loans between them.
- Reports, a monthly report, WhatsApp summary, documents.
- English plus Hindi, Marathi, Tamil and Telugu for static text.

Out of scope for now:

- Legal accounts, GST returns and e-invoice. The accountant keeps the books per GSTIN. The portal gives a management view and the papers.
- Payroll law filings (PF, ESI).
- Loom sensors. The data model leaves room for them.
- A native mobile app. The phone uses the web app as a PWA.

## 2. Design principles

1. **Settings, not fixed rules.** Every limit, rate, tolerance, approver and shift pattern is a setting that an admin or the super admin edits. Code holds no mill numbers. Each setting has a sample default.
2. **Rules have a start date.** A changed rule counts from its "valid from" date and for new records only. Old records keep the rule they were made under.
3. **Nothing is deleted.** A wrong entry is cancelled with a reason and stays. Stock and money move only through append-only ledgers.
4. **Enter, approve, lock.** A supervisor enters, an admin approves, the entry locks. A later change needs a reason and keeps the old and new value.
5. **The lot code never changes.** Returns, claims, loans and moves between own companies are steps on the same code.
6. **Every record carries its company and unit.** Loom numbers and lot codes are unique in the whole group.
7. **Weigh and count, never assume.** A bag is never taken as a standard weight. Tare is weighed. A missing piece is never written off quietly.
8. **Supervisors never see rupees.** Money columns are removed on the server, not hidden in the browser.
9. **Formulas are shown.** Where a screen shows an expected number, it shows the formula and the numbers that went in.
10. **Modules follow what the company does.** A module that is off keeps its data but takes no new entries.

## 3. Users and roles

Four base roles. Job roles such as store keeper, jobwork clerk or dye master are the same permission model with a narrower set of areas.

| Role        | What it does                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------ |
| Super admin | Sees and changes everything. Sets roles, modules, standards. Can unlock any approved entry.      |
| Admin       | Approves entries, sees rupee values, runs wages and reports. Cannot change roles.                |
| Supervisor  | Enters production for own unit and shift and sends it for approval. Sees quantities, not rupees. |
| Employee    | Phone only: own tasks, own output, attendance, own advance, floor entries where allowed.         |

Permission level per area is one of `none`, `view`, `enter`, `approve` (approve includes enter and view).

| Area                    | Super admin | Admin           | Supervisor                    | Employee            |
| ----------------------- | ----------- | --------------- | ----------------------------- | ------------------- |
| Goods inward            | approve     | approve         | enter, no rupees              | none                |
| Jobwork                 | approve     | approve         | enter, no rupees              | none                |
| Warping                 | approve     | approve         | enter                         | enter own beams     |
| Weaving entry           | approve     | approve         | enter own unit and shift      | view own looms      |
| Finishing               | approve     | approve         | enter                         | enter own pieces    |
| Stock                   | approve     | approve         | view, no rupees               | none                |
| Sales and dispatch      | approve     | approve         | none                          | none                |
| Employees and wages     | approve     | approve         | view attendance only          | view own            |
| Advances                | any amount  | up to the limit | recommend, sees no amounts    | asks from the phone |
| Targets and tasks       | approve     | enter           | enter tasks only              | view own tasks      |
| Reports                 | view all    | view all        | view own unit, no rupees      | none                |
| WhatsApp on demand      | yes         | own companies   | optional, own unit, no rupees | no                  |
| Setup                   | enter       | enter           | view                          | none                |
| Users, roles and module | enter       | none            | none                          | none                |

Scope is per person: a list of companies and units the person may open. A supervisor always keeps the own unit. Extra switches per person: WhatsApp on demand, WhatsApp schedules.

## 4. Company model

```
tenant (the account; the parent, a brand name, makes no bills)
  company (a legal firm: name, short name, GSTIN, PAN, address)
    unit (a shed, a godown, a finishing floor)
      machine (loom, warping, sewing, TFO, dyeing, printing, embroidery machine)
```

- A single company is a tenant with one company. It can become a group later; it becomes the first company.
- A unit belongs to one company. A loom is in one unit at a time and keeps its move history. Old rolls keep the unit they were woven in.
- A loom moved to another company is a sale or hire of an asset with its own paper. The loom keeps its number and history.
- Per company settings: sells to outside buyers, buys from outside suppliers, which GSTIN it bills under (own, the parent's, another company's), where its yarn store and finished stock sit (own or at another company). Chains are not allowed.
- A company with open loans or entries cannot be removed.

Shared or per company:

| Item                                            | Rule                                                     |
| ----------------------------------------------- | -------------------------------------------------------- |
| Buyers and suppliers, products, employees       | "One list for all" is a yes or no choice at registration |
| Party balance and account                       | Per company, also when the party list is shared          |
| GSTIN, bills, challans, notes                   | Per company. The paper carries the firm that made it     |
| Paper numbers (inward, invoice, challan, notes) | Per company, see section 12                              |
| Stock ownership                                 | Per company. The place can be another company's store    |
| Lot codes, loom numbers                         | One series for the whole tenant                          |
| Jobwork control rules                           | One set for the tenant, with overrides                   |
| Stock planning rules                            | Each company sets its own                                |

Company switcher: `All companies`, `My companies`, or one company. Hidden when the person may open fewer than two. A two-sided entry (between own companies) shows when either side is selected. The menu and the unit list follow the selected company.

GST logic between own companies (confirm with the accountant): same GSTIN means a delivery challan and no tax. Different GSTIN means a tax invoice for a sale and a jobwork challan for jobwork.

## 5. Modules and business types

At registration the company answers, for each process, one of `own` (own unit), `out` (sent out on jobwork) or `no` (not done), plus "also for other parties".

Processes: TFO and doubling, warping, sizing, weaving, dyeing and bleaching, printing, embroidery, cutting, stitching, checking and folding, packing. Cutting, checking and packing cannot be sent out.

Other answers: what is traded (yarn, grey fabric, finished goods, other), what is sold (finished products, warp beams, yarn, grey fabric), where raw material comes from (local purchase, import, party gives the material), units, loom counts per type and unit, other machines, people modules, starting logins.

Loom types: plain powerloom, dobby powerloom, jacquard powerloom, rapier dobby, rapier jacquard, air jet, water jet, other.

Business type presets (ready sets of answers): composite mill, weaving unit, rapier weaving on jobwork, air jet weaving unit, warping unit, TFO and doubling unit, process house, stitching and made-ups unit, trader.

Module catalogue:

| Group            | Module                           | On when                                           |
| ---------------- | -------------------------------- | ------------------------------------------------- |
| Always on        | Home dashboard                   | always                                            |
| Always on        | Company and units                | always                                            |
| Always on        | Users and roles, languages       | always                                            |
| Always on        | Buyers and suppliers (parties)   | always                                            |
| Always on        | Products and items               | always                                            |
| Always on        | Lot codes and trace              | always                                            |
| Always on        | Reports                          | always                                            |
| Group            | Group and sub-companies          | the tenant has more than one company              |
| Buying and stock | Goods inward, returns, documents | the company buys material                         |
| Buying and stock | Import purchase                  | raw material includes import                      |
| Buying and stock | Yarn stock                       | buys yarn to twist, warp, weave or sell           |
| Buying and stock | Packing and spares               | runs machines in own unit                         |
| Buying and stock | Trading                          | the company trades something                      |
| Jobwork          | TFO, warping, sizing sent out    | that process is `out`                             |
| Jobwork          | Weaving, dyeing, stitching out   | that process is `out`                             |
| Jobwork          | Printing, embroidery sent out    | that process is `out`                             |
| Jobwork          | Work for other parties           | an own process is also done for other parties     |
| Jobwork          | Jobwork balance and control      | any process is `out`, or work is done for parties |
| Production       | TFO in own unit                  | TFO is `own`                                      |
| Production       | Warping, sizing                  | that process is `own`                             |
| Production       | Looms and weaving                | weaving is `own`                                  |
| Production       | Fabric rolls                     | weaving is done, or the company cuts fabric       |
| Production       | Dyeing in own unit               | dyeing is `own`                                   |
| Production       | Printing, embroidery in own unit | that process is `own`                             |
| Production       | Cutting to packing               | any of cut, stitch, check, pack is `own`          |
| Stock and sales  | Finished goods stock, planning   | the company stitches or packs                     |
| Stock and sales  | Orders and dispatch              | the company sells or trades                       |
| People           | Employees and attendance         | chosen                                            |
| People           | Piece-rate wages                 | chosen, needs employees                           |
| People           | Tasks and targets, performance   | chosen, needs employees                           |
| People           | Floor entry on the phone         | chosen, needs employees and an own process        |

Rules:

- A module turned off keeps its data. Nothing new can be entered. The switch is locked while the module has open work.
- Moving a process from `out` to `own` is always allowed. The jobwork screen stays on, "closing", until its lots return.
- A loom type with shift entries cannot be removed.
- Every change of modules keeps when, who, what and why.
- A process that is `no` counts zero loss in every formula.

Not in the mock yet, to be designed when needed: sizing, trading, own TFO, own dye house, printing and embroidery (own unit or sent out), and weaving, warping and stitching sent out.

## 6. Material flow, lot codes and trace

### 6.1 Flow

```
Yarn inward ─► (TFO) ─► Warping ─► Weaving ─► Roll ─► (Dyeing) ─► (Printing) ─► Cutting ─► Stitching ─► (Embroidery) ─► Checking ─► Packing ─► Dispatch
   Y lot       T lot     B beam    loom run   R roll    D lot       PR lot                                 EM lot                      P bale     invoice
```

Steps in brackets can be outside (jobwork), inside, or not done.

Printing and embroidery are steps of the product's route, not of every product. The route says where they sit: printing on the roll or on cut pieces, embroidery on cut or stitched pieces. Cutting, stitching and checking carry the code of the lot they got.

### 6.2 Lot code

Format: stage letter, month as a word with the year, running number in that month. `R-NOV26-142` reads "roll, November 2026, number 142". The month is a word so nobody reads it as a date.

| Lot            | Letter | Example        | Made when                                    |
| -------------- | ------ | -------------- | -------------------------------------------- |
| Yarn lot       | Y      | `Y-DEC26-05`   | goods inward is saved                        |
| Twisted lot    | T      | `T-DEC26-04`   | the TFO delivery is written                  |
| Beam           | B      | `B-NOV26-031`  | the beam is saved (pile and ground share it) |
| Roll           | R      | `R-NOV26-142`  | the roll is doffed                           |
| Dye lot        | D      | `D-NOV26-019`  | rolls are sent to dyeing                     |
| Print lot      | PR     | `PR-DEC26-07`  | goods are sent to printing                   |
| Embroidery lot | EM     | `EM-DEC26-12`  | pieces are sent to embroidery                |
| Bale           | P      | `P-DEC26-0231` | the bale is packed                           |
| Party's yarn   | PY     | `PY-DEC26-01`  | party material is received                   |
| Trading lot    | L      | planned        | a traded lot is bought                       |

`PR` and `EM` are proposed letters (`P` is the bale, `E` is the employee id). The format is a setting per tenant (prefix, month style, digits). The series is one per tenant, not per company.

### 6.3 Links

| From                                 | To             | Notes                                                                     |
| ------------------------------------ | -------------- | ------------------------------------------------------------------------- |
| Y lot                                | T lot          | One Y lot per T lot. A T lot can come back in parts                       |
| T lot, or a dyed Y lot               | Beam           | One twisted lot per beam in the mock. Mixing is an open question          |
| Pile beam + ground beam + weft Y lot | Loom run       | With knotter, weavers, shifts, stoppages and spec samples                 |
| Loom run                             | Roll           | One loom, several shifts and weavers. Keeps the unit it was woven in      |
| Rolls                                | Dye lot        | Several rolls per lot. Yarn-dyed and party rolls skip dyeing              |
| Dye lot or roll                      | Finishing      | Cutting, stitching, checking carry the code, with person and machine      |
| Dye lot or roll                      | Print lot      | Only when the route has printing. In the roll or as cut pieces            |
| Cut or stitched pieces               | Embroidery lot | Only when the route has embroidery. The lot groups what was sent together |
| Up to two rolls or lots              | Bale           | Mixing in a bale is an open question                                      |
| Bales, beams or yarn lots            | Invoice        | Every dispatch line carries the codes that left                           |
| Invoice or bale                      | Buyer case     | Links back to a claim on the dyer, twister or supplier                    |

A sale, a jobwork or a loan between own companies attaches to the same code as an extra step. Two companies can own parts of one lot.

### 6.4 Trace screen

Type or scan a code. Views: whole journey, back to raw yarn, forward to customer. Each step shows stage, code, date and time, place, person and role, facts, remark and a warning flag. Extra cards: the stage by stage account with yarn left and why (section 6.5), what else is inside (pile beam, ground beam, weft lot), weight along the way, expected against actual, everything made from this yarn lot, related documents. Output: print, PDF, Excel.

A code of a company the user may not open shows only: "This code belongs to a company you cannot open."

### 6.5 Stage by stage account (end to end)

The trace does not only list the steps. For the traced batch it accounts for every kg, metre and piece at every stage: how much went in, what was done, how much came out, how much was lost, how much is still there and why.

One row per stage the batch passed, in route order (yarn store, TFO, twisted yarn, warping, weaving, dyeing, printing, cutting, stitching, embroidery, checking, packing, dispatch):

| Column        | Content                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------ |
| Went in       | Quantity in the unit of that stage (kg, metres, pieces), with counts of bags, beams, rolls |
| Came out good | Quantity passed to the next stage                                                          |
| Loss          | Loss, waste, seconds or rejects, against the standard and the limit of that stage          |
| Other         | Returned, sold, lent, given for party work                                                 |
| Still here    | Not yet moved on, with the reason, days waiting and what happens next                      |
| Unexplained   | What is needed to close the row. Red when not zero above the tolerance                     |
| What was done | The entries of the stage: code, date, place or party, people, machine or loom, shifts      |
| Days          | Days spent in the stage                                                                    |

Rules:

- Every row must close: in = out good + loss + other + still here + unexplained.
- Units change between stages (kg to metres to pieces). The row shows the conversion used, with its formula number.
- Summary on top: from N kg of yarn, N m woven, N pieces cut, N good pieces packed, N dispatched; what is still inside the mill and where; total loss against the standard yield (formulas 18 to 20).
- It works from any code. From a yarn lot it runs forward over everything made from it. From a roll, dye lot or bale it shows the share of that item at every earlier stage and what happened after it. Where a stage also held other batches (a dye lot of several rolls, a bale of two rolls), the share is worked out from the link quantities and said clearly.
- Supervisors see quantities, not values.

**Yarn left and why.** The first stages of the account, per yarn lot behind the code:

- Left = not yet fabric: in the store (full, opened and light bags), on hold, at the TFO party, twisted and waiting for warping, on beams on the rack, on beams on a loom (metres left turned into kg), lent to another own company.
- Gone: woven into fabric, loss per step against standard and limit, returned to the supplier, sold, stock count difference, unexplained.
- Every "left" line has a reason. Most come from the data: waiting to come back from TFO with its due date, waiting for a warping slot, beam on loom N with metres left, beam on the rack with no loom planned, on hold under a claim, too little for a beam, order finished and no plan for this count and colour, kept for an order, lent until a date.
- A leftover older than a set number of days with no reason from the data asks for a written one: a reason from a list plus a remark, by the store keeper or an admin.
- Should-use check: from the good pieces made out of the lot, formula 19 gives the yarn that should have been used. Shown: should use, actual, difference, and the step that explains it.
- Advice per lot: use first (oldest lot of this count), can make about N towels of a product (formula 18), or sell, return, lend.

Technical: the account is not stored. It is a query over the stock ledger (moves by kind per lot and place), the lot links (with quantities) and the process entries. For this to work every move has a kind (issue, receive, loss, waste, seconds, reject, return, sale, loan, count difference) and every link carries the quantity that passed.

## 7. Functional design by area

Each block lists the records, their main fields, states and hard checks. Field lists are the starting point for the table and form of that record.

### 7.1 Overview

**Home.** Tiles for woven, efficiency, packed, dispatched and sales, yarn in store, material at jobworkers. Material pipeline in kg by stage. Woven per day. "Needs your attention" list, most urgent first. Loom time split to 100%. Orders due soon. A supervisor sees the own unit without rupees. An empty tenant sees start steps (units and machines, parties, products, employees, first entry).

**Group view** (super admin). Companies, compare, who owes whom, structure. Group total is all companies added, less sales between them. Dues between own companies can be set off both ways. Material loans are in no rupee total. It is a management view, not the legal accounts.

**Yield calculator.** The 20 formulas with live inputs, and the standards (section 8).

### 7.2 Buying and stores

**Goods inward.** Three kinds: yarn, packing material, spare parts.

- Yarn header: serial number, lot code (auto), date, firm on the bill, count, colour, mill, eligible for TFO, bill number, rate per kg, freight, who pays the freight, direct or through an agent, delivery taken at, transport, L.R., truck, receiver.
- Bag lines, one per bag size: bags, bill kg per bag, cones, gross, tare, net. Option to weigh each bag.
- Totals: came, rejected, goes into store, short on the bill, bill amount, to claim back, to pay the mill, agent commission, landed cost.
- Landed cost per kg = bill rate + our freight per kg + our agent cost per kg.
- Checks: rejected cannot be more than what came. Rejected bags never enter stock. One printed tag per bag kept.
- Import adds bill of entry, port, duty and landed rate.
- Serial numbers run inside each company. The bill must carry that company's name and GSTIN.

**Suppliers.** One list of everyone the company buys from or pays. Kinds: yarn, packing, spares, TFO jobwork, dyeing jobwork, transport, other. Each own company has its own account with a supplier. Profile: terms, direct or via agent, rate history, last receipts, short weight and complaints, dues by date, where this supplier's lots are now.

**Returns and notes (buying side).** Reject at inward (send back on the same truck, keep on hold, keep for a discount), return later (return challan, claim for the used part), debit and credit notes, freight. Note reasons: goods returned, short weight, quality discount, rate difference, rate increase, extra freight, interest, loss at jobworker. A claim stays inside "what we owe" until the note is set off in a payment. A supplier's debit note counts only after it is accepted.

**Yarn stock.** By lot: received, went out, balance, bags left, "can make" (towels, km). States: in store, in use, part at TFO, slow moving, fully used, on hold. Twisted yarn by lot with days waiting. Bags by size, opened bags, light bags. Days of cover. Movement ledger. Yarn at a jobworker is not counted in the store.

**Packing and spares.** Item, spec, unit, stock, minimum, last rate, supplier, where used. Reorder flag from the minimum. A spare leaves the cupboard only against a loom or machine, and links to the breakdown if the loom is stopped. Each company keeps its own cupboard.

### 7.3 Jobwork

**Sent out (TFO, dyeing, printing, embroidery; later warping, sizing, weaving, stitching).** One pattern for all:

- Send: source lots, delivery challan number, party, quantity (kg, bags, or kg and pieces), rate, expected charge, expected return date, loss limit taken from the rules, e-way bill, transport.
- Receive, possibly in parts: gross, tare parts (paper cones, empty bags), net, pieces, shortage, quality check (shade check for dyeing), charge, receiver.
- Net = gross − tare. Loss = sent − net. Loss value = loss kg × yarn rate. Charge = net kg × rate. Balance = sent − received − booked loss.
- Save is blocked when the quantity is more than the lot balance, when the lot is on hold, or when the party is marked "stop and check".
- Loss badge: amber over 80% of the limit, red over the limit.
- Dyeing: only rolls marked eligible can go. Every missing piece is counted.

Printing and embroidery use the same send and receive pattern, with these additions:

- Goods go as rolls (kg and metres) or as pieces. On return the count is in pieces.
- The send carries the design: design number, artwork file, place and size on the towel, colours, and stitch count (embroidery) or print method and number of screens (printing).
- Rate basis is a setting per party, process and design: per piece, per 1,000 stitches, per colour or screen, per metre or per kg. One-time charges (screen making, design punching) are recorded apart from the piece charge.
- Thread, backing, ink or colour comes from the jobworker or from us. Ours is issued on the same challan and is part of the material balance of that party.
- A sample is approved before the bulk lot is sent: photo, approver, date. A bulk send without an approved sample asks for a reason.
- Receive: good + rework + seconds + rejected + short = pieces sent. Defect reasons are a list per process (design out of place, wrong colour, thread break, puckering, stain, print out of register, colour bleeds).
- There is no weight loss rule. The limits are on rejected and short pieces, in % of pieces sent.
- A buyer's logo or artwork is locked to that buyer, like a party design.
- Screens, frames and design files given to the party are returnables.

**Jobwork balance.** Per party: opening + sent − received − loss = balance, of it unexplained, oldest lot, average loss against the limit, bill, holds, payable now. Age buckets. Party statement. Warning at the agreed return date and again later.

**Jobwork control.**

- Material balance: sent = good + damaged + waste + allowed loss + unexplained. A missing piece is always unexplained, also when total kg is inside the loss limit.
- Flags: loss, damage, late, theft. States: to act on, claim running, closed. A flag closes only when the right person accepts the lot or closes the case.
- Receiving check at the gate, on the phone, before goods go inside: weigh and count on our scale, damage count, swatch match, tests, photos, outcome.
- Outcomes: accept, rework at their cost, downgrade to seconds, reject, claim with debit note, hold payment.
- Cases (shortage and theft): evidence, steps, recovery ledger, hold and release. A case is a question, not a verdict.
- Returnables (cones, bags, roll covers, beams, crates): with them = opening + sent − back.
- Stock check at the party: count per lot, signed by both sides.
- Party score out of 100 from loss, on-time, damage and clean record.
- Limits and rules tab: see section 8.

**Work for other parties.** Party order, design, item, whose yarn, progress, due date, charge. A party design is locked: it cannot run for another order and its pieces cannot go into own stock. Party yarn is kept apart with its own code series and is never counted in own stock or its value. Deliveries and charge bills.

### 7.4 Production

**Warping.** Beam code, kind (pile or ground), twisted lot, count, colour, kg, bags, size, metres, number of ends, machine, warper, start and end time, loom, beam is for (own loom or sale). Yarn is issued by bag line. Check with formula 6; a difference above the tolerance asks to check ends, weight or the metre counter before saving. States: on rack, gaiting, on loom (metres left), sold.

**Loom floor.** One tile per loom, one block per unit. Views: status, efficiency, beam left, spec. Loom panel: product, weaver, beams, metres and pieces so far, towels across, stoppages today, 7-day trend, time the pile beam runs out. Source is the supervisor's stoppage entries.

**Loom allocation.** Which weaver runs which looms per shift. One loom has one weaver at a time (a shared loom is recorded on the shift sheet). Rules per loom type and design: normal looms, most looms, efficiency points lost per extra loom. Personal override (for today, this week, always). Week pattern, weekly off, shift change-over. This list feeds the weaving entry, the phone target, the pay sheet and the trace.

**Loom spec control.** A sample per running loom per shift: weight of 5 pieces, length, width, picks per inch. States: in tolerance, near the limit, out of tolerance, no sample this shift, loom stopped. Nobody types over the running spec. The only way is a change order: loom, change, reason, when it starts, asked by; approved by admin or super admin; done at the first good sample. "Yarn given away" = average weight above standard × pieces.

**Weaving entry.** One shift sheet per supervisor, one block per weaver, one row per loom.

- Row: loom, weaver, beam, product and towels across, metres, pieces, running minutes, minutes lost per stop reason, efficiency, remarks.
- Stop reasons (a list per tenant; sample default): power cut, breakdown, beam change, employee absent, knotting, waiting for jobber.
- Hard check: running minutes + lost minutes = shift minutes. A row that does not add up must be fixed before sending.
- The sheet can be sent only after the shift ends.
- Pieces = metres ÷ piece length, rounded down, × towels across.
- Doff a roll: roll code, loom, beam, metres (sum of shifts since the last doff), pieces, weight. Shows expected kg and pieces.
- Flow: draft, sent for approval, approved and locked.

**Printing and embroidery in own unit.** Entry per machine and shift: lot code, design, operator, pieces done, rework, rejects. Thread and ink are issued from the store against the lot. The same sample approval and defect reasons as for jobwork.

**Fabric rolls.** Code, loom, weavers, shifts, size, quality, metres, weight, pieces, eligible for dyeing, grade and defect points per 100 m, rack, state (in grey store, at dyeing, on hold, yarn dyed, party jobwork, dyed and packed), days waiting.

**Cutting to packing.** A board with one column per step of the product's route, printing and embroidery included when the route has them; a card moves when the next step is saved.

- Cutting: lot code, roll, cutter, pieces, waste kg.
- Stitching: lot code, employee, machine, pieces, rate, amount, rejects.
- Checking: good + seconds + rejected = quantity checked. Defect reason list.
- Packing: bale code, product, pieces per bale, from lot 1 and lot 2, gross weight, packing material used, packer, rack. Bale states: filling, in stock, dispatched.
- Stitching defects: supervisor proposes a wage cut, the stitcher sees it and may disagree, admin approves (section 10).

### 7.5 Stock and sales

**Towel stock.** By SKU: pieces and bales, reserved, free (pieces − reserved), kg, oldest bale. Bale list with rack and state (free, reserved for order, dispatched). Loose stock on shelves. Stock lying with another own company. Returned goods stay out of stock until the credit note is approved.

**Stock planning.** SKU = product, size, colour, quality. Stock lasts = (stock − promised) ÷ sale a day. States: low, watch, healthy, high, dead. Advice per SKU: order today, speed up, keep pace, hold, slow down, stop making. Material watch: usable now, on the way, use a day, order-by date, which SKUs depend on it. Pace board is what-if only.

**Orders and dispatch.** Order kinds: towels in bulk, warp beams, yarn, jobwork charges. Order: number, customer, item, ready and ordered quantity, due date, value, state (in making, at risk, ready to dispatch). Plan: pieces still to make, yarn needed, loom days. Dispatch: firm on the invoice, invoice number, customer, order, item, quantity, rate, GST split, freight, transport, truck, e-way bill, and the scanned codes that leave. Output: invoice and gate pass.

**Order enquiry check.** Before an order is accepted: can it be made and packed by the wanted date, from stock and own capacity, and how much must go out on jobwork. Full design in section 7.10.

**Buyer returns and notes.** Inspection per bale: back = good + rework + seconds + scrap. Rework kinds. Credit and debit notes with the party at fault. Cause links the case to the lot codes.

**Buyers.** Kinds, terms, credit limit (only warns today), what they owe, overdue buckets, open orders and returns.

### 7.6 Between own companies

**Sale and jobwork.** One entry makes both sides: a sale here is a purchase there.

- Sale steps: order, price, tax invoice or delivery challan, delivery, stock moved, payment.
- Jobwork steps: order, challan out, at work, received back, charge bill, payment.
- The rate comes from the price list. A rate away from the list needs a written reason and approval.
- States: price to approve, on the way, to pay, part paid, settled; material sent, part back, near the time limit, loss over limit.
- Material lying at the other company has a day limit with early warnings (sample default 365 days; confirm with the accountant).

**Material loans.** In kind only, any material, only between own companies. Outside parties get an invoice. A loan slip is made, not a bill. Steps: asked, approved, loan slip, stock moved (both store keepers sign), returned in kind, closed. A different quality returned is accepted with a difference note or sent back. A loan can be settled by invoice with approval.

### 7.7 People

**Employees.** Id, name, company, unit, job, shift, machine, pay type, app role, phone, joined, supervisor, looms allowed, skills, loom types the person can run. Attendance per day: present, half day, absent.

**Tasks and targets.** Targets are set by job, not by person. A weaver's target comes from formula 12 and cannot be typed. Other targets are editable and count from the next day. Tasks: title, person, due, state. A breakdown task closes the loom stoppage when the jobber marks it done.

**Performance.** Score from output against target, quality, attendance and loom efficiency, with editable weights. Weavers are compared per loom per shift. A second is charged to a person only when the lot codes lead to that person.

**Advances and deductions.** Section 10.

**Floor entry on the phone.** Shift entry for one loom, one-tap stoppage with a clock, my day, scan a tag (shows the next step for that item), receiving check at the gate, stitcher's defects, my advance, ask for an advance. An employee sees only own target, output, earnings and tasks.

### 7.8 Reports and documents

**Monthly report.** Made on the 1st for the month before. Sections: key figures, findings, process by process (in, out, loss, limit, cost), weaving by unit and loom type, product yield, employee performance, outside jobwork, stock by stage, sales and purchases, returns and notes. PDF and Excel.

**Report library.** Ready reports by group (daily, monthly, stock, jobwork, people, sales, trace). A simple builder: one row choice, one column choice, one measure, a period. Saved reports can be scheduled.

**Documents.** Every record can carry papers and photos. Lists: all, missing, will come later, for the auditor per firm and month. Only the super admin removes a paper, with a reason.

### 7.9 Setup

Products and recipes, units and machines, shifts, parties (one record tagged with every role it has, so its balance is one number), agents, modules, users and roles, languages, registration.

Product recipe fields: reed width, ground ends, pile ends, picks per inch, pile, ground and weft yarn, pile ratio, crimp, hem, towels across (default 1, with another number per loom type), GSM, pieces per bale, tolerances, route, standard rates.

Route and decoration per product: the steps in order (dyeing, printing, cutting, stitching, embroidery, checking, packing), each one `own`, `out` or skipped. For printing and embroidery: design number, place and size on the towel, colours, stitch count or number of screens.

Towel weight in product names: a product holds both GSM and weight per piece in grams (formula 14 links them). One setting for the whole tenant says which of the two is shown in product names: `gsm` (default) or `grams`. It applies to every screen, tag, printed paper, report and WhatsApp message, so "Bath towel 27 × 54 · 400 GSM" and "Bath towel 27 × 54 · 376 g" are the same product. Recipe, spec and tolerance screens always show both. The API always returns both numbers; the web app and the print templates pick one.

Fit check for towels across: needed width = (finished width + shrinkage % + selvedge) × towels across, against the reed space of the loom type.

Shifts per unit: name, start, end, break minutes, days the unit runs, weekly off, applies from. Checks: at least one shift, at least 1 hour after the break, no overlap, start date today or later.

### 7.10 Order enquiry check (delivery date and capacity)

**Purpose.** A buyer asks for a quantity by a date. Before saying yes, the owner or admin sees: how many days making and packing will take, whether the wanted date is reachable, which step is the bottleneck, how much stock already covers, and how much of the order has to go out on jobwork to meet the date. It is a planning screen: nothing in stock or on the looms changes until the enquiry is confirmed as an order.

**Input.**

- Buyer (optional), wanted date or "in N days", start date (default today).
- Lines: product, colour, pieces.
- Switches: use free stock, use work in progress that is not promised, allow jobwork and for which steps, allow an extra shift, allow part delivery.
- Scope: which own companies and units may take part.

**Step 1. What is already there.** Per line, in this order:

| Source                                        | Counts as                          |
| --------------------------------------------- | ---------------------------------- |
| Free packed stock (not reserved, not on hold) | ready today                        |
| Free pieces in cutting to packing             | ready after the steps still to do  |
| Free dyed or grey rolls, lots at the dyer     | fabric, less the steps still to do |
| Free beams on the rack or on a loom           | warp for so many metres            |
| Free twisted yarn, free yarn in the store     | kg, less the steps still to do     |
| Yarn on order, with its arrival date          | kg from that date                  |

"Free" means not promised to another order and not on hold. Party material and borrowed material are never used.

**Step 2. What must be made.**

- Pieces to make = ordered − ready today − free work in progress, never below 0.
- Pieces to start at a step = pieces to make ÷ Π(1 − standard loss of each later step). Seconds count as loss.
- Fabric metres = pieces to start ÷ towels across × (towel length + hem).
- Yarn by part (pile, ground, weft) from formula 19. Beams from formula 6 and the usual beam length.
- Material short = need − free stock − on order. A shortage adds the supplier's lead time, and the TFO time for warp yarn.

**Step 3. Capacity per step and day.**

| Step                                             | Capacity for a day                                                                                              |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Weaving                                          | For each loom that may run the product: formula 12 with the shift hours of that day and the planning efficiency |
| Warping                                          | Metres a day per machine, from the last months                                                                  |
| Jobwork step (TFO, dyeing, printing, embroidery) | Days out of that party in the last months, by process and shade, and its kg or pieces a day where set           |
| Cutting, stitching, checking, packing            | People on the step × pieces per person a day, from the last months; the target when there is no history         |

- **Which looms.** Loom types the product allows, where the fit check passes, in the chosen companies and units. Each loom has a free-from date: when its beam and its booked orders end.
- **Planning efficiency.** The real average of that loom type on that kind of product over the look-back period, from approved shift sheets. Falls back to the loom type, then to the standard. The screen shows the standard beside it. Stop patterns are inside it (power cuts, beam changes, absences).
- **Use.** Share of loom time already booked by open orders and by stock plans. Only the free part is offered.
- **Calendar.** Shifts per unit, weekly off, closed days. An extra shift is a what-if switch.
- **Changeover.** Hours per loom for knotting, gaiting and a design change, per loom type.
- **Queue.** Work already waiting at a step is done first, in order of promised date.

**Step 4. Forward plan, day by day.** Each day each step takes the smaller of its free capacity and the work waiting in front of it. A step starts as soon as the first transfer batch (one roll, one lot) has arrived, so the steps overlap. The result is a date per milestone: material ready, first roll, weaving done, back from dyeing, first bale, all packed.

Three cases are worked out:

| Case    | Efficiency and jobwork days used                         |
| ------- | -------------------------------------------------------- |
| Best    | Standards                                                |
| Likely  | Averages of the look-back period                         |
| Careful | The weaker quarter of the look-back period, late returns |

**Result.**

- Verdict against the wanted date, from the likely case: fits (with the buffer days left), tight (inside the buffer), does not fit.
- Days needed, date all packed, and the three dates side by side.
- A bar per step over the days, with the bottleneck step marked (highest load ÷ capacity).
- Covered from stock: pieces and %. To make: pieces, metres, kg of yarn by part, beams.
- Material to buy, with the latest day to order.
- Looms taken, per unit and type, and their share of free loom time.
- Other orders that slip if these looms are taken, with days of delay each.
- Every number used, with its source (setting, average of the last N days, standard). A number can be changed for a what-if; this does not change the setting.

**Own work and jobwork split.**

- Own possible by the date = pieces the plan packs by the wanted date with own capacity only.
- Shortfall = pieces to make − own possible. It is turned into the quantity to send out at the bottleneck step: metres of weaving, pieces of stitching, and so on.
- Who can take it, in this order: own sister companies with free capacity, then outside parties, ranked by score, free capacity, days out and rate. Only steps the setup allows to be sent out, or that an admin allows for this order.
- A jobwork part has its own time line: send, work at the party's rate a day, return, receiving check. It joins the own flow at the next step.
- Shown per option: pieces own and pieces out, date all packed, extra cost a piece against own making cost, effect on the margin at the quoted rate (rupees only for admin and super admin).
- Other ways to fit, each with its new date: more looms (with the orders that slip), an extra shift, part delivery (so many pieces by the date, the rest by a second date).

**Enquiry record.**

- States: draft, quoted (promised date and rate), won (becomes a sales order), lost, expired.
- A quoted enquiry can hold capacity and stock for some days, so two enquiries do not promise the same looms. The hold ends by itself.
- When won: stock is reserved, the loom plan and the jobwork quantities become tasks and draft entries, and the plan is kept beside the order. Later the order screen shows plan against actual per step.
- The inputs and the numbers used are stored with the enquiry, so a quote can be explained later.

**Limits of the first version.** It is a calculator, not an optimiser: it proposes looms and a split, the user changes them. Forecast quality depends on approved shift sheets and jobwork receipts. With little history it says so and uses standards.

## 8. Rules and settings

### 8.1 How a rule works

- A rule has a kind, a scope, a value, a "valid from" date, who set it, who approved it and why.
- Scope goes from wide to exact: tenant, company, unit, party, item or count or shade. The most exact rule wins.
- A change counts for new records only. A lot already sent keeps its old rule. The record stores the rule version it used.
- Nobody can delete a line of the history. Some changes wait for approval.
- The system suggests values (for example the last 3 months of loss) but never changes a standard by itself.

### 8.2 List of settings

All values are sample defaults.

| Setting                            | Sample default                                                                                                         | Edited by          |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Process loss, standard and limit   | TFO 1.0/1.5, warping 0.4/0.5, weaving 2.2/2.5, dyeing 1.5/2.0, cutting 0.5/0.6, stitching 0.5/0.7, seconds 1.8/2.0 (%) | super admin, admin |
| Tolerance, actual vs expected      | beam 2%, weight 2%, pieces 1%, GSM 3%, loom output 10%                                                                 | super admin, admin |
| Jobwork loss limit                 | from the process loss; overrides by party, count, shade                                                                | super admin, admin |
| Damage and defect limits           | per process, for example damaged cones 0.5%, pieces short 0; rejected and short pieces for printing and embroidery     | super admin, admin |
| Jobwork rate basis                 | per party, process and design: per kg, per metre, per piece, per 1,000 stitches, per colour or screen                  | super admin, admin |
| Waste to return                    | % and rate per kg per process                                                                                          | super admin, admin |
| Payment hold per flag              | basis, amount, cap, who releases (section 10)                                                                          | super admin, admin |
| Who may accept over the limit      | inside the limit: gate supervisor; a little over: admin; more: super admin                                             | super admin, admin |
| Wage cut per defect                | rupees per piece per defect, caps (section 10)                                                                         | super admin, admin |
| Returnables                        | value, shortage allowed, charge per kind                                                                               | super admin, admin |
| Flag rules                         | on or off, and the level that raises each flag                                                                         | super admin, admin |
| Price rule between companies       | per kind of goods: at cost, cost + %, market                                                                           | super admin, admin |
| Price list line                    | rate per item and pair of companies, with valid from                                                                   | named approver     |
| Approvers between companies        | loan, different quality back, settle by invoice, price change                                                          | super admin, admin |
| Price warnings                     | away from list 1%, away from outside price 8%                                                                          | super admin, admin |
| Advance rules                      | limit, service time, minimum take-home, cap (section 10)                                                               | super admin, admin |
| Stock planning rules               | cover days, lead times, safety days (section 11)                                                                       | super admin, admin |
| Enquiry check: planning efficiency | average of the last 90 days; options: standard, last 30 days, last 90 days, the lower of two                           | super admin, admin |
| Enquiry check: buffer and "tight"  | 2 days of buffer before the wanted date                                                                                | super admin, admin |
| Enquiry check: changeover          | hours per loom type for knotting, gaiting, design change                                                               | super admin, admin |
| Enquiry check: transfer batch      | one roll or one lot before the next step starts                                                                        | super admin, admin |
| Enquiry check: loom share          | most free loom time one order may take, in %                                                                           | super admin, admin |
| Enquiry check: capacity hold       | days a quoted enquiry holds looms and stock                                                                            | super admin, admin |
| Jobworker capacity                 | kg, metres or pieces a day per party and process                                                                       | super admin, admin |
| Looms per weaver                   | normal 2, most 3 or 4, points lost per extra loom, by loom type and design                                             | super admin, admin |
| Shifts per unit                    | 2 shifts of 8 hours                                                                                                    | super admin, admin |
| Shift change-over, weekly off      | 1st of the month; by turn                                                                                              | super admin, admin |
| Targets by job, limits             | per job per day                                                                                                        | super admin, admin |
| Score weights                      | output 40, quality 30, attendance 20, loom efficiency 10                                                               | super admin        |
| Spec tolerance per product         | weight 3%, GSM 3%, length 1 cm, width 1 cm, picks 1                                                                    | super admin, admin |
| Towels across                      | 1, per product and loom type, counts from the next beam                                                                | super admin, admin |
| Towel weight shown as              | GSM (default) or grams per piece; one choice for the whole tenant                                                      | super admin, admin |
| Standard rates per product         | counts from the next entry                                                                                             | super admin, admin |
| Loom type standards                | rpm, efficiency, reed space per loom type                                                                              | super admin, admin |
| Stop reasons, defect reasons       | lists                                                                                                                  | super admin, admin |
| Minimum stock, packing, spares     | per item                                                                                                               | super admin, admin |
| Leftover reasons                   | list of reasons; a written reason is asked after 30 days; "too little for a beam" below a set kg                       | super admin, admin |
| Account tolerance                  | how far a stage may be from closing before "unexplained" turns red                                                     | super admin, admin |
| Lot code and paper number format   | prefix, month style, digits, reset period                                                                              | super admin        |
| Modules, processes, loom types     | from registration                                                                                                      | super admin        |
| WhatsApp permissions, schedules    | section 13                                                                                                             | super admin, admin |
| Languages on or off                | English always on                                                                                                      | super admin, admin |

## 9. Formulas

Constants: `K = 1,693.6` (metres in 1 kg of count 1 yarn, cotton count Ne), `39.37` inches in a metre. Percentages are plain numbers. All formulas live in one pure library in `packages/shared`, so the web and the API give the same number. Each has unit tests.

| No. | Name                  | Formula                                                                    | Unit        |
| --- | --------------------- | -------------------------------------------------------------------------- | ----------- |
| 1   | Yarn length           | m = kg × K × count                                                         | m           |
| 2   | Count after doubling  | count out = count ÷ plies                                                  | Ne          |
| 3   | TFO weight back       | kg back = kg sent × (1 − loss% ÷ 100)                                      | kg          |
| 4   | TFO loss              | loss% = (sent − net) ÷ sent × 100; value = loss kg × rate                  | %, rupees   |
| 5   | TFO machine output    | m/min = RPM × 2 ÷ (TPI × 39.37); kg/h = m/min × 60 × eff ÷ (K × count out) | m/min, kg/h |
| 6   | Beam length           | m = kg × K × count ÷ ends                                                  | m           |
| 7   | Ground warp needed    | kg = ends × m × (1 + crimp% ÷ 100) ÷ (K × count)                           | kg          |
| 8   | Pile warp needed      | kg = pile ends × m × pile ratio ÷ (K × count)                              | kg          |
| 9   | Weft needed           | kg = picks per inch × reed width in × m ÷ (K × count)                      | kg          |
| 10  | Fabric weight and GSM | kg per m = ground + pile + weft; GSM = kg per m × 1,000 ÷ width m          | kg/m, g/m²  |
| 11  | Yarn to fabric        | m = yarn kg × (1 − waste% ÷ 100) ÷ kg per m                                | m           |
| 12  | Loom output           | m = RPM × 60 × hours × eff ÷ (picks per inch × 39.37)                      | m           |
| 13  | Loom efficiency       | eff% = running min ÷ shift min × 100                                       | %           |
| 14  | Towel weight          | g = GSM × length m × width m                                               | g           |
| 15  | Roll to pieces        | pieces = floor(roll m ÷ (length + hem)) × towels across                    | pcs         |
| 16  | Dyeing weight back    | kg back = grey kg × (1 − loss% ÷ 100)                                      | kg          |
| 17  | Good pieces           | good = pieces × (1 − seconds% ÷ 100)                                       | pcs         |
| 18  | Yarn to towels        | pieces = yarn kg × Π(1 − loss of each step) × 1,000 ÷ g per piece          | pcs         |
| 19  | Yarn for one towel    | g yarn = g per piece ÷ Π(1 − loss of each step)                            | g           |
| 20  | Yield check           | variance% = (actual − expected) ÷ expected × 100                           | %           |

Notes:

- Formula 5 must be checked against the twister's machine data. Formula 8 needs a measured pile ratio.
- Pile and ground yarn pass TFO and warping losses. Weft does not.
- Rejects at printing and embroidery are a loss step in formulas 17 to 19 when the route of the product has them.
- Variance tone: fine inside the tolerance, warning up to twice the tolerance, bad beyond.
- Loss tone: fine up to the limit, warning up to 1.5 times, bad beyond.

## 10. Money rules

Amounts are stored in rupees with 2 decimals (`numeric`). Rates can have 4 decimals. All values below are sample defaults.

### 10.1 Wages

- Pay types: salary, per metre, per beam, per piece, day wage + piece rate, daily wage.
- Wages come only from approved production entries.
- Earned = output × rate + days present × day wage. Salary earned = salary × days present ÷ days in the month.
- Net = earned − defect deduction − advance − kharchi.
- Weaver rate per metre = pick rate of the loom type × picks per inch × factor for the number of looms run. Weavers who share a loom are each paid for own metres.
- A wage run per month: draft, confirmed. Only the super admin opens a confirmed run again.

### 10.2 Wage cut for stitching defects

- Rupees per piece per defect kind; some kinds carry no cut.
- Charged to the stitcher by name, to the machine (nobody pays) or to an outside party.
- No cut when the machine is at fault or the bundle has no name.
- Caps: a % of the month's wage, and take-home never below a floor. The rest is dropped, not carried on.
- Supervisor proposes, the stitcher sees the reason and may disagree, admin approves.

### 10.3 Employee advances

- Interest free. Taken back from wages in parts.
- Sample checks: limit of 2 months of average wage, at least 6 months worked, one open advance at a time.
- Admin approves up to a limit; above it the super admin.
- Recovery plans: equal instalments, fixed amount, % of wage, own chunks, months to skip.
- Maximum deduction in a month = min(wage − take-home floor, wage × cap %), less other deductions. If there is not enough room for an advance and a defect cut, less is taken for the advance first.
- States: waiting for approval, approved to be paid, not approved, paid out, on track, behind plan, paused, closed, left with balance, written off.
- Kharchi: small money against this month's wage, settled the same month, never part of the advance.
- Leaving with a balance: from final wages, then guarantor (only with signed consent), cash, or write-off (super admin, with a reason).

### 10.4 Agent commission

- Purchase is direct or through an agent.
- Basis: % of bill before GST, rupees per kg, per bag, or fixed per deal. Paid by us, by the supplier, or shared.
- Due: when the mill is paid, on inward, or paid by the mill.
- Counted only on goods kept. The share for rejected or returned goods comes off by itself.
- Only our part goes into the landed cost.

### 10.5 Freight

Supplier pays; we pay the transporter (landed cost); supplier pays and adds it to the bill (landed cost); shared by %; we pay now and recover on a debit note. For a return, the party at fault pays unless changed. One truck serving several companies is split by kg.

### 10.6 Credit and debit notes

- Kinds: our debit note, credit note received, supplier's debit note on us, our credit note, buyer's debit note, our debit note on the buyer.
- States: waiting for approval, raised, accepted, credit note received or sent, adjusted in payment, disputed, no note needed.
- Values are before GST, with the total with GST shown.

### 10.7 Payment hold on jobwork

A hold per flag: basis (claim value, % of bill, fixed amount, whole bill), a cap, and who releases it. All holds of a party together are never more than the bill. Nobody takes more than is held; the rest goes on a debit note. Closing a case needs a note.

### 10.8 Prices between own companies

- A price rule per kind of goods and a price list line per item and pair of companies.
- The first entry of a pair and item opens its price line. A bill keeps its rate whatever happens later.
- Approval is needed for a market-rate item, a bill away from the list, or a changed list price.
- Dues can be set off both ways without a bank payment.

## 11. Stock rules

Units per stage:

| Stage                | Units                                          |
| -------------------- | ---------------------------------------------- |
| Yarn, twisted yarn   | kg, bags, cones                                |
| Beams                | kg, metres, beams                              |
| Rolls                | kg, metres, pieces, rolls                      |
| Dyeing               | kg and pieces                                  |
| Cutting to checking  | pieces, waste kg                               |
| Printing, embroidery | pieces; kg and metres when printed in the roll |
| Packed               | pieces, bales, kg                              |
| Packing and spares   | pcs, m, kg, L, packs                           |

Places: yarn store, twisted yarn stock, party-yarn cage, jobwork party, beam rack, loom, grey roll store, dye house, finishing floor by step, godown racks, shelves, returns area, spares cupboard, packing room, "with own company" (jobwork, lent, borrowed). On hold = in the store but not usable.

Rules:

- A lot balance must close: received = in store + at jobworkers + used + returned + sold + lent.
- Stock is owned by a company and lies at a place. The place can belong to another company.
- Party material and borrowed material are never in own stock value.
- Stock value: yarn at bill rate (landed cost kept beside it), finished goods at making cost.
- Reorder for packing and spares: below minimum = reorder now; below minimum × 1.25 = near minimum.

Planning (sample defaults, per company): low below 25 days of cover, best 40, high above 60, dead after 60 days without a sale, old after 45 days, safety 2 days. Own lead times per step and supplier lead times per material.

- Sale a day = 30-day average (90-day fallback), or open order ÷ 30 if bigger.
- Order by = the day the material runs out, less the supplier's time and the safety days.
- Material use = the higher of actual use and plan.

## 12. Numbering of papers

A number series has: tenant, company (or none for tenant-wide series), kind, period (none, month, financial year), prefix and digits. The next number is taken inside the transaction that saves the paper, with a row lock, so no gaps appear from two users saving together.

| Paper                                                    | Sample format    | Series per              |
| -------------------------------------------------------- | ---------------- | ----------------------- |
| Lot codes                                                | `R-NOV26-142`    | tenant, month           |
| Inward serial, inward slip                               | `IW-0187`        | company                 |
| Supplier order                                           | `PO-DEC26-14`    | company, month          |
| Jobwork challan (TFO, printing, embroidery), dyeing memo | `DC-338`         | company                 |
| Our scale slip                                           | `WS-1218`        | company                 |
| Sales order                                              | `SO-0418`        | company                 |
| Sales invoice                                            | `INV-1182`       | company, financial year |
| Gate pass                                                | `GP-0612`        | company                 |
| Rejection note, return challan                           | `RJ-DEC26-02`    | company, month          |
| Debit note, credit note                                  | `DN-038`         | company, financial year |
| Case (buying, selling, jobwork)                          | `RC-DEC26-08`    | tenant, month           |
| Stock count at party                                     | `SC-DEC26-03`    | tenant, month           |
| Loom spec change order                                   | `CO-DEC26-07`    | tenant, month           |
| Wage cut, advance                                        | `AD-DEC26-01`    | company, month          |
| Between companies: sale, jobwork, loan                   | `IS-DEC26-07`    | tenant, month           |
| Bill between companies                                   | `<short>/IC/041` | company, financial year |
| Employee, agent, machine                                 | `E-104`          | tenant                  |

The mock used one invoice series for all companies and the prefix `SC-` for two kinds of paper. This design uses a series per company for tax papers and `CO-` for change orders. GST rules on invoice numbers are to be confirmed with the accountant.

Numbers from other parties (supplier bill, L.R., their debit note) are stored as given.

## 13. WhatsApp summary

- Message parts: needs you (top 3), production, looms, stock alerts, dispatch and sales, money, jobwork, returns and claims, employee advances, attendance. Order and on or off are editable.
- Options: full or short; about today, yesterday, this week, this month; scope tenant, company or unit.
- On demand: a button on Home for a user with the permission. A daily limit per person (sample default 6).
- Schedule from the screen: name, how often (chosen days, once a week, month end), time, about, scope, length, language, recipients, parts, on or off.
- A recipient is added with the number, a one-time code and consent. If the person writes STOP, all messages end at once.
- A supervisor on a list gets the own unit without rupees. Money parts go only to super admin and admin.
- Log: when, to whom, scheduled or on demand, status (sent, delivered, read, failed with reason), send again.
- Technical: Meta WhatsApp Cloud API, a separate business number, approved templates. A long message can go as a PDF. Fallback by SMS or e-mail is to be decided.

## 14. Languages

- English (default, always on), Hindi, Marathi, Tamil, Telugu. More can be added without code changes to screens.
- Each user picks a language. An admin can turn a language off for the tenant; its users go back to English.
- Translated: menu, buttons, headings, table heads, status words, validation messages.
- Not translated: names, remarks, typed text, lot codes, numbers, dates, printed papers (unless the company decides otherwise).
- A missing translation shows the English text.
- Translations need a check by a native speaker before use.
- Technical: `next-intl` in the web app, message files per language in `packages/shared`. The API returns codes and status keys, not sentences. Numbers use Indian grouping (`en-IN`).

## 15. Architecture

### 15.1 Shape

One web app, one API, one database. A modular monolith: one deployable API with clear module borders inside. No microservices.

```
Browser / phone (PWA)
      │ HTTPS
      ▼
Next.js web app ──► NestJS API ──► PostgreSQL 16
                        │  ├────► Redis (queues, cache, rate limits)
                        │  └────► S3-compatible storage (papers, photos, PDFs)
                        ▼
                   Worker (same code base, BullMQ) ──► WhatsApp Cloud API, SMS
```

### 15.2 Stack

| Layer      | Choice                                                                                |
| ---------- | ------------------------------------------------------------------------------------- |
| Language   | TypeScript everywhere                                                                 |
| Repo       | pnpm workspaces + Turborepo                                                           |
| Web        | Next.js (React), Tailwind, shadcn/ui, TanStack Query and Table, react-hook-form + zod |
| API        | NestJS, REST with OpenAPI                                                             |
| Database   | PostgreSQL 16, Drizzle ORM, SQL migrations                                            |
| Jobs       | BullMQ on Redis                                                                       |
| Files      | S3-compatible object storage                                                          |
| PDF, codes | HTML to PDF with Playwright, `bwip-js` for QR and barcodes                            |
| Messages   | Meta WhatsApp Cloud API, an SMS provider for one-time codes                           |
| Tests      | Vitest, Playwright                                                                    |
| Ops        | Docker Compose on one server in India, GitHub Actions, Sentry                         |

### 15.3 Repo layout

```
apps/web            Next.js app (desktop and phone)
apps/api            NestJS API and worker
packages/shared     zod schemas, types, formulas, permission keys, message files
docs/               this file and later design notes
```

Planned packages when the need comes: `packages/ui` (shared components), `packages/db` (schema, if the worker is split from the API).

### 15.4 API modules

Each module owns its tables and exposes a service. Other modules call the service, never the tables.

| Module          | Owns                                                                           |
| --------------- | ------------------------------------------------------------------------------ |
| `platform`      | tenants, companies, units, registration, modules on or off                     |
| `auth`          | login, sessions, users, roles, scopes                                          |
| `rules`         | all settings with scope and valid from                                         |
| `numbering`     | lot codes and paper numbers                                                    |
| `masters`       | parties, agents, items, products, recipes, machines, shifts                    |
| `stock`         | lots, lot links, stock ledger, places, balances, holds                         |
| `purchase`      | goods inward, supplier returns                                                 |
| `jobwork`       | sent out, received, balance, control, cases, work for other parties            |
| `production`    | warping, loom allocation, shift sheets, stoppages, rolls, spec, finishing      |
| `sales`         | orders, dispatch, invoices, buyer returns                                      |
| `finance`       | party ledger, notes, holds, freight, commission, set-off                       |
| `group`         | sale, jobwork and loans between own companies, price list                      |
| `people`        | employees, attendance, wages, advances, targets, tasks, performance            |
| `trace`         | the journey of a code both ways, the stage by stage account, yarn left and why |
| `planning`      | stock planning, order enquiry check, capacity profile, capacity holds          |
| `reports`       | dashboards, monthly report, report builder                                     |
| `documents`     | attachments, missing papers                                                    |
| `notifications` | WhatsApp summary, schedules, log, reminders                                    |
| `audit`         | change log                                                                     |
| `calc`          | formulas (thin wrapper over `packages/shared`)                                 |

## 16. Data model

### 16.1 Columns on every business table

| Column                       | Why                                                |
| ---------------------------- | -------------------------------------------------- |
| `id` (uuid v7)               | Time-ordered keys, safe to make on the phone       |
| `tenant_id`                  | Row-level security                                 |
| `company_id`                 | The firm that owns the record                      |
| `unit_id` (where it fits)    | Scope of supervisors                               |
| `business_date`, `shift`     | The day and shift the work belongs to              |
| `status`                     | `draft`, `sent`, `approved`, `cancelled`           |
| `created_by`, `created_at`   | Who and when                                       |
| `approved_by`, `approved_at` | Lock                                               |
| `version`                    | Optimistic lock against two people saving together |
| `rule_version_id`            | The rule the record was made under, where it fits  |

Quantities: `numeric(14,3)` for kg and metres, integer for pieces, bags and cones. Money: `numeric(14,2)`. Time: `timestamptz`, shown in the tenant's time zone (default `Asia/Kolkata`).

### 16.2 Tenancy and security

- Every table has `tenant_id`. PostgreSQL row-level security checks it against a session setting that the API sets at the start of each request (`app.tenant_id`).
- Company and unit scope are also session settings (`app.company_ids`, `app.unit_ids`) and are part of the policies on business tables.
- The API connects with a role that cannot bypass row-level security. Migrations use another role.
- Two-sided records between own companies carry both `company_id` and `other_company_id`; the policy lets either side read.

### 16.3 Lots and trace

- `lot`: `code` (unique per tenant), `kind` (yarn, twisted, beam, roll, dye lot, bale, party yarn, trade lot), `item_id`, `owner_company_id`, `made_at_unit_id`, `made_by_record` (type and id), attributes (count, colour, mill, kind of beam, size, grade), `on_hold`, `hold_reason`.
- `lot_link`: `from_lot_id`, `to_lot_id`, quantity, unit, the process record that made the link. It is a graph: many to many. Trace back and forward are recursive queries on this table.
- `lot_note`: a written reason for stock that is left (lot, place, reason from the list, remark, who, when).
- `lot_event`: every step on a code that is not a link: sent to jobwork, received, moved, sold to own company, lent, returned, claimed, put on hold. This is what the trace screen lists, joined with the links.

### 16.4 Stock ledger

- `stock_move` is append-only. One row = one movement of one lot (or one item for packing and spares) from one place to another: `lot_id` or `item_id`, `owner_company_id`, `from_place_id`, `to_place_id`, `qty_kg`, `qty_m`, `qty_pcs`, `qty_units`, `move_kind`, source record, `business_date`.
- A correction is a new row that reverses the old one (`reverses_id`). Rows are never updated or deleted.
- `stock_balance` holds the current balance per lot, owner and place. It is updated in the same transaction as the move and can be rebuilt from the ledger.
- `place`: kind (store, rack, loom, party, own company, floor step, returns area, in transit), unit or party it belongs to.
- A hold is a flag on the lot or on a balance row. Issue and dispatch check it.
- A database check blocks a balance from going below zero.

### 16.5 Rules

- `rule_set`: `kind`, scope columns (`company_id`, `unit_id`, `party_id`, `item_id`, `process`, `attr` such as count or shade), `value` (JSON checked by a zod schema per kind), `valid_from`, `set_by`, `approved_by`, `reason`, `state` (waiting, active, refused).
- Lookup: active rows of that kind with `valid_from` on or before the business date, most exact scope first, newest first.
- Rows are never edited after approval. A change is a new row.

### 16.6 Money ledgers

- `party_account` per company and party. `party_ledger` is append-only: bill, payment, note, hold, release, set-off, commission, freight to recover.
- "We owe", "under claim" and "held" are sums over the ledger, not stored numbers.
- `employee_ledger` in the same way for wages earned, cuts, advance paid, advance recovered, kharchi.
- The portal does not replace the accounting software. Ledgers here answer "what do we owe, what is held, what is overdue".

### 16.7 Processes and routes

- `process`: key, name, units in and out (kg, metres, pieces), whether loss is counted in kg or in pieces, whether it can be `own` or `out`, whether it makes a new lot code.
- `route_step`: the ordered steps of a product, each with its process and its details.
- `design`: number, artwork file, place, size, colours, stitch count or screens, and the party it is locked to, if any.
- Jobwork, own production entries, rules, rate lists and standards are all keyed on `process`. TFO, dyeing, printing and embroidery are rows, not separate tables. A new process later is data plus its form fields, not a new module.

### 16.8 Table groups

| Group        | Tables (first cut)                                                                                                                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform     | `tenant`, `company`, `unit`, `module_state`, `setup_answer`, `setup_change`                                                                                                                                                                                   |
| Auth         | `user`, `membership`, `role`, `role_permission`, `user_scope`, `session`, `otp`                                                                                                                                                                               |
| Masters      | `party`, `party_role`, `agent_terms`, `item`, `product`, `recipe`, `process`, `route_step`, `design`, `machine`, `machine_move`, `shift_set`, `reason`                                                                                                        |
| Rules        | `rule_set`, `number_series`                                                                                                                                                                                                                                   |
| Stock        | `lot`, `lot_link`, `lot_event`, `place`, `stock_move`, `stock_balance`, `stock_count`, `lot_note`                                                                                                                                                             |
| Purchase     | `inward`, `inward_bag_line`, `inward_reject`, `purchase_order`, `supplier_return`                                                                                                                                                                             |
| Jobwork      | `jw_out`, `jw_out_line`, `jw_in`, `jw_check`, `jw_flag`, `jw_case`, `jw_returnable_move`, `party_order`, `party_design`, `party_delivery`                                                                                                                     |
| Production   | `beam`, `beam_yarn_line`, `loom_run`, `loom_allocation`, `shift_sheet`, `shift_row`, `stoppage`, `roll`, `roll_inspection`, `spec_sample`, `spec_change_order`, `cut_entry`, `stitch_entry`, `check_entry`, `bale`, `bale_source`, `stitch_defect`            |
| Sales        | `sales_order`, `sales_order_line`, `dispatch`, `dispatch_line`, `dispatch_lot`, `invoice`, `gate_pass`, `buyer_return`, `buyer_return_line`, `enquiry`, `enquiry_line`, `enquiry_plan`, `capacity_hold`, `capacity_profile`, `party_capacity`, `calendar_day` |
| Finance      | `party_account`, `party_ledger`, `note`, `payment_hold`, `freight_charge`, `commission`, `setoff_batch`                                                                                                                                                       |
| Group        | `ic_entry`, `ic_price_rule`, `ic_price_line`, `material_loan`, `loan_return`                                                                                                                                                                                  |
| People       | `employee`, `attendance`, `wage_rate`, `wage_run`, `wage_line`, `advance`, `advance_plan_line`, `kharchi`, `employee_ledger`, `target`, `task`, `score`                                                                                                       |
| Documents    | `attachment`, `attachment_link`, `expected_paper`                                                                                                                                                                                                             |
| Notification | `wa_recipient`, `wa_schedule`, `wa_message`, `saved_report`                                                                                                                                                                                                   |
| Audit        | `audit_log`, `outbox`                                                                                                                                                                                                                                         |

## 17. API

- REST under `/api/v1`, JSON, described by OpenAPI. Request and response shapes are zod schemas in `packages/shared`, used by both sides.
- Resource style: `GET /inwards`, `POST /inwards`, `GET /inwards/:id`, `PATCH /inwards/:id`. Actions that are not plain edits are verbs on the record: `POST /inwards/:id/send`, `/approve`, `/cancel`, `/unlock`.
- Company scope: header `X-Company` with one id or `all`. Create and edit need one company. Lists accept `all`.
- Lists: cursor paging, filters as query parameters, a fixed sort per list.
- Writes carry `Idempotency-Key` (needed for the phone, which may send again after a weak network) and `If-Match` with the record version.
- Errors: one shape `{ code, message, fields? }`. `code` is a stable key that the web app translates.
- Money fields are left out of the response when the caller may not see rupees.
- A write that moves stock or money does its ledger rows in the same database transaction.
- Events after a commit go through an outbox table to the queue (reminders, flags, messages), so a crash does not lose them.

## 18. Login, permissions and audit

- Login by phone number and a one-time code. No passwords in phase 1. Limits on tries per number and per device.
- Session in an httpOnly cookie, short-lived access with rotation. A shared device on the floor can use a short PIN per person (open question).
- Permission check on every route: area + level (`view`, `enter`, `approve`) + scope (company, unit) + flags (`see_money`, WhatsApp switches). Keys live in `packages/shared`.
- Module check: a route of a module that is off is read-only.
- Entry states: `draft` → `sent` → `approved` (locked) → `cancelled`. Only admin or super admin changes an approved entry, with a reason.
- `audit_log`: when, who, record, field, old value, new value, reason, state before and after. Written by the service layer, not by triggers, so the reason is always there.
- Removing a paper, writing off a balance, opening a confirmed wage run and unlocking a party design are super admin actions with a reason.

## 19. Background jobs

| Job                   | When                                   | What                                                                                            |
| --------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| WhatsApp schedule     | per schedule row                       | Build the summary, send, log                                                                    |
| Flags and reminders   | after related writes, and nightly      | Late jobwork lots, loss over limit, low stock                                                   |
| Monthly report        | 1st of the month, early morning        | Freeze figures of the month before, make the PDF                                                |
| Wage run draft        | daily                                  | Recompute the draft from approved entries                                                       |
| Stock planning        | nightly and after sales or stock moves | Cover days, order-by dates, advice                                                              |
| Capacity profile      | nightly                                | Real efficiency per loom type and product kind, pieces per person a day, days out per jobworker |
| Capacity holds        | hourly                                 | End holds of quoted enquiries that ran out                                                      |
| Scheduled reports     | per saved report                       | PDF or Excel to the recipients                                                                  |
| PDF and tag rendering | on demand                              | Invoices, tags, statements                                                                      |
| Balance check         | nightly                                | Rebuild balances from the ledger and compare                                                    |

Schedules live in the database and are registered as repeatable jobs. Every job is safe to run twice.

## 20. Files, print and codes to scan

- Papers and photos go to object storage under a key with the tenant id. The database holds the metadata and the link to the record. Download is through short-lived signed URLs.
- Printed papers: HTML templates rendered to PDF. Tags (bag, beam, roll, bale) carry the lot code as text and as a QR code.
- Scan on the phone with the camera. A scanned code opens the record and offers the next step for that item.
- Excel export for registers and reports.

## 21. Phone and weak network

- The phone uses the same web app, installed as a PWA. Floor screens are built phone first: large buttons, few fields, one task per screen.
- Floor entries (shift entry, stoppage start and end, receiving check, piece counts) are saved on the device first and sent when the network is back. Each has an idempotency key so a retry never makes a second record.
- The server decides in a conflict. The phone shows what was not accepted and why.
- Reference lists needed on the floor (own looms, running products, reasons) are cached on the device.

## 22. Security, hosting and backup

- Hosting in India, one server to start: web, API, worker, PostgreSQL, Redis in Docker Compose. Object storage outside the server.
- HTTPS everywhere. Secrets only in the environment of the server, never in the repo.
- Tenant isolation by row-level security plus scope checks in the API. Tests prove that one tenant cannot read another.
- Rate limits on login and on public routes. Input checked with zod on every route.
- Personal data kept small: phone number, name, wage data. Access to wage and advance data is logged.
- Backups: daily database dump plus write-ahead log archiving to storage in another place. A restore test every month.
- Monitoring: Sentry for errors, health routes for web and API, alerts on queue length and failed jobs.
- Growth path: move the database to a managed service, then split the worker, then add a read replica for reports. None is needed at the start.

## 23. Testing

| Level       | Tool       | What                                                                                                                                                                                                                               |
| ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit        | Vitest     | Formulas, rule lookup, wage and deduction maths, number series                                                                                                                                                                     |
| Integration | Vitest     | API modules against a real PostgreSQL: ledger closes, locks, row-level security                                                                                                                                                    |
| End to end  | Playwright | The main journeys: yarn inward to dispatch, and trace of the dispatched bale                                                                                                                                                       |
| Invariants  | Vitest     | Lot balance closes; the stage account closes at every stage for every seeded batch; holds never exceed the bill; shift minutes add up; no negative stock; an enquiry plan never uses more than the free capacity or the free stock |

A seed script builds a sample tenant with three companies, so every screen has data in development.

CI on every push to `dev` and `master`: format check, lint, type check, tests, build.

## 24. Build phases

Each phase ends with something a mill can use.

| Phase | Name                  | Contents                                                                                                                             |
| ----- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 0     | Setup                 | Monorepo, CI, health check. Done                                                                                                     |
| 1     | Foundation            | Tenants, companies, units, login, roles and scope, modules, rules engine, numbering, audit, languages, app shell                     |
| 2     | Masters               | Parties, agents, items, products and recipes, machines, shifts, formula library, yield calculator                                    |
| 3     | Buying and yarn stock | Goods inward with bag lines and tags, lots, stock ledger, yarn stock, documents                                                      |
| 4     | Yarn to roll          | TFO sent out, warping, loom allocation, weaving entry, loom floor, rolls, phone entry                                                |
| 5     | Roll to bale          | Dyeing, printing and embroidery sent out, jobwork balance, cutting to packing, bales, towel stock, trace screen                      |
| 6     | Sales                 | Orders, dispatch, invoice and gate pass, buyers, returns and notes on both sides                                                     |
| 7     | People                | Attendance, wages, defect cuts, advances, targets, tasks, performance                                                                |
| 8     | Group                 | Group view, sale and jobwork between companies, price list, material loans                                                           |
| 9     | Control and insight   | Jobwork control, loom spec control, stock planning, order enquiry check, monthly report, report library, WhatsApp summary, Home      |
| 10    | Other mill types      | Sizing, trading, own TFO and dye house, own printing and embroidery, weaving, warping and stitching sent out, work for other parties |

## 25. Open questions

For the owner:

- Is TFO and dyeing always outside? Is there sizing?
- How are weavers paid: per metre, per pick, per piece or daily wage? Does the rate drop with 3 or 4 looms?
- When is a roll made: at shift end or when the cloth roller is full? Are pieces counted at the loom or only at cutting?
- May one beam take twisted yarn from two lots? May one bale mix two rolls or lots?
- Is the lot code format right, or is the current numbering preferred?
- Are GST invoices made here, or in the accounting software with only the dispatch recorded here?
- Own phones on the floor, or one shared device per shed with a PIN?
- Do loom numbers repeat per unit, or is each number used once?
- Does a re-dye keep the dye lot code or get a new one?
- Printing and embroidery: at which step (roll, cut piece, stitched piece)? Paid per piece, per 1,000 stitches, per colour or per metre? Who gives thread and ink? Is a sample approved before the bulk lot?
- Should "reserved" lock bales to an order, or only show the number?
- Should the credit limit stop an invoice?
- Order enquiry check: how many days of history should set the planning efficiency? May one order take all free looms? Should a quote hold looms and stock, and for how long?
- May a supervisor correct an own entry for a short time after approval?
- One sample per loom per shift, or two for party orders?
- Are piece wages paid weekly or at month end?
- Price by module, or one price?
- Product name and domain.

For the accountant or labour consultant:

- Credit note rules and time limit, the one-year rule for material at jobworkers, e-way bill and challan for loans between own companies.
- GST rates and HSN codes, fair value between related companies, GST and TDS on agent commission, sale of a loom between own companies.
- Legal limits on wage deductions and the notice needed before a wage cut.

To settle inside the design (the mock disagrees with itself):

- Who edits process loss standards: super admin only, or admin too.
- Whether an admin can unlock an approved entry, or only the super admin.
- Sample rates for warping, checking, cutting and packing differ between screens.
- Cutting waste limit: 1% of kg or 0.6% of pieces.
- Yarn warning: a fixed number of days, or lead time plus safety days.
- Supervisor access to returns, loans and entries between own companies.
