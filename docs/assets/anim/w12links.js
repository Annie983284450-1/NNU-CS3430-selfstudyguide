// Three names, then none: W12 class 1, Section 3.7 (the capture linkcount.out and the page's table of steps 1 to 7).
// One picture: the directory's entries on the left, inode 525424 with its link count and its bytes on the right, an
// arrow from every entry that still exists to the inode. Steps 6 and 7 are worked out on the page, not captured, and
// the captions say so.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  function st(cmd, names, links, freed, printed) { return { cmd: cmd, names: names, links: links, freed: !!freed, printed: printed }; }
  var steps = [{
    label: "Step 1", text: "echo creates the file: a new inode, and the name file linked to it. The link count is 1.",
    state: st("$ echo hello > file", ["file"], "1", false, "inode 525424   links 1"), acts: [{ to: "file" }]
  }, {
    label: "Step 2", text: "ln adds a second entry, file2, with the same inode number. The count goes from 1 to 2. No bytes are copied.",
    state: st("$ ln file file2", ["file", "file2"], "2", false, "inode 525424   links 2"), acts: [{ to: "file2" }]
  }, {
    label: "Step 3", text: "A third name: 2 + 1 = 3. All three names are equal, and none of them is the original.",
    state: st("$ ln file2 file3", ["file", "file2", "file3"], "3", false, "inode 525424   links 3"), acts: [{ to: "file3" }]
  }, {
    label: "Step 4", text: "rm file removes one entry: 3 − 1 = 2. The inode and the bytes are untouched. stat is asked through file2.",
    state: st("$ rm file", ["", "file2", "file3"], "2", false, "inode 525424   links 2"), acts: [{ to: "file", kind: "bad" }]
  }, {
    label: "Step 5", text: "rm file2 removes another entry: 2 − 1 = 1. The file is still whole, under its last name. stat is asked through file3.",
    state: st("$ rm file2", ["", "", "file3"], "1", false, "inode 525424   links 1"), acts: [{ to: "file2", kind: "bad" }]
  }, {
    label: "Step 6", text: "rm file3 removes the last entry, so the count must be 1 − 1 = 0. This value is worked out, not captured: no name is left to ask stat with.",
    state: st("$ rm file3", ["", "", ""], "0", false, "stat: cannot statx 'file3': No such file or directory"), acts: [{ to: "file3", kind: "bad" }]
  }, {
    label: "Step 7", text: "With 0 links (and no program holding the file open), the file system frees the inode and the file's block. This follows from the rule; it was not captured.",
    state: st("(nothing typed)", ["", "", ""], "0", true, "(no name is left to ask with)"), acts: [],
    event: "rm never deleted the file. It removed links; the file went with the last one.", eventKind: "good"
  }];
  var NAVY = "#1f3864", TEAL = "#2a7a6b", RED = "#b23a48";
  var ROWY = [62, 108, 154], NAMES = ["file", "file2", "file3"];
  function scene(s, H, ctx) {
    var S = s.state, P = ctx.prev ? ctx.prev.state : null, out = [];
    out.push(H.text(8, 18, S.cmd, { anchor: "start", size: 13, weight: 700, mono: true, cls: "anim-new" }));
    out.push(H.box(8, 32, 150, 168, { r: 9, stroke: NAVY, sw: 1.8 }));
    out.push(H.text(16, 49, "the directory: name, inode", { anchor: "start", size: 10.5, weight: 700, color: NAVY }));
    for (var i = 0; i < 3; i++) {
      var live = S.names[i] !== "", was = P && P.names[i] !== S.names[i], y = ROWY[i];
      out.push(H.box(16, y, 134, 34, { r: 4, fill: was ? "rgba(232,178,58,.28)" : (live ? "var(--md-code-bg-color)" : "var(--md-default-bg-color)"), stroke: was ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: was ? 2 : 1.1, dash: !live }));
      if (live) {
        out.push(H.text(24, y + 22, S.names[i], { anchor: "start", size: 13, weight: 700, mono: true, cls: was ? "anim-pop" : "" }));
        out.push(H.text(142, y + 22, "525424", { anchor: "end", size: 12, mono: true }));
      } else out.push(H.text(83, y + 22, was ? "(erased)" : "", { size: 11, italic: true, color: RED }));
    }
    // the inode
    var ic = S.freed ? "var(--md-default-fg-color--lighter)" : TEAL;
    out.push(H.box(214, 52, 138, 132, { r: 9, stroke: ic, sw: 1.8, dash: S.freed, fill: S.freed ? "var(--md-code-bg-color)" : "var(--md-default-bg-color)" }));
    out.push(H.text(283, 70, "inode 525424", { size: 12, weight: 700, color: ic }));
    var hot = P && P.links !== S.links;
    out.push(H.box(224, 80, 118, 40, { r: 5, fill: hot ? "rgba(232,178,58,.28)" : "var(--md-code-bg-color)", stroke: hot ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: hot ? 2 : 1.1 }));
    out.push(H.text(232, 94, "link count", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
    out.push(H.text(334, 113, S.links, { anchor: "end", size: 18, weight: 700, cls: hot ? "anim-pop" : "" }));
    out.push(H.box(224, 128, 118, 44, { r: 5, fill: "var(--md-code-bg-color)" }));
    out.push(H.text(232, 142, "its bytes", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
    out.push(H.text(334, 162, S.freed ? "freed" : "hello\\n", { anchor: "end", size: 13, weight: 700, mono: !S.freed, color: S.freed ? RED : "var(--md-default-fg-color)" }));
    for (var j = 0; j < 3; j++) if (S.names[j] !== "") out.push(H.arrow(151, ROWY[j] + 17, 213, 100 + (j - 1) * 14, { color: "#888", sw: 1.4 }));
    (s.acts || []).forEach(function (a) {
      var k = NAMES.indexOf(a.to), y = ROWY[k] + 17;
      if (a.kind === "bad") out.push(H.mark(185, y + 6, false));
      else out.push(H.arrow(151, y, 213, 100 + (k - 1) * 14, { color: TEAL, sw: 2.6 }));
    });
    out.push(H.text(8, 224, "stat printed:", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
    var pl = S.printed.length > 40 ? [S.printed.slice(0, S.printed.indexOf("'file3':") + 8), S.printed.slice(S.printed.indexOf("'file3':") + 9)] : [S.printed];
    pl.forEach(function (t, i) { out.push(H.text(8, 242 + i * 15, t, { anchor: "start", size: 11, mono: true, weight: 700, cls: "anim-new" })); });
    return out.join("");
  }
  window.OS_ANIMS.w12links = {
    title: "Three names, then none: the link count decides",
    interval: 4200, threads: [], colors: {},
    sceneBox: "0 0 360 266", scene: scene,
    variants: [{ key: "run", label: "The run", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
