// Reading /notes/todo, every disk request: W12 class 2, Section 6.4 (the page's numbered lists and its table of 11
// requests, our own numbers in the vsfs model, nothing but the superblock kept in memory). One picture: the disk's
// structures (the two bitmaps, three inodes in the inode table, four data blocks in the data region); the file system
// sits below them, and each step is one arrow from the file system to the structure it reads or writes. Each field
// keeps its tally, so the last step can be checked by column as the page does (4 + 5 + 2 = 11).
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  var ROWS = [
    ["open()", "rooti", "r", "Read the root's inode. Its number is known in advance (2 in vsfs), so arithmetic finds it in the inode table's first block."],
    ["open()", "rootd", "r", "Read the root's data block and search its entries for the name notes. The entry gives the inode number of notes."],
    ["open()", "notesi", "r", "Read the inode of notes. Arithmetic finds it; one read fetches it."],
    ["open()", "notesd", "r", "Read the data of notes and search its entries for todo, to get todo's inode number."],
    ["open()", "todoi", "r", "Read the inode of todo and check the permissions. open() returns a file descriptor after 5 reads."],
    ["read() 1", "todoi", "r", "The first read() reads todo's inode again, to find the number of block 0. In this model nothing is kept in memory."],
    ["read() 1", "todo0", "r", "Read todo's data block 0."],
    ["read() 1", "todoi", "w", "Write todo's inode back, because its last-accessed time changed. Reading a file changes its inode."],
    ["read() 2", "todoi", "r", "The second read() does the same three things for block 1. First, read todo's inode."],
    ["read() 2", "todo1", "r", "Read todo's data block 1."],
    ["read() 2", "todoi", "w", "Write todo's inode back, for its last-accessed time."]
  ];
  var KEYS = ["ib", "db", "rooti", "notesi", "todoi", "rootd", "notesd", "todo0", "todo1"];
  var steps = [], tally = {};
  KEYS.forEach(function (k) { tally[k] = { r: 0, w: 0 }; });
  ROWS.forEach(function (r, i) {
    tally[r[1]][r[2]] += 1;
    var snap = {}; KEYS.forEach(function (k) { snap[k] = tally[k].r + "," + tally[k].w; });
    steps.push({ label: "Request " + (i + 1), text: r[3], state: { call: r[0], count: String(i + 1), t: snap, hot: r[1] },
      acts: [{ to: r[1], kind: r[2] }] });
  });
  var last = steps[steps.length - 1].state;
  steps.push({ label: "close()", text: "close() costs nothing on the disk: it only frees the file descriptor inside the kernel. The two bitmaps were never touched, because nothing was allocated.",
    state: { call: "close()", count: "11", t: last.t, hot: null }, acts: [],
    event: "5 + 2 × 3 = 11. By column: 4 + 5 + 2 = 11.", eventKind: "good" });

  var NAVY = "#1f3864", TEAL = "#2a7a6b", AMB = "#a0632a", RED = "#b23a48", GRN = "#2e7d32";
  var F = { ib: [14, 30, 70, 40, "inode bitmap"], db: [90, 30, 70, 40, "data bitmap"],
            rooti: [14, 104, 70, 46, "root inode"], notesi: [90, 104, 70, 46, "notes inode"], todoi: [166, 104, 76, 46, "todo inode"],
            rootd: [14, 186, 70, 46, "root data"], notesd: [88, 186, 70, 46, "notes data"], todo0: [162, 186, 72, 46, "todo data [0]"], todo1: [238, 186, 72, 46, "todo data [1]"] };
  var LANE = 336;
  function scene(s, H, ctx) {
    var S = s.state, out = [];
    out.push(H.box(8, 6, 308, 70, { r: 8, stroke: GRN, sw: 1.4 })); out.push(H.text(174, 20, "bitmaps", { size: 10.5, weight: 700, color: GRN, anchor: "start" }));
    out.push(H.box(8, 80, 308, 76, { r: 8, stroke: AMB, sw: 1.4 })); out.push(H.text(250, 94, "inode table", { size: 10.5, weight: 700, color: AMB, anchor: "start" }));
    out.push(H.box(8, 162, 308, 76, { r: 8, stroke: NAVY, sw: 1.4 })); out.push(H.text(16, 176, "data region", { size: 10.5, weight: 700, color: NAVY, anchor: "start" }));
    KEYS.forEach(function (k) {
      var f = F[k], hot = S.hot === k, rw = S.t[k].split(","), r = +rw[0], w = +rw[1];
      out.push(H.box(f[0], f[1], f[2], f[3], { r: 4, fill: hot ? "rgba(232,178,58,.28)" : "var(--md-code-bg-color)", stroke: hot ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: hot ? 2 : 1 }));
      out.push(H.text(f[0] + f[2] / 2, f[1] + 15, f[4], { size: 10, weight: 700 }));
      var tl = r || w ? ("read " + r + (w ? ", write " + w : "")) : "untouched";
      out.push(H.text(f[0] + f[2] / 2, f[1] + 32, tl, { size: 10, color: r || w ? "var(--md-default-fg-color)" : "var(--md-default-fg-color--light)", italic: !(r || w), cls: hot ? "anim-pop" : "" }));
    });
    // the file system
    out.push(H.box(70, 262, 220, 40, { r: 8, fill: "rgba(31,56,100,.10)", stroke: NAVY, sw: 1.6 }));
    out.push(H.text(180, 278, "the file system, in " + S.call, { size: 11.5, weight: 700, color: NAVY }));
    out.push(H.text(180, 294, "requests so far: " + S.count, { size: 11, weight: 700, cls: "anim-new" }));
    (s.acts || []).forEach(function (a) {
      var f = F[a.to], c = a.kind === "w" ? RED : "#1f6f8b";
      var lab = a.kind === "w" ? "write" : "read";
      if (f[1] > 160) {
        out.push(H.arrow(180, 261, f[0] + f[2] / 2, f[1] + f[3] + 1, { color: c, sw: 2.4, label: lab, lpos: [36, 282] }));
      } else {
        var ty = f[1] + f[3] / 2, rx = f[0] + f[2] + 1;
        out.push('<path d="M290,282 L' + LANE + ',282 L' + LANE + ',' + ty + '" class="anim-drawn" pathLength="100" style="fill:none;stroke:' + c + ';stroke-width:2.4"/>');
        out.push(H.arrow(LANE, ty, rx, ty, { color: c, sw: 2.4, bend: [0, 0], label: lab, lpos: [36, 282] }));
      }
    });
    return out.join("");
  }
  window.OS_ANIMS.w12readpath = {
    title: "Reading /notes/todo: every disk request, in order",
    interval: 3600, threads: [], colors: {},
    sceneBox: "0 0 360 310", scene: scene,
    variants: [{ key: "read", label: "open, read, read, close", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
