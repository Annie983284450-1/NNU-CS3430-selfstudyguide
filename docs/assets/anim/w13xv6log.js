// xv6's log, W13 class 2, Sections 7.7, 7.8 and 7.10 (kernel/log.c). Tab 1 walks commit() (lines 194 to 204) line by
// line on the transaction of Section 7.10: 3 blocks whose homes are 34, 47 and 33 (Figure 7.13). Tab 2 is the run of
// Section 7.10 where boot 1 stopped right after line 199, then boot 2's recover_from_log() (lines 117 to 124) with
// install_trans(1) (lines 66 to 84), printing the three recovering lines of the capture.
// Facts used: the header is block 2 and the log slots are blocks 3, 4 and 5 (Figure 7.13 and Section 7.7); the header
// on the disk says n = 0 before the commit (Figure 7.12); the homes are old at the stop (Figure 7.16); install_trans
// copies slot log.start + tail + 1 to log.lh.block[tail] (lines 75 to 78), and prints only when recovering (line 72).
// The bottom box of tab 1 is the right column of Figure 7.12 ("a crash right after this leaves").
// The picture: memory on top (the block cache and log.lh), the disk below it (log slots 3 to 5, the header block 2, and
// the homes 33, 34, 47), the kernel at the top right. Each step has one arrow; a changed field turns yellow.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};

  var codeCommit = [
    [194, "static void"],
    [195, "commit()"],
    [196, "{"],
    [197, "  if (log.lh.n > 0) {"],
    [198, "    write_log();"],
    [null, "        // Write modified blocks from cache to log"],
    [199, "    write_head();"],
    [null, "        // Write header to disk -- the real commit"],
    [200, "    install_trans(0);"],
    [null, "        // Now install writes to home locations"],
    [201, "    log.lh.n = 0;"],
    [202, "    write_head();"],
    [null, "        // Erase the transaction from the log"],
    [203, "  }"],
    [204, "}"]
  ].map(function (x) { return { n: x[0], text: x[1] }; });

  var codeRecover = [
    [117, "static void"],
    [118, "recover_from_log(void)"],
    [119, "{"],
    [120, "  read_head();"],
    [121, "  install_trans(1); // if committed, copy from log to disk"],
    [122, "  log.lh.n = 0;"],
    [123, "  write_head(); // clear the log"],
    [124, "}"],
    [null, "\u00a0"],
    [66, "static void"],
    [67, "install_trans(int recovering)"],
    [68, "{"],
    [71, "  for (tail = 0; tail < log.lh.n; tail++) {"],
    [72, "    if(recovering) {"],
    [73, "      printf(\"recovering tail %d dst %d\\n\","],
    [null, "             tail, log.lh.block[tail]);"],
    [74, "    }"],
    [75, "    struct buf *lbuf = bread(log.dev, log.start+tail+1);"],
    [null, "          // read log block"],
    [76, "    struct buf *dbuf = bread(log.dev, log.lh.block[tail]);"],
    [null, "          // read dst"],
    [77, "    memmove(dbuf->data, lbuf->data, BSIZE);"],
    [null, "          // copy block to dst"],
    [78, "    bwrite(dbuf);  // write dst to disk"],
    [null, "    ... (lines 79 to 82 tidy up)"],
    [83, "  }"],
    [84, "}"]
  ].map(function (x) { return { n: x[0], text: x[1] }; });

  // state: lh {n, list} in memory (null: not read yet), cache: true when the cache holds the 3 new blocks,
  // hdr {n} on the disk (its list is shown only while n > 0), slots [3 booleans: holds the copy], home {33, 34, 47}:
  // "old" | "new". who: the kernel's status line. crash: tab 1's bottom box; con: tab 2's console lines.
  var LIST = [34, 47, 33];
  function S(label, text, o) { o.label = label; o.text = text; return o; }
  function st(o) {
    var b = { lh: { n: 3 }, cache: true, hdr: 0, slots: [false, false, false], home: { 33: "old", 34: "old", 47: "old" } };
    for (var k in o) b[k] = o[k];
    return b;
  }
  var H3 = { 33: "old", 34: "new", 47: "old" }, H4 = { 33: "old", 34: "new", 47: "new" }, H5 = { 33: "new", 34: "new", 47: "new" };
  var FULL = [true, true, true];
  var C0 = ["header on the disk says n = 0:", "nothing replayed; the disk is as before"];
  var C1 = ["n = 0: nothing replayed; the change is lost,", "the disk is as before"];
  var C3 = ["n = 3: all 3 blocks replayed;", "the change survives"];
  var C4 = ["n = 3: all 3 replayed again; harmless"];
  var C6 = ["n = 0: nothing to do; the blocks are home"];
  var IN = "in commit()";

  var commit = [
    S("Start", "commit() is called for a transaction that changed 3 blocks, whose homes are 34, 47 and 33. log.lh in memory says n = 3 and lists them; the header on the disk still says n = 0.", {
      at: [{ who: "xv6", line: 195 }], who: IN, crash: C0,
      state: st({}), acts: [] }),
    S("Line 197", "The test: log.lh.n is 3, and 3 > 0, so the transaction changed at least one block and the body of the if runs.", {
      at: [{ who: "xv6", line: 197 }], who: IN, crash: C0,
      state: st({}), acts: [{ kind: "test", label: "line 197: n > 0" }] }),
    S("Line 198", "write_log() copies each changed block from the block cache into a log slot on the disk: 34 into slot 3, 47 into slot 4, 33 into slot 5. Step 1 of the protocol, the journal write.", {
      at: [{ who: "xv6", line: 198 }], who: IN, crash: C1,
      state: st({ slots: FULL }), acts: [{ kind: "log", label: "line 198: write_log()" }] }),
    S("Line 199", "write_head() writes the header, block 2: n = 3 and the home numbers 34, 47, 33. This one write of one block is the commit, step 2.", {
      at: [{ who: "xv6", line: 199 }], who: IN, crash: C3,
      state: st({ slots: FULL, hdr: 3 }), acts: [{ kind: "whead", label: "line 199: write_head()" }],
      event: "The commit: the header on the disk now says n = 3.", eventKind: "good" }),
    S("Line 200, tail 0", "install_trans(0) starts the checkpoint, step 3. Its loop copies log slot 3 to its home, block 34. With the input 0 it prints nothing.", {
      at: [{ who: "xv6", line: 200 }], who: IN, crash: C4,
      state: st({ slots: FULL, hdr: 3, home: H3 }), acts: [{ kind: "home", tail: 0, label: "tail 0: slot 3 → 34" }] }),
    S("Line 200, tail 1", "The loop copies log slot 4 to its home, block 47.", {
      at: [{ who: "xv6", line: 200 }], who: IN, crash: C4,
      state: st({ slots: FULL, hdr: 3, home: H4 }), acts: [{ kind: "home", tail: 1, label: "tail 1: slot 4 → 47" }] }),
    S("Line 200, tail 2", "The loop copies log slot 5 to its home, block 33. All three blocks are home, and the header on the disk still says n = 3.", {
      at: [{ who: "xv6", line: 200 }], who: IN, crash: C4,
      state: st({ slots: FULL, hdr: 3, home: H5 }), acts: [{ kind: "home", tail: 2, label: "tail 2: slot 5 → 33" }] }),
    S("Line 201", "log.lh.n = 0 sets the count in memory back to 0. The header on the disk still says n = 3.", {
      at: [{ who: "xv6", line: 201 }], who: IN, crash: C4,
      state: st({ lh: { n: 0 }, slots: FULL, hdr: 3, home: H5 }), acts: [{ kind: "test", label: "line 201: n = 0" }] }),
    S("Line 202", "write_head() writes the header again, now with n = 0. The transaction is erased from the log: step 4, free.", {
      at: [{ who: "xv6", line: 202 }], who: IN, crash: C6,
      state: st({ lh: { n: 0 }, slots: FULL, hdr: 0, home: H5 }), acts: [{ kind: "whead", label: "line 202: write_head()" }],
      event: "The log is empty again, and the three blocks are home.", eventKind: "good" })
  ];

  var BOOT1 = ["$ echo hi > notes", "crash test: header written, 3 blocks in the log", "panic: crash after commit"];
  var BOOT2 = BOOT1.concat(["xv6 kernel is booting"]);   // the script's "== boot 2 ==" label line is left out
  var R0 = BOOT2.concat(["recovering tail 0 dst 34"]), R1 = R0.concat(["recovering tail 1 dst 47"]), R2 = R1.concat(["recovering tail 2 dst 33"]);
  var REC = "boot 2: recover_from_log()";
  var recover = [
    S("Boot 1 stops", "Boot 1 ran echo hi > notes. The test kernel stopped right after line 199 of commit(): the header on the disk says n = 3, slots 3, 4, 5 hold the 3 blocks, and no block has been copied home.", {
      at: [], who: "boot 1: stopped by panic", con: BOOT1,
      state: st({ slots: FULL, hdr: 3 }), acts: [],
      event: "The commit happened; the homes 34, 47, 33 are still old.", eventKind: "warn" }),
    S("Boot 2", "Boot 2 starts the unchanged kernel on the same disk image. Just before it runs its first program, xv6 calls recover_from_log(), lines 117 to 124. The header has not been read yet.", {
      at: [{ who: "xv6", line: 118 }], who: REC, con: BOOT2,
      state: st({ lh: null, cache: false, slots: FULL, hdr: 3 }), acts: [] }),
    S("Line 120", "read_head() reads the header block from the disk into log.lh in memory: n = 3 and the home numbers 34, 47, 33.", {
      at: [{ who: "xv6", line: 120 }], who: REC, con: BOOT2,
      state: st({ cache: false, slots: FULL, hdr: 3 }), acts: [{ kind: "rhead", label: "line 120: read_head()" }] }),
    S("Line 121, tail 0", "install_trans(1): tail 0 < 3, so the loop runs. Line 73 prints recovering tail 0 dst 34, and lines 75 to 78 copy log slot 2 + 0 + 1 = 3 to block 34.", {
      at: [{ who: "xv6", line: 121 }, { who: "xv6", line: 73 }], who: REC, con: R0,
      state: st({ cache: false, slots: FULL, hdr: 3, home: H3 }), acts: [{ kind: "home", tail: 0, label: "tail 0: slot 3 → 34" }] }),
    S("Line 121, tail 1", "tail 1 < 3. It prints recovering tail 1 dst 47 and copies log slot 4 to block 47.", {
      at: [{ who: "xv6", line: 121 }, { who: "xv6", line: 73 }], who: REC, con: R1,
      state: st({ cache: false, slots: FULL, hdr: 3, home: H4 }), acts: [{ kind: "home", tail: 1, label: "tail 1: slot 4 → 47" }] }),
    S("Line 121, tail 2", "tail 2 < 3. It prints recovering tail 2 dst 33 and copies log slot 5 to block 33. Then tail is 3, 3 < 3 is false, and the loop ends after 3 passes.", {
      at: [{ who: "xv6", line: 121 }, { who: "xv6", line: 73 }], who: REC, con: R2,
      state: st({ cache: false, slots: FULL, hdr: 3, home: H5 }), acts: [{ kind: "home", tail: 2, label: "tail 2: slot 5 → 33" }],
      event: "Three printed lines, three blocks copied home.", eventKind: "good" }),
    S("Line 122", "log.lh.n = 0 sets the count in memory to 0.", {
      at: [{ who: "xv6", line: 122 }], who: REC, con: R2,
      state: st({ lh: { n: 0 }, cache: false, slots: FULL, hdr: 3, home: H5 }), acts: [{ kind: "test", label: "line 122: n = 0" }] }),
    S("Line 123", "write_head() writes the empty header to the disk, and the log is clear. Then init starts the shell, and ls notes shows the file: type 2, inode 26, size 0.", {
      at: [{ who: "xv6", line: 123 }], who: REC, con: R2,
      state: st({ lh: { n: 0 }, cache: false, slots: FULL, hdr: 0, home: H5 }), acts: [{ kind: "whead", label: "line 123: write_head()" }],
      event: "The committed create survived: notes exists, empty.", eventKind: "good" })
  ];

  // ---------------- the scene ----------------
  var YEL = "rgba(232,178,58,.30)", YS = "#e8b23a", LIGHT = "var(--md-default-fg-color--light)", CODE = "var(--md-code-bg-color)";
  var NAVY = "#1f3864", TEAL = "#1f6f8b", GREEN = "#2a7a6b", AMB = "#a0632a";
  var COL = [10, 70, 130], CW = 54;               // x of the three cache cells, log slots and of homes 33, 34
  var MEM = { y: 70, h: 78 }, CACHE = { y: 94, h: 48 }, LH = { x: 200, w: 150, y: 76, h: 66 };
  var DISK = { y: 174, h: 218 }, SLOT = { y: 200, h: 58 }, HDR = { x: 200, w: 150, y: 200, h: 58 };
  var HOME = { y: 320, h: 48 }, HX = { 33: 10, 34: 70, 47: 200 };
  var LANE = 222;                                  // the x of the arrows between log.lh and the header
  function mid(x) { return x + CW / 2; }

  function scene(s, H, ctx) {
    var S = s.state, pv = ctx.prev ? ctx.prev.state : S, out = [], rec = ctx.variant === "recover";
    function cell(x, y, w, h, changed, o) {
      o = o || {};
      out.push(H.box(x, y, w, h, { r: 6, fill: changed ? YEL : (o.fill || CODE), stroke: changed ? YS : (o.stroke || "transparent"), sw: changed ? 1.8 : 1.3, dash: o.dash, cls: changed ? "anim-new" : "" }));
    }
    // the kernel, top right
    var wch = ctx.prev && ctx.prev.who !== s.who;
    out.push(H.box(196, 4, 158, 36, { r: 8, fill: "rgba(31,56,100,.10)", stroke: NAVY, sw: 1.6, cls: wch ? "anim-pop" : "" }));
    out.push(H.text(275, 19, "xv6 kernel", { size: 11.5, weight: 700, color: NAVY }));
    out.push(H.text(275, 34, s.who, { size: 10.5, color: "var(--md-default-fg-color)", cls: wch ? "anim-new" : "" }));
    out.push(H.text(8, 19, rec ? "after the crash, then boot" : "one transaction of 3 blocks", { size: 11, weight: 700, anchor: "start", color: LIGHT }));
    out.push(H.text(8, 34, "yellow: changed by this step", { size: 10, anchor: "start", italic: true, color: LIGHT }));

    // memory: the block cache and log.lh
    out.push(H.box(4, MEM.y, 352, MEM.h, { r: 10, stroke: LIGHT, sw: 1.5 }));
    out.push(H.text(12, MEM.y + 16, "in memory: the block cache", { size: 10.5, weight: 700, anchor: "start", color: LIGHT }));
    LIST.forEach(function (b, i) {
      var x = COL[i];
      if (S.cache) {
        cell(x, CACHE.y, CW, CACHE.h, false, { fill: "rgba(232,178,58,.12)", stroke: "#c8901e" });
        out.push(H.text(mid(x), CACHE.y + 20, "new", { size: 11, weight: 700 }));
        out.push(H.text(mid(x), CACHE.y + 37, String(b), { size: 12, weight: 700, mono: true }));
      } else {
        cell(x, CACHE.y, CW, CACHE.h, false, { fill: "var(--md-default-bg-color)", stroke: "var(--md-default-fg-color--lighter)", dash: true });
        out.push(H.text(mid(x), CACHE.y + 29, "-", { size: 12, color: LIGHT }));
      }
    });
    var lhch = JSON.stringify(pv.lh) !== JSON.stringify(S.lh);
    cell(LH.x, LH.y, LH.w, LH.h, lhch);
    out.push(H.text(LH.x + 8, LH.y + 15, "log.lh", { size: 11, weight: 700, anchor: "start", mono: true, color: LIGHT }));
    out.push(H.text(LH.x + LH.w - 8, LH.y + 15, "header in memory", { size: 10, anchor: "end", color: LIGHT }));
    if (S.lh) {
      out.push(H.text(LH.x + 10, LH.y + 39, "n = " + S.lh.n, { size: 17, weight: 700, anchor: "start", mono: true }));
      out.push(H.text(LH.x + 10, LH.y + 58, "block[]: " + LIST.join(", "), { size: 11, anchor: "start", mono: true, color: S.lh.n ? "var(--md-default-fg-color)" : LIGHT }));
    } else out.push(H.text(LH.x + LH.w / 2, LH.y + 42, "not read yet", { size: 12, italic: true, color: LIGHT }));

    // the disk: log slots 3 to 5, the header (block 2), the homes
    out.push(H.box(4, DISK.y, 352, DISK.h, { r: 10, stroke: LIGHT, sw: 1.5 }));
    out.push(H.text(12, DISK.y + DISK.h - 8, "on the disk (the log is blocks 2 to 32)", { size: 10.5, weight: 700, anchor: "start", color: LIGHT }));
    LIST.forEach(function (b, i) {
      var x = COL[i], ch = pv.slots[i] !== S.slots[i];
      cell(x, SLOT.y, CW, SLOT.h, ch, { fill: S.slots[i] ? "rgba(31,111,139,.12)" : CODE, stroke: S.slots[i] ? TEAL : "transparent" });
      out.push(H.text(mid(x), SLOT.y + 15, "slot " + (3 + i), { size: 10, weight: 700, color: LIGHT }));
      if (S.slots[i]) {
        out.push(H.text(mid(x), SLOT.y + 33, "copy", { size: 11, weight: 700 }));
        out.push(H.text(mid(x), SLOT.y + 48, "of " + b, { size: 11, weight: 700 }));
      } else out.push(H.text(mid(x), SLOT.y + 40, "-", { size: 12, color: LIGHT }));
    });
    var hch = pv.hdr !== S.hdr;
    cell(HDR.x, HDR.y, HDR.w, HDR.h, hch, { fill: S.hdr ? "rgba(42,122,107,.12)" : CODE, stroke: S.hdr ? GREEN : "transparent" });
    out.push(H.text(HDR.x + 8, HDR.y + 15, "block 2: the header", { size: 10.5, weight: 700, anchor: "start", color: LIGHT }));
    out.push(H.text(HDR.x + 10, HDR.y + 36, "n = " + S.hdr, { size: 17, weight: 700, anchor: "start", mono: true, color: S.hdr ? GREEN : "var(--md-default-fg-color)" }));
    if (S.hdr) out.push(H.text(HDR.x + 10, HDR.y + 52, "block[]: " + LIST.join(", "), { size: 11, anchor: "start", mono: true }));
    else out.push(H.text(HDR.x + 10, HDR.y + 52, "lists nothing that counts", { size: 10, anchor: "start", italic: true, color: LIGHT }));
    if (S.hdr) out.push(H.text(HDR.x + HDR.w - 8, HDR.y + 36, "committed", { size: 10, weight: 700, anchor: "end", color: GREEN }));
    [33, 34, 47].forEach(function (b) {
      var x = HX[b], v = S.home[b], ch = pv.home[b] !== v;
      cell(x, HOME.y, CW, HOME.h, ch, { fill: v === "new" ? "rgba(31,56,100,.10)" : CODE, stroke: v === "new" ? NAVY : "transparent" });
      out.push(H.text(mid(x), HOME.y + 15, "block " + b, { size: 10, weight: 700, color: LIGHT }));
      out.push(H.text(mid(x), HOME.y + 36, v, { size: 12.5, weight: 700, color: v === "new" ? NAVY : LIGHT }));
    });
    out.push(H.box(130, HOME.y, CW, HOME.h, { r: 6, fill: "none", stroke: "var(--md-default-fg-color--lighter)", sw: 1, dash: true }));
    out.push(H.text(157, HOME.y + 28, "35 to 46", { size: 10, color: LIGHT }));
    out.push(H.text(264, HOME.y + 21, "the homes", { size: 10.5, weight: 700, anchor: "start", color: LIGHT }));
    out.push(H.text(264, HOME.y + 36, "33, 34 and 47", { size: 10.5, anchor: "start", color: LIGHT }));

    // the bottom box: tab 1, what a crash now leaves (Figure 7.12); tab 2, the console
    out.push(H.box(4, 400, 352, 64, { r: 8, fill: rec ? CODE : "var(--md-default-bg-color)", stroke: "var(--md-default-fg-color--lighter)", sw: 1.2 }));
    if (rec) {
      var con = s.con.slice(-4), pcon = ctx.prev ? ctx.prev.con : [];
      out.push(H.text(350, 412, "console", { size: 10, italic: true, anchor: "end", color: LIGHT }));
      con.forEach(function (l, i) {
        var fresh = pcon.indexOf(l) < 0, r = /^recovering/.test(l);
        out.push(H.text(10, 416 + i * 13, l, { size: 10, anchor: "start", mono: true, weight: r ? 700 : 400, color: r ? GREEN : "var(--md-default-fg-color)", cls: fresh ? "anim-pop" : "" }));
      });
    } else {
      var cch = ctx.prev && ctx.prev.crash !== s.crash;
      out.push(H.text(12, 416, "a crash right now leaves, after recovery:", { size: 10.5, weight: 700, anchor: "start", color: LIGHT }));
      out.push(H.lines(12, 434, s.crash, { size: 11, anchor: "start", lh: 14, cls: cch ? "anim-new" : "" }));
    }

    // the arrow of this step
    (s.acts || []).forEach(function (a) {
      if (a.kind === "test") {
        out.push(H.arrow(LANE, 41, LANE, LH.y - 1, { color: NAVY, sw: 2.4, label: a.label, mono: true, lpos: [298, 56] }));
      } else if (a.kind === "log") {
        COL.forEach(function (x, i) {
          out.push(H.arrow(mid(x), CACHE.y + CACHE.h + 2, mid(x), SLOT.y - 2, { color: TEAL, sw: 2.2, label: i === 1 ? a.label : null, mono: true, lpos: [mid(COL[1]), 161] }));
        });
      } else if (a.kind === "whead") {
        out.push(H.arrow(LANE, LH.y + LH.h + 2, LANE, HDR.y - 2, { color: GREEN, sw: 2.4, label: a.label, mono: true, lpos: [282, 161] }));
      } else if (a.kind === "rhead") {
        out.push(H.arrow(LANE, HDR.y - 2, LANE, LH.y + LH.h + 2, { color: GREEN, sw: 2.4, label: a.label, mono: true, lpos: [282, 161] }));
      } else if (a.kind === "home") {
        var sx = mid(COL[a.tail]), tx = mid(HX[LIST[a.tail]]);
        var lx = Math.max(64, Math.min(296, (sx + tx) / 2 + (a.tail === 2 ? 0 : 0)));
        out.push(H.arrow(sx, SLOT.y + SLOT.h + 2, tx, HOME.y - 2, { color: rec ? GREEN : NAVY, sw: 2.4, label: a.label, lpos: [lx, 274] }));
      }
    });
    return out.join("");
  }

  window.OS_ANIMS.w13xv6log = {
    title: "xv6's log: commit(), and recovery after a crash at the commit",
    interval: 4400,
    threads: ["xv6"],
    colors: { xv6: "#1f3864" },
    sceneBox: "0 0 360 468",
    scene: scene,
    code: codeCommit,
    codeTitle: "kernel/log.c, commit(), lines 194 to 204",
    variants: [
      { key: "commit", label: "commit", steps: commit },
      { key: "recover", label: "crash after the commit, then boot", steps: recover, code: codeRecover,
        codeTitle: "kernel/log.c: recover_from_log() and install_trans()" }
    ]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
