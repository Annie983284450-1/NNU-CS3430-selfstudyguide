// The current offset, one call at a time: W12 class 1, Section 2.5 (read300.c lines 13 to 23, the capture read300.out).
// Every step is one numbered item of the page's list, with the line it printed. The picture: the process's descriptor
// slots on the left, the open file table entry (offset, can read) on the right, and the 300-byte file drawn to scale
// below; the arrow of each step goes from the entry to the part of the file the call touched.
(function () {
  window.OS_ANIMS = window.OS_ANIMS || {};
  var code = [
    [13, "int main(void) {"],
    [14, "    char buffer[100];"],
    [15, "    int fd = open(\"file\", O_RDONLY);"],
    [16, "    show(\"open \", fd, fd);"],
    [17, "    for (int i = 0; i < 4; i++) {"],
    [18, "        int n = read(fd, buffer, 100);"],
    [19, "        show(\"read \", n, fd);"],
    [20, "    }"],
    [21, "    printf(\"close returned %3d\\n\", close(fd));"],
    [22, "    return 0;"],
    [23, "}"]
  ].map(function (x) { return { n: x[0], text: x[1] }; });

  function st(slot3, entry, off, readTo, last, printed) {
    return { slot3: slot3, entry: entry, off: off, readTo: readTo, last: last, printed: printed };
  }
  var steps = [{
    label: "Step 1",
    text: "open() finds the file, and the OS makes a new entry in the open file table. Descriptor 3 leads to it, and its offset starts at 0. Descriptors 0 to 2 were open before the program started.",
    at: [{ who: "prog", line: 15 }], state: st("file", true, "0", 0, null, "open  returned   3   offset is now   0"),
    acts: [{ from: "slot3", to: "entry", label: "line 15: open" }]
  }, {
    label: "Step 2",
    text: "The first read takes bytes 0 to 99. The OS adds what the read returned to the offset: 0 + 100 = 100.",
    at: [{ who: "prog", line: 18 }], state: st("file", true, "100", 100, [0, 100], "read  returned 100   offset is now 100"),
    acts: [{ from: "entry", to: "bar", label: "line 18: read 100" }]
  }, {
    label: "Step 3",
    text: "The same call with the same arguments gets different bytes, because the offset moved in between. It takes bytes 100 to 199: 100 + 100 = 200.",
    at: [{ who: "prog", line: 18 }], state: st("file", true, "200", 200, [100, 200], "read  returned 100   offset is now 200"),
    acts: [{ from: "entry", to: "bar", label: "line 18: read 100" }]
  }, {
    label: "Step 4",
    text: "The third read takes the last 100 bytes, 200 to 299. 200 + 100 = 300, the size of the file, so the whole bar is read.",
    at: [{ who: "prog", line: 18 }], state: st("file", true, "300", 300, [200, 300], "read  returned 100   offset is now 300"),
    acts: [{ from: "entry", to: "bar", label: "line 18: read 100" }]
  }, {
    label: "Step 5",
    text: "Nothing is left to read. read() returns 0, and the offset stays at 300. A return of 0 means the end of the file.",
    at: [{ who: "prog", line: 18 }], state: st("file", true, "300", 300, null, "read  returned   0   offset is now 300"),
    acts: [{ from: "entry", to: "bar", label: "line 18: read returns 0", kind: "bad" }]
  }, {
    label: "Step 6",
    text: "close() frees descriptor 3. Nothing else uses the entry, so the OS removes it.",
    at: [{ who: "prog", line: 21 }], state: st("(free)", false, "", 300, null, "close returned   0"),
    acts: [], event: "Four reads returned 100 + 100 + 100 + 0 = 300 bytes: every byte once.", eventKind: "good"
  }];

  var KIND = { info: "#1f6f8b", ok: "#2a7a6b", bad: "#b23a48" };
  var NAVY = "#1f3864";
  var BX = 20, BW = 320, BY = 222, BH = 30;          // the file bar: 300 bytes over 320 units
  function bx(b) { return BX + b * BW / 300; }

  function scene(s, H, ctx) {
    var S = s.state, P = ctx.prev ? ctx.prev.state : null, out = [];
    // the process's descriptor slots
    out.push(H.box(8, 8, 150, 166, { r: 9, stroke: NAVY, sw: 1.8 }));
    out.push(H.text(16, 25, "the process's descriptors", { anchor: "start", size: 11, weight: 700, color: NAVY }));
    var names = ["standard input", "standard output", "standard error", S.slot3];
    for (var i = 0; i < 4; i++) {
      var y = 36 + i * 33, hot = i === 3 && P && P.slot3 !== S.slot3;
      out.push(H.box(16, y, 134, 27, { r: 4, fill: hot ? "rgba(232,178,58,.28)" : "var(--md-code-bg-color)", stroke: hot ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: hot ? 2 : 1.1 }));
      out.push(H.text(28, y + 18, String(i), { size: 13, weight: 700, color: NAVY }));
      out.push(H.text(44, y + 18, names[i], { anchor: "start", size: 11, color: i === 3 ? "var(--md-default-fg-color)" : "var(--md-default-fg-color--light)", weight: i === 3 ? 700 : 400 }));
    }
    // the entry of the open file table
    out.push(H.box(196, 8, 156, 120, { r: 9, stroke: "#2a7a6b", sw: 1.8, dash: !S.entry }));
    out.push(H.text(204, 25, "open file table entry", { anchor: "start", size: 11, weight: 700, color: "#2a7a6b" }));
    if (S.entry) {
      var hotOff = P && P.off !== S.off;
      out.push(H.box(206, 38, 136, 36, { r: 5, fill: hotOff ? "rgba(232,178,58,.28)" : "var(--md-code-bg-color)", stroke: hotOff ? "#c8901e" : "var(--md-default-fg-color--lighter)", sw: hotOff ? 2 : 1.1 }));
      out.push(H.text(212, 51, "offset", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
      out.push(H.text(334, 68, S.off, { anchor: "end", size: 16, weight: 700, cls: hotOff ? "anim-pop" : "" }));
      out.push(H.box(206, 82, 136, 34, { r: 5, fill: "var(--md-code-bg-color)" }));
      out.push(H.text(212, 95, "can read", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
      out.push(H.text(334, 110, "yes", { anchor: "end", size: 13, weight: 700 }));
      out.push(H.arrow(150, 148, 206, 60, { color: "#888", bend: [10, 20], sw: 1.4, dash: true }));
    } else {
      out.push(H.text(274, 72, "removed", { size: 13, italic: true, color: "var(--md-default-fg-color--light)" }));
    }
    // the file bar
    out.push(H.text(BX + BW / 2, BY + BH + 30, "the file \"file\": 300 bytes, to scale", { size: 11, weight: 700 }));
    out.push(H.box(BX, BY, BW, BH, { r: 2, fill: "var(--md-code-bg-color)" }));
    var lastA = S.last ? S.last[0] : S.readTo;
    if (lastA > 0) out.push(H.box(BX, BY, bx(lastA) - BX, BH, { r: 2, fill: "rgba(42,122,107,.35)", stroke: "#2a7a6b", sw: 1 }));
    if (S.last) out.push(H.box(bx(S.last[0]), BY, bx(S.last[1]) - bx(S.last[0]), BH, { r: 2, fill: "rgba(232,178,58,.55)", stroke: "#c8901e", sw: 1.4, cls: "anim-new" }));
    [0, 100, 200, 300].forEach(function (b) { out.push(H.text(bx(b), BY + BH + 14, String(b), { size: 10, color: "var(--md-default-fg-color--light)" })); });
    if (S.entry) {
      var ox = bx(+S.off);
      out.push('<line x1="' + ox + '" y1="' + (BY - 6) + '" x2="' + ox + '" y2="' + (BY + BH + 4) + '" style="stroke:#b23a48;stroke-width:3"/>');
    }
    // the printed line
    out.push(H.text(8, 304, "printed:", { anchor: "start", size: 10, color: "var(--md-default-fg-color--light)" }));
    out.push(H.text(54, 304, S.printed, { anchor: "start", size: 10.5, mono: true, weight: 700, cls: "anim-new" }));
    (s.acts || []).forEach(function (a) {
      var c = KIND[a.kind || "info"];
      if (a.to === "entry") out.push(H.arrow(150, 148, 206, 60, { color: c, bend: [10, 20], label: a.label, mono: true, lpos: [176, 176], sw: 2.4 }));
      if (a.to === "bar") {
        var tx = S.last ? (bx(S.last[0]) + bx(S.last[1])) / 2 : bx(300) - 4;
        out.push(H.arrow(274, 128, tx, BY - 2, { color: c, bend: [0, 0], label: a.label, mono: true, lpos: [250, 184], sw: 2.4 }));
      }
    });
    return out.join("");
  }

  window.OS_ANIMS.w12offset = {
    title: "read300.c, one call at a time: the offset moves",
    interval: 4200, threads: ["prog"], colors: { prog: "#1f6f8b" },
    sceneBox: "0 0 360 314", scene: scene, code: code,
    codeTitle: "read300.c, lines 13 to 23",
    variants: [{ key: "run", label: "One run", steps: steps }]
  };
  if (window.OS_ANIM_INIT) window.OS_ANIM_INIT();
})();
