// Following a symbolic link: W12 class 1, Section 3.10 (the capture symsteps.out and the page's numbered steps 1 to 7).
// One picture: the directory (file -> 526176, file2 -> 526177) on the left, the two inodes on the right with their kind,
// size and bytes; each step's arrow goes from where the OS is to the entry or inode it reads. Steps 6 and 7 are the
// page's rm file and the second cat file2.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  function st(cmd, fileRow, freed, hot, printed) { return { cmd: cmd, fileRow: fileRow, freed: !!freed, hot: hot, printed: printed }; }
  var steps = [{
    label: "Step 1", text: "cat asks the OS to open file2. The OS finds the entry file2 in the directory. It leads to inode 526177.",
    state: st("$ cat file2", true, false, "row2", ""), acts: [{ to: "row2", label: "look up file2" }]
  }, {
    label: "Step 2", text: "The inode says what kind of file this is: a symbolic link. So its bytes are not what cat gets. They say where to look next.",
    state: st("$ cat file2", true, false, "kind2", ""), acts: [{ to: "kind2", label: "kind?" }]
  }, {
    label: "Step 3", text: "The OS reads the 4 bytes that the link holds. They spell the path file.",
    state: st("$ cat file2", true, false, "bytes2", ""), acts: [{ to: "bytes2", label: "read 4 bytes" }]
  }, {
    label: "Step 4", text: "The OS starts again with that path. It finds the entry file, and that entry leads to inode 526176.",
    state: st("$ cat file2", true, false, "row1", ""), acts: [{ to: "row1", label: "look up file" }]
  }, {
    label: "Step 5", text: "Inode 526176 is a regular file. The OS opens it, and cat reads its 6 bytes: hello and the end-of-line mark.",
    state: st("$ cat file2", true, false, "bytes1", "hello"), acts: [{ to: "bytes1", label: "read 6 bytes" }],
    event: "A symbolic link costs one extra lookup, plus reading the link's own bytes.", eventKind: "info"
  }, {
    label: "Step 6", text: "rm file erases the entry file. No name leads to inode 526176 any more, so the file system frees it. Nobody tells the link: it still holds the path file.",
    state: st("$ rm file", false, true, "row1", ""), acts: [{ to: "row1", kind: "bad", label: "erase file" }]
  }, {
    label: "Step 7", text: "cat file2 again. The OS finds the link and reads the path file, as before. Then the look-up fails: no entry is named file. The link dangles.",
    state: st("$ cat file2", false, true, "row1", "cat: file2: No such file or directory"), acts: [{ to: "row1", kind: "bad", label: "look up file: none" }],
    event: "readlink file2 still prints file: the link itself is unchanged.", eventKind: "warn"
  }];
  var NAVY = "#1f3864", TEAL = "#2a7a6b", RED = "#b23a48", PUR = "#6b4fa0";
  var F = { row1: [16, 64, 134, 30], row2: [16, 102, 134, 30],
            i1: [198, 8, 154, 96], kind1: [206, 30, 138, 22], bytes1: [206, 58, 138, 38],
            i2: [198, 118, 154, 96], kind2: [206, 140, 138, 22], bytes2: [206, 168, 138, 38] };
  function scene(s, H, ctx) {
    var S = s.state, out = [];
    function hotbox(k, fill) { var f = F[k], hot = S.hot === k;
      out.push(H.box(f[0], f[1], f[2], f[3], { r: 4, fill: hot ? "rgba(232,178,58,.28)" : (fill || "var(--md-code-bg-color)"), stroke: hot ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: hot ? 2 : 1.1 })); }
    out.push(H.text(8, 18, S.cmd, { anchor: "start", size: 13, weight: 700, mono: true, cls: "anim-new" }));
    out.push(H.box(8, 32, 150, 110, { r: 9, stroke: NAVY, sw: 1.8 }));
    out.push(H.text(16, 50, "the directory", { anchor: "start", size: 11, weight: 700, color: NAVY }));
    hotbox("row1", S.fileRow ? null : "var(--md-default-bg-color)");
    if (S.fileRow) { out.push(H.text(24, 84, "file", { anchor: "start", size: 12, weight: 700, mono: true })); out.push(H.text(142, 84, "526176", { anchor: "end", size: 11, mono: true })); }
    else out.push(H.text(83, 84, "(no entry named file)", { size: 10, italic: true, color: RED }));
    hotbox("row2");
    out.push(H.text(24, 122, "file2", { anchor: "start", size: 12, weight: 700, mono: true })); out.push(H.text(142, 122, "526177", { anchor: "end", size: 11, mono: true }));
    // inode 526176
    var c1 = S.freed ? "var(--md-default-fg-color--lighter)" : TEAL;
    out.push(H.box(F.i1[0], F.i1[1], F.i1[2], F.i1[3], { r: 9, stroke: c1, sw: 1.8, dash: S.freed }));
    out.push(H.text(206, 22, "inode 526176" + (S.freed ? ", freed" : ""), { anchor: "start", size: 11, weight: 700, color: S.freed ? RED : TEAL }));
    hotbox("kind1"); out.push(H.text(212, 45, "regular file, 6 bytes", { anchor: "start", size: 10.5 }));
    hotbox("bytes1"); out.push(H.text(212, 82, "hello\\n", { anchor: "start", size: 13, weight: 700, mono: true }));
    // inode 526177
    out.push(H.box(F.i2[0], F.i2[1], F.i2[2], F.i2[3], { r: 9, stroke: PUR, sw: 1.8 }));
    out.push(H.text(206, 132, "inode 526177", { anchor: "start", size: 11, weight: 700, color: PUR }));
    hotbox("kind2"); out.push(H.text(212, 155, "symbolic link, 4 bytes", { anchor: "start", size: 10.5 }));
    hotbox("bytes2"); out.push(H.text(212, 192, "file", { anchor: "start", size: 13, weight: 700, mono: true }));
    out.push(H.text(286, 192, "(a path)", { anchor: "start", size: 10, italic: true, color: "var(--md-default-fg-color--light)" }));
    // fixed links: entries to inodes
    if (S.fileRow) out.push(H.arrow(151, 79, 197, 40, { color: "#999", sw: 1.3 }));
    out.push(H.arrow(151, 117, 197, 150, { color: "#999", sw: 1.3 }));
    // the OS
    out.push(H.box(8, 186, 96, 30, { r: 6, fill: "rgba(31,56,100,.10)", stroke: NAVY, sw: 1.6 }));
    out.push(H.text(56, 206, "the OS", { size: 12, weight: 700, color: NAVY }));
    (s.acts || []).forEach(function (a) {
      var f = F[a.to], c = a.kind === "bad" ? RED : "#1f6f8b";
      var tx, ty, x0 = 104, y0 = 196, bend = [0, 6];
      if (f[0] > 180) { tx = f[0]; ty = f[1] + f[3] / 2; }
      else { tx = f[0] + 2; ty = f[1] + f[3] / 2; x0 = 20; y0 = 186; bend = [-10, 0]; }
      out.push(H.arrow(x0, y0, tx, ty, { color: c, sw: 2.4, dash: true, label: a.label, lpos: [120, 236], bend: bend }));
      if (a.kind === "bad" && s.label === "Step 7") out.push(H.mark(164, 85, false));
    });
    if (S.printed) {
      out.push(H.text(8, 262, "printed:", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
      out.push(H.text(60, 262, S.printed, { anchor: "start", size: S.printed.length > 30 ? 10.5 : 12, mono: true, weight: 700, cls: "anim-new" }));
    }
    return out.join("");
  }
  window.OS_ANIMS.w12symlink = {
    title: "Following a symbolic link, one step at a time",
    interval: 4200, threads: [], colors: {},
    sceneBox: "0 0 360 272", scene: scene,
    variants: [{ key: "run", label: "cat file2, then rm file", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
