# First class: why the first UNIX file system was slow, and how FFS keeps related data close together (OSTEP 41) {#class-1}

<!-- classmap:start -->
<details class="abstract cmap-details" markdown="0" open>
<summary>Map of this class: the questions, and the steps of each</summary>
<div class="cmap-wrap">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 796 1746" class="cmap" role="img" aria-label="Map of this class: each question, why we ask it, its steps, how we know, and what it settles; each box a link to its section">
<style>.cmap .cmap-link rect{transition:filter .15s} .cmap .cmap-link:hover rect{stroke-width:2.2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))} .cmap .cmap-link:hover text{text-decoration:underline}</style>
<rect x="0" y="0" width="796" height="1746" fill="#ffffff"/>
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
<a href="#opening-1" class="cmap-link"><title>Where we left off: fixed regions, and a cost for every request</title><rect x="10" y="122" width="206" height="61" rx="6" fill="#f3f4f6" stroke="#9aa3b2" stroke-width="1.1"/><text x="20" y="138" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">Where we left off: fixed</text><text x="20" y="153" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">regions, and a cost for every</text><text x="20" y="168" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">request</text></a>
<a href="#sec-1-2" class="cmap-link"><title>1.2 Problem: It worked, but it used only 2% of the disk&#x27;s speed</title><rect x="384" y="205" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="211" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="221.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="223" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.2 It worked, but it used only 2% of the disk&#x27;s speed</text></a>
<path d="M352,218 C368,218 368,218 384,218" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="206" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="222" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-1-1" class="cmap-link"><title>1.1 Concept: The first UNIX file system was simple, and it worked</title><rect x="384" y="244" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="250" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="260.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="262" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.1 The first UNIX file system was simple, and it worked</text></a>
<a href="#sec-1-3" class="cmap-link"><title>1.3 Worked example: Free space falls apart, and a new file is split</title><rect x="384" y="275" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="281" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="291.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="293" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.3 Free space falls apart, and a new file is</text><text x="487" y="308" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">split</text></a>
<a href="#sec-1-4" class="cmap-link"><title>1.4 Concept: Tiny 512-byte blocks made each trip carry little</title><rect x="384" y="321" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="327" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="337.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="339" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.4 Tiny 512-byte blocks made each trip carry little</text></a>
<path d="M352,296 C368,296 368,258 384,258" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,296 C368,296 368,296 384,296" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,296 C368,296 368,334 384,334" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="283" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="300" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-1-5" class="cmap-link"><title>1.5 Check yourself: What the first question settled</title><rect x="384" y="360" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="366" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="376.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="378" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.5 What the first question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="391" width="400" height="106" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="407" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: It made the arm move too much for too little data. A</text><text x="394" y="422" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">file&#x27;s inode sat far from its data, the free list scattered files</text><text x="394" y="437" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">across the disk, and 512-byte blocks made each trip carry little.</text><text x="394" y="452" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">What it found: where a hard disk spends its time, which is</text><text x="394" y="467" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">moving, not reading. That is why it reached only about 2% of the</text><text x="394" y="482" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">disk&#x27;s bandwidth.</text></a>
<path d="M352,428 C368,428 368,374 384,374" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,428 C368,428 368,444 384,444" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="416" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="432" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-1" class="cmap-link"><title>Extra 1 Deeper, Q1: Sub-blocks: small files without wasted space</title><rect x="384" y="509" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="515" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="525.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q1</text><text x="465" y="527" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 1 Sub-blocks: small files without wasted space</text></a>
<a href="#extra-2" class="cmap-link"><title>Extra 2 Deeper, Q1: Skipping a block so the next one is not missed</title><rect x="384" y="540" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="546" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="556.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q1</text><text x="465" y="558" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 2 Skipping a block so the next one is not</text><text x="465" y="573" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">missed</text></a>
<path d="M352,546 C368,546 368,522 384,522" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,546 C368,546 368,561 384,561" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="532" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="550" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,396 C232,396 232,218 248,218" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,396 C232,396 232,296 248,296" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,396 C232,396 232,428 248,428" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,396 C232,396 232,546 248,546" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-1" class="cmap-link"><title>Q1. Why was the first UNIX file system so slow?</title><rect x="10" y="370" width="206" height="52" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="390" r="11" fill="#555e6b"/><text x="28" y="394" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q1</text><text x="48" y="394" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">Why was the first UNIX</text><text x="48" y="410" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">file system so slow?</text></a>
<text x="113.0" y="604" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-2-1" class="cmap-link"><title>2.1 Problem: Things used together sit far apart on the disk</title><rect x="384" y="616" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="622" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="632.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="634" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.1 Things used together sit far apart on the disk</text></a>
<path d="M352,630 C368,630 368,630 384,630" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="616" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="634" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-2-2" class="cmap-link"><title>2.2 Concept: FFS cuts the disk into groups of nearby tracks</title><rect x="384" y="655" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="661" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="671.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="673" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.2 FFS cuts the disk into groups of nearby tracks</text></a>
<a href="#sec-2-3" class="cmap-link"><title>2.3 Concept: Each group holds a small file system of its own</title><rect x="384" y="686" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="692" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="702.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="704" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.3 Each group holds a small file system of its own</text></a>
<path d="M352,684 C368,684 368,668 384,668" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,684 C368,684 368,700 384,700" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="671" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="688" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-2-4" class="cmap-link"><title>2.4 Real machine: A 1 GB ext2 disk has 8 groups, each with its own inode table</title><rect x="384" y="725" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="731" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="741.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="743" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.4 A 1 GB ext2 disk has 8 groups, each with its</text><text x="476" y="758" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">own inode table</text></a>
<path d="M352,746 C368,746 368,746 384,746" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="733" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="750" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-2-5" class="cmap-link"><title>2.5 Check yourself: What the second question settled</title><rect x="384" y="779" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="785" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="795.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="797" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.5 What the second question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="810" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="826" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: Into groups of blocks that sit close together: nearby</text><text x="394" y="841" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">tracks in FFS, runs of consecutive block numbers in Linux. In FFS</text><text x="394" y="856" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">each group holds a copy of the superblock (ext2 keeps copies in</text><text x="394" y="871" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">only some groups), two bitmaps, its own inodes and its own data.</text><text x="394" y="886" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">FFS also moved to 4 KB blocks. …</text></a>
<path d="M352,840 C368,840 368,792 384,792" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,840 C368,840 368,856 384,856" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="827" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="844" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-3" class="cmap-link"><title>Extra 3 Deeper, Q2: FFS also made the system easier to use</title><rect x="384" y="913" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="919" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="929.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="931" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 3 FFS also made the system easier to use</text></a>
<path d="M352,926 C368,926 368,926 384,926" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="914" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="930" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,780 C232,780 232,630 248,630" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,780 C232,780 232,684 248,684" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,780 C232,780 232,746 248,746" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,780 C232,780 232,840 248,840" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,780 C232,780 232,926 248,926" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-2" class="cmap-link"><title>Q2. How does the Berkeley Fast File System (FFS) divide the disk into groups?</title><rect x="10" y="738" width="206" height="84" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="758" r="11" fill="#555e6b"/><text x="28" y="762" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q2</text><text x="48" y="762" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does the Berkeley</text><text x="48" y="778" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">Fast File System (FFS)</text><text x="48" y="794" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">divide the disk into</text><text x="48" y="810" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">groups?</text></a>
<text x="113.0" y="962" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-3-1" class="cmap-link"><title>3.1 Problem: Groups help only if related things share a group</title><rect x="384" y="974" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="980" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="990.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="992" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.1 Groups help only if related things share a group</text></a>
<path d="M352,988 C368,988 368,988 384,988" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="974" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="992" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-3-2" class="cmap-link"><title>3.2 Worked example: FFS places /music, /notes and their files, one decision at a time</title><rect x="384" y="1013" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1019" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1029.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1031" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.2 FFS places /music, /notes and their files,</text><text x="487" y="1046" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">one decision at a time</text></a>
<a href="#sec-3-3" class="cmap-link"><title>3.3 Concept: FFS&#x27;s rules, unlike the simple rule, keep a folder&#x27;s files in one group</title><rect x="384" y="1059" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1065" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1075.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1077" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.3 FFS&#x27;s rules, unlike the simple rule, keep a folder&#x27;s</text><text x="448" y="1092" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">files in one group</text></a>
<a href="#sec-3-4" class="cmap-link"><title>3.4 Concept: In real traces, about 40% of opens stay within one folder</title><rect x="384" y="1105" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1111" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1121.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1123" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.4 In real traces, about 40% of opens stay within one</text><text x="448" y="1138" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">folder</text></a>
<path d="M352,1080 C368,1080 368,1034 384,1034" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1080 C368,1080 368,1080 384,1080" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1080 C368,1080 368,1126 384,1126" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1067" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1084" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-3-5" class="cmap-link"><title>3.5 Real machine: In one run on an ext2 disk, each file&#x27;s inode landed in its folder&#x27;s group</title><rect x="384" y="1159" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="1165" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="1175.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="1177" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.5 In one run on an ext2 disk, each file&#x27;s inode</text><text x="476" y="1192" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">landed in its folder&#x27;s group</text></a>
<path d="M352,1180 C368,1180 368,1180 384,1180" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1167" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1184" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-3-6" class="cmap-link"><title>3.6 Check yourself: What the third question settled</title><rect x="384" y="1213" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1219" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1229.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1231" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.6 What the third question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="1244" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="1260" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: Directories spread out to groups with few directories</text><text x="394" y="1275" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">and many free inodes (rule 1). Files stay with their directory</text><text x="394" y="1290" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">(rule 2). Problem solved: one folder&#x27;s files sit in one group, so</text><text x="394" y="1305" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">reading them in a row costs short trips, and real traces show</text><text x="394" y="1320" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">that this is often what people do. …</text></a>
<path d="M352,1274 C368,1274 368,1226 384,1226" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1274 C368,1274 368,1290 384,1290" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1261" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1278" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,1156 C232,1156 232,988 248,988" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1156 C232,1156 232,1080 248,1080" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1156 C232,1156 232,1180 248,1180" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1156 C232,1156 232,1274 248,1274" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-3" class="cmap-link"><title>Q3. Which group does each new file and directory go to?</title><rect x="10" y="1122" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1142" r="11" fill="#555e6b"/><text x="28" y="1146" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q3</text><text x="48" y="1146" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">Which group does each</text><text x="48" y="1162" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">new file and directory</text><text x="48" y="1178" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">go to?</text></a>
<text x="113.0" y="1357" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-4-1" class="cmap-link"><title>4.1 Problem: One big file can fill its whole group</title><rect x="384" y="1369" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1375" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1385.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1387" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.1 One big file can fill its whole group</text></a>
<path d="M352,1382 C368,1382 368,1382 384,1382" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="1370" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="1386" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-4-2" class="cmap-link"><title>4.2 Concept: FFS puts each chunk of a big file in another group</title><rect x="384" y="1408" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1414" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1424.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1426" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.2 FFS puts each chunk of a big file in another group</text></a>
<a href="#sec-4-3" class="cmap-link"><title>4.3 Worked example: Big enough chunks make the seeks between them cheap</title><rect x="384" y="1439" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1445" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1455.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1457" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.3 Big enough chunks make the seeks between them</text><text x="487" y="1472" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">cheap</text></a>
<a href="#sec-4-4" class="cmap-link"><title>4.4 Concept: Where FFS puts a new thing: three questions in order</title><rect x="384" y="1485" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1491" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1501.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1503" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.4 Where FFS puts a new thing: three questions in order</text></a>
<path d="M352,1460 C368,1460 368,1422 384,1422" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1460 C368,1460 368,1460 384,1460" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1460 C368,1460 368,1498 384,1498" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1447" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1464" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-4-5" class="cmap-link"><title>4.5 Check yourself: What the fourth question settled</title><rect x="384" y="1524" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1530" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1540.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1542" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.5 What the fourth question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="1555" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="1571" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: It cuts the file into chunks and puts each chunk in</text><text x="394" y="1586" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">another group: the first 12 blocks stay with the inode, then each</text><text x="394" y="1601" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4 MB chunk goes elsewhere. Big chunks amortize the seeks between</text><text x="394" y="1616" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">them: on our model disk a 4 MB chunk keeps about 83% of the peak.</text><text x="394" y="1631" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">Problem solved: no group fills up with one file. …</text></a>
<path d="M352,1585 C368,1585 368,1538 384,1538" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1585 C368,1585 368,1600 384,1600" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1572" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1589" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,1510 C232,1510 232,1382 248,1382" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1510 C232,1510 232,1460 248,1460" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1510 C232,1510 232,1585 248,1585" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-4" class="cmap-link"><title>Q4. What does FFS do with one very large file?</title><rect x="10" y="1484" width="206" height="52" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1504" r="11" fill="#555e6b"/><text x="28" y="1508" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q4</text><text x="48" y="1508" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">What does FFS do with</text><text x="48" y="1524" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">one very large file?</text></a>
<a href="#summary-1" class="cmap-link"><title>What the first class settled</title><rect x="10" y="1680" width="206" height="50" rx="7" fill="#555e6b"/><text x="21" y="1699" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">Summary: What the first class</text><text x="21" y="1715" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">settled</text></a>
</svg>
</div>
<p><a href="../maps/class-1.svg" target="_blank" rel="noopener">Open the map in its own tab</a></p>
</details>
<!-- classmap:end -->

## <span class="lbl lbl-roadmap">Roadmap</span> Where we left off: fixed regions, and a cost for every request {#opening-1 data-toc-label="[Roadmap] Where we left off: fixed regions, and a cost for every request"}

Last week built a file system out of a disk's numbered blocks. It said what each block holds: a superblock, two bitmaps, inodes, directories and file data. It never asked where on the disk each of those blocks should sit. This class asks exactly that. The goal is a layout in which a hard disk drive spends its time reading data, not moving its arm.

Start with what last week gave us. Part 0 restates it in full ([Section 0.3](index.md#sec-0-3)); here is the short form.

- **Fixed regions.** The file system keeps each kind of record in its own region at a fixed place: the superblock, the inode bitmap, the data bitmap, the inodes, and then the data blocks, which take up most of the disk.
- **An inode leads to its blocks.** A file's inode names its data blocks, the first 12 directly and the rest through an indirect block.
- **Every structure a call touches costs a request.** With nothing kept in memory, opening `/foo/bar` takes 5 reads before the first byte: the inode and the data of `/`, the inode and the data of `foo`, then the inode of `bar`. After that, each block read costs at least one more request.
- **The cache removes repeats.** A second read of the same block is served from memory, with no request to the disk.

<figure markdown="1">
![Figure 1.1. Last time in one picture. The five regions are fixed, but nothing says which of the many data blocks a new file gets, or whether it matters. The cache serves a block read before from memory; every other block still costs a trip to the disk.](figs/c1_last_time.svg){width=100%}
<figcaption markdown="1">Figure 1.1. Last time in one picture. The five regions are fixed, but nothing says which of the many data blocks a new file gets, or whether it matters. The cache serves a block read before from memory; every other block still costs a trip to the disk.</figcaption>
</figure>

All of that settled what the structures are and what using them costs. Figure 1.1 shows what it left out. A new file needs data blocks, and the data region has thousands of free ones. Nothing built so far says which of them the file should get. That choice is called **placement**, and here is why it matters now. The cache only removes repeated reads, reads of a block that is already in memory. Every other read is a real trip to the disk. And on a hard disk drive, a trip to a far block costs much more than a trip to a near one. The arm must travel there, and then the drive must wait for the block to turn under the head ([Section 0.2](index.md#sec-0-2)). So where the blocks sit decides how long those trips take.

Last week left two questions open.

1. Where on the disk should each file's blocks go? A request that the cache misses still goes to the disk.
2. What happens if the power fails before the writes that the cache is still holding reach the disk? That is the second class of this week.

This class takes the first question. The textbook's chapter 41 answers it through the story of one real file system, the **Berkeley Fast File System**, or **FFS**, built at the University of California, Berkeley, and it splits the answer into four questions. They are the four questions of this class:

1. Why was the first UNIX file system so slow? ([Chapter 1](#chapter-1))
2. How does the Berkeley Fast File System (FFS) divide the disk into groups? ([Chapter 2](#chapter-2))
3. Which group does each new file and directory go to? ([Chapter 3](#chapter-3))
4. What does FFS do with one very large file? ([Chapter 4](#chapter-4))

Each answer leaves a problem that the next question picks up. The first question finds three causes of slowness, all about how the disk's arm spends its time. The second cuts the disk into groups of nearby blocks, each one a small file system of its own. That helps only if related things land in the same group, so the third question gives two simple rules: spread the directories, and keep each file with its directory. Those rules fail for one very big file, which would fill its group, so the fourth question cuts such a file into big pieces and puts each piece in another group. The summary at the end of the class answers the four in this order.

One word needs pinning down. In this class, **disk** means a hard disk drive: spinning platters, read by heads on an arm that moves ([Section 0.2](index.md#sec-0-2)). Every rule in this class is about distance on such a drive, where a far block costs much more than a near one. A **solid-state drive** (an **SSD**) stores data in memory chips that keep their contents without power. It has no arm and no platters, and nothing in this class was measured on one.

*The argument in one line:* why does placement matter now? the cache only removes repeated reads → every other read is a trip to the disk → on a hard disk drive, a far trip costs more than a near one → so where the blocks sit decides how long the trips take.

## Chapter 1. Why the first UNIX file system was slow {#chapter-1}

*The question this chapter answers: why was the first UNIX file system so slow?*

### 1.1 <span class="lbl lbl-concept">Concept</span> The first UNIX file system was simple, and it worked {#sec-1-1 data-toc-label="1.1 [Concept] The first UNIX file system was simple, and it worked"}

To learn what a disk needs, it helps to start with a design that ignored it. That design is the very first file system of UNIX, the operating system from the 1970s of Part 0, the model for Linux and xv6. It was correct and it was simple, but it was slow. Where its time went shows what a disk needs, so this chapter looks at it first.

When UNIX first came out, Ken Thompson, one of the two people who first built UNIX, wrote its file system. Its layout on the disk had three parts, as Figure 1.2 shows.

<figure markdown="1">
![Figure 1.2. The first UNIX file system: a superblock (S), then all the inodes in one region, then data for the rest of the disk. The free blocks (white, red outline) are linked in a free list; the numbers show their order on the list, which has nothing to do with where they sit.](figs/c1_old_layout.svg){width=100%}
<figcaption markdown="1">Figure 1.2. The first UNIX file system: a superblock (S), then all the inodes in one region, then data for the rest of the disk. The free blocks (white, red outline) are linked in a free list; the numbers show their order on the list, which has nothing to do with where they sit.</figcaption>
</figure>

- **The superblock** (S) says how big the disk is, how many inodes there are, and where the list of free blocks starts.
- **The inodes**, all of them, sit in one region near the start of the disk.
- **The data** fills the rest of the disk.

To find space for a new file, the file system kept a **free list**: a list of the blocks not in use, each one leading to the next. A new file simply took the next block on that list, wherever that block happened to be. In Figure 1.2 the list starts at the block marked 1, near the middle, then jumps back to the block marked 2, near the start, then forward again. (These marks are places on the list, not block numbers.) The order on the list is just the order in which blocks were freed.

For its time, this was a real step forward. Older systems stored **records**, rows of a fixed format, rather than files of plain bytes. And many kept one single list of names for a whole disk. The UNIX file system gave users named files and a tree of directories inside directories. The textbook says it was simple and "supported the basic abstractions the file system was trying to deliver: files and the directory hierarchy" (Section 41.1, the chapter's opening).

So the old design did its job correctly. Its weakness was speed. Since it did its job correctly, the place to look for the cause is how it used the disk. The next part measures how slow it was, and the parts after it find three causes: two about where it put the blocks, one about how big it made them. The reasons for that slowness are what the rest of this class builds on.

*The argument in one line:* why look at the old design first? it was correct and simple, yet slow → so the cause lay in how it used the disk → so where its time went shows what a disk needs.

### 1.2 <span class="lbl lbl-problem">Problem</span> It worked, but it used only 2% of the disk's speed {#sec-1-2 data-toc-label="1.2 [Problem] It worked, but it used only 2% of the disk's speed"}

What we have is the old layout from [Section 1.1](#sec-1-1). Files, directories and the free list all work. The inodes sit together at the start of the disk, and the data fills the rest.

Correct is not the same as fast, though. To say how fast, we need one word. **Bandwidth** is how many bytes per second a disk delivers, the speed of [Section 0.2](index.md#sec-0-2). Kirk McKusick, the main designer of FFS, and his colleagues at Berkeley measured the old file system. It delivered only **2%** of the disk's bandwidth. In other words, if the disk could deliver 100 MB a second, the file system got about 2 MB a second out of it (2 / 100 = 2%). And it got worse as the disk aged.

<figure markdown="1">
![Figure 1.3. Top: on the old layout, a file's inode sits near the start of the disk and its data can be far away, so reading the inode and then the data costs a long seek. Bottom: the share of the disk's bandwidth the old file system got, drawn to scale: 2% against 100%.](figs/c1_two_percent.svg){width=100%}
<figcaption markdown="1">Figure 1.3. Top: on the old layout, a file's inode sits near the start of the disk and its data can be far away, so reading the inode and then the data costs a long seek. Bottom: the share of the disk's bandwidth the old file system got, drawn to scale: 2% against 100%.</figcaption>
</figure>

Part of the reason is plain to see in Figure 1.3. This is the **first cause**. Opening a file and reading it means reading its inode, then its data. All the inodes sit near the start of the disk. The data can be anywhere after them, often far away. So the arm makes a long trip, a long seek, between the inode and the data, for nearly every file.

A far block costs so much more than a near one for the reason [Section 0.2](index.md#sec-0-2) gave. The arm must move to the block's track, and then the drive must wait for the block to turn under the head. Neither step reads anything. On the drive of [Section 0.2](index.md#sec-0-2), one long run read in order was about 190 times faster than small reads at random places.

That gap is why the number is so low. Small reads at random places on that drive get about 663 KB a second out of 128,000 KB a second, which is 663 / 128,000 ≈ 0.0052, about half of one percent of the peak. Check: 128,000 × 0.0052 ≈ 666, close to 663. So on this drive, a file system that sends the arm somewhere new for every small block gets about half of one percent of the peak. The 2% was measured on the disks of the early 1980s, not on this drive, so the two numbers are not meant to match. What they share is the cause: a layout that keeps the arm moving gets only a small share of the peak. The textbook puts the mistake in one line: the old file system "treated the disk like it was a random-access memory" (Section 41.1). In random-access memory, every place costs the same to reach. On a disk, it does not.

So we need two things.

1. To know where the time goes. This chapter finds three causes, and this part found the first.
2. A layout that treats the disk as a disk, so that things read one after another sit close together.

This part settled the first cause: an inode far from its data costs a long seek. It left open whether that is the whole story. The next part finds a second cause in the free list.

### 1.3 <span class="lbl lbl-example">Worked example</span> Free space falls apart, and a new file is split {#sec-1-3 data-toc-label="1.3 [Worked example] Free space falls apart, and a new file is split"}

What we have is the free list of [Section 1.1](#sec-1-1). It hands out whichever free blocks it has, wherever they are on the disk. That sounds harmless while the disk is new and its free blocks sit in one long run. Where it breaks is a disk that has been in use for a while, where files have been made and deleted. Then the free blocks sit in many small holes between files, and a new file is cut into pieces to fit them. That is the **second cause**. Here is the smallest example that shows it, in three steps. Figure 1.4 draws all three.

<figure markdown="1">
![Figure 1.4. Fragmentation in three steps on a data region of 10 blocks. Step 1: files P, Q, R and S sit side by side. Step 2: Q and S are deleted, leaving two holes of 2 blocks. Step 3: a new file T of 4 blocks takes both holes, so reading it means 2 blocks, a jump past R, then 2 more. Our own numbers, after the idea of the example in OSTEP Section 41.1.](figs/c1_frag_steps.svg){width=100%}
<figcaption markdown="1">Figure 1.4. Fragmentation in three steps on a data region of 10 blocks. Step 1: files P, Q, R and S sit side by side. Step 2: Q and S are deleted, leaving two holes of 2 blocks. Step 3: a new file T of 4 blocks takes both holes, so reading it means 2 blocks, a jump past R, then 2 more. Our own numbers, after the idea of the example in OSTEP Section 41.1.</figcaption>
</figure>

<!-- anim:w13frag:start -->
Step through the three steps yourself: Q and S go on the free list in the order they were freed, T takes the next free blocks, and reading T then needs a jump past R.

<div class="anim" data-anim="w13frag" markdown="0"></div>
<!-- anim:w13frag:end -->


**Step 1: four files, each in one run.** Take a small data region of 10 blocks, numbered 0 to 9. Four files sit side by side.

| file | blocks | how many |
|---|---|---|
| P | 0, 1, 2 | 3 |
| Q | 3, 4 | 2 |
| R | 5, 6, 7 | 3 |
| S | 8, 9 | 2 |

The names P1, P2, P3 mean the first, second and third block of file P, and so on for the others. These names count a file's blocks from 1, while the disk's block numbers count from 0, so P1 sits in disk block 0. Check: 3 + 2 + 3 + 2 = 10, so the region is full. Each file is one **run**, blocks next to each other in order. Reading any of them costs one positioning, and then its blocks come one after another as the platter turns.

**Step 2: Q and S are deleted.** Their blocks go back on the free list, in the order they were freed ([Section 1.1](#sec-1-1)). Q was deleted first, so the list now holds 3, 4, 8, 9. Here the order freed happens to be the order of block numbers too. The free blocks are now 3 and 4, and 8 and 9. That is 4 free blocks, but they are not one run of 4. They are 2 holes of 2 blocks each, with R sitting between them. Check: 10 blocks minus the 3 of P and the 3 of R leaves 10 − 6 = 4 free, and 2 + 2 = 4.

**Step 3: a new file T needs 4 blocks.** The free list hands out the next blocks on it, in its order, wherever they are. T1 and T2 go into the first hole, blocks 3 and 4. T3 and T4 go into the second hole, blocks 8 and 9. Now the region is full again: 3 + 2 + 3 + 2 = 10.

Now read T from start to end.

1. Position the head at block 3, then read T1 and T2 (blocks 3 and 4).
2. Jump past R, which takes up the 3 blocks 5, 6 and 7.
3. Read T3 and T4 (blocks 8 and 9).

A file that could have been one run now costs an extra positioning in the middle. Here it is only one, and the jump is short: the head skips only 3 blocks, which costs far less than a positioning at a random place. A jump like this is a wait while R's blocks turn by under the head, or a short move of the arm; it is not always a seek. But on a disk in use for months, this happens again and again, with many holes, and the pieces of a file are often far apart. On the drive of [Section 0.2](index.md#sec-0-2), an average positioning at a random place costs about 6 ms, while reading one 4 KB block takes 0.03125 ms. So one such positioning costs as much time as reading 6 / 0.03125 = 192 blocks, about 200. Check: 192 × 0.03125 = 6 ms.

This has a name. **Fragmentation** is free space, and then files, broken into many small pieces across the disk. The textbook says it "happened all the time" in the old file system (Section 41.1). It is one reason the old file system got slower as it aged.

There is a known fix, applied after the damage is done. A **defragmentation tool** moves the pieces of each file back into one run, and gathers the free space into a few long runs. Windows, for example, has one for hard disks, called Defragment and Optimize Drives. It cleans up after a layout that let the pieces happen. A better layout would keep them from happening.

This part settled the second cause: a free list that ignores where its blocks are scatters free space, and then new files. It left one more cause, about how big the blocks are, which matters most when they are scattered.

### 1.4 <span class="lbl lbl-concept">Concept</span> Tiny 512-byte blocks made each trip carry little {#sec-1-4 data-toc-label="1.4 [Concept] Tiny 512-byte blocks made each trip carry little"}

Sections [1.2](#sec-1-2) and [1.3](#sec-1-3) found two causes about where blocks sit. The **third cause** is about how big they were. The first UNIX file system used blocks of only 512 bytes, one sector each.

Here is why that hurts. Every trip to the disk pays a price before it reads anything: the arm moves, and the drive waits for the block to turn under the head. That price is the positioning of [Section 0.2](index.md#sec-0-2). It is large for a far block and smaller for a near one, but only the next block of the same run comes with no positioning at all. A small block brings back only a few bytes for that price. So when blocks are small and scattered, most of the time goes to positioning, not to reading.

Figure 1.5 shows 4 KB of one file stored two ways. With 512-byte blocks, 4 KB is 8 separate blocks: 8 × 512 = 4,096 bytes. If those 8 blocks are not next to each other, each one can cost its own trip of the arm. With one 4 KB block, the same bytes cost one trip.

<figure markdown="1">
![Figure 1.5. The same 4 KB of a file, two ways. Top: 8 blocks of 512 bytes, not next to each other, can cost up to 8 trips of the arm. Bottom: one 4 KB block costs 1 trip.](figs/c1_small_blocks.svg){width=100%}
<figcaption markdown="1">Figure 1.5. The same 4 KB of a file, two ways. Top: 8 blocks of 512 bytes, not next to each other, can cost up to 8 trips of the arm. Bottom: one 4 KB block costs 1 trip.</figcaption>
</figure>

With the drive of [Section 0.2](index.md#sec-0-2), about 6 ms of positioning per trip, the difference is easy to count. In the worst case, the 8 small blocks cost 8 × 6 = 48 ms of positioning, and the one big block costs 6 ms. Check: 48 / 6 = 8 times as much, the same 8 as the number of blocks. The reading itself is tiny either way: 4 KB at 128 KB per ms is about 0.03 ms.

Small blocks do have one upside. A file rarely fills its last block, and the unused end of that block is wasted. Space wasted inside a block is called **internal fragmentation**, and small blocks keep it small. Take a file of 600 bytes. With 512-byte blocks it needs 2 blocks, 1,024 bytes, and wastes 1,024 − 600 = 424 bytes. With one 4 KB block it wastes 4,096 − 600 = 3,496 bytes. So small blocks save space, but they cost time on every trip, and the first UNIX file system paid that cost everywhere.

All three causes have one thing in common: they make the arm move a lot for a little data. That brings the chapter to its central question. The textbook calls such a question the **crux** of the chapter, and it asks it like this (Section 41.1):

!!! crux "The crux: how to organize on-disk data to improve performance"

    "How can we organize file system data structures so as to improve performance? What types of allocation policies do we need on top of those data structures? How do we make the file system 'disk aware'?"

Three of its words need a gloss.

- **Data structures** here means the records a file system keeps on the disk: the superblock, bitmaps, inodes and directories.
- An **allocation policy** is the rule that decides which free block or inode a new file gets. The free list's rule, "take the next one", was the old file system's policy.
- **Disk aware** means laid out with the disk's real costs in mind, so that the arm moves as little as possible.

*The argument in one line:* why do small blocks hurt? each trip to the disk pays for moving the arm and for the wait → a small block brings few bytes per trip → so when small blocks are scattered, each costs its own trip, and most of the time goes to positioning.

This part settled the third cause and stated the question the rest of the class answers. It left open how a disk-aware layout should actually look, which is where FFS comes in.

### 1.5 <span class="lbl lbl-check">Check yourself</span> What the first question settled {#sec-1-5 data-toc-label="1.5 [Check yourself] What the first question settled"}

!!! settled "Settled"

    The first UNIX file system was slow for three reasons: a file's inode was far from its data, the free list scattered files across the disk, and 512-byte blocks made each trip carry little.

!!! open "Still open"

    How should the disk be laid out so that the arm moves as little as possible?

!!! able "You should now be able to"

    Say why a file's inode at the start of the disk and its data far away costs time on a hard disk drive.

All three causes make the arm move too much for too little data. Try the skill on one picture of the disk. Draw the old layout: S, then the inodes, then the data. Mark one file's inode near the start and its data far to the right. To read the file, the head first reads the inode. Then the arm must travel across most of the disk to the data's track, and the drive must wait for the block to turn under the head. Neither step reads a byte. On the drive of [Section 0.2](index.md#sec-0-2) that trip costs about 6 ms, while reading a 4 KB block once there takes about 0.03 ms. Put the data next to the inode, and the long trip disappears. That is the idea the next chapter builds on.

## Chapter 2. How FFS divides the disk into groups {#chapter-2}

*The question this chapter answers: how does the Berkeley Fast File System (FFS) divide the disk into groups?*

### 2.1 <span class="lbl lbl-problem">Problem</span> Things used together sit far apart on the disk {#sec-2-1 data-toc-label="2.1 [Problem] Things used together sit far apart on the disk"}

What we have is the old UNIX file system of [Chapter 1](#chapter-1). Its layout has three regions. A superblock comes first, then one region that holds every inode on the disk, then data for the rest of the disk. (An inode is the record of everything about a file except its name. It lists the file's blocks. Part 0 has the full picture.) When a new file needs a block, it gets the next free block on the free list, wherever that block happens to be.

Now take a job that a programmer does many times a day: building a program. The program's text is kept in **source files**, files of program text such as `main.c`. A **compiler** is the program that turns source files into a program that runs. Say one folder holds three source files, `main.c`, `util.c` and `list.c`, and the compiler reads them one after another.

Where it breaks is the distance the arm must travel. Figure 2.1 shows the three files on the old layout. All three inodes sit together in the inode region near the start of the disk. Their data blocks sit far away in the data region, and far from each other too, because each one got whatever block the free list offered at that moment.

<figure markdown="1">
![Figure 2.1. The three source files of one folder on the old layout. Their inodes (m, u, l) sit side by side in the inode region at the start of the disk; their data blocks are far away and far apart. Reading the three files one after another takes six reads and five long trips of the arm. Our own example, after the idea of OSTEP Section 41.1.](figs/c1_old_scattered.svg){width=100%}
<figcaption markdown="1">Figure 2.1. The three source files of one folder on the old layout. Their inodes (m, u, l) sit side by side in the inode region at the start of the disk; their data blocks are far away and far apart. Reading the three files one after another takes six reads and five long trips of the arm. Our own example, after the idea of OSTEP Section 41.1.</figcaption>
</figure>

Count the trips in the figure. To read one file, the file system first reads its inode, to learn where the data is, and then reads the data. So each file costs 2 reads, and three files cost 3 × 2 = 6 reads. Between 6 reads there are 6 − 1 = 5 moves of the arm. Every one of those moves crosses a large part of the disk: inode region to data, data back to the inode region, and so on. The arrows in the figure are the same 5 trips, one per row.

Recall from Part 0 why that hurts. A seek is a move of the disk's arm to another track (one ring of a platter's surface). On a hard disk drive, a far block costs more than a near one, because the arm must move there and then wait for the block to turn under the head. The drive of Part 0 read one long run about 190 times faster than small reads at random places. So each long trip in the figure is expensive.

The figure shows two kinds of distance, and both are too long.

1. A file's inode and its data are often far apart, so opening the file costs a long seek.
2. Files that are used together, such as the files of one folder, are scattered across the disk.

The question is how a file's inode can sit near its data while every inode sits at the start of the disk. For most files, it cannot. The only way out is to change the layout. The disk needs free inodes and free blocks in many places, so that a file can find both close together. So what we need is:

1. a file's inode near its data;
2. files that are used together near each other.

This part settled what is wrong with one region for all inodes: two distances that are too long. It left open how to lay out a disk so that both distances can be short, and the next part gives the first step of the answer.

### 2.2 <span class="lbl lbl-concept">Concept</span> FFS cuts the disk into groups of nearby tracks {#sec-2-2 data-toc-label="2.2 [Concept] FFS cuts the disk into groups of nearby tracks"}

[Section 2.1](#sec-2-1) ended with a need: free inodes and free blocks in many places, so that related things can sit close together. A team at the University of California, Berkeley, built a new file system around that need. They called it the **Fast File System**, or **FFS**, and published it in 1984.

FFS kept everything a program sees. The calls that open, read, write and close a file stayed the same, so programs did not have to change. The big change was inside. FFS changed the layout on the disk and the rules for placing data, and it raised the block size from 512 bytes to 4 KB. That last change answers [Chapter 1](#chapter-1)'s third cause, tiny blocks: one trip of the arm now brings 4,096 / 512 = 8 times as many bytes. Bigger blocks would bring even more per trip. But a block is the smallest piece a file gets, so a bigger block wastes more space at the end of each small file (the internal fragmentation of [Section 1.4](#sec-1-4)). FFS took 4 KB as its balance between the two, and [Extra 1](#extra-1) shows how it cut the waste further. FFS is not only history. FreeBSD and OpenBSD, operating systems that come down from UNIX, still use file systems descended from it. And ext4, the usual file system of Linux, still divides the disk into groups.

The answer has two steps. The first step, in this part, cuts the disk into groups. The second step, in [Section 2.3](#sec-2-3), gives every group its own inodes and free blocks.

To see what a group is, we need a few words about the parts of a hard disk drive. Part 0 introduced most of them; here they are again, with the new ones.

- A platter is one spinning disk inside the drive. A drive stacks several platters on one axle, the spindle, and they all turn together.
- A platter has two surfaces, a top and a bottom, and both hold data.
- A track is one ring on one surface.
- A head reads and writes one surface. There is one head per surface, and all the heads sit on one arm, so they move together.
- A **cylinder** is the set of tracks at the same distance from the center, one on each surface. Stacked up, those rings form the wall of a cylinder, which is where the name comes from.
- A **cylinder group** is a few cylinders next to each other.

Figure 2.2 draws a drive with 3 platters. Since each platter has 2 surfaces, the drive has 3 × 2 = 6 surfaces and therefore 6 heads. Count them on the arm in the figure: 3 drawn solid above their platters and 3 drawn dashed below, 3 + 3 = 6. The red ring is one track, and the same red ring on every surface is one cylinder. The orange band covers 3 neighboring cylinders, which makes one cylinder group. On each of the 6 surfaces it holds 3 tracks, so the group spans 6 × 3 = 18 tracks.

<figure markdown="1">
![Figure 2.2. Three platters on one spindle. One head per surface (6 in all) sits on a single arm, so all heads move together. The red track on every surface makes one cylinder; the orange band, 3 neighboring cylinders, makes one cylinder group. Our own drawing, after the idea of OSTEP Section 41.3.](figs/c1_cylinders.svg){width=100%}
<figcaption markdown="1">Figure 2.2. Three platters on one spindle. One head per surface (6 in all) sits on a single arm, so all heads move together. The red track on every surface makes one cylinder; the orange band, 3 neighboring cylinders, makes one cylinder group. Our own drawing, after the idea of OSTEP Section 41.3.</figcaption>
</figure>

Why a cylinder makes a good unit comes from the arm. All 6 heads move as one piece. When one head is over the red track, the other 5 are over theirs. So the drive can reach any track of the red cylinder without moving the arm at all. Moving to a neighboring cylinder in the same group is a very short move. That is why FFS built its groups out of cylinders.

Modern drives make this harder. A drive today keeps its track layout to itself and shows the OS only a row of numbered blocks. So Linux's file systems (ext2, then its successors ext3 and ext4) use a simpler unit. A **block group** is a run of consecutive block numbers. Blocks with nearby numbers still sit near each other on the platters, so a run of consecutive numbers is a stretch of the disk that is close together, much as a cylinder group was. Figure 2.3 shows the idea with tiny groups of 8 blocks.

<figure markdown="1">
![Figure 2.3. Block groups: every 8 consecutive block numbers form a group (real groups are far bigger). Files X and Y sit in group 1, so going from one to the other is a short trip; going from group 0 to group 2 is a long one.](figs/c1_block_groups.svg){width=100%}
<figcaption markdown="1">Figure 2.3. Block groups: every 8 consecutive block numbers form a group (real groups are far bigger). Files X and Y sit in group 1, so going from one to the other is a short trip; going from group 0 to group 2 is a long one.</figcaption>
</figure>

Check the drawing's numbers. With 8 blocks per group, group 0 holds blocks 0 to 7, group 1 holds 8 to 15, and group 2 holds 16 to 23. Another way to find a block's group is to divide its number by 8 and round down. Block 13 of file Y gives 13 / 8 = 1.625, rounded down to 1, so group 1, which matches the drawing.

Whether the groups are cylinder groups or block groups, the promise is the same: two things in one group are a short trip apart. So if related things are placed in one group, using them one after another costs only short trips. From here on, the guide says **group** for either kind.

*The argument in one line:* why groups? a far trip of the arm costs much more than a near one ([Section 0.2](index.md#sec-0-2)) → so FFS cuts the disk into groups of blocks that sit close together → so related things placed in one group cost only short trips.

This part settled where the short trips are: inside a group. It left open what a group must contain, so that a whole file, inode and data, can live in one.

### 2.3 <span class="lbl lbl-concept">Concept</span> Each group holds a small file system of its own {#sec-2-3 data-toc-label="2.3 [Concept] Each group holds a small file system of its own"}

Groups give us short trips, but only between things in the same group. On the old layout, every inode sat in one region at the start of the disk. A file's inode and its data could never share a group, unless the file happened to land near the start. So if a file's inode and data must be able to sit together in any group, each group needs its own supply of inodes and of free blocks. It also needs its own record of which of them are taken.

That is exactly what FFS puts in every group: a small file system of its own. Figure 2.4 opens up one group. It has five parts.

<figure markdown="1">
![Figure 2.4. Inside one group: a copy of the superblock (S), an inode bitmap (ib), a data bitmap (db), the group's inodes and its data (not to scale; data is most of the group). Below, a data bitmap of 16 blocks: the run of 0s at blocks 2 to 7 is a run of 6 free blocks. Our own drawing and bitmap, after the idea of OSTEP Section 41.3.](figs/c1_group_parts.svg){width=100%}
<figcaption markdown="1">Figure 2.4. Inside one group: a copy of the superblock (S), an inode bitmap (ib), a data bitmap (db), the group's inodes and its data (not to scale; data is most of the group). Below, a data bitmap of 16 blocks: the run of 0s at blocks 2 to 7 is a run of 6 free blocks. Our own drawing and bitmap, after the idea of OSTEP Section 41.3.</figcaption>
</figure>

- **Superblock copy (S).** The superblock is the block that says how big the file system is and where its parts are (Part 0). FFS keeps a copy in each group. If one copy is damaged, another copy still lets the computer use the disk.
- **Inode bitmap (ib).** A bitmap is a row of bits, one bit per item: 0 means free, 1 means in use (Part 0). The inode bitmap has one bit per **inode slot** of this group: a place in the group that can hold one inode.
- **Data bitmap (db).** One bit per data block of this group.
- **Inodes.** This group's own part of the inode table. On the old layout the inode table was one region holding every inode on the disk (Part 0). FFS splits it: each group holds its own part, and the Linux tool of [Section 2.4](#sec-2-4) calls each group's part that group's "Inode table". Every inode lives in exactly one group, so a file's inode can sit near its data.
- **Data.** The file contents. This is most of the group, as in vsfs, the very simple file system of Part 0.

The bitmaps bring a second benefit, beyond keeping each group's records close. The old free list handed out blocks one at a time, in whatever order the list held them, so it could not tell where a long run of free blocks was. In a bitmap, a run of 0s *is* a run of free blocks, so a long run is easy to see. Look at the bitmap in the lower half of Figure 2.4. Its bits for blocks 0 to 15 are `1100000011101101`. Blocks 2 to 7 are all 0. That run is 7 − 2 + 1 = 6 blocks long; count the green zeros to check: six. So a new file of up to 6 blocks can get its blocks in one piece, with no seek in the middle. This eases [Chapter 1](#chapter-1)'s second cause, the free list that split new files: a new file can now be given a free run whenever one exists. It does not end fragmentation, because deleted files can still leave free space in small holes.

A group is a place on the disk, not a folder. Many folders can share one group. [Section 2.4](#sec-2-4) shows a real group that already holds two directories.

One small file shows how much a group must hold. Creating a new file of one block writes at least these four blocks in its group:

1. the inode bitmap, to mark one inode slot as taken;
2. the new inode itself;
3. the data bitmap, to mark one data block as taken;
4. the data block, with the file's contents.

The file also needs a name. The new name goes into its directory's data block, and the directory's inode changes too (its size and its time of last change). So at least 4 + 2 = 6 blocks change for one small file. When the file's group also holds its directory, the 4 blocks of the list sit close together with those 2, and creating the file costs short trips only. [Chapter 3](#chapter-3) is about making that happen. Keep this list of six blocks in mind for the next class as well: if the power fails after only some of these writes, the disk is left half updated, which is that class's subject.

*The argument in one line:* why a small file system in every group? a file's inode and its data must be able to share any group → so every group gets its own inodes, free blocks and bitmaps | a bitmap shows runs of free blocks, unlike the old free list → so a new file can get its blocks in one run whenever one exists.

This part settled what is inside a group: the same five parts as a whole file system, at a small scale. It left open whether real systems are built this way, which the next part checks on a real Linux disk.

### 2.4 <span class="lbl lbl-machine">Real machine</span> A 1 GB ext2 disk has 8 groups, each with its own inode table {#sec-2-4 data-toc-label="2.4 [Real machine] A 1 GB ext2 disk has 8 groups, each with its own inode table"}

So far the groups are a design from 1984, drawn on paper. If the design matters, a file system in use today should still have them. To check, we made a real Linux file system and printed its layout. The tools are the ones Part 0 introduced: ext2 is an older Linux file system (the second extended file system), and dumpe2fs is the program that prints an ext2 disk's layout.

Here is the first capture, `c1_groups.out`. As in Part 0, the first line names the platform, each line that starts with `$` shows a command, and the lines under it are what the computer printed.

```text
# platform: Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v726, x86-64; ext2 mounted through Linux's ext4 code
$ truncate -s 1G g.img; mkfs.ext2 -q -b 4096 g.img
$ dumpe2fs g.img   (the lines about sizes and the 8 groups)
Block count:              262144
Blocks per group:         32768
Inodes per group:         8192
Group 0: (Blocks 0-32767)
  Primary superblock at 0, Group descriptors at 1-1
  Inode table at 67-578 (+67)
Group 1: (Blocks 32768-65535)
  Backup superblock at 32768, Group descriptors at 32769-32769
  Inode table at 32835-33346 (+67)
```

The first command made the disk. `truncate -s 1G g.img` made a file named `g.img` of 1 GB, and that file serves as the disk. `mkfs.ext2 -q -b 4096 g.img` then made an ext2 file system inside it: `-q` means quietly, and `-b 4096` asks for blocks of 4,096 bytes, that is, 4 KB. The second command asked dumpe2fs for the layout, and a short script ([Section 0.5](index.md#sec-0-5)) kept only the lines about sizes and groups. The end of this part lists the script.

The lines for groups 0 and 1 at the end are read later in this part. First, three lines matter.

- `Block count: 262144`: the disk has 262,144 blocks.
- `Blocks per group: 32768`: each group is 32,768 blocks.
- `Inodes per group: 8192`: each group holds 8,192 inodes.

The last two numbers have reasons. A group has 32,768 blocks because one block of data bitmap tracks exactly that many: [Section 0.3](index.md#sec-0-3) showed that a 4 KB block holds 4,096 × 8 = 32,768 bits, one bit per block. So each group's data bitmap fits in a single block. The 8,192 inodes per group are a choice that mkfs.ext2 made for a disk of this size: one inode for every 16 KB of disk, its usual setting. Every file needs one inode, so this setting is a guess that the average file will be about 16 KB or bigger; then the disk runs out of inodes no sooner than it runs out of space. One group is 131,072 KB (worked out just below), and 131,072 / 16 = 8,192. It is a setting, not a law: a disk meant for many tiny files can be given more inodes.

So the disk has 262,144 / 32,768 = 8 groups. Check it the other way: 8 × 32,768 = 262,144. One group is 32,768 blocks of 4 KB, which is 32,768 × 4 = 131,072 KB, and 131,072 / 1,024 = 128 MB. Check it a second way: the whole disk is 1 GB = 1,024 MB, and 1,024 / 8 = 128 MB per group. The disk holds 8 × 8,192 = 65,536 inodes in all; check: 65,536 / 8 = 8,192 per group.

The second capture, `c1_groups_detail.out`, prints every line dumpe2fs gives for the first three groups. Here is group 0.

```text
$ dumpe2fs g.img   (groups 0, 1 and 2 of 8)
Group 0: (Blocks 0-32767)
  Primary superblock at 0, Group descriptors at 1-1
  Reserved GDT blocks at 2-64
  Block bitmap at 65 (+65)
  Inode bitmap at 66 (+66)
  Inode table at 67-578 (+67)
  32183 free blocks, 8181 free inodes, 2 directories
  Free blocks: 585-32767
  Free inodes: 12-8192
```

Read it from the top. A number in parentheses, such as `(+65)`, is how far the block is from the first block of the group.

- `Primary superblock at 0`: block 0 holds the superblock.
- `Group descriptors at 1-1`: block 1 holds the **group descriptors** (a range such as `1-1` runs from block 1 to block 1, so it is just block 1), a short table that says where each group's bitmaps and inodes are.
- `Reserved GDT blocks at 2-64`: blocks 2 to 64 are kept empty as room for that table to grow, if the disk is ever made bigger. (GDT stands for group descriptor table.) That is 64 − 2 + 1 = 63 blocks.
- `Block bitmap at 65`: ext2 says **block bitmap** for what FFS calls the data bitmap.
- `Inode bitmap at 66`: the inode bitmap.
- `Inode table at 67-578`: this group's part of the inode table, which dumpe2fs calls the group's inode table.

These are the same parts as in an FFS group: the superblock, the bitmaps, the inodes, then the data. The order differs a little. ext2 puts the group descriptors and the reserved blocks right after the superblock, and it puts the block (data) bitmap before the inode bitmap. And, as group 2 below shows, only some groups have a superblock copy. The inode table runs from block 67 to block 578, which is 578 − 67 + 1 = 512 blocks. Those blocks hold 8,192 inodes, so each inode takes 512 × 4,096 / 8,192 = 256 bytes. Check it the other way: 8,192 inodes × 256 bytes = 2,097,152 bytes, and 2,097,152 / 4,096 = 512 blocks.

The last three lines report what is used. `Free inodes: 12-8192` means inodes 1 to 11 are already taken. ext2 sets aside the first 10 inodes for its own use, and the root directory is one of them (inode 2). These numbers are fixed choices of ext2's designers, so every ext2 disk finds its root at the same inode number. Inode 11, the first ordinary one, is `lost+found`, a directory that every new ext2 disk gets (its use comes at the end of this paragraph). So 11 inodes are taken although only 2 directories exist. That leaves 8,192 − 12 + 1 = 8,181 inodes free, which is exactly the `8181 free inodes` printed above it. `Free blocks: 585-32767` gives 32,767 − 585 + 1 = 32,183 free blocks, again exactly the printed count. Blocks 0 to 584 are in use: the 579 blocks up to the end of the inode table, and 6 more (579 to 584). Those 6 hold the first contents of the new disk, which live in group 0: most likely the root directory's data block and the 4 blocks that `lost+found` gets from the start (so that a repair program has room to work in it). The capture does not show which block is which, and it does not show what the sixth block holds. Group 1 has no such extra blocks because nothing has been put there yet. And `2 directories` shows a group holding two directories at once: the disk's root directory, and a directory called `lost+found` that every new ext2 disk gets. It is where a repair program puts files that it finds on the disk without a name.

Groups 1 and 2 come next in the same capture.

```text
Group 1: (Blocks 32768-65535)
  Backup superblock at 32768, Group descriptors at 32769-32769
  Reserved GDT blocks at 32770-32832
  Block bitmap at 32833 (+65)
  Inode bitmap at 32834 (+66)
  Inode table at 32835-33346 (+67)
  32189 free blocks, 8192 free inodes, 0 directories
  Free blocks: 33347-65535
  Free inodes: 8193-16384
Group 2: (Blocks 65536-98303)
  Block bitmap at 65536 (+0)
  Inode bitmap at 65537 (+1)
  Inode table at 65538-66049 (+2)
  32254 free blocks, 8192 free inodes, 0 directories
  Free blocks: 66050-98303
  Free inodes: 16385-24576
```

Group 1 starts at block 32,768, which is 1 × 32,768, and its first block is a **backup superblock**: a copy of the superblock. After it come a copy of the group descriptors and the reserved blocks. Then come the two bitmaps at +65 and +66 and the inode table at +67, the same offsets as in group 0. Group 2 starts at 65,536 = 2 × 32,768, and it has no superblock copy at all. Its block bitmap is at +0, its inode bitmap at +1, and its inode table at +2, which is block 65,536 + 2 = 65,538, as printed.

The free counts check out a second way. Group 1 uses 1 (superblock copy) + 1 (descriptors) + 63 (reserved) + 2 (bitmaps) + 512 (inode table) = 579 blocks, and 32,768 − 579 = 32,189, the printed `32189 free blocks`. Group 2 uses 2 + 512 = 514 blocks, and 32,768 − 514 = 32,254, the printed `32254 free blocks`. Both groups have 8,192 free inodes and 0 directories so far.

The rest of `c1_groups.out` lists every group, with the lines about superblocks and inode tables. Below, its command line is repeated, and the `...` line stands for the lines already shown at the start of this part. Groups 2 to 7 follow.

```text
$ dumpe2fs g.img   (the lines about sizes and the 8 groups)
...
Group 2: (Blocks 65536-98303)
  Inode table at 65538-66049 (+2)
Group 3: (Blocks 98304-131071)
  Backup superblock at 98304, Group descriptors at 98305-98305
  Inode table at 98371-98882 (+67)
Group 4: (Blocks 131072-163839)
  Inode table at 131074-131585 (+2)
Group 5: (Blocks 163840-196607)
  Backup superblock at 163840, Group descriptors at 163841-163841
  Inode table at 163907-164418 (+67)
Group 6: (Blocks 196608-229375)
  Inode table at 196610-197121 (+2)
Group 7: (Blocks 229376-262143)
  Backup superblock at 229376, Group descriptors at 229377-229377
  Inode table at 229443-229954 (+67)
```

The lines `Backup superblock at ...` appear in groups 1, 3, 5 and 7, and nowhere else. ext2 has a rule for this, called **sparse superblocks**. Besides group 0, copies go only in group 1 and in groups whose number is a power of 3, 5 or 7. The numbers 3, 5 and 7 are a choice of ext2's designers: their powers keep the copies few and spread out over the disk. Those are groups 3, 9, 27 and so on, 5, 25 and so on, and 7, 49 and so on. On a disk of 8 groups that leaves groups 1, 3, 5 and 7. So the rule is not "every odd group": on a bigger disk, group 9 has a copy and groups 11 and 13 do not. Powers grow fast, so a big disk gets few copies. Take a large disk of today, with 32,768 groups of 128 MB: 32,768 × 128 = 4,194,304 MB, which is 4,096 GB, or 4 TB (a TB, terabyte, is 1,024 GB). The powers of 3 below 32,768 run from 3 to 19,683 (9 of them), the powers of 5 from 5 to 15,625 (6), and the powers of 7 from 7 to 16,807 (5). With group 1 that makes 1 + 9 + 6 + 5 = 21 copies besides group 0. That is enough to survive a damaged block, and it saves space. On the 1 GB disk, each copy, with its group descriptors and reserved blocks, takes 65 blocks (group 1). On the 4 TB disk, copies sit in 22 of the 32,768 groups (group 0 and 21 more), so the other 32,768 − 22 = 32,746 groups keep that space for data. Each group's first block is its number times 32,768: group 7 starts at 7 × 32,768 = 229,376, as printed, and ends at 262,143, the last block of the disk (262,144 blocks numbered from 0). Figure 2.5 puts the 8 groups in a row and opens up the start of group 0 and of group 2.

<figure markdown="1">
![Figure 2.5. The 1 GB ext2 disk from the captures: 8 groups of 32,768 blocks, with the superblock in group 0 and copies in groups 1, 3, 5 and 7. Below, the start of group 0 and of group 2, opened up: each group has its own bitmaps and its own inode table of 512 blocks. Drawn from c1_groups.out and c1_groups_detail.out.](figs/c1_ext2_groups.svg){width=100%}
<figcaption markdown="1">Figure 2.5. The 1 GB ext2 disk from the captures: 8 groups of 32,768 blocks, with the superblock in group 0 and copies in groups 1, 3, 5 and 7. Below, the start of group 0 and of group 2, opened up: each group has its own bitmaps and its own inode table of 512 blocks. Drawn from c1_groups.out and c1_groups_detail.out.</figcaption>
</figure>

FFS kept a copy of the superblock in every group. This ext2 disk keeps fewer: the original in group 0 and copies in 4 of the other 7 groups. The reason for any copies at all is simple. Without the superblock, nothing else on the disk can be found, because the superblock says where everything is. If it lived in one block only, one damaged block would lose the whole disk. So copies sit in other groups, and a few copies are enough for that.

*The argument in one line:* why check a real disk? a design from 1984 might have been replaced since → so we printed the layout of a fresh 1 GB ext2 disk: 8 groups, each with its own bitmaps and its own inode table → so the groups are still in use | without the superblock the disk cannot be used → one damaged block would lose everything → so copies sit in other groups.

ext4, ext2's descendant and the usual Linux file system today, keeps the same block groups. This part settled that groups are real: a Linux disk made today has 8 of them, each with its own bitmaps and its own inode table. It left open the rule that decides which group a new file gets.

#### The script behind the captures (you can skip this)

The three captures of this chapter and [Chapter 3](#chapter-3) came from one short script, `c1_ext2.sh`. The **shell** is the program that reads typed commands and runs them; a script hands it a whole file of commands instead. This script is written for `bash`, the usual shell on Ubuntu. Here it is in full.

```sh linenums="1"
#!/bin/bash
# W13 class 1 captures: an ext2 file system of 1 GiB, its 8 block groups, and where Linux puts the inodes of
# FFS's example /a/c /a/d /a/e /b/f (OSTEP 41.4). Run as root on Ubuntu 24.04. Writes c1_groups.out, c1_groups_detail.out, c1_place.out.
set -e
PLAT="# platform: Ubuntu 24.04.5 LTS, Linux $(uname -r), x86-64; ext2 mounted through Linux's ext4 code"
rm -f g.img; truncate -s 1G g.img
{ echo "$PLAT"
  echo '$ truncate -s 1G g.img; mkfs.ext2 -q -b 4096 g.img'
  mkfs.ext2 -q -b 4096 g.img
  echo '$ dumpe2fs g.img   (the lines about sizes and the 8 groups)'
  dumpe2fs g.img 2>/dev/null | grep -E "^(Block count|Blocks per group|Inodes per group):|^Group|superblock at|Inode table at"
} > c1_groups.out
{ echo "$PLAT"
  echo '$ dumpe2fs g.img   (groups 0, 1 and 2 of 8)'
  dumpe2fs g.img 2>/dev/null | sed -n '/^Group 0:/,/^Group 3:/p' | grep -v "^Group 3"
} > c1_groups_detail.out
mkdir -p mnt; mount -o loop -t ext2 g.img mnt
{ echo "$PLAT"
  echo '$ mkdir /a /b      (then /a/c /a/d /a/e /b/f, 8 KB each)'
  (cd mnt && mkdir a b && for f in a/c a/d a/e b/f; do head -c 8192 /dev/urandom > $f; done); sync
  echo '$ ls -i /         (-i: show inode numbers)'
  (cd mnt && ls -i | grep -v lost)
  echo '$ ls -i /a /b'
  (cd mnt && ls -i a b)
} > c1_place.out
umount mnt
```

A few words and symbols first. Three small tools appear in the script. `echo` prints the words after it. `grep` keeps only the lines of its input that match a search pattern, and `grep -v` keeps the lines that do not match. `sed` picks out or edits lines as they pass through it.

| symbol | meaning |
|---|---|
| `#` | the rest of the line is a comment, for people; the shell ignores it |
| `>` | send what a command prints into a file, in place of the screen |
| `\|` | outside quotes, a pipe: send what one command prints into the next command as its input |
| `NAME="..."` | store the text in quotes under the name NAME, a **variable** |
| `$NAME` | put the text stored under NAME here |
| `A; B` | run command A, then command B |
| `'...'` | single quotes: use the text inside exactly as written, so a `$` inside stays a plain `$` |
| `"..."` | double quotes: keep the words together as one piece, but still put stored text in place of `$NAME` |
| `{ ... }` | group several commands, so one `>` catches all they print |
| `&&` | run the next command only if this one worked |
| `$(...)` | run the command inside, and put what it prints here |
| `2>/dev/null` | throw away a command's error messages (`/dev/null` is a place that discards whatever is written to it) |
| `for f in A B; do ...; done` | run the commands between `do` and `done` once for each name, with `$f` standing for that name |
| `( ... )` | run the commands inside separately, so a `cd` (change folder) inside does not affect the lines after it |
| `^` | inside a search pattern of `grep` or `sed`: the start of a line |
| `\|` inside the quoted pattern of `grep -E` | or: `"^(A\|B)"` keeps lines that start with A or with B |

What each line does:

- **Line 1** starts with `#!`, which names the program that runs the file: here bash.
- **Lines 2 and 3** are comments. (GiB, on line 2, is the precise name for the GB of [Section 0.4](index.md#sec-0-4), 1,024 MB.) They say what the script makes, and that it must run as the administrator account, called root (a different thing from the root directory), because line 17 needs that right.
- **Line 4**, `set -e`, makes the script stop at the first command that fails, so a broken run cannot write a half-finished capture.
- **Line 5** builds the platform line that starts every capture and stores it in a variable named `PLAT`. Lines 7, 13 and 18 print it with `echo "$PLAT"`. `$(uname -r)` puts in the version of the Linux kernel. The line also says that this ext2 disk is handled by Linux's ext4 code: Linux reads ext2 disks with the same code it uses for ext4.
- **Line 6** removes any old `g.img` (`rm -f`), then makes a new 1 GB file with `truncate -s 1G g.img`.
- **Lines 7 to 12** make `c1_groups.out`. The `echo` lines print the platform line and the command lines that start with `$`. Line 7 puts `$PLAT` in double quotes, so the stored platform line is printed. Lines 8 and 10 put their text in single quotes, so the `$` at their start is printed as a plain `$`. So those `$` lines are labels the script printed, not a person typing. Line 9 makes the file system. Line 11 runs dumpe2fs, and `2>/dev/null` throws away the line it prints about its own version. Then `grep -E` keeps only the lines that start with `Block count`, `Blocks per group`, `Inodes per group` or `Group`, or that contain `superblock at` or `Inode table at`. The `-E` lets the pattern use `|` and parentheses. In its pattern, `^` means the start of a line, and each `|` inside the quotes means "or". That is why this capture has no bitmap lines.
- **Lines 13 to 16** make `c1_groups_detail.out`. `sed -n '/^Group 0:/,/^Group 3:/p'` prints every line from the one that starts `Group 0:` to the one that starts `Group 3:`, and `grep -v "^Group 3"` then drops that last line. What is left is groups 0, 1 and 2 in full. In the `sed` command, `-n` tells sed to print nothing unless asked, `/A/,/B/` picks the lines from one matching A to one matching B, and the final `p` prints them.
- **Line 17** makes an empty folder `mnt` (`mkdir -p`: the `-p` means no error if the folder is already there) and mounts the disk there (Part 0): it attaches `g.img` so that the disk's top directory appears as the folder `mnt`. `-o loop` lets a file act as a disk, and `-t ext2` names the file system.
- **Lines 18 to 25** make `c1_place.out`, the capture of [Section 3.5](#sec-3-5). Line 19 prints the label `$ mkdir /a /b ...`. What really runs is line 20: inside `mnt`, it makes the directories `a` and `b`, then four files, each holding 8,192 random bytes (`head -c 8192` takes the first 8,192 bytes of its input, and `/dev/urandom` is a place that hands out random bytes without end; 8,192 bytes is 8 KB). So `/a` in that capture means the directory `a` at the top of the ext2 disk, not at the top of the Ubuntu computer. `sync` makes the system write everything it is still holding in memory out to the disk. Line 22 lists the disk's top directory with inode numbers (`ls -i`), and `grep -v lost` drops the line for `lost+found`. Line 24 lists the two new directories.
- **Line 26** unmounts the disk, which detaches it again.

You do not need to run anything to follow this guide. To run it yourself, you need a Linux computer where you are the administrator; type `sudo bash c1_ext2.sh` in an empty folder. `sudo` runs a command as root.

### 2.5 <span class="lbl lbl-check">Check yourself</span> What the second question settled {#sec-2-5 data-toc-label="2.5 [Check yourself] What the second question settled"}

!!! settled "Settled"

    FFS cuts the disk into groups. Each FFS group holds a superblock copy, two bitmaps, its own inodes and its own data, so a file can keep its inode and data in one group. (ext2 keeps superblock copies in only some groups, [Section 2.4](#sec-2-4).)

!!! open "Still open"

    A group helps only if the things used together land in the same group. So FFS needs a rule that picks a group for each new directory, and one for each new file.

!!! able "You should now be able to"

    Name the five parts of one FFS group and say why each is there.

Two other causes from [Chapter 1](#chapter-1) were handled on the way. Blocks are now 4 KB, so each trip brings 8 times as many bytes, and bitmaps make long runs of free blocks easy to find.

Try the skill. The superblock copy keeps the disk usable when one copy is damaged. The inode bitmap and the data bitmap say which inode slots and which data blocks of the group are free, and they show long free runs at a glance. The inodes let a file's inode sit in the same group as its data. The data blocks hold the contents, and they are most of the group.

## Chapter 3. Which group a new file or directory goes to {#chapter-3}

*The question this chapter answers: which group does each new file and directory go to?*

### 3.1 <span class="lbl lbl-problem">Problem</span> Groups help only if related things share a group {#sec-3-1 data-toc-label="3.1 [Problem] Groups help only if related things share a group"}

What we have now is a disk cut into groups, each a small file system. Each new file needs a group. Choosing the group means choosing where the file's inode goes, and its data follows into the same group. So every time a user makes a file or a directory, the file system must answer one question: which group.

To see what can go wrong, take a small example of our own. Figure 3.1 shows it.

- The disk has 6 groups, numbered 0 to 5. Each group has room for 8 inodes (8 inode slots, [Section 2.3](#sec-2-3)) and 8 data blocks. Real groups are far bigger.
- A directory takes 1 data block, which holds the list of its names. A file takes 2 data blocks.
- Eight things appear, in this order: (1) the root directory `/`, already on the disk in group 0; (2) `/music`; (3) `/notes`; (4) to (6) the files `/music/m1`, `/music/m2` and `/music/m3`; (7) and (8) the files `/notes/n1` and `/notes/n2`.

In the grids, `M` stands for `/music` and `N` for `/notes`. A letter on the left side of a row is an inode in that group, and the same letter on the right side marks its data blocks.

Here is a rule that sounds fair: **next inode, next group**. Each new inode goes to the group after the one that got the last inode, and after group 5 it wraps around to group 0. No group fills up before the others, and each file's data goes into the same group as its inode.

Apply it. The root is in group 0, so `/music` goes to group 1 and `/notes` to group 2. Then `m1` goes to group 3, `m2` to group 4 and `m3` to group 5. The rule wraps around: `n1` goes to group 0, and `n2` to group 1.

<figure markdown="1">
![Figure 3.1. Our example tree (left) placed by the rule next inode, next group (right): 6 groups, each with 8 inode slots and 8 data blocks. Each file's data is in its inode's group, but the three files of /music (red outline) sit in groups 3, 4 and 5. Our own example, after the idea of OSTEP Section 41.4.](figs/c1_place_naive.svg){width=100%}
<figcaption markdown="1">Figure 3.1. Our example tree (left) placed by the rule next inode, next group (right): 6 groups, each with 8 inode slots and 8 data blocks. Each file's data is in its inode's group, but the three files of /music (red outline) sit in groups 3, 4 and 5. Our own example, after the idea of OSTEP Section 41.4.</figcaption>
</figure>

Where it breaks is the red outline. The three files of `/music` sit in three different groups: 3, 4 and 5. A program that reads them one after another sends the arm to three groups, so the seeks between groups are back. `/notes` fares no better: the directory is in group 2, but `n1` is in group 0 and `n2` in group 1, next to `/music`. The disk has groups, and the rule did not use them to keep anything together.

Check the counts a second way. Eight things were placed, so 8 inode slots are used in all: group 0 holds 2 (`/` and `n1`), group 1 holds 2 (`M` and `n2`), and groups 2, 3, 4 and 5 hold 1 each; 2 + 2 + 1 + 1 + 1 + 1 = 8. Data blocks: 3 directories × 1 + 5 files × 2 = 13, and the grid shows 3 + 3 + 1 + 2 + 2 + 2 = 13.

The question behind a better rule is which files are likely to be used together. Common sense answers it: files in the same directory, such as the source files a compiler reads one after another. So what we need is:

1. a rule that says which things are related;
2. where each kind goes: directories, and files.

This part settled that groups alone do not keep a folder together; the rule that picks the group decides. It left open what a better rule looks like, and the next part applies FFS's rules to the same tree.

### 3.2 <span class="lbl lbl-example">Worked example</span> FFS places /music, /notes and their files, one decision at a time {#sec-3-2 data-toc-label="3.2 [Worked example] FFS places /music, /notes and their files, one decision at a time"}

[Section 3.1](#sec-3-1) ended with a guess from common sense: files of one directory are used together. FFS turns that guess into two rules, one for each kind of thing.

1. **Rule 1, for a new directory.** Put it in a group with few directories and many free inodes. Few directories spreads the directories out, so no group collects all of them. Many free inodes leaves room for the files that will come into the directory later.
2. **Rule 2, for a new file.** Put it in the group of its directory, and put its data blocks in the same group as its inode.

Rule 1 can leave a tie: several groups may have the same, lowest number of directories and the same number of free inodes. In this example we break a tie by taking the lowest-numbered group. That is our choice for the example, not part of FFS's rules. Real systems break ties their own way, and [Section 3.5](#sec-3-5) shows Linux choosing other groups. The two parts of rule 1 can also disagree: one group may have the fewest directories while another has more free inodes. FFS weighs the two in its own way. The examples in this guide avoid that case: in each of them, the groups with the fewest directories also have the most free inodes.

Now place the same tree as in [Section 3.1](#sec-3-1), one decision at a time. Figure 3.2 shows the grid after each step.

<figure markdown="1">
![Figure 3.2. FFS places our example tree in five steps. Step 1: only the root, in group 0. Steps 2 and 3: the directories /music and /notes go to the lowest-numbered of the tied empty groups (rule 1). Steps 4 and 5: each file goes to its directory's group with its 2 data blocks (rule 2). Red outline: what that step placed. Our own example, after the idea of OSTEP Section 41.4.](figs/c1_place_steps.svg){width=100%}
<figcaption markdown="1">Figure 3.2. FFS places our example tree in five steps. Step 1: only the root, in group 0. Steps 2 and 3: the directories /music and /notes go to the lowest-numbered of the tied empty groups (rule 1). Steps 4 and 5: each file goes to its directory's group with its 2 data blocks (rule 2). Red outline: what that step placed. Our own example, after the idea of OSTEP Section 41.4.</figcaption>
</figure>

<!-- anim:w13place:start -->
Step through both placements yourself: the simple rule of Section 3.1, one item at a time, and then FFS's two rules, one decision at a time.

<div class="anim" data-anim="w13place" markdown="0"></div>
<!-- anim:w13place:end -->


1. **Start.** The disk holds only the root directory, `/`. Its inode and its 1 data block are in group 0.
2. **`/music`, a directory, so rule 1.** Group 0 already holds one directory, the root. Groups 1 to 5 hold none, and each has all 8 inode slots free. So groups 1 to 5 tie, and our tie-break takes group 1. `/music` gets its inode and its 1 data block in group 1.
3. **`/notes`, a directory, so rule 1 again.** Groups 0 and 1 now hold one directory each. Groups 2 to 5 hold none and have 8 free inodes each, so they tie, and the tie-break takes group 2.
4. **`m1`, `m2`, `m3`, files in `/music`, so rule 2.** `/music` is in group 1. So each file's inode goes to group 1, and its 2 data blocks go there with it.
5. **`n1`, `n2`, files in `/notes`, so rule 2 again.** `/notes` is in group 2, so both files and their data go to group 2.

The two decisions under rule 1 are easier to see as a table of what each group held at that moment.

| group | directories before step 2 | free inodes before step 2 | directories before step 3 | free inodes before step 3 |
|---|---|---|---|---|
| 0 | 1 | 7 | 1 | 7 |
| 1 | 0 | 8 | 1 | 7 |
| 2 | 0 | 8 | 0 | 8 |
| 3 | 0 | 8 | 0 | 8 |
| 4 | 0 | 8 | 0 | 8 |
| 5 | 0 | 8 | 0 | 8 |

Before step 2, the fewest directories is 0, held by groups 1 to 5, and all five have 8 free inodes: a five-way tie. Before step 3, groups 2 to 5 have 0 directories and 8 free inodes: a four-way tie.

Now count what the groups hold at the end. Group 1 has 4 of its 8 inode slots used (`/music`, `m1`, `m2`, `m3`) and 1 + 3 × 2 = 7 of its 8 data blocks. Group 2 has 3 inodes (`/notes`, `n1`, `n2`) and 1 + 2 × 2 = 5 data blocks. Check the totals against [Section 3.1](#sec-3-1), which placed the same eight things: inodes 1 + 4 + 3 = 8, and data blocks 1 + 7 + 5 = 13. Same totals, different places.

Group 1 is now nearly full: 7 of its 8 data blocks are used. Real groups are far bigger, but any group can fill, and the end of this chapter comes back to that.

This part settled where each item of the tree goes under FFS's two rules: each directory in a group with few directories, which on this fresh disk meant an empty group, and each file with its directory. It left open how much that gains over the rule of [Section 3.1](#sec-3-1), which the next part puts side by side.

### 3.3 <span class="lbl lbl-concept">Concept</span> FFS's rules, unlike the simple rule, keep a folder's files in one group {#sec-3-3 data-toc-label="3.3 [Concept] FFS's rules, unlike the simple rule, keep a folder's files in one group"}

[Section 3.1](#sec-3-1)'s rule and FFS's rules have one thing in common. Both put each file's data blocks in the same group as the file's inode, so neither has the old problem of an inode far from its data. The difference lies elsewhere, and Figure 3.3 shows it by putting the two final grids side by side.

<figure markdown="1">
![Figure 3.3. The same tree under FFS's two rules (left) and under next inode, next group (right). Both keep each file's data in its inode's group. Only FFS's rules keep the three files of /music (red outline) in one group. Our own example, after the idea of OSTEP Section 41.4.](figs/c1_place_compare.svg){width=100%}
<figcaption markdown="1">Figure 3.3. The same tree under FFS's two rules (left) and under next inode, next group (right). Both keep each file's data in its inode's group. Only FFS's rules keep the three files of /music (red outline) in one group. Our own example, after the idea of OSTEP Section 41.4.</figcaption>
</figure>

| | FFS's two rules | next inode, next group |
|---|---|---|
| a file's inode and its data | in one group | in one group |
| the files of `/music` | all in group 1 | in groups 3, 4 and 5 |
| the files of `/notes` | both in group 2, with `/notes` | in groups 0 and 1, away from `/notes` (group 2) |
| reading `m1`, `m2`, `m3` in a row | short trips inside group 1 | a trip between groups each time: 2 such trips |

Count the trips between groups in the last row. Reading `m1`, `m2`, `m3` visits 3 groups under the naive rule, and moving through 3 groups takes 3 − 1 = 2 trips between groups (3 to 4, then 4 to 5). Under FFS it visits 1 group, and 1 − 1 = 0 trips between groups.

The reason FFS wins here is how people work. Files of one directory are often used together, and FFS keeps them in one group, so reading them one after another costs short trips. The textbook sums the idea up as FFS's mantra: "keep related stuff together (and its corollary, keep unrelated stuff far apart)" (Section 41.4). A **mantra** is a short rule repeated until it guides every choice. A **corollary** is a second rule that follows from the first. The first half is rule 2: a file goes with its directory. The second half is rule 1: a new directory goes to a group with few directories, away from the others, where its files will have room. On a fresh disk that is an empty group. Later, when every group already holds some directories, many folders share a group, as [Section 2.3](#sec-2-3) said.

*The argument in one line:* why does FFS win here? files of one directory are often used together → so they should share a group → so FFS's rules, which put a folder's files in one group, win: reading m1, m2, m3 costs 0 trips between groups, against 2 under the simple rule.

This part settled what FFS's rules gain: a folder's files in one group, and folders spread apart. It left open whether the common-sense guess under rule 2 holds for real users, which the next part measures.

### 3.4 <span class="lbl lbl-concept">Concept</span> In real traces, about 40% of opens stay within one folder {#sec-3-4 data-toc-label="3.4 [Concept] In real traces, about 40% of opens stay within one folder"}

Rule 2 rests on common sense: files in one folder are used together. That is a guess about how people work, and a guess can be wrong. If users jumped from one folder to another all the time, keeping a folder in one group would gain little. So the guess needs a check against what real users did.

Such a check needs a record of real work. A **trace** is a record of real file opens, in the order they happened, taken while people used their computers. **SEER** was a research system whose traces the textbook analyzes (Section 41.5). To measure how close two opens are, the textbook uses a distance in the directory tree.

The **distance** between two files opened one after the other is how many levels up the tree you must climb from the deeper of the two files to reach a folder that holds both. The deeper file is the one with more folders above it. Climbing from the deeper file makes the count the same whichever file was opened first. The same file opened twice is a special case: its distance is 0 by definition. Two files in the same folder have distance 1, because one level up is the folder that holds both.

Figure 3.4 shows an example of our own: a folder `thesis` with two subfolders, `text` and `figs`. Someone opens `thesis/text/ch1.tex`, and then `thesis/figs/plot.pdf`. Climb from `ch1.tex`: 1 level up is `text`, which does not hold `plot.pdf`. 2 levels up is `thesis`, which holds both. So the distance is 2. Both files sit at the same depth here, so climbing from `plot.pdf` must give the same count. Check: from `plot.pdf`, 1 level up is `figs`, and 2 levels up is `thesis` again, the first folder that holds both.

<figure markdown="1">
![Figure 3.4. Distance between two opens: how many levels up the tree to the nearest folder that holds both. ch1.tex then ch1.tex: 0. ch1.tex then ch2.tex: 1 (text holds both). ch1.tex then plot.pdf: 2 (only thesis holds both). Our own example, after the idea of OSTEP Section 41.5.](figs/c1_distance.svg){width=100%}
<figcaption markdown="1">Figure 3.4. Distance between two opens: how many levels up the tree to the nearest folder that holds both. ch1.tex then ch1.tex: 0. ch1.tex then ch2.tex: 1 (text holds both). ch1.tex then plot.pdf: 2 (only thesis holds both). Our own example, after the idea of OSTEP Section 41.5.</figcaption>
</figure>

| first open | next open | nearest folder holding both | distance |
|---|---|---|---|
| `thesis/text/ch1.tex` | `thesis/text/ch1.tex` | (the same file) | 0 |
| `thesis/text/ch1.tex` | `thesis/text/ch2.tex` | `text` | 1 |
| `thesis/text/ch1.tex` | `thesis/figs/plot.pdf` | `thesis` | 2 |

Now the measured facts, from the SEER traces (Section 41.5). About 7% of opens were the same file as the open before, distance 0. Nearly 40% were the same file or another file in the same folder, distance 0 or 1. And about 25% more were at distance 2, which brings the total for distance 0 to 2 to about 40 + 25 = 65%. Figure 3.5 draws these shares as one bar.

<figure markdown="1">
![Figure 3.5. Where the next open lands in the SEER traces, as shares of all opens: about 7% at distance 0, nearly 40% at distance 0 or 1, about 65% at distance 0 to 2. The values are the textbook's (Section 41.5); the split into 7, 33, 25 and 35 and the single-bar design are ours.](figs/c1_seer_bar.svg){width=100%}
<figcaption markdown="1">Figure 3.5. Where the next open lands in the SEER traces, as shares of all opens: about 7% at distance 0, nearly 40% at distance 0 or 1, about 65% at distance 0 to 2. The values are the textbook's (Section 41.5); the split into 7, 33, 25 and 35 and the single-bar design are ours.</figcaption>
</figure>

The bar splits the shares by subtraction. Distance exactly 1 is about 40 − 7 = 33%. Distance more than 2 is about 100 − 65 = 35%. Check that the four parts fill the bar: 7 + 33 + 25 + 35 = 100.

The idea being tested has a name: **locality**, the habit of using again what is near, either the same file or a file close by in the tree. The numbers support rule 2. Roughly two opens in five are the same file or the same folder. About 7 of those 40 points are reopens of the same file, and the cache of Part 0 often serves those from memory, with no trip at all. The other 33 or so are another file in the same folder. Under FFS that folder sits in a single group, so those opens cost short trips.

Rule 2 does not catch everything. Distance 2, like `text` and `figs` under one folder `thesis`, means two different directories, and rule 1 tends to put them in different groups. So those opens, about a quarter of the total, still cost longer trips between groups.

*The argument in one line:* why does the trace support FFS? about 7% of opens reopen the same file → so the cache often serves them, with no trip | about 33% open another file in the same folder → so keeping each folder in one group, as FFS does, makes those opens short trips | about 25% are at distance 2, in two different directories → so those still cost longer trips | of the 65% of opens within distance 2, FFS's groups make the biggest single share, about 33%, short trips → so the trace supports FFS, with distance 2 as its limit.

This part settled that rule 2's guess holds for real users often enough to matter, and where it misses. It left open whether a real file system follows the two rules, which the next part checks on Linux.

### 3.5 <span class="lbl lbl-machine">Real machine</span> In one run on an ext2 disk, each file's inode landed in its folder's group {#sec-3-5 data-toc-label="3.5 [Real machine] In one run on an ext2 disk, each file's inode landed in its folder's group"}

[Section 3.2](#sec-3-2) placed a tree on paper, with FFS's rules applied by hand. Linux's ext2 descends from FFS's ideas, so its placement should show the same pattern: folders spread out, and each file in its folder's group. (The disk is ext2, but Linux mounted it through its ext4 code, as the platform line says, so that code made the placement choices. This run fits FFS's rules, but one run cannot show that the code follows them exactly.) To check, we went back to the 1 GB ext2 disk of [Section 2.4](#sec-2-4) and made two folders and four files on it. The capture used a two-folder, four-file shape: folders `/a` and `/b`, three files `c`, `d`, `e` in `/a` and one file `f` in `/b`, each file 8 KB, which is 2 blocks of 4 KB, so that every file has data on the disk. Here `/` means the top directory of the ext2 disk, as the script at the end of [Section 2.4](#sec-2-4) explains.

```text
# platform: Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v726, x86-64; ext2 mounted through Linux's ext4 code
$ mkdir /a /b      (then /a/c /a/d /a/e /b/f, 8 KB each)
$ ls -i /         (-i: show inode numbers)
49153 a
32769 b
$ ls -i /a /b
a:
49154 c
49155 d
49156 e

b:
32770 f
```

`mkdir` makes a directory. `ls -i` lists names with their inode numbers. The capture does not say which group each inode is in, but the number tells us. Each group holds 8,192 inodes, numbered in order, so the group follows from a division.

The rule needs one adjustment first. Inode numbers start at 1, not at 0. So group 0 holds inodes 1 to 8,192, and inode 8,193 is the first of group 1. Subtracting 1 shifts the numbers to start at 0, and then dividing by 8,192 and rounding down gives the group:

group = (inode number − 1) / 8,192, rounded down.

[Section 2.4](#sec-2-4)'s capture confirms the start of group 1: it printed `Free inodes: 8193-16384` for group 1, and (8,193 − 1) / 8,192 = 1 exactly.

Now apply the rule to the capture.

- `/a` has inode 49,153. (49,153 − 1) / 8,192 = 49,152 / 8,192 = 6 exactly, so group 6.
- `/b` has inode 32,769. (32,769 − 1) / 8,192 = 32,768 / 8,192 = 4 exactly, so group 4.
- `c`, `d`, `e` have inodes 49,154 to 49,156. (49,154 − 1) / 8,192 = 6.0001…, rounded down to 6; the next two give 6 as well. So all three are in group 6, with `/a`.
- `f` has inode 32,770. (32,770 − 1) / 8,192 = 4.0001…, rounded down to 4. So `f` is in group 4, with `/b`.

Check it a second way, with the range of each group. Group g holds inodes g × 8,192 + 1 to (g + 1) × 8,192. Group 6 holds 6 × 8,192 + 1 = 49,153 to 7 × 8,192 = 57,344, and 49,153 to 49,156 are inside it. Group 4 holds 4 × 8,192 + 1 = 32,769 to 5 × 8,192 = 40,960, and 32,769 and 32,770 are inside it. Figure 3.6 marks both groups.

<figure markdown="1">
![Figure 3.6. Where the inodes of the capture landed on the 1 GB ext2 disk: /a and its three files in group 6, /b and its file in group 4. Under each group, the inode numbers it holds. Drawn from c1_place.out and the 8,192 inodes per group printed by dumpe2fs.](figs/c1_place_ext2.svg){width=100%}
<figcaption markdown="1">Figure 3.6. Where the inodes of the capture landed on the 1 GB ext2 disk: /a and its three files in group 6, /b and its file in group 4. Under each group, the inode numbers it holds. Drawn from c1_place.out and the 8,192 inodes per group printed by dumpe2fs.</figcaption>
</figure>

Both rules show in this run. The two folders were spread to two different groups, 6 and 4, as rule 1 would do. Each file's inode sits in its folder's group, as rule 2 says. One thing differs from [Section 3.2](#sec-3-2): Linux did not take the lowest-numbered groups. Groups 1 to 7 were all empty, and Linux chose 6 and then 4. One run cannot show how Linux chose those two groups. Its choices fit rule 1, since every group it could pick held no directory, but Linux may weigh other things too, and a second run on a new disk may pick other groups. The tie-break of [Section 3.2](#sec-3-2) was only our choice for the example.

One more caution. This capture checks only the inodes. Where Linux puts the data blocks of small files follows more rules of its own, so the capture says nothing about them.

*The argument in one line:* how does this run show FFS's rules, and why minus 1? the formula turns each inode number into a group → so we can read where things landed: with groups 1 to 7 all empty before, the folders went to groups 6 and 4, and each file to its folder's group → so this run fits rule 1 and rule 2 | inode numbers start at 1 → group 0 holds inodes 1 to 8192 → so inode 8193 is the first of group 1, and the rule subtracts 1.

This part settled that in one small run on a real Linux file system, two folders and four files, the folders were spread out and each file's inode landed in its folder's group, as FFS's rules say. One run does not prove a rule, but it matches the rules, at least for inodes. It closes the third question, and the next part gathers what it settled.

### 3.6 <span class="lbl lbl-check">Check yourself</span> What the third question settled {#sec-3-6 data-toc-label="3.6 [Check yourself] What the third question settled"}

!!! settled "Settled"

    A new directory goes to a group with few directories and many free inodes. A file goes to its directory's group, with its data. Real traces show this is often right.

!!! open "Still open"

    Rule 2 keeps a file with its directory. One very big file would then fill that group, and the files that belong near it would find no room. The fourth question asks what FFS does then.

!!! able "You should now be able to"

    Place a new directory and its files on a table of groups, and say why each goes where it does.

Try it on the final grid of [Section 3.2](#sec-3-2). The user makes a new directory `/photos`, then its file `/photos/p1`. `/photos` is a directory, so rule 1 applies. Groups 0, 1 and 2 hold one directory each. Groups 3, 4 and 5 hold none and have all 8 inode slots free, so they tie, and our tie-break takes group 3. `p1` is a file in `/photos`, so rule 2 sends it to group 3, with its 2 data blocks. Group 3 then uses 2 inode slots and 1 + 2 = 3 data blocks.

## Chapter 4. What FFS does with one very large file {#chapter-4}

*The question this chapter answers: what does FFS do with one very large file?*

### 4.1 <span class="lbl lbl-problem">Problem</span> One big file can fill its whole group {#sec-4-1 data-toc-label="4.1 [Problem] One big file can fill its whole group"}

What we have are the two placement rules of [Section 3.2](#sec-3-2). Rule 1 sends a new directory to a group with few directories and many free inodes, so the directories spread out over the disk. Rule 2 sends a new file to its directory's group, with its inode and its data together. [Section 3.3](#sec-3-3) showed why this pays: the files of one folder sit in one group, so reading them one after another costs only short trips of the arm.

Rule 2 quietly assumes that a file is small next to its group. Most files are. A few are not, such as a video, a disk image or a large database. Here is what happens to one of them.

Take a new example with bigger groups. Each group now has 8 inode slots and 24 data blocks. (In [Section 3.2](#sec-3-2) a group had 8 data blocks; 24 makes room for a big file.) The root directory `/` is in group 0, as before, and it uses 1 data block there. Now create one big file, `/video`, of 20 blocks, in the root directory.

Rule 2 says a file goes to its directory's group. The directory of `/video` is `/`, which is in group 0. So the inode of `/video` goes to group 0, and so do all 20 of its data blocks. From here on, a file's blocks are counted from 0, as file systems count them: `/video` has blocks 0 to 19, drawn v0 to v19. (The names P1, P2 of [Section 1.3](#sec-1-3) counted from 1.) Figure 4.1 shows the result.

<figure markdown="1">
![Figure 4.1. Rule 2 alone. The root directory uses 1 data block of group 0, and the 20 blocks of /video, numbered v0 to v19 in file order, use 20 more. Group 0 has 3 free data blocks left, while groups 1 to 5 stay empty. Our own numbers, after the idea of the example in OSTEP Section 41.6.](figs/c1_bigfile_fills.svg){width=100%}
<figcaption markdown="1">Figure 4.1. Rule 2 alone. The root directory uses 1 data block of group 0, and the 20 blocks of /video, numbered v0 to v19 in file order, use 20 more. Group 0 has 3 free data blocks left, while groups 1 to 5 stay empty. Our own numbers, after the idea of the example in OSTEP Section 41.6.</figcaption>
</figure>

Count the used blocks of group 0: the root's 1 block plus the 20 blocks of `/video` makes 1 + 20 = 21 of the 24. That leaves 24 − 21 = 3 free blocks. Check it the other way: 3 free + 20 for the file + 1 for the root = 24, the whole group.

Where it breaks is the next file. Every other file you create in `/` should, by rule 2, go to group 0, next to its directory. Only 3 data blocks are left there. One more small file of 2 blocks still fits, and then 1 block is left. The second small file of the root directory finds no room, and FFS must put it in some other group, far from its directory. So one big file has undone, for its whole directory, what rule 2 was built to give. The groups 1 to 5 sit empty while group 0 is full.

The first fix that comes to mind is to spread a big file over several groups. That has a price of its own. Reading a file from its first block to its last, in order, is one of the most common things a program does. (Reading in order like this is called **sequential** reading.) If the file is spread over groups, the arm must make a long trip, a seek, each time the reading moves from one group to the next. If every block sat in a different group, every block would cost a seek, and we would be back to the slow disk of [Chapter 1](#chapter-1).

So what we need is two things at once.

1. Keep one big file from filling a group.
2. Do it without paying a seek for every block when the file is read in order.

The way out is to cut the big file into pieces that are each big enough. Then a sequential read pays one seek per piece, not one per block, and if the pieces are big, those seeks are rare.

This part settled what goes wrong: rule 2 alone lets one big file swallow its group. It left open how FFS spreads such a file, and how big each piece must be, and the next part gives FFS's answer.

### 4.2 <span class="lbl lbl-concept">Concept</span> FFS puts each chunk of a big file in another group {#sec-4-2 data-toc-label="4.2 [Concept] FFS puts each chunk of a big file in another group"}

[Section 4.1](#sec-4-1) asked for two things: no group may fill up with one file, and a sequential read must not pay a seek per block. FFS answers with one exception to rule 2, and only big files ever meet it.

Two words first. A **chunk** is a run of a file's blocks that are kept together in one group. The **large-file exception** is the rule that a big file's first blocks stay with its inode (4 blocks in our toy example, the 12 direct blocks in real FFS), and each later chunk goes to another group: the next chunk to one group, the chunk after that to yet another, and so on. It is the one exception to rule 2. Everything else in [Chapter 3](#chapter-3) still holds.

In our example, set the chunk size to 4 blocks. The first 4 blocks of `/video`, blocks 0 to 3, stay in group 0 with the inode. The next 4 go to another group, and FFS prefers one that is little used, so that the chunk does not crowd a busy group and the chunks spread out. In our example groups 1 to 5 are all empty, so they tie, and, as in [Section 3.2](#sec-3-2), our example takes the lowest-numbered one. So blocks 4 to 7 go to group 1, blocks 8 to 11 to group 2, and so on. Figure 4.2 shows where every block ends up.

<figure markdown="1">
![Figure 4.2. With the large-file exception and chunks of 4 blocks. Blocks 0 to 3 of /video stay in group 0 with the inode; each further chunk of 4 goes to the next empty group. Group 0 keeps 19 free data blocks for the other files of /. Our own numbers, after the idea of the example in OSTEP Section 41.6.](figs/c1_bigfile_chunks.svg){width=100%}
<figcaption markdown="1">Figure 4.2. With the large-file exception and chunks of 4 blocks. Blocks 0 to 3 of /video stay in group 0 with the inode; each further chunk of 4 goes to the next empty group. Group 0 keeps 19 free data blocks for the other files of /. Our own numbers, after the idea of the example in OSTEP Section 41.6.</figcaption>
</figure>

The numbers check out. There are 5 chunks, in groups 0, 1, 2, 3 and 4, and 5 × 4 = 20 blocks, the whole file. Group 0 now uses the root's 1 block and 4 blocks of `/video`, so 1 + 4 = 5 of its 24, and 24 − 5 = 19 blocks stay free for the other files of `/`. Compare that with the 3 free blocks of [Section 4.1](#sec-4-1). No group is more than 5 / 24 full, about a fifth.

Our chunk of 4 blocks is a toy size, chosen so the picture fits. Real FFS did not pick its chunk size by calculation. It followed the shape of the inode, which Part 0 described.

- An inode holds 12 **direct pointers**: the block numbers of the file's first 12 blocks, written in the inode itself. FFS keeps those 12 blocks in the inode's own group. With 4 KB blocks, that is 12 × 4 KB = 48 KB. A file of 48 KB or less never meets the exception at all. The 48 KB cutoff is FFS's fixed choice: every file past its first 48 KB spreads in 4 MB chunks, even one far too small to fill a group. The toy example's group that fills up is why the rule exists; real FFS applies it to every file past 48 KB.
- After that, a file's block numbers sit in an **indirect block**: a block that holds nothing but block numbers. A big file has many indirect blocks, one for every further 1,024 blocks. The inode's single indirect pointer names the first one; the double indirect pointer of Part 0 leads to the further ones. FFS puts each indirect block, and all the blocks it lists, in a new group. So one chunk is one indirect block's share of the file. That boundary is convenient: the list of block numbers and the blocks it names sit together, so reading a chunk needs one positioning for both.

Figure 4.3 draws the rule.

<figure markdown="1">
![Figure 4.3. Real FFS. The 12 blocks named by the direct pointers stay in the inode's group. Each indirect block, with the 1024 blocks it lists, goes to another group: 4 MB per chunk. Design facts: 4 KB blocks and 4-byte block numbers. After the idea of OSTEP Section 41.6.](figs/c1_ffs_real_chunks.svg){width=100%}
<figcaption markdown="1">Figure 4.3. Real FFS. The 12 blocks named by the direct pointers stay in the inode's group. Each indirect block, with the 1024 blocks it lists, goes to another group: 4 MB per chunk. Design facts: 4 KB blocks and 4-byte block numbers. After the idea of OSTEP Section 41.6.</figcaption>
</figure>

Here is why each chunk is 4 MB. Two design facts set it: a block is 4 KB, which is 4096 bytes, and a block number takes 4 bytes (32 bits). An indirect block is one block, so it holds 4096 / 4 = 1024 block numbers. Each of those numbers names one block of 4 KB, so one indirect block covers 1024 × 4 KB = 4096 KB. Since 1 MB is 1024 KB, that is 4096 / 1024 = 4 MB. Check it the other way: 4 MB is 4 × 1024 = 4096 KB, and 4096 KB / 4 KB per block = 1024 blocks, exactly the numbers one indirect block holds. So each indirect block's share fills one chunk of 4 MB, and the chunk size fell out of the inode's shape with no extra thought.

*The argument in one line:* why chunks in other groups, and why 4 MB? one big file in one group would fill it → so it must spread over groups, and spreading block by block would cost a seek per block → so it spreads in big chunks, one per group, and no group fills | an indirect block and the blocks it names belong together → so FFS puts each indirect block, with the 4096 / 4 = 1024 blocks it lists, in a new group → so one chunk is 1024 blocks of 4 KB = 4 MB.

The exception has a cost, and it is the one [Section 4.1](#sec-4-1) feared. A sequential read of `/video` now moves to another group after every chunk, and each move is a seek. In our toy example that is a seek after every 4 blocks. Take a 40 MB file in real FFS. It holds 40 × 1,024 = 40,960 KB. The first 48 KB stay in the inode's group, which leaves 40,960 − 48 = 40,912 KB. Chunks of 4 MB are 4,096 KB each, and 40,912 / 4,096 ≈ 9.99. So the rest of the file is 10 chunks, the last one a little short, and reading it in order moves to another group 10 times: about 10 seeks.

This part settled how FFS spreads a big file: one chunk per group, 4 MB per chunk in real FFS. It left open whether a seek per chunk is cheap enough, and the next part works that out.

### 4.3 <span class="lbl lbl-example">Worked example</span> Big enough chunks make the seeks between them cheap {#sec-4-3 data-toc-label="4.3 [Worked example] Big enough chunks make the seeks between them cheap"}

What we have is a big file in chunks, one chunk per group, with a seek between chunks. Where it might break is speed. If every chunk costs a trip of the arm, then a sequential read could spend most of its time moving instead of reading, which is the disease of [Chapter 1](#chapter-1) again. So we need to know how big a chunk must be for the trips not to matter. That is a question with a number for an answer, so we work it out on a model disk.

First the words. Part 0 split the cost of one request into a seek, a rotation and a transfer, and named the first two together. **Positioning** is the time before any data arrives: the seek, which moves the arm, plus the wait for the platter to turn the block under the head. The **transfer rate** is how fast the data then flows, in megabytes per second (MB/s). The **peak** is the most the disk can deliver: what it gives when it reads one long run with no positioning at all.

The idea that saves us has a name. **Amortization** means paying a fixed cost less often, by doing more work each time it is paid. Here the fixed cost is one positioning per chunk. The work bought with it is reading the chunk. A bigger chunk reads for longer per positioning, so the positioning becomes a smaller share of the total time. Figure 4.4 shows three chunk sizes on the same time scale.

<figure markdown="1">
![Figure 4.4. Every chunk costs one positioning of 8 ms (red). A bigger chunk then reads for longer (blue), so the 8 ms become a smaller share of the time: half for 819.2 KB, about a sixth for FFS's 4 MB, a tenth for 7.2 MB. Our model disk, after the idea of the example in OSTEP Section 41.6.](figs/c1_amortize_time.svg){width=100%}
<figcaption markdown="1">Figure 4.4. Every chunk costs one positioning of 8 ms (red). A bigger chunk then reads for longer (blue), so the 8 ms become a smaller share of the time: half for 819.2 KB, about a sixth for FFS's 4 MB, a tenth for 7.2 MB. Our model disk, after the idea of the example in OSTEP Section 41.6.</figcaption>
</figure>

Our model disk has two numbers, both chosen for this guide. They are round on purpose, so that the arithmetic comes out easy. The real drive of [Section 0.2](index.md#sec-0-2) has less round numbers, but the method works the same way on it, or on any drive.

- Positioning takes 8 ms (milliseconds; 1 ms is 1/1000 of a second).
- The transfer rate is 100 MB/s.

**Step 1: how much the disk reads in one millisecond.** 100 MB/s is 100 × 1024 = 102,400 KB in 1000 ms. So in one millisecond it reads 102,400 / 1000 = 102.4 KB. Written as one chain of units:

100 MB/s × 1024 KB/MB × 1 s / 1000 ms = 102.4 KB per ms.

**Step 2: half of the peak.** First, the link between time and speed. While the disk positions, it delivers nothing; while it reads, it delivers its full transfer rate. So over one chunk:

share of the peak = reading time / (positioning time + reading time).

Say we are content with half of the peak. Then half our time goes to positioning and half to reading. Positioning takes 8 ms per chunk, so reading must also take 8 ms per chunk. In 8 ms the disk reads 8 × 102.4 = 819.2 KB. So a chunk of 819.2 KB gives half of the peak. Check it a second way, in seconds: 8 ms is 0.008 s, and 100 MB/s × 0.008 s = 0.8 MB, which is 0.8 × 1024 = 819.2 KB. The two ways agree.

**Step 3: 90% of the peak.** Now we want 90% of the time spent reading and only 10% positioning. Reading must take 9 times as long as positioning, because 90 / 10 = 9. So the chunk is 9 times the half-peak chunk: 9 × 819.2 = 7372.8 KB, and 7372.8 / 1024 = 7.2 MB. Check it through time: if 8 ms is 10% of the total, the total is 80 ms, of which 80 − 8 = 72 ms is reading, and 72 × 102.4 = 7372.8 KB. Same answer.

**Step 4: 99% of the peak.** Reading must take 99 times as long as positioning (99 / 1 = 99). So the chunk is 99 × 819.2 = 81,100.8 KB, which is 81,100.8 / 1024 = 79.2 MB. Check it in MB: 99 × 0.8 MB = 79.2 MB.

The general rule follows from the same steps. To get a share p of the peak, reading must fill p of the time and positioning the rest, 1 − p. So read p / (1 − p) times as long as you position. For p = 0.5 that is 0.5 / 0.5 = 1. For p = 0.9 it is 0.9 / 0.1 = 9. For p = 0.99 it is 0.99 / 0.01 = 99. Those are exactly the three factors used above.

**Step 5: FFS's own 4 MB chunk on this disk.** A 4 MB chunk is 4096 KB. At 102.4 KB per ms it reads for 4096 / 102.4 = 40 ms. Each chunk then costs 8 ms of positioning plus 40 ms of reading, 48 ms in all, and 40 / 48 ≈ 0.83, so about 83% of the peak. Check it with the rule: here reading takes 40 / 8 = 5 times as long as positioning, and p / (1 − p) = 5 means p = 5 × (1 − p) = 5 − 5p. Adding 5p to both sides gives 6p = 5, so p = 5 / 6 ≈ 0.83. So the 4 MB chunk FFS read off its inode reaches about 83% of the peak on our model disk, without any calculation behind it.

| share of the peak | reading time per 8 ms of positioning | chunk size |
|---|---|---|
| 50% | 1 × 8 = 8 ms | 819.2 KB |
| about 83% | 5 × 8 = 40 ms | 4 MB (FFS's chunk) |
| 90% | 9 × 8 = 72 ms | 7.2 MB |
| 99% | 99 × 8 = 792 ms | 79.2 MB |

Figure 4.5 draws the whole curve. Its vertical axis is a **log scale** (Part 0): each step up is 10 times more.

<figure markdown="1">
![Figure 4.5. The chunk size needed for each share of the peak, on our model disk (positioning 8 ms, transfer 100 MB/s). The size grows slowly up to about 80%, then very fast: 819.2 KB for 50%, 7.2 MB for 90%, 79.2 MB for 99%. FFS's 4 MB chunk sits at about 83%. Our own model disk, after the idea of OSTEP Figure 41.2.](figs/c1_amortize_chart.svg){width=100%}
<figcaption markdown="1">Figure 4.5. The chunk size needed for each share of the peak, on our model disk (positioning 8 ms, transfer 100 MB/s). The size grows slowly up to about 80%, then very fast: 819.2 KB for 50%, 7.2 MB for 90%, 79.2 MB for 99%. FFS's 4 MB chunk sits at about 83%. Our own model disk, after the idea of OSTEP Figure 41.2.</figcaption>
</figure>

The curve teaches one thing at a glance: the closer you want to get to the peak, the faster the chunk size grows. Going from 50% to 90% multiplies the chunk by 9. Going from 90% to 99% multiplies it by 11 more (99 / 9 = 11).

There is also a trend over the years. Disk makers keep packing more bits into the same surface, so the transfer rate improves fast. The arm and the spin are mechanical, and they improve slowly. So positioning costs about as much as before, while each millisecond of reading brings more bytes. To keep the same share of the peak, chunks must grow over the years.

The reason all this works fits in one line. Each chunk costs one positioning, 8 ms on our model disk. A bigger chunk spends more time reading for that one positioning. So the share of time spent moving shrinks.

*The argument in one line:* why do bigger chunks help? each chunk costs one positioning, 8 ms on our model disk, and share of the peak = reading time / (positioning time + reading time) → so a bigger chunk, with more reading per positioning, gets a bigger share → so for a share p, p = r / (t + r) with reading time r and positioning time t, which gives r = p / (1 − p) × t: 8 ms for 50%, 72 ms for 90%.

This part settled that the seeks between chunks are cheap when the chunks are big, and how big is big enough for a given share of the peak. With that, every placement rule of FFS is on the table. The next part puts them in one order.

### 4.4 <span class="lbl lbl-concept">Concept</span> Where FFS puts a new thing: three questions in order {#sec-4-4 data-toc-label="4.4 [Concept] Where FFS puts a new thing: three questions in order"}

We now have three placement rules, met in three different parts: rule 1 for directories ([Section 3.2](#sec-3-2)), rule 2 for files ([Section 3.2](#sec-3-2)) and the large-file exception ([Section 4.2](#sec-4-2)). Each was explained on its own. But FFS must make one decision each time something new needs space, and with three rules it needs to know which rule applies. The rules give the answer if they are asked as questions, in a fixed order.

Figure 4.6 draws the three questions, with the examples of this guide.

<figure markdown="1">
![Figure 4.6. Every placement decision of FFS, as three questions asked in order. The first "yes" decides where the new thing goes. A new block stays with its file unless it lies past the file's first blocks. Our own examples from Sections 3.2 and 4.2.](figs/c1_three_questions.svg){width=100%}
<figcaption markdown="1">Figure 4.6. Every placement decision of FFS, as three questions asked in order. The first "yes" decides where the new thing goes. A new block stays with its file unless it lies past the file's first blocks. Our own examples from Sections [3.2](#sec-3-2) and [4.2](#sec-4-2).</figcaption>
</figure>

1. **Is it a new directory?** Then it goes to a group with few directories and many free inodes (rule 1). In [Section 3.2](#sec-3-2), `/music` went to group 1 and `/notes` to group 2.
2. **If not, is it a new file?** Then it goes to its directory's group, inode and all (rule 2). In [Section 3.2](#sec-3-2), `/music/m1`, `/music/m2` and `/music/m3` went to group 1, with `/music`.
3. **If not, is it a new block of an existing file?** Then it stays in the file's own group, next to its inode, if it is among the file's first blocks (4 in our toy example, 12 in real FFS). If it lies past them, the next chunk goes to another group (the large-file exception). In [Section 4.2](#sec-4-2), `/video` went in chunks of 4 blocks to groups 0 to 4.

The questions are asked in this order, and the first "yes" decides. The order matters. A directory is a special kind of file ([Section 0.3](index.md#sec-0-3)), so a new directory would also answer "yes" to question 2. It must be asked about first, so that rule 1, not rule 2, places it. That order also fits how the decisions depend on each other. A directory decides where its files will live, because rule 2 sends every file to its directory's group. So the directory must be placed first, and placed well: spread out, with free inodes for the files to come. A file then only has to follow its directory, which takes no choice at all. Its blocks come later, one at a time as it grows, and question 3 places each one: the first blocks with the file, the later ones in chunks elsewhere. Only a file larger than its first blocks (48 KB in real FFS) has blocks past them, so the exception is the last branch of the last question.

*The argument in one line:* why this order? a directory is also a file → so it must be asked about first, or rule 2 would place it → so rule 1 places each directory, and its files then follow it | a file's blocks arrive after the file exists → so they are asked about last, and only blocks past the first ones, which only a big file has, go to other groups.

This part settled the placement rules of this chapter, as three questions in a row. One case stays outside them: when the group a rule picks is full, FFS sends the new thing to another group ([Section 4.1](#sec-4-1)). The next part checks what the fourth question settled.

### 4.5 <span class="lbl lbl-check">Check yourself</span> What the fourth question settled {#sec-4-5 data-toc-label="4.5 [Check yourself] What the fourth question settled"}

!!! settled "Settled"

    A big file is cut into chunks, and each chunk goes to another group, so no group fills up. Chunks that are big enough make the seeks between them a small share of the time.

!!! open "Still open"

    Everything so far was about speed. None of it helps if the power fails in the middle of an update. The next class asks what a crash does to a file system, and how to recover.

!!! able "You should now be able to"

    Compute how big a chunk must be for half of a disk's peak, given its positioning time and its transfer rate.

Try it on a disk with positioning 5 ms and transfer 50 MB/s. The disk reads 50 × 1024 / 1000 = 51.2 KB per ms. Half of the peak means reading as long as positioning, 5 ms, so the chunk is 5 × 51.2 = 256 KB. Check it in seconds: 50 MB/s × 0.005 s = 0.25 MB, and 0.25 × 1024 = 256 KB.

## <span class="lbl lbl-summary">Summary</span> What the first class settled {#summary-1 data-toc-label="[Summary] What the first class settled"}

The four questions of the first class, with their answers. Each answer fixed one thing and brought a cost, and the cost was the next question.

1. **Why was the first UNIX file system so slow?** It made the arm move too much for too little data. A file's inode sat far from its data, the free list scattered files across the disk, and 512-byte blocks made each trip carry little. What it found: where a hard disk spends its time, which is moving, not reading. That is why it reached only about 2% of the disk's bandwidth.
2. **How does the Berkeley Fast File System (FFS) divide the disk into groups?** Into groups of blocks that sit close together: nearby tracks in FFS, runs of consecutive block numbers in Linux. In FFS each group holds a copy of the superblock (ext2 keeps copies in only some groups), two bitmaps, its own inodes and its own data. FFS also moved to 4 KB blocks. Problem solved: a file's inode and data can sit together in one group, and the bitmaps make runs of free blocks easy to find. The cost: a group helps only if the things used together share it, which needs a rule (the third question).
3. **Which group does each new file and directory go to?** Directories spread out to groups with few directories and many free inodes (rule 1). Files stay with their directory (rule 2). Problem solved: one folder's files sit in one group, so reading them in a row costs short trips, and real traces show that this is often what people do. The cost: files that share only a folder two levels up are not helped. For example, `thesis/text/ch1.tex` and `thesis/figs/plot.pdf` (distance 2, [Section 3.4](#sec-3-4)) usually end up in different groups.
4. **What does FFS do with one very large file?** It cuts the file into chunks and puts each chunk in another group: the first 12 blocks stay with the inode, then each 4 MB chunk goes elsewhere. Big chunks amortize the seeks between them: on our model disk a 4 MB chunk keeps about 83% of the peak. Problem solved: no group fills up with one file. The cost: one seek per chunk when the file is read in order.

The words of the class: bandwidth, fragmentation, disk aware, Fast File System (FFS), cylinder group, block group, the mantra, locality, distance, large-file exception, chunk, positioning, peak, amortization.

In short: a hard disk is fast only when the arm stays still. FFS keeps related things together, a file with its inode and a folder's files in one group, and keeps unrelated things apart, spreading the directories and the chunks of a big file. Its whole lesson fits in the textbook's last words on it: "treat the disk like it's a disk" (Section 41.8).

Everything in this class was about speed. None of it protects the disk if the power fails halfway through an update, such as creating a file, which writes several blocks. The next class asks what a crash does to a file system, and how a journal, a record written before the update itself, lets it recover (OSTEP chapter 42).

## Going deeper (optional) {#extras-1}

These three parts go past what the first class needs. Each one is tagged with the question of the class it deepens. Q1 is why the first UNIX file system was slow ([Chapter 1](#chapter-1)). Q2 is how FFS divides the disk and what else it changed ([Chapter 2](#chapter-2)). [Extra 1](#extra-1) and [Extra 2](#extra-2) are two more ways FFS fought the costs of [Chapter 1](#chapter-1): wasted space inside big blocks, and a block that spins past the head just before it is asked for. [Extra 3](#extra-3) is about something else: features that made FFS pleasant to use. Read any of them on its own. Each one explains its words again and points back to the section where an idea was first built.

### Extra 1 <span class="lbl lbl-deeper">Deeper, Q1</span> Sub-blocks: small files without wasted space {#extra-1 data-toc-label="Extra 1 [Deeper, Q1] Sub-blocks: small files without wasted space"}

[Section 1.4](#sec-1-4) named the third cause of the old file system's slowness: tiny blocks of 512 bytes, each of which could cost its own trip of the arm. FFS fixed it by moving to blocks of 4 KB ([Section 2.2](#sec-2-2)), so each trip brings back 8 times as many bytes, since 8 × 512 = 4096.

Big blocks bring a problem of their own. A block is the smallest piece a file system hands out, so even a tiny file takes a whole block. In the days of FFS, many files were only about 2 KB, as the textbook reports (Section 41.7). A 2 KB file in a 4 KB block uses half the block and leaves the other half empty, and nothing else may use that half. Figure E1.1 shows it in its top row. Space wasted inside a block like this is called **internal fragmentation**. (It is a different thing from the fragmentation of [Section 1.3](#sec-1-3), where free space was broken into pieces between files.) When most files are about 2 KB, about half of each of their blocks is wasted. The textbook estimates that this could waste roughly half the disk of a typical file system of the time (Section 41.7). Big files waste far less, because they fill all their blocks but the last.

So FFS wanted both: big blocks for big files, because they keep the arm's trips few, and small pieces for small files, because they waste little space. Its answer was the sub-block. A **sub-block** is a piece of 512 bytes that FFS can give to a small file in place of a whole 4 KB block. A 4 KB block holds 4096 / 512 = 8 sub-blocks.

<figure markdown="1">
![Figure E1.1. Top: a 2 KB file in a 4 KB block wastes the other 2 KB. Bottom: a 1,500-byte file in sub-blocks of 512 bytes takes 3 of them, 1,536 bytes, and wastes only 36 bytes; the other 5 sub-blocks of the block stay free for other small files. Our own numbers, after the idea of OSTEP Section 41.7.](figs/x1_subblocks.svg){width=100%}
<figcaption markdown="1">Figure E1.1. Top: a 2 KB file in a 4 KB block wastes the other 2 KB. Bottom: a 1,500-byte file in sub-blocks of 512 bytes takes 3 of them, 1,536 bytes, and wastes only 36 bytes; the other 5 sub-blocks of the block stay free for other small files. Our own numbers, after the idea of OSTEP Section 41.7.</figcaption>
</figure>

Work one example. A file holds 1,500 bytes. Two sub-blocks hold 2 × 512 = 1,024 bytes, too few. Three hold 3 × 512 = 1,536 bytes, which is enough. So the file takes 3 sub-blocks, and it wastes 1,536 − 1,500 = 36 bytes. Check it the other way: 1,500 / 512 is about 2.93, so the file needs 3 sub-blocks, the next whole number. With a whole 4 KB block the same file would waste 4,096 − 1,500 = 2,596 bytes. That is 2,596 / 36 ≈ 72, so more than 70 times as much.

A file can grow. As it does, FFS keeps giving it more sub-blocks. When the file reaches a full 4 KB, FFS finds a free 4 KB block, copies the 8 sub-blocks into it, and frees the sub-blocks for other small files.

That copying has a price. Every byte of the file is read and written once more, which is extra disk requests for no new data. FFS avoided most of it with help from outside the file system. The **C library**, often called libc, is the code that every program written in C, the programming language of [Section 0.3](index.md#sec-0-3), uses for files and printing. On FFS's systems, the C library held small writes back in memory and handed them to the file system in pieces of 4 KB. So a file that grew bit by bit reached the file system in whole 4 KB pieces, and the copying was rarely needed. A file that stays small, such as the 1,500-byte file above, still gets sub-blocks.

The reason for all this trouble, in one line: small blocks waste little space, but each one can cost a trip of the arm, so sub-blocks let big files keep big blocks while small files stay small.

*The argument in one line:* why not just use small blocks? small blocks, when scattered, each cost their own trip of the arm → so FFS keeps big 4 KB blocks for speed → so a small file wastes much of its one big block → so sub-blocks give a small file small pieces that sit inside one block, reached in one trip, and keep big blocks for big files.

This Extra settled how FFS kept 4 KB blocks without wasting half the disk. [Extra 2](#extra-2) turns to the other part of a trip's cost: waiting for the platter to turn.

### Extra 2 <span class="lbl lbl-deeper">Deeper, Q1</span> Skipping a block so the next one is not missed {#extra-2 data-toc-label="Extra 2 [Deeper, Q1] Skipping a block so the next one is not missed"}

Part 0 split the cost of a request into a seek, a wait for the platter to turn the block under the head, and the transfer. Putting a file's blocks next to each other on one track removes the seeks. On the disks of FFS's day it did not remove the waiting, for a reason that seems odd today.

Old disks needed the computer to ask for each block, one request at a time. Suppose a file's blocks sit in order on a track: block 0, then block 1 right behind it, and so on. The computer asks for block 0, and the disk reads it. Then the computer takes a moment to see that the read is done and to send the request for block 1. The platter does not wait. By the time the request arrives, the start of block 1 has already passed under the head. The disk must now wait almost a full turn for block 1 to come round again. The same happens for block 2, and for every block after it. So reading a track of blocks in order costs about one turn per block.

The left ring of Figure E2.1 shows this layout on a track of 10 places, p0 to p9, which pass under the head in that order as the platter turns. Block 0 is at p0, block 1 at p1, and so on: reading the 10 blocks takes about 10 turns.

<figure markdown="1">
![Figure E2.1. A track of 10 places, p0 to p9. Left: blocks in order; after reading block 0, block 1 has already passed the head, so each block costs about a full turn. Right: skipping one place, the blocks sit as 0 5 1 6 2 7 3 8 4 9; blocks 0 to 4 are read on the first turn, blocks 5 to 9 on the second. Our own numbers, after the idea of OSTEP Figure 41.3.](figs/x1_interleave.svg){width=100%}
<figcaption markdown="1">Figure E2.1. A track of 10 places, p0 to p9. Left: blocks in order; after reading block 0, block 1 has already passed the head, so each block costs about a full turn. Right: skipping one place, the blocks sit as 0 5 1 6 2 7 3 8 4 9; blocks 0 to 4 are read on the first turn, blocks 5 to 9 on the second. Our own numbers, after the idea of OSTEP Figure 41.3.</figcaption>
</figure>

FFS's fix was to leave a gap. It placed the blocks of a file one place apart, as on the right ring of the figure. Going round the places p0 to p9, the blocks are:

0 5 1 6 2 7 3 8 4 9

Follow a sequential read on this ring. Block 0 is read at p0. While p1 (block 5) passes under the head, the computer sends its request for block 1. Block 1 is at p2, so it arrives just as it is asked for. The same happens for blocks 2, 3 and 4, at p4, p6 and p8. So the first turn reads blocks 0 to 4. After block 4 at p8, the head passes p9 (block 9, not wanted yet) and comes round to p0, and meanwhile the computer sends its request for block 5. The second turn reads blocks 5 to 9, at p1, p3, p5, p7 and p9. The whole track is read in 2 turns instead of about 10.

How many places to skip depends on the disk: on how fast it turns and how long the computer needs between requests. FFS measured each disk and chose the gap to fit it. This is called **parameterization**: FFS found the performance numbers (the parameters) of the specific disk and laid out the blocks to match.

The trick had a cost. Each track goes round twice to read all its blocks once, so even at best a sequential read gets only half of the peak (the peak is what the disk gives reading one long run, [Section 4.3](#sec-4-3)). Later disks removed the problem altogether. They read a whole track into their own memory, called a **track buffer**, and answer the next requests from there. With a track buffer, block 1 is already in the disk's memory when it is asked for, so the gap is not needed, and file systems no longer have to know such low-level details.

*The argument in one line:* why skip a place? after block 0 the computer needs a moment to ask for block 1 → the disk keeps turning → so block 1 should sit a little further round → so the track is read in 2 turns instead of about 10.

This Extra settled why FFS laid out blocks with gaps, and why disks with a track buffer no longer need them. [Extra 3](#extra-3) turns from speed to something else.

### Extra 3 <span class="lbl lbl-deeper">Deeper, Q2</span> FFS also made the system easier to use {#extra-3 data-toc-label="Extra 3 [Deeper, Q2] FFS also made the system easier to use"}

Everything so far in this guide was about speed: where blocks sit, how big they are, how often the arm moves. Not every change in FFS was about speed, though. Some changes only made the system nicer to use, and they may have mattered as much as the fast layout for whether people chose FFS.

FFS brought three such features.

1. **Long file names.** Older systems allowed only a short, fixed number of characters in a name, such as 8, the textbook's example (Section 41.7). FFS allowed long names, so a file could be called `thesis_chapter1_draft.tex` and not `THCH1DR`.
2. **Symbolic links.** A **hard link** is a second directory entry for the same inode: two names, one file. Hard links have two limits. A hard link cannot point to a directory (it could make a loop in the tree), and it cannot point to a file on another disk, because an inode number means something only on its own disk. A **symbolic link** is a small file that holds a path, so it is a name that leads to another path. Because it holds a path, not an inode number, it may lead to a directory, or to a file on another disk.
3. **An atomic `rename()`.** **Atomic** means done completely or not at all, never half done. With an atomic `rename()`, a file is either renamed or left as it was, even if something fails in the middle. Without it, a crash during a rename could leave the file with both names, or with none. Many programs save a file by writing a new copy and renaming it over the old one, so with an atomic rename a crash leaves either the old file or the new one, never a broken mix.

None of the three would make a research paper on its own. Each one simply removes an annoyance. The textbook draws the lesson in a tip: "Making a system usable is often as or more important than its deep technical innovations." (Section 41.7.) The reason is simple: people choose a system they can use comfortably, so small features help a design spread.

*The argument in one line:* why do small features matter? each small feature removes an annoyance → so the system is more comfortable to use → so more people choose it, and usability helps a design get adopted.

This Extra settled that FFS won users not only by its speed. The next class leaves speed behind as well, and asks what happens when the power fails in the middle of an update.
