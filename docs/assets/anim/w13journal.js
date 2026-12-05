// One journaled append, crash-tested at every moment: W13 class 2, Section 7.5 (Figures 7.6 to 7.10 and the table of
// the five moments), with the transaction of Section 7.2 and the four-step protocol of Section 7.4.
// One picture: the disk as one box, the three homes of the append on top (inode 6, the data bitmap, block 4) and the
// journal's five slots below them (TxB, the new inode, the new bitmap, the new data, TxE). The actor, the file system,
// sits under the disk; the protocol is the list on the left, with a marker on the step it is at. Each moment has one
// main arrow, from the file system to the blocks the step writes (or, at moment 2, the disk's report back to it).
// A block written at this step turns yellow. The verdict under the picture is the table's "crash now" column.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  // the protocol as Section 7.4 lists it; numbered lines are the page's step numbers, the rest wraps the same words
  var code = [
    { n: 1, text: "Journal write." },
    { n: null, text: "Write TxB and the three blocks to the" },
    { n: null, text: "journal, all at once; wait until they" },
    { n: null, text: "are on the disk." },
    { n: 2, text: "Journal commit." },
    { n: null, text: "Write TxE, one sector; wait." },
    { n: null, text: "The transaction is now committed." },
    { n: 3, text: "Checkpoint." },
    { n: null, text: "Write the three blocks to their homes." },
    { n: 4, text: "Free." },
    { n: null, text: "Later, mark the transaction done, so that" },
    { n: null, text: "its space in the journal can be used again." }
  ];

  // block states: "none" (no transaction of ours), "sent" (sent, not surely written), "on" (new, on the disk),
  // "old" (old contents), "free" (journal space free again). hot: written at this step (yellow).
  // journal slots: TxB, inode, bitmap, data, TxE. homes: inode, bitmap, data.
  function J(a) { return a.split(""); }   // one letter per slot: n none, s sent, o on, f free
  var steps = [{
    label: "Start",
    text: "Before the append, the three homes hold the old versions: inode 6 points to block 3 only, the bitmap has bit 4 at 0, and block 4 holds old bytes. The journal holds no transaction of ours.",
    at: [],
    state: { j: J("nnnnn"), jhot: [], h: ["old", "old", "old"], hhot: [], fs: "about to append", txn: "no transaction of ours" },
    acts: []
  }, {
    label: "Moment 1",
    text: "Step 1: the file system sends TxB, the new inode, the new bitmap and the new data to the journal, as one request. They may land in any order. TxE is not sent, and the homes are untouched.",
    at: [{ who: "FS", line: 1 }],
    state: { j: J("ssssn"), jhot: [0, 1, 2, 3], h: ["old", "old", "old"], hhot: [], fs: "sent 4 blocks, waits", txn: "17: in flight, no TxE" },
    acts: [{ kind: "journal", slots: [0, 3], label: "step 1: TxB + 3 blocks" }],
    event: "Crash now: no TxE, so recovery skips the transaction → the old file.", eventKind: "info"
  }, {
    label: "Moment 2",
    text: "The disk reports the four journal blocks written, so the wait of step 1 is over. TxE is still not sent, and the homes are untouched.",
    at: [{ who: "FS", line: 1 }],
    state: { j: J("oooon"), jhot: [], h: ["old", "old", "old"], hhot: [], fs: "wait over", txn: "17: 4 blocks on the disk, no TxE" },
    acts: [{ kind: "report", slots: [0, 3], label: "disk: all 4 written" }],
    event: "Crash now: still no TxE, so skipped → the old file. The append is lost, but nothing is broken.", eventKind: "warn"
  }, {
    label: "Moment 3",
    text: "Step 2: TxE, one 512-byte sector numbered 17, is on the disk. The transaction is committed, and the homes still hold their old contents.",
    at: [{ who: "FS", line: 2 }],
    state: { j: J("ooooo"), jhot: [4], h: ["old", "old", "old"], hhot: [], fs: "committed", txn: "17: committed (TxB 17, TxE 17)" },
    acts: [{ kind: "journal", slots: [4, 4], label: "step 2: TxE, 1 sector" }],
    event: "Crash now: committed, so recovery copies the 3 blocks home → the new file.", eventKind: "good"
  }, {
    label: "Moment 4",
    text: "Step 3, the checkpoint, is under way. The new inode and the new data are home, the new bitmap is not yet. Looked at alone, these homes are a case of Section 5.4, the damage of Chapter 5.",
    at: [{ who: "FS", line: 3 }],
    state: { j: J("ooooo"), jhot: [], h: ["new", "old", "new"], hhot: [0, 2], fs: "copying home", txn: "17: committed (TxB 17, TxE 17)" },
    acts: [{ kind: "home", label: "step 3: copy the 3 blocks home" }],
    event: "Crash now: committed, so replayed again; 2 blocks written twice → the new file.", eventKind: "good"
  }, {
    label: "Moment 5",
    text: "All three blocks are home, the last of them the new bitmap. Step 4 marks transaction 17 done, so its journal space can be used again.",
    at: [{ who: "FS", line: 4 }],
    state: { j: J("fffff"), jhot: [], h: ["new", "new", "new"], hhot: [1], fs: "done", txn: "17: marked done, space free again" },
    acts: [{ kind: "journal", slots: [0, 4], label: "step 4: mark 17 done" }],
    event: "Crash now: nothing to replay; the append is already home → the new file.", eventKind: "good"
  }];

  // ---- the scene
  var NAVY = "#1f3864", GRN = "#2a7a6b", AMB = "#c8901e", YEL = "rgba(232,178,58,.30)", GTINT = "rgba(42,122,107,.13)";
  var LIGHT = "var(--md-default-fg-color--light)";
  var SLOT = [["TxB", "no. 17"], ["inode 6", "(new)"], ["bitmap", "(new)"], ["block 4", "new data"], ["TxE", "no. 17"]];
  var HOME = {
    old: [["inode 6", "→ block 3", "size 1 block"], ["data bitmap", "bit 3 = 1", "bit 4 = 0"], ["block 4", "old bytes", "(block 4 is free)"]],
    new: [["inode 6", "→ blocks 3, 4", "size 2 blocks"], ["data bitmap", "bit 3 = 1", "bit 4 = 1"], ["block 4", "new data", "appended bytes"]]
  };
  var HX = [12, 108, 204], HW = 90, HY = 42, HH = 66;              // homes row
  var JX0 = 12, JW = 52, JG = 5, JY = 142, JH = 44;               // journal row
  function jx(i) { return JX0 + i * (JW + JG); }
  var AX = 40, AY = 258, AW = 260, AH = 46;                        // the file system
  function scene(s, H, ctx) {
    var S = s.state, pv = ctx.prev ? ctx.prev.state : null, out = [];
    // the disk: one box, homes on top, journal below
    out.push(H.box(4, 4, 296, 194, { r: 10, stroke: LIGHT, sw: 1.6 }));
    out.push(H.text(12, 21, "the disk", { size: 12, weight: 700, anchor: "start" }));
    out.push(H.text(12, 34, "the homes (the real places)", { size: 10, anchor: "start", color: LIGHT }));
    S.h.forEach(function (v, i) {
      var hot = S.hhot.indexOf(i) >= 0, nw = v === "new", t = HOME[v][i];
      out.push(H.box(HX[i], HY, HW, HH, { r: 5, fill: hot ? YEL : nw ? GTINT : "var(--md-default-bg-color)", stroke: hot ? AMB : nw ? GRN : LIGHT, sw: hot ? 2.2 : 1.3, cls: hot ? "anim-new" : "" }));
      out.push(H.text(HX[i] + HW / 2, HY + 16, t[0], { size: 10.5, weight: 700, color: nw ? GRN : "var(--md-default-fg-color)" }));
      out.push(H.text(HX[i] + HW / 2, HY + 30, nw ? "(new)" : "(old)", { size: 10, weight: 700, color: nw ? GRN : LIGHT, cls: hot ? "anim-pop" : "" }));
      out.push(H.text(HX[i] + HW / 2, HY + 45, t[1], { size: 10, cls: hot ? "anim-pop" : "" }));
      out.push(H.text(HX[i] + HW / 2, HY + 58, t[2], { size: 10, color: LIGHT, cls: hot ? "anim-pop" : "" }));
    });
    out.push(H.text(12, 132, "the journal", { size: 10, anchor: "start", color: LIGHT }));
    S.j.forEach(function (v, i) {
      var x = jx(i), hot = S.jhot.indexOf(i) >= 0;
      var fill = hot ? YEL : v === "o" ? GTINT : v === "f" ? "var(--md-default-fg-color--lightest)" : "var(--md-default-bg-color)";
      var stroke = hot ? AMB : v === "o" ? GRN : "var(--md-default-fg-color--lighter)";
      out.push(H.box(x, JY, JW, JH, { r: 4, fill: fill, stroke: stroke, sw: hot ? 2.2 : 1.3, dash: v === "s" || v === "n", cls: hot ? "anim-new" : "" }));
      var c = v === "n" || v === "f" ? LIGHT : v === "o" ? GRN : "var(--md-default-fg-color)";
      out.push(H.text(x + JW / 2, JY + 19, SLOT[i][0], { size: 10.5, weight: 700, color: c, cls: hot ? "anim-pop" : "" }));
      out.push(H.text(x + JW / 2, JY + 34, SLOT[i][1], { size: 10, color: c, cls: hot ? "anim-pop" : "" }));
    });
    var tchg = pv && pv.txn !== S.txn;
    out.push(H.text(292, 132, S.txn, { size: 10.5, weight: 700, anchor: "end", color: S.j[4] === "o" ? GRN : NAVY, cls: tchg ? "anim-new" : "" }));
    // the actor
    out.push(H.box(AX, AY, AW, AH, { r: 8, fill: "rgba(31,56,100,.10)", stroke: NAVY, sw: 1.6 }));
    out.push(H.text(AX + AW / 2, AY + 19, "the file system", { size: 12, weight: 700, color: NAVY }));
    out.push(H.text(AX + AW / 2, AY + 37, S.fs, { size: 11, cls: pv && pv.fs !== S.fs ? "anim-new" : "" }));
    // the one main arrow of the step
    (s.acts || []).forEach(function (a) {
      if (a.kind === "home") {
        out.push(H.box(HX[0] - 3, HY - 3, HX[2] + HW - HX[0] + 6, HH + 6, { r: 7, fill: "none", stroke: AMB, sw: 1.2, dash: true, cls: "anim-new" }));
        out.push(H.arrow(AX + AW + 2, AY + AH / 2, HX[2] + HW + 5, HY + HH / 2, { color: NAVY, sw: 2.4, bend: [44, 0] }));
        var hw = a.label.length * 6.3 + 12;
        out.push(H.box(200 - hw / 2, 223, hw, 19, { r: 4, stroke: NAVY, sw: 1, cls: "anim-new" }));
        out.push(H.text(200, 237, a.label, { size: 11, weight: 600, color: NAVY, cls: "anim-new" }));
        return;
      }
      var x1 = jx(a.slots[0]) - 3, x2 = jx(a.slots[1]) + JW + 3;
      out.push(H.box(x1, JY - 3, x2 - x1, JH + 6, { r: 6, fill: "none", stroke: a.kind === "report" ? GRN : AMB, sw: 1.2, dash: true, cls: "anim-new" }));
      var tx = (x1 + x2) / 2, w = a.label.length * 6.3 + 12, lx = tx > 200 ? tx - w / 2 - 10 : tx + w / 2 + 10;
      var col = a.kind === "report" ? GRN : NAVY;
      if (a.kind === "report") out.push(H.arrow(tx, JY + JH + 5, tx, AY - 2, { color: col, sw: 2.4 }));
      else out.push(H.arrow(tx, AY - 2, tx, JY + JH + 5, { color: col, sw: 2.4 }));
      out.push(H.box(lx - w / 2, 223, w, 19, { r: 4, stroke: col, sw: 1, cls: "anim-new" }));
      out.push(H.text(lx, 237, a.label, { size: 11, weight: 600, color: col, cls: "anim-new" }));
    });
    // legend
    [[6, 322, "new, on the disk", GTINT, GRN, false], [170, 322, "written at this step", YEL, AMB, false],
     [6, 338, "dashed: sent, not yet surely on the disk", "var(--md-default-bg-color)", LIGHT, true]].forEach(function (L) {
      out.push(H.box(L[0], L[1] - 9, 12, 11, { r: 2, fill: L[3], stroke: L[4], sw: 1.2, dash: L[5] }));
      out.push(H.text(L[0] + 16, L[1], L[2], { size: 10, anchor: "start", color: LIGHT }));
    });
    return out.join("");
  }

  window.OS_ANIMS.w13journal = {
    title: "One journaled append, crash-tested at moments 1 to 5 (Figures 7.6 to 7.10)",
    interval: 4800, threads: ["FS"], colors: { FS: NAVY },
    code: code, codeTitle: "The protocol (Section 7.4)",
    sceneBox: "0 0 360 344", scene: scene,
    variants: [{ key: "walk", label: "moments 1 to 5", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
