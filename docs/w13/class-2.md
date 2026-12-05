# Second class: when the power fails in the middle of an update, and how a journal keeps the disk consistent (OSTEP 42) {#class-2}

<!-- classmap:start -->
<details class="abstract cmap-details" markdown="0" open>
<summary>Map of this class: the questions, and the steps of each</summary>
<div class="cmap-wrap">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 796 2033" class="cmap" role="img" aria-label="Map of this class: each question, why we ask it, its steps, how we know, and what it settles; each box a link to its section">
<style>.cmap .cmap-link rect{transition:filter .15s} .cmap .cmap-link:hover rect{stroke-width:2.2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))} .cmap .cmap-link:hover text{text-decoration:underline}</style>
<rect x="0" y="0" width="796" height="2033" fill="#ffffff"/>
<text x="10" y="20" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="700" letter-spacing=".05em" fill="#555e6b">WEEK 13 · MAP OF THIS CLASS</text>
<text x="10" y="36" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10.5" fill="#5b6675">Each question: why we ask it, the steps that answer it, how we know, and what it settles. Every box opens its section.</text>
<rect x="10" y="48" width="51" height="15" rx="3" fill="#b23a48"/>
<text x="16" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text>
<text x="66" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">why we ask: what breaks</text>
<rect x="192.9" y="48" width="51" height="15" rx="3" fill="#1f6f8b"/>
<text x="198.9" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text>
<text x="249" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">the idea, one step at a time</text>
<rect x="400.3" y="48" width="90" height="15" rx="3" fill="#5b7a2a"/>
<text x="406.3" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text>
<text x="496" y="59" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">traced by hand</text>
<rect x="10" y="68" width="79" height="15" rx="3" fill="#a0632a"/>
<text x="16" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text>
<text x="94" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">measured on a real computer</text>
<rect x="240.5" y="68" width="74" height="15" rx="3" fill="#6b4fa0"/>
<text x="246.5" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text>
<text x="319" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">read in xv6 or Linux</text>
<rect x="431.1" y="68" width="90" height="15" rx="3" fill="#2a7a6b"/>
<text x="437.1" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text>
<text x="526" y="79" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">what is settled, what is open</text>
<rect x="10" y="88" width="46" height="15" rx="3" fill="#7a7a7a"/>
<text x="16" y="99" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper</text>
<text x="61" y="99" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" fill="#5b6675">optional</text>
<a href="#opening-2" class="cmap-link"><title>Where we left off: placement is settled, but every change is several writes</title><rect x="10" y="122" width="206" height="61" rx="6" fill="#f3f4f6" stroke="#9aa3b2" stroke-width="1.1"/><text x="20" y="138" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">Where we left off: placement is</text><text x="20" y="153" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">settled, but every change is</text><text x="20" y="168" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">several writes</text></a>
<a href="#sec-5-2" class="cmap-link"><title>5.2 Problem: One small append needs three separate writes</title><rect x="384" y="205" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="211" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="221.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="223" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.2 One small append needs three separate writes</text></a>
<path d="M352,218 C368,218 368,218 384,218" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="206" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="222" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-5-1" class="cmap-link"><title>5.1 Concept: A file system&#x27;s records must survive a power failure</title><rect x="384" y="244" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="250" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="260.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="262" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.1 A file system&#x27;s records must survive a power failure</text></a>
<a href="#sec-5-3" class="cmap-link"><title>5.3 Worked example: If only one of the three writes lands</title><rect x="384" y="275" width="400" height="27" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="281" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="291.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="293" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.3 If only one of the three writes lands</text></a>
<a href="#sec-5-4" class="cmap-link"><title>5.4 Worked example: If two of the three writes land</title><rect x="384" y="306" width="400" height="27" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="312" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="322.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="324" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.4 If two of the three writes land</text></a>
<path d="M352,288 C368,288 368,258 384,258" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,288 C368,288 368,288 384,288" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,288 C368,288 368,320 384,320" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="276" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="292" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-5-5" class="cmap-link"><title>5.5 Check yourself: What the first question settled</title><rect x="384" y="345" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="351" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="361.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="363" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.5 What the first question settled</text></a>
<a href="#summary-2" class="cmap-link"><title>The answer</title><rect x="384" y="376" width="400" height="76" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="392" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: One small append changes three blocks: the new inode,</text><text x="394" y="407" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the new bitmap and the new data. The disk writes them one at a</text><text x="394" y="422" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">time, and a crash can fall between any two, so any mix may</text><text x="394" y="437" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">survive. …</text></a>
<path d="M352,398 C368,398 368,358 384,358" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,398 C368,398 368,414 384,414" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="386" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="402" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,330 C232,330 232,218 248,218" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,330 C232,330 232,288 248,288" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,330 C232,330 232,398 248,398" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-5" class="cmap-link"><title>Q1. What can a crash do to the disk in the middle of one update?</title><rect x="10" y="296" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="316" r="11" fill="#555e6b"/><text x="28" y="320" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q1</text><text x="48" y="320" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">What can a crash do to</text><text x="48" y="336" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">the disk in the middle</text><text x="48" y="352" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">of one update?</text></a>
<text x="113.0" y="474" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-6-1" class="cmap-link"><title>6.1 Problem: After a crash, nothing says which writes were missed</title><rect x="384" y="486" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="492" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="502.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="504" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.1 After a crash, nothing says which writes were missed</text></a>
<a href="#sec-6-4" class="cmap-link"><title>6.4 Problem: fsck reads every structure to fix three blocks</title><rect x="384" y="517" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="523" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="533.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="535" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.4 fsck reads every structure to fix three blocks</text></a>
<path d="M352,515 C368,515 368,500 384,500" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,515 C368,515 368,530 384,530" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="502" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="519" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-6-2" class="cmap-link"><title>6.2 Concept: fsck checks every structure against the others</title><rect x="384" y="556" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="562" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="572.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="574" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.2 fsck checks every structure against the others</text></a>
<path d="M352,570 C368,570 368,570 384,570" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="556" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="574" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-6-3" class="cmap-link"><title>6.3 Real machine: e2fsck finds a wrong link count and a wrong bitmap</title><rect x="384" y="595" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="601" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="611.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="613" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.3 e2fsck finds a wrong link count and a wrong</text><text x="476" y="628" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">bitmap</text></a>
<path d="M352,616 C368,616 368,616 384,616" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="603" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="620" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-6-5" class="cmap-link"><title>6.5 Check yourself: What the second question settled</title><rect x="384" y="649" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="655" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="665.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="667" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.5 What the second question settled</text></a>
<a href="#summary-2" class="cmap-link"><title>The answer</title><rect x="384" y="680" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="696" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: fsck checks every structure against the others,</text><text x="394" y="711" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">trusts the inodes, and rebuilds the bitmaps from them. Problem</text><text x="394" y="726" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">solved: the metadata agrees again after any crash. The cost: fsck</text><text x="394" y="741" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">reads every structure, so its time grows with the disk, not with</text><text x="394" y="756" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the change; …</text></a>
<path d="M352,710 C368,710 368,662 384,662" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,710 C368,710 368,726 384,726" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="697" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="714" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,630 C232,630 232,515 248,515" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,630 C232,630 232,570 248,570" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,630 C232,630 232,616 248,616" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,630 C232,630 232,710 248,710" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-6" class="cmap-link"><title>Q2. How did early systems repair the damage, and why is that too slow?</title><rect x="10" y="596" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="616" r="11" fill="#555e6b"/><text x="28" y="620" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q2</text><text x="48" y="620" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How did early systems</text><text x="48" y="636" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">repair the damage, and</text><text x="48" y="652" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">why is that too slow?</text></a>
<text x="113.0" y="793" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-7-1" class="cmap-link"><title>7.1 Problem: To repair quickly, we must know what was being changed</title><rect x="384" y="805" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="811" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="821.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="823" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.1 To repair quickly, we must know what was being</text><text x="448" y="838" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">changed</text></a>
<a href="#sec-7-3" class="cmap-link"><title>7.3 Problem: Writing all five blocks at once can fake a commit</title><rect x="384" y="851" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="857" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="867.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="869" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.3 Writing all five blocks at once can fake a commit</text></a>
<path d="M352,842 C368,842 368,826 384,826" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,842 C368,842 368,864 384,864" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="828" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="846" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-7-2" class="cmap-link"><title>7.2 Concept: Write a note first: the journal and its transaction</title><rect x="384" y="890" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="896" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="906.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="908" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.2 Write a note first: the journal and its transaction</text></a>
<a href="#sec-7-4" class="cmap-link"><title>7.4 Concept: Write the end mark only after the rest is on the disk</title><rect x="384" y="921" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="927" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="937.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="939" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.4 Write the end mark only after the rest is on the</text><text x="448" y="954" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">disk</text></a>
<a href="#sec-7-5" class="cmap-link"><title>7.5 Worked example: One append, crash-tested at every moment</title><rect x="384" y="967" width="400" height="27" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="973" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="983.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="985" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.5 One append, crash-tested at every moment</text></a>
<a href="#sec-7-6" class="cmap-link"><title>7.6 Concept: After a crash, replay only what was committed</title><rect x="384" y="998" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1004" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1014.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1016" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.6 After a crash, replay only what was committed</text></a>
<a href="#sec-7-12" class="cmap-link"><title>7.12 Concept: The journal is reused in a circle, so a last step frees it</title><rect x="384" y="1029" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1035" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1045.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1047" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.12 The journal is reused in a circle, so a last step</text><text x="448" y="1062" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">frees it</text></a>
<path d="M352,980 C368,980 368,904 384,904" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,980 C368,980 368,942 384,942" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,980 C368,980 368,980 384,980" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,980 C368,980 368,1012 384,1012" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,980 C368,980 368,1050 384,1050" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="968" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="984" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-7-7" class="cmap-link"><title>7.7 Real kernel: In xv6, commit() writes the log, then the header</title><rect x="384" y="1083" width="400" height="27" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1089" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1099.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1101" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.7 In xv6, commit() writes the log, then the header</text></a>
<a href="#sec-7-8" class="cmap-link"><title>7.8 Real kernel: At boot, xv6 replays whatever the header lists</title><rect x="384" y="1114" width="400" height="27" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1120" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1130.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1132" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.8 At boot, xv6 replays whatever the header lists</text></a>
<a href="#sec-7-9" class="cmap-link"><title>7.9 Real kernel: To crash on purpose, a copy of xv6 stops at the commit</title><rect x="384" y="1145" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1151" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1161.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1163" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.9 To crash on purpose, a copy of xv6 stops at the</text><text x="471" y="1178" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">commit</text></a>
<a href="#sec-7-10" class="cmap-link"><title>7.10 Real kernel: A crash after the commit is replayed; before it, nothing is</title><rect x="384" y="1191" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1197" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1207.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1209" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.10 A crash after the commit is replayed; before</text><text x="471" y="1224" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">it, nothing is</text></a>
<a href="#sec-7-11" class="cmap-link"><title>7.11 Real machine: In one run on Linux, a power cut left the new file&#x27;s name only in the journal</title><rect x="384" y="1237" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="1243" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="1253.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="1255" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.11 In one run on Linux, a power cut left the new</text><text x="476" y="1270" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">file&#x27;s name only in the journal</text></a>
<path d="M352,1181 C368,1181 368,1096 384,1096" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1181 C368,1181 368,1128 384,1128" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1181 C368,1181 368,1166 384,1166" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1181 C368,1181 368,1212 384,1212" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1181 C368,1181 368,1258 384,1258" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1168" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1185" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-7-13" class="cmap-link"><title>7.13 Check yourself: What the third question settled</title><rect x="384" y="1291" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1297" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1307.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1309" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.13 What the third question settled</text></a>
<a href="#summary-2" class="cmap-link"><title>The answer</title><rect x="384" y="1322" width="400" height="76" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="1338" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: Write the change into the journal as a transaction,</text><text x="394" y="1353" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">commit it with TxE only after the rest is on the disk, checkpoint</text><text x="394" y="1368" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">it home, then free the space. After a crash, replay only</text><text x="394" y="1383" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">committed transactions (redo logging). …</text></a>
<path d="M352,1344 C368,1344 368,1304 384,1304" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1344 C368,1344 368,1360 384,1360" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1332" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1348" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-5" class="cmap-link"><title>Extra 5 Deeper, Q3: A disk&#x27;s own write cache can break the order</title><rect x="384" y="1410" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1416" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1426.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1428" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 5 A disk&#x27;s own write cache can break the order</text></a>
<a href="#extra-6" class="cmap-link"><title>Extra 6 Deeper, Q3: Other ways: careful ordering, copy-on-write, back pointers</title><rect x="384" y="1441" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1447" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1457.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1459" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 6 Other ways: careful ordering, copy-on-write,</text><text x="465" y="1474" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">back pointers</text></a>
<a href="#extra-7" class="cmap-link"><title>Extra 7 Deeper, Q3: Databases write ahead too</title><rect x="384" y="1487" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1493" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1503.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1505" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 7 Databases write ahead too</text></a>
<path d="M352,1462 C368,1462 368,1424 384,1424" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1462 C368,1462 368,1462 384,1462" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1462 C368,1462 368,1500 384,1500" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="1449" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="1466" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,1162 C232,1162 232,842 248,842" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1162 C232,1162 232,980 248,980" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1162 C232,1162 232,1181 248,1181" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1162 C232,1162 232,1344 248,1344" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1162 C232,1162 232,1462 248,1462" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-7" class="cmap-link"><title>Q3. How does a journal make an update safe?</title><rect x="10" y="1136" width="206" height="52" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1156" r="11" fill="#555e6b"/><text x="28" y="1160" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q3</text><text x="48" y="1160" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does a journal make</text><text x="48" y="1176" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">an update safe?</text></a>
<text x="113.0" y="1536" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-8-1" class="cmap-link"><title>8.1 Problem: Data journaling writes every data block twice</title><rect x="384" y="1548" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1554" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1564.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1566" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.1 Data journaling writes every data block twice</text></a>
<a href="#sec-8-2" class="cmap-link"><title>8.2 Problem: Leave the data out of the journal: when should it be written?</title><rect x="384" y="1579" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1585" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1595.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1597" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.2 Leave the data out of the journal: when should it be</text><text x="448" y="1612" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">written?</text></a>
<path d="M352,1584 C368,1584 368,1562 384,1562" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,1584 C368,1584 368,1600 384,1600" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="1572" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="1588" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-8-3" class="cmap-link"><title>8.3 Concept: Write the data first, then commit the metadata</title><rect x="384" y="1633" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1639" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1649.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1651" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.3 Write the data first, then commit the metadata</text></a>
<a href="#sec-8-5" class="cmap-link"><title>8.5 Concept: Which journaling mode: two questions in order</title><rect x="384" y="1664" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1670" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1680.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1682" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.5 Which journaling mode: two questions in order</text></a>
<path d="M352,1662 C368,1662 368,1646 384,1646" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1662 C368,1662 368,1678 384,1678" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1649" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1666" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-8-4" class="cmap-link"><title>8.4 Real machine: ext4 ran in ordered mode: the data went home, not into the journal</title><rect x="384" y="1703" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="1709" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="1719.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="1721" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.4 ext4 ran in ordered mode: the data went home,</text><text x="476" y="1736" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">not into the journal</text></a>
<path d="M352,1724 C368,1724 368,1724 384,1724" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1711" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1728" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-8-6" class="cmap-link"><title>8.6 Check yourself: What the fourth question settled</title><rect x="384" y="1757" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1763" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1773.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1775" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">8.6 What the fourth question settled</text></a>
<a href="#summary-2" class="cmap-link"><title>The answer</title><rect x="384" y="1788" width="400" height="106" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="1804" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: Ordered journaling: log only the metadata, and write</text><text x="394" y="1819" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the data home before the commit, so that the pointed-to object is</text><text x="394" y="1834" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">written before the object that points to it. Problem solved: data</text><text x="394" y="1849" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">is written once, and a committed pointer never meets data that</text><text x="394" y="1864" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">was not yet written (with Extra 4&#x27;s revoke records for reused</text><text x="394" y="1879" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">blocks); …</text></a>
<path d="M352,1826 C368,1826 368,1770 384,1770" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1826 C368,1826 368,1841 384,1841" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1812" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1830" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-4" class="cmap-link"><title>Extra 4 Deeper, Q4: Deleting and reusing a block is the hard case</title><rect x="384" y="1906" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1912" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1922.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q4</text><text x="465" y="1924" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 4 Deleting and reusing a block is the hard case</text></a>
<path d="M352,1920 C368,1920 368,1920 384,1920" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="1906" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="1924" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,1742 C232,1742 232,1584 248,1584" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1742 C232,1742 232,1662 248,1662" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1742 C232,1742 232,1724 248,1724" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1742 C232,1742 232,1826 248,1826" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1742 C232,1742 232,1920 248,1920" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-8" class="cmap-link"><title>Q4. How can a journal avoid writing every data block twice?</title><rect x="10" y="1708" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1728" r="11" fill="#555e6b"/><text x="28" y="1732" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q4</text><text x="48" y="1732" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How can a journal avoid</text><text x="48" y="1748" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">writing every data block</text><text x="48" y="1764" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">twice?</text></a>
<a href="#summary-2" class="cmap-link"><title>What the second class settled</title><rect x="10" y="1967" width="206" height="50" rx="7" fill="#555e6b"/><text x="21" y="1986" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">Summary: What the second class</text><text x="21" y="2002" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">settled</text></a>
</svg>
</div>
<p><a href="../maps/class-2.svg" target="_blank" rel="noopener">Open the map in its own tab</a></p>
</details>
<!-- classmap:end -->

## <span class="lbl lbl-roadmap">Roadmap</span> Where we left off: placement is settled, but every change is several writes {#opening-2 data-toc-label="[Roadmap] Where we left off: placement is settled, but every change is several writes"}

