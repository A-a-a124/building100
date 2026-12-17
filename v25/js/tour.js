/* Building 19 - two guided tours: Big picture (the highlights) and Detailed (every place, tool and mode, one stop each). Each stop: [view, zone, title, text, tab, enter, leave, gameLike] */
(function () {
  const B = window.B100, Wt = B.watch;
  const $ = (id) => document.getElementById(id);
  const fly = (p, t) => () => B.ui.flyTo(p, t, 1.3);
  const layer = (id, v) => { const c = $(id); if (c && c.checked !== v) { c.checked = v; c.dispatchEvent(new Event('change')); } };
  let dronesWere = false;

  const STOPS = [
    // ---------- the places ----------
    ['overview', null, 'Building 19', 'A 138 by 80 m materials warehouse with an open storage yard, inside a fenced site with its own gate, roads and car park. Stock arrives through 4 doors on the north side and leaves through 4 on the south side.'],
    ['rcv', 'RCV', 'Receiving', 'Trucks back onto the doors. After 5 minutes of paperwork a dock forklift drives into the trailer and unloads one pallet every 2 minutes into the staging lane.'],
    [null, 'QC', 'Quality inspection', 'Material is checked against the delivery documents. A green tag means accepted, red means on hold.'],
    ['rack', 'RACK', 'Pallet racking', '14 rows, A to N, 24 bays on 5 levels: 3,360 pallet positions. Loads show what they are: cartons, wooden crates, drums and cable reels.'],
    ['aisle', null, 'Inside an aisle', 'The view a forklift driver has. Click any pallet to see the material, quantity, owner and how long it has been there.'],
    ['team', null, 'The team', 'Mansour and Mohsen move light cartons along the walkways, Nasser and Abdullah (trainee) work in the office, and Ghazi supervises the floor.'],
    ['pipe', 'PIPE', 'Pipe yard', 'Cantilever racks hold bundles of 12 m pipe on three arm levels.'],
    [null, 'SHELF', 'Small parts store', 'Bin shelving for small, high-value spares. Workers carry these cartons by hand to the shipping lanes.'],
    [null, null, 'Rest area', 'Between the small parts store and the chemical store. At every meal break the team walks here along the walkways and sits down.', null, fly([42, 6, -6], [53, 0.5, 0])],
    ['haz', 'HAZ', 'Chemical Store', 'A fenced store with a spill-containment floor and permit-only entry. Drums sit on spill pallets and gas cylinders are chained in racks, each colour-coded by hazard class.'],
    ['yard', 'YARD', 'Open storage yard', 'Line pipe, cable drums, steel sections and containers stored outside.'],
    ['dsp', 'DSP', 'Shipping and issue', 'Forklifts gather the pallets for each issue order in front of a door, then the collecting truck loads them.'],
    // ---------- how it moves ----------
    ['overview', null, 'A live simulation', 'Everything moves on its own: trucks, orders, forklifts and people. The bar at the bottom sets the speed, the workload and the number of forklifts, and the tiles show the numbers live.'],
    ['team', null, 'Forklifts drive safely', 'Forklifts keep right so two can pass, give way at crossings, wait for a forklift that is lifting and stop for anyone in front. A red ring and beacon warn when someone is within 5 m.', 'safety'],
    ['overview', null, 'Day, night and shifts', 'The light follows the clock: sunrise, dusk and night with lamps and headlights. Three shifts, each with a meal break, and a handover summary at every change.', null, () => B.env.setLight(21), () => B.env.setLight(null)],
    ['yard', null, 'Weather', 'Summer heat stops outdoor work at midday, and dust storms slow the trucks and cut visibility.', 'weather'],
    // ---------- what a twin is ----------
    ['overview', null, 'How a twin works', 'Sensors read the real warehouse, the twin mirrors it, and decisions go back to the floor. Watch the loop with live values.', null, () => B.howItWorks.open(), () => B.howItWorks.close()],
    ['overview', null, 'Sensors feed the twin', 'RFID gates, door sensors, rack fill sensors, climate and gas sensors and forklift trackers send their readings up to the twin. The readings are simulated.', null, () => B.sensors.setOn(true), () => B.sensors.setOn(false)],
    // ---------- safety ----------
    ['overview', null, 'Safety Watch', '16 cameras check every position against the walkways, the chemical store and the forklifts, and log who, what, where and when. The detections are simulated.', 'watch', () => Wt.setCams(true), () => Wt.setCams(false)],
    ['overview', null, 'The live camera feed', 'Each camera shows what it sees with detection boxes: people, forklifts with their speed, and anything breaking a rule in red.', null, () => { Wt.setCams(true); Wt.openCam(Wt.CAMS[5]); }, () => { Wt.closeCam(); Wt.setCams(false); }],
    ['top', null, 'Where the rules are broken', 'The violations heatmap shows the hot spots. Each suggested fix, such as a barrier, a permit lock or a PPE station, is built in the model and cuts that violation by about 70%.', 'watch', () => Wt.setHeat(true), () => Wt.setHeat(false)],
    ['overview', null, 'Supervisor\'s experience', 'A one-minute film: Ghazi checks the twin, the cameras flag two workers, he walks over and each problem is put right on the spot. Start it from Watch, then Supervisor\'s experience.'],
    ['haz', null, 'Chemical storage rules', 'Incompatible chemicals stored too close together are flagged, with a one-click fix that moves them.', 'hazmat'],
    ['overview', null, 'Fire drill', 'Pick a fire scenario, sound the alarm and watch everyone walk to the assembly points. The drill is timed and kept in a history.', 'drill'],
    ['dsp', null, 'Pick accuracy', 'A few picks take the wrong material or quantity. The dispatch check catches most of them before they leave.', 'errors'],
    ['overview', null, 'Spot the hazard and training', 'Two learning tools for new starters: find five hidden hazards in 60 seconds, or work through six timed challenges.', 'spot', null, null, true],
    // ---------- running the shift ----------
    ['overview', null, 'Alerts and the daily task list', 'The bell collects what needs attention: full rows, critical spares, chemical storage breaches, broken forklifts, trucks waiting and safety tickets.', 'alerts'],
    ['overview', null, 'What happened', 'Pick the last 10 minutes, the last hour or the last shift, and get the trucks, pallets, orders, safety events and breakdowns, with a summary ready to copy.', 'recap'],
    ['overview', null, 'Shift handover', 'At every shift change a summary is ready for the incoming shift: what was done, what is open, and the alerts.', 'handover'],
    ['overview', null, 'Look ahead', 'The twin runs the next 8 hours from the exact state of the warehouse and warns about queues, full rows and busy forklifts before they happen.', 'predict'],
    ['overview', null, 'Best setup', 'It tries every combination of fleet size, slotting, picking method and charging plan, and shows the winner.', 'optimize'],
    ['overview', null, 'Why this number', 'Click any tile at the bottom and the twin explains what is driving it, ranked, with a link to the place.', null, () => B.why.show('util'), () => { const c = document.querySelector('.whycard'); if (c) c.hidden = true; }],
    ['overview', null, 'Time machine', 'The twin records itself. Go back to any moment of the last hours, replay it, and jump to each event. In Watch, then Time machine.'],
    ['rcv', null, 'Follow a pallet', 'Follow one pallet from the truck to the rack and out again, with every step timed. In Watch, then Follow a pallet.'],
    ['rcv', null, 'Carriers and the gate', 'Every truck has a transport company and a booked slot: who came on time, who was late, and how long trucks waited.', 'carriers'],
    ['overview', null, 'Forklift fleet', 'Batteries drain and recharge, forklifts break down and go for repair, and a preventive plan can be tested.', 'fleet'],
    ['dsp', null, 'Cross-docking and returns', 'Part of the incoming pallets go straight to shipping. Material sent back from sites is inspected, then restocked, repaired or scrapped.', 'crossdock'],
    ['rack', null, 'Place your own order', 'Pick materials, send an order and watch the forklifts pick it and the truck take it away. A pallet can also be moved by hand.', 'order'],
    ['overview', null, 'What if', 'Close a dock door or a rack row, try a peak day or one forklift fewer, and watch the numbers change.', 'whatif'],
    ['top', null, 'Change the layout', 'Draw a walkway or drag a double rack row with the mouse. The forklifts use the new layout straight away.', 'layout'],
    ['overview', null, 'Live events', 'Make something happen with one click: a truck, an urgent order, a breakdown, a dust storm, a blocked exit, a missing helmet or a fire drill.', null, () => B.events.open(), () => { const m = document.querySelector('.evmenu'); if (m) m.hidden = true; }],
    ['team', null, 'Close-up view', 'Frame any worker or forklift from a few metres away and follow them, with their day in numbers: how far they went and what held them up.', 'eyes'],
    // ---------- stock ----------
    ['rack', null, 'What the stock is worth', 'Value in riyals, ABC and XYZ classes, frozen stock that has not moved for a year, and what each pallet costs to keep.', 'value'],
    ['rack', null, 'Who owns what', 'The warehouse stores for Aramco and other companies: space, stock and the monthly storage charge for each.', 'owners'],
    ['overview', null, 'Demand forecast', 'Each material is forecast 12 weeks ahead, and minimum and maximum levels can follow the forecast.', 'demand'],
    ['aisle', null, 'Cycle counts', 'A few locations are counted every working day instead of one big yearly stock-take.', 'count'],
    ['aisle', null, 'What if we add drones?', 'One click adds two drones: one counts the high rack levels, the other surveys the yard. The card shows what they are worth: hours saved, counts at height, accuracy and payback.', null, () => { dronesWere = B.droneAddon.on(); B.droneAddon.set(true); }, () => { if (!dronesWere) B.droneAddon.set(false); }],
    ['rack', null, 'Slotting', 'Fast movers go close to shipping and low in the racks. The travel saving is shown in metres and hours.', 'slotting'],
    ['overview', null, 'Your own data', 'Load a stock export from SAP or a WMS and the racks fill with your real stock. A real day of receipts and issues can be replayed too, and every change is logged.', 'data'],
    ['overview', null, 'Compare and forecast', 'Compare two set-ups side by side, and see when the racks will be full.', 'compare'],
    // ---------- for management ----------
    ['overview', null, 'Return on investment', 'Each improvement is costed from the model, with its yearly saving and payback time.', 'roi'],
    ['overview', null, 'Before and after, targets and the report', 'Today against the warehouse with the improvements, KPI targets on every tile, and a monthly report ready to print.', 'beforeafter'],
    ['overview', null, 'Reality and the twin', 'Add a photo of the real warehouse, save the matching view, and slide between the photo and the model.', 'reality'],
    ['overview', null, 'About this model', 'Every assumption and where each number comes from, so nothing is a black box.', 'about'],
    // ---------- ways to show it ----------
    ['overview', null, 'Cinema', 'Sit back: the camera plays the warehouse shot by shot, with live captions. In Watch, then Cinema.'],
    ['overview', null, 'Present', 'The Present button at the top runs a three-minute show for management with captions that quote the live numbers.'],
    ['overview', null, 'Ask the twin', 'Type a question in plain English in the left panel, such as "which row is fullest?" or "what happened in the last hour?", and the twin answers and flies there.'],
    ['overview', null, 'Find, scan and the site map', 'Search for any material or location, scan a label with a phone, or click the site map to jump around.'],
    ['rack', null, 'Tools', 'Rack cutaway slices the racks at any row, Photo mode saves a clean picture, and Copy link shares this exact view.'],
    ['overview', null, 'Walk and drive', 'Walk the floor at eye level, or drive a forklift with the keyboard and deliver a pallet.', null, null, null, true],
    ['overview', null, 'Formal view', 'The Formal button at the top hides the game-like parts and sound for a management audience.'],
    ['overview', null, 'Your turn', 'Explore on your own: click anything, change the workload and forklifts at the bottom, and watch the numbers respond.'],
  ];

  // ---------- Big picture: the highlights only ----------
  const PICK = ['Building 19', 'A live simulation', 'Pallet racking', 'How a twin works', 'Safety Watch', 'The live camera feed', 'Where the rules are broken', 'Look ahead', 'What if', 'Ask the twin', 'What if we add drones?', 'Your own data', 'Return on investment', 'Present'];
  const more = (v) => { const b = $('tourMore'); if (b) b.hidden = !v; };
  const BIG = PICK.map((t) => STOPS.find((x) => x[2] === t)).filter(Boolean).concat([
    ['overview', null, 'That is the big picture', 'Every other feature, one by one, is in the Detailed tour. Continue with it below, or explore on your own.', null, () => more(true), () => more(false)],
  ]);
  const TOURS = { big: [BIG, 'Big picture'], detail: [STOPS, 'Detailed'] };
  const mins = (l) => Math.max(1, Math.round((l.length * 9) / 60));

  const css = document.createElement('style');
  css.textContent = `
  .tourpick .box { max-width: 560px; gap: 14px; }
  .tourpick h3 { margin: 0; font: 700 20px var(--f-display); }
  .tourpick .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .tourpick .opt { text-align: left; display: grid; gap: 6px; padding: 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); color: inherit; cursor: pointer; font: inherit; }
  .tourpick .opt:hover, .tourpick .opt:focus-visible { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent) inset; outline: none; }
  .tourpick .opt b { font: 700 16px var(--f-display); }
  .tourpick .opt small { color: var(--accent); font-weight: 600; text-transform: uppercase; letter-spacing: .05em; font-size: 11px; }
  .tourpick .opt span { color: var(--muted); font-size: 13px; }
  @media (max-width: 560px) { .tourpick .opts { grid-template-columns: 1fr; } }`;
  document.head.appendChild(css);

  const pick = document.createElement('div');
  pick.className = 'intro tourpick'; pick.hidden = true;
  pick.innerHTML = `<div class="box" role="dialog" aria-labelledby="tpT">
    <h3 id="tpT">Choose a guided tour</h3>
    <div class="opts">
      <button class="opt" data-k="big"><small>${BIG.length} stops, about ${mins(BIG)} min</small><b>Big picture</b><span>The highlights: the live warehouse, the twin, safety, planning ahead and the value. Best for a first look.</span></button>
      <button class="opt" data-k="detail"><small>${STOPS.length} stops, about ${mins(STOPS)} min</small><b>Detailed</b><span>Every place, tool and mode, one stop each, in order. Back and Next move at your own pace.</span></button>
    </div>
    <div class="row"><button class="btn" data-k="">Cancel</button></div>
  </div>`;
  document.body.appendChild(pick);
  pick.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (b) { pick.hidden = true; if (b.dataset.k) start(b.dataset.k); } else if (e.target === pick) pick.hidden = true;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pick.hidden = true; });

  function start(k) {
    const [list, name] = TOURS[k] || TOURS.big;
    B.ui.stopTour(); B.ui.setTour(list, name); B.ui.showTour(0);
  }
  function menu() { B.ui.stopTour(); pick.hidden = false; pick.querySelector('.opt').focus(); }

  // "Continue with the detailed tour" on the last Big picture stop
  const mb = document.createElement('button');
  mb.className = 'btn'; mb.id = 'tourMore'; mb.hidden = true; mb.textContent = 'Continue with the detailed tour';
  $('tourNext').before(mb);
  mb.addEventListener('click', () => start('detail'));
  const id = $('introDetail');
  if (id) id.addEventListener('click', () => { $('introClose').click(); start('detail'); });

  B.ui.setTour(STOPS, 'Detailed');
  B.tours = { start, menu, big: BIG, detail: STOPS };
})();
