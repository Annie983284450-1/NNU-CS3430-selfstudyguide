// When to write the data if only metadata is journaled: W13 class 2, Sections 8.2 and 8.3 (Figures 8.2 and 8.3).
// Tab 1 is try 1 of Section 8.2 (the data after the commit), crashed at moment 3 of its trace table: TxB, the new
// inode and the new bitmap into the journal, then TxE, then the power fails before the data write; replay copies the
// inode and the bitmap home, and inode 6 points at block 4's old bytes. Tab 2 is ordered journaling as Section 8.3
// lists it (data write, journal metadata write, commit, checkpoint, free), with each step's "a crash now" from the
// page's trace table. Step 4 is split at the table's moment "step 4 part way".
// Left: the steps as the page numbers them; the marker sits on the step being done. Right: one disk, its journal on
// top (journal superblock, TxB, inode 6, data bitmap, TxE) and the home blocks below (inode 6, the data bitmap,
// block 4). The actor (the file system, the crash, recovery) is at the left, and each step is one arrow from it to
// the block(s) it writes. A block that changed at this step is yellow.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};

  var codeTry1 = [
    { n: null, text: "// try 1: the data after the commit" },
    { n: 1, text: "Journal metadata write:" },
    { n: null, text: "   TxB, the new inode and the new bitmap" },
    { n: null, text: "   into the journal; wait." },
    { n: 2, text: "Journal commit:" },
    { n: null, text: "   TxE into the journal; wait." },
    { n: null, text: "   The transaction is committed." },
    { n: 3, text: "Data write:" },
    { n: null, text: "   the new data into block 4." },
    { n: 4, text: "Checkpoint metadata:" },
    { n: null, text: "   the new inode and the new bitmap home." },
    { n: 5, text: "Free:" },
    { n: null, text: "   later, give the journal space back." },
    { n: null, text: " " },
    { n: null, text: "// after a crash:" },
    { n: "R", text: "replay copies home every transaction" },
    { n: null, text: "   that has its TxE and skips the others." }
  ];
  var codeOrdered = [
    { n: null, text: "// ordered journaling" },
    { n: 1, text: "Data write:" },
    { n: null, text: "   the new data into block 4." },
    { n: 2, text: "Journal metadata write:" },
    { n: null, text: "   TxB, the new inode and the new bitmap" },
    { n: null, text: "   into the journal." },
    { n: 3, text: "Journal commit:" },
    { n: null, text: "   TxE, only after steps 1 and 2 are both" },
    { n: null, text: "   on the disk; wait." },
    { n: null, text: "   The transaction is committed." },
    { n: 4, text: "Checkpoint metadata:" },
    { n: null, text: "   the new inode and the new bitmap home." },
    { n: 5, text: "Free:" },
    { n: null, text: "   later, mark the transaction free in the" },
    { n: null, text: "   journal superblock." }
  ];

  // state: j = journal blocks written {txb, ino, bmp, txe}, freed (the transaction freed in the journal superblock),
  // h = home blocks {ino: "old" | "new", bmp: "old" | "new", b4: "old" | "new"}, crash (the power has failed),
  // actor: "fs" | "crash" | "rec"
  function st(j, h, o) {
    o = o || {};
    return { j: { txb: j[0], ino: j[1], bmp: j[2], txe: j[3] }, freed: !!o.freed,
             h: { ino: h[0], bmp: h[1], b4: h[2] }, crash: !!o.crash, actor: o.actor || "fs" };
  }
  var OLD = ["old", "old", "old"];

  var try1 = [{
    label: "Start",
    text: "diary.txt is inode 6, which points to block 3. Bit 4 of the data bitmap is clear, and block 4 is free and still holds old bytes. Try 1 puts only the metadata into the journal and writes the data after the commit.",
    at: [], state: st([0, 0, 0, 0], OLD), acts: []
  }, {
    label: "Step 1",
    text: "Journal metadata write: TxB, the new inode and the new bitmap go into the journal, and the file system waits. The new data is not in the journal.",
    at: [{ who: "now", line: 1 }], state: st([1, 1, 1, 0], OLD),
    acts: [{ to: ["j.txb", "j.ino", "j.bmp"], label: "1: journal write" }],
    event: "A crash now: no TxE, so the transaction is skipped. The append is lost, nothing is broken.", eventKind: "info"
  }, {
    label: "Step 2",
    text: "Journal commit: TxE goes into the journal, and the transaction is committed. Block 4 still holds old bytes.",
    at: [{ who: "now", line: 2 }], state: st([1, 1, 1, 1], OLD),
    acts: [{ to: ["j.txe"], label: "2: TxE" }],
    event: "TxE is on the disk while block 4 still holds old bytes.", eventKind: "warn"
  }, {
    label: "Crash",
    text: "The power fails now, after step 2 and before step 3. The data write never happens, and every home block is still old.",
    at: [{ who: "crash", line: 3 }], state: st([1, 1, 1, 1], OLD, { crash: true, actor: "crash" }),
    acts: [{ to: ["h.b4"], label: "3: never written", fail: true }],
    event: "Moment 3: the journal holds a committed transaction without the data.", eventKind: "bad"
  }, {
    label: "Recovery",
    text: "At the next start, replay finds TxE and copies the new inode and the new bitmap home. Inode 6 now points to blocks 3 and 4, and bit 4 is set: the two records agree, so even fsck would find nothing.",
    at: [{ who: "replay", line: "R" }], state: st([1, 1, 1, 1], ["new", "new", "old"], { crash: true, actor: "rec" }),
    acts: [{ to: ["h.ino", "h.bmp"], label: "replay" }],
    event: "Inode 6 points at block 4's old bytes: the file reads garbage. Replay cannot repair it, because block 4 is not in the journal.", eventKind: "bad"
  }];

  var ordered = [{
    label: "Start",
    text: "The same disk: inode 6 points to block 3, bit 4 is clear, and block 4 holds old bytes. Ordered journaling puts only the metadata into the journal and writes the data home before the commit.",
    at: [], state: st([0, 0, 0, 0], OLD), acts: []
  }, {
    label: "Step 1",
    text: "Data write: the new data goes into block 4, its home. It is written once, and never into the journal.",
    at: [{ who: "now", line: 1 }], state: st([0, 0, 0, 0], ["old", "old", "new"]),
    acts: [{ to: ["h.b4"], label: "1: data write" }],
    event: "A crash now: no TxE, skipped. Block 4 may hold the new data, but nothing points to it and bit 4 is clear: the append is lost, nothing is broken.", eventKind: "info"
  }, {
    label: "Step 2",
    text: "Journal metadata write: TxB, the new inode and the new bitmap go into the journal. Steps 1 and 2 may run at the same time, and the disk may finish their blocks in any order.",
    at: [{ who: "now", line: 2 }], state: st([1, 1, 1, 0], ["old", "old", "new"]),
    acts: [{ to: ["j.txb", "j.ino", "j.bmp"], label: "2: journal write" }],
    event: "A crash now: no TxE, skipped; the same.", eventKind: "info"
  }, {
    label: "Step 3",
    text: "Journal commit: TxE is sent only after steps 1 and 2 are both on the disk, and the transaction is committed. Block 4 already holds the new data.",
    at: [{ who: "now", line: 3 }], state: st([1, 1, 1, 1], ["old", "old", "new"]),
    acts: [{ to: ["j.txe"], label: "3: TxE" }],
    event: "A crash now: the new inode and the new bitmap are replayed home, and inode 6 points at block 4, which holds the new data. The append survives.", eventKind: "good"
  }, {
    label: "Step 4, part way",
    text: "Checkpoint metadata: the new inode goes home first. Inode 6 now points to blocks 3 and 4; the new bitmap is not home yet.",
    at: [{ who: "now", line: 4 }], state: st([1, 1, 1, 1], ["new", "old", "new"]),
    acts: [{ to: ["h.ino"], label: "4: inode home" }],
    event: "A crash now: both are replayed again; the append survives.", eventKind: "good"
  }, {
    label: "Step 4, done",
    text: "The new bitmap goes home too, and bit 4 is set. Both metadata blocks are home.",
    at: [{ who: "now", line: 4 }], state: st([1, 1, 1, 1], ["new", "new", "new"]),
    acts: [{ to: ["h.bmp"], label: "4: bitmap home" }]
  }, {
    label: "Step 5",
    text: "Free: later, the transaction is marked free in the journal superblock. The writes: 1 data write, 4 journal blocks and 2 checkpoint writes make 7, against 8 for data journaling.",
    at: [{ who: "now", line: 5 }], state: st([1, 1, 1, 1], ["new", "new", "new"], { freed: true }),
    acts: [{ to: ["j.sb"], label: "5: free" }],
    event: "A crash now: nothing to replay; the append survives. Whenever TxE is on the disk, block 4 already holds the new data.", eventKind: "good"
  }];

  // ---- the scene
  var NAVY = "#1f3864", RED = "#b23a48", TEAL = "#2a7a6b", GREEN = "#2e7d32";
  var YEL = "rgba(232,178,58,.38)", AMB = "#c8901e";
  var light = "var(--md-default-fg-color--light)", fg = "var(--md-default-fg-color)";
  var JY = 30, JH = 48, HY = 142, HH = 52;
  var CELLS = {
    "j.sb": [74, 56, "j"], "j.txb": [134, 52, "j"], "j.ino": [190, 52, "j"], "j.bmp": [246, 52, "j"], "j.txe": [302, 52, "j"],
    "h.ino": [74, 90, "h"], "h.bmp": [168, 90, "h"], "h.b4": [262, 90, "h"]
  };
  function rect(k) { var c = CELLS[k]; return c[2] === "j" ? [c[0], JY, c[1], JH] : [c[0], HY, c[1], HH]; }
  function val(S, k) {
    var p = k.split(".");
    if (k === "j.sb") return S.freed;
    return p[0] === "j" ? S.j[p[1]] : S.h[p[1]];
  }

  function scene(s, H, ctx) {
    var S = s.state, P = ctx.prev ? ctx.prev.state : null, out = [];
    function changed(k) { return P && val(P, k) !== val(S, k); }
    // the disk: one outline holding the journal and the home blocks
    out.push(H.box(68, 4, 290, 236, { r: 10, stroke: light, sw: 1.6 }));
    out.push(H.text(74, 22, "the journal", { size: 10.5, weight: 700, anchor: "start", color: NAVY }));
    out.push(H.text(352, 234, "the disk", { size: 10, anchor: "end", color: light }));
    out.push(H.text(74, 234, "home blocks", { size: 10.5, weight: 700, anchor: "start", color: NAVY }));

    Object.keys(CELLS).forEach(function (k) {
      var r = rect(k), cx = r[0] + r[2] / 2, v = val(S, k), hot = changed(k), lines, bold = true;
      var fill = "var(--md-code-bg-color)", stroke = "var(--md-default-fg-color--lighter)", dash = false, tcol = fg;
      if (k === "j.sb") lines = ["journal", "superblock"].concat(S.freed ? ["tx freed"] : []);
      else if (k.charAt(0) === "j") {
        var nm = { "j.txb": ["TxB"], "j.ino": ["inode 6", "(new)"], "j.bmp": ["data", "bitmap", "(new)"], "j.txe": ["TxE"] }[k];
        if (v) { lines = nm; if (S.freed) { tcol = light; dash = true; fill = "var(--md-default-bg-color)"; } }
        else { lines = ["empty"]; bold = false; tcol = light; dash = true; fill = "var(--md-default-bg-color)"; }
      } else if (k === "h.ino") lines = ["inode 6 (" + v + ")", "points to", v === "new" ? "blocks 3, 4" : "block 3"];
      else if (k === "h.bmp") lines = ["data bitmap (" + v + ")", "bit 3 = 1", "bit 4 = " + (v === "new" ? 1 : 0)];
      else lines = ["block 4", v === "new" ? "new data" : "old bytes"];
      if (k === "h.b4" && S.h.ino === "new" && v === "old") { fill = "rgba(178,58,72,.14)"; stroke = RED; }
      if (hot) { fill = YEL; stroke = AMB; dash = false; }
      out.push(H.box(r[0], r[1], r[2], r[3], { r: 5, fill: fill, stroke: stroke, sw: hot ? 2 : 1.3, dash: dash, cls: hot ? "anim-new" : "" }));
      var n = lines.length, lh = 12, y0 = r[1] + r[3] / 2 - (n - 1) * lh / 2 + 4;
      lines.forEach(function (t, i) {
        var first = i === 0;
        out.push(H.text(cx, y0 + i * lh, t, { size: first ? 10.5 : 10, weight: (first && bold) || (k === "j.sb" && i === 2) ? 700 : 400,
          italic: t === "empty", color: k === "j.sb" && i === 2 ? AMB : tcol, cls: hot ? "anim-pop" : "" }));
      });
    });
    // committed mark
    if (S.j.txe && !S.freed) out.push(H.text(328, 22, "committed", { size: 10, weight: 700, color: NAVY }));
    // the pointer from inode 6 (home) to block 4, once the home inode is the new one
    if (S.h.ino === "new") {
      var bad = S.h.b4 === "old", pc = bad ? RED : GREEN;
      out.push('<path d="M119,' + (HY + HH) + ' Q212,' + (HY + HH + 34) + ' 300,' + (HY + HH + 2) + '" style="fill:none;stroke:' + pc + ';stroke-width:1.6" stroke-dasharray="4 3"/>');
      out.push('<polyline points="294,' + (HY + HH + 11) + ' 300,' + (HY + HH + 2) + ' 303,' + (HY + HH + 12) + '" style="fill:none;stroke:' + pc + ';stroke-width:1.6"/>');
      out.push(H.text(212, HY + HH + 30, bad ? "pointer to old bytes" : "pointer to the new data", { size: 10, weight: 700, color: pc }));
    }
    // the actor, at the left
    var A = { fs: ["file", "system", NAVY], crash: ["⚡", "crash", RED], rec: ["recovery", "(replay)", TEAL] }[S.actor];
    var AX = 4, AY = 90, AW = 58, AH = 40;
    out.push(H.box(AX, AY, AW, AH, { r: 8, fill: "var(--md-default-bg-color)", stroke: A[2], sw: 1.8 }));
    out.push(H.lines(AX + AW / 2, AY + 17, [A[0], A[1]], { size: 10.5, weight: 700, color: A[2], lh: 13 }));
    // one arrow: to the block, or the group of blocks, this step writes
    (s.acts || []).forEach(function (a) {
      var rs = a.to.map(rect), x1 = Math.min.apply(null, rs.map(function (r) { return r[0]; })),
          x2 = Math.max.apply(null, rs.map(function (r) { return r[0] + r[2]; })), top = rs[0][1], h = rs[0][3];
      var isJ = top === JY, col = a.fail ? RED : A[2];
      if (rs.length > 1) out.push(H.box(x1 - 3, top - 3, x2 - x1 + 6, h + 6, { r: 7, fill: "transparent", stroke: col, sw: 1.6, cls: "anim-new" }));
      var tx = (x1 + x2) / 2, ty = isJ ? top + h + 4 : top - 4;
      var lx = isJ ? Math.max(tx, 140) : Math.max(tx, 196), ly = isJ ? 100 : 124;
      out.push(H.arrow(AX + AW, AY + AH / 2, tx, ty, { color: col, sw: 2.2, dash: !!a.fail, label: a.label, lpos: [Math.min(lx, 300), ly], bend: [0, isJ ? 10 : -6] }));
      if (a.fail) out.push(H.mark(rs[0][0] + rs[0][2] - 10, top + 18, false));
    });
    // the crash band under the disk
    if (S.crash) out.push(H.box(68, 248, 290, 22, { r: 6, fill: "rgba(178,58,72,.12)", stroke: RED, sw: 1.2 }) +
      H.text(213, 263, S.actor === "crash" ? "⚡ power fails between step 2 and step 3" : "after the crash: records agree, file reads garbage", { size: 10.5, weight: 700, color: RED }));
    return out.join("");
  }

  window.OS_ANIMS.w13ordered = {
    title: "Metadata journaling: the data after the commit, or the data first",
    interval: 4600,
    threads: ["now", "crash", "replay"],
    colors: { now: NAVY, crash: RED, replay: TEAL },
    sceneBox: "0 0 360 276",
    scene: scene,
    code: codeTry1,
    codeTitle: "the steps, as Section 8.2 lists them",
    variants: [
      { key: "after", label: "Data after the commit", steps: try1, code: codeTry1, codeTitle: "try 1, as Section 8.2 lists it" },
      { key: "first", label: "Data first (ordered)", steps: ordered, code: codeOrdered, codeTitle: "ordered journaling, as Section 8.3 lists it" }
    ]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