The first class of this week was about speed. It placed a file's blocks so that a hard disk drive's arm moves as little as possible. This class is about safety. It asks what happens when the power fails while the disk is being changed. It looks first at what a crash can leave on the disk when one change to a file needs several writes. Then it looks at how an old checking program repairs the damage, and at how a journal makes the change safe in the first place. The reading is chapter 42 of the textbook. The examples run on ext4 under Ubuntu 24.04, and on xv6 under QEMU. [Section 0.6](index.md#sec-0-6) says what those are, and it also gives the other words this class stands on: the page cache, the sector written whole or not at all, and atomic.

Start with what the first class gave us, in short.

- **Groups.** FFS cuts the disk into groups of nearby blocks. Each group is a small file system of its own: a copy of the superblock (S), an inode bitmap (ib), a data bitmap (db), its own inodes and its own data ([Section 2.3](class-1.md#sec-2-3)).
- **Placement rules.** Directories are spread out over the groups, files stay in their directory's group, and a big file is cut into chunks that go to other groups (Chapters 3 and 4).
- **One small file is many blocks.** Creating a new file of one block changes at least four blocks in its group: the inode bitmap, the new inode, the data bitmap and the data block. Its name adds two more: the directory's data block, which gets the new entry, and the directory's inode, whose size and time change. That is at least 4 + 2 = 6 blocks ([Section 2.3](class-1.md#sec-2-3)).
- **The writes wait.** None of those six blocks goes to the disk at once. They wait in the page cache in memory, and the operating system writes them out later ([Section 0.6](index.md#sec-0-6)). The disk then finishes them one at a time, in an order that nothing so far fixes ([Section 5.3](#sec-5-3)).

<figure markdown="1">
![Figure 5.1. Top: one group of FFS, with the six blocks that creating one small file changes. Bottom: the six wait in the page cache, then reach the disk one at a time, drawn here in one possible order; if the power fails after the second write of that order, the disk holds the inode bitmap and the inode of a file that has no data block and no name.](figs/c2_last_time.svg){width=100%}
<figcaption markdown="1">Figure 5.1. Top: one group of FFS, with the six blocks that creating one small file changes. Bottom: the six wait in the page cache, then reach the disk one at a time, drawn here in one possible order; if the power fails after the second write of that order, the disk holds the inode bitmap and the inode of a file that has no data block and no name.</figcaption>
</figure>

All of that settled where things go. Figure 5.1 shows what it left out. Everything in the first class assumed that the computer keeps running. Real computers lose power, and operating systems sometimes stop because of a mistake in their own code. If that happens after the second write of the order drawn in the figure, the disk holds a marked inode for a file with no data block and no name. (Another order would leave another mix; [Section 5.3](#sec-5-3) shows that any mix can happen.) Nothing in the first class says what the file system should make of that.

Why is one update several writes at all? Look at where the facts about one file live. The file's size and its block numbers are in its inode. Whether its data block is taken is in the data bitmap. Its contents are in the data block. Its name is in the directory. Each of those structures lives in its own block on the disk, at its own place. And the disk writes one block at a time. So one change that a program sees as a single step, such as "create this file", is several separate writes for the disk, with gaps between them.

That brings us to the four questions of this class. Chapter 42 of the textbook takes them in this order.

1. What can a crash do to the disk in the middle of one update? ([Chapter 5](#chapter-5))
2. How did early systems repair the damage, and why is that too slow? ([Chapter 6](#chapter-6))
3. How does a journal make an update safe? ([Chapter 7](#chapter-7))
4. How can a journal avoid writing every data block twice? ([Chapter 8](#chapter-8))

Each answer leaves a problem that the next question picks up. The first question shows that a crash can leave any mix of old and new blocks, and that some mixes make the file system's records disagree. The second looks at the oldest repair: a program that checks every structure on the disk after the restart and fixes what disagrees. It works, but it reads the whole disk to fix a few blocks. The third writes a note before the change, in a known place called a journal, so that after a crash only the note needs reading. The note is small next to the disk, because it covers only the change, but it holds a full copy of every changed block, so every block is written twice. The fourth keeps only the file system's own records in the journal and writes the file's data once, in the right order. The summary at the end of the class answers the four in this order.

Two words need pinning down. In this class, a **crash** means that the computer stops at any moment: the power fails, or the operating system hits a **bug**, a mistake in its code, and halts. Whatever was only in memory is lost; whatever reached the disk stays ([Section 0.6](index.md#sec-0-6)). And the rules of this class are for file systems that change their blocks **in place**: they write a block's new contents on top of its old contents, in the same block on the disk. ext2, ext4 and xv6's file system all work this way. Unlike the first class, which held only for hard disk drives, the main ideas here hold on a hard disk drive and on a solid-state drive (SSD) alike (an SSD keeps its data in memory chips and has no moving parts, as [the first class's roadmap](class-1.md#opening-1) said): a crash between two writes, the journal, the commit and the replay do not depend on an arm or on distance. A few parts lean on a hard disk's spinning platter, and say so: the example of why a disk reorders one request's blocks in [Section 7.3](#sec-7-3) (the reordering itself can happen on any drive), the sector fact and the extra turn of [Section 7.4](#sec-7-4), and the cost of the arm's trips in [Section 8.1](#sec-8-1).

*The argument in one line:* why is one update several writes? a file's facts are spread over several structures → each structure lives in its own block → the disk writes one block at a time.

## Chapter 5. What a crash does to one update {#chapter-5}

*The question this chapter answers: what can a crash do to the disk in the middle of one update?*

### 5.1 <span class="lbl lbl-concept">Concept</span> A file system's records must survive a power failure {#sec-5-1 data-toc-label="5.1 [Concept] A file system's records must survive a power failure"}

Start with something that does not mind a power failure: a running program's own data in memory. A program keeps its working values in memory, such as the score of a game or the line being typed. When the program ends, or the power fails, those values vanish. Nobody minds much. The program starts again from the beginning and builds its values again.

A file system cannot work that way. Its inodes, bitmaps and directories are its records of which files exist, what they are called and where their blocks are. They must still be right after the power comes back, or the files are lost. So a file system keeps them on the disk. A structure that survives a power loss is said to **persist**. The textbook puts the contrast in one sentence: unlike the data structures "found in memory of a running program", a file system's data structures "must persist" (the chapter's opening).

Persisting brings a danger that a program's memory never faced: the crash. In the sense of the roadmap, a **crash** is the computer stopping at any moment, possibly between two writes, because the power fails or the operating system hits a bug. The disk keeps whatever had been written. A crash is worse for a file system than for a program. The program just starts again. The file system is left with a half-finished change on the disk, and it must go on using that disk.

You know this from everyday life. Windows and macOS ask you to **eject** a USB stick before you pull it out: to tell the computer to finish its writes to that drive first. [Section 0.6](index.md#sec-0-6) gave the reason. The computer may still hold changed blocks in its page cache, or be in the middle of writing them. Pull the stick out at that moment, and it keeps only part of the change.

Here is the whole problem in one picture. Two writes, A and B, belong together: one change needs both. Figure 5.2 shows the disk finishing A, and then the power failing before B.

<figure markdown="1">
![Figure 5.2. Two writes that belong together. Write A reaches the disk, then a crash, and write B never happens. After the restart the disk holds A's new contents and B's old contents: half of the change.](figs/c2_two_writes.svg){width=100%}
<figcaption markdown="1">Figure 5.2. Two writes that belong together. Write A reaches the disk, then a crash, and write B never happens. After the restart the disk holds A's new contents and B's old contents: half of the change.</figcaption>
</figure>

Why is this a new problem? Follow it step by step.

1. **A file system's records must persist.** A program's memory may simply be lost in a crash; the records on the disk may not.
2. **One change needs several block writes.** The roadmap showed it: a file's facts live in several structures, each in its own block.
3. **The disk finishes them one at a time.** Each block lands on the disk at its own moment, so one of the writes is finished first, then the next. This holds for an SSD too: it can work on several writes at once, but each block is still finished at its own moment.
4. **A crash can fall between any two of them.** A crash can come at any instant. If it comes after one write has finished and before the other, the disk holds half of the change.

Here are the numbers for two writes. Each of A and B is either on the disk after the crash or not. That gives 2 × 2 = 4 possible states: neither, only A, only B, or both. Two of them are whole: neither (the change never happened) and both (the change is done). The other two, only A and only B, are half changes. Check by listing the moments of a crash, with A sent first: before A gives neither, between A and B gives only A, after B gives both. That is 3 of the 4 states. The fourth, only B, happens when B is the one that reaches the disk first, and so far nothing says which write goes first. So both half states are possible.

The textbook makes this the central question of its chapter. As in the first class, such a question is called the chapter's crux. It asks it like this (the chapter's opening):

!!! crux "The crux: how to update the disk despite crashes"

    "The system may crash or lose power between any two writes, and thus the on-disk state may only partially get updated. [...] Given that crashes can occur at arbitrary points in time, how do we ensure the file system keeps the on-disk image in a reasonable state?"

Three of its words need a gloss.

- The **on-disk image** is the file system's structures as they sit on the disk, as opposed to the copies in memory.
- **Arbitrary points in time** means any instant at all, with no warning and no choice of moment.
- A **reasonable state** is one the file system can still make sense of after the restart. [Section 5.3](#sec-5-3) makes this exact with the word "consistent".

*The argument in one line:* why is this a new problem? a program's memory may be lost, but a file system's records must persist → one change needs several block writes → the disk finishes them one at a time → a crash can fall between any two of them.

This part settled why a file system, unlike a program's memory, must care about the moment of a crash. It left open what a half change actually does to a real file system's records. The next part takes the smallest real change and counts its writes.

### 5.2 <span class="lbl lbl-problem">Problem</span> One small append needs three separate writes {#sec-5-2 data-toc-label="5.2 [Problem] One small append needs three separate writes"}

[Section 5.1](#sec-5-1) stated the problem with two writes, A and B. To see what a crash really does, we need a real change, small enough to follow block by block. Creating a file changes at least six blocks (the roadmap). There is a smaller change that still needs more than one block: adding one block to the end of a file that already exists. Adding to the end of a file is called an **append**. It changes only three blocks, so it is the smallest case worth studying, and this class uses it from here on.

**What we have: a tiny model disk.** It is a whole file system drawn as one strip, with address 0 at the left. It has four regions, in this order:

1. an inode bitmap of 10 bits, one for each of inodes 0 to 9;
2. a data bitmap of 10 bits, one for each of data blocks 0 to 9;
3. 10 inodes, numbered 0 to 9;
4. 10 data blocks, numbered 0 to 9.

Each bitmap uses the rule of Part 0: 0 means free, 1 means in use. The model is tiny on purpose; a real disk has the same regions with many thousands of entries. The disk holds one file, `diary.txt`. Its inode is inode 6, so bit 6 of the inode bitmap is 1. The file has one block of data, the "old data", in data block 3, so bit 3 of the data bitmap is 1. Inode 6 records the file's size, 1 block, and one pointer: the number 3, which names data block 3. ([Section 0.3](index.md#sec-0-3) defined a pointer: a block number kept in an inode.) The top half of Figure 5.3 draws this disk.

**Where it breaks: one append is three writes.** A program now adds one block to the end of `diary.txt`, with the `write()` system call of [Section 0.6](index.md#sec-0-6). The file system needs a free data block for the new bytes. It picks block 4. Block 4 is free (its bit is 0), and it sits right after block 3, so the file stays one run, in the spirit of the first class. Now three blocks on the disk must change.

1. **The new inode.** Inode 6 gets a second pointer, to block 4, and its size becomes 2 blocks.
2. **The new bitmap.** The data bitmap gets bit 4 set to 1, to mark block 4 as in use.
3. **The new data.** Block 4 gets the appended bytes.

The inode bitmap does not change, because no new file was made. The bottom half of Figure 5.3 outlines the three changed blocks in red.

<figure markdown="1">
![Figure 5.3. The model disk before and after one block is appended to diary.txt. Before: inode 6 says size 1 block and points to data block 3, and bit 3 of the data bitmap is 1. After: three blocks must be written (red outline): inode 6 with a second pointer, to block 4, and size 2; the data bitmap with bit 4 set; and block 4 with the new data. Our own numbers, after the idea of the two figures of OSTEP Section 42.1.](figs/c2_append_writes.svg){width=100%}
<figcaption markdown="1">Figure 5.3. The model disk before and after one block is appended to diary.txt. Before: inode 6 says size 1 block and points to data block 3, and bit 3 of the data bitmap is 1. After: three blocks must be written (red outline): inode 6 with a second pointer, to block 4, and size 2; the data bitmap with bit 4 set; and block 4 with the new data. Our own numbers, after the idea of the two figures of OSTEP Section 42.1.</figcaption>
</figure>

Here are the three changes as numbers. The data bitmap, read from bit 0 to bit 9, goes from `0001000000` to `0001100000`. Inode 6 goes from "size 1, pointer to 3" to "size 2, pointers to 3 and 4". Check them against each other, a second way. Before, the inode names the set of blocks {3}, and the 1 bits of the data bitmap are also {3}. After, the inode names {3, 4}, and the 1 bits are also {3, 4}. The number of 1 bits goes from 1 to 2, just as the file's size goes from 1 block to 2. (With only one file on the disk, every 1 bit must belong to it.) Before and after, the inode and the bitmap agree. That agreement is exactly what a crash can break.

Each of the three changes lives in its own block: the inode in the inode region, the bitmap in the bitmap region, the data in the data region. So the file system must make three separate writes, and the disk does them one at a time. And they do not even start at once. Where do the three blocks wait before they are written? In memory, in the page cache, for some seconds (the textbook's example: 5 or 30), until the file system writes them out ([Section 0.6](index.md#sec-0-6)). So there is a window of seconds when the change exists only in memory, and then three writes with gaps between them. A crash in any of those gaps leaves the disk with only part of the append.

So we need two things.

1. **All three writes, or none of them.** The append should be atomic ([Section 0.6](index.md#sec-0-6)): after a crash, the disk should hold either the whole append or none of it.
2. **A way to know, after a crash, which state the disk is in.** When the computer starts again, the file system must be able to tell whether the append happened, did not happen, or was cut in the middle.

This part settled that the smallest change, one append, is three writes to three places. It left open what each partial result means. The next two parts go through every way the three writes can be cut.

### 5.3 <span class="lbl lbl-example">Worked example</span> If only one of the three writes lands {#sec-5-3 data-toc-label="5.3 [Worked example] If only one of the three writes lands"}

[Section 5.2](#sec-5-2) left us with three writes that reach the disk one at a time, and a crash that can come between any two. Before we can fix anything, we must know what each partial result looks like. So count them first. After a crash, each of the three writes either reached the disk or did not. That gives 2 × 2 × 2 = 8 possible combinations. Two of them are fine: none of the three (the append never happened, and the disk is exactly as before) and all three (the append is complete). The other 6 are partial. In 3 of them only one write landed; in the other 3, two writes landed. Check: 2 + 3 + 3 = 8. This part takes the three cases with one write. [Section 5.4](#sec-5-4) takes the three with two.

A crash can leave any of these combinations, not only the ones that follow some fixed order. The disk finishes one write at a time, but nothing so far fixes which of the three goes first. The page cache writes its blocks out in whatever order the operating system chooses, and [Section 7.3](#sec-7-3) shows that a disk may change the order too. So whichever write happens to go first may be the only one on the disk.

**Four words first.**

- The file system is **consistent** when every structure on the disk agrees with every other. On the model disk that means: the blocks that inode 6 names are exactly the blocks whose bit in the data bitmap is 1.
- It is **inconsistent** when two structures disagree, here the inode and the bitmap.
- **Garbage** is whatever old bytes were left in a block from before, such as the leftovers of a deleted file.
- A **space leak** is a block marked in use that no file owns. Because it is marked in use, it is never given out again.

Each case below asks the same three questions about the disk after the crash. Which blocks does inode 6 name? Which bits of the data bitmap are 1? What does block 4 hold? Figure 5.4 draws the three cases, one row each. A red outline marks the block that reached the disk.

<figure markdown="1">
![Figure 5.4. The three cases where only one of the three writes reached the disk (red outline). Row 1: only block 4's new data. Row 2: only inode 6 (new), whose second pointer leads to block 4, which still holds old bytes. Row 3: only the data bitmap (new), with bit 4 set. Following textbook section 42.1.](figs/c2_one_write_cases.svg){width=100%}
<figcaption markdown="1">Figure 5.4. The three cases where only one of the three writes reached the disk (red outline). Row 1: only block 4's new data. Row 2: only inode 6 (new), whose second pointer leads to block 4, which still holds old bytes. Row 3: only the data bitmap (new), with bit 4 set. Following textbook section 42.1.</figcaption>
</figure>

**Case 1: only the new data.** Block 4 now holds the appended bytes. Inode 6 is still the old one: it names {3} and says size 1. The data bitmap is still the old one: its 1 bits are {3}. The inode and the bitmap agree, so the file system is consistent. But nothing points to block 4, and the bitmap calls it free. So the new bytes are unreachable. The next file that needs a block may get block 4 and write over them. For the file system, it is as if the write never happened. For the user, the appended data is lost. The textbook notes that this "might be a problem for the user, who just lost some data!" (Section 42.1).

**Case 2: only the new inode.** Inode 6 is the new one: it names {3, 4} and says size 2. The data bitmap is the old one: its 1 bits are {3}. The two disagree about block 4, so the file system is inconsistent. And block 4 still holds old bytes, because the new data never arrived. A program that reads the second block of `diary.txt` gets garbage. It may even get the leftovers of someone else's deleted file. There is a second danger. The bitmap says block 4 is free, so the next file that needs a block may be given block 4. Then two files would share one block, and each would overwrite the other.

**Case 3: only the new bitmap.** The data bitmap is the new one: its 1 bits are {3, 4}. Inode 6 is the old one: it names {3}. The two disagree about block 4 again, so the file system is inconsistent. This time block 4 is marked in use, but no inode points to it. No file owns it, and the file system will never give it out again: a space leak. The lost space is only one block here, but every crash like this leaks more.

Here are the three cases side by side.

| what reached the disk | inode 6 names | 1 bits in the data bitmap | block 4 holds | the result |
|---|---|---|---|---|
| only the new data | {3} | {3} | the new data | consistent; the new data is lost |
| only the new inode | {3, 4} | {3} | old bytes | inconsistent; the file reads garbage |
| only the new bitmap | {3} | {3, 4} | old bytes | inconsistent; block 4 leaks |

Check the consistency column a second way, by counting. With one file on the disk, the file's size in blocks must equal the number of 1 bits in the data bitmap. Case 1: size 1, one 1 bit: equal, consistent. Case 2: size 2, one 1 bit: not equal, inconsistent. Case 3: size 1, two 1 bits: not equal, inconsistent. The count agrees with the sets.

Why can a crash leave any subset of the three writes? Follow the steps.

1. **The disk has no single step for three places.** It has no way to write three blocks in three places at once, as one step.
2. **The disk finishes one write at a time.** One of the three reaches the disk first, then the next.
3. **Nothing fixes which of the three goes first.** The page cache and the disk choose the order.
4. **A crash can fall between any two.** It can come after any number of finished writes.
5. **So any subset of the three can be on the disk.** A **subset** is any selection of the three: none, some, or all.

*The argument in one line:* why can a crash leave any subset of the three writes? the disk has no single step that writes three blocks in three places → it finishes one write at a time → nothing fixes which of the three goes first → a crash can fall between any two → so any subset of the three can be on the disk.

This part settled what a crash after exactly one write leaves: lost data with a consistent file system, or an inode and a bitmap that disagree, with garbage or a leak. It left open the cases where two writes landed, which the next part takes.

### 5.4 <span class="lbl lbl-example">Worked example</span> If two of the three writes land {#sec-5-4 data-toc-label="5.4 [Worked example] If two of the three writes land"}

[Section 5.3](#sec-5-3) covered the three cases where one write landed. Three partial cases remain: two of the three writes reached the disk, and the third did not. They are worth the same care, because one of them is the most dangerous case of all: the file system's records agree with each other, and yet the file is wrong. The same three questions apply. Which blocks does inode 6 name? Which bits are 1? What does block 4 hold? Figure 5.5 draws the three cases.

<figure markdown="1">
![Figure 5.5. The three cases where two of the three writes reached the disk (red outline). Row 1: the new inode and the new bitmap, while block 4 still holds old bytes. Row 2: the new inode and the new data, while the data bitmap is still the old one. Row 3: the new bitmap and the new data, while inode 6 is still the old one. Following textbook section 42.1.](figs/c2_two_write_cases.svg){width=100%}
<figcaption markdown="1">Figure 5.5. The three cases where two of the three writes reached the disk (red outline). Row 1: the new inode and the new bitmap, while block 4 still holds old bytes. Row 2: the new inode and the new data, while the data bitmap is still the old one. Row 3: the new bitmap and the new data, while inode 6 is still the old one. Following textbook section 42.1.</figcaption>
</figure>

**Case 4: the new inode and the new bitmap.** Inode 6 names {3, 4}. The 1 bits of the data bitmap are {3, 4}. They agree, so the file system is consistent: everything looks right from the point of view of its records. But the new data never arrived, so block 4 still holds old bytes. A program that reads `diary.txt` gets its old first block, then garbage. Nothing in the records says anything is wrong. Even a program that checks every record against every other, such as the one of [Chapter 6](#chapter-6), finds nothing to repair here.

**Case 5: the new inode and the new data.** Inode 6 names {3, 4}, and block 4 holds the new data, so a program that reads the file gets exactly the right bytes. But the data bitmap is the old one: its 1 bits are {3}. The inode and the bitmap disagree about block 4, so the file system is inconsistent. The danger is in the future. The bitmap says block 4 is free, so the next file that needs a block may be given block 4. That file's bytes would then overwrite the second block of `diary.txt`.

**Case 6: the new bitmap and the new data.** The 1 bits of the data bitmap are {3, 4}, and block 4 holds the new data. But inode 6 is the old one: it names only {3}. The inode and the bitmap disagree, so the file system is inconsistent. Block 4 is marked in use and holds real data, but no inode points to it. Nobody can tell whose block it is. For the user, the appended data is lost; for the file system, block 4 is leaked, as in case 3.

| what reached the disk | inode 6 names | 1 bits in the data bitmap | block 4 holds | the result |
|---|---|---|---|---|
| the new inode and the new bitmap | {3, 4} | {3, 4} | old bytes | consistent, but the file reads garbage |
| the new inode and the new data | {3, 4} | {3} | the new data | inconsistent; the bitmap calls block 4 free |
| the new bitmap and the new data | {3} | {3, 4} | the new data | inconsistent; no inode owns block 4 |

Check the consistency column by counting again, as in [Section 5.3](#sec-5-3). Case 4: size 2, two 1 bits: equal, consistent. Case 5: size 2, one 1 bit: not equal. Case 6: size 1, two 1 bits: not equal.

Now all eight combinations fit in one table, with the two whole ones added.

| what reached the disk | consistent? | what the user sees |
|---|---|---|
| none of the three | yes | the append never happened |
| only the new data | yes | the new data is lost |
| only the new inode | no | the file reads garbage |
| only the new bitmap | no | the file is unchanged; block 4 leaks |
| the new inode and the new bitmap | yes | the file reads garbage |
| the new inode and the new data | no | the file is right, but block 4 may be given away |
| the new bitmap and the new data | no | the new data is lost; block 4 leaks |
| all three | yes | the append is complete |

Count the column of consistent rows: 4 yes and 4 no. Check that a second way. The inode and the bitmap agree exactly when both of their new versions reached the disk, or neither did. That is 2 choices for the pair, and for each, the data either landed or not: 2 × 2 = 4 consistent combinations. And of those 4, only 2 are what the user wanted: none and all three. So 6 of the 8 combinations are wrong in some way, and 2 of those 6 are wrong in a way the records cannot show.

What we want is to move the disk from one consistent state, the file before the append, to the next one, the file after the append, in a single step, even though a crash can come at any time. The textbook calls this the **crash-consistency problem**, and adds "we could also call it the consistent-update problem" (Section 42.1). In the words of [Section 0.6](index.md#sec-0-6), we want the three writes to be atomic, while the disk can only write one block at a time.

Why does a crash leave such a mess? Follow the steps once more.

1. **The three writes belong together.** They are one change to one file.
2. **The disk finishes them one by one, in no fixed order.** Each lands at its own moment, and nothing fixes which comes first ([Section 5.3](#sec-5-3)).
3. **A crash can come at any moment.** So it can fall between any two of the writes ([Section 5.1](#sec-5-1)).
4. **So a crash can leave any mix of old and new.** Each of the three blocks may be old or new, independently of the others.

*The argument in one line:* why does a crash leave a mess? the three writes belong together → the disk finishes them one by one, in no fixed order → a crash can come at any moment between them → so a crash can leave any mix of old and new.

This part settled all eight outcomes of one interrupted append and gave the problem its name. It left open how a file system could ever reach "all or none" with a disk that writes one block at a time.

### 5.5 <span class="lbl lbl-check">Check yourself</span> What the first question settled {#sec-5-5 data-toc-label="5.5 [Check yourself] What the first question settled"}

!!! settled "Settled"

    Appending one block takes three writes. A crash between them can leave the inode and the bitmap disagreeing, a block that is never used again, or a file that reads garbage.

!!! open "Still open"

    The crux: how can the file system update the disk so that a crash at any moment leaves something it can make sense of?

!!! able "You should now be able to"

    List the three writes of an append, and say what a crash after only one of them leaves behind.

Try the skill on a change you have not seen worked. Go back to the model disk of [Section 5.2](#sec-5-2), before the append. This time, suppose the file system had given the new block to data block 0, the first free block, instead of block 4. The three writes are now these.

1. The new inode: inode 6 with a second pointer, to block 0, and size 2.
2. The new bitmap: bit 0 set, so the bitmap reads `1001000000`.
3. The new data: block 0 holds the appended bytes.

Now crash after only the new bitmap. Ask the three questions. Inode 6 is the old one, so it names {3}. The 1 bits of the bitmap are {0, 3}. Block 0 holds whatever old bytes it had. The inode and the bitmap disagree about block 0, so the file system is inconsistent, and block 0 is marked in use with no inode pointing to it: a space leak. Check by counting: the file's size is 1 block, but the bitmap has two 1 bits. That is the same result as case 3 of [Section 5.3](#sec-5-3), with block 0 in place of block 4. Which block the file system picks does not matter; what matters is which of the three writes reached the disk.

## Chapter 6. How fsck repairs a disk, and why it is slow {#chapter-6}

*The question this chapter answers: how did early systems repair the damage, and why is that too slow?*

### 6.1 <span class="lbl lbl-problem">Problem</span> After a crash, nothing says which writes were missed {#sec-6-1 data-toc-label="6.1 [Problem] After a crash, nothing says which writes were missed"}

What we have is the end of [Chapter 5](#chapter-5). On the model disk, a program appends one block to `diary.txt`, which is inode 6. Three blocks must change: the new inode (inode 6 with a second pointer, to block 4, and a size of 2 blocks), the new bitmap (the data bitmap with bit 4 set to 1), and the new data (block 4 holding the appended bytes). The disk writes them one at a time. A crash, the computer stopping between two writes, can leave any mix of the three on the disk. Two mixes are harmless: none of the three, or all three. The other six are the crash cases of Sections [5.3](#sec-5-3) and [5.4](#sec-5-4).

Figure 6.1 lists the six. Some of them leave the disk **inconsistent**: two structures on the disk disagree, here the inode and the bitmap. Others leave a **space leak** (a block marked in use that no file owns), or a file that reads **garbage** (whatever old bytes were left in a block).

<figure markdown="1">
![Figure 6.1. The six ways a crash can cut the append to diary.txt. A filled cell reached the disk before the crash; a white one is still the old version. After the restart, the file system sees one of these six disks, and nothing on the disk says which.](figs/c2f_which_state.svg){width=100%}
<figcaption markdown="1">Figure 6.1. The six ways a crash can cut the append to diary.txt. A filled cell reached the disk before the crash; a white one is still the old version. After the restart, the file system sees one of these six disks, and nothing on the disk says which.</figcaption>
</figure>

Where it breaks is the moment the computer starts again. We drew the figure because we know what was going on: an append to `diary.txt`. The file system does not know that. Before the crash, the plan for the append lived only in memory, and memory forgets everything when the power fails ([Section 0.6](index.md#sec-0-6)). The disk holds only the blocks themselves. No block on it says "an append to inode 6 was under way, and these three writes belonged to it." So the file system cannot tell which of the six cases it is in. It cannot even tell that there was an append at all.

A real disk makes this worse. It holds thousands of files, not one. Written blocks wait in memory for some seconds before they go to the disk (the textbook's example: 5 or 30), so at the moment of a crash many updates can be half done at once, on many files. Any of them can be cut short, in any of their own ways.

Carrying on as if nothing happened is no answer either. Take case 2, only the new inode. Inode 6 points at block 4, but the data bitmap still says block 4 is free. The next time any program creates a file, the file system looks for a 0 in the data bitmap. Bits 0, 1 and 2 and bits 4 to 9 are all 0, so block 4 is one of the free blocks it may hand out, and sooner or later it will. Say that this time it gives block 4 to the new file. Now two files claim block 4. Whatever one of them writes there overwrites the other. One crash has become damage to a second file, and the damage keeps spreading as long as the disk is used. So a file system should not use a disk whose structures disagree.

Early file systems took a blunt way out. They let the damage happen, and they fixed it later. The textbook says they "decided to let inconsistencies happen and then fix them later (when rebooting)" (Section 42.2). To **reboot** is to start the computer again. You may have seen the same idea on a Windows computer. Pull a USB stick out without ejecting it first (telling the computer to finish its writes to it), then plug it back in, and Windows offers to scan the drive and fix it. That is this idea: check every structure, then repair what disagrees.

So what we need, at the next start, is two things.

1. Find every disagreement between the structures on the disk.
2. Repair each one, before anyone uses the disk.

This part settled why a repair is needed and when it must run: at the next start, before the disk is used. It left open how a program can find every disagreement when nothing says where to look. The next part gives UNIX's answer.

### 6.2 <span class="lbl lbl-concept">Concept</span> fsck checks every structure against the others {#sec-6-2 data-toc-label="6.2 [Concept] fsck checks every structure against the others"}

[Section 6.1](#sec-6-1) asked for a repair at the next start that finds every disagreement. On UNIX, the program that does it is the **file system checker**, **fsck** for short. People say its name as "eff-ess-see-kay" or "eff-ess-check".

Two words first. fsck runs before the disk is mounted. As Part 0 put it, **mounting** a file system is starting to use it, so its files can be opened. So while fsck runs, no program can open a file on that disk, and nothing changes under it. The second word is **metadata**: the file system's own records about the files, as opposed to what the files contain. The superblock, the bitmaps, the inodes and the directories are metadata. The bytes of `diary.txt` are **data**. fsck checks the metadata only.

fsck works in a series of checks. The textbook lists them in this order (Section 42.2).

- **Superblock.** It must look sane. For example, the disk's size must be bigger than the number of blocks in use. If the superblock looks broken, fsck can use one of its copies (the backup superblocks of [Section 2.4](class-1.md#sec-2-4)).
- **Free blocks.** fsck reads every inode in use, and every indirect block, and so learns which blocks are really in use. From that it builds the bitmaps afresh. Where the bitmap on the disk disagrees, the inodes win. It does the same for the inode bitmap: every inode that looks in use must be marked in use.
- **Inode state.** Each inode in use must look like a real inode. For example, an inode records its file's **type**: an ordinary file, called a **regular file**, or a directory (or one of a few rarer kinds). A type field that holds any other value means the inode is damaged. An inode too damaged to fix is cleared, which means emptied and marked free.
- **Inode links.** A **link** is one name that leads to an inode: one entry in a directory. Each inode keeps a **link count**, the number of names that lead to it. `diary.txt` has one name, so inode 6's link count is 1. fsck walks the whole directory tree, from the root directory down, and counts the names that lead to each inode. If its count differs from the one stored in the inode, it fixes the stored count. An inode in use that no name leads to at all goes into `lost+found`, the directory for files found without a name ([Section 2.4](class-1.md#sec-2-4)).
- **Duplicates.** Two inodes must not point at the same block. If one of them is plainly bad, it is cleared. Otherwise the block can be copied, so that each inode gets its own copy.
- **Bad pointers.** A pointer to a block outside the disk is cleared. On the model disk, with data blocks 0 to 9, a pointer to block 57 would be one.
- **Directories.** In each directory, the first two entries must be `.` and `..`: `.` names the directory itself, and `..` its parent, the directory it sits in. Every inode a directory names must be in use. And each directory must have exactly one entry in one parent directory. (Its own `.` and the `..` entries of its subdirectories also lead to it, but they are not a second place in the tree; a file, unlike a directory, may have several names.)

Now look closely at the free-block check, because it settles case 2 of [Section 6.1](#sec-6-1). Only the new inode reached the disk. Figure 6.2 shows what fsck does.

<figure markdown="1">
![Figure 6.2. The inodes win. Step 1: after the crash, inode 6 (new) points at blocks 3 and 4, but bit 4 of the data bitmap is still 0. Step 2: fsck reads every inode in use and builds the bitmap they imply; it differs from the disk's bitmap in bit 4. Step 3: fsck writes the bitmap it built, so bit 4 becomes 1. Following textbook section 42.2.](figs/c2f_inodes_win.svg){width=100%}
<figcaption markdown="1">Figure 6.2. The inodes win. Step 1: after the crash, inode 6 (new) points at blocks 3 and 4, but bit 4 of the data bitmap is still 0. Step 2: fsck reads every inode in use and builds the bitmap they imply; it differs from the disk's bitmap in bit 4. Step 3: fsck writes the bitmap it built, so bit 4 becomes 1. Following textbook section 42.2.</figcaption>
</figure>

Follow the figure in three steps.

1. fsck reads every inode in use. On the model disk, only inode 6 is in use (bit 6 of the inode bitmap is its only 1). Inode 6 points at blocks 3 and 4.
2. From those pointers it builds the data bitmap the inodes imply: 1 for blocks 3 and 4, 0 for the other eight. Written out, that is `0001100000`, bits 0 to 9 from the left. The bitmap on the disk reads `0001000000`. The two differ in exactly one place, bit 4.
3. The inodes win. fsck writes the bitmap it built, and bit 4 becomes 1. Check: the repaired bitmap has two 1s, and inode 6 has two pointers.

The reason the inodes win, and not the bitmap, is this. An inode says which blocks its file really uses. The bitmap holds nothing new: it is only a summary of all the inodes' pointers, kept so that a free block is quick to find. When a summary and its source disagree, the source is the one to believe, and the summary is rebuilt from it.

Now do the same for all six cases. The rule is always the same: build the bitmap from the inodes, and keep it.

| case | what fsck finds | what fsck does | after the repair |
|---|---|---|---|
| 1. only the new data | inodes and bitmap agree | nothing | consistent; the appended bytes are lost |
| 2. only the new inode | inode 6 uses block 4, bit 4 is 0 | sets bit 4 | consistent; block 4 holds old bytes, garbage |
| 3. only the new bitmap | bit 4 is 1, no inode uses block 4 | clears bit 4 | consistent; the leak is gone; the append is lost |
| 4. the new inode and the new bitmap | inodes and bitmap agree | nothing | consistent; block 4 holds old bytes, garbage |
| 5. the new inode and the new data | inode 6 uses block 4, bit 4 is 0 | sets bit 4 | consistent; the append is complete |
| 6. the new bitmap and the new data | bit 4 is 1, no inode uses block 4 | clears bit 4 | consistent; the leak is gone; the append is lost |

Check the table a second way, by counting. fsck changes something in 4 of the 6 cases (2, 3, 5 and 6): exactly the cases where the inode and the bitmap disagree. Every case ends consistent. But only case 5 ends with the append whole. Cases 1, 3 and 6 end as if the append had never happened, which is a loss but not a lie. Cases 2 and 4 end with a file that reads garbage.

Case 4 deserves a closer look, because fsck does not even notice it. Figure 6.3 draws it.

<figure markdown="1">
![Figure 6.3. The case fsck cannot see. The new inode and the new bitmap reached the disk, so they agree; but block 4 never got the new data. Every check fsck makes passes, and diary.txt's second block is garbage. Following textbook section 42.2.](figs/c2f_blind_spot.svg){width=100%}
<figcaption markdown="1">Figure 6.3. The case fsck cannot see. The new inode and the new bitmap reached the disk, so they agree; but block 4 never got the new data. Every check fsck makes passes, and diary.txt's second block is garbage. Following textbook section 42.2.</figcaption>
</figure>

The new inode and the new bitmap agree perfectly: inode 6 uses blocks 3 and 4, and bits 3 and 4 are 1. Every check passes. Yet block 4 holds old bytes, not the append. fsck cannot catch this, because it never looks inside a file's data. It could not judge it anyway: old bytes and new bytes are both just bytes. The textbook says it plainly: "The only real goal is to make sure the file system metadata is internally consistent" (Section 42.2).

*The argument in one line:* why do the inodes win over the bitmap? the inodes say which blocks files really use → the bitmap is only a summary of that → so the bitmap is rebuilt from the inodes.

This part settled how fsck repairs: it checks every structure against the others, and where a summary disagrees with its source, it trusts the source. It left open whether a real checker on a real disk works this way, which the next part tests.

### 6.3 <span class="lbl lbl-machine">Real machine</span> e2fsck finds a wrong link count and a wrong bitmap {#sec-6-3 data-toc-label="6.3 [Real machine] e2fsck finds a wrong link count and a wrong bitmap"}

So far fsck is a list in a textbook, applied to a model disk of 10 blocks. If the idea is real, a checker in use today should find a wrong bitmap the same way, by trusting the inodes. To test that, we broke a real file system on purpose, in two known places, and ran Linux's checker on it. The file system was ext4, the usual file system of Linux today, a descendant of the ext2 of [Section 2.4](class-1.md#sec-2-4). Its checker is called **e2fsck**, the fsck of the ext2, ext3 and ext4 family.

The capture is `c2_fsck.out`. As in Part 0, a line starting with `$` is a command, words in brackets after a command are notes added when the capture was saved, and the other lines are what the computer printed. Here is how it starts.

```text
# platform: Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v726, x86-64; e2fsprogs 1.47.0
$ truncate -s 64M k.img; mkfs.ext4 -q -b 4096 k.img   (then one 4 KB file, song.mp3)
$ debugfs -R "stat /song.mp3" k.img
Inode: 12   Type: regular    Mode:  0644   Flags: 0x80000
Links: 1   Blockcount: 8
(0):2065
```

The platform line names the same kind of Ubuntu computer as the first class. The new item is `e2fsprogs 1.47.0`. A **package** is a bundle of programs installed together, and e2fsprogs is the package of tools for this family of file systems (mkfs.ext4, debugfs, e2fsck and the dumpe2fs of [Section 2.4](class-1.md#sec-2-4)); 1.47.0 is its version.

The first command made the disk, as in [Section 2.4](class-1.md#sec-2-4). `truncate -s 64M k.img` made a file named `k.img` of 64 MB, to serve as the disk. `mkfs.ext4 -q -b 4096 k.img` made an empty ext4 file system on it, quietly (`-q`), with blocks of 4,096 bytes (`-b 4096`). The note in brackets says one more step: a file named `song.mp3` was put on the disk, holding 4 KB, one block. (Despite its name, it holds random bytes, not music. The script at the end of this part shows how it was made.)

The second command asked about that file. **debugfs** is a tool that looks at an ext file system's records directly, and can change them. `-R` means "run this one request and stop", and the request in quotes is `stat /song.mp3`: show the inode of `/song.mp3`. stat prints many lines; the capture kept three.

- `Inode: 12`: the file's inode number is 12. [Section 2.4](class-1.md#sec-2-4) showed why the first ordinary file gets 12: inodes 1 to 10 are set aside, and inode 11 is `lost+found`.
- `Type: regular`: an ordinary file, not a directory. `Mode: 0644` is the file's permissions, which say who may read it and write it: here, its owner may read and write, and everyone else may only read. `Flags: 0x80000` is a number of flags we can skip.
- `Links: 1`: the link count of [Section 6.2](#sec-6-2). One name leads to this inode, `song.mp3`.
- `Blockcount: 8`: how much space the file takes, counted in units of 512 bytes, one sector each. So 8 means 8 × 512 = 4,096 bytes, one 4 KB block. Check: 4,096 / 4,096 = 1 block, the one block of the file.
- `(0):2065`: the file's block 0, its first block (counted from 0), sits in block 2065 of the disk.

So the facts are: `song.mp3` is inode 12, with one name and one block, block 2065. Next come the two faults.

```text
$ debugfs -w -R "freeb 2065" k.img        (fault 1)
$ debugfs -w -R "sif /song.mp3 links_count 3" k.img   (fault 2)
```

Both commands use debugfs again, now with `-w`, which opens the disk for writing, so the request may change it.

- **Fault 1.** `freeb 2065` means "free block 2065": set its bit in the block bitmap to 0. (The **block bitmap** is ext's name for the data bitmap, [Section 2.4](class-1.md#sec-2-4).) The inode still lists block 2065. So the inode uses the block and the bitmap says it is free. This is case 2 of [Section 6.1](#sec-6-1), the new inode without the new bitmap, made on purpose.
- **Fault 2.** `sif` means "set inode field": change one field of an inode. Here it sets the field `links_count` of `/song.mp3`'s inode, its link count, to 3. The directory still has only one name for it. A crash can leave this kind of fault too: if the power fails while a name is being removed, after the name is gone but before the count is lowered, the stored count is too high.

Neither fault touched a single byte of the file's data. Now the checker runs.

```text
$ e2fsck -f -y k.img
...
Pass 1: Checking inodes, blocks, and sizes
Pass 2: Checking directory structure
Pass 3: Checking directory connectivity
Pass 4: Checking reference counts
Inode 12 ref count is 3, should be 1.  Fix? yes

Pass 5: Checking group summary information
Block bitmap differences:  +2065
Fix? yes

k.img: ***** FILE SYSTEM WAS MODIFIED *****
k.img: 12/16384 files (8.3% non-contiguous), 2066/16384 blocks
```

The `...` stands for one line left out, where e2fsck prints its version and release date. The command is `e2fsck -f -y k.img`. Normally e2fsck skips a file system that was put away properly, since it is marked clean; `-f` means check it anyway. `-y` means answer yes to every question, so every `Fix?` is answered `yes` without a person at the keyboard.

e2fsck works in five **passes**: a pass is one sweep over a kind of record. They are the checks of [Section 6.2](#sec-6-2), grouped differently.

| pass | what e2fsck prints | the checks of [Section 6.2](#sec-6-2) it covers |
|---|---|---|
| 1 | Checking inodes, blocks, and sizes | inode state, bad pointers, duplicates; it notes every block each inode uses |
| 2 | Checking directory structure | directories: `.` and `..`, every named inode in use |
| 3 | Checking directory connectivity | every directory can be reached from the root; if not, into `lost+found` |
| 4 | Checking reference counts | inode links: the link counts |
| 5 | Checking group summary information | free blocks: the bitmaps and the free counts of each group |

Passes 1 to 3 printed nothing more, so they found nothing wrong. Two passes found our faults.

**Pass 4** printed `Inode 12 ref count is 3, should be 1.  Fix? yes`. A **reference count** is e2fsck's word for the link count: the number of directory entries that refer to the inode. The inode said 3. e2fsck had counted the names in the directory tree and found 1, `song.mp3`. The names win, so the count was set back to 1.

**Pass 5** printed `Block bitmap differences:  +2065` and `Fix? yes`. The plus sign means block 2065 is in use (inode 12 lists it), but the bitmap had it free, so it must be added back as in use. (A minus sign would mean the reverse: a block marked in use that no inode uses, a space leak.) The inodes win, so bit 2065 was set to 1. This is exactly step 3 of Figure 6.2, on a real disk.

The line `***** FILE SYSTEM WAS MODIFIED *****` says e2fsck changed the disk. The last line sums up the file system after the repair. `12/16384 files` means 12 of its 16,384 inodes are in use: inodes 1 to 11, plus inode 12 for `song.mp3`, so 11 + 1 = 12. The count of 16,384 inodes needs a reason. [Section 2.4](class-1.md#sec-2-4)'s 1 GB disk had one inode for every 16 KB, mkfs's usual setting. For a disk as small as this one, mkfs uses a different setting, one inode for every 4 KB. The capture does not show this setting. It comes from mkfs's own settings for small file systems (its "small" type), and a second look with `dumpe2fs` (not shown) confirms the count: 64 MB is 65,536 KB, and 65,536 / 4 = 16,384 inodes, one per block. ([Section 7.11](#sec-7-11) finds the same count on another 64 MB disk.) `2066/16384 blocks` means 2,066 of its 16,384 blocks are in use. Check the size: 16,384 blocks × 4 KB = 65,536 KB, and 65,536 / 1,024 = 64 MB, the size `truncate` gave the disk. The file system's own records take nearly all of the 2,066 blocks; one of them is block 2065, the file's. The capture does not list them. The biggest one can be worked out: the inode table is 16,384 inodes × 256 bytes = 4,194,304 bytes, and 4,194,304 / 4,096 = 1,024 blocks. The next one cannot. The journal, the subject of [Chapter 7](#chapter-7), is another 1,024 blocks, and that number comes from a second look with `dumpe2fs` at the disk image, made again by the same script (not shown). That is 1,024 + 1,024 = 2,048 blocks. The other 2,066 − 2,048 = 18 hold the superblock, the group descriptors and the room kept for them to grow, the two bitmaps, the root directory, `lost+found`, and block 2065. That is 2,066 / 16,384 ≈ 12.6% of the disk in use. And `8.3% non-contiguous` says how many of the 12 files in use have their blocks in more than one run ([Section 1.3](class-1.md#sec-1-3)): 1 / 12 ≈ 0.083, which is 8.3%. So exactly one of them is split, and the capture does not say which.

Figure 6.4 puts the two repairs side by side.

<figure markdown="1">
![Figure 6.4. What e2fsck did, from c2_fsck.out. Left: the facts our faults did not touch, one name for inode 12 and inode 12's one block, 2065. Middle: the two summaries after our faults. Right: the summaries after e2fsck, recounted from the names in Pass 4 and rebuilt from the inode in Pass 5.](figs/c2f_e2fsck_repair.svg){width=100%}
<figcaption markdown="1">Figure 6.4. What e2fsck did, from c2_fsck.out. Left: the facts our faults did not touch, one name for inode 12 and inode 12's one block, 2065. Middle: the two summaries after our faults. Right: the summaries after e2fsck, recounted from the names in Pass 4 and rebuilt from the inode in Pass 5.</figcaption>
</figure>

Finally, a second check, to be sure nothing is left.

```text
$ e2fsck -f -n k.img   (check again)
...
Pass 1: Checking inodes, blocks, and sizes
Pass 2: Checking directory structure
Pass 3: Checking directory connectivity
Pass 4: Checking reference counts
Pass 5: Checking group summary information
k.img: 12/16384 files (8.3% non-contiguous), 2066/16384 blocks
```

Again the `...` hides the version line. `-n` means answer no to every question and change nothing: only look. All five passes ran and none printed a problem. The last line is the same as after the repair: 12 inodes and 2,066 blocks in use.

e2fsck could tell which side was wrong in each fault, because in each case it compared a summary with the record it summarizes. The link count summarizes the directory entries, and there was one name. The bitmap summarizes the inodes' block lists, and inode 12 listed block 2065. Our faults broke only the two summaries, so the records won, and the repair put the disk back exactly as it was.

*The argument in one line:* why could e2fsck tell what was right? the directory has one name for inode 12 → the inode lists block 2065 → the count and the bitmap are only summaries of those two facts → so the count and the bitmap are wrong, and are fixed.

This part settled that a real checker works as [Section 6.2](#sec-6-2) says: it recounts the names and rebuilds the bitmap from the inodes. It left open what that costs, since e2fsck had to read every inode and every directory to find two faults in a disk that holds one file.

#### The script behind the capture (you can skip this)

The capture came from a short script, `c2_fsck.sh`, written for bash, the shell of [Section 2.4](class-1.md#sec-2-4). Here it is in full.

```sh linenums="1"
#!/bin/bash
# W13 class 2: break an ext4 file system's metadata on purpose with debugfs, then let e2fsck find and repair it.
set -e
PLAT="# platform: Ubuntu 24.04.5 LTS, Linux $(uname -r), x86-64; e2fsprogs $(dumpe2fs -V 2>&1 | head -1 | awk '{print $2}')"
rm -f k.img; truncate -s 64M k.img; mkfs.ext4 -q -b 4096 k.img
mkdir -p mnt; mount -o loop k.img mnt; head -c 4096 /dev/urandom > mnt/song.mp3; sync; umount mnt
INO=$(debugfs -R "stat /song.mp3" k.img 2>/dev/null | awk '/^Inode:/{print $2}')
BLK=$(debugfs -R "blocks /song.mp3" k.img 2>/dev/null | tr -d ' ')
{ echo "$PLAT"
  echo '$ truncate -s 64M k.img; mkfs.ext4 -q -b 4096 k.img   (then one 4 KB file, song.mp3)'
  echo '$ debugfs -R "stat /song.mp3" k.img'
  debugfs -R "stat /song.mp3" k.img 2>/dev/null | grep -E "^Inode:|Links:|^\(0\)"
  echo "\$ debugfs -w -R \"freeb $BLK\" k.img        (fault 1)"
  debugfs -w -R "freeb $BLK" k.img 2>&1 | grep -v "^debugfs" || true
  echo '$ debugfs -w -R "sif /song.mp3 links_count 3" k.img   (fault 2)'
  debugfs -w -R "sif /song.mp3 links_count 3" k.img 2>&1 | grep -v "^debugfs" || true
  echo '$ e2fsck -f -y k.img'
  e2fsck -f -y k.img 2>&1 || true
  echo '$ e2fsck -f -n k.img   (check again)'
  e2fsck -f -n k.img 2>&1 || true
} > c2_fsck.out
```

The symbols `#`, `>`, `|`, `NAME="..."`, `$NAME`, `'...'`, `"..."`, `{ ... }`, `$(...)` and `2>/dev/null` mean what the table in [Section 2.4](class-1.md#sec-2-4) says. A few more appear here.

| symbol or tool | meaning |
|---|---|
| `2>&1` | send a command's error messages to the same place as what it normally prints, so the next command in a pipe gets both |
| `A \|\| B` | run B only if A failed; `\|\| true` means "if it failed, carry on anyway" (`true` is a command that does nothing and always succeeds) |
| `\$` and `\"` inside double quotes | a plain `$` and a plain `"`, printed as they are instead of being read as symbols |
| `\(` inside a `grep -E` pattern | a plain bracket character, not a grouping |
| `head -1` | keep only the first line of the input |
| `awk '{print $2}'` | print the second word of each line (here `$2` is awk's own symbol, not a shell variable, which is why it sits in single quotes) |
| `tr -d ' '` | delete every space from the input |

What each line does:

- **Line 1** names bash as the program that runs the file, and **line 2** is a comment that says what the script is for.
- **Line 3**, `set -e`, stops the script at the first command that fails, as in [Section 2.4](class-1.md#sec-2-4).
- **Line 4** builds the platform line and stores it as `PLAT`. `$(uname -r)` puts in the Linux kernel's version. `dumpe2fs -V` prints the version of the e2fsprogs tools, but on its error output, so `2>&1` sends that into the pipe; `head -1` keeps the first line, and `awk '{print $2}'` keeps its second word, `1.47.0`.
- **Line 5** removes any old `k.img`, makes a new 64 MB one, and puts an empty ext4 file system on it.
- **Line 6** puts the file on the disk. It makes a folder `mnt`, mounts the disk there (`-o loop` lets a file act as a disk, as in [Section 2.4](class-1.md#sec-2-4)), and writes the first 4,096 random bytes of `/dev/urandom` into `mnt/song.mp3`. `sync` writes everything still waiting in memory out to the disk, and `umount` unmounts it. From here on, the disk is only edited by debugfs and checked by e2fsck, never mounted.
- **Line 7** asks debugfs for the inode and keeps the second word of the line starting `Inode:`, which is `12`, as `INO`. The script never uses `INO` again.
- **Line 8** asks debugfs for the file's block numbers with the request `blocks /song.mp3`, which prints `2065` with a space after it; `tr -d ' '` removes the space, and the result is stored as `BLK`.
- **Lines 9 to 21** form one group, `{ ... }`, and the `>` on line 21 sends everything it prints into `c2_fsck.out`.
- **Lines 10 and 11** print the first two `$` lines as labels, in single quotes, so the `$` is printed as it is.
- **Line 12** runs debugfs's `stat` and keeps only three kinds of line with `grep -E`: those starting `Inode:`, those containing `Links:`, and those starting `(0)`. That is why the capture shows 3 of stat's many lines.
- **Line 13** prints the label for fault 1. It is in double quotes so that `$BLK` becomes `2065`; `\$` and `\"` print a plain `$` and plain quotes.
- **Line 14** makes fault 1, with the block number from line 8. debugfs prints its own version first, and `grep -v "^debugfs"` drops that line. Then nothing is left, and grep reports a failure when it lets no line through, so `|| true` keeps line 3's rule from stopping the script.
- **Lines 15 and 16** do the same for fault 2.
- **Lines 17 and 18** print the label and run `e2fsck -f -y`. e2fsck reports a failure whenever it had to fix something, so `|| true` again keeps the script going.
- **Lines 19 and 20** print the label and run the second check, `e2fsck -f -n`.

You do not need to run anything to follow this guide. To run it yourself, you need a Linux computer where you are the administrator (line 6 mounts a disk, which needs that right); type `sudo bash c2_fsck.sh` in an empty folder.

### 6.4 <span class="lbl lbl-problem">Problem</span> fsck reads every structure to fix three blocks {#sec-6-4 data-toc-label="6.4 [Problem] fsck reads every structure to fix three blocks"}

What we have is a checker that works. [Section 6.3](#sec-6-3) showed e2fsck finding both faults and repairing both, with no help from anyone. Its weakness is not what it finds but what finding it costs.

Where it breaks is the work it takes. Go back to the tiny model disk of [Section 5.2](#sec-5-2), with its 10 inodes and 10 data blocks. Our crash touched at most three blocks: the new inode, the new bitmap and the new data. But fsck does not know which update was in progress, or even that there was one ([Section 6.1](#sec-6-1)). So it cannot go straight to those three blocks. To find a disagreement, it must check every structure against every other: every inode in use, both bitmaps, every directory, the superblock. The textbook compares this to losing your keys: you drop them on the floor of your bedroom, then search the whole house for them, starting in the basement and working through every room. "It works but is wasteful" (Section 42.2).

People often say fsck "reads the whole disk". That is a picture, not the exact truth. fsck reads every structure, all the metadata, but not the contents of ordinary files, which it never judges. Even so, its work grows with the size of the disk, not with the size of the change.

Put numbers on it with the 1 GB ext2 disk of [Section 2.4](class-1.md#sec-2-4). It has 262,144 blocks in 8 groups, and each group has an inode table of 512 blocks. fsck must read every inode in use, and to find them it reads the inode tables. Those alone are:

8 × 512 = 4,096 blocks.

Check it a second way: the disk has 65,536 inodes of 256 bytes, which is 65,536 × 256 = 16,777,216 bytes, and 16,777,216 / 4,096 = 4,096 blocks. The append changed 3 blocks. So fsck reads 4,096 / 3 ≈ 1,365 times as many blocks as the crash could have damaged, and that is before it reads a single bitmap or directory. Figure 6.5 draws the two amounts to scale, one square per block.

<figure markdown="1">
![Figure 6.5. To scale, one square per 4 KB block. Left: the 3 blocks one append changed. Right: the 8 inode tables of the 1 GB ext2 disk of Section 2.4, 512 blocks each, 4,096 in all, which fsck must read before it even reaches the bitmaps and directories. Our own numbers, following textbook section 42.2.](figs/c2f_scan_cost.svg){width=100%}
<figcaption markdown="1">Figure 6.5. To scale, one square per 4 KB block. Left: the 3 blocks one append changed. Right: the 8 inode tables of the 1 GB ext2 disk of [Section 2.4](class-1.md#sec-2-4), 512 blocks each, 4,096 in all, which fsck must read before it even reaches the bitmaps and directories. Our own numbers, following textbook section 42.2.</figcaption>
</figure>

On a disk this small, the time is still short. To put a time on it, use a different model, the model disk of [Section 4.3](class-1.md#sec-4-3): a speed model of a hard disk drive, not the tiny disk of [Chapter 5](#chapter-5). It reads 100 MB a second, and each positioning (moving the arm, then waiting for the block to turn under the head) costs 8 ms. The 4,096 blocks are 4,096 × 4 KB = 16,384 KB, which is 16 MB. If they could be read in long runs at the full speed, that takes 16 / 100 = 0.16 s. Nobody would mind.

The trouble is that the work grows with the disk. Take the large disk of [Section 2.4](class-1.md#sec-2-4), 4 TB with 32,768 groups, made with the same settings. It has 32,768 / 8 = 4,096 times as many groups, so 4,096 times as many inode-table blocks. Reading them takes 0.16 × 4,096 ≈ 655 s, about 11 minutes. Check it a second way: 32,768 × 512 = 16,777,216 blocks of 4 KB is 64 GB, which is 65,536 MB, and 65,536 / 100 ≈ 655 s. And that is the best case, with the inode tables read in long runs. Directories sit scattered across the disk, and each one that fsck reads can cost a positioning. Say the disk holds 100,000 directories in separate places: that adds 100,000 × 8 ms = 800 s, about 13 more minutes. Together that is 655 + 800 = 1,455 s, and 1,455 / 60 ≈ 24 minutes. So one crash can keep a big disk out of use for about 24 minutes, more with more directories, while fsck reads tens of gigabytes to repair at most a few blocks. The textbook says that on a very large disk a check "may take many minutes or hours" (Section 42.2). Remember also that fsck runs before the disk is mounted, so during all that time no program can use the disk.

So fsck has two weaknesses.

1. **Slow.** Its time grows with the size of the disk, not with the size of the change. On a big disk, many minutes or hours, after every crash.
2. **Blind to data.** An inode and a bitmap that agree but point at garbage look fine to it (case 4 of [Section 6.2](#sec-6-2)). Its goal is only that the structures agree.

This brings back the crux of this class, the question of how to update the disk despite crashes. fsck is one answer to it, and it fails on time. What it lacks is information: it does not know what was being changed when the crash came. A better answer must leave a record that says so.

*The argument in one line:* why is fsck slow? it does not know which update was in progress → so it must check every structure → so its time grows with the disk.

This part settled the price of fsck: it reads all the metadata to fix a handful of blocks, and it still cannot see garbage data. It left open whether a file system could know, after a crash, exactly what was in progress, so that it checks only that.

### 6.5 <span class="lbl lbl-check">Check yourself</span> What the second question settled {#sec-6-5 data-toc-label="6.5 [Check yourself] What the second question settled"}

!!! settled "Settled"

    fsck finds and fixes disagreements between the structures, trusting the inodes. It works, but it reads the whole disk, and it cannot see garbage data.

!!! open "Still open"

    Could the file system know, after a crash, exactly which update was in progress, so it checks only that?

!!! able "You should now be able to"

    Name three things fsck checks, and say why its running time grows with the size of the disk.

"The whole disk" in the first box is the picture of [Section 6.4](#sec-6-4): every structure, all the metadata, though not the contents of ordinary files.

Try the skill. Three things fsck checks: that the bitmaps agree with the inodes, rebuilding the bitmaps from the inodes where they do not; that each inode's link count equals the number of names that lead to it; and that a pointer never names a block outside the disk. Its running time grows with the size of the disk because nothing tells it which update was in progress when the crash came. So it must check every structure, and a bigger disk has more of them: twice the groups means twice the inode tables to read. On the 1 GB disk of [Section 2.4](class-1.md#sec-2-4), that is 4,096 blocks of inode tables to repair at most 3 changed blocks.

The answer to the open question is a note written before the update, at a known place, that says what is about to change. That note is the journal of [Chapter 7](#chapter-7).

## Chapter 7. How a journal makes an update safe {#chapter-7}

*The question this chapter answers: how does a journal make an update safe?*

### 7.1 <span class="lbl lbl-problem">Problem</span> To repair quickly, we must know what was being changed {#sec-7-1 data-toc-label="7.1 [Problem] To repair quickly, we must know what was being changed"}

What we have is fsck, the checker of [Chapter 6](#chapter-6). After a crash it reads every structure on the disk and makes them agree, trusting the inodes. It works. It is correct for the file system's own records, and it found and fixed real faults in [Section 6.3](#sec-6-3).

Where it breaks is the amount it reads. Take the append of [Chapter 5](#chapter-5) once more: a program adds one block to the end of `diary.txt`, and three blocks must change (the new inode, the new bitmap, the new data). Say the power fails in the middle. [Section 6.4](#sec-6-4) counted what fsck then reads on the 1 GB ext2 disk of [Section 2.4](class-1.md#sec-2-4). Its inode tables alone are 8 × 512 = 4,096 blocks, and fsck must read all of them, plus the bitmaps and every directory, to repair a change that touched 3 blocks. That is about 1,365 times as many blocks as the change itself. And the count grows with the disk, not with the change. On a disk 10 times as large, the inode tables are about 10 times as large too, while the append still changes 3 blocks. The textbook says that on a very large disk, this scan "may take many minutes or hours" (Section 42.2). During all that time, nobody can use the disk.

The trouble is that fsck does not know what was being changed. After the crash, nothing on the disk says "an append to `diary.txt` was in progress, and these were its three blocks". So fsck has to look everywhere. Figure 7.1 shows the contrast this part is after: on top, fsck reads every group; below, a short note written beforehand says which blocks to look at.

<figure markdown="1">
![Figure 7.1. Top: after a crash, fsck reads the bitmaps, inode table and directories of every group, to find a change of 3 blocks (red). Bottom: if a note was written first, at a known place, recovery (the repair at the next start) reads only the note and then fixes the 3 blocks it names. A picture, not to scale.](figs/c2j_scan_vs_note.svg){width=100%}
<figcaption markdown="1">Figure 7.1. Top: after a crash, fsck reads the bitmaps, inode table and directories of every group, to find a change of 3 blocks (red). Bottom: if a note was written first, at a known place, recovery (the repair at the next start) reads only the note and then fixes the 3 blocks it names. A picture, not to scale.</figcaption>
</figure>

So we need two things.

1. A note, written before the real change. It must say exactly which blocks are about to change, and what each one will hold afterwards.
2. At a place that is known in advance, so that after a crash it is found at once, without any search.

If the power fails during the real change, the file system reads the note at the next start and finishes the job. It never has to look anywhere else.

This idea is older than file systems. A **database** is a program that keeps large collections of records, such as a bank's accounts, and must never lose or half-apply a change to them. Databases met the crash problem first. Their answer was to write down a note before touching the real records. That answer is called **write-ahead logging**: "write-ahead" because the note is written ahead of the real change, and "logging" because the notes are kept in a list, one after another, called a log. In file systems the same idea is called **journaling**, and the place where the notes are kept is called the **journal**. The first file system to use it was **Cedar**, a research system of the 1980s. Today Linux's ext3 and ext4, Windows' NTFS and several others all keep a journal (Section 42.3).

Here is what the note saves, in numbers. [Section 7.2](#sec-7-2) will show that the note for our append is 5 blocks long: the copies of the 3 blocks, plus a block that marks its start and one that marks its end. After a crash, **recovery**, the work the file system does at the next start to put the disk right, reads those 5 blocks and writes the 3 blocks they name. ([Section 7.3](#sec-7-3) says more about it.) fsck read at least 4,096 blocks. So recovery reads 4,096 / 5 ≈ 819 times fewer blocks. Check: 819 × 5 = 4,095, just under 4,096. And on the disk 10 times as large, fsck's share grows to about 40,960 blocks, while the note stays at 5 blocks, because its size depends on the change and not on the disk.

This part settled what we need: a note, written first, at a known place, that says what is about to change. It left open what the note looks like on the disk, and when exactly each block of it may be written. The next part gives the note its shape.

### 7.2 <span class="lbl lbl-concept">Concept</span> Write a note first: the journal and its transaction {#sec-7-2 data-toc-label="7.2 [Concept] Write a note first: the journal and its transaction"}

What we have is the need of [Section 7.1](#sec-7-1): a note, written first, at a known place. Where a careless note breaks is the order of the writes. Suppose the file system wrote the new inode to its real place, then started on the note, and the power failed in between. The disk would then hold the new inode and an unfinished note. That is one of the mixed states of [Section 5.3](#sec-5-3), and the note could not repair it, because the note was not finished. So the note must be complete on the disk before the first real block changes. This part says what the note looks like and where it goes.

First, a word for the real place of a block. A block's **home** is the place where it lives on the disk, outside any note. For our append there are three homes: inode 6's place among the inodes, the block that holds the data bitmap, and data block 4.

The note needs room of its own. The journal of [Section 7.1](#sec-7-1) is a region of the disk, set apart for notes, where every change is written first, before it goes home. The journal's place is fixed when the file system is made, so it is always found at once. Linux's **ext3**, the version of Linux's file system that came after ext2, is the textbook's example: it is ext2's layout plus one new region, the journal. Our model disk gets one too. In Figure 7.2 it sits at the end of the disk, after the data blocks. Its exact place does not matter. What matters is that the file system knows where it is.

<figure markdown="1">
![Figure 7.2. Top: the model disk of Chapter 5 with a journal added at the end; the three homes of the append are outlined (the data bitmap, inode 6, data block 4). Bottom: the append as one transaction in the journal: a begin mark, the full new contents of the 3 blocks, an end mark with the same number. The green arrows are the checkpoint, which copies each block home only after the transaction is safely in the journal. Our own model disk and numbers, following textbook section 42.3.](figs/c2j_journal_txn.svg){width=100%}
<figcaption markdown="1">Figure 7.2. Top: the model disk of [Chapter 5](#chapter-5) with a journal added at the end; the three homes of the append are outlined (the data bitmap, inode 6, data block 4). Bottom: the append as one transaction in the journal: a begin mark, the full new contents of the 3 blocks, an end mark with the same number. The green arrows are the checkpoint, which copies each block home only after the transaction is safely in the journal. Our own model disk and numbers, following textbook section 42.3.</figcaption>
</figure>

Now the note itself. A **transaction** is a group of updates that must happen all together or not at all. Our append is one transaction of three blocks. In the journal it takes five blocks, in this order:

1. **TxB**, the transaction's begin block, short for "transaction begin". It holds a **transaction number**, here 17, and the home of each block that follows: inode 6's place, the data bitmap's block, data block 4.
2. The new inode: a full copy of the block that holds inode 6 as it should be after the append, with its second pointer, to block 4, and its size of 2 blocks.
3. The new bitmap: a full copy of the data bitmap, with bit 4 set to 1.
4. The new data: a full copy of block 4 as it should be, holding the appended bytes.
5. **TxE**, the transaction's end block, short for "transaction end". It holds the same number, 17. (TxE takes a slot of the journal like the other four, but [Section 7.4](#sec-7-4) makes what is written there a single 512-byte sector. Until then, think of it as a block.)

The two marks carry the same number so that they can be matched. A begin mark numbered 17 and an end mark numbered 17 belong together. The three blocks in between are not descriptions of the change, such as "add block 4 to the file". They are the exact new contents of each block, byte for byte. [Section 7.6](#sec-7-6) shows why that matters.

Then comes the second half of the work. The homes still have to be written, because the homes are where the file system looks when it reads a file; the journal is only a safe copy kept for a while, and its space is given back later ([Section 7.12](#sec-7-12)). So once the whole transaction is safely in the journal, the file system copies the three blocks from memory to their homes. This copying is called the **checkpoint**: the step that brings the homes up to date with what the journal says. Figure 7.2 draws it as the three green arrows. After the checkpoint, the homes hold the new inode, the new bitmap and the new data, exactly as if the file system had written them directly.

So the protocol, for now, has two steps.

1. Write the transaction to the journal: TxB, the three blocks, TxE.
2. Checkpoint: write the three blocks to their homes.

Here is the count of writes, compared with [Chapter 5](#chapter-5), where the three blocks simply went home. Without a journal, the append writes 3 blocks. With the journal it writes 5 blocks to the journal and then 3 blocks home: 5 + 3 = 8 block writes. Check it another way: each of the 3 blocks is written twice, once in the journal and once home, which is 3 × 2 = 6, and the two marks add 2 more, so 6 + 2 = 8. So every change is written about twice. That is the price, and [Chapter 8](#chapter-8) asks how to lower it. What it buys is this: while the homes are being changed, a complete copy of every new block already sits in the journal. If the power fails part way through the checkpoint, the file system can read the transaction at the next start and copy the three blocks home again.

*The argument in one line:* why write everything twice? the homes are where the file system reads, and the journal copy is only kept for a while → so every block must reach its home in the end | a home changed before the note is complete can be left half done by a crash, with no note to repair it → so the journal copy is written completely before any real block changes → so after a crash the journal says exactly what to redo.

This part settled the shape of the note: one transaction, from a begin mark to an end mark with the same number, holding the full new contents of every block, followed by a checkpoint. It left open how to write those five journal blocks quickly without a crash in the middle fooling the file system. The next part tries the quick way first.

### 7.3 <span class="lbl lbl-problem">Problem</span> Writing all five blocks at once can fake a commit {#sec-7-3 data-toc-label="7.3 [Problem] Writing all five blocks at once can fake a commit"}

What we have is a transaction of five journal blocks that must reach the disk before the checkpoint. The aim is for the transaction to **commit**, in everyday words to become final; this part pins that word down below, together with recovery. The simple way is to send them one at a time: send TxB, wait until the disk reports that it is written, send the new inode, wait again, and so on. To **wait** here means that the file system sends nothing more until the disk says the last write is finished. That is safe, but it is slow. While the file system waits for each report, the disk's platter keeps turning, and the next block's place has often turned past the head by the time the next request arrives ([Section 0.2](index.md#sec-0-2)). Five waits can cost several turns.

There is an obvious speed-up. The five journal blocks sit next to each other in the journal, so the file system can send all five as one request. The disk then writes them as one run, in one pass, without waiting in between. The textbook calls this turning "five writes into a single sequential write" (Section 42.3).

Where it breaks is the order inside that one request. A disk drive has a small computer of its own inside, and its own **scheduler**: the part that decides in which order to carry out the work it has been handed. Given one request of five blocks, it writes them in whatever order is fastest for it. For example, if the head reaches the track in the middle of the five blocks, it can start with the block that is under it right now and come back for the others, rather than wait for the first block to turn around. (That example is about a hard disk's spinning platter. An SSD has reasons of its own to finish the pieces of one request in any order, such as spreading them over the several memory chips that hold its data, called flash chips.) The disk promises one thing only: when it reports the request done, all five blocks are on the disk (assuming the disk does not hold writes in a cache of its own; [Extra 5](#extra-5)). Until then, any of them may be written and any may not.

Figure 7.3 follows one unlucky run, step by step.

<figure markdown="1">
![Figure 7.3. Row 1: the file system sends the five journal blocks as one request. Row 2: this disk finishes TxB, the new inode, the new bitmap and TxE, in that order, and the power fails before the new data. Row 3: the journal now holds a begin mark and a matching end mark, with old bytes in the data's slot. Row 4: at the next start, recovery trusts the transaction and copies those old bytes into block 4. Our own labels and numbers, after the idea of the example in OSTEP Section 42.3.](figs/c2j_fake_commit.svg){width=100%}
<figcaption markdown="1">Figure 7.3. Row 1: the file system sends the five journal blocks as one request. Row 2: this disk finishes TxB, the new inode, the new bitmap and TxE, in that order, and the power fails before the new data. Row 3: the journal now holds a begin mark and a matching end mark, with old bytes in the data's slot. Row 4: at the next start, recovery trusts the transaction and copies those old bytes into block 4. Our own labels and numbers, after the idea of the example in OSTEP Section 42.3.</figcaption>
</figure>

1. **What the file system sends.** TxB, the new inode, the new bitmap, the new data and TxE, as one request.
2. **What the disk does.** It writes TxB first, then the new inode, then the new bitmap, then TxE. Before it gets to the new data, the power fails. The new data never reaches the journal.
3. **What the journal holds after the crash.** Four of the five slots hold what they should. The fourth slot, where the new data should be, still holds whatever bytes were there before, perhaps a piece of some older note. Call them the old bytes. The begin mark says 17, and the end mark says 17.
4. **What happens at the next start.** Recovery, from [Section 7.1](#sec-7-1), is what the file system does with the journal when the computer starts again after a crash. One new word first: to **replay** a transaction is to copy its blocks from the journal to their homes. Recovery finds a begin mark and an end mark with the same number, so the transaction looks complete, and it replays it. The new inode and the new bitmap go home. The old bytes from the fourth slot go into block 4.

The result is the worst case of [Section 5.4](#sec-5-4): the new inode and the new bitmap agree, inode 6 points at block 4, and block 4 holds garbage. The file system is consistent, and `diary.txt` reads garbage at its end. This time the damage was not done by the crash alone. Recovery itself wrote the garbage, because it trusted an end mark that should not have been there.

Nothing can catch this afterwards. Block 4 holds a user's data, and data can be any bytes at all, so the file system cannot look at it and tell that it is wrong. Even fsck would find nothing, since every structure agrees with every other. And it can be worse. Had the missing journal block been a new copy of the superblock, replay would have written old bytes over the real superblock. The file system might then refuse to mount the disk at all, that is, refuse to attach it so that its files can be used ([Section 0.3](index.md#sec-0-3)).

The trouble has a name. The end mark is what tells recovery "everything before me is on the disk". The moment the end mark is on the disk is called the **commit**: from then on, recovery will replay the transaction. Here the end mark reached the disk before the data, so the disk showed a commit that never really happened: a fake commit.

Now count how many orders are dangerous. Count the orders in which the disk could finish five blocks. The first block can be any of 5, the next any of the remaining 4, and so on: 5 × 4 × 3 × 2 × 1 = 120 orders. The safe ones are those in which TxE comes last, because then no crash can find TxE on the disk with a block before it missing. With TxE fixed in last place, the other four can come in 4 × 3 × 2 × 1 = 24 orders. So 120 − 24 = 96 of the 120 orders leave a moment when a crash fakes a commit. Check it another way: TxE is equally often in each of the 5 places, 120 / 5 = 24 orders for each place, and only the last place is safe, so 4 × 24 = 96. This counts orders, not how likely each one is. It shows that sending all five at once gives up almost every guarantee about where TxE falls.

*The argument in one line:* why does the order inside one request matter? the disk may finish the pieces of one request in any order → so the end mark can reach the disk before the data → and an end mark says everything before it is safe → so recovery copies old bytes home as if they were the data.

This part settled that one big request is unsafe: the disk's own scheduler may write the end mark first. It left open how to keep most of the speed of one request while making sure the end mark comes last. The next part splits the request in two.

### 7.4 <span class="lbl lbl-concept">Concept</span> Write the end mark only after the rest is on the disk {#sec-7-4 data-toc-label="7.4 [Concept] Write the end mark only after the rest is on the disk"}

What we have is a quick way to write the journal, one request of five blocks, and the flaw found in [Section 7.3](#sec-7-3): the end mark can reach the disk before the blocks it vouches for. Where it breaks is exactly that promise. TxE says "everything before me is on the disk", and inside one request, nothing makes that true at the moment TxE lands. So we need two things. TxE must go out only once everything before it is really on the disk. And TxE itself must never be left half written, so that after a crash it is clearly there or clearly not.

The first need is met by splitting the journal write in two, as Figure 7.4 shows.

<figure markdown="1">
![Figure 7.4. Step 1: the begin mark and the three blocks go out together, as one request, and may land in any order; TxE's slot is still empty. Then the file system waits for the disk's report. Step 2: only now does TxE go out, alone, one 512-byte sector. Our own labels, following textbook section 42.3.](figs/c2j_two_steps.svg){width=100%}
<figcaption markdown="1">Figure 7.4. Step 1: the begin mark and the three blocks go out together, as one request, and may land in any order; TxE's slot is still empty. Then the file system waits for the disk's report. Step 2: only now does TxE go out, alone, one 512-byte sector. Our own labels, following textbook section 42.3.</figcaption>
</figure>

**Step 1.** The file system sends TxB and the three blocks, all four at once, as one request. The disk may write them in any order it likes, and that is now harmless. Without an end mark, recovery will not trust them, whatever order they landed in. Then the file system waits until the disk reports all four written.

**Step 2.** Only then does it send TxE, alone, and wait again. When TxE is on the disk, the transaction is **committed**: the end mark is there, and recovery will replay the change after any crash from now on.

The second need is met by the size of TxE. [Section 0.6](index.md#sec-0-6) called a write atomic when it happens completely or not at all. A hard disk drive gives one such promise: it writes a single 512-byte sector whole or not at all, never half. (A sector, from [Section 0.3](index.md#sec-0-3), is the smallest piece a disk reads or writes.) So the file system makes TxE exactly one sector. A crash while TxE is being written then leaves it either whole or missing. (This is the textbook's model. [Section 7.11](#sec-7-11) meets a real end mark that is a whole block, and says how that can be made safe too.)

Figure 7.5 shows why the size matters. Our blocks are 4 KB, which is 8 sectors (8 × 512 = 4,096 bytes). If the power fails while the disk writes one 4 KB block, some of its 8 sectors may already hold the new bytes and the rest still hold the old ones. Such a block, part new and part old, is called a **torn block**. Count the ways it can come out. A hard disk drive writes the 8 sectors one after another, in order ([Section 0.6](index.md#sec-0-6)), so a crash leaves the first few sectors new and the rest old. The number of new sectors can be 0, 1, 2 and so on up to 8: that is 8 + 1 = 9 ways. Only 2 of them are clean, 0 new (all old) and 8 new (all new); the other 9 − 2 = 7 are torn. Check by listing the torn ones: 1, 2, 3, 4, 5, 6 or 7 sectors new, which is 7. A one-sector end mark has 2 ways, whole or missing, and neither is torn. An end mark that was half there would leave recovery with a block that is part end mark and part leftover bytes, and no safe way to decide whether the transaction committed. A one-sector end mark never asks that question. ([Chapter 5](#chapter-5) counted differently, because there the three writes could land in any order: 3 writes gave 2³ = 8 combinations, 6 of them partial. Here the sectors go in order, so only 9 of the 2⁸ = 256 new-or-old patterns can happen.)

<figure markdown="1">
![Figure 7.5. Top: a crash in the middle of writing a 4 KB block can leave it torn, here with 3 of its 8 sectors new and 5 old. Bottom: an end mark made one 512-byte sector is either whole or missing. Our own drawing.](figs/c2j_torn_block.svg){width=100%}
<figcaption markdown="1">Figure 7.5. Top: a crash in the middle of writing a 4 KB block can leave it torn, here with 3 of its 8 sectors new and 5 old. Bottom: an end mark made one 512-byte sector is either whole or missing. Our own drawing.</figcaption>
</figure>

The wait has a cost. Between step 1 and step 2, the disk finishes the four blocks and reports, and only then can TxE be sent. By that time the place right after the four blocks has turned past the head, so the textbook notes that "usually an extra rotation is incurred" (Section 42.3). On the drive of [Section 0.2](index.md#sec-0-2), one turn takes 4 ms. So each transaction pays about 4 ms of waiting. If 100 transactions were committed one after another, the waits alone would add about 100 × 4 = 400 ms, close to half a second. Check it in seconds: 4 ms is 0.004 s, and 100 × 0.004 = 0.4 s. That is the price of safety, and it is paid on every commit, not only after a crash.

Putting it together gives the protocol so far, in four steps.

1. **Journal write.** Write TxB and the three blocks to the journal, all at once; wait until they are on the disk.
2. **Journal commit.** Write TxE, one sector; wait. The transaction is now committed.
3. **Checkpoint.** Write the three blocks to their homes.
4. **Free.** Later, mark the transaction done, so that its space in the journal can be used again. [Section 7.12](#sec-7-12) explains why a journal needs this step.

*The argument in one line:* why wait before TxE? TxE promises that everything before it is on the disk → so it may only be written once that is true | TxE is one sector → so a crash leaves it whole or missing, never half.

This part settled the order and the size of the commit: the rest first, then a one-sector end mark. It left open whether that is enough. A crash can still come at any moment of the four steps. The next part crashes the protocol at every moment and checks what survives.

### 7.5 <span class="lbl lbl-example">Worked example</span> One append, crash-tested at every moment {#sec-7-5 data-toc-label="7.5 [Worked example] One append, crash-tested at every moment"}

What we have is the four-step protocol of [Section 7.4](#sec-7-4). The claim is that it is safe at every moment. [Chapter 5](#chapter-5) showed why such a claim needs checking: with three plain writes, a crash in any gap left a mixed disk, sometimes inconsistent, sometimes holding garbage. So this part tests the protocol the same way. It walks our append through five moments, from the first journal write to the free step. At each moment, it stops and asks what a crash right now would leave: what the disk would hold, what recovery would do at the next start, and what `diary.txt` would be afterwards. The protocol passes only if every answer is either the file before the append or the file after it, never a mix.

Before the walk, the starting point. Before the append, the three homes hold the old versions:

- **inode 6 (old):** one pointer, to block 3; size 1 block.
- **data bitmap (old):** bit 3 is 1, bit 4 is 0.
- **block 4: old bytes:** whatever a previous file left there; block 4 is free.

After a successful append, they hold the new versions: inode 6 with pointers to blocks 3 and 4 and a size of 2 blocks; the data bitmap with bits 3 and 4 both 1; block 4 holding the new data. Call these two pictures "the old file" and "the new file". The journal starts with no transaction of ours in it.

Each figure below uses the same picture. On the left is the protocol, with the current step marked "now". In the middle row is the journal's five slots. Below it are the three homes. The colors say the state of each block: amber with a dashed edge means sent to the disk but not yet surely written; green means new contents, on the disk; white means old contents; grey means journal space that is free again; a thick red edge means a block written at this very moment. The red bar at the bottom says what a crash now leaves after recovery.

**Moment 1: the journal write is under way.** The file system sends TxB, the new inode, the new bitmap and the new data to the journal, as one request (step 1 of the protocol). They are in flight. Some may already be on the disk and some not, in any order. TxE has not been sent. The homes are untouched.

<figure markdown="1">
![Figure 7.6. Moment 1: TxB and the three blocks are sent to the journal and may land in any order; TxE's slot is empty; the three homes still hold their old contents. A crash now: no TxE, so recovery skips the transaction, and diary.txt is exactly as before. Our own labels and numbers, following textbook section 42.3.](figs/c2j_moment1.svg){width=100%}
<figcaption markdown="1">Figure 7.6. Moment 1: TxB and the three blocks are sent to the journal and may land in any order; TxE's slot is empty; the three homes still hold their old contents. A crash now: no TxE, so recovery skips the transaction, and diary.txt is exactly as before. Our own labels and numbers, following textbook section 42.3.</figcaption>
</figure>

*Crash now.* Whatever mix of the four blocks reached the journal, there is no end mark numbered 17. At the next start, recovery sees a transaction that never committed, and it skips it. It does not copy anything home. The homes were never touched, so they still hold inode 6 (old), the old bitmap and block 4's old bytes. After recovery: the old file. Check that it is consistent, as fsck would: the inode's pointers name block 3 only, and the bitmap marks block 3 only. They agree.

**Moment 2: the disk reports the four journal blocks written.** The file system's wait (the end of step 1) is over. TxB and the three blocks are all on the disk, in the journal. TxE is still not sent.

<figure markdown="1">
![Figure 7.7. Moment 2: the disk reports all four journal blocks written; TxE's slot is still empty; the homes are untouched. A crash now: still no TxE; the append is lost, but nothing is broken.](figs/c2j_moment2.svg){width=100%}
<figcaption markdown="1">Figure 7.7. Moment 2: the disk reports all four journal blocks written; TxE's slot is still empty; the homes are untouched. A crash now: still no TxE; the append is lost, but nothing is broken.</figcaption>
</figure>

*Crash now.* The journal holds a complete copy of the three new blocks. It does not matter: without TxE, recovery does not trust the transaction, and it skips it again. After recovery: the old file, as at moment 1. The append is lost, as if the program had never asked for it. But nothing is broken: no structure disagrees with another, and no block holds garbage that a file points to. Losing an append that never committed is allowed, because `write()` promised nothing about crashes: it returned while the change was only in the page cache ([Section 0.6](index.md#sec-0-6)). A program that needs the change to survive calls `fsync()`, which returns only after the commit ([Section 7.11](#sec-7-11)). Showing a half-done append is not allowed: no promise covers a file that is part old and part new.

There is a gap between moment 2 and moment 3: TxE has been sent and is being written. A crash in that gap leaves TxE whole or missing, never half, because TxE is one sector ([Section 7.4](#sec-7-4)). If it is missing, the disk is exactly as at moment 2. If it is whole, the disk is exactly as at moment 3. So the gap adds no new case.

**Moment 3: the journal commit.** TxE, one 512-byte sector numbered 17, is on the disk (step 2). The transaction is committed. The homes have still not been touched.

<figure markdown="1">
![Figure 7.8. Moment 3: TxE is written, one sector; the transaction is committed; the homes still hold their old contents. A crash now: TxE is there, so recovery copies the three blocks home, and the append survives.](figs/c2j_moment3.svg){width=100%}
<figcaption markdown="1">Figure 7.8. Moment 3: TxE is written, one sector; the transaction is committed; the homes still hold their old contents. A crash now: TxE is there, so recovery copies the three blocks home, and the append survives.</figcaption>
</figure>

*Crash now.* At the next start, recovery finds a begin mark numbered 17 and an end mark numbered 17, and this time the match is honest, because TxE went out only after the other four were confirmed. So recovery replays the transaction. It reads TxB to learn the three homes, then copies the new inode to inode 6's place, the new bitmap to the data bitmap's block, and the new data to block 4. After recovery: the new file. Check that it is consistent: the inode's pointers name blocks 3 and 4, and the bitmap marks blocks 3 and 4. They agree, and block 4 holds the appended bytes, because those bytes came from a journal slot that was confirmed written.

This is the one moment that divides the walk. Before TxE is on the disk, every crash ends in the old file. From the moment TxE is on the disk, every crash ends in the new file. A single sector, written atomically, decides which.

**Moment 4: the checkpoint is under way.** The file system copies the three blocks home (step 3). At this moment, two of them have landed: inode 6 (new) and block 4's new data are home. The data bitmap at home is still the old one.

<figure markdown="1">
![Figure 7.9. Moment 4: the checkpoint is under way; the new inode and the new data are home (red edges), the new bitmap is not yet. A crash now: the transaction is committed, so recovery copies all three blocks home again; two of them are written twice, which does no harm.](figs/c2j_moment4.svg){width=100%}
<figcaption markdown="1">Figure 7.9. Moment 4: the checkpoint is under way; the new inode and the new data are home (red edges), the new bitmap is not yet. A crash now: the transaction is committed, so recovery copies all three blocks home again; two of them are written twice, which does no harm.</figcaption>
</figure>

Look at the homes alone. They hold the new inode and the new data, but the old bitmap. That is exactly a case of [Section 5.4](#sec-5-4): the inode points at block 4, while the bitmap still says block 4 is free, so the next new file could be handed block 4 and overwrite this file's data. In [Chapter 5](#chapter-5), this state was the damage.

*Crash now.* At the next start, recovery finds transaction 17 with its end mark, so it replays it, exactly as at moment 3. It copies all three blocks home: the new inode again, the new bitmap for the first time, the new data again. Copying the new inode over the new inode leaves it as it was, and the same for the new data. After recovery: the new file. The state that was damage in [Chapter 5](#chapter-5) is now harmless, because the journal still holds every block, and recovery simply finishes the job. Count the cost: the checkpoint had written 2 home blocks before the crash, and recovery writes 3, so 2 + 3 = 5 home writes instead of 3, and the 2 extra are repeats with the same contents.

Any other point inside the checkpoint gives the same answer. The three home writes may land in any order, so before the checkpoint is done, any of [Chapter 5](#chapter-5)'s 2³ = 8 combinations of the three homes may be on the disk. In every one of them, TxE is on the disk, recovery rewrites all three blocks, and the homes end up as the new file. All 8 combinations end the same way.

**Moment 5: the free step.** All three blocks are home (step 3 is done), and the file system marks transaction 17 done in the journal (step 4). Its space in the journal can now be used for later transactions.

<figure markdown="1">
![Figure 7.10. Moment 5: all three blocks are home, the last of them the new bitmap; the transaction is marked done and its journal space is free again. A crash now: nothing to replay; the append is already home.](figs/c2j_moment5.svg){width=100%}
<figcaption markdown="1">Figure 7.10. Moment 5: all three blocks are home, the last of them the new bitmap; the transaction is marked done and its journal space is free again. A crash now: nothing to replay; the append is already home.</figcaption>
</figure>

*Crash now.* Recovery finds nothing of transaction 17 to replay, because it is marked done. It does not need to: the homes already hold the new inode, the new bitmap and the new data. After recovery: the new file. Check that it is consistent: pointers to 3 and 4, bitmap bits 3 and 4. They agree.

Here are the five moments side by side.

| moment | what is on the disk | crash now → after recovery |
|---|---|---|
| 1. journal write sent | some of TxB and the 3 blocks in the journal, in any mix; no TxE; homes old | no TxE, so skipped → the old file |
| 2. journal write confirmed | TxB and the 3 blocks in the journal; no TxE; homes old | no TxE, so skipped → the old file (the append is lost, nothing is broken) |
| 3. TxE written (commit) | the whole transaction in the journal; homes old | committed, so replayed → the new file |
| 4. checkpoint under way | the whole transaction in the journal; at home the new inode and the new data, the old bitmap | committed, so replayed again; 2 blocks written twice → the new file |
| 5. free | homes new; the transaction marked done | nothing to replay → the new file |

Read the last column from top to bottom: old, old, new, new, new. Every crash ends in one of the two clean pictures, and the change from old to new happens at a single instant, when TxE lands. That is what [Chapter 5](#chapter-5) asked for: all three writes, or none of them, and a way to know after a crash which one the disk is in. The journal gives both. The end mark is the way to know.

This part settled that the four-step protocol survives a crash at every moment, and that the commit is the one dividing instant. It left open the exact rule that recovery followed at each moment, which the next part states in general.


<!-- anim:w13journal:start -->
Step through the five moments of one journaled append yourself: at each one, see what the journal and the three homes hold, and what a crash right then leaves after recovery.

<div class="anim" data-anim="w13journal" markdown="0"></div>
<!-- anim:w13journal:end -->

### 7.6 <span class="lbl lbl-concept">Concept</span> After a crash, replay only what was committed {#sec-7-6 data-toc-label="7.6 [Concept] After a crash, replay only what was committed"}

What we have is the walk of [Section 7.5](#sec-7-5), in which recovery did one of two things: at moments 1 and 2 it skipped the transaction, at moments 3 and 4 it copied it home. Where that breaks as a description is that a real journal holds more than one transaction, and that recovery itself can be interrupted, since the power can fail again while recovery runs. So we need one general rule: one that works for any number of transactions, and that gives the same result if it runs twice.

Here is the rule. When the computer starts again, the file system reads the journal before it does anything else, before any program can use the disk. It goes through the transactions from the oldest to the newest, and for each one it looks for the end mark.

- **Case 1: no TxE.** The transaction never committed. Skip it. Its homes were never touched, because the checkpoint only starts after the commit.
- **Case 2: TxE is there, with the same number as TxB.** The transaction committed. Copy each of its blocks to its home, in order, even the blocks that may already have been copied before the crash.

Then recovery marks the replayed transactions done, and the file system is ready for use. This style of recovery has a name. **Redo logging** means that recovery only repeats (redoes) committed changes from the journal, and never undoes anything. It never needs to undo, because no home block changes before its transaction commits.

Figure 7.11 applies the rule to a journal with three transactions. Say that after our append, `diary.txt` grew two more times, each time by one block, and the power failed before any of the three transactions was freed. Transaction 17 is our append: inode 6 with size 2, bitmap bits 3 and 4, block 4's data. Transaction 18 appends block 7. Blocks 5 and 6 were free too, and any free block would do ([Section 5.5](#sec-5-5) showed that which free block it picks does not change the argument). This example picks block 7 on purpose, so that the figure shows that a file's blocks need not sit next to each other: inode 6 with size 3, bitmap bits 3, 4 and 7, block 7's data. Transaction 19 appends block 8, but the crash came before its end mark.

<figure markdown="1">
![Figure 7.11. Top: a journal with transactions 17 and 18 committed and 19 without its end mark. Middle: recovery replays 17, then 18, and skips 19. Bottom: copying a block home a second time leaves it as it was, because each journal block holds the block's whole new contents. Our own numbers, following textbook section 42.3.](figs/c2j_replay.svg){width=100%}
<figcaption markdown="1">Figure 7.11. Top: a journal with transactions 17 and 18 committed and 19 without its end mark. Middle: recovery replays 17, then 18, and skips 19. Bottom: copying a block home a second time leaves it as it was, because each journal block holds the block's whole new contents. Our own numbers, following textbook section 42.3.</figcaption>
</figure>

Recovery replays 17, then 18, and skips 19. The homes end up with inode 6 at size 3, pointing at blocks 3, 4 and 7, and the bitmap with bits 3, 4 and 7 set. Check that it is consistent: three pointers and three set bits, the same three blocks. The third append, in transaction 19, is lost, and nothing is broken.

The order matters. Transactions 17 and 18 both hold a copy of the block with inode 6 and a copy of the data bitmap. Replaying them in the order they were committed puts the newest copy down last, so the newest wins. Suppose recovery replayed them the other way round, 18 first and then 17. Then 17's older copies would land last: inode 6 at size 2, bits 3 and 4 only. Block 7 would hold its data, but no inode would point at it and the bitmap would call it free. The disk would be consistent, yet the committed second append would have vanished. Replaying in order keeps every committed change.

The last question is why replaying a block twice is harmless, since it happened at moment 4 and it can happen whenever recovery itself is cut short. The answer is in what the journal holds. Each journal block holds the whole new contents of its block, not a description of the change. Copying the new inode over a home that already holds the new inode writes the same bytes again, and the block stays exactly as it was. Compare a note that described the change instead, such as "add 1 to the file's size". Replayed once, the size goes from 1 to 2. Replayed twice, it goes to 3, which is wrong. With whole contents, the size is written as 2, and written as 2 again: still 2. The bottom of Figure 7.11 draws this. So if the power fails during recovery, the next start simply runs recovery again from the beginning, and the result is the same.

The extra writes cost little. At moment 4 of [Section 7.5](#sec-7-5), recovery wrote 2 blocks a second time. Recovery runs only after a crash, which is rare, so a few repeated writes are, in the textbook's words, "nothing to worry about" (Section 42.3).

*The argument in one line:* why is replaying twice harmless? each journal block holds the whole new contents of its block → writing the same contents again changes nothing.

This part settled the rule of recovery: skip what has no end mark, replay in order what has one, and do not mind repeating a write. Together with Sections [7.2](#sec-7-2) to [7.5](#sec-7-5), that is the whole protocol of a journaling file system and its recovery. It left open whether a real kernel does exactly this. The next part reads the code of xv6.

### 7.7 <span class="lbl lbl-kernel">Real kernel</span> In xv6, commit() writes the log, then the header {#sec-7-7 data-toc-label="7.7 [Real kernel] In xv6, commit() writes the log, then the header"}

What we have so far is a protocol on paper. Sections [7.4](#sec-7-4) to [7.6](#sec-7-6) built it on the textbook's model: write the transaction to the journal and wait, write the end mark TxE and wait, copy the blocks home, then free the journal space. After a crash, replay every committed transaction and skip the rest.

A protocol on paper can still go wrong in a real kernel. The order of the steps is the whole point, and one call in the wrong place breaks it. [Section 7.3](#sec-7-3) showed the failure. If the end mark reaches the disk before the blocks it vouches for, the journal claims a transaction that is not all there, and recovery copies old bytes home as if they were new. A real kernel must also make choices the drawing leaves open: which block plays the part of TxB, and which single write is the commit. So we need to read a real kernel's code and check that its steps come in the protocol's order.

The kernel we read is xv6, the small teaching operating system that Part 0 and [Section 0.6](index.md#sec-0-6) introduced. (The kernel is the core of the operating system, Part 0.) xv6 is written in **C**, a programming language whose files end in `.c`. Its file system keeps a journal, and the code for it is one short file, `kernel/log.c`. xv6 uses its own words for the parts.

- The **log** is xv6's word for its journal: a fixed region of the disk where changed blocks are written first.
- The **header** is the log's first block. It holds a count, `n`, and then the home block number of each block in the log. (A block's home is its real place on the disk.)
- A **function** is a named piece of code. Other code runs it by **calling** it: writing its name followed by brackets, such as `write_log()`.

Here is the function that writes one transaction, `commit()`, lines 194 to 204 of `log.c`. The highlighted lines are the ones walked through below.

```c linenums="194" hl_lines="4 5 6 7 8 9"
static void
commit()
{
  if (log.lh.n > 0) {
    write_log();     // Write modified blocks from cache to log
    write_head();    // Write header to disk -- the real commit
    install_trans(0); // Now install writes to home locations
    log.lh.n = 0;
    write_head();    // Erase the transaction from the log
  }
}
```

A few signs of C come first.

- **Lines 194 and 195**, `static void` and `commit()`, start the function. `commit` is its name. The empty brackets `()` mean it takes no inputs. `void` means it hands nothing back to its caller. `static` means only code inside `log.c` may call it.
- **Lines 196 and 204**, the curly brackets `{` and `}`, hold the body of the function: the lines between them run, in order, each time `commit()` is called. Lines 197 and 203 open and close a second pair, the body of the `if`.
- Text after `//` is a **comment**: a note for people, which the computer ignores. xv6's authors wrote the comments on lines 198, 199, 200 and 202 themselves; line 201 has none.
- A **semicolon** `;` ends each instruction.

Now the lines, one at a time.

- **Line 197**, `if (log.lh.n > 0) {`, is a test. `if` runs the lines in the curly brackets only when the condition in the round brackets is true. `>` means "greater than". `log.lh.n` means: the field `n` inside `lh` inside `log`. In C a **struct** is a record made of named parts called **fields**, and a dot picks one field out. `log` is a struct that holds everything about the log; its field `lh` is the header as kept in memory; and `n` inside that is the count of blocks this transaction has changed. So line 197 says: do the rest only if the transaction changed at least one block. A transaction that changed nothing needs no writes at all.
- **Line 198**, `write_log();`, calls the function `write_log()`. It copies each changed block from the block cache in memory into the log on the disk, one block per log slot, and waits until each write is done. (Part 0 calls the cache the place where the file system keeps recently used blocks.) This is step 1 of the protocol, the journal write.
- **Line 199**, `write_head();`, writes the header block to the disk: the count `n` and the home number of each logged block. The comment says "the real commit", and it is. Before this write, the header on the disk says `n` is 0, so the log holds nothing that counts. After it, the header lists the blocks, so the transaction is committed. This one write of one block is step 2, the journal commit.
- **Line 200**, `install_trans(0);`, copies each logged block to its home. This is step 3, the checkpoint. The 0 in the brackets is an input to the function; it says "this is not recovery", and [Section 7.8](#sec-7-8) shows what changes when it is 1.
- **Line 201**, `log.lh.n = 0;`, sets the count in memory back to 0. In C, `=` does not ask a question. It stores the value on its right into the place on its left.
- **Line 202**, `write_head();`, writes the header again, now with `n` equal to 0. The comment says it erases the transaction from the log. This is step 4, free: the log space is given back.

So `commit()` makes exactly the four steps of the protocol, in the protocol's order. Figure 7.12 draws them as boxes, with the step of each call and what the header on the disk says right after it.

<figure markdown="1">
![Figure 7.12. What xv6's commit() does, in order, for a transaction of 3 blocks. Each call is one step of the protocol. Only the commit, one write of the header, changes what the header on the disk says from n = 0 to n = 3; the last call sets it back to 0. The right column says what a crash just after each call would leave once recovery has run (Section 7.8). Following textbook section 42.3.](figs/c2k_commit_flow.svg){width=100%}
<figcaption markdown="1">Figure 7.12. What xv6's commit() does, in order, for a transaction of 3 blocks. Each call is one step of the protocol. Only the commit, one write of the header, changes what the header on the disk says from n = 0 to n = 3; the last call sets it back to 0. The right column says what a crash just after each call would leave once recovery has run ([Section 7.8](#sec-7-8)). Following textbook section 42.3.</figcaption>
</figure>

The right column of the figure gives the payoff. A crash after line 198 finds `n = 0` on the disk, so the half-written transaction is lost whole. A crash after line 199 or line 200 finds `n = 3`, so all three blocks are replayed, again if they were already home. In every case the disk ends up with the whole change or with none of it.

There is no separate TxB block and no separate TxE block in xv6. The header plays both parts. Like TxB, it says which blocks belong to the transaction. Like TxE, its write is the moment the transaction counts. That works only if the header write lands whole or not at all. A whole block does not promise that: an xv6 block is 1,024 bytes, two sectors, and [Section 0.6](index.md#sec-0-6) showed that a block of several sectors can be torn. What saves xv6 is the header's size. It holds `n` and at most 30 home numbers (`LOGBLOCKS`, below), each a whole number of 4 bytes, so its live part is at most 4 + 30 × 4 = 124 bytes. That fits inside the block's first 512-byte sector, and the rest of the block is never read. So the part that counts is one sector, which a hard disk drive writes whole or not at all. That is the textbook's sector argument of [Section 7.4](#sec-7-4), where TxE was made one sector for the same reason; xv6 relies on it without saying so.

To see what the header holds, here is its shape in `log.c` (lines 35 to 38), and the function that writes it, `write_head()` (lines 103 to 115).

```c linenums="33" hl_lines="4 5"
// Contents of the header block, used for both the on-disk header block
// and to keep track in memory of logged block# before commit.
struct logheader {
  int n;
  int block[LOGBLOCKS];
};
```

- **Line 35**, `struct logheader {`, describes a kind of record named `logheader`. The same record serves both as the header on the disk and as the copy in memory, as the comment on lines 33 and 34 says.
- **Line 36**, `int n;`, is its first field: a whole number (`int`, short for integer) named `n`, the count.
- **Line 37**, `int block[LOGBLOCKS];`, is a list of whole numbers named `block`. In C such a list is an **array**, and `block[0]`, `block[1]`, ... are its entries, counted from 0. `LOGBLOCKS` is a fixed number set elsewhere in xv6: the largest number of blocks one transaction may log. In this xv6 it is 30 (the file `kernel/param.h` sets `MAXOPBLOCKS` to 10 and `LOGBLOCKS` to three times that). Entry `block[i]` holds the home number of the block in log slot `i`.

```c linenums="100" hl_lines="7 10 11 12 14"
// Write in-memory log header to disk.
// This is the true point at which the
// current transaction commits.
static void
write_head(void)
{
  struct buf *buf = bread(log.dev, log.start);
  struct logheader *hb = (struct logheader *) (buf->data);
  int i;
  hb->n = log.lh.n;
  for (i = 0; i < log.lh.n; i++) {
    hb->block[i] = log.lh.block[i];
  }
  bwrite(buf);
  brelse(buf);
}
```

- **Line 106** fetches the header block, the block at `log.start`, into memory with `bread()`, xv6's function for "give me this block". `log.start` is the number of the log's first block on the disk, and `log.dev` is the number of the disk the log is on, since a computer can have more than one disk. `struct buf *buf` names the result. In C, the `*` marks a **pointer** in C's own sense: the address of a place in memory. Here it is the address of xv6's copy of that block in memory, called a **buffer**. (Part 0's pointer was a block number kept in an inode. Both say where something is: Part 0's on the disk, C's in memory.)
- **Line 107** says: treat the bytes of that buffer as a `logheader` record, and call it `hb`. Two signs in it are new. The arrow `->` picks a field through a pointer, the way the dot picks a field of a record held directly: `buf->data` is the field `data` of the buffer that `buf` points to, the block's bytes. The `(struct logheader *)` in front turns the address of those bytes into the address of a `logheader`, so `hb` is a pointer too. The address stays the same, and no byte moves. What changes is how C reads the bytes found there: from now on `hb->n` means the first 4 bytes of the block, read as the count, and `hb->block[i]` means entry `i` of the list that follows them.
- **Line 108**, `int i;`, makes a **variable**: a named place in memory that holds a value. This one holds a whole number and is named `i`; the loop below uses it to count.
- **Line 109**, `hb->n = log.lh.n;`, copies the count from memory into the header block.
- **Lines 110 and 111** are a loop. `for (i = 0; i < log.lh.n; i++)` means: start with `i` at 0; while `i` is less than `n` (`<` means "less than"), run line 111 and then add 1 to `i` (`i++` adds 1). Line 111 copies entry `i` of the list of home numbers. With `n = 3`, the loop runs for `i` = 0, 1 and 2, three times.
- **Line 113**, `bwrite(buf);`, writes the block to the disk and waits until the disk has it. This is the write that commits. Line 114, `brelse()`, hands the buffer back to the cache.

Figure 7.13 puts the pieces on the disk. The numbers are those of the run in [Section 7.10](#sec-7-10), where one transaction changed 3 blocks, whose homes are blocks 34, 47 and 33.

<figure markdown="1">
![Figure 7.13. xv6's log on the disk, with the 3 blocks of the run in Section 7.10. Step 1 copies the changed blocks from the cache into log slots 3, 4 and 5. Step 2 writes the header, block 2, which commits. Step 3 copies each slot to its home. Step 4 writes n = 0 into the header. The log region, blocks 2 to 32, is a design fact of the xv6 used in this course.](figs/c2k_xv6_log.svg){width=100%}
<figcaption markdown="1">Figure 7.13. xv6's log on the disk, with the 3 blocks of the run in [Section 7.10](#sec-7-10). Step 1 copies the changed blocks from the cache into log slots 3, 4 and 5. Step 2 writes the header, block 2, which commits. Step 3 copies each slot to its home. Step 4 writes n = 0 into the header. The log region, blocks 2 to 32, is a design fact of the xv6 used in this course.</figcaption>
</figure>

The slot of each block is worked out the same way in `write_log()` (not shown here) and `install_trans()` ([Section 7.8](#sec-7-8) shows it, at its line 75): log block number `log.start + tail + 1`, where `tail` is the block's place in the transaction, counted from 0. On the xv6 disk of this course the log starts at block 2. So the slot for `tail` 0 is 2 + 0 + 1 = 3, for `tail` 1 it is 4, and for `tail` 2 it is 5. The `+ 1` skips the header itself. Check it the other way: the last of `n` blocks has `tail` = `n` − 1, so with `n` = 3 its slot is 2 + 2 + 1 = 5, and the slots run from 3 to 5, three blocks, as Figure 7.13 shows.

Last, the count itself. Each time a system call (a request a program makes to the kernel, [Section 0.6](index.md#sec-0-6)) changes a block in the cache, it calls `log_write()` (lines 215 to 236, not shown). That function first checks whether the block is already in the list `log.lh.block`. If it is, nothing is added: the block keeps its one log slot, and the later change simply travels in it (xv6's comment calls this "log absorption"). Only for a block not yet listed does it add the block's home number to the list and add 1 to `log.lh.n`. When the system call ends and no other file-system call is running, xv6 calls `commit()`. So the `n` that line 197 tests is the number of different blocks changed since the last commit.

This part settled that a real kernel writes its journal in the protocol's order, with one write of one header block as the commit. It left open the other half: the code that reads the header after a crash.

### 7.8 <span class="lbl lbl-kernel">Real kernel</span> At boot, xv6 replays whatever the header lists {#sec-7-8 data-toc-label="7.8 [Real kernel] At boot, xv6 replays whatever the header lists"}

What we have now is a kernel that commits with one write of its header. That write is only worth something if someone reads the header after a crash. Here is where it would break without that. Suppose the power fails after line 199 of `commit()`, in the middle of the checkpoint, for the append of [Chapter 5](#chapter-5), after the new inode reached its home but before the new bitmap did. The transaction is committed, and its blocks sit safely in the log. But if nothing looks at the log when the computer starts again, the disk keeps a half-done change at home: inode 6 points at block 4 while the bitmap still calls block 4 free, so block 4 could later be given to a second file. That is the kind of damage [Section 5.4](#sec-5-4) described. So we need code that runs before the disk is used, reads the header, and finishes every committed transaction. [Section 7.6](#sec-7-6) called this replay: copying a committed transaction's blocks from the journal to their homes.

**Boot** means starting the computer and its operating system. xv6 starts using its disk once per boot, just before it runs its first program, and at that moment it calls `recover_from_log()`. Here it is, lines 117 to 124 of `log.c`.

```c linenums="117" hl_lines="4 5 6 7"
static void
recover_from_log(void)
{
  read_head();
  install_trans(1); // if committed, copy from log to disk
  log.lh.n = 0;
  write_head(); // clear the log
}
```

- **Lines 117 and 118** start the function. `(void)` in the brackets says, like the empty brackets of `commit()`, that it takes no inputs.
- **Line 120**, `read_head();`, reads the header block from the disk into `log.lh` in memory: the count `n` and the list of home numbers. It is the mirror image of `write_head()`, at lines 87 to 98 of `log.c`.
- **Line 121**, `install_trans(1);`, copies each block the header lists from its log slot to its home. The input 1 means "this is recovery". The comment says "if committed": when the header says `n` is 0, this call copies nothing.
- **Line 122**, `log.lh.n = 0;`, sets the count in memory to 0.
- **Line 123**, `write_head();`, writes that empty header to the disk. The log is now clear, and the next transaction starts from an empty log.

The header the kernel finds is the key, and `n` is above 0 on the disk only between line 199 of `commit()`, which writes the full header, and line 202, which writes the empty one. A crash in that window leaves a committed transaction that may not be fully home. A crash at any other moment leaves `n` = 0: either the transaction never committed, or it was already home and freed.

The copying itself is done by `install_trans()`, lines 66 to 84, the same function `commit()` uses for its checkpoint.

```c linenums="66" hl_lines="6 7 8 10 11 12 13"
static void
install_trans(int recovering)
{
  int tail;

  for (tail = 0; tail < log.lh.n; tail++) {
    if(recovering) {
      printf("recovering tail %d dst %d\n", tail, log.lh.block[tail]);
    }
    struct buf *lbuf = bread(log.dev, log.start+tail+1); // read log block
    struct buf *dbuf = bread(log.dev, log.lh.block[tail]); // read dst
    memmove(dbuf->data, lbuf->data, BSIZE);  // copy block to dst
    bwrite(dbuf);  // write dst to disk
    if(recovering == 0)
      bunpin(dbuf);
    brelse(lbuf);
    brelse(dbuf);
  }
}
```

- **Line 67**, `install_trans(int recovering)`, says the function takes one input, a whole number that the function calls `recovering`. `commit()` passes 0, `recover_from_log()` passes 1.
- **Line 71** is a loop over the transaction's blocks: `tail` runs from 0 up to `n` − 1, one pass per logged block.
- **Line 72**, `if(recovering) {`, tests the input. In C, a test of a plain number counts 0 as false and anything else as true, so the next line runs only during recovery.
- **Line 73** prints one line. `printf()` prints text on the screen. Inside its text, each `%d` is a place where a whole number goes, filled by the numbers after the text, in order: the first `%d` gets `tail`, the second gets `log.lh.block[tail]`, the home number. `\n` ends the line. So for the first block of a transaction whose home is block 34, the line reads `recovering tail 0 dst 34`. Here `dst`, short for destination, is the home.
- **Line 75** fetches the log slot, block `log.start + tail + 1`, the formula of [Section 7.7](#sec-7-7).
- **Line 76** fetches the home block, block `log.lh.block[tail]`.
- **Line 77**, `memmove()`, copies all the bytes of the slot over the bytes of the home block in memory. `BSIZE` is the size of one block, 1,024 bytes in xv6.
- **Line 78**, `bwrite(dbuf);`, writes the home block to the disk. Lines 79 to 82 tidy up: when not recovering, line 80 releases a hold that `log_write()` put on the cached block, and lines 81 and 82 hand both buffers back to the cache.

Figure 7.14 draws recovery as boxes. There is no separate test for "committed or not". The loop on line 71 is the test: it runs as many times as the header says.

<figure markdown="1">
![Figure 7.14. What xv6's recovery does when it starts using its disk. The loop in install_trans(1) runs n times, and n is whatever the header on the disk says: 3 after a crash between the commit and the clearing, 0 after any other crash or none. Following textbook section 42.3.](figs/c2k_recover_flow.svg){width=100%}
<figcaption markdown="1">Figure 7.14. What xv6's recovery does when it starts using its disk. The loop in install_trans(1) runs n times, and n is whatever the header on the disk says: 3 after a crash between the commit and the clearing, 0 after any other crash or none. Following textbook section 42.3.</figcaption>
</figure>

Work the loop for both cases. With `n` = 3, the test `tail < n` holds for `tail` = 0, 1 and 2, and fails at `tail` = 3, because 3 < 3 is false. So the loop runs 3 times, prints 3 lines and copies 3 blocks home. With `n` = 0, the test fails at once, because 0 < 0 is false. So the loop runs 0 times, and nothing is printed or copied. Check it a second way by counting the printed lines: there is one line per pass, so a recovery that prints 3 lines copied exactly 3 blocks, and a recovery that prints nothing copied nothing. [Section 7.10](#sec-7-10) counts those lines in a real run.

This is redo logging, the style [Section 7.6](#sec-7-6) named. Recovery only repeats committed changes; it never undoes anything. It is also safe to repeat. Suppose the power fails again in the middle of recovery, while line 121 is running, after it has copied two of the three blocks. The header on the disk still says `n` = 3, because line 123 has not run. On the next boot, recovery copies all three again. Each slot holds the whole new contents of its block, so copying it a second time leaves the same bytes.

This part settled that xv6 finishes exactly the committed transactions at boot, with one loop driven by the header. It left open whether that really happens: crashes do not come on demand, so we have not yet seen one.

### 7.9 <span class="lbl lbl-kernel">Real kernel</span> To crash on purpose, a copy of xv6 stops at the commit {#sec-7-9 data-toc-label="7.9 [Real kernel] To crash on purpose, a copy of xv6 stops at the commit"}

What we have is the code on both sides of a crash: `commit()` writes the header, and recovery reads it. What we do not have is a crash. The moments that matter are very short. In a run of xv6, the time between line 198 and line 199 of `commit()`, or between line 199 and line 200, is a tiny fraction of a second. Pulling the power by hand would land at a random moment, almost never in the right window, and we could not even tell which moment it hit. So we need a crash at an exact place in the code.

The way to get one is to change a copy of xv6 so that it stops itself. Two words describe how.

- **panic** is xv6's function for "stop at once". `panic("...")` prints `panic:` and the text, and then the kernel does nothing more. Nothing after it runs, and nothing still in memory reaches the disk. For the disk, that is the same as a power failure at that line.
- A **patch** is a file that lists the lines added to, or removed from, a piece of code. A line starting with `+` is added, a line starting with `-` is removed, and a line starting with a space is unchanged and shown only so you can see where the change goes.

Here is the patch, `xv6_crashtest.patch`, in full. It was applied only to a copy of xv6, made for this experiment. The xv6 you work with does not have these lines.

```diff linenums="1" hl_lines="7 8 9 10 17 18 19 20 21 22 24 25 26 27 28 29"
--- a/kernel/log.c	2026-11-21 00:45:53.504049611 +0000
+++ b/kernel/log.c	2026-11-21 00:47:14.369022059 +0000
@@ -191,12 +191,29 @@
   }
 }
 
+#if defined(CRASH_BEFORE_COMMIT) || defined(CRASH_AFTER_COMMIT)
+#define CRASH_AT 2   // stop at the 2nd commit that has blocks; the 1st is init making console
+static int ncommit;
+#endif
+
 static void
 commit()
 {
   if (log.lh.n > 0) {
     write_log();     // Write modified blocks from cache to log
+#ifdef CRASH_BEFORE_COMMIT
+    if(++ncommit == CRASH_AT){
+      printf("crash test: %d blocks written to the log, header not written\n", log.lh.n);
+      panic("crash before commit");
+    }
+#endif
     write_head();    // Write header to disk -- the real commit
+#ifdef CRASH_AFTER_COMMIT
+    if(++ncommit == CRASH_AT){
+      printf("crash test: header written, %d blocks in the log\n", log.lh.n);
+      panic("crash after commit");
+    }
+#endif
     install_trans(0); // Now install writes to home locations
     log.lh.n = 0;
     write_head();    // Erase the transaction from the log
```

The first three lines say where the change goes. **Line 1**, starting `---`, names the file before the change, and **line 2**, starting `+++`, the file after it; both are `kernel/log.c`, with the times they were saved. **Line 3**, `@@ -191,12 +191,29 @@`, says that the 12 lines of the old file starting at its line 191 become 29 lines in the new file, also starting at line 191. Check: lines 4 to 32 of the patch are 29 lines, and the unchanged ones among them, the lines without `+`, are 12. There are no `-` lines: the patch removes nothing.

The added lines use the **preprocessor**, a step that runs before C code is turned into a program. Its lines start with `#`, and they decide which lines are kept at all.

- **Line 7**, `#if defined(CRASH_BEFORE_COMMIT) || defined(CRASH_AFTER_COMMIT)`, keeps the lines that follow, down to the matching `#endif`, only if one of two names is defined. To **build** xv6 is to run the C compiler (the program that turns C code into the instructions a processor runs) over its files, which makes the kernel. A name can be set at that moment by an option given to the compiler, `-DNAME`. `defined(NAME)` is true when the name was set that way, and `||` means "or". The two names, `CRASH_BEFORE_COMMIT` and `CRASH_AFTER_COMMIT`, pick the version.
- **Line 8**, `#define CRASH_AT 2`, sets the name `CRASH_AT` to stand for the number 2 everywhere below. The comment gives the reason: on a fresh disk, the first commit with blocks comes from `init`, xv6's first program, which makes the file `console` (the file that stands for the screen and keyboard). So the commit made by the command we type is the second.
- **Line 9**, `static int ncommit;`, makes a whole-number variable named `ncommit`, a counter of commits. (A variable, from [Section 7.7](#sec-7-7), is a named place that holds a value.) Here `static` means the variable lives as long as the kernel runs and is seen only inside `log.c`. C starts such a variable at 0.
- **Line 10**, `#endif`, closes the `#if` of line 7.
- **Line 17**, `#ifdef CRASH_BEFORE_COMMIT`, keeps lines 18 to 21 only if that name is defined; `#ifdef NAME` is a short way to write `#if defined(NAME)`. **Line 22** closes it.
- **Line 18**, `if(++ncommit == CRASH_AT){`, does two things. `++ncommit` adds 1 to the counter and then uses the new value. `==` asks whether two values are equal; a single `=` would store, not ask. So line 18 says: count this commit, and if it is the second one, run lines 19 and 20.
- **Line 19** prints, with `printf()`, a line that says how many blocks were written to the log (`%d` takes the value of `log.lh.n`) and that the header was not written.
- **Line 20**, `panic("crash before commit");`, stops the kernel.
- **Lines 24 to 29** are the same, after line 23's `write_head()`, for the other name, `CRASH_AFTER_COMMIT`, with a message that says the header was written.

The two places matter. Lines 17 to 22 sit after `write_log()` and before `write_head()`: the blocks are in the log, but the commit has not happened. Lines 24 to 29 sit right after `write_head()` and before `install_trans(0)`: the commit has happened, but no block has been copied home. Figure 7.15 shows both places, and the counting that picks the second commit.

<figure markdown="1">
![Figure 7.15. Where the two versions of the test kernel stop. Boot 1 counts the commits that have blocks: the first is init making console, the second is the command we type. Inside that second commit, version 1 stops just before write_head(), version 2 just after it.](figs/c2k_crash_points.svg){width=100%}
<figcaption markdown="1">Figure 7.15. Where the two versions of the test kernel stop. Boot 1 counts the commits that have blocks: the first is init making console, the second is the command we type. Inside that second commit, version 1 stops just before write_head(), version 2 just after it.</figcaption>
</figure>

Work the counter through boot 1. `ncommit` starts at 0. At the first commit, `++ncommit` makes it 1, and 1 == 2 is false, so the commit goes on normally and `console` is made. At the second commit, `++ncommit` makes it 2, and 2 == 2 is true, so the kernel prints its line and stops. Check it a second way: the counter is only touched inside the `if` of line 197 of `commit()` (patch line 15), so commits that changed no blocks are not counted, and `CRASH_AT` = 2 means exactly the second commit that wrote something.

From the one patched file, three kernels were built: one with `CRASH_BEFORE_COMMIT` defined (the compiler was given `-DCRASH_BEFORE_COMMIT`), one with `CRASH_AFTER_COMMIT` defined, and one with neither. With neither name, lines 7 to 10, 17 to 22 and 24 to 29 are all dropped before the code is built, so that kernel is xv6 unchanged. Each run then did the same two things. Boot 1 started a test kernel on a fresh disk, and one command was typed: `echo hi > notes`. The kernel stopped inside the second commit of the boot, which was the first of the command's two commits ([Section 7.10](#sec-7-10) shows why the command makes two). Boot 2 started the unchanged kernel on the same disk, and its recovery ran.

This part settled how to get a crash at an exact line: a copy of xv6 that counts commits and panics at the second, just before or just after the header is written. It left open what the two crashes leave behind.

### 7.10 <span class="lbl lbl-kernel">Real kernel</span> A crash after the commit is replayed; before it, nothing is {#sec-7-10 data-toc-label="7.10 [Real kernel] A crash after the commit is replayed; before it, nothing is"}

What we have is a prediction. Figure 7.12 said that a crash just after `write_head()` leaves `n` = 3 on the disk, so recovery replays all three blocks, and that a crash just before it leaves `n` = 0, so recovery replays nothing. A prediction drawn from code can still be wrong: a kernel could cache the header, or write it in two pieces, or recover some other way. So we need to run both crashes and look at what boot 2 does.

Both runs used xv6 under **QEMU**, a program that simulates a whole computer, so xv6 can run inside an ordinary Linux computer ([Section 0.6](index.md#sec-0-6)). The simulated computer has a **RISC-V** processor, a family of processors that xv6 is written for. Its disk is a disk image, an ordinary file whose bytes serve as the disk's blocks ([Section 0.5](index.md#sec-0-5)). Both boots of a run used the same image file, so boot 2 saw exactly what boot 1 left on the disk.

Here is the run with the crash after the commit, `xv6_crash_after.out`.

```text
# platform: xv6 (xv6-labs-2025, commit db9a9d8) under QEMU 8.2.2 (RISC-V, 1 CPU), run on Ubuntu 24.04 x86-64
== boot 1: the test kernel, stopped at the 2nd commit ==
xv6 kernel is booting

init: starting sh
$ echo hi > notes
crash test: header written, 3 blocks in the log
panic: crash after commit
== boot 2: the unchanged kernel, same disk image ==
xv6 kernel is booting

recovering tail 0 dst 34
recovering tail 1 dst 47
recovering tail 2 dst 33
init: starting sh
$ ls notes
notes          2 26 0
$ cat notes
$ 
```

Read it from the top.

- **The platform line** names the version of xv6, the simulator and the computer it ran on. `1 CPU` means one simulated processor: CPU, short for central processing unit, is another name for a processor.
- **The two lines starting with `==`** are labels the script printed between the boots. They were not typed.
- **`xv6 kernel is booting`** is the kernel's first message. **`init: starting sh`** says the first program, `init`, has started `sh`, xv6's shell, the program that reads typed commands and runs them (Part 0). Its prompt is `$`.
- **`$ echo hi > notes`** is the one command typed. `echo hi` prints the word `hi`, and `> notes` sends what it prints into a file named `notes` instead of the screen. So the shell first creates the file `notes`, and then `echo` writes `hi` into it.
- **`crash test: header written, 3 blocks in the log`** comes from patch line 26: the header was written, and `log.lh.n` was 3. **`panic: crash after commit`** is patch line 27. Boot 1 ends here.
- In boot 2, the unchanged kernel prints **three `recovering` lines**, one per block, from line 73 of `log.c`. They come before `init: starting sh`, because recovery runs when xv6 first uses its disk, before the first program starts.
- **`$ ls notes`** lists the file. `ls` prints four things: the name, the type, the inode number and the size in bytes. So `notes 2 26 0` means: the name is `notes`; type 2, which in xv6 means an ordinary file (type 1 is a directory); inode 26; size 0 bytes.
- **`$ cat notes`** prints a file's contents. The next line is just the prompt `$`, so `cat` printed nothing. The file exists, and it is empty.

And here is the run with the crash before the commit, `xv6_crash_before.out`, from the line after its platform line, which is the same as above.

```text
== boot 1: the test kernel, stopped at the 2nd commit ==
xv6 kernel is booting

init: starting sh
$ echo hi > notes
crash test: 3 blocks written to the log, header not written
panic: crash before commit
== boot 2: the unchanged kernel, same disk image ==
xv6 kernel is booting

init: starting sh
$ ls notes
ls: cannot open notes
$ cat notes
cat: cannot open notes
$ 
```

The command is the same. This time the patch's line 19 printed `crash test: 3 blocks written to the log, header not written`, and line 20 stopped the kernel. In boot 2 there is no `recovering` line at all. `ls notes` prints `ls: cannot open notes`, and `cat` says the same: the file does not exist.

Figure 7.16 sets the two runs side by side.

<figure markdown="1">
![Figure 7.16. The two crash runs. Both left the same 3 blocks in the log slots; only the header differed. After the commit, the header said n = 3, so boot 2 copied the 3 blocks home and notes exists, empty. Before the commit, it said n = 0, so boot 2 copied nothing and notes does not exist.](figs/c2k_crash_runs.svg){width=100%}
<figcaption markdown="1">Figure 7.16. The two crash runs. Both left the same 3 blocks in the log slots; only the header differed. After the commit, the header said n = 3, so boot 2 copied the 3 blocks home and notes exists, empty. Before the commit, it said n = 0, so boot 2 copied nothing and notes does not exist.</figcaption>
</figure>

<!-- anim:w13xv6log:start -->
Step through it yourself: first commit() line by line on the 3 blocks of this run, then the run that crashed right after line 199, where recovery reads n = 3 and prints one recovering line for each block it copies home.

<div class="anim" data-anim="w13xv6log" markdown="0"></div>
<!-- anim:w13xv6log:end -->


The two runs differ in one write only. In both, `write_log()` had put the same 3 blocks into log slots 3, 4 and 5. In the run after the commit, the header on the disk said `n` = 3, so recovery's loop ran 3 times: `tail` 0, 1 and 2, as the three printed lines show. Check: three lines, and the patch's line said 3 blocks; the two counts agree. In the run before the commit, the header still said `n` = 0, so the loop ran 0 times and printed nothing. The three log slots still held the new blocks, but nothing counts unless the header lists it, and the next commit simply overwrites them. Neither run left a broken disk. One run kept the whole change, and the other kept none of it.

Now the three home numbers, 34, 47 and 33. Creating an empty file changes exactly three blocks in xv6, and the numbers follow from how xv6's tool `mkfs`, which makes a fresh disk, lays the disk out. These are design facts of the xv6 used in this course: block 0 is for starting the computer, block 1 is the superblock, blocks 2 to 32 are the log, blocks 33 to 45 hold the inodes, block 46 is the bitmap of free data blocks, and data blocks start at block 47. Figure 7.17 draws the layout and marks the three blocks.

<figure markdown="1">
![Figure 7.17. The layout of an xv6 disk as mkfs makes it for this course, and the three blocks the crash run replayed: block 34 holds the new file's inode, block 33 holds the root directory's inode, written back after every write to the directory, and block 47 is the root directory's first data block, which gets the new entry. Design facts of xv6, not shown in the capture.](figs/c2k_xv6_layout.svg){width=100%}
<figcaption markdown="1">Figure 7.17. The layout of an xv6 disk as mkfs makes it for this course, and the three blocks the crash run replayed: block 34 holds the new file's inode, block 33 holds the root directory's inode, written back after every write to the directory, and block 47 is the root directory's first data block, which gets the new entry. Design facts of xv6, not shown in the capture.</figcaption>
</figure>

- **Block 34 holds inode 26, the new file's inode.** Why 26: the lower inode numbers were already in use. `mkfs` had put the root directory, a file `README` and the user programs on the fresh disk, and `init` made `console` at the first commit, so `notes` got the next free inode, 26 (a design fact of this xv6 disk, which the `ls` line confirms). An xv6 inode is 64 bytes (a design fact of xv6, set by its record for an inode on the disk), and a block is 1,024 bytes, so one block holds 1,024 / 64 = 16 inodes. Inodes are numbered from 0, and inode block 0 is disk block 33. So inode 26 is in inode block 26 / 16 = 1 (rounded down), which is disk block 33 + 1 = 34. Check it the other way: block 34 holds inodes 16 × 1 = 16 to 16 + 15 = 31, and 26 is between 16 and 31.
- **Block 47 is the root directory's first data block.** The new file's name has to go into the directory `/`. On a fresh disk, `mkfs` gave the root directory one data block, the first one, block 47, and it set the directory's size to a whole block. So the block had empty slots for more entries, and the name `notes`, with its inode number 26, was written into one of them.
- **Block 33 holds inode 1, the root directory's inode.** xv6's `mkfs` gives the root directory inode 1 and never uses inode 0 (a design fact of xv6; ext4 uses inode 2 for the root, [Section 7.11](#sec-7-11)). Inode 1 is in inode block 1 / 16 = 0, which is disk block 33 + 0 = 33. It is logged because xv6's function `writei()`, which writes into a file or a directory, always ends by writing that file's inode back with `iupdate()`, whether or not the size changed; its comment says "write the i-node back to disk even if the size didn't change". Here the size most likely did not change: the new entry filled an empty slot inside block 47.

No bitmap block is among the three. xv6 has no inode bitmap: a free inode is marked as free inside the inode itself. And an empty file has no data block yet, so the data bitmap, block 46, did not change.

One point is left: `notes` is empty, although the command was `echo hi > notes`. The reason is that the command makes two separate system calls. First the shell opens `notes` and creates it; then `echo` writes `hi`. In this run each system call was its own transaction, since nothing else was using the file system at the time. The crash came at the commit of the first, so the second, which would have written `hi`, never ran. The empty file is the correct result of the one transaction that committed.

*The argument in one line:* why is notes empty after recovery? creating the file and writing hi are two system calls → in this run each one is its own transaction → the crash came at the first, so hi was never written | why does a crash before the commit leave nothing? the header on the disk still says n = 0 → so recovery's loop runs 0 times → so the create vanishes whole, and the disk is as before.

This part settled, on a running kernel, that the commit is the dividing line: a crash after it is replayed in full, a crash before it leaves no trace. It left open whether a file system in daily use behaves the same way.

### 7.11 <span class="lbl lbl-machine">Real machine</span> In one run on Linux, a power cut left the new file's name only in the journal {#sec-7-11 data-toc-label="7.11 [Real machine] In one run on Linux, a power cut left the new file's name only in the journal"}

What we have is xv6, a kernel made for teaching, doing exactly what the protocol says. That does not yet show that the file systems in daily use do it. xv6 is small on purpose, and **ext4**, the usual file system of Linux today (Part 0), is far larger: it batches many changes into one transaction, and it keeps its journal in its own format. Its code is open, like xv6's, so a `panic` could be added to it too, but changing and rebuilding a kernel that large for one test is a big job. So we need a simpler way to crash it, and a way to read its journal.

The way to crash it is to copy the disk. As in the first class, the disk here is a disk image, the file `j.img`, mounted so that Linux uses it as a disk. (To mount is to attach a disk so that its files appear in a folder, [Section 0.3](index.md#sec-0-3).) A copy of that file, taken at one instant, holds exactly what the disk held at that instant. If the power had failed then, that copy is what the disk would hold. So the copy is our power cut.

One word from [Section 0.6](index.md#sec-0-6) matters here. `fsync()` is the system call that waits until a file's changes are on the disk, and returns only then. Without it, the changes may wait in the page cache, in memory, for some seconds ([Section 0.6](index.md#sec-0-6)), and a copy taken at once would show nothing at all.

Here is the capture `c2_journal.out`, made on an Ubuntu Linux computer with an ext4 disk image of 64 MB.

```text
# platform: Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v726, x86-64; e2fsprogs 1.47.0
$ mount -o loop j.img /mnt; dmesg | tail -1
EXT4-fs (loop1): mounted filesystem b30970e9-c234-4cd4-909f-584ac930adba r/w with ordered data mode. Quota mode: none.
$ ./mkfile /mnt/notes.txt     (mkfile.c: create, write, fsync(), close)
$ cp j.img crash.img          (the power cut: the disk as it is at this moment)
$ debugfs -R "ls /" crash.img          (the real homes, before any replay)
 2  (12) .    2  (12) ..    11  (4060) lost+found   
$ dumpe2fs -h crash.img | grep features
Filesystem features:      has_journal ext_attr resize_inode dir_index filetype needs_recovery extent 64bit flex_bg sparse_super large_file huge_file dir_nlink extra_isize metadata_csum
$ debugfs -R "logdump -a" crash.img    (the journal; lines about blocks only)
Journal starts at block 1, transaction 2
Found expected sequence 2, type 1 (descriptor block) at block 1
Dumping descriptor block, sequence 2, at block 1:
  FS block 25 logged at journal block 2 (flags 0x0)
  FS block 1 logged at journal block 3 (flags 0x2)
  FS block 41 logged at journal block 4 (flags 0x2)
  FS block 10 logged at journal block 5 (flags 0x2)
  FS block 0 logged at journal block 6 (flags 0x2)
  FS block 9 logged at journal block 7 (flags 0xa)
Found expected sequence 2, type 2 (commit block) at block 8
No magic number at block 9: end of journal.
$ cp crash.img crash_before.img     (a second copy, kept before the replay)
$ mount -o loop crash.img /mnt2; dmesg | tail -2
EXT4-fs (loop1): recovery complete
EXT4-fs (loop1): mounted filesystem b30970e9-c234-4cd4-909f-584ac930adba r/w with ordered data mode. Quota mode: none.
$ cat /mnt2/notes.txt
hello
```

The commands, one at a time.

- **`mount -o loop j.img /mnt`** mounts the image `j.img` at the folder `/mnt`. `-o loop` lets an ordinary file act as a disk. `;` then runs a second command. `dmesg` prints the kernel's recent messages, and `|`, a pipe, sends what one command prints into the next command ([Section 2.4](class-1.md#sec-2-4)). `tail -1` keeps only the last line. So the line below it is the kernel's last message: it mounted the file system, read and write (`r/w`), "with ordered data mode". That mode is [Section 8.4](#sec-8-4)'s subject.
- **`./mkfile /mnt/notes.txt`** runs a small C program of ours, `mkfile`, listed at the end of this part. The `./` means "the program in this folder". It creates `notes.txt`, writes 6 bytes into it (the 5 letters of `hello` and a line end), calls `fsync()`, and closes the file. It prints nothing.
- **`cp j.img crash.img`** copies the image into a new file, `crash.img`, right after `mkfile` returned. This copy is the power cut. Everything below looks at `crash.img`, never at the live disk.
- **`debugfs -R "ls /" crash.img`** lists the root directory as it is stored at its home in the copy. **debugfs** is a tool that reads an ext2 or ext4 image directly, block by block, with no replay and no help from the kernel. `-R` gives it one request to run. Each entry shows an inode number, a length in bytes in brackets, and a name. There are three entries: `.` (the directory itself, inode 2), `..` (its parent, which for the root is itself) and `lost+found` (inode 11, [Section 2.4](class-1.md#sec-2-4)). **`notes.txt` is not there.** The root directory's home block has not been changed. Add the three lengths: 12 + 12 + 4,060 = 4,084 bytes. The other 4,096 − 4,084 = 12 bytes of the block are a short tail at its end that holds a **checksum** of the block, a number computed from its bytes so that damage can be caught; ext4 writes one because its `metadata_csum` feature is on (it is in the features line below).
- **`dumpe2fs -h crash.img | grep features`** prints the copy's superblock (`-h`, the header only), and `grep` keeps the line with the word `features`. Two features matter here. `has_journal` says this file system keeps a journal. `needs_recovery` says the journal holds something not yet replayed: ext4 sets this mark while transactions may be waiting in the journal, and the copy caught it set.
- **`debugfs -R "logdump -a" crash.img`** prints the journal. **logdump** lists what each journal block holds. The script kept only the lines about blocks. The numbers in these lines are of two kinds. A "journal block" is a position inside the journal, counted from the journal's own start. An "FS block" is a block number of the file system, a home.
- **`cp crash.img crash_before.img`** keeps a second copy, so that one copy stays as it was before any replay. [Section 8.4](#sec-8-4) looks inside it.
- **`mount -o loop crash.img /mnt2`** mounts the copy, at another folder, `/mnt2`. Mounting is when ext4 checks its journal and replays it. `dmesg | tail -2` shows the kernel's last two messages, and the first says `recovery complete`. The `loop1` in both messages is the name Linux gave the image while it acts as a disk.
- **`cat /mnt2/notes.txt`** prints the file. It is there, with `hello` in it.

Now read the journal. The first line, `Journal starts at block 1, transaction 2`, comes from the **journal superblock**, the journal's own first block, which keeps track of the transactions that still count ([Section 7.12](#sec-7-12) says more about it). It says where the oldest transaction that still counts begins: journal block 1. Transactions are numbered in order by the journal's own counter, and the number of this one is 2. Why the count had reached 2 is a detail of ext4 that the capture does not show. It does not matter here: the number only has to match between the transaction's first and last block. Then:

1. Journal block 1 is a **descriptor block** of transaction 2. It plays the part of TxB: it lists which FS blocks follow, and the `Dumping descriptor block` lines show that list.
2. Journal blocks 2 to 7 hold copies of six FS blocks: 25, 1, 41, 10, 0 and 9, in that order. Each line says which FS block was logged in which journal block. The `flags` in brackets are the journal's bookkeeping, written in base 16 (the `0x` says so). In base 16 the digit `a` stands for ten, and the journal builds a flag value by adding numbers that each mean one thing. Ten is 8 + 2: the 8 marks the last entry of the list, and the 2 says "same file system as the entry before". The journal's format allows one journal to serve several file systems, so the first entry carries an identity number, 16 bytes long, that names its file system. A later entry with the 2 says it belongs to the same file system, so the 16 bytes are not repeated. That is why the first entry, which carries the identity, has `0x0`, the middle ones `0x2`, and the last one `0xa`.
3. Journal block 8 is the **commit block** of transaction 2. It plays the part of TxE: the transaction is committed.
4. Journal block 9 has no **magic number**, the fixed value that every block the journal writes for itself starts with. So logdump knows the journal ends there.

Count the transaction: 1 descriptor block + 6 copies + 1 commit block = 8 journal blocks, and blocks 1 to 8 are 8 − 1 + 1 = 8 blocks. The counts agree.

One difference from the textbook's model stands out. [Section 7.4](#sec-7-4) made TxE one 512-byte sector, so that a crash leaves it whole or missing. ext4's commit block is a whole journal block of 4 KB, 8 sectors, which a crash could tear. The textbook describes one way a file system can still trust such an end mark (Section 42.3): it puts a checksum of the transaction's contents into the begin and end blocks. At recovery it computes the checksum again from what is in the journal; if the two do not match, the transaction was not written whole, and it is skipped. The textbook adds that this even lets the end mark go out together with the rest, without the wait of [Section 7.4](#sec-7-4), and that ext4 took up the idea. The capture shows only that ext4's commit block is one 4 KB block. Exactly how ext4 makes it safe is beyond this guide.

The same capture says, in its last lines, which records the six FS blocks are.

```text
$ dumpe2fs crash.img   (group 0: which block is which)
  Primary superblock at 0, Group descriptors at 1-1
  Block bitmap at 9 (+9)
  Inode bitmap at 25 (+25)
  Inode table at 41-1064 (+41)
$ debugfs -R "blocks /" crash.img   (the block of the root directory)
10 
```

`dumpe2fs crash.img` prints the layout, and the script kept the lines for group 0 that name the superblock, the bitmaps and the inode table. This disk has a single group: 64 MB is 64 × 1,024 / 4 = 16,384 blocks of 4 KB, fewer than the 32,768 blocks one group can hold ([Section 2.4](class-1.md#sec-2-4)). `debugfs -R "blocks /"` prints the blocks of the root directory: just block 10. So the six logged blocks are:

| FS block | what it is | why creating a file changes it |
|---|---|---|
| 0 | the superblock | it keeps the counts of free inodes and free blocks |
| 1 | the group descriptors | they keep the same counts for the group |
| 9 | the block bitmap (the data bitmap) | the file got one data block, for `hello` |
| 10 | the root directory's block | it gets the new entry, `notes.txt` |
| 25 | the inode bitmap | the new file's inode is marked used |
| 41 | the first block of the inode table (41 to 1064) | it holds the new file's inode |

Block 41 needs one more step. The inode table runs from block 41 to block 1064, which is 1,064 − 41 + 1 = 1,024 blocks. ext4 normally uses inodes of 256 bytes, as the ext2 disk of [Section 2.4](class-1.md#sec-2-4) did, so one 4 KB block holds 4,096 / 256 = 16 inodes, and block 41 holds inodes 1 to 16. The root directory is inode 2 ([Section 2.4](class-1.md#sec-2-4)), and `lost+found` is inode 11, so the new file most likely got inode 12, the next free one. Both the root's inode and the new inode then sit in block 41. Check the table's size a second way: 1,024 blocks × 16 inodes = 16,384 inodes, exactly one inode per block of this 16,384-block disk.

Figure 7.18 draws the transaction and where each copy goes home.

<figure markdown="1">
![Figure 7.18. The journal of crash.img after the power cut. Journal block 0 is the journal superblock; blocks 1 to 8 are one committed transaction: a descriptor block (like TxB), copies of six FS blocks, and a commit block (like TxE). At mount, each copy is replayed to its home. Drawn from c2_journal.out.](figs/c2k_ext4_journal.svg){width=100%}
<figcaption markdown="1">Figure 7.18. The journal of crash.img after the power cut. Journal block 0 is the journal superblock; blocks 1 to 8 are one committed transaction: a descriptor block (like TxB), copies of six FS blocks, and a commit block (like TxE). At mount, each copy is replayed to its home. Drawn from c2_journal.out.</figcaption>
</figure>

So at the moment of the power cut, the new file's name existed in one place only: the journal. The root directory's home block, the one home the capture inspected, did not list `notes.txt`. The file's other records (its inode, the two bitmaps, the free counts) were in the journal too; the capture did not look at their homes, so it does not show whether they had gone home yet. Either way the file was safe, because the transaction was committed. When the copy was mounted, ext4 replayed it, and the file appeared. Every block in the list is the file system's own record. None of them is the file's data, `hello`. Where the data went is [Chapter 8](#chapter-8)'s question, and [Section 8.4](#sec-8-4) reads the capture's remaining lines to answer it.

*The argument in one line:* why was the file safe, though its name was not yet home? fsync() waits until the change is on the disk, here as a committed transaction → the commit put the records in the journal → the replay copied them home.

This part settled that ext4, in daily use, works as the protocol says: a committed transaction in the journal survives a power cut and is replayed at mount. It left open how the journal, a fixed region, keeps room for new transactions.

#### The program and the script behind the capture (you can skip this)

The program `mkfile` is 11 lines of C. Here it is in full.

```c linenums="1" hl_lines="6 7 8 9"
// mkfile.c: create a file, write "hello" into it, and wait until it is on the disk.
#include <fcntl.h>
#include <unistd.h>

int main(int argc, char *argv[]) {
  int fd = open(argv[1], O_CREAT | O_WRONLY, 0644);  // create the file
  write(fd, "hello\n", 6);                           // 6 bytes into it
  fsync(fd);                                         // wait until they are on the disk
  close(fd);
  return 0;
}
```

- **Line 1** is a comment.
- **Lines 2 and 3**, `#include <...>`, bring in the descriptions of the system calls the program uses, so that the C compiler, the program that turns C into instructions the processor runs, knows them.
- **Line 5** starts `main()`, the function where every C program starts. `int` before it means it hands back a whole number when it ends. Its inputs are the words typed after the program's name: `argc` counts them, and `argv` holds them, so `argv[1]` is the first word after the name, here `/mnt/notes.txt`. In `char *argv[]`, the `[]` says `argv` is a list, and the `*` (a pointer in C's sense, [Section 7.7](#sec-7-7)) says each entry is the address of a word in memory.
- **Line 6** calls `open()`, the system call that opens a file. `O_CREAT` asks it to create the file if it does not exist, and `O_WRONLY` opens it for writing only. The `|` between them combines the two requests into one number. `0644` sets who may read and write the new file (its owner may read and write, everyone else may only read). `open()` hands back a small number, the **file descriptor**, that names the open file in later calls; line 6 stores it in `fd`.
- **Line 7**, `write(fd, "hello\n", 6)`, writes 6 bytes into the file: the five letters of `hello` and `\n`, the line end. Check: 5 + 1 = 6.
- **Line 8**, `fsync(fd)`, waits until the file's changes are on the disk.
- **Line 9**, `close(fd)`, closes the file. **Line 10**, `return 0;`, ends the program; 0 says it ended without an error.

The capture came from the script `c2_journal.sh`, written for bash, the usual shell on Ubuntu. [Section 2.4](class-1.md#sec-2-4)'s script listing explains the shell signs it uses (`#`, `$NAME`, `>`, `|`, `;`, `{ ... }`, quotes); here are the lines.

```sh linenums="1"
#!/bin/bash
# W13 class 2: a power cut on ext4, simulated. Create one file and fsync() it; copy the disk image at that moment
# (the copy is the disk as it was when the power went); look at the copy before and after Linux replays its journal.
set -e
PLAT="# platform: Ubuntu 24.04.5 LTS, Linux $(uname -r), x86-64; e2fsprogs 1.47.0"
rm -f j.img crash.img; truncate -s 64M j.img; mkfs.ext4 -q -b 4096 j.img
mkdir -p mnt mnt2
{ echo "$PLAT"
  echo '$ mount -o loop j.img /mnt; dmesg | tail -1'
  mount -o loop j.img mnt; dmesg | tail -1 | sed 's/^\[[ 0-9.]*\] //'
  echo '$ ./mkfile /mnt/notes.txt     (mkfile.c: create, write, fsync(), close)'
  ./mkfile mnt/notes.txt
  echo '$ cp j.img crash.img          (the power cut: the disk as it is at this moment)'
  cp j.img crash.img; umount mnt
  echo '$ debugfs -R "ls /" crash.img          (the real homes, before any replay)'
  debugfs -R "ls /" crash.img 2>/dev/null
  echo '$ dumpe2fs -h crash.img | grep features'
  dumpe2fs -h crash.img 2>/dev/null | grep "Filesystem features"
  echo '$ debugfs -R "logdump -a" crash.img    (the journal; lines about blocks only)'
  debugfs -R "logdump -a" crash.img 2>/dev/null | grep -E "Journal starts|descriptor|FS block|commit block|end of journal"
  echo '$ cp crash.img crash_before.img     (a second copy, kept before the replay)'
  cp crash.img crash_before.img
  echo '$ mount -o loop crash.img /mnt2; dmesg | tail -2'
  mount -o loop crash.img mnt2; dmesg | tail -2 | sed 's/^\[[ 0-9.]*\] //'
  echo '$ cat /mnt2/notes.txt'
  cat mnt2/notes.txt; umount mnt2
  B=$(debugfs -R "blocks /notes.txt" crash.img 2>/dev/null | tr -d ' ')
  echo "\$ debugfs -R \"blocks /notes.txt\" crash.img      (where the bytes live)"
  echo "$B"
  echo "\$ dd if=crash_before.img bs=4096 skip=$B count=1 | head -c 6  (in the copy, before the replay)"
  dd if=crash_before.img bs=4096 skip=$B count=1 2>/dev/null | head -c 6
  echo '$ dumpe2fs crash.img   (group 0: which block is which)'
  dumpe2fs crash.img 2>/dev/null | sed -n '/^Group 0/,/^Group 1/p' | grep -E "superblock|bitmap at|Inode table" | sed 's/, csum 0x[0-9a-f]*//'
  echo '$ debugfs -R "blocks /" crash.img   (the block of the root directory)'
  debugfs -R "blocks /" crash.img 2>/dev/null
} > c2_journal.out
```

- **Line 4**, `set -e`, stops the script at the first command that fails. **Line 5** builds the platform line.
- **Line 6** removes old images, makes a 64 MB file `j.img` with `truncate -s 64M`, and makes an ext4 file system on it with `mkfs.ext4`, quietly (`-q`), with blocks of 4,096 bytes (`-b 4096`). **Line 7** makes two empty folders, `mnt` and `mnt2`.
- **Lines 8 to 36** are one group in curly brackets, so the `>` on line 36 sends everything they print into `c2_journal.out`. In the group, each `echo` line prints a command line for the capture, starting with `$`, and the line after it runs the real command. So the `$` lines are labels, as in [Section 0.5](index.md#sec-0-5), and the real commands use the folders `mnt` and `mnt2` inside the working folder.
- **Line 10** mounts the image and prints the kernel's last message; `sed` removes the time stamp at the start of that message.
- **Line 12** runs `mkfile`. **Line 14** copies the image, and only then unmounts the live disk (`umount`). The copy was taken while the file system was still mounted, as a power cut would find it.
- **Lines 16, 18 and 20** run debugfs, dumpe2fs and logdump on the copy; `2>/dev/null` throws away their messages about their own versions, and the `grep -E` of line 20 keeps only the lines about blocks.
- **Line 22** keeps the second copy, and **line 24** mounts the first copy, which makes ext4 replay its journal. **Line 26** prints the file and unmounts the copy.
- **Lines 27 to 31** find the file's data block and read it from the copy kept before the replay; [Section 8.4](#sec-8-4) reads that output. **Lines 33 and 35** print the layout of group 0 and the root directory's block, the lines read above.

You do not need to run anything to follow this guide. To run it yourself, you need a Linux computer where you are the administrator: compile the program with `gcc -o mkfile mkfile.c` (gcc is a C compiler) and type `sudo bash c2_journal.sh` in the same folder.

### 7.12 <span class="lbl lbl-concept">Concept</span> The journal is reused in a circle, so a last step frees it {#sec-7-12 data-toc-label="7.12 [Concept] The journal is reused in a circle, so a last step frees it"}

What we have is a protocol with three steps that do real work: write the transaction to the journal, commit it, copy it home. [Section 7.4](#sec-7-4) listed a fourth, free, and so far nothing has shown why it is needed. Here is where the protocol breaks without it. The journal is a fixed region of the disk, set aside when the file system is made, and it never grows. Take a journal of 41 blocks. Its first block is the journal superblock, described below, and the other 40 hold transactions. Take transactions of 5 blocks each, like our append: TxB, the new inode, the new bitmap, the new data and TxE. Then the journal holds 40 / 5 = 8 transactions. Check: 1 + 8 × 5 = 41. If transactions only ever pile up, the ninth has nowhere to go. It cannot be written to the journal, so it cannot commit, and the file system can no longer change anything. A second cost grows on the way: recovery replays every committed transaction still in the journal, so the fuller the journal, the longer the boot after a crash. So we need a way to give journal space back.

The answer comes from one fact. Once a transaction has been checkpointed, all its blocks are at home. A crash now needs nothing from the journal copy, because the homes already hold the new contents. So its space in the journal can be reused. Two terms name how it is done.

- A **circular log** is a journal used over and over, as if its end were joined to its start: new transactions are written after the newest one, and after the last block of the journal, writing continues at the first block, over transactions that have been freed.
- The journal superblock, met in [Section 7.11](#sec-7-11), is the journal's own first block. It is one of the journal's blocks, but it never holds a transaction. It records which transactions are not yet freed, for example where the oldest one starts. It is not the file system's superblock, which describes the whole disk.

Free, the protocol's fourth step, is then simple: some time after a transaction is checkpointed, update the journal superblock so that it no longer counts that transaction. Its blocks become free space for later transactions. A transaction can never be freed before its checkpoint, since its journal copy may still be needed. So when the journal is full and its oldest transactions are not yet checkpointed, the file system checkpoints them first, then frees them, and a new transaction waits meanwhile; xv6's `begin_op()`, below, makes a new call wait in the same way. Figure 7.19 shows the journal with and without this step.

<figure markdown="1">
![Figure 7.19. A journal of 41 blocks: the journal superblock and room for 8 transactions of 5 blocks. a: five committed transactions, three places free. b: if nothing is ever freed, the journal fills, the ninth transaction cannot commit, and recovery would replay all eight. c: Tx1 to Tx3 have been checkpointed and freed, so Tx9 is written at the start again; the journal superblock now records Tx4 as the oldest. Our own drawing, after the idea of the figures in OSTEP Section 42.3.](figs/c2k_circular_log.svg){width=100%}
<figcaption markdown="1">Figure 7.19. A journal of 41 blocks: the journal superblock and room for 8 transactions of 5 blocks. a: five committed transactions, three places free. b: if nothing is ever freed, the journal fills, the ninth transaction cannot commit, and recovery would replay all eight. c: Tx1 to Tx3 have been checkpointed and freed, so Tx9 is written at the start again; the journal superblock now records Tx4 as the oldest. Our own drawing, after the idea of the figures in OSTEP Section 42.3.</figcaption>
</figure>

Work row c of the figure. Tx1 to Tx3 were checkpointed and then freed, which gives back 3 × 5 = 15 of the 40 blocks for transactions. That is room for 15 / 5 = 3 new transactions, so Tx9, Tx10 and Tx11 can follow without waiting. Check: 5 transactions still count (Tx4 to Tx8), taking 5 × 5 = 25 blocks, and 25 + 15 = 40. Recovery after a crash in row c starts where the journal superblock says, at Tx4, and does not even look at the freed space.

Both real systems of this chapter show the step. In the ext4 capture of [Section 7.11](#sec-7-11), journal block 0 was the journal superblock, and its line `Journal starts at block 1, transaction 2` is exactly this record: the oldest transaction that still counts starts at journal block 1. xv6 frees each transaction at once, inside `commit()`: line 201 sets `n` to 0 and line 202 writes the header ([Section 7.7](#sec-7-7)). Its header is its journal superblock, and since a freed log is empty, every xv6 transaction starts again at the first slot, block 3. So xv6 never needs to go round the circle. Its log holds one transaction at a time. Before a system call starts changing blocks, xv6's function `begin_op()` checks that the log has room for the most blocks that call may change (10, `MAXOPBLOCKS`), on top of what the calls already running may change; if not, the call waits until the current transaction is committed and freed (`log.c`, lines 128 to 143). Without that check, a transaction could outgrow the 30 slots of the log and could never commit.

The full protocol, with all four steps:

1. **Journal write**: write TxB and the blocks of the transaction to the journal; wait until they are on the disk.
2. **Journal commit**: write TxE; wait. The transaction is now committed.
3. **Checkpoint**: write the blocks to their homes.
4. **Free**: some time later, mark the transaction free in the journal superblock.

*The argument in one line:* why a fourth step? the journal has a fixed size, so without freeing it fills and no new transaction can commit → a checkpointed transaction is no longer needed → so its space can be given back.

This part settled why the protocol has a fourth step: freeing checkpointed transactions keeps a fixed journal from filling and keeps recovery short. It left open the cost of the whole protocol, which writes every block twice.

### 7.13 <span class="lbl lbl-check">Check yourself</span> What the third question settled {#sec-7-13 data-toc-label="7.13 [Check yourself] What the third question settled"}

!!! settled "Settled"

    Write the change to the journal, commit it with one small write, copy it home, then free its space. After a crash, replay only the committed transactions. xv6 does all of this; ext4 does it for its records.

!!! open "Still open"

    In this protocol every data block is written twice: once to the journal and once to its home. For a big file, that halves the speed of writing, since each byte takes two writes ([Section 8.1](#sec-8-1) works the numbers). And ext4 logged no data block in its capture; the next chapter explains why.

!!! able "You should now be able to"

    Say what a crash before the commit, and a crash after it, leaves after recovery.

Try the skill on xv6. A crash before the commit, that is, before `write_head()` writes the header: the header on the disk still says `n` = 0. Recovery's loop runs 0 times, nothing is copied, and the transaction vanishes whole. The disk is as it was before the system call, as in the run where `notes` did not exist. A crash after the commit, before the log is cleared: the header says `n` = 3. Recovery copies all 3 blocks home, even any that had already arrived, and the transaction survives whole, as in the run where `notes` existed. Either way, no half-done change is left.

The same test works on the textbook's model. A crash before TxE is on the disk: replay skips the transaction, and the append is lost, but the disk is consistent. A crash after TxE is on the disk: replay copies the new inode, the new bitmap and the new data home, and the append survives. The commit is the one dividing line in both systems.

## Chapter 8. How to journal without writing data twice {#chapter-8}

*The question this chapter answers: how can a journal avoid writing every data block twice?*

### 8.1 <span class="lbl lbl-problem">Problem</span> Data journaling writes every data block twice {#sec-8-1 data-toc-label="8.1 [Problem] Data journaling writes every data block twice"}

What we have is the protocol of [Chapter 7](#chapter-7), and it is safe. A change goes into the journal first, as one transaction: TxB, the new contents of every block the change touches, then TxE. Once TxE is on the disk, the transaction is committed, and replay repairs a crash at any later moment. The checkpoint then copies each block home, to its real place on the disk, and the free step gives the journal space back. For the append of [Chapter 5](#chapter-5), the transaction holds TxB, the new inode, the new bitmap, the new data and TxE.

So the new data is written twice: once into the journal, and once into block 4, its home. This way of journaling has a name. **Data journaling** puts every block of a change into the journal first, the file's own bytes included, and then writes each block home. Two words sort those blocks into two kinds.

- **Metadata** is the file system's own records: inodes, bitmaps, directories and the superblock.
- **User data**, or just data, is the bytes that programs put into files, such as the text of `diary.txt`.

For one small append, the second copy costs little. Where it breaks is a big file. Say a program copies a video of 400 MB onto the disk. Work it out on the model disk of [Section 4.3](class-1.md#sec-4-3): positioning takes 8 ms, and the transfer rate is 100 MB/s. (That is a speed model, not the tiny model disk of [Chapter 5](#chapter-5).) Figure 8.1 shows the result to scale.

<figure markdown="1">
![Figure 8.1. Copying a 400 MB video on the model disk of Section 4.3 (100 MB/s, positioning 8 ms). Written once, it takes 4 s. With data journaling every byte goes to the journal and then home: 8 s, half the peak. If the arm switches between the journal and the home blocks after every 4 MB, the 200 switches add 1.6 s more. Following textbook section 42.3.](figs/c2o_double_write.svg){width=100%}
<figcaption markdown="1">Figure 8.1. Copying a 400 MB video on the model disk of [Section 4.3](class-1.md#sec-4-3) (100 MB/s, positioning 8 ms). Written once, it takes 4 s. With data journaling every byte goes to the journal and then home: 8 s, half the peak. If the arm switches between the journal and the home blocks after every 4 MB, the 200 switches add 1.6 s more. Following textbook section 42.3.</figcaption>
</figure>

1. **Written once,** 400 MB at 100 MB/s takes 400 / 100 = 4 s. That is the peak.
2. **Written twice,** 400 MB into the journal and 400 MB home make 800 MB, which takes 800 / 100 = 8 s. The program sees 400 MB stored in 8 s: 400 / 8 = 50 MB/s, half of the peak. Check it a second way: every byte costs two writes, so the speed halves, and 100 / 2 = 50 MB/s.
3. **With the trips in between.** The journal and the video's home blocks are different regions of the disk. Each switch between them costs a positioning of 8 ms: a seek (the arm's move to another track) plus the wait for the block to turn under the head (Part 0). Suppose the file system switches after every 4 MB. That size is an assumption for the example, like the chunk size of FFS in [Section 4.2](class-1.md#sec-4-2). Each piece costs 2 switches: the arm moves from the journal to the piece's home blocks, and then back to the journal for the next piece. Then 400 / 4 = 100 pieces, 2 switches each, so 200 × 8 ms = 1.6 s. The copy takes 8 + 1.6 = 9.6 s, and 400 / 9.6 ≈ 41.7 MB/s. Check: 41.7 × 9.6 ≈ 400 MB. The answer changes little with the size of the pieces. With 40 MB pieces there are 400 / 40 = 10 pieces, so 10 × 2 × 8 ms = 0.16 s, and the copy takes 8 + 0.16 = 8.16 s.

Almost all of that writing is data. The video is 400 × 1,024 / 4 = 102,400 blocks of data. Its metadata is 1 inode block, about 4 bitmap blocks (102,400 bits, at 32,768 bits per 4 KB block, [Section 2.4](class-1.md#sec-2-4): 102,400 / 32,768 = 3.125, so 3 full bitmap blocks and part of a fourth, which is still a whole block to write) and about 100 indirect blocks (1,024 block numbers each, Part 0): about 105 blocks in all. So data is 102,400 / 102,505 ≈ 99.9% of the blocks, and the doubled writing is almost all doubled data.

So we need two things at once.

1. The file system's own records kept consistent after a crash, as the journal keeps them now.
2. User data written only once.

Writing each block twice costs time on any disk, a hard disk drive or an SSD. The seeks of item 3 are moves of the arm, so they cost time only on a hard disk drive.

This part settled what data journaling costs: twice the writes, so half the peak for a big copy, plus trips of the arm. It left open whether the data can stay out of the journal without losing safety.

### 8.2 <span class="lbl lbl-problem">Problem</span> Leave the data out of the journal: when should it be written? {#sec-8-2 data-toc-label="8.2 [Problem] Leave the data out of the journal: when should it be written?"}

What we have is the finding of [Section 8.1](#sec-8-1): the journal's extra writing is almost all user data. The obvious fix is to log only the metadata. For the append, the journal then holds four blocks: TxB, the new inode, the new bitmap and TxE. The new data goes straight home into block 4, once.

That raises a question the old protocol never had: at which step should block 4 be written? Trace the natural answer on the tiny model disk of [Chapter 5](#chapter-5). As a reminder, `diary.txt` is inode 6, which points to block 3. In the data bitmap, bit 3 is set and bit 4 is clear. Block 4 is free and still holds old bytes from whatever used it before. The natural answer is to write the data after the commit, along with the checkpoint, since that is when blocks go home. That gives try 1.

1. **Journal metadata write:** TxB, the new inode and the new bitmap into the journal; wait.
2. **Journal commit:** TxE into the journal; wait. The transaction is committed.
3. **Data write:** the new data into block 4.
4. **Checkpoint metadata:** the new inode and the new bitmap home.
5. **Free:** later, give the journal space back.

Now crash it at every moment. After a crash, replay copies home every transaction that has its TxE and skips the others ([Section 7.6](#sec-7-6)).

| moment | what is on the disk | a crash now, after recovery |
|---|---|---|
| 1. step 1 sent | TxB, the new inode and the new bitmap on their way to the journal; every home block old | no TxE: skipped; `diary.txt` is as before |
| 2. step 1 done | all three in the journal; no TxE | skipped; the append is lost, nothing is broken |
| 3. step 2 done | TxE in the journal: committed; block 4 still holds old bytes | the new inode and the new bitmap are replayed home; inode 6 points at block 4's old bytes: **the file reads garbage** |
| 4. step 3 done | block 4 holds the new data | replayed; block 4 is already right; the append survives |
| 5. step 4 part way | the new inode home, the new bitmap not yet | both replayed again; the append survives |
| 6. step 5 done | everything home; the transaction freed | nothing to replay; the append survives |

<figure markdown="1">
![Figure 8.2. Try 1, the data written after the commit, crashed at moment 3. Top: the journal holds a committed transaction without the data. Middle: at the crash, the homes are all old, and block 4 still holds old bytes. Bottom: after replay, inode 6 (new) and the data bitmap (new) agree, and the inode points at old bytes. Our own model disk, following textbook section 42.3.](figs/c2o_data_after.svg){width=100%}
<figcaption markdown="1">Figure 8.2. Try 1, the data written after the commit, crashed at moment 3. Top: the journal holds a committed transaction without the data. Middle: at the crash, the homes are all old, and block 4 still holds old bytes. Bottom: after replay, inode 6 (new) and the data bitmap (new) agree, and the inode points at old bytes. Our own model disk, following textbook section 42.3.</figcaption>
</figure>

Figure 8.2 draws moment 3. The commit is on the disk, so recovery trusts the transaction and copies its two blocks home. Inode 6 now says the file's second block is block 4, and the bitmap says block 4 is in use. The two records agree. But block 4 was never written, so it holds **garbage**, in the sense of [Chapter 5](#chapter-5): old bytes the file now claims as its own. Replay cannot repair this, because block 4 is not in the journal. And nothing warns anyone: the records agree, so even fsck would find nothing ([Section 6.2](#sec-6-2)). The journal's own replay has produced the case "the new inode and the new bitmap" of [Section 5.4](#sec-5-4).

Check the table a second way. A moment is bad when TxE is on the disk while block 4 still holds old bytes. Moments 1 and 2 have no TxE, and at moments 4 to 6 block 4 is already written. Only moment 3 has both, as the table found.

*The argument in one line:* why does the order matter? the new inode is a pointer to block 4 → a pointer in the journal counts only once its transaction is committed → if the commit reaches the disk before block 4 does → a crash then is replayed into a pointer at old bytes → and replay cannot repair it, because block 4 is not in the journal.

This part settled that leaving the data out of the journal is not enough on its own: written after the commit, the data leaves a moment when a committed pointer meets garbage. It left open the order that closes that moment.

### 8.3 <span class="lbl lbl-concept">Concept</span> Write the data first, then commit the metadata {#sec-8-3 data-toc-label="8.3 [Concept] Write the data first, then commit the metadata"}

What we have is a journal of metadata only, and try 1, which broke at moment 3: the commit made the new inode's pointer count while block 4 still held old bytes. So we need the opposite order. Block 4 must be on the disk before the commit, so that a pointer can only be replayed once the block it points to is right.

**Ordered journaling**, also called **metadata journaling**, puts only metadata into the journal and writes the data home before the commit. It is the protocol the textbook describes for Linux ext3. Its five steps:

1. **Data write:** the new data into block 4.
2. **Journal metadata write:** TxB, the new inode and the new bitmap into the journal.
3. **Journal commit:** TxE, only after steps 1 and 2 are both on the disk; wait. The transaction is committed.
4. **Checkpoint metadata:** the new inode and the new bitmap home.
5. **Free:** later, mark the transaction free in the journal superblock ([Section 7.12](#sec-7-12)).

Steps 1 and 2 may run at the same time, and the disk may finish their blocks in any order ([Section 7.3](#sec-7-3)). The one rule is that both are finished before step 3 is sent. Figure 8.3 draws that rule as a line nothing may cross.

<figure markdown="1">
![Figure 8.3. Ordered journaling for the append, with time running to the right. The data write and the journal metadata write may run side by side; TxE is sent only after both are on the disk (the dashed line). Then the metadata goes home and the space is freed. Our own drawing, after the idea of OSTEP Figure 42.2.](figs/c2o_data_first.svg){width=100%}
<figcaption markdown="1">Figure 8.3. Ordered journaling for the append, with time running to the right. The data write and the journal metadata write may run side by side; TxE is sent only after both are on the disk (the dashed line). Then the metadata goes home and the space is freed. Our own drawing, after the idea of OSTEP Figure 42.2.</figcaption>
</figure>

<!-- anim:w13ordered:start -->
Step through both orders yourself: writing the data after the commit, with a crash between TxE and the data, and ordered journaling, which writes the data first, with what a crash at each step would leave.

<div class="anim" data-anim="w13ordered" markdown="0"></div>
<!-- anim:w13ordered:end -->


Behind the order is one rule, which the textbook places at the core of crash consistency: "write the pointed-to object before the object that points to it" (Section 42.3). Here the pointed-to object is block 4, and the object that points to it is the new inode.

Now crash it at every moment, as before.

| moment | what is on the disk | a crash now, after recovery |
|---|---|---|
| 1. steps 1 and 2 sent | the new data on its way to block 4; TxB, the new inode and the new bitmap on their way to the journal | no TxE: skipped. Block 4 may hold the new data, but nothing points to it and bit 4 is clear: the append is lost, nothing is broken |
| 2. steps 1 and 2 done | block 4 holds the new data; three blocks in the journal; no TxE | skipped; the same |
| 3. step 3 done | TxE in the journal: committed | the new inode and the new bitmap are replayed home; inode 6 points at block 4, which holds the new data: the append survives |
| 4. step 4 part way | the new inode home, the new bitmap not yet | both replayed again; the append survives |
| 5. step 5 done | everything home; the transaction freed | nothing to replay; the append survives |

At moments 1 and 2, the new data may sit in block 4 with nothing pointing to it. That is the case "only the new data" of [Section 5.3](#sec-5-3): the append is lost, but every record agrees.

Check it as [Section 8.2](#sec-8-2) checked try 1. TxE is sent only after step 1 is finished, so whenever TxE is on the disk, block 4 already holds the new data. No moment is bad. Count the writes too: 1 data write, 4 journal blocks and 2 checkpoint writes make 7. Data journaling made 5 journal blocks and 3 home writes, 8. Check: 8 − 7 = 1, exactly the journal copy of the new data.

*The argument in one line:* why data first? the new inode in the journal points to block 4 → block 4 already holds the new data when the commit is written → so a replayed pointer never meets garbage.

This part settled ordered journaling: the data is written once, and a committed pointer never points at data that was not yet written ([Extra 4](#extra-4) shows one more trap, when a freed block is reused). It left open whether a real file system works this way.

### 8.4 <span class="lbl lbl-machine">Real machine</span> ext4 ran in ordered mode: the data went home, not into the journal {#sec-8-4 data-toc-label="8.4 [Real machine] ext4 ran in ordered mode: the data went home, not into the journal"}

So far ordered journaling is a protocol on paper. A real file system could log the data after all, or write it whenever it liked. [Section 7.11](#sec-7-11) left a clue: ext4's journal held one committed transaction of 6 metadata blocks, and yet after the replay the new file read `hello`. To know where `hello` came from, we need three facts from the same capture, `c2_journal.out`: which mode ext4 ran in, whether the data was in the journal, and whether the data was home before any replay.

As a reminder of [Section 7.11](#sec-7-11): `j.img` is a disk image holding a fresh ext4 file system. The program `mkfile` created `notes.txt`, wrote `hello` into it, and called `fsync()`, which waits until the file's changes are on the disk. Right after that, `cp` copied the image to `crash.img`, the disk at the moment of a power cut.

**The mode.** The capture begins by mounting the disk.

```text
$ mount -o loop j.img /mnt; dmesg | tail -1
EXT4-fs (loop1): mounted filesystem b30970e9-c234-4cd4-909f-584ac930adba r/w with ordered data mode. Quota mode: none.
```

- `mount` starts using a disk's file system (Part 0); here it attaches `j.img` so that its top directory appears as the folder `/mnt`. In `-o loop`, `-o` gives an option, and `loop` lets a file act as a disk ([Section 2.4](class-1.md#sec-2-4)).
- `;` runs one command, then the next. `dmesg` prints the kernel's latest messages, such as a note that a disk was mounted. `|`, the pipe, sends what `dmesg` prints into `tail -1`, which keeps only the last line.
- In the kernel's line, `EXT4-fs` says the message comes from Linux's ext4 code, and `(loop1)` is the name Linux gave to `j.img` acting as a disk. After `mounted filesystem` comes a random identity number that tells this file system apart from others. `r/w` means read and write. `Quota mode: none` means no limit is set on how much space each user may take.
- `with ordered data mode` is ext4's name for ordered journaling ([Section 8.3](#sec-8-3)). The script asked for no mode, so this is ext4's default.

**The journal.** [Section 7.11](#sec-7-11) read these lines; here they answer one question.

```text
Found expected sequence 2, type 1 (descriptor block) at block 1
Dumping descriptor block, sequence 2, at block 1:
  FS block 25 logged at journal block 2 (flags 0x0)
  FS block 1 logged at journal block 3 (flags 0x2)
  FS block 41 logged at journal block 4 (flags 0x2)
  FS block 10 logged at journal block 5 (flags 0x2)
  FS block 0 logged at journal block 6 (flags 0x2)
  FS block 9 logged at journal block 7 (flags 0xa)
Found expected sequence 2, type 2 (commit block) at block 8
```

The transaction is a descriptor block at journal block 1 (ext4's TxB), six logged blocks at journal blocks 2 to 7, and a commit block at journal block 8 (ext4's TxE). Check: 1 + 6 + 1 = 8 blocks. The last lines of the capture name the six homes: 0 the superblock, 1 the group descriptors ([Section 2.4](class-1.md#sec-2-4)), 9 the block bitmap, 25 the inode bitmap, 41 the first block of the inode table, 10 the root directory. All six are metadata. No data block was logged.

**The data.** Two more commands find the file's data and look at it in a copy made before any replay.

```text
$ cp crash.img crash_before.img     (a second copy, kept before the replay)
...
$ debugfs -R "blocks /notes.txt" crash.img      (where the bytes live)
2065
$ dd if=crash_before.img bs=4096 skip=2065 count=1 | head -c 6  (in the copy, before the replay)
hello
```

- The first line kept `crash_before.img`, a second copy, before the mount replayed `crash.img`.
- `debugfs` reads an ext disk directly ([Section 6.3](#sec-6-3)); `-R` runs one command in it. `blocks /notes.txt` lists the blocks that hold the file's data: one block, 2065. It ran on `crash.img` after the replay, when the file's inode was home.
- `dd` copies bytes. `if=crash_before.img` names the input file. `bs=4096` makes it count in pieces of 4,096 bytes, this disk's block size. `skip=2065` skips the first 2,065 pieces; blocks are numbered from 0, so the next piece is block 2065. `count=1` copies one piece. With no output file named, `dd` prints what it reads.
- `head -c 6` keeps the first 6 bytes: `h`, `e`, `l`, `l`, `o` and an end-of-line mark, which is what `mkfile` wrote.

Check where `dd` read: 2,065 × 4,096 = 8,458,240 bytes from the start of the image, the start of block 2065.

So in the disk as it was at the power cut, block 2065 already held `hello`. The journal had no copy of block 2065, so the replay did not put it there, and could not have. The data went home once, and never into the journal.

Whether it went home before the commit, the copy alone cannot say. It was taken after `fsync()` returned, and by then both the data and the commit block were on the disk. Writeback mode, a third mode that [Section 8.5](#sec-8-5) describes (it logs only metadata and lets the data go home at any time), would leave exactly the same picture with the same `fsync()`. The order comes from the mount line: ext4 said it runs "with ordered data mode", and in that mode the data is written home before the commit, step 1 of [Section 8.3](#sec-8-3). So the capture shows where the data went (home, not the journal), and the mount line tells us when. Figure 8.4 puts the facts side by side.

<figure markdown="1">
![Figure 8.4. The ext4 disk at the power cut, drawn from c2_journal.out. The journal holds one committed transaction: a descriptor block, six blocks of metadata, a commit block. The file's data block, 2065, is not in it: it is already home and holds hello (in ordered mode, as the mount line says, it went home before the commit). The root directory's home block, 10, does not list notes.txt yet.](figs/c2o_ext4_ordered.svg){width=100%}
<figcaption markdown="1">Figure 8.4. The ext4 disk at the power cut, drawn from c2_journal.out. The journal holds one committed transaction: a descriptor block, six blocks of metadata, a commit block. The file's data block, 2065, is not in it: it is already home and holds hello (in ordered mode, as the mount line says, it went home before the commit). The root directory's home block, 10, does not list notes.txt yet.</figcaption>
</figure>

The figure also shows where in the protocol the power cut fell. The data was home, the transaction was committed, and the root directory's new block was only in the journal: [Section 7.11](#sec-7-11) found no `notes.txt` in the root directory's home block. Given ordered mode, the disk was at least at moment 3 of the table in [Section 8.3](#sec-8-3): committed, with the data home. Whether the checkpoint had begun (moment 4), the capture cannot tell, since it inspected only one home block, and that one was not yet written. Either way, the replay finished the job.

*The argument in one line:* why was hello already home? `fsync()` waits until the file's data and its committed transaction are on the disk → the copy was taken after `fsync()` returned → so hello was home → the transaction in the journal logged six blocks, all metadata, none of them block 2065 → so no copy of hello was in the journal | why before the commit? the mount line says ordered data mode → in that mode the data is written before the commit.

This part settled that ext4, by default, journals only metadata and writes the data home once; the mount line, not the copy, says that it does so before the commit. It left open when another mode would be the better choice.

### 8.5 <span class="lbl lbl-concept">Concept</span> Which journaling mode: two questions in order {#sec-8-5 data-toc-label="8.5 [Concept] Which journaling mode: two questions in order"}

What we have are two ways to journal: data journaling ([Section 8.1](#sec-8-1)) and ordered journaling ([Section 8.3](#sec-8-3)). ext3 and ext4 offer a third. **Writeback mode**, also called unordered mode, logs only metadata, and the data may reach the disk at any time, before or after the commit. All three keep the metadata consistent after a crash. They differ in what they promise for data.

Where it breaks is that no one mode suits every program. Data journaling is slow for big writes. Writeback allows the order of try 1, so it can leave garbage ([Section 8.2](#sec-8-2)). And ordered journaling has a limit of its own. Say a program rewrites both blocks of `diary.txt`, 3 and 4, in place. No pointer changes, and in ordered mode the new bytes go straight home, outside any transaction. A crash between the two writes leaves block 3 new and block 4 old, a mix that no replay can fix. Under data journaling, both blocks go through the journal, so if the file system puts both writes in the same transaction, a crash leaves both new or both old. A program usually gets that by writing both blocks with one `write()` call; [Section 7.10](#sec-7-10) showed that two separate system calls may become two transactions.

So we need a way to choose. Ask two questions in order, as Figure 8.5 draws them. A "yes" decides; two "no" answers lead to the usual default.

<figure markdown="1">
![Figure 8.5. Choosing a journaling mode: two questions asked in order. A "yes" decides; two "no" answers lead to ordered journaling, the usual default. All three modes keep the metadata consistent; they differ in what they promise for user data.](figs/c2o_three_modes.svg){width=100%}
<figcaption markdown="1">Figure 8.5. Choosing a journaling mode: two questions asked in order. A "yes" decides; two "no" answers lead to ordered journaling, the usual default. All three modes keep the metadata consistent; they differ in what they promise for user data.</figcaption>
</figure>

1. **Does the program keep its own log, and repair its own files from it after a crash?** If yes, use writeback. The file system need not protect the program's data, because the program does that itself. PostgreSQL, a widely used database program, names this mode for its data files ([Extra 7](#extra-7)). The file system still journals its own metadata.
2. **If not, must several data blocks that the program rewrites in place change together, all new or all old?** If yes, use data journaling: the safest mode, and the slowest for big writes. It keeps the blocks together only when the file system puts them in one transaction. Writing them with one `write()` call usually does that, but it is not a promise ([Section 7.10](#sec-7-10) showed two system calls becoming two transactions).
3. **If not** (no log of its own, and no blocks that must change together), use ordered journaling, the usual default and the mode ext4 used in [Section 8.4](#sec-8-4). A file never points at garbage after a crash, given the revoke records of [Extra 4](#extra-4), which ext3 and ext4 keep; and the data is written once.

On Linux the mode is a mount option: `data=journal`, `data=ordered` or `data=writeback`. Count what each writes for the append of [Chapter 5](#chapter-5).

| mode | journal blocks | home writes | in all | the new data is written |
|---|---|---|---|---|
| data journaling | 5: TxB, the new inode, the new bitmap, the new data, TxE | 3 | 8 | in the transaction, then home |
| ordered | 4: TxB, the new inode, the new bitmap, TxE | 3 | 7 | home, before the commit |
| writeback | 4 | 3 | 7 | home, at any time |

Check: data journaling writes 8 − 7 = 1 block more, the journal copy of the new data; for the 400 MB video of [Section 8.1](#sec-8-1), that difference is 102,400 blocks. Ordered and writeback write the same blocks. They differ only in the wait: ordered holds TxE back until the data is home, so a commit can take a little longer.

*The argument in one line:* why is ordered the usual choice? it writes each data block once, the same blocks as writeback → so it costs about what writeback costs | it writes the data home before the commit → so a committed pointer never meets garbage, which writeback cannot promise.

This part settled how to choose among the three modes, and why ordered is the default. The next part checks what the fourth question settled.

### 8.6 <span class="lbl lbl-check">Check yourself</span> What the fourth question settled {#sec-8-6 data-toc-label="8.6 [Check yourself] What the fourth question settled"}

!!! settled "Settled"

    Ordered journaling logs only the metadata and writes the data home before the commit. A pointer in a committed transaction never points at data that was not yet written, and the data is written once. A freed block given to a new file needs one more guard, the revoke record of [Extra 4](#extra-4).

!!! open "Still open"

    Other ways remain: careful ordering of every write, and never writing in place at all (the next class). Strong promises for user data are still being worked out.

!!! able "You should now be able to"

    Write the five steps of ordered journaling in order, and say why step 1 comes before step 3.

Try it on a second append: `diary.txt` grows by one more block, and the file system picks free block 7 (as in [Section 7.6](#sec-7-6); any free block would do). Step 1 writes the new bytes into block 7. Step 2 logs TxB, inode 6 with a third pointer (to block 7) and a size of 3 blocks, and the data bitmap with bit 7 set. Step 3 writes TxE, once steps 1 and 2 are on the disk. Step 4 copies inode 6 and the bitmap home, and step 5 frees the space. Step 1 must come before step 3 because the commit makes the new pointer count. If TxE reached the disk before block 7, a crash between them would be replayed into an inode that points at old bytes, and no check would notice.

## <span class="lbl lbl-summary">Summary</span> What the second class settled {#summary-2 data-toc-label="[Summary] What the second class settled"}

The four questions of this class, with their answers. As in the first class, each answer fixed one thing and brought a cost, and the cost was the next question.

1. **What can a crash do to the disk in the middle of one update?** One small append changes three blocks: the new inode, the new bitmap and the new data. The disk writes them one at a time, and a crash can fall between any two, so any mix may survive. Of the 6 partial mixes, four leave the inode and the bitmap disagreeing: two of those leak a block that is never used again, one leaves a file that reads garbage, and one leaves a block that may be given away twice. The other two leave the records agreeing: one simply loses the new data, and the other leaves a file that reads garbage, which no check of the records can see. What it found: the crash-consistency problem, moving the disk from one consistent state to the next all at once, despite crashes.
2. **How did early systems repair the damage, and why is that too slow?** fsck checks every structure against the others, trusts the inodes, and rebuilds the bitmaps from them. Problem solved: the metadata agrees again after any crash. The cost: fsck reads every structure, so its time grows with the disk, not with the change; on the 1 GB disk of [Section 2.4](class-1.md#sec-2-4) it reads 4,096 blocks of inode tables to check 3 changed blocks. And it cannot see garbage behind records that agree.
3. **How does a journal make an update safe?** Write the change into the journal as a transaction, commit it with TxE only after the rest is on the disk, checkpoint it home, then free the space. After a crash, replay only committed transactions (redo logging). Problem solved: recovery reads only the journal, and a crash at any moment leaves the old version or the new, never a mix; xv6 and ext4 both follow this protocol. The cost: the journal as [Chapter 7](#chapter-7) built it, data journaling, logs every changed block, data included, as xv6 does, so every block is written twice and a big copy runs at about half the peak. ext4 in its default mode logs only its records ([Chapter 8](#chapter-8)).
4. **How can a journal avoid writing every data block twice?** Ordered journaling: log only the metadata, and write the data home before the commit, so that the pointed-to object is written before the object that points to it. Problem solved: data is written once, and a committed pointer never meets data that was not yet written (with [Extra 4](#extra-4)'s revoke records for reused blocks); ext4 runs this way by default. The cost: weaker promises for data. The data is not in the transaction, so an overwrite in place can be left half done.

The first class asked where blocks should go for speed. FFS keeps related things in one group, so a hard disk's arm makes short trips, at the cost of more structures to keep. This class kept those structures correct when the power fails.

Words of this class: persist, crash, consistent, inconsistent, garbage, space leak, crash-consistency problem, fsck, lost+found, journal, write-ahead logging, transaction, TxB, TxE, commit, checkpoint, replay, redo logging, journal superblock, circular log, metadata, data journaling, ordered journaling, writeback mode.

Everything in this class changed blocks in place, and paid for safety with a second write. The next class looks at file systems that never overwrite a block in place, and at flash drives (SSDs, solid-state drives). Its reading is OSTEP chapters 43 and 44.

## Going deeper (optional) {#extras-2}

These four parts go past what the second class needs. Each is tagged with the question it deepens: Q3 is how a journal makes an update safe ([Chapter 7](#chapter-7)), and Q4 is how a journal avoids writing every data block twice ([Chapter 8](#chapter-8)). [Extra 4](#extra-4) is a trap that ordered journaling sets for itself when a block is deleted and reused. [Extra 5](#extra-5) is about the disk, which may change the order the journal depends on. [Extra 6](#extra-6) gives three other answers to the crux of [Section 5.1](#sec-5-1), and [Extra 7](#extra-7) shows the journal's idea in databases. Read any of them on its own.

### Extra 4 <span class="lbl lbl-deeper">Deeper, Q4</span> Deleting and reusing a block is the hard case {#extra-4 data-toc-label="Extra 4 [Deeper, Q4] Deleting and reusing a block is the hard case"}

Ordered journaling ([Section 8.3](#sec-8-3)) treats two kinds of blocks in two ways. Metadata goes through the journal; a file's data goes straight home. A directory counts as metadata, since its blocks hold names with inode numbers ([Section 0.3](index.md#sec-0-3)). So a directory's blocks are logged, and a file's data blocks are not. That works until one block plays both parts, one after the other: a directory is deleted, and its block is given to a new file.

1. A directory `drafts` keeps its list of names in block 700. The user creates a file inside it, which changes block 700, so transaction 1 logs TxB, the inode of `drafts`, the new contents of block 700, and TxE.
2. The user deletes that file. That is transaction 2. It removes the name from `drafts`, so it logs block 700 once more: another old list of names, now without the file.
3. The user deletes `drafts` itself. That is transaction 3. It logs the inode of `drafts` and the bitmaps, and block 700 is free again. A freed block's contents no longer matter, so block 700 itself is not logged this time.
4. The user creates `photo.jpg`, and the file system gives it block 700. Transaction 4 logs TxB, the inode of `photo.jpg` (pointing to block 700), the data bitmap with the bit for block 700 set to 1 again, and TxE. (Other blocks change too, such as the folder that holds the new name; they play no part here.) The photo's bytes are data, so they go straight home into block 700.
5. The power fails while all four transactions are still in the journal.

At the next start, recovery replays every committed transaction in order ([Section 7.6](#sec-7-6)). Transaction 1 copies `drafts`'s old list of names into block 700, on top of the photo, and transaction 2 copies its own old list over it again. Transaction 3 copies the inode of `drafts` and the bitmaps, which mark block 700 free. Transaction 4 copies the inode of `photo.jpg` home, still pointing to block 700, and its data bitmap, which marks block 700 in use again. So the records agree with each other, and fsck would find nothing wrong ([Section 6.2](#sec-6-2)). But no copy of the photo is in the journal, so nothing puts it back: `photo.jpg` now holds an old directory's names. Figure E4.1 draws it.

<figure markdown="1">
![Figure E4.1. Top: the journal holds transaction 1 (with drafts's directory block, bound for block 700) and transaction 4 (photo.jpg's inode, pointing at block 700, and the data bitmap marking block 700 in use); transactions 2 and 3, the two deletes, are there too but not drawn. The photo's bytes went straight into block 700. After replay, block 700 holds drafts's old list of names. Bottom: with a revoke record for block 700 in the journal, replay skips the earlier copies of block 700, and the photo stays. Following textbook section 42.3.](figs/x2_block_reuse.svg){width=100%}
<figcaption markdown="1">Figure E4.1. Top: the journal holds transaction 1 (with drafts's directory block, bound for block 700) and transaction 4 (photo.jpg's inode, pointing at block 700, and the data bitmap marking block 700 in use); transactions 2 and 3, the two deletes, are there too but not drawn. The photo's bytes went straight into block 700. After replay, block 700 holds drafts's old list of names. Bottom: with a revoke record for block 700 in the journal, replay skips the earlier copies of block 700, and the photo stays. Following textbook section 42.3.</figcaption>
</figure>

Check it a second way, with data journaling. There, the photo's bytes would sit in transaction 4, and replay, going in order, would write them into block 700 after the copies of transactions 1 and 2. The photo would survive. So the trap comes from the data that skips the journal. The textbook quotes Stephen Tweedie, one of the main developers of ext3: "Everything to do with delete is hairy." (Section 42.3.)

ext3's fix is a **revoke record**: a note in the journal that a block must not be replayed from the transactions before it. Deleting `drafts`, transaction 3, writes one for block 700. Recovery first scans the journal for revoke records, then replays, skipping the copies of block 700 in transactions 1 and 2, so the photo stays. The textbook names a simpler fix too: never give out a freed block again until its delete has left the journal.

*The argument in one line:* why does replay overwrite the photo? the journal still holds `drafts`'s old block → recovery replays everything committed → and the photo's data never went through the journal → so the old list of names lands on top of the photo.

This Extra settled why deleting is the hard case for ordered journaling, and how a revoke record fixes it.

### Extra 5 <span class="lbl lbl-deeper">Deeper, Q3</span> A disk's own write cache can break the order {#extra-5 data-toc-label="Extra 5 [Deeper, Q3] A disk's own write cache can break the order"}

The protocol of [Section 7.4](#sec-7-4) rests on waiting: write TxB and the blocks, wait until the disk reports them written, and only then send TxE. That assumes "written" means on the platter, where it survives a power failure.

Where that breaks is a disk with memory of its own. A **write cache** is memory inside the disk that holds blocks on their way to the platter. With it turned on, a disk may report a write done as soon as the block is in its cache (the textbook calls this **immediate reporting**). It then moves blocks to the platter in whatever order is fastest, and its cache forgets everything when the power fails. Trace the append:

1. The file system sends TxB, the new inode, the new bitmap and the new data to the journal. All four land in the cache and are reported done.
2. Trusting that, the file system sends TxE. It lands in the cache and is reported done.
3. TxE reaches the platter first. The power fails, and the cache is lost.

That is the fake commit of [Section 7.3](#sec-7-3) again: the transaction looks complete, and replay copies old bytes from the journal's slots into their homes. Figure E5.1 draws both orders.

<figure markdown="1">
![Figure E5.1. Left: with a write cache, every write is reported done when it reaches the disk's memory, and the disk may put TxE on the platter before the blocks it vouches for. Right: a write barrier between the journal blocks and TxE makes everything sent before it reach the platter before anything sent after it. Following the aside in textbook section 42.3.](figs/x2_write_cache.svg){width=100%}
<figcaption markdown="1">Figure E5.1. Left: with a write cache, every write is reported done when it reaches the disk's memory, and the disk may put TxE on the platter before the blocks it vouches for. Right: a write barrier between the journal blocks and TxE makes everything sent before it reach the platter before anything sent after it. Following the aside in textbook section 42.3.</figcaption>
</figure>

One fix is to turn the write cache off, which is slow. The other is a **write barrier**: a request that, once complete, guarantees every write sent before it is on the disk before any write sent after it. Sent between the journal blocks and TxE, it stops TxE from overtaking them. But a barrier helps only if the disk obeys it, and research found disks that ignore barriers to seem faster. The textbook sums it up with a saying of the computer scientist William Kahan: "the fast almost always beats out the slow, even if the fast is wrong" (Section 42.3).

*The argument in one line:* why does the journal need barriers? TxE must reach the disk after the blocks it vouches for → a disk cache may reorder writes → a barrier forces the order back.

This Extra settled that the journal's order must hold all the way to the platter, and that a barrier enforces it.

### Extra 6 <span class="lbl lbl-deeper">Deeper, Q3</span> Other ways: careful ordering, copy-on-write, back pointers {#extra-6 data-toc-label="Extra 6 [Deeper, Q3] Other ways: careful ordering, copy-on-write, back pointers"}

This class gave two answers to the crux of [Section 5.1](#sec-5-1): fsck repairs the damage afterwards ([Chapter 6](#chapter-6)), and the journal writes a note first ([Chapter 7](#chapter-7)). The textbook describes three more (Section 42.4), each applied here to the append of [Chapter 5](#chapter-5). (It also mentions, in a few lines, a fourth idea from its authors' research, optimistic crash consistency, which makes a journal wait less often by checking the transaction with a checksum.)

1. **Soft updates**, by Gregory Ganger and Yale Patt, orders every write so the disk is never inconsistent. It writes block 4's new data before the new inode that points to it, the rule of [Section 8.3](#sec-8-3), with similar rules for every pair of structures. Its price is complexity: it must know every structure in detail, while a journal copies blocks without looking inside them.
2. **Copy-on-write** never overwrites a block in place. It writes the new data, a new copy of inode 6 and a new bitmap into unused blocks, then switches one **root pointer**, the pointer from which every structure is found, to the new versions. A crash before the switch leaves the old file whole. ZFS, a file system first built at Sun Microsystems, works this way, and so does the file system of the next class.
3. **Back pointers** put no order on the writes. Every block names its owner: block 4 would carry "I belong to inode 6". On a read, the file system checks that the pointer and the back pointer match; if not, the read returns an error, not garbage. The textbook's authors developed it at the University of Wisconsin.

Figure E6.1 draws the three.

<figure markdown="1">
![Figure E6.1. Three other answers, on the append. Left, soft updates: block 4 is written before the new inode. Middle, copy-on-write: new copies go to unused blocks, and one switch of the root pointer makes them current. Right, back pointers: block 4 names its owner, so an inode pointing at a block that does not name it back is caught. Following textbook section 42.4.](figs/x2_other_ways.svg){width=100%}
<figcaption markdown="1">Figure E6.1. Three other answers, on the append. Left, soft updates: block 4 is written before the new inode. Middle, copy-on-write: new copies go to unused blocks, and one switch of the root pointer makes them current. Right, back pointers: block 4 names its owner, so an inode pointing at a block that does not name it back is caught. Following textbook section 42.4.</figcaption>
</figure>

Check them on one crash, the case "only the new inode" of [Section 5.3](#sec-5-3).

| approach | only the new inode reached the disk | its price |
|---|---|---|
| soft updates | cannot happen: the inode is written after block 4 | must know every structure |
| copy-on-write | the new inode is in an unused block the root does not lead to yet, so the old file is read | old versions must be cleaned up later |
| back pointers | block 4 does not name inode 6, so the read is refused | an extra field in every block, checked on every read |
| journaling | the inode goes home only after a commit, and replay finishes the job | the journal's extra writes |

*The argument in one line:* why are there several answers? the crux can be met by repairing afterwards, by writing a note first, by ordering every write, by never overwriting, or by checking pointers both ways → each trades speed, complexity and safety differently.

This Extra settled that the journal is one answer among several; the next class takes up copy-on-write in full.

### Extra 7 <span class="lbl lbl-deeper">Deeper, Q3</span> Databases write ahead too {#extra-7 data-toc-label="Extra 7 [Deeper, Q3] Databases write ahead too"}

A **database** is a program that keeps large sets of records for other programs, such as a bank's accounts, and finds them on request. Its files must survive a crash just as a file system's records must, and databases met the problem first: [Section 7.1](#sec-7-1) said write-ahead logging came from them. PostgreSQL, a widely used database program that anyone may use for free, calls its journal the **WAL**, the write-ahead log. Its manual states the central idea in one sentence:

> "WAL's central concept is that changes to data files (where tables and indexes reside) must be written only after those changes have been logged, that is, after WAL records describing the changes have been flushed to permanent storage." (PostgreSQL 19 documentation, section 28.3.)

A **table** holds a database's records as rows; an **index** is an extra structure that finds rows fast, like the index of a book. "Flushed to permanent storage" means written out to the disk, as `fsync()` does ([Section 7.11](#sec-7-11)). So the rule is the journal's: log the change, make sure the log is on the disk, and only then change the data files. After a crash, PostgreSQL redoes from its log every change that had not reached the data files. Its manual calls this roll-forward recovery, or REDO: the redo logging of [Section 7.6](#sec-7-6).

So a database server runs two journals, one above the other, as Figure E7.1 shows. The manual draws the conclusion in a tip: since the log restores the database's files, those files need no journaling by the file system, which can even slow the database down. It names ext3's mount option `data=writeback` as the way to turn that off. That is question 1 of [Section 8.5](#sec-8-5). Writeback still journals the metadata, so the file system's own files and directories stay consistent.

<figure markdown="1">
![Figure E7.1. Two journals in two layers. The database writes each change to its write-ahead log and flushes it before it touches its data files; after a crash it redoes the logged changes. Below it, the file system in writeback mode still journals its own metadata, but not the database's data. From the PostgreSQL 19 documentation, section 28.3.](figs/x2_wal.svg){width=100%}
<figcaption markdown="1">Figure E7.1. Two journals in two layers. The database writes each change to its write-ahead log and flushes it before it touches its data files; after a crash it redoes the logged changes. Below it, the file system in writeback mode still journals its own metadata, but not the database's data. From the PostgreSQL 19 documentation, section 28.3.</figcaption>
</figure>

On the job, this is the point. Setting up a database server means choosing a file system mode, and choosing well means knowing which layer protects which data: the database's log protects its tables, and the file system's journal protects the file system.

This Extra settled that the journal's idea, log first and redo after a crash, is the same in databases, and that the two layers can share the work.
