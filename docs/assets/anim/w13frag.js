// Free space falls apart, and a new file is split: W13 class 1, Section 1.3 (Figure 1.4). One picture: the data region
// of 10 blocks as one strip; the free list drawn as a chain over the free blocks, from its head box at the top; the
// actor below the strip (the file system while it deletes and hands out blocks, then the disk arm while it reads T).
// Each step has one main arrow; the blocks a step changes (or reads) turn yellow. No code on this page.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  var FILE = { P: "#1f3864", Q: "#1f6f8b", R: "#b8560f", S: "#6b4fa0", T: "#b23a48" };
  var FULL = ["P1", "P2", "P3", "Q1", "Q2", "R1", "R2", "R3", "S1", "S2"];
  function with_(base, at, names) { var b = base.slice(); at.forEach(function (i, k) { b[i] = names[k]; }); return b; }
  var noQ = with_(FULL, [3, 4], [null, null]);
  var holes = with_(noQ, [8, 9], [null, null]);
  var half = with_(holes, [3, 4], ["T1", "T2"]);
  var done = with_(half, [8, 9], ["T3", "T4"]);

  var steps = [{
    label: "Step 1",
    text: "A data region of 10 blocks, numbered 0 to 9. Four files sit side by side: P in blocks 0, 1, 2, Q in 3, 4, R in 5, 6, 7 and S in 8, 9. Each file is one run.",
    state: { b: FULL, free: [], hot: [], actor: "fs", status: "3 + 2 + 3 + 2 = 10: full" },
    acts: []
  }, {
    label: "Step 2: Q",
    text: "Q is deleted first. Its blocks go back on the free list, in the order they were freed. The free list now holds 3, 4.",
    state: { b: noQ, free: [3, 4], hot: [3, 4], actor: "fs", status: "deletes Q" },
    acts: [{ to: [3, 4], label: "delete Q" }]
  }, {
    label: "Step 2: S",
    text: "Then S is deleted. Its blocks go on the list after Q's, so the list holds 3, 4, 8, 9. Here the order freed is also the order of block numbers.",
    state: { b: holes, free: [3, 4, 8, 9], hot: [8, 9], actor: "fs", status: "deletes S" },
    acts: [{ to: [8, 9], label: "delete S" }],
    event: "4 free blocks, but not one run of 4: 2 holes of 2 blocks, with R between them.", eventKind: "warn"
  }, {
    label: "Step 3: T1, T2",
    text: "A new file T needs 4 blocks. The free list hands out the next blocks on it, in its order, wherever they are. T1 and T2 go into the first hole, blocks 3 and 4.",
    state: { b: half, free: [8, 9], hot: [3, 4], actor: "fs", status: "hands out the next free blocks" },
    acts: [{ to: [3, 4], label: "T1, T2 into 3, 4" }]
  }, {
    label: "Step 3: T3, T4",
    text: "T3 and T4 go into the second hole, blocks 8 and 9. The free list is empty, and the region is full again.",
    state: { b: done, free: [], hot: [8, 9], actor: "fs", status: "hands out the next free blocks" },
    acts: [{ to: [8, 9], label: "T3, T4 into 8, 9" }],
    event: "Full again: 3 + 2 + 3 + 2 = 10. But T sits in two pieces.", eventKind: "warn"
  }, {
    label: "Read T, 1",
    text: "Now read T from start to end. Position the head at block 3, then read T1 and T2 (blocks 3 and 4).",
    state: { b: done, free: [], hot: [3, 4], actor: "arm", status: "positionings so far: 1" },
    acts: [{ to: [3, 4], label: "position at 3, read 3, 4" }]
  }, {
    label: "Read T, 2",
    text: "Jump past R, which takes up the 3 blocks 5, 6 and 7. The head waits while R turns by, or makes a short move: a second positioning, in the middle of the file.",
    state: { b: done, free: [], hot: [], actor: "arm", status: "positionings so far: 2" },
    acts: [{ seek: [4, 8], label: "jump past R" }]
  }, {
    label: "Read T, 3",
    text: "Read T3 and T4 (blocks 8 and 9). A file that could have been one run now costs an extra positioning in the middle.",
    state: { b: done, free: [], hot: [8, 9], actor: "arm", status: "positionings so far: 2" },
    acts: [{ to: [8, 9], label: "read 8, 9" }],
    event: "2 blocks, a jump past R, 2 blocks: one extra positioning.", eventKind: "bad"
  }];

  var TEAL = "#2a7a6b", NAVY = "#1f3864", AMB = "#a0632a";
  var CX0 = 10, CW = 32, STEP = 34, CY = 100, CH = 46;
  function cx(i) { return CX0 + i * STEP + CW / 2; }
  function scene(s, H, ctx) {
    var S = s.state, pv = ctx.prev ? ctx.prev.state : null, out = [];
    // the data region: one strip of 10 blocks
    out.push(H.box(4, 88, 352, 100, { r: 10, stroke: "var(--md-default-fg-color--light)", sw: 1.6 }));
    out.push(H.text(12, 180, "data region: blocks 0 to 9", { size: 10.5, weight: 700, anchor: "start", color: "var(--md-default-fg-color--light)" }));
    S.b.forEach(function (name, i) {
      var x = CX0 + i * STEP, hot = S.hot.indexOf(i) >= 0, f = name ? FILE[name[0]] : null;
      var fill = hot ? "rgba(232,178,58,.30)" : name ? "var(--md-code-bg-color)" : "var(--md-default-bg-color)";
      var stroke = hot ? "#c8901e" : f || "var(--md-default-fg-color--lighter)";
      out.push(H.box(x, CY, CW, CH, { r: 3, fill: fill, stroke: stroke, sw: hot ? 2 : 1.3, dash: !name, cls: hot ? "anim-new" : "" }));
      if (name) out.push(H.text(x + CW / 2, CY + 28, name, { size: 12.5, weight: 700, color: f, cls: hot ? "anim-pop" : "" }));
      else out.push(H.text(x + CW / 2, CY + 27, "free", { size: 10, italic: true, color: "var(--md-default-fg-color--light)" }));
      out.push(H.text(x + CW / 2, CY + 60, String(i), { size: 10.5, mono: true, color: "var(--md-default-fg-color--light)" }));
    });
    // the free list: a head box at the top, then a chain over the free blocks in list order
    var fchg = pv && JSON.stringify(pv.free) !== JSON.stringify(S.free);
    out.push(H.box(8, 8, 196, 26, { r: 6, fill: fchg ? "rgba(232,178,58,.30)" : "rgba(42,122,107,.10)", stroke: fchg ? "#c8901e" : TEAL, sw: 1.4, cls: fchg ? "anim-new" : "" }));
    out.push(H.text(16, 26, "free list: " + (S.free.length ? S.free.join(", ") : "empty"), { size: 12, weight: 700, anchor: "start", color: TEAL, mono: true }));
    if (S.free.length) {
      var f0 = S.free[0];
      if (cx(f0) < 204) out.push(H.arrow(cx(f0), 35, cx(f0), CY - 2, { color: TEAL, sw: 1.8 }));
      else out.push(H.arrow(205, 21, cx(f0), CY - 2, { color: TEAL, sw: 1.8, bend: [30, -24] }));
      for (var k = 1; k < S.free.length; k++) {
        var a = S.free[k - 1], b = S.free[k], far = b - a > 1;
        out.push(H.arrow(cx(a) + 4, CY - 2, cx(b) - 4, CY - 2, { color: TEAL, sw: 1.8, bend: [0, far ? -44 : -18] }));
      }
    }
    // the actor below the strip
    var fs = S.actor === "fs", ac = fs ? NAVY : AMB;
    var swap = pv && pv.actor !== S.actor;
    out.push(H.box(80, 244, 200, 44, { r: 8, fill: fs ? "rgba(31,56,100,.10)" : "rgba(160,99,42,.12)", stroke: ac, sw: 1.6, cls: swap ? "anim-pop" : "" }));
    out.push(H.text(180, 261, fs ? "the file system" : "the disk arm, reading T", { size: 12, weight: 700, color: ac }));
    out.push(H.text(180, 279, S.status, { size: 11, color: "var(--md-default-fg-color)", cls: pv && pv.status !== S.status ? "anim-new" : "" }));
    // the step's one arrow
    (s.acts || []).forEach(function (a) {
      if (a.seek) {
        out.push(H.arrow(cx(a.seek[0]), CY - 2, cx(a.seek[1]), CY - 2, { color: AMB, sw: 2.4, bend: [0, -56], label: a.label, lpos: [cx(6), 58] }));
        [5, 6, 7].forEach(function (i) { out.push(H.box(CX0 + i * STEP - 2, CY - 2, CW + 4, CH + 4, { r: 4, fill: "none", stroke: AMB, sw: 1.2, dash: true, cls: "anim-new" })); });
        return;
      }
      var tx = (cx(a.to[0]) + cx(a.to[1])) / 2;
      var sx = Math.max(96, Math.min(264, tx)), lx = sx + (tx - sx) * 0.22;
      out.push(H.arrow(sx, 243, tx, CY + CH + 2, { color: fs ? NAVY : AMB, sw: 2.4, label: a.label, lpos: [Math.max(70, Math.min(290, lx)), 222] }));
    });
    return out.join("");
  }

  window.OS_ANIMS.w13frag = {
    title: "Free space falls apart, and T is split (Figure 1.4)",
    interval: 4200, threads: [], colors: {},
    sceneBox: "0 0 360 296", scene: scene,
    variants: [{ key: "frag", label: "delete, allocate, read", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
