// Which group each new file and directory goes to: W13 class 1, Sections 3.1 and 3.2 (our own example of 6 groups,
// each with 8 inode slots and 8 data blocks; a directory takes 1 data block, a file 2). Tab 1 places the tree by the
// rule "next inode, next group" of Section 3.1, one item per step. Tab 2 follows the five steps of Section 3.2 and
// Figure 3.2, with FFS's two rules and the example's tie-break (lowest-numbered group).
// One picture: the 6 groups as one table, each row holding its 8 inode slots (left) and 8 data blocks (right), as in
// Figures 3.1 and 3.2 (M is /music, N is /notes). The actor (the simple rule, or FFS) sits at the left, and each step
// is one arrow from it to the group row it fills, labeled with the rule used. What the step placed turns yellow.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  // the eight things, in the order they are made: name, letter in the grid, directory?
  var ITEMS = {
    root: ["/", "/", true], music: ["/music", "M", true], notes: ["/notes", "N", true],
    m1: ["m1", "m1", false], m2: ["m2", "m2", false], m3: ["m3", "m3", false], n1: ["n1", "n1", false], n2: ["n2", "n2", false]
  };
  var ORDER = ["root", "music", "notes", "m1", "m2", "m3", "n1", "n2"];

  // build the steps from a list of placements: [[item keys], group, rule, label, text, tie groups, event, eventKind]
  function build(list) {
    var inodes = [[], [], [], [], [], []], data = [[], [], [], [], [], []], made = [], steps = [];
    list.forEach(function (p) {
      p[0].forEach(function (k) {
        var it = ITEMS[k];
        inodes[p[1]].push({ k: k, t: it[1], dir: it[2] });
        for (var i = 0; i < (it[2] ? 1 : 2); i++) data[p[1]].push({ k: k, t: it[1], dir: it[2] });
        made.push(k);
      });
      steps.push({
        label: p[3], text: p[4],
        state: { inodes: JSON.parse(JSON.stringify(inodes)), data: JSON.parse(JSON.stringify(data)), made: made.slice(),
                 fresh: p[2] ? p[0] : [], group: p[1], rule: p[2], tie: p[5] || [] },
        acts: p[2] ? [{ to: p[1], rule: p[2] }] : [],
        event: p[6], eventKind: p[7]
      });
    });
    return steps;
  }

  var naive = build([
    [["root"], 0, null, "Start",
     "The disk has 6 groups, numbered 0 to 5, each with room for 8 inodes and 8 data blocks. The root directory / is already on the disk, in group 0."],
    [["music"], 1, "next", "Step 1",
     "The root is in group 0, so /music goes to group 1. A directory takes 1 data block, in the same group as its inode."],
    [["notes"], 2, "next", "Step 2",
     "/music got the last inode, in group 1, so /notes goes to group 2."],
    [["m1"], 3, "next", "Step 3",
     "The file /music/m1 goes to group 3, the group after the last one. Its 2 data blocks go into group 3 with its inode."],
    [["m2"], 4, "next", "Step 4",
     "m2 goes to group 4."],
    [["m3"], 5, "next", "Step 5",
     "m3 goes to group 5. The three files of /music now sit in three different groups: 3, 4 and 5.",
     null, "A program that reads m1, m2, m3 one after another sends the arm to three groups.", "warn"],
    [["n1"], 0, "next", "Step 6",
     "After group 5 the rule wraps around to group 0, so n1 goes to group 0. /notes is in group 2, but n1 is not."],
    [["n2"], 1, "next", "Step 7",
     "n2 goes to group 1, next to /music. The disk has groups, and the rule did not use them to keep anything together.",
     null, "Inodes: 2 + 2 + 1 + 1 + 1 + 1 = 8. Data blocks: 3 + 3 + 1 + 2 + 2 + 2 = 13.", "bad"]
  ]);

  var ffs = build([
    [["root"], 0, null, "Step 1",
     "Start. The disk holds only the root directory, /. Its inode and its 1 data block are in group 0."],
    [["music"], 1, "r1", "Step 2",
     "/music is a directory, so rule 1. Group 0 already holds the root. Groups 1 to 5 hold no directory and have all 8 inode slots free, so they tie, and our tie-break takes group 1.",
     [1, 2, 3, 4, 5], "Five-way tie: groups 1 to 5. /music gets its inode and its 1 data block in group 1.", "info"],
    [["notes"], 2, "r1", "Step 3",
     "/notes is a directory, so rule 1 again. Groups 0 and 1 now hold one directory each. Groups 2 to 5 hold none and have 8 free inodes each, so they tie, and the tie-break takes group 2.",
     [2, 3, 4, 5], "Four-way tie: groups 2 to 5.", "info"],
    [["m1", "m2", "m3"], 1, "r2", "Step 4",
     "m1, m2, m3 are files in /music, so rule 2. /music is in group 1, so each file's inode goes to group 1, and its 2 data blocks go there with it.",
     null, "Group 1: 4 of its 8 inode slots, and 1 + 3 × 2 = 7 of its 8 data blocks.", "info"],
    [["n1", "n2"], 2, "r2", "Step 5",
     "n1, n2 are files in /notes, so rule 2 again. /notes is in group 2, so both files and their data go to group 2.",
     null, "Group 2: 3 inodes and 1 + 2 × 2 = 5 data blocks. Totals: 1 + 4 + 3 = 8 inodes, 1 + 7 + 5 = 13 blocks. Same totals as Section 3.1, different places.", "good"]
  ]);

  // ---- the scene
  var NAVY = "#1f3864", AMB = "#c8901e", YEL = "rgba(232,178,58,.45)", TEAL = "#2a7a6b", RUST = "#a0632a";
  var X0 = 78, GW = 14, IX = 93, DX = 226, CW = 16, RY = 40, RH = 24, RS = 26;   // table geometry
  function wrap(str, n) {
    var rows = [], r = "";
    str.split(" ").forEach(function (w) { if ((r + " " + w).trim().length > n) { rows.push(r.trim()); r = w; } else r += " " + w; });
    if (r.trim()) rows.push(r.trim());
    return rows;
  }
  function scene(s, H, ctx) {
    var S = s.state, out = [], isFFS = ctx.variant === "ffs";
    var light = "var(--md-default-fg-color--light)";
    // header and legend
    out.push(H.text(4, 12, "M: /music, N: /notes. Dark cell: a directory.", { size: 10, anchor: "start", color: light }));
    out.push(H.text(X0 + GW / 2, 32, "group", { size: 10, color: light }));
    out.push(H.text(IX + 4 * CW, 32, "inode slots (8)", { size: 10, weight: 700, color: light }));
    out.push(H.text(DX + 4 * CW, 32, "data blocks (8)", { size: 10, weight: 700, color: light }));
    // the table: one outline, six group rows
    out.push(H.box(X0 - 2, RY - 3, 360 - X0, 6 * RS + 4, { r: 6, stroke: "var(--md-default-fg-color--light)", sw: 1.4 }));
    for (var g = 0; g < 6; g++) {
      var y = RY + g * RS, hot = s.acts.length && S.group === g, tie = S.tie.indexOf(g) >= 0;
      if (g > 0) out.push('<line x1="' + (X0 - 2) + '" y1="' + (y - 1) + '" x2="' + 358 + '" y2="' + (y - 1) + '" style="stroke:var(--md-default-fg-color--lightest);stroke-width:1"/>');
      if (tie) out.push(H.box(X0, y, 356 - X0, RH - 2, { r: 4, fill: "transparent", stroke: hot ? AMB : RUST, sw: hot ? 2 : 1.2, dash: !hot }));
      out.push(H.text(X0 + GW / 2, y + 16, String(g), { size: 12, weight: 700, color: hot ? AMB : "var(--md-default-fg-color)" }));
      [[IX, S.inodes[g]], [DX, S.data[g]]].forEach(function (pair) {
        for (var i = 0; i < 8; i++) {
          var c = pair[1][i], x = pair[0] + i * CW, fresh = c && S.fresh.indexOf(c.k) >= 0;
          var fill = !c ? "var(--md-code-bg-color)" : fresh ? YEL : c.dir ? NAVY : "var(--md-default-bg-color)";
          out.push(H.box(x + 0.5, y + 2, CW - 1, RH - 6, { r: 2, fill: fill, stroke: fresh ? AMB : c ? "var(--md-default-fg-color--light)" : "var(--md-default-fg-color--lightest)", sw: fresh ? 1.6 : 1, cls: fresh ? "anim-pop" : "" }));
          if (c) out.push(H.text(x + CW / 2, y + 15, c.t, { size: 10, weight: 700, color: !fresh && c.dir ? "#fff" : "var(--md-default-fg-color)", cls: fresh ? "anim-pop" : "" }));
        }
      });
    }
    // the actor, with the rule it uses at this step
    var AY = 84;
    out.push(H.box(2, AY, 58, 68, { r: 8, fill: "rgba(31,56,100,.10)", stroke: NAVY, sw: 1.6 }));
    if (isFFS) out.push(H.text(31, AY + 20, "FFS", { size: 14, weight: 700, color: NAVY }));
    else out.push(H.lines(31, AY + 15, ["the simple", "rule"], { size: 10.5, weight: 700, color: NAVY, lh: 12 }));
    var rc = { r1: RUST, r2: TEAL, next: "#1f6f8b" }[S.rule];
    if (s.acts.length) {
      var pl = S.rule === "next" ? ["next", "group"] : [S.rule === "r1" ? "rule 1" : "rule 2"];
      var ph = pl.length * 12 + 6, py = AY + 36;
      out.push(H.box(7, py, 48, ph, { r: 5, fill: "var(--md-default-bg-color)", stroke: rc, sw: 1.4, cls: "anim-pop" }));
      out.push(H.lines(31, py + 13, pl, { size: 10.5, weight: 700, color: rc, lh: 12, cls: "anim-pop" }));
      var ty = RY + S.group * RS + RH / 2 - 1;
      out.push(H.arrow(55, py + ph / 2, X0 - 1, ty, { color: rc, sw: 2.4, bend: [8, 0] }));
    }
    // the order in which the eight things are made
    var oy = 216, ox = 4;
    out.push(H.text(ox, oy + 4, "made in order:", { size: 10, anchor: "start", color: light }));
    ox = 80;
    ORDER.forEach(function (k) {
      var nm = ITEMS[k][0], w = nm.length * 6.2 + 10, done = S.made.indexOf(k) >= 0, fresh = S.fresh.indexOf(k) >= 0;
      out.push(H.box(ox, oy - 9, w, 18, { r: 4, fill: fresh ? YEL : done ? "var(--md-code-bg-color)" : "var(--md-default-bg-color)", stroke: fresh ? AMB : done ? "var(--md-default-fg-color--light)" : "var(--md-default-fg-color--lightest)", sw: fresh ? 1.6 : 1 }));
      out.push(H.text(ox + w / 2, oy + 4, nm, { size: 10, weight: fresh ? 700 : 400, color: done ? "var(--md-default-fg-color)" : light }));
      ox += w + 4;
    });
    // the rule(s), as the page words them
    var ly = 244, LH = 12.5;
    function para(str, on, col, n) {
      var rows = wrap(str, n || 68);
      out.push(H.lines(6, ly, rows, { size: 10, anchor: "start", weight: on ? 700 : 400, color: on ? col : light, lh: LH }));
      ly += rows.length * LH + 4;
    }
    if (isFFS) {
      para("Rule 1, for a new directory. Put it in a group with few directories and many free inodes.", S.rule === "r1", RUST);
      para("Rule 2, for a new file. Put it in the group of its directory, and put its data blocks in the same group as its inode.", S.rule === "r2", TEAL);
      para("Tie-break of this example: take the lowest-numbered group.", S.rule === "r1", RUST);
      if (S.tie.length) para("Dashed rows: the groups that tie under rule 1.", false, RUST);
    } else {
      para("Next inode, next group. Each new inode goes to the group after the one that got the last inode, and after group 5 it wraps around to group 0.", S.rule === "next", "#1f6f8b");
      para("Each file's data goes into the same group as its inode.", S.rule === "next", "#1f6f8b");
    }
    return out.join("");
  }

  window.OS_ANIMS.w13place = {
    title: "Which group each new item goes to: 6 groups, 8 inode slots and 8 data blocks each",
    interval: 4200, threads: [], colors: {},
    sceneBox: "0 0 360 330", scene: scene,
    variants: [
      { key: "naive", label: "Next inode, next group", steps: naive },
      { key: "ffs", label: "FFS's two rules", steps: ffs }
    ]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
