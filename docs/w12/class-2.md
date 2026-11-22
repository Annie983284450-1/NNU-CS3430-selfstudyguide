# Second class: how a file system is built on numbered blocks, what reading and creating cost, and how memory makes it cheaper (OSTEP 40) {#class-2}

<!-- classmap:start -->
<details class="abstract cmap-details" markdown="0" open>
<summary>Map of this class: the questions, and the steps of each</summary>
<div class="cmap-wrap">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 796 1824" class="cmap" role="img" aria-label="Map of this class: each question, why we ask it, its steps, how we know, and what it settles; each box a link to its section">
<style>.cmap .cmap-link rect{transition:filter .15s} .cmap .cmap-link:hover rect{stroke-width:2.2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))} .cmap .cmap-link:hover text{text-decoration:underline}</style>
<rect x="0" y="0" width="796" height="1824" fill="#ffffff"/>
<text x="10" y="20" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="700" letter-spacing=".05em" fill="#555e6b">WEEK 12 · MAP OF THIS CLASS</text>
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
<a href="#opening-2" class="cmap-link"><title>Where we left off: a name leads to an inode, but where is the inode on the disk?</title><rect x="10" y="122" width="206" height="61" rx="6" fill="#f3f4f6" stroke="#9aa3b2" stroke-width="1.1"/><text x="20" y="138" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">Where we left off: a name leads</text><text x="20" y="153" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">to an inode, but where is the</text><text x="20" y="168" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">inode on the disk?</text></a>
<a href="#sec-4-2" class="cmap-link"><title>4.2 Problem: A disk must describe itself, using only its own blocks</title><rect x="384" y="205" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="211" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="221.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="223" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.2 A disk must describe itself, using only its own</text><text x="448" y="238" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">blocks</text></a>
<path d="M352,226 C368,226 368,226 384,226" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="213" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="230" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-4-1" class="cmap-link"><title>4.1 Concept: A file system is only software, with two parts</title><rect x="384" y="259" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="265" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="275.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="277" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.1 A file system is only software, with two parts</text></a>
<a href="#sec-4-3" class="cmap-link"><title>4.3 Worked example: Building a very simple file system, one region at a time</title><rect x="384" y="290" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="296" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="306.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="308" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.3 Building a very simple file system, one</text><text x="487" y="323" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">region at a time</text></a>
<path d="M352,296 C368,296 368,272 384,272" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,296 C368,296 368,311 384,311" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="282" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="300" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-4-4" class="cmap-link"><title>4.4 Real machine: A real ext2 disk image has the same regions, and one more</title><rect x="384" y="344" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="350" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="360.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="362" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.4 A real ext2 disk image has the same regions,</text><text x="476" y="377" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">and one more</text></a>
<path d="M352,365 C368,365 368,365 384,365" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="352" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="369" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-4-5" class="cmap-link"><title>4.5 Check yourself: What the first question settled</title><rect x="384" y="398" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="404" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="414.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="416" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">4.5 What the first question settled</text></a>
<path d="M352,412 C368,412 368,412 384,412" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="398" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="416" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-12" class="cmap-link"><title>Extra 12 Deeper, Q1: xv6&#x27;s disk adds a log and has no inode bitmap</title><rect x="384" y="437" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="443" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="453.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q1</text><text x="465" y="455" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 12 xv6&#x27;s disk adds a log and has no inode</text><text x="465" y="470" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">bitmap</text></a>
<path d="M352,458 C368,458 368,458 384,458" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="445" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="462" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,344 C232,344 232,226 248,226" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,344 C232,344 232,296 248,296" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,344 C232,344 232,365 248,365" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,344 C232,344 232,412 248,412" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,344 C232,344 232,458 248,458" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-4" class="cmap-link"><title>Q1. How does a file system divide a disk&#x27;s blocks among its records?</title><rect x="10" y="310" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="330" r="11" fill="#555e6b"/><text x="28" y="334" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q1</text><text x="48" y="334" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does a file system</text><text x="48" y="350" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">divide a disk&#x27;s blocks</text><text x="48" y="366" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">among its records?</text></a>
<text x="113.0" y="501" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-5-1" class="cmap-link"><title>5.1 Problem: An inode number does not say which blocks hold the bytes</title><rect x="384" y="513" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="519" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="529.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="531" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.1 An inode number does not say which blocks hold the</text><text x="448" y="546" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">bytes</text></a>
<a href="#sec-5-4" class="cmap-link"><title>5.4 Problem: With 4 KB blocks, twelve direct pointers stop at 48 KB</title><rect x="384" y="559" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="565" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="575.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="577" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.4 With 4 KB blocks, twelve direct pointers stop at 48</text><text x="448" y="592" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">KB</text></a>
<path d="M352,557 C368,557 368,534 384,534" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,557 C368,557 368,580 384,580" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="544" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="561" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-5-2" class="cmap-link"><title>5.2 Concept: The inode table is an array, so the number gives the place</title><rect x="384" y="613" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="619" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="629.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="631" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.2 The inode table is an array, so the number gives the</text><text x="448" y="646" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">place</text></a>
<a href="#sec-5-3" class="cmap-link"><title>5.3 Concept: Inside the inode: the facts, then a list of block numbers</title><rect x="384" y="659" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="665" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="675.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="677" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.3 Inside the inode: the facts, then a list of block</text><text x="448" y="692" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">numbers</text></a>
<a href="#sec-5-5" class="cmap-link"><title>5.5 Concept: An indirect block holds more block numbers</title><rect x="384" y="705" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="711" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="721.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="723" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.5 An indirect block holds more block numbers</text></a>
<a href="#sec-5-6" class="cmap-link"><title>5.6 Concept: Most files are small, so the tree is lopsided on purpose</title><rect x="384" y="736" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="742" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="752.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="754" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.6 Most files are small, so the tree is lopsided on</text><text x="448" y="769" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">purpose</text></a>
<path d="M352,696 C368,696 368,634 384,634" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,696 C368,696 368,680 384,680" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,696 C368,696 368,718 384,718" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,696 C368,696 368,757 384,757" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="682" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="700" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-5-7" class="cmap-link"><title>5.7 Real machine: On ext2, a 15-block file uses 12 direct blocks and one indirect</title><rect x="384" y="790" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="796" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="806.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="808" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.7 On ext2, a 15-block file uses 12 direct blocks</text><text x="476" y="823" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">and one indirect</text></a>
<a href="#sec-5-8" class="cmap-link"><title>5.8 Real kernel: In xv6, bmap() tries the direct pointers, then the indirect block</title><rect x="384" y="836" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="842" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="852.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="854" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.8 In xv6, bmap() tries the direct pointers, then</text><text x="471" y="869" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the indirect block</text></a>
<path d="M352,834 C368,834 368,811 384,811" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,834 C368,834 368,857 384,857" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="821" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="838" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-5-9" class="cmap-link"><title>5.9 Check yourself: What the second question settled</title><rect x="384" y="890" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="896" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="906.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="908" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">5.9 What the second question settled</text></a>
<path d="M352,904 C368,904 368,904 384,904" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="890" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="908" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-10" class="cmap-link"><title>Extra 10 Deeper, Q2: ext4 keeps runs of blocks, not one number per block</title><rect x="384" y="929" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="935" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="945.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="947" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 10 ext4 keeps runs of blocks, not one number</text><text x="465" y="962" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">per block</text></a>
<a href="#extra-11" class="cmap-link"><title>Extra 11 Deeper, Q2: FAT links each block to the next in one table</title><rect x="384" y="975" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="981" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="991.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="993" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 11 FAT links each block to the next in one</text><text x="465" y="1008" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">table</text></a>
<path d="M352,973 C368,973 368,950 384,950" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,973 C368,973 368,996 384,996" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="960" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="977" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,767 C232,767 232,557 248,557" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,767 C232,767 232,696 248,696" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,767 C232,767 232,834 248,834" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,767 C232,767 232,904 248,904" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,767 C232,767 232,973 248,973" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-5" class="cmap-link"><title>Q2. How does an inode lead to a file&#x27;s blocks, for small files and big ones?</title><rect x="10" y="725" width="206" height="84" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="745" r="11" fill="#555e6b"/><text x="28" y="749" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q2</text><text x="48" y="749" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does an inode lead</text><text x="48" y="765" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">to a file&#x27;s blocks, for</text><text x="48" y="781" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">small files and big</text><text x="48" y="797" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">ones?</text></a>
<text x="113.0" y="1039" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-6-1" class="cmap-link"><title>6.1 Problem: open() is given a path, not an inode number</title><rect x="384" y="1051" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1057" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1067.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1069" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.1 open() is given a path, not an inode number</text></a>
<path d="M352,1064 C368,1064 368,1064 384,1064" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="1052" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="1068" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-6-2" class="cmap-link"><title>6.2 Concept: A directory is a file whose blocks hold names and numbers</title><rect x="384" y="1090" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1096" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1106.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1108" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.2 A directory is a file whose blocks hold names and</text><text x="448" y="1123" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">numbers</text></a>
<a href="#sec-6-3" class="cmap-link"><title>6.3 Concept: Bitmaps are used only when space is taken or given back</title><rect x="384" y="1136" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1142" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1152.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1154" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.3 Bitmaps are used only when space is taken or given</text><text x="448" y="1169" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">back</text></a>
<a href="#sec-6-4" class="cmap-link"><title>6.4 Worked example: Reading /notes/todo: every disk request, in order</title><rect x="384" y="1182" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1188" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1198.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1200" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.4 Reading /notes/todo: every disk request, in</text><text x="487" y="1215" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">order</text></a>
<a href="#sec-6-6" class="cmap-link"><title>6.6 Worked example: Creating /notes/todo costs 10 requests, each new block 5 more</title><rect x="384" y="1228" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1234" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1244.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1246" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.6 Creating /notes/todo costs 10 requests, each</text><text x="487" y="1261" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">new block 5 more</text></a>
<path d="M352,1180 C368,1180 368,1111 384,1111" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1180 C368,1180 368,1157 384,1157" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1180 C368,1180 368,1203 384,1203" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1180 C368,1180 368,1249 384,1249" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1167" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1184" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-6-5" class="cmap-link"><title>6.5 Real kernel: In xv6, namex() walks the path one name at a time</title><rect x="384" y="1282" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1288" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1298.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1300" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.5 In xv6, namex() walks the path one name at a</text><text x="471" y="1315" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">time</text></a>
<path d="M352,1303 C368,1303 368,1303 384,1303" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1290" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1307" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-6-7" class="cmap-link"><title>6.7 Check yourself: What the third question settled</title><rect x="384" y="1336" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1342" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1352.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1354" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">6.7 What the third question settled</text></a>
<path d="M352,1350 C368,1350 368,1350 384,1350" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1336" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1354" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,1209 C232,1209 232,1064 248,1064" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1209 C232,1209 232,1180 248,1180" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1209 C232,1209 232,1303 248,1303" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1209 C232,1209 232,1350 248,1350" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-6" class="cmap-link"><title>Q3. What does it cost, in disk requests, to read a file or to create one?</title><rect x="10" y="1175" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1195" r="11" fill="#555e6b"/><text x="28" y="1199" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q3</text><text x="48" y="1199" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">What does it cost, in</text><text x="48" y="1215" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">disk requests, to read a</text><text x="48" y="1231" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">file or to create one?</text></a>
<text x="113.0" y="1385" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-7-1" class="cmap-link"><title>7.1 Problem: With nothing kept in memory, a deep path costs dozens of reads</title><rect x="384" y="1397" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1403" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1413.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1415" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.1 With nothing kept in memory, a deep path costs</text><text x="448" y="1430" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">dozens of reads</text></a>
<path d="M352,1418 C368,1418 368,1418 384,1418" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="1405" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="1422" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-7-2" class="cmap-link"><title>7.2 Concept: Keep recent blocks in memory: from a fixed cache to the page cache</title><rect x="384" y="1451" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1457" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1467.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1469" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.2 Keep recent blocks in memory: from a fixed cache to</text><text x="448" y="1484" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the page cache</text></a>
<a href="#sec-7-6" class="cmap-link"><title>7.6 Concept: Writes are held back to batch, schedule or avoid them</title><rect x="384" y="1497" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1503" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1513.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1515" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.6 Writes are held back to batch, schedule or avoid</text><text x="448" y="1530" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">them</text></a>
<path d="M352,1495 C368,1495 368,1472 384,1472" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1495 C368,1495 368,1518 384,1518" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1482" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1499" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-7-3" class="cmap-link"><title>7.3 Real machine: On Ubuntu, fincore shows a file move into the page cache</title><rect x="384" y="1551" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="1557" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="1567.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="1569" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.3 On Ubuntu, fincore shows a file move into the</text><text x="476" y="1584" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">page cache</text></a>
<a href="#sec-7-4" class="cmap-link"><title>7.4 Real kernel: To watch the cache, a copy of xv6 prints every block request</title><rect x="384" y="1597" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1603" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1613.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1615" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.4 To watch the cache, a copy of xv6 prints every</text><text x="471" y="1630" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">block request</text></a>
<a href="#sec-7-5" class="cmap-link"><title>7.5 Real kernel: In xv6, the second read of README never reaches the disk</title><rect x="384" y="1643" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1649" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1659.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1661" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.5 In xv6, the second read of README never reaches</text><text x="471" y="1676" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">the disk</text></a>
<path d="M352,1618 C368,1618 368,1572 384,1572" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1618 C368,1618 368,1618 384,1618" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1618 C368,1618 368,1664 384,1664" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1605" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1622" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-7-7" class="cmap-link"><title>7.7 Check yourself: What the fourth question settled</title><rect x="384" y="1697" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1703" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1713.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1715" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">7.7 What the fourth question settled</text></a>
<path d="M352,1710 C368,1710 368,1710 384,1710" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1698" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1714" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<path d="M216,1562 C232,1562 232,1418 248,1418" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1562 C232,1562 232,1495 248,1495" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1562 C232,1562 232,1618 248,1618" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1562 C232,1562 232,1710 248,1710" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<a href="#chapter-7" class="cmap-link"><title>Q4. How does a file system make those costs smaller?</title><rect x="10" y="1528" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1548" r="11" fill="#555e6b"/><text x="28" y="1552" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q4</text><text x="48" y="1552" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does a file system</text><text x="48" y="1568" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">make those costs</text><text x="48" y="1584" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">smaller?</text></a>
<a href="#summary-2" class="cmap-link"><title>What the second class settled</title><rect x="10" y="1758" width="206" height="50" rx="7" fill="#555e6b"/><text x="21" y="1777" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">Summary: What the second class</text><text x="21" y="1793" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">settled</text></a>
</svg>
</div>
<p><a href="../maps/class-2.svg" target="_blank" rel="noopener">Open the map in its own tab</a></p>
</details>
<!-- classmap:end -->

## <span class="lbl lbl-roadmap">Roadmap</span> Where we left off: a name leads to an inode, but where is the inode on the disk? {#opening-2 data-toc-label="[Roadmap] Where we left off: a name leads to an inode, but where is the inode on the disk?"}

The first class looked at files from the outside, the way a program sees them. This class opens a file system up. A **file system** is the part of the operating system that turns a disk's numbered blocks into files and directories. A **block** is one numbered piece of the disk, a few kilobytes in size. This class asks how the file system lays its records out on those blocks.

Here is the first class in a few lines, because everything today builds on it. A **directory** (what a desktop calls a folder) is a list of entries. Each **entry** pairs a name that people read with a number that the file system uses. That number is an **inode number**, and it leads to the file's **inode**: the record that holds everything about the file except its name. Its size, its owner and its times are there, and so is its **link count**, the number of names that lead to it. A name in a directory is only a **link** to the inode. A program that opens a file gets back a **file descriptor**, a small number that stands for the open file in later calls.

<figure markdown="1">
![Figure 4.1. The first class in one picture. A directory entry links the name "file" to inode 525414, whose fields are real values that the command stat printed for one file. Its blocks, and the disk's blocks, are still question marks.](figs/c2_recap_name_inode.svg){width=100%}
<figcaption markdown="1">Figure 4.1. The first class in one picture. A directory entry links the name "file" to inode 525414, whose fields are real values that the command stat printed for one file. Its blocks, and the disk's blocks, are still question marks.</figcaption>
</figure>

Figure 4.1 puts that into one picture. The values in the inode are real. They come from one small file on the Ubuntu 22.04 VM, whose inode the command `stat` printed in [Section 3.2](class-1.md#sec-3-2): 6 bytes, 1 link, and owner number 1015, the user who made it. The bottom row is the disk as the file system sees it. It is still a row of numbered blocks, and every block carries a question mark.

The question marks are what is left open. Three things are missing:

1. Where on the disk is the inode itself kept?
2. How does the inode lead to the blocks that hold the file's bytes?
3. Which blocks are still free? The first class promised this record for today.

This class answers those three, counts what they cost, and then makes the cost smaller. That is four questions, one chapter each:

1. How does a file system divide a disk's blocks among its records? ([Chapter 4](#chapter-4))
2. How does an inode lead to a file's blocks, for small files and big ones? ([Chapter 5](#chapter-5))
3. What does it cost, in disk requests, to read a file or to create one? ([Chapter 6](#chapter-6))
4. How does a file system make those costs smaller? ([Chapter 7](#chapter-7))

A **disk request** is one read or one write of one block. Each answer leaves something open that the next question picks up. The first question places the records. The second follows an inode to the bytes. The third counts every request a call makes, and the count is high. The fourth uses memory to pay less.

One word needs pinning down. In this class, file system means a **UNIX-style** file system on one disk. UNIX is an operating system from the 1970s, and Linux and xv6 build their file systems the way it did. The drawings use **vsfs**, the Very Simple File System, a model that the textbook makes up for teaching. You will not find vsfs on a real computer. The numbers of our model disk are this guide's own. The real examples come from ext2 and ext4, two file systems of Linux, on the Ubuntu 22.04 VM, and from the xv6 kernel.

## Chapter 4. How a file system divides the disk's blocks {#chapter-4}

*The question this chapter answers: how does a file system divide a disk's blocks among its records?*

### 4.1 <span class="lbl lbl-concept">Concept</span> A file system is only software, with two parts {#sec-4-1 data-toc-label="4.1 [Concept] A file system is only software, with two parts"}

In the first piece of the course, running many programs and giving each one private memory, the hardware helped. Running many programs needed a timer **interrupt**: a signal from the hardware that makes the CPU stop what it is doing and jump into the kernel. Private memory needed the hardware to translate every address. A file system gets no such help. What we have is a disk that reads or writes a numbered block when it is asked, and nothing more. Where this leaves us is that everything a file system does must be built in software, out of those block reads and writes. So we need a way to think about a file system that works for any design.

The textbook says plainly what kind of thing a file system is: "The file system is pure software". It then suggests looking at any file system from two sides.

- **Data structures**: what the file system keeps on the disk, and in which blocks. Today these are regions of blocks, inodes, directories, and bitmaps, the records of what is free. A **data structure** is a way of arranging data so that it can be found and changed.
- **Access methods**: which of those structures each call reads or writes, and in what order. A **call** here is a system call such as `open()`, `read()` or `write()`.

<figure markdown="1">
![Figure 4.2. A file system is software with two parts. A program sees only the calls at the top. The access methods turn each call into reads and writes of the data structures, and the structures live in the disk's numbered blocks. Following textbook section 40.1.](figs/c2_two_parts.svg){width=100%}
<figcaption markdown="1">Figure 4.2. A file system is software with two parts. A program sees only the calls at the top. The access methods turn each call into reads and writes of the data structures, and the structures live in the disk's numbered blocks. Following textbook section 40.1.</figcaption>
</figure>

Figure 4.2 stacks the two parts between the program and the disk. The program only ever sees the calls at the top. Underneath, the access methods turn each call into reads and writes of the structures. The structures in turn sit in numbered blocks.

Both parts are needed. The structures say what is on the disk. The access methods say which of those structures a given call touches. Put the two together, and you can count the disk requests a call makes before you run it. [Chapter 6](#chapter-6) does exactly that count.

The textbook states the question of the chapter as its **crux**, its central question. It states this one at the start; a second crux, about the cost of all this, comes later ([Section 6.6](#sec-6-6)).

!!! crux "The crux: how to implement a simple file system"

    "How can we build a simple file system? What structures are needed on the disk? What do they need to track? How are they accessed?"

*The argument in one line:* why learn both parts? the structures say what is on the disk | the access methods say which ones a call touches, in order, and whether each touch reads or writes → each read or write of a block is one disk request → together: what a call costs.

This part settled how to look at a file system. It left open the first structure question: where on the disk each kind of record goes.

### 4.2 <span class="lbl lbl-problem">Problem</span> A disk must describe itself, using only its own blocks {#sec-4-2 data-toc-label="4.2 [Problem] A disk must describe itself, using only its own blocks"}

What we have is the disk driver, the part of the operating system that talks to the disk. Give it a block number, and it reads or writes that block. The file system must keep its records somewhere in those blocks: the inodes, the directories, and a few more records that keep track of them.

Where it breaks shows up with a USB stick. Plug a stick into a friend's computer, and its folders appear at once. That computer had never seen the stick. Its memory held nothing about it. The same is true of every computer after a reboot, because memory starts empty when the power comes on. So nothing in memory can tell the file system where its records are on a disk. If the records were scattered at random places, a computer that meets the disk for the first time could not find them.

So we need two things:

1. A fixed place on the disk for each kind of record. A run of neighboring blocks with one job is called a **region**.
2. One block, read first, that says where those places are. It must give the size of each region and where it starts, so the rest can be found.

This part settled that the disk must carry its own map. The next part builds such a layout, one region at a time.

### 4.3 <span class="lbl lbl-example">Worked example</span> Building a very simple file system, one region at a time {#sec-4-3 data-toc-label="4.3 [Worked example] Building a very simple file system, one region at a time"}

The reason for this part comes straight from [Section 4.2](#sec-4-2): every kind of record needs a fixed place, and one block must say where the places are. We now build such a layout on a small model disk, so that each region can be seen and counted. The model is **vsfs**, the Very Simple File System, which the textbook makes up as a simpler copy of a real UNIX file system. The numbers of the disk are our own.

Our model disk has 128 blocks of 4 KB each, numbered 0 to 127. (A **KB**, a kilobyte, is 1,024 bytes in this course.) So the whole disk holds 128 × 4 KB = 512 KB. Every block will get one job. Figure 4.3 shows the four steps.

<figure markdown="1">
![Figure 4.3. Our model disk of 128 blocks, given one kind of region per step. Each small box is one 4 KB block; the numbers on the left are the first block of each row. Our own numbers, after the idea of the vsfs layout in OSTEP section 40.2.](figs/c2_model_build.svg){width=100%}
<figcaption markdown="1">Figure 4.3. Our model disk of 128 blocks, given one kind of region per step. Each small box is one 4 KB block; the numbers on the left are the first block of each row. Our own numbers, after the idea of the vsfs layout in OSTEP section 40.2.</figcaption>
</figure>

**Step 1: the data region.** First the obvious part, the users' data. Most of any disk should be data, so we give it most of the blocks: blocks 7 to 127. The 7 blocks in front are what Steps 2 to 4 will need: 1 superblock, 2 bitmaps and 4 blocks of inodes, 1 + 2 + 4 = 7. That is 127 − 7 + 1 = 121 blocks. Check: the 7 blocks in front (0 to 6) plus the 121 make 128. The front 7 blocks are kept for everything else.

**Step 2: the inode table.** Every file is described by one inode, so the inodes need a region of their own. The **inode table** holds the inodes one after another, like the items of an array. An **array** is a row of items of one size, numbered from 0. In vsfs an inode is 256 bytes, so one 4 KB block holds 4,096 / 256 = 16 inodes. Check: 16 × 256 = 4,096. We give the table 4 blocks, blocks 3 to 6. That number is a design choice, not a computation. It gives 4 × 16 = 64 inodes. Since every file needs an inode, and every directory needs one too, this disk can never hold more than 64 files and directories together, however much data space is still free. The real number is a little lower, because a file system keeps a few inode numbers for itself ([Section 6.1](#sec-6-1) puts the root at inode 2).

**Step 3: the two bitmaps.** Something must say which inodes and which data blocks are free. vsfs uses a **bitmap** for each: a row of bits, one bit per inode or per data block. A 0 means free, and a 1 means in use. Block 1 holds the **inode bitmap**, and block 2 holds the **data bitmap**. One block is far more than the job needs. A block has 4,096 × 8 = 32,768 bits, while our disk has only 64 inodes and 121 data blocks. vsfs uses a whole block for each bitmap anyway, to keep the picture simple.

**Step 4: the superblock.** One block is left, block 0. It becomes the **superblock**, the block that describes the file system itself. In our model it says how many inodes there are (64), how many data blocks (121), and where the inode table starts (block 3). It also holds a fixed number, called a **magic number**, that says which kind of file system this is. When the operating system starts to use a disk, it reads the superblock first. Starting to use a disk's file system is called **mounting** it. From the superblock, the operating system knows where every other region is.

Here is the whole layout as a table, as the superblock would let you work it out:

| blocks | region | what it holds |
|---|---|---|
| 0 | superblock | the sizes and places of the other regions, and the magic number |
| 1 | inode bitmap | one bit per inode: 64 bits used |
| 2 | data bitmap | one bit per data block: 121 bits used |
| 3 to 6 | inode table | 64 inodes of 256 bytes, 16 to a block |
| 7 to 127 | data region | 121 blocks of the users' data |

Check the total once more by adding the rows: 1 + 1 + 1 + 4 + 121 = 128 blocks.

This part settled one complete layout, with a fixed place for every record and a first block that says where they are. It left open whether a real file system is laid out this way, which the next part checks.

### 4.4 <span class="lbl lbl-machine">Real machine</span> A real ext2 disk image has the same regions, and one more {#sec-4-4 data-toc-label="4.4 [Real machine] A real ext2 disk image has the same regions, and one more"}

vsfs is a model. The reason for this part is to check whether a real file system lays out its blocks the same way, or whether the model leaves out something that matters.

The check uses **ext2**, the second extended file system, an older file system of Linux. Its regions can be printed. On the Ubuntu 22.04 VM, a real ext2 file system was made inside an ordinary file. Such a file, whose bytes serve as a disk's blocks, is called a **disk image**. The tool **mkfs.ext2** makes an empty ext2 file system, and **dumpe2fs** prints its superblock and the places of its regions. The capture keeps 8 of dumpe2fs's lines. Words in brackets after a command, such as `(8 of its lines)`, are notes added when the capture was saved; they were not typed.

```text
$ mkfs.ext2 -b 4096 -I 256 -N 80 disk.img 256
$ dumpe2fs disk.img     (8 of its lines)
Inode count: 80
Block count: 256
Block size: 4096
Inode size: 256
Primary superblock at 0   (group descriptors at 1)
Block bitmap at 2
Inode bitmap at 3
Inode table at 4-8
```

The first line asks for the sizes. `-b 4096` asks for blocks of 4,096 bytes, the 4 KB of our model. `-I 256` asks for inodes of 256 bytes, also as in our model. `-N 80` asks for 80 inodes. The last number, 256, makes the image 256 blocks long, so the image holds 256 × 4 KB = 1,024 KB. The four lines under `dumpe2fs` repeat those numbers. Like vsfs, ext2 fixes the number of inodes once, when the file system is made.

Now read the places, in block order:

- **Block 0** is the superblock, as in vsfs. dumpe2fs calls it the primary superblock, because a big ext2 disk keeps spare copies of it elsewhere. The superblock says where everything else is. So if its one block were damaged, nothing else on the disk could be found.
- **Block 1** holds something vsfs does not have, the **group descriptors**. ext2 cuts a big disk into groups of neighboring blocks, and this short table describes each group. This small image has only one group. Groups are the subject of the next class.
- **Blocks 2 and 3** are the two bitmaps, in the other order from vsfs. ext2 says "block bitmap" for what vsfs calls the data bitmap.
- **Blocks 4 to 8** are the inode table: 8 − 4 + 1 = 5 blocks. Each holds 4,096 / 256 = 16 inodes, so 5 × 16 = 80 inodes, exactly the count that was asked for. Check by bytes: 80 × 256 = 20,480, and 5 × 4,096 = 20,480.
- **Blocks 9 and up** are the data region. The capture does not say what the first few of them hold. In [Section 5.7](#sec-5-7) the first file's data starts at block 16, so blocks 9 to 15 hold something else. Among them are the blocks of the root directory and of `lost+found`, a directory that the tool making the file system creates for pieces found after a crash ([Section 6.2](#sec-6-2)). dumpe2fs does not list them.

<figure markdown="1">
![Figure 4.4. The first 16 blocks of the real ext2 image, drawn from the capture c2_layout.out: superblock, group descriptors, the two bitmaps, five blocks of inodes, then data.](figs/c2_ext2_first16.svg){width=100%}
<figcaption markdown="1">Figure 4.4. The first 16 blocks of the real ext2 image, drawn from the capture c2_layout.out: superblock, group descriptors, the two bitmaps, five blocks of inodes, then data.</figcaption>
</figure>

Figure 4.4 draws the first 16 blocks from those lines. The kinds of record are the ones of our model, with the two bitmaps swapped and the group descriptors added. That is no accident. The textbook made vsfs as a simplified version of a typical UNIX file system, and ext2 belongs to that family. So the same kinds of record appear. And both need one block whose place is fixed and known, because it says where every other region starts. Both keep it at block 0.

*The argument in one line:* why are the regions the same as in vsfs? vsfs simplifies a typical UNIX file system, and ext2 is one → so the same kinds of record appear | one block must say where the rest are → so both keep it at a fixed place, here block 0.

This part settled that a real file system uses the same kinds of region as the model, with a few differences in order and one extra table. Later parts show more differences ([Section 5.7](#sec-5-7), [Extra 10](#extra-10)). It left open what happens inside the regions, starting with the inode table.

### 4.5 <span class="lbl lbl-check">Check yourself</span> What the first question settled {#sec-4-5 data-toc-label="4.5 [Check yourself] What the first question settled"}

!!! settled "Settled"

    vsfs divides the disk into fixed regions: a superblock, two bitmaps, an inode table and the data region. The superblock is read first and says where the others start. Our model disk of 128 blocks has 64 inodes and 121 data blocks. A real ext2 image has the same regions, with the bitmaps in the other order and one more table, the group descriptors.

!!! open "Still open"

    Say the file system has a file's inode number. The way from that number to the inode, and from the inode to the file's blocks, is still missing.

!!! able "You should now be able to"

    Draw the five regions of vsfs on a small disk, say what each one holds, and count the inodes from the size of the inode table.

## Chapter 5. How an inode leads to a file's blocks {#chapter-5}

*The question this chapter answers: how does an inode lead to a file's blocks, for small files and big ones?*

### 5.1 <span class="lbl lbl-problem">Problem</span> An inode number does not say which blocks hold the bytes {#sec-5-1 data-toc-label="5.1 [Problem] An inode number does not say which blocks hold the bytes"}

What we have from the first class is a number beside every name. In [Section 1.6](class-1.md#sec-1-6), `ls -i` printed `525406 bar.txt`: the name, and the inode number it stands for. From [Chapter 4](#chapter-4) we also have an inode table and a data region on the disk.

Where it breaks is between the two. Take inode number 20 on our model disk. Nothing so far says which block of the disk holds inode 20. And even once we have the inode, the inode as drawn so far holds facts like the size and the owner, but no list of the blocks that hold the file's bytes. So the way from the number to the bytes is missing two steps.

So we need two things:

1. A rule that turns an inode number into the place of the inode on the disk.
2. A list, kept in the inode, of the blocks that hold the file.

The first one is easier than it looks, because the inode table is an array. In an array, item number n is found by skipping n items from the start, with no searching at all. The next part does that for inode 20.

### 5.2 <span class="lbl lbl-concept">Concept</span> The inode table is an array, so the number gives the place {#sec-5-2 data-toc-label="5.2 [Concept] The inode table is an array, so the number gives the place"}

The reason for this part is need 1 of [Section 5.1](#sec-5-1): a rule from an inode number to the inode's place on the disk. The textbook calls the inode number the **i-number**. The rule works because of two facts about vsfs. The inode table starts at a known place, block 3, which the superblock records. And every inode has the same size, 256 bytes.

So inode n starts n × 256 bytes into the table, with no search. Here it is for inode 20, one step at a time.

1. **Into the table.** 20 × 256 = 5,120 bytes. Since 1 KB is 1,024 bytes, 5,120 / 1,024 = 5 KB into the table.
2. **Where the table starts.** Blocks 0, 1 and 2 come first, each 4 KB, so the table starts 3 × 4 KB = 12 KB into the disk.
3. **Into the disk.** 12 KB + 5 KB = 17 KB from the start of the disk.
4. **Which block.** 17 KB / 4 KB = 4.25. So inode 20 is in disk block 4, and a quarter of the way in: 0.25 × 4 KB = 1 KB into that block. Block 4 is the table's second block, the one that holds inodes 16 to 31.

<figure markdown="1">
![Figure 5.1. Where inode 20 sits on our model disk. The top row is the first seven 4 KB blocks with their offsets in KB; block 4, the inode table's second block, holds inodes 16 to 31. Opened up below, inode 20 begins 1 KB into it, at 17 KB from the start of the disk, which is sector 34. Our own numbers, after the idea of OSTEP section 40.3.](figs/c2_inode20.svg){width=100%}
<figcaption markdown="1">Figure 5.1. Where inode 20 sits on our model disk. The top row is the first seven 4 KB blocks with their offsets in KB; block 4, the inode table's second block, holds inodes 16 to 31. Opened up below, inode 20 begins 1 KB into it, at 17 KB from the start of the disk, which is sector 34. Our own numbers, after the idea of OSTEP section 40.3.</figcaption>
</figure>

Check it a second way, by blocks. Each block of the table holds 16 inodes. 20 / 16 = 1 with 4 left over. So inode 20 is in the table's block 1 (counting from 0), which is disk block 3 + 1 = 4, and it is inode number 4 inside that block. Four inodes before it take 4 × 256 = 1,024 bytes, which is 1 KB. Block 4 begins at 4 × 4 KB = 16 KB, and 16 KB + 1 KB = 17 KB. Both ways agree, and Figure 5.1 shows the same place.

There is one more step, because a disk does not count in bytes. A disk is read and written in **sectors**, its smallest pieces, traditionally 512 bytes each. So the file system turns the byte address into a sector number: 17 KB = 17 × 1,024 = 17,408 bytes, and 17,408 / 512 = sector 34. Check it by blocks again: one 4 KB block is 4,096 / 512 = 8 sectors, so block 4 starts at sector 4 × 8 = 32. 1 KB is 2 more sectors, and 32 + 2 = 34. To fetch inode 20, the file system reads its whole block, block 4, which starts at sector 32. An inode can also start in the middle of a sector. A 512-byte sector holds 2 inodes of 256 bytes, so inode 21 starts 256 bytes after inode 20: 17,408 + 256 = 17,664 bytes, and 17,664 / 512 = 34.5, halfway into sector 34. Check: 2 × 256 = 512, one sector for inodes 20 and 21.

The rule in general, for vsfs. One multiply and one add give the inode's byte place on the disk: n × 256 bytes into the table, plus 12 KB for the table's start. One division by the block size turns that place into a block and a place inside the block. Said with the table's blocks: the inode's block is 3 + n / 16 (dropping the remainder), and its place inside that block is the remainder times 256 bytes. No search is ever needed.

*The argument in one line:* why is no search needed? all vsfs inodes have the same size → inode n starts n × 256 bytes into the table | the superblock says where the table starts → one multiply and one add find its place on the disk, and one division by the block size finds its block.

This part settled need 1: the number gives the inode's place by arithmetic. It left open need 2, what the inode holds that leads to the file's bytes.

### 5.3 <span class="lbl lbl-concept">Concept</span> Inside the inode: the facts, then a list of block numbers {#sec-5-3 data-toc-label="5.3 [Concept] Inside the inode: the facts, then a list of block numbers"}

The reason for this part is need 2 of [Section 5.1](#sec-5-1). The inode is now found, but the file's bytes are in data blocks somewhere in the data region. Something in the inode must say which blocks. Here is what a real inode holds, using ext2's inode as the example. The table lists the main fields and what each is for, in our own words. Most of them are facts that `stat` printed in [Section 3.2](class-1.md#sec-3-2).

| bytes | field | what it records |
|---|---|---|
| 2 | mode | the kind of file, and who may read, write or run it |
| 2 | uid | the owner's user number |
| 4 | size | the length of the file in bytes |
| 4 × 4 | atime, ctime, mtime, dtime | four times: last read ("accessed"; the textbook's figure calls it just `time`), last change to the inode, last change to the contents, deletion |
| 2 | links count | how many names (hard links) lead to this inode |
| 4 | blocks | how much disk space the file uses, counted in 512-byte units, the traditional sector size, whatever the block size |
| 60 | block | 15 block numbers, 4 bytes each: where the file's data is |

(Our own words, after the idea of OSTEP Figure 40.1, a simplified ext2 inode. A few rows are left out.)

The last row is the one we need. It is a list of 15 numbers, and each number names a block of the disk. Its size checks: 15 × 4 bytes = 60 bytes. A number that names a block of the disk is called a **pointer** here, or a disk address. This is a second meaning of the word: the pointer of Part 0 holds a place in memory, while this one holds a block number on the disk. [Section 5.8](#sec-5-8)'s code has both kinds, and the text there says which is which. In the simplest design, each pointer leads straight to one data block of the file. Such a pointer is a **direct pointer**. ext2 uses 12 of its 15 numbers this way. The other 3 work differently, for a reason the next two parts give.

<figure markdown="1">
![Figure 5.2. Inside the inode: facts about the file, then pointers. Each direct pointer holds the number of one data block of the file. The block numbers are made up for the drawing. Following textbook section 40.3.](figs/c2_inode_direct.svg){width=100%}
<figcaption markdown="1">Figure 5.2. Inside the inode: facts about the file, then pointers. Each direct pointer holds the number of one data block of the file. The block numbers are made up for the drawing. Following textbook section 40.3.</figcaption>
</figure>

Figure 5.2 shows the idea. Pointer 0 holds the number of the block that has the file's first 4 KB. Pointer 1 holds the block with the next 4 KB, and so on. The blocks need not sit side by side on the disk. Block 950 can follow block 813 in the file. The pointers say the order, not the places on the disk.

Keeping the block numbers in the inode is cheap. The inode is found by arithmetic, in one read. The pointers are inside it. So once the inode has been read, a block named by a direct pointer is one more read away.

*The argument in one line:* why keep block numbers in the inode? the inode is found by arithmetic, in one read → the pointers are in it → a direct block is one more read away.

This part settled how the inode leads to a small file's blocks. It left open what happens when a file needs more blocks than the inode has pointers.

### 5.4 <span class="lbl lbl-problem">Problem</span> With 4 KB blocks, twelve direct pointers stop at 48 KB {#sec-5-4 data-toc-label="5.4 [Problem] With 4 KB blocks, twelve direct pointers stop at 48 KB"}

What we have is an inode with 12 direct pointers, each naming one 4 KB block of the file. That serves small files well.

Where it breaks is a file of ordinary size today. With 12 direct pointers, a file can reach 12 × 4 KB = 48 KB, and no further. Check: 48 KB / 4 KB = 12 blocks. But one photo from a phone is often a few MB. A **MB**, a megabyte, is 1,024 KB in this course. Take a photo of 3 MB. It needs 3 × 1,024 KB / 4 KB = 768 blocks. Check: 768 × 4 KB = 3,072 KB, and 3,072 / 1,024 = 3 MB. If the inode held one 4-byte number for each of those blocks, the numbers alone would take 768 × 4 = 3,072 bytes. The whole inode is 256 bytes.

<figure markdown="1">
![Figure 5.3. Twelve direct pointers reach 48 KB. A 3 MB photo, drawn to the same scale, needs 768 blocks, and the 12 direct blocks are the small blue piece at its left end.](figs/c2_direct_limit.svg){width=100%}
<figcaption markdown="1">Figure 5.3. Twelve direct pointers reach 48 KB. A 3 MB photo, drawn to the same scale, needs 768 blocks, and the 12 direct blocks are the small blue piece at its left end.</figcaption>
</figure>

Figure 5.3 draws the two to scale. The direct blocks cover a sliver of the photo.

So we need two things:

1. A small inode that can still reach many blocks.
2. Small files must not pay for the big ones: no extra block and no extra read just because big files exist.

The numbers that do not fit in the inode have to live somewhere else. They can go in a data block of their own. One 4 KB block holds 4,096 / 4 = 1,024 numbers of 4 bytes each. The next part builds on that block.

### 5.5 <span class="lbl lbl-concept">Concept</span> An indirect block holds more block numbers {#sec-5-5 data-toc-label="5.5 [Concept] An indirect block holds more block numbers"}

The reason for this part is the end of [Section 5.4](#sec-5-4): the inode is too small to hold many block numbers, but one data block can hold 1,024 of them. So the list moves into a block of its own, and the inode keeps only a pointer to that block.

The inode keeps its 12 direct pointers for the start of the file. Its next pointer does not lead to data. It leads to a block full of block numbers, and each of those numbers leads to a data block. That block of numbers is the **indirect block**, and the pointer in the inode that leads to it is the **indirect pointer**. The indirect block itself is taken from the data region, like any data block, but it holds no data of the file.

For even bigger files, one more pointer in the inode leads to a block of 1,024 numbers, each of which names an indirect block, and each indirect block names 1,024 data blocks. That pointer is the **double indirect pointer**. Figure 5.4 draws all three kinds.

<figure markdown="1">
![Figure 5.4. The multi-level index. 12 direct pointers lead to data blocks; the indirect pointer leads to a block of 1,024 numbers, each naming a data block; the double indirect pointer leads to a block of 1,024 numbers, each naming an indirect block. Following textbook section 40.3.](figs/c2_multilevel.svg){width=100%}
<figcaption markdown="1">Figure 5.4. The multi-level index. 12 direct pointers lead to data blocks; the indirect pointer leads to a block of 1,024 numbers, each naming a data block; the double indirect pointer leads to a block of 1,024 numbers, each naming an indirect block. Following textbook section 40.3.</figcaption>
</figure>

Now count how big a file can get, with 4 KB blocks and 4-byte numbers.

- **Direct pointers only:** 12 × 4 KB = 48 KB.
- **Add the indirect block:** it names 1,024 more blocks, so (12 + 1,024) × 4 KB = 1,036 × 4 KB = 4,144 KB. Since 4,144 / 1,024 is about 4.05, that is about 4 MB.
- **Add the double indirect block:** it names 1,024 × 1,024 = 1,048,576 more blocks, about a million. Those alone hold 1,048,576 × 4 KB = 4,194,304 KB, which is 4 × 1,024 × 1,024 KB, or 4 GB. (A **GB**, a gigabyte, is 1,024 MB here.) Adding the 4,144 KB from above gives just over 4 GB.

The photo of [Section 5.4](#sec-5-4) now fits: its first 12 blocks hang off the direct pointers, and its other 768 − 12 = 756 blocks are named in the indirect block, which has room for 1,024. Blocks of a file are counted from 0, the way its bytes are: block 0 holds bytes 0 to 4,095, and the direct pointers cover blocks 0 to 11. Entries of a block of pointers are counted from 0 too. To find, say, block 500 of the photo, the file system skips the 12 direct pointers and takes entry 500 − 12 = 488 of the indirect block. That costs one read for the inode, one for the indirect block, and one for the data.

A block past the indirect block's reach goes through the double indirect pointer, and the method is the same: subtract each level before moving to the next. Take file block 2,000 of a large file.

1. Skip the direct pointers: 2,000 − 12 = 1,988. That is 1,024 or more, so the indirect block cannot reach it either.
2. Skip the indirect block's 1,024 blocks: 1,988 − 1,024 = 964. This is the block's place among the blocks behind the double indirect pointer.
3. Each indirect block under the double indirect block covers 1,024 blocks. Divide: 964 / 1,024 = 0, with 964 left over. So the double indirect block's entry 0 names the indirect block to use.
4. Inside that indirect block, the remainder picks the entry: entry 964 names the data block.

Check it backwards: 12 direct blocks, plus 1,024 behind the indirect block, plus 0 × 1,024 + 964 = 12 + 1,024 + 964 = 2,000. Once the inode is in memory, that block costs three more reads: the double indirect block, the indirect block, and the data block.

All of this together is the **multi-level index**: direct, indirect and double indirect pointers. It is a tree, a branching structure with the inode at its root, and a lopsided one. The first 12 blocks hang straight off the inode, and later blocks sit one or two levels deeper. ext2 has 15 numbers in its inode. They are 12 direct pointers, one indirect, one double indirect, and a third level, the triple indirect pointer, for the largest files.

The reason for the extra level is size. The inode keeps only 15 numbers, so that it stays small. One 4 KB block holds 1,024 numbers. So one pointer in the inode reaches 1,024 more blocks. And a small file never needs that block at all: its 12 direct pointers are enough, and the indirect pointer is simply unused.

*The argument in one line:* why point to a block of pointers? the inode keeps only 15 numbers, to stay small | a block number takes 4 bytes → one 4 KB block holds 4096 / 4 = 1024 numbers → so one pointer in the inode reaches 1024 more blocks | a small file never needs that block.

This part settled how a small inode reaches a big file. It left open why the tree has so many direct pointers and so few indirect ones.

### 5.6 <span class="lbl lbl-concept">Concept</span> Most files are small, so the tree is lopsided on purpose {#sec-5-6 data-toc-label="5.6 [Concept] Most files are small, so the tree is lopsided on purpose"}

The reason for this part is a fair objection to [Section 5.5](#sec-5-5). A balanced design would be possible, with the same number of steps to every block. The inode has 12 direct pointers and only a few indirect ones, and the reason comes from measuring how real file systems are used.

Agrawal and others at Microsoft measured the file systems of many Windows computers over five years and published the results in 2007. The textbook sums up their findings, and here they are in short:

- **Most files are small.** The most common file size was about 2 KB.
- **The average file is bigger and growing.** The average size was almost 200 KB.
- **Most of the bytes are in large files.** A few big files take up most of the space.
- **File systems hold many files,** almost 100,000 on average.
- **File systems are about half full,** even as disks get bigger.
- **Directories are usually small.** Many hold only a few entries, and most hold 20 or fewer.

Two of these explain the shape of the tree. Most files are small: with 4 KB blocks, a 2 KB file fits in its first block, so a single direct pointer serves it with no extra read. Most bytes are in large files: those few files pay one to three more reads for each block past the first 12, one for each level of indirect blocks on the way to it. So the cheap path, straight from the inode, is the one most files take.

The textbook puts the reasoning in one sentence: "if most files are indeed small, it makes sense to optimize for this case." To **optimize** for a case means to make that case fast.

*The argument in one line:* why is a lopsided tree cheap? most files are small (often about 2 KB, well under the 12 × 4 KB = 48 KB the direct pointers reach) → a small file needs only direct pointers, which sit in the inode → so most files pay no extra read.

This part settled why the tree is lopsided. It left open whether a real file system really stores its blocks this way, which the next part checks.

### 5.7 <span class="lbl lbl-machine">Real machine</span> On ext2, a 15-block file uses 12 direct blocks and one indirect {#sec-5-7 data-toc-label="5.7 [Real machine] On ext2, a 15-block file uses 12 direct blocks and one indirect"}

The tree so far is a drawing. The reason for this part is to see it on a real disk, and to check that a real file system puts a file's first 12 blocks behind direct pointers and the rest behind an indirect block.

The check uses the ext2 image of [Section 4.4](#sec-4-4). Two files were copied into it: `big`, of 15 blocks, and `bar` inside the directory `foo`, of 3 blocks. The tool **debugfs** reads and changes an ext2 file system directly, without mounting it. Its command `stat` prints one inode, including the list of the file's blocks. (`-R "..."` tells debugfs to run that one command.) The capture keeps 3 fields of each answer, `Inode:`, `Size:` and `BLOCKS:`; the block list prints on the line after `BLOCKS:`, so each answer shows 4 lines. The note in brackets is ours, added to the capture:

```text
$ debugfs -R "stat big" disk.img     (3 of its lines)
Inode: 14
Size: 61440
BLOCKS:
(0-11):19-30, (IND):31, (12-14):32-34

$ debugfs -R "stat foo/bar" disk.img     (the same 3 lines)
Inode: 13
Size: 12288
BLOCKS:
(0-2):16-18
```

Two things in these lines come from how the image was filled. The inode numbers: ext2 keeps inodes 1 to 10 for its own records. (The root, number 2, is one of them; [Section 6.1](#sec-6-1) says why the root's number is known in advance.) Inode 11 went to `lost+found`, and the script then made `foo` (12), `foo/bar` (13) and `big` (14), in that order. The same order explains why `bar`'s blocks come first, at 16 to 18, and `big`'s after them.

First check the sizes. `big` is 61,440 bytes, and 61,440 / 4,096 = 15 blocks. `foo/bar` is 12,288 bytes, and 12,288 / 4,096 = 3 blocks.

Now read the BLOCKS lines. Each pair reads "blocks of the file, then blocks of the disk".

- `(0-11):19-30` says blocks 0 to 11 of `big` sit in disk blocks 19 to 30. That is 30 − 19 + 1 = 12 blocks: the 12 direct pointers.
- `(IND):31` is the indirect block itself, at disk block 31. It holds no data of the file, only block numbers.
- `(12-14):32-34` says blocks 12 to 14 of the file sit in disk blocks 32 to 34. Those 3 blocks are found through the numbers stored in the indirect block.
- `foo/bar` has `(0-2):16-18`: 3 blocks, all behind direct pointers, and no indirect block.

<figure markdown="1">
![Figure 5.5. Disk blocks 16 to 34 of the ext2 image, drawn from the capture c2_blocks.out. Above each box is the block number inside its file; below it, the block number on the disk. IND is the indirect block of big.](figs/c2_ext2_blocks.svg){width=100%}
<figcaption markdown="1">Figure 5.5. Disk blocks 16 to 34 of the ext2 image, drawn from the capture c2_blocks.out. Above each box is the block number inside its file; below it, the block number on the disk. IND is the indirect block of big.</figcaption>
</figure>

Figure 5.5 draws the same disk blocks in a row. Count the disk blocks that `big` uses: 12 + 1 + 3 = 16, one more than its 15 blocks of data, because of the indirect block.

Two facts follow: when the indirect block is first needed, and where it sits. `big` does not need it until its block 12, since blocks 0 to 11 have direct pointers. `debugfs` is ext2's own tool, and when it wrote `big` into the empty part of the image it followed ext2's way of choosing blocks: the capture shows free blocks taken one after another, in the order the file needed them. The capture shows where the indirect block went: disk block 31, right after disk block 30, which holds block 11 of the file. So the indirect block sits between blocks 11 and 12 of the file, and the rest of the file follows it.

*The argument in one line:* when is the IND block first needed, and where does it sit? the 12 direct pointers cover file blocks 0 to 11, at disk blocks 19 to 30 → the indirect block is first needed for block 12 of big | debugfs, following ext2's rules, took the next free block when it was needed, disk block 31 → so it sits right after file block 11.

This part settled that the lopsided tree is real, down to the block numbers. It left open how a kernel's code follows it, which the next part reads.

### 5.8 <span class="lbl lbl-kernel">Real kernel</span> In xv6, bmap() tries the direct pointers, then the indirect block {#sec-5-8 data-toc-label="5.8 [Real kernel] In xv6, bmap() tries the direct pointers, then the indirect block"}

The reason for this part is to see the rule of Sections [5.3](#sec-5-3) and [5.5](#sec-5-5) as code. A kernel must answer one question again and again: which block of the disk holds block number `bn` of a file. In xv6 the function **bmap()** answers it, in `kernel/fs.c`. xv6 is written in C. First, two lines of `kernel/fs.h` set the sizes:

```c linenums="27" hl_lines="1 2 12"
#define NDIRECT 12
#define NINDIRECT (BSIZE / sizeof(uint))
#define MAXFILE (NDIRECT + NINDIRECT)

// On-disk inode structure
struct dinode {
  short type;           // File type
  short major;          // Major device number (T_DEVICE only)
  short minor;          // Minor device number (T_DEVICE only)
  short nlink;          // Number of links to inode in file system
  uint size;            // Size of file (bytes)
  uint addrs[NDIRECT+1];   // Data block addresses
};
```

- Line 27 says that `NDIRECT`, the number of direct pointers, is 12, as in ext2.
- Line 28 says that `NINDIRECT`, the number of entries in an indirect block, is `BSIZE / sizeof(uint)`. In xv6 `BSIZE`, the size of a block, is 1,024 bytes, and `sizeof(uint)` is 4 bytes, the size of one block number. So an indirect block holds 1,024 / 4 = 256 numbers. (xv6 uses 1 KB blocks, where the textbook uses 4 KB.)
- Lines 33 to 36 declare four fields of type `short`, a small whole number of 2 bytes that may be negative. `type` says what the inode is: a file, a directory, or a device such as the console (`T_DEVICE`). `major` and `minor` are used only for a device, to say which one. `nlink` is the link count.
- Line 38, inside `struct dinode`, xv6's inode as stored on the disk, is the list of block numbers: `addrs[NDIRECT+1]`, which is 12 + 1 = 13 numbers. The first 12 are direct pointers, and the last is the indirect pointer. xv6 has no double indirect pointer.

Now `bmap()` itself. `ip` points to the in-memory copy of the inode, and `ip->addrs[...]` is its list of block numbers. A few more words appear in it. `static` in front of a function, on line 405, means the function can be called only from inside `fs.c`. `uint` is a whole number that is never negative, which C calls **unsigned**. `ip->dev` is the number of the disk the inode is on. `struct buf *bp` is a pointer to a **buffer**, xv6's copy of one disk block in memory, and `bp->data` is that copy's bytes; [Section 7.4](#sec-7-4) says more about buffers.

```c linenums="405" hl_lines="7 8 9 16 20 26 27 28 29"
static uint
bmap(struct inode *ip, uint bn)
{
  uint addr, *a;
  struct buf *bp;

  if(bn < NDIRECT){
    if((addr = ip->addrs[bn]) == 0){
      addr = balloc(ip->dev);
      if(addr == 0)
        return 0;
      ip->addrs[bn] = addr;
    }
    return addr;
  }
  bn -= NDIRECT;

  if(bn < NINDIRECT){
    // Load indirect block, allocating if necessary.
    if((addr = ip->addrs[NDIRECT]) == 0){
      addr = balloc(ip->dev);
      if(addr == 0)
        return 0;
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      addr = balloc(ip->dev);
      if(addr){
        a[bn] = addr;
        log_write(bp);
      }
    }
    brelse(bp);
    return addr;
  }

  panic("bmap: out of range");
}
```

- **Line 411** tests whether `bn` is less than 12. If it is, the answer is in the inode's own list.
- **Line 412** takes entry `bn` of the list and tests whether it is 0. A 0 means the block does not exist yet. The line does two things at once. In C, a store such as `addr = ip->addrs[bn]` also gives back the value it stored, so `(addr = ip->addrs[bn]) == 0` first copies the entry into `addr`, then compares that same value with 0. Lines 424 and 432 use the same pattern.
- **Line 413** then calls **balloc()**, which takes a free block from the data bitmap and marks it used. Line 416 stores its number in the list, and line 418 returns the number. Only a write meets a 0 here. In xv6 a read stops at the file's size, and every block inside the size exists.
- **Line 420** runs when `bn` is 12 or more. It subtracts 12 (`bn -= NDIRECT`), so that `bn` now counts from 0 inside the indirect block. For file block 15, the entry is 15 − 12 = 3.
- **Line 424** takes the indirect pointer, the last entry of the list, `addrs[NDIRECT]`. If it is 0, the file has no indirect block yet, and lines 425 to 428 take one with `balloc()` first.
- **Line 430** gets the indirect block with **bread()**, xv6's function that returns one disk block in memory: from memory if xv6 already holds a copy of it, otherwise from the disk.
- **Line 431** treats that block's bytes as a list `a` of numbers. Line 408, `uint addr, *a;`, made two variables at once. `addr` is a whole number that is never negative (a `uint`, also called **unsigned**). The `*` makes `a` a pointer to such numbers, so `a[bn]` is entry `bn` of the list it points to. `(uint*)` is a cast that says "read these bytes as a list of unsigned whole numbers".
- **Line 432** takes entry `bn` of that list. That is the number of the data block. If it is 0, **line 433** takes a free block, and line 435 writes its number into the indirect block. Line 436, `log_write()`, records that the indirect block changed, so it will be written back to the disk. xv6 writes changes through a log first ([Extra 12](#extra-12)). Here it is enough to read it as "this block must be written back". Line 439 hands the block back with `brelse()`, and line 440 returns the number.
- Line 443 is reached only if `bn` is past both lists. The file would be bigger than xv6 allows, and the kernel stops with `panic()`.

<figure markdown="1">
![Figure 5.6. What xv6's bmap() does, in order: a block number below 12 comes straight from the inode; otherwise subtract 12, get the indirect block, and take that entry.](figs/c2_bmap_flow.svg){width=100%}
<figcaption markdown="1">Figure 5.6. What xv6's bmap() does, in order: a block number below 12 comes straight from the inode; otherwise subtract 12, get the indirect block, and take that entry.</figcaption>
</figure>

Figure 5.6 draws the same steps. Check the limits with line 28's numbers: a file in xv6 can have 12 + 256 = 268 blocks of 1 KB, so 268 KB. That is `MAXFILE` on line 29. Check the other way: block 267 of a file gives 267 − 12 = 255, the last entry of the indirect block, and block 268 gives 256, which line 422 rejects.

This part settled that a real kernel follows the lopsided tree exactly as the drawings do: direct pointers first, then one indirect block. It left open where the first number comes from. Every program opens a file by its path, not by an inode number.

### 5.9 <span class="lbl lbl-check">Check yourself</span> What the second question settled {#sec-5-9 data-toc-label="5.9 [Check yourself] What the second question settled"}

!!! settled "Settled"

    The inode table is an array, so an inode number gives the inode's place by arithmetic: on our model disk, inode 20 is 17 KB in, in block 4, at sector 34. In ext2, the inode reaches the file's blocks through 12 direct pointers, then indirect blocks for big files; xv6's bmap() does the same with one indirect block.

!!! open "Still open"

    open() starts from a path, a name such as /notes/todo that lists the directories on the way, not from a number. To create a file, the file system needs a free inode and free blocks. And nobody has yet counted the disk requests that each of these takes.

!!! able "You should now be able to"

    Say in which block inode n sits in our model, and which pointer of an ext2 inode leads to block b of a file.

## Chapter 6. What reading or creating a file costs {#chapter-6}

*The question this chapter answers: what does it cost, in disk requests, to read a file or to create one?*

### 6.1 <span class="lbl lbl-problem">Problem</span> open() is given a path, not an inode number {#sec-6-1 data-toc-label="6.1 [Problem] open() is given a path, not an inode number"}

What we have, from [Chapter 5](#chapter-5), is a way from a number to the bytes. Given an inode number, a little arithmetic finds the inode in the inode table. The inode's pointers then name the file's data blocks, one block number at a time. So if a program handed the file system an inode number, the file system would know exactly which blocks to read.

Where it breaks is that no program hands over a number. Here is the call that the command `cat` made in the first class, when it opened a file named `foo`. The tool `strace` printed every request `cat` made to the kernel, and this is the one that opened the file:

```text
$ strace -o trace.txt cat foo
hello
$ cat trace.txt
...
openat(AT_FDCWD, "foo", O_RDONLY)       = 3
```

The second argument is `"foo"`, a name, and the number 3 that comes back is a file descriptor, not an inode number. In general `open()` is given a **path**: a list of names, one directory after another, such as `/notes/todo`. That path means "start at the top directory, find the directory `notes` in it, and find the file `todo` in that". The file system must turn every name on the way into an inode number before [Chapter 5](#chapter-5)'s arithmetic can even start.

There is a second gap. To create a file, the file system needs an inode that nobody uses, and later blocks that nobody uses. [Chapter 4](#chapter-4) put two bitmaps on the disk for exactly this, but it did not say how they are searched, or when.

So we need two things:

1. A place where each directory keeps its names, each with its inode number, so a name can be turned into a number.
2. A quick way to search the bitmaps for a free inode or a free block.

One more fact settles where the walk along `/notes/todo` begins. The path starts with `/`, so it starts at the **root directory**, the top directory of the tree. The root is the one directory that no other directory leads to from above, so its inode number cannot be looked up anywhere. The file system knows it in advance: in most UNIX-style file systems the root's inode number is 2. That number is a design fact, not a result. In ext2, for example, inode 0 means "no inode" (an empty entry) and inode 1 is kept for a special use (a list of damaged blocks), so the root gets 2. xv6 is simpler and uses 1 ([Section 6.5](#sec-6-5)).

This part settled what is missing. The next part shows where a directory keeps its names.

### 6.2 <span class="lbl lbl-concept">Concept</span> A directory is a file whose blocks hold names and numbers {#sec-6-2 data-toc-label="6.2 [Concept] A directory is a file whose blocks hold names and numbers"}

The first need is a place for each directory's names. The file system already has a place for data that belongs to one owner: an inode, with data blocks. So it does not invent anything new. A **directory** is stored as a file of a special kind. It has an inode in the inode table, like any file, and the inode's type field says "directory" instead of "regular file". Its data blocks hold a list of **directory entries**. Each entry is one name with the inode number it stands for.

Here are two real directories, read from the small ext2 disk image of [Chapter 4](#chapter-4) with the tool `debugfs`, which reads a file system directly. (A disk image is an ordinary file whose bytes serve as a disk's blocks. `debugfs -R "ls /" disk.img` runs its `ls` command once, on the root directory of the image `disk.img`.)

```text
$ debugfs -R "ls /" disk.img
2 (12) . 2 (12) .. 11 (20) lost+found 12 (12) foo 
14 (4040) big 
$ debugfs -R "ls /foo" disk.img
12 (12) . 2 (12) .. 13 (4072) bar 
```

Each entry prints as three things: the inode number, then in brackets the **record length**, then the name. The record length is how many bytes the entry takes on the disk. So `2 (12) .` says: the name `.` stands for inode 2, and this entry takes 12 bytes.

Read the first directory, the root, entry by entry.

- `.` is the directory itself. Every directory starts with this entry. In ext2 the root's inode number is 2, so `.` in the root is 2.
- `..` is the directory's **parent**, the directory one level up. The root has no parent, so ext2 makes it its own parent: its `..` is 2 as well.
- `lost+found` is a directory that the tool which made the file system creates. It is where pieces of files found after a crash are put. Its inode is 11, because ext2 keeps inodes 1 to 10 for its own uses (the root is one of them, number 2), so the first ordinary inode is 11.
- `foo` is a directory, inode 12, and `big` is a file, inode 14.

In the second listing, the directory `/foo` has `.` = 12, its own number, and `..` = 2, because its parent is the root. Its one file, `bar`, is inode 13.

Now look at the record lengths. In ext2 an entry is an 8-byte header plus the name, rounded up to a multiple of 4 bytes. That way every entry starts at a multiple of 4 bytes into the block. (The textbook does not discuss the rounding; it is ext2's rule, visible in the capture.) The header holds the inode number (4 bytes), the record length (2 bytes), the name's length (1 byte) and the file's type (1 byte): 4 + 2 + 1 + 1 = 8. So `.` takes 8 + 1 = 9, rounded up to 12, and `..` takes 8 + 2 = 10, rounded to 12. `foo` takes 8 + 3 = 11, rounded to 12. And `lost+found`, 10 letters, takes 8 + 10 = 18, rounded to 20. But the last entry of each directory is huge: 4040 for `big`, 4072 for `bar`. That is because in ext2 the last entry of a block stretches to the end of the block. The block is 4,096 bytes. In the root, the entries before `big` take 12 + 12 + 20 + 12 = 56 bytes, so `big` gets the rest: 4,096 − 56 = 4,040. In `/foo`, the two entries before `bar` take 12 + 12 = 24 bytes, and 4,096 − 24 = 4,072. Check both by adding back: 56 + 4,040 = 4,096, and 24 + 4,072 = 4,096.

A length is kept, instead of packing the names tightly, because entries come and go. When a file is removed, its entry becomes empty space in the middle of the block. A new entry with a shorter name may later reuse that space, and then it has bytes left over. The record length counts those bytes too, so the file system always knows where the next entry starts.

So a directory reuses the inode and the data region, and the layout of the disk needs nothing new. To the disk, a directory is just another file.

*The argument in one line:* why can a directory reuse the inode and the data region? a directory is a file of a special type → its entries are just bytes in its data blocks → so the layout of the disk stays the same.

This part settled where names live. The other need, finding free space, is next.

### 6.3 <span class="lbl lbl-concept">Concept</span> Bitmaps are used only when space is taken or given back {#sec-6-3 data-toc-label="6.3 [Concept] Bitmaps are used only when space is taken or given back"}

The second need is a quick way to find free space. Creating a file needs an inode that nobody uses. Writing to the file needs data blocks that nobody uses. [Chapter 4](#chapter-4) set aside two bitmaps for this: the **inode bitmap**, with one bit per inode, and the **data bitmap**, with one bit per data block. A bit of 1 means "in use", and a 0 means "free".

<figure markdown="1">
![Figure 6.1. The first 16 bits of an inode bitmap, before and after a file is created. Inodes 0 to 12 are in use; the first 0 is bit 13, so the new file gets inode 13. Following textbook section 40.5.](figs/c2_inode_bitmap.svg){width=100%}
<figcaption markdown="1">Figure 6.1. The first 16 bits of an inode bitmap, before and after a file is created. Inodes 0 to 12 are in use; the first 0 is bit 13, so the new file gets inode 13. Following textbook section 40.5.</figcaption>
</figure>

Figure 6.1 shows one allocation. **Allocation** means choosing a free inode or block and marking it used. The steps, in order:

1. Read the inode bitmap from the disk.
2. Find a 0. Here the file system simply takes the first one, bit 13.
3. Set that bit to 1. Inode 13 now belongs to the new file.
4. Write the bitmap back to the disk.

So taking one inode costs one read and one write of the bitmap's block. The data bitmap works the same way for data blocks. Some real file systems, such as ext2 and the next version, ext3, look for a whole run of free blocks for a new file, side by side on the disk. A file whose blocks sit in one piece is faster to read, because the disk's arm does not have to jump around, and each jump costs milliseconds.

A bitmap is used, and not, say, a list of free inodes, for two reasons. First, it is small. One bit per inode or block means that one 4,096-byte block holds 4,096 × 8 = 32,768 bits, enough for a whole region of a small disk. Second, bits that sit side by side stand for blocks that sit side by side. A run of 0 bits is a run of free blocks, which is easy to spot.

One common mistake deserves its own box. The textbook calls the bitmaps **allocation structures**, and many students think that a read checks them. It does not.

> **Reads do not look at the bitmaps.** When a program reads a file, the inode already points to the file's blocks, and those blocks are in use by definition. There is nothing to check. A bitmap is read or written only at the moment an inode or a block is taken or given back.

*The argument in one line:* why a bitmap? one bit per inode or block → a few blocks cover a whole region | bits side by side are blocks side by side → a free run is easy to find.

This part settled how free space is found and when the bitmaps are touched. Now we can count every request that reading a file makes.

### 6.4 <span class="lbl lbl-example">Worked example</span> Reading /notes/todo: every disk request, in order {#sec-6-4 data-toc-label="6.4 [Worked example] Reading /notes/todo: every disk request, in order"}

Sections [6.2](#sec-6-2) and [6.3](#sec-6-3) gave us the last two pieces. Now we can follow one program that opens a file, reads it, and closes it, and count every request it sends to the disk. A **disk request**, or **I/O** (short for input/output), is one read or one write of one block. Counting them matters because, as the chapter on hard disk drives showed, each request to a hard disk drive can cost milliseconds.

The example uses vsfs, the model file system of [Chapter 4](#chapter-4), with our own numbers. The file is `/notes/todo`, 2 blocks long (8 KB). The program runs these four calls:

```text
fd = open("/notes/todo", O_RDONLY);
read(fd, buf, 4096);
read(fd, buf, 4096);
close(fd);
```

`O_RDONLY` asks for reading only, `buf` is where the bytes go, and each `read()` asks for 4,096 bytes, one block. We make one assumption that a real system never makes: apart from the superblock, nothing is kept in memory. Every block the file system needs comes from the disk, every time. [Chapter 7](#chapter-7) removes this assumption, and that is its whole point.

<figure markdown="1">
![Figure 6.2. Opening /notes/todo, then reading it, with no block kept in memory. Each directory on the path costs an inode read and a read of its entries, and the file itself costs one inode read; each read() costs three requests. Our own numbers, after the idea of OSTEP Figure 40.3.](figs/c2_path_walk.svg){width=100%}
<figcaption markdown="1">Figure 6.2. Opening /notes/todo, then reading it, with no block kept in memory. Each directory on the path costs an inode read and a read of its entries, and the file itself costs one inode read; each read() costs three requests. Our own numbers, after the idea of OSTEP Figure 40.3.</figcaption>
</figure>

**open() walks the path.** Figure 6.2 shows the five reads in the order they happen.

1. **Read the root's inode.** The root's inode number is known in advance ([Section 6.1](#sec-6-1)). In vsfs it is 2, so by the arithmetic of [Section 5.2](#sec-5-2) it sits 2 × 256 = 512 bytes into the inode table, inside the table's first block, disk block 3. The file system reads that block.
2. **Read the root's data.** The root's inode points to the root's data block. The file system reads it and searches its entries for the name `notes`. The entry gives the inode number of `notes`.
3. **Read the inode of notes.** Arithmetic finds it; one read fetches it.
4. **Read the data of notes.** Search its entries for `todo`, and get `todo`'s inode number.
5. **Read the inode of todo.** Now the file system checks the **permissions**: whether this program may read the file, which the inode's mode field says. If yes, `open()` returns a file descriptor.

That is 5 reads. Notice the pattern: every directory on the path costs 2 reads, its inode and its data.

**Each read() costs three requests.** The first `read()` asks for block 0 of the file.

1. Read `todo`'s inode, to find the number of block 0. (In this model nothing but the superblock and the open file's entry is kept in memory. The entry remembers `todo`'s inode number, so `read()` knows which inode to fetch, but the inode itself is read again.)
2. Read `todo`'s data block 0.
3. Write `todo`'s inode back, because one of its fields, the **last-accessed time**, has changed. Reading a file changes its inode.

The second `read()` does the same three things for block 1. `close()` costs nothing on the disk: it only frees the file descriptor inside the kernel.

**The whole count.** Here is every request, in order. Each column is one structure on the disk; each row is one request, and time runs downward. The rows are grouped by the call that made them.

| call | inode bitmap | data bitmap | root inode | notes inode | todo inode | root data | notes data | todo data [0] | todo data [1] |
|---|---|---|---|---|---|---|---|---|---|
| open | | | read | | | | | | |
| open | | | | | | read | | | |
| open | | | | read | | | | | |
| open | | | | | | | read | | |
| open | | | | | read | | | | |
| read() 1 | | | | | read | | | | |
| read() 1 | | | | | | | | read | |
| read() 1 | | | | | write | | | | |
| read() 2 | | | | | read | | | | |
| read() 2 | | | | | | | | | read |
| read() 2 | | | | | write | | | | |

Count it one way: 5 requests for `open()`, then 3 for each of the 2 reads, 5 + 2 × 3 = 11. Count it a second way, by column. The root inode, root data, notes inode and notes data are used once each: 4. `todo`'s inode is used 5 times: once in `open()`, then a read and a write in each `read()`. The two data blocks are read once each: 2. And 4 + 5 + 2 = 11. Both counts agree.

And look at the two bitmap columns on the left. They stay empty, as [Section 6.3](#sec-6-3) promised: nothing was allocated, so no bitmap was read.

<!-- anim:w12readpath:start -->
Step through the eleven requests yourself, in order, and check the tally of each structure at the end.

<div class="anim" data-anim="w12readpath" markdown="0"></div>
<!-- anim:w12readpath:end -->


Eleven requests to read 8 KB is a lot. Worse, the count for `open()` grows with the path: one more directory on the path means 2 more reads. This part settled what reading costs in the simplest model. [Section 6.5](#sec-6-5) shows the same walk in a real kernel, and [Section 6.6](#sec-6-6) shows that creating a file costs even more.

### 6.5 <span class="lbl lbl-kernel">Real kernel</span> In xv6, namex() walks the path one name at a time {#sec-6-5 data-toc-label="6.5 [Real kernel] In xv6, namex() walks the path one name at a time"}

[Section 6.4](#sec-6-4) described the walk in words. A real kernel has to do it in code, and in xv6 it is one short function. The walk has a natural shape: the same small job, "find this name in this directory", repeated once for each name in the path. So xv6 writes it as one loop, with one round per name. It is `namex()`, in `kernel/fs.c`:

```c linenums="679" hl_lines="1 2 4 6 7 17 19 22 28"
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);

  while((path = skipelem(path, name)) != 0){
    ilock(ip);
    if(ip->type != T_DIR){
      iunlockput(ip);
      return 0;
    }
    if(nameiparent && *path == '\0'){
      // Stop one level early.
      iunlock(ip);
      return ip;
    }
    if((next = dirlookup(ip, name, 0)) == 0){
      iunlockput(ip);
      return 0;
    }
    iunlockput(ip);
    ip = next;
  }
  if(nameiparent){
    iput(ip);
    return 0;
  }
  return ip;
}
```

A few notes on the notation first. `path` is the path as a string of characters, and `*path` is its first character; `'/'` in single quotes is one character, the slash, and `'\0'` is the character that marks the end of a string. `ip` and `next` are pointers to xv6's in-memory record of an inode, `struct inode`. `0` returned as a pointer means "nothing found".

- **Lines 679 to 682** choose where the walk starts. If the first character is `/` (line 679), the walk starts at the root (line 680). `iget(ROOTDEV, ROOTINO)` finds or sets up the in-memory copy of inode `ROOTINO` on the disk `ROOTDEV`, the disk the root directory is on. In xv6 `ROOTINO` is 1, not 2 as in most UNIX file systems. Otherwise (line 682) the walk starts at the **current directory**, the directory the running program is working in. There `myproc()` is the running process and `cwd` is its current directory. `idup()` records one more user of that inode, which is already in memory.
- **Line 684** is the loop. `skipelem()` cuts the next name off the path, for example `notes`, puts it in `name`, and returns the rest of the path, `todo`. When no name is left it returns 0, and the loop ends.
- **Line 685**, `ilock(ip)`, locks the directory's inode, so that only this process uses it for now. If the inode's contents are not in memory yet, `ilock()` reads them from the disk. This is the "read the inode" of [Section 6.4](#sec-6-4).
- Lines 686 to 689 give up if the inode is not a directory (`T_DIR` is xv6's type code for a directory): a file has no names inside it. Lines 690 to 694 serve a second use of `namex()`, when creating a file. `nameiparent` is a second input of `namex()`, named on the function's first line, which is not in the listing (`namex(char *path, int nameiparent, char *name)`, line 675 of `fs.c`). It is 1 when the caller wants the parent directory of the last name, and 0 for our read. With 1, the walk stops one name early, at the parent directory, where a new name will be added. Our read passes 0, so these lines do nothing. (The kernel keeps a copy of each inode in use in memory and counts its users, so the copy is not thrown away while some code still holds it. Line 692's `iunlock()` unlocks the inode but keeps this use of it, unlike `iunlockput()`, which also drops the use; so line 693 can hand the inode back still held.)
- **Line 695**, `dirlookup(ip, name, 0)`, reads the directory's entries one by one and returns the inode of the entry whose name matches. This is the "read the directory's data" of [Section 6.4](#sec-6-4). Its last argument, 0, says the caller does not need to know where in the directory the entry sat. If no entry matches, **line 697** gives up and returns 0, and `open()` fails.
- Line 699, `iunlockput(ip)`, unlocks the directory and drops this use of it. **Line 700** moves on: the inode just found becomes the directory for the next round.
- Lines 702 to 705 belong to the same second use. Say the caller asked for a parent, but the path had no name left to stop before (the path was just `/`). Then `namex()` gives the inode back with `iput()` and returns 0. `iput()` drops this use of an inode held in memory ([Section 3.12](class-1.md#sec-3-12) reads it).
- **Line 706**: when no name is left, `ip` is the inode of the last name, and `namex()` returns it.

<figure markdown="1">
![Figure 6.3. namex() as a loop: start at the root, take the next name, search the directory, move to the inode found, and go round until no name is left.](figs/c2_namex_loop.svg){width=100%}
<figcaption markdown="1">Figure 6.3. namex() as a loop: start at the root, take the next name, search the directory, move to the inode found, and go round until no name is left.</figcaption>
</figure>

Figure 6.3 draws the loop for `/notes/todo`. It goes round twice: once for `notes` in the root, once for `todo` in `notes`. Each round costs one inode read (`ilock()`, line 685) and one read of the directory's block of entries (`dirlookup()`, line 695). That is the 2 reads per directory of [Section 6.4](#sec-6-4), whose count fetches each block once per look-up. (xv6's `dirlookup()` actually asks for the block once for every entry it checks. Only the first ask goes to the disk, because xv6 keeps the block in memory after it, as [Section 7.5](#sec-7-5) shows.) The fifth read of [Section 6.4](#sec-6-4), the inode of `todo` itself, is not in `namex()`. It returns `todo`'s in-memory record without reading it. The read happens right after, when `sys_open()`, the kernel side of `open()`, locks that inode with `ilock()` (`kernel/sysfile.c`, line 330).

This part settled that the walk of [Section 6.4](#sec-6-4) is real code, one round per name. It left the cost of creating a file, which is next.

### 6.6 <span class="lbl lbl-example">Worked example</span> Creating /notes/todo costs 10 requests, each new block 5 more {#sec-6-6 data-toc-label="6.6 [Worked example] Creating /notes/todo costs 10 requests, each new block 5 more"}

Reading touched no bitmap. Creating a file must, because the new file needs an inode that nobody uses, and every block written to it needs a free block. So this part counts what it costs to create `/notes/todo` and write its 2 blocks. Same model, same assumption: nothing in memory but the superblock.

**Creating the file: 10 requests.** `open()` with the option that creates the file does these, in order.

1. Walk the path, as in [Section 6.4](#sec-6-4), but only as far as the directory `notes`: read the root's inode, the root's data, the inode of `notes`, the data of `notes`. That is 4 reads. The walk stops there, because `todo` does not exist yet.
2. Take a free inode, as in [Section 6.3](#sec-6-3): read the inode bitmap and write it back with one more bit set. That is 2 requests.
3. Add the new name to `notes`: write `notes`'s data block with the new entry (`todo` and its inode number). That is 1 write.
4. Set up `todo`'s inode. The inode is only 256 bytes, but the disk is read and written in whole blocks, and that block holds 15 other inodes too. So the file system reads the block, fills in the new inode, and writes the block back. That is 2 requests.
5. Update the inode of `notes`, because its size or its times changed when an entry was added. That is 1 write.

4 + 2 + 1 + 2 + 1 = 10.

**Each write() of a new block: 5 requests.**

1. Read `todo`'s inode, to see which blocks the file already has.
2. Read the data bitmap, and find a free block.
3. Write the data bitmap back, with that block marked used.
4. Write the data block itself.
5. Write `todo`'s inode, which now holds the new block's number (and a new size).

Here is every request in order, with our own numbers:

| call | inode bitmap | data bitmap | root inode | notes inode | todo inode | root data | notes data | todo data [0] | todo data [1] |
|---|---|---|---|---|---|---|---|---|---|
| create | | | read | | | | | | |
| create | | | | | | read | | | |
| create | | | | read | | | | | |
| create | | | | | | | read | | |
| create | read | | | | | | | | |
| create | write | | | | | | | | |
| create | | | | | | | write | | |
| create | | | | | read | | | | |
| create | | | | | write | | | | |
| create | | | | write | | | | | |
| write() 1 | | | | | read | | | | |
| write() 1 | | read | | | | | | | |
| write() 1 | | write | | | | | | | |
| write() 1 | | | | | | | | write | |
| write() 1 | | | | | write | | | | |
| write() 2 | | | | | read | | | | |
| write() 2 | | read | | | | | | | |
| write() 2 | | write | | | | | | | |
| write() 2 | | | | | | | | | write |
| write() 2 | | | | | write | | | | |

The total is 10 + 2 × 5 = 20 requests for a file of 2 blocks. Check it a second way, by reads and writes. Creating makes 6 reads (4 for the walk, the bitmap, the inode block) and 4 writes. Each `write()` makes 2 reads and 3 writes, so two of them make 4 reads and 6 writes. Reads: 6 + 4 = 10. Writes: 4 + 6 = 10. And 10 + 10 = 20.

Compare like with like. Opening the existing file costs 5 requests and creating it costs 10; reading one block costs 3 and writing a new block costs 5. In total, reading the file costs 11; creating it and writing its 2 blocks costs 20, almost twice as much, and the requests go to blocks scattered over the disk: the bitmaps, the inode table, the directory, the data. The chapter on hard disk drives showed that scattered requests are the expensive kind. The textbook puts the question that follows as the chapter's central question, which it calls the **crux**:

!!! crux "The crux: how to reduce file system I/O costs"

    "What can a file system do to reduce the high costs of doing so many I/Os?" (OSTEP section 40.6)

So creating a file and writing new blocks costs more than reading for one reason. Before anything new is written, a free inode or block must be chosen, and that drags in a bitmap. Then the inode and the directory must record the choice.

*The argument in one line:* why does creating a file and writing new blocks cost more than reading? a free inode or block must first be chosen → its bitmap is read and written → the inode and the directory are written too → creating costs more than opening (10 against 5), and a new block more than a block read (5 against 3).

This part settled what creating and writing cost. The next part records what the third question settled.

### 6.7 <span class="lbl lbl-check">Check yourself</span> What the third question settled {#sec-6-7 data-toc-label="6.7 [Check yourself] What the third question settled"}

!!! settled "Settled"

    A directory is a file whose data blocks hold entries: a name and an inode number. Bitmaps find free inodes and blocks, and they are touched only when something is taken or given back. In vsfs with nothing kept in memory, opening `/notes/todo` costs 5 reads, and each `read()` of a block costs 3 more requests. Creating it costs 10, and each new block written costs 5.

!!! open "Still open"

    Every one of those requests goes to the disk, and the same blocks are read again and again. How can a file system pay less?

!!! able "You should now be able to"

    List, in order, the disk requests that `open()`, `read()` or the creation of a file make in vsfs, for any path and any number of blocks.

## Chapter 7. How a file system pays less {#chapter-7}

*The question this chapter answers: how does a file system make those costs smaller?*

### 7.1 <span class="lbl lbl-problem">Problem</span> With nothing kept in memory, a deep path costs dozens of reads {#sec-7-1 data-toc-label="7.1 [Problem] With nothing kept in memory, a deep path costs dozens of reads"}

What we have is the count of [Chapter 6](#chapter-6). Nothing is kept in memory, so every inode and every directory block comes from the disk, on every call. Opening `/notes/todo` took 5 reads, and each block read took 3 more requests.

Where it breaks is a long path. Take a file 30 directories deep: `/d1/d2/d3/ ... /d30/file.txt`. Opening it means walking the root and 30 directories, 31 in all, at 2 reads each (the inode and the data), and then reading the file's own inode:

31 × 2 + 1 = 63 reads, just to open one file.

Check it by counting the other way: the walk reads 31 inodes and 31 directory blocks, 62, and the file's inode makes 63. And it gets worse.

1. Each directory on a path costs at least 2 reads, so a long path costs dozens.
2. Opening the same file a second time repeats every one of those reads, because nothing was kept.
3. Each change goes to the disk at once: creating a 2-block file took 20 separate requests (10 reads and 10 writes), scattered over the disk.

So we need two things:

1. Keep the blocks read recently in memory, and use them again.
2. Send writes to the disk in fewer, larger batches.

On a second open of the same file, the blocks needed are exactly the ones read the first time. So all 63 reads could be skipped, as long as those blocks are still in memory.

This part settled what we need. The next part shows how file systems keep blocks in memory, and how much memory they give to it.

### 7.2 <span class="lbl lbl-concept">Concept</span> Keep recent blocks in memory: from a fixed cache to the page cache {#sec-7-2 data-toc-label="7.2 [Concept] Keep recent blocks in memory: from a fixed cache to the page cache"}

The first need was to keep recently read blocks in memory. File systems did this from early on. A **cache** is a copy of recently used disk blocks, kept in memory, so that a second request for the same block needs no disk at all. Memory answers in a tiny fraction of the time a hard disk drive needs, so every request the cache answers saves milliseconds.

The real question was how much memory to give it.

<figure markdown="1">
![Figure 7.1. Memory drawn as one bar. Early file systems gave a fixed slice of about 10% to a file cache; many systems today keep file pages and programs' pages in one shared pool, whose dividing line moves. Following textbook section 40.7.](figs/c2_page_cache.svg){width=100%}
<figcaption markdown="1">Figure 7.1. Memory drawn as one bar. Early file systems gave a fixed slice of about 10% to a file cache; many systems today keep file pages and programs' pages in one shared pool, whose dividing line moves. Following textbook section 40.7.</figcaption>
</figure>

**Early: a fixed cache.** Early file systems set aside a fixed amount of memory for disk blocks when the computer started, about 10% of all memory in the textbook's account. When the cache was full and a new block came in, a policy decided which block to drop. One such policy is LRU, least recently used, which you met in the memory weeks: drop the block that has gone unused the longest.

The trouble with a fixed slice is in the top bar of Figure 7.1. When files need less than that 10%, the rest of the slice sits idle, and running programs cannot use it. When files need more, they cannot have it.

**Today: one page cache.** The operating system hands out memory in **pages**, fixed-size pieces of 4 KB here. Many systems today keep file blocks in the same kind of pages that hold programs' memory, in one shared pool. That pool is the **page cache**. The line between "file pages" and "program pages" is not fixed: it moves as the need changes, as the bottom bar of Figure 7.1 shows.

The textbook names the two approaches. Giving each user a fixed share once is **static partitioning**; changing the shares over time is **dynamic partitioning**. The fixed cache is static, and the page cache is dynamic.

So one shared pool wins for a simple reason: memory goes to whichever side needs it now.

*The argument in one line:* why share one pool? a fixed split wastes memory that one side does not need | a shared pool gives memory to whichever side needs it now.

This part settled where cached blocks live. The next part checks, on a real Linux system, that a second read really skips the disk.

### 7.3 <span class="lbl lbl-machine">Real machine</span> On Ubuntu, fincore shows a file move into the page cache {#sec-7-3 data-toc-label="7.3 [Real machine] On Ubuntu, fincore shows a file move into the page cache"}

The page cache is a claim about what Linux keeps in memory. It can be checked. The tool `fincore` asks Linux how much of a file is in the page cache right now. So we can write a file in a way that keeps it out of the cache, read it twice, and ask `fincore` before and after. Here is the run, on the Ubuntu 22.04 virtual machine; the two lines that say "timed" were measured by reading the clock before and after `cat`:

```text
$ dd if=/dev/urandom of=big.bin bs=1M count=64 oflag=direct
$ fincore big.bin
RES PAGES SIZE FILE
 0B     0  64M big.bin
$ cat big.bin > /dev/null     (first read, timed)
0.014 s
$ fincore big.bin
  RES PAGES SIZE FILE
  64M 16384  64M big.bin
$ cat big.bin > /dev/null     (second read, timed)
0.004 s
```

The commands first. `dd` copies data: here 64 pieces (`count=64`) of 1 MB (`bs=1M`) from `/dev/urandom`, a source of random bytes, into the file `big.bin`. The option `oflag=direct` makes it write straight to the disk, past the page cache. `fincore` prints the part of the file in memory, called **resident** (`RES`), as a size and as a count of 4 KB pages. `cat big.bin > /dev/null` reads the whole file and throws the bytes away: `/dev/null` is a file that discards everything written to it.

Now the run, step by step.

1. After `dd`, `fincore` says `0B` and 0 pages: none of the file is in memory. That is the point of `oflag=direct`.
2. The first read has to ask the virtual disk for every block. It took 0.014 seconds, measured by reading the clock just before and just after `cat` and printing the difference ([Appendix A](appendix.md#appendix-a) shows the two lines of `run_c2.sh` that do it).
3. Now `fincore` says 64M and 16384 pages: the whole file is in memory. Check: 16,384 pages × 4 KB = 65,536 KB, and 65,536 / 1,024 = 64 MB, the size of the file.
4. The second read finds every page in the page cache and needs no disk. It took 0.004 seconds.

0.014 / 0.004 = 3.5, so the second read was about 3.5 times faster. Check: 0.004 × 3.5 = 0.014.

One caution about the size of that gap. This "disk" is a virtual one: the virtual machine's disk is a file on the computer that runs it, the **host**. 64 MB in 0.014 seconds is 64 / 0.014, about 4,600 MB a second. That is far beyond the 125 MB a second of the hard disk drive of Part 0. So most of the first read cannot have come from a spinning disk: most likely the host answered much of it from its own memory, or from a fast disk with no moving parts. Either way the 3.5 times comes from one pair of timings, and on a hard disk drive the gap would be much larger. On a real hard disk drive, the first read would take about half a second (64 / 125 = 0.51). If the second read again took 0.004 seconds from memory, the gap would be 0.51 / 0.004, about 128 times: over a hundred. The direction is what this run shows: once the pages are in memory, Linux does not go to the disk for them again.

*The argument in one line:* why is the second read faster? the first read left the pages in memory → Linux looks in the page cache before the disk → so the second read needs no disk.

This part settled that the page cache is real on Linux. A teaching kernel caches blocks too, and the next part shows how to watch it happen.

### 7.4 <span class="lbl lbl-kernel">Real kernel</span> To watch the cache, a copy of xv6 prints every block request {#sec-7-4 data-toc-label="7.4 [Real kernel] To watch the cache, a copy of xv6 prints every block request"}

On Linux we could only see the result of the cache: a faster second read. In xv6 we can watch every single block request and see whether the cache answers it. Every block xv6 reads goes through one function, `bread()` (block read), which the chapter on devices met. So a copy of xv6 was changed in three small ways, used only for this demonstration:

1. a print inside `bread()` that says, for each request, whether the block was already in the cache;
2. a new system call, `disktrace()`, that turns the print on (1) and off (0);
3. a small program, `readtwice`, that reads one file twice with the print on.

Here is the program, `user/readtwice.c` in the copy:

```c linenums="1" hl_lines="12 13 15 22 24 26 27"
#include "kernel/types.h"
#include "user/user.h"
#include "kernel/fcntl.h"

// Demo: read a file twice, with the kernel's block-request print on.
void
readall(char *path)
{
  char buf[1024];
  int fd, n, total = 0;

  fd = open(path, O_RDONLY);
  while((n = read(fd, buf, sizeof(buf))) > 0)
    total += n;
  close(fd);
  printf("read %d bytes of %s\n", total, path);
}

int
main(int argc, char *argv[])
{
  disktrace(1);
  printf("-- first time --\n");
  readall(argv[1]);
  printf("-- second time --\n");
  readall(argv[1]);
  disktrace(0);
  exit(0);
}
```

- Lines 1 to 3 bring in xv6's declarations for user programs (`#include`).
- `readall()`, lines 6 to 17, reads a whole file. Line 12 opens it. Line 13 reads it 1,024 bytes at a time (`sizeof(buf)` is the size of `buf`, 1,024) until `read()` returns 0, which means the end of the file; line 14 adds up the bytes. Line 15 closes it, and line 16 prints the total.
- `main()`, lines 19 to 29, is where the program starts. Its two inputs are how a C program receives the words typed after its name: `argc` counts them, and `argv` is an array of strings (`char *argv[]`: each element is a `char *`, a string). `argv[1]` is the first word typed after the program's name, the name of the file to read. Line 22 turns the print on. Lines 24 and 26 read the same file twice, and nothing else touches the disk in between. Line 27 turns the print off, and line 28, `exit(0)`, ends the program; the 0 says it ended without an error.

And here is the print added to `bread()`, in the copy's `kernel/bio.c`:

```c linenums="95" hl_lines="6 7"
bread(uint dev, uint blockno)
{
  struct buf *b;

  b = bget(dev, blockno);
  if(disktrace)  // demo: print each block request
    printf("bread block %d: %s\n", blockno, b->valid ? "in the cache" : "not cached, ask the disk");
  if(!b->valid) {
    virtio_disk_rw(b, 0);
    b->valid = 1;
  }
  return b;
}
```

Lines 100 and 101 are the added print. The rest is `bread()` as xv6 ships it ([Section 7.5](#sec-7-5) reads it). In the copy, `bread()` starts on line 95, two lines lower than in xv6, because the copy also adds a variable, `int disktrace;`, and a blank line near the top of the file. To follow the print you need three words.

- `bget(dev, blockno)` on line 99 finds xv6's **buffer** for block number `blockno` of disk `dev`. A buffer is xv6's copy of one disk block in memory; all the buffers together are xv6's block cache.
- `b->valid` is a field of that buffer. It is 1 when the buffer already holds the block's contents, and 0 when it does not.
- `a ? x : y` is C's short "if": it means `x` if `a` is true, and `y` otherwise. So line 101 prints "in the cache" when `b->valid` is 1, and "not cached, ask the disk" when it is 0.

In `printf()`, `%d` prints a whole number, and `%s` a string. `%d` treats the number as one that may be negative, while `blockno` is a `uint`; for block numbers this small, both print the same digits. `disktrace` on line 100 is a variable in the kernel that the new system call sets. While it is 0, the print is skipped, and the copy behaves exactly like xv6.

This part set up the experiment. The next part reads `bread()` as shipped, and what the print showed when the program read the file `README`.

### 7.5 <span class="lbl lbl-kernel">Real kernel</span> In xv6, the second read of README never reaches the disk {#sec-7-5 data-toc-label="7.5 [Real kernel] In xv6, the second read of README never reaches the disk"}

The print in [Section 7.4](#sec-7-4) can only say "cached" or "not cached" because `bread()` already looks in a cache before it goes to the disk. Here is `bread()` as xv6 ships it, in `kernel/bio.c`:

```c linenums="93" hl_lines="5 6 7 8"
bread(uint dev, uint blockno)
{
  struct buf *b;

  b = bget(dev, blockno);
  if(!b->valid) {
    virtio_disk_rw(b, 0);
    b->valid = 1;
  }
  return b;
}
```

- Line 97: `bget()` looks for the block in xv6's cache of buffers and returns its buffer `b`.
- Line 98: only if the buffer does not hold the block's contents yet (`!b->valid`, "not valid")...
- line 99 asks the disk: `virtio_disk_rw(b, 0)` is the disk driver, sending one request; its 0 means "read".
- Line 100 marks the buffer as holding the block now.

So a block that is already cached costs no disk request at all. Here is what the copy printed for `readtwice README`, where `README` is a small text file on xv6's disk:

```text
$ readtwice README
-- first time --
bread block 47: in the cache
bread block 47: in the cache
bread block 47: in the cache
bread block 33: in the cache
bread block 48: not cached, ask the disk
bread block 49: not cached, ask the disk
bread block 50: not cached, ask the disk
read 2425 bytes of README
-- second time --
bread block 47: in the cache
bread block 47: in the cache
bread block 47: in the cache
bread block 33: in the cache
bread block 48: in the cache
bread block 49: in the cache
bread block 50: in the cache
read 2425 bytes of README
```

To read the block numbers, we need xv6's layout of its disk, which [Extra 12](#extra-12) draws. Before the data blocks come 1 boot block, 1 superblock, 31 blocks of a **log**, 13 blocks of inodes, and 1 bitmap block. (A boot block is kept for the code that starts a computer; xv6's file system leaves it unused.) The disk has 2,000 blocks, so the bitmap needs 2,000 bits, and one 1 KB block holds 1,024 × 8 = 8,192. These counts are xv6's design choices, printed by the program that made the disk; [Extra 12](#extra-12) shows where 31 and 13 come from. The log is where xv6 first writes each change, so that a crash cannot leave a change half done; a later class covers it. That is 1 + 1 + 31 + 13 + 1 = 47 blocks, numbered 0 to 46, so the first data block is block 47. The inodes start after the boot block, the superblock and the log: 1 + 1 + 31 = 33.

Now the first pass, line by line.

- **Block 47, three times.** Block 47 is the first data block, and it holds the root directory. `open("README")` walks the path, and `dirlookup()` reads the directory one entry at a time. `README` is the third entry, after `.` and `..`, so block 47 is asked for 3 times. All three find it in the cache.
- **Block 33, once.** Block 33 is the first block of inodes. It holds `README`'s inode, and the root's. It is in the cache too. When xv6 started, it ran its first programs, `/init` and then the shell, and finding them walked the root directory: that read the root's inode, in block 33, and the root's entries, in block 47.
- **No request for the root's inode.** The walk starts at the root, yet no line asks for it. xv6 keeps a table of inodes in memory. The root's inode stays there from start-up on, because every running process here has the root as its current directory. So `ilock()` finds it already in memory and asks `bread()` for nothing.
- **Blocks 48, 49 and 50: not cached.** These hold `README`'s bytes. xv6's blocks are 1 KB, and `README` has 2,425 bytes. Two blocks hold 2 × 1,024 = 2,048 bytes, too few; three hold 3,072, enough. So the file needs 3 blocks. They were not in the cache, so 3 requests went to the disk.

Seven requests in the first pass, and 3 of them reached the disk. Notice that block 33 was asked for only once, though the file was read in three pieces: once `open()` has the inode, xv6 keeps it in memory until `close()` gives it back. That is why the second pass asks for block 33 once more: its `open()` must find `README`'s inode again, and `bread()` finds block 33 in the cache.

The second pass asks for the same 7 blocks in the same order. All 7 are now in the cache, and 0 requests go to the disk. Both passes report the same 2,425 bytes.

This part settled that xv6, too, answers repeated reads from memory. Reads are now cheap. Writes are another matter, because a written block must reach the disk to last.

### 7.6 <span class="lbl lbl-concept">Concept</span> Writes are held back to batch, schedule or avoid them {#sec-7-6 data-toc-label="7.6 [Concept] Writes are held back to batch, schedule or avoid them"}

A cache can skip a read, because the block is already in memory. It cannot simply skip a write: written data must reach the disk to survive the power going off. So the cache seems to do nothing for writes.

Writes can still cost less, by waiting. **Write buffering** means keeping written blocks in memory for a while before they are sent to the disk. The `write()` call returns as soon as the data is in memory, and the file system writes it out later. The textbook says that most modern file systems hold writes for between five and thirty seconds.

<figure markdown="1">
![Figure 7.2. Two files created a moment apart both change the same bitmap block. Written at once, that is 2 requests; held back a few seconds, both changes go out in 1. Following textbook section 40.7.](figs/c2_write_buffering.svg){width=100%}
<figcaption markdown="1">Figure 7.2. Two files created a moment apart both change the same bitmap block. Written at once, that is 2 requests; held back a few seconds, both changes go out in 1. Following textbook section 40.7.</figcaption>
</figure>

Waiting wins in three ways.

1. **Batch.** Several changes to one block go out as one write. In Figure 7.2, two files created a moment apart each set one bit in the same inode bitmap block. Written at once, that block goes to the disk twice. Held back, it goes once, with both bits set.
2. **Schedule.** Writes that wait together can be sent in an order that suits the disk, with nearby blocks together, so the arm travels less (the disk scheduling of the chapter on hard disk drives).
3. **Avoid.** A file that is created and deleted a few seconds later may never be written at all. The textbook sums it up: "laziness (in writing blocks to disk) is a virtue" (section 40.7).

All three come from the same fact: held-back writes sit together in memory, so the file system can handle several at a time.

There is a price, and it is safety. If the computer crashes, or the power fails, before the held-back writes reach the disk, they are lost. The textbook calls this the **durability/performance trade-off**. **Durability** means that written data survives a crash or a power loss. Writing at once is durable but slow; holding writes back is fast but risky. A program that cannot lose data, such as a **database** (a program that stores records for other programs, like a bank's accounts), calls `fsync()`. That call does not return until the file's held-back data has reached the disk. The first class's optional part on `fsync()` ([Extra 4](class-1.md#extra-4)) shows it in a real program.

*The argument in one line:* why hold writes back? writes wait in memory → the file system sees several at once → so it can batch, schedule or avoid them.

This part settled how writes get cheaper, and at what risk. The next part records what the fourth question settled.

### 7.7 <span class="lbl lbl-check">Check yourself</span> What the fourth question settled {#sec-7-7 data-toc-label="7.7 [Check yourself] What the fourth question settled"}

!!! settled "Settled"

    A cache in memory removes repeated reads. In many systems today, file pages and programs' memory share one pool, the page cache. Writes are held back for seconds, so they can be batched, scheduled or avoided.

!!! open "Still open"

    Where on the disk should a new file be placed, so that its requests are not scattered? And what happens if the power fails before the held-back writes reach the disk? The next classes take these up.

!!! able "You should now be able to"

    Say why a second open of the same file can skip the disk, and what a crash can cost when writes are held back.

## <span class="lbl lbl-summary">Summary</span> What the second class settled {#summary-2 data-toc-label="[Summary] What the second class settled"}

The first class looked at files from the outside. A program sees files and directories. `open()` returns a file descriptor, and every name is a link to an inode, the record that holds everything about a file except its name. This class opened the file system up, and its four questions have these answers:

1. **How does a file system divide a disk's blocks among its records?** Into fixed regions: a superblock, an inode bitmap, a data bitmap, an inode table and a data region. That holds in vsfs on our 128-block model disk and, with small differences, in a real ext2 image. The superblock is read first and says where the others start. Problem solved: the disk describes itself. The cost: in vsfs and ext2 the number of inodes is fixed when the disk is made.
2. **How does an inode lead to a file's blocks, for small files and big ones?** The inode number gives the inode's place by arithmetic, because every inode has the same size. Inside, ext2 keeps 12 direct pointers and then indirect blocks, a lopsided tree. Problem solved: a small inode reaches large files, and small files pay nothing extra. The cost: each block of a big file past the first 12 needs one to three extra reads.
3. **What does it cost, in disk requests, to read a file or to create one?** A directory is a file of names and inode numbers, and bitmaps find free space. In vsfs with nothing cached, opening `/notes/todo` costs 5 reads and each block read 3 more requests; creating it costs 10, and each new block 5. Problem solved: files can be opened by name and created. The cost: many scattered disk requests.
4. **How does a file system make those costs smaller?** A cache keeps recent blocks in memory, today usually in one page cache shared with programs, and writes are held back for seconds and batched. Problem solved: repeated reads skip the disk. The cost: memory, and held-back writes can be lost in a crash.

The words of the class: data region, inode table, bitmap, superblock, i-number, direct pointer, indirect pointer, multi-level index, directory entry, record length, allocation, cache, page cache, write buffering, durability.

In short: the file system is only software that reads and writes numbered blocks, and almost everything it does is a trade between disk requests and memory. Two questions are left. The first is where on the disk a new file should go, so that its blocks are not scattered; the next class answers it, with the Berkeley Fast File System (OSTEP chapter 41). The second is what happens when the power fails in the middle of an update; a later class answers that.

## Going deeper (optional) {#extras-2}

These three parts go past what the second class needs. Each one is tagged with the question of the class it deepens, and each can be read on its own.

### Extra 10 <span class="lbl lbl-deeper">Deeper, Q2</span> ext4 keeps runs of blocks, not one number per block {#extra-10 data-toc-label="Extra 10 [Deeper, Q2] ext4 keeps runs of blocks, not one number per block"}

[Chapter 5](#chapter-5) gave a file one block number for every block. For a big file that is a lot of numbers: a 1 GB file of 4 KB blocks needs 262,144 of them (1 GB / 4 KB = 1,024 × 1,024 / 4). Yet a file system tries hard to put a file's blocks side by side. When the blocks really are side by side, the numbers are wasteful: "19, 20, 21, 22, ..." says the same thing as "start at 19, 12 in a row".

That is the idea of an **extent**: a run of blocks, recorded as where it starts in the file, where it starts on the disk, and how long it is. Here is the same 15-block file, `big`, in two file systems. First the ext2 image of [Chapter 5](#chapter-5), which uses pointers:

```text
$ debugfs -R "stat big" disk.img     (3 of its lines)
Inode: 14
Size: 61440
BLOCKS:
(0-11):19-30, (IND):31, (12-14):32-34
```

(The notes in brackets after the commands are ours, added to the captures; [Section 5.7](#sec-5-7) explains this one.) Then comes a second small image, made as ext4 (the usual file system of Ubuntu today). It has the same 4 KB blocks, and the same file was written into it. The last number of the command, 1024, is the image's size in blocks: 1,024 × 4 KB = 4,096 KB = 4 MB, small but plenty for one 60 KB file. Check: 4 MB / 4 KB = 1,024 blocks.

```text
$ mkfs.ext4 -b 4096 e4.img 1024
$ debugfs -R "stat big" e4.img     (2 of its lines)
EXTENTS:
(0-9):8-17, (10-14):19-23
```

```text
$ dumpe2fs e4.img     (1 of its lines)
Inode bitmap at 18
```

Read `(0-9):8-17` as "blocks 0 to 9 of the file are disk blocks 8 to 17", 10 blocks in a row. Check: 17 − 8 + 1 = 10, and 9 − 0 + 1 = 10. The second extent, `(10-14):19-23`, is the last 5 blocks of the file in disk blocks 19 to 23: 23 − 19 + 1 = 5. The two runs together are 10 + 5 = 15 blocks, the whole file. The file is split in two only because disk block 18 was taken: `dumpe2fs`, a tool that prints the layout of an ext2 or ext4 file system, says this image keeps its inode bitmap there. That is not the order of [Chapter 4](#chapter-4), where the bitmaps come before the data. ext4 is free to place its bitmaps elsewhere. On this image it put the inode bitmap in the middle of the area where data goes. The capture shows the place, not the reason.

<figure markdown="1">
![Figure E10.1. The same 15-block file. In ext2, one number per block and an indirect block (disk block 31) that holds only numbers. In ext4, two extents that go around block 18, where this image keeps its inode bitmap. Following textbook section 40.3.](figs/c2_extents.svg){width=100%}
<figcaption markdown="1">Figure E10.1. The same 15-block file. In ext2, one number per block and an indirect block (disk block 31) that holds only numbers. In ext4, two extents that go around block 18, where this image keeps its inode bitmap. Following textbook section 40.3.</figcaption>
</figure>

| | pointers (ext2, ext3) | extents (ext4, XFS) |
|---|---|---|
| what is stored | one number for each block | for each run: where it starts in the file, where it starts on the disk, and its length |
| this file | 15 numbers and 1 indirect block | 2 extents |
| good at | any layout, even blocks scattered all over the disk | files laid out in long runs |
| cost | a lot of numbers for a big file | a file in scattered pieces needs one extent per piece |

(XFS is another Linux file system; ext3 is the version that came after ext2.)

So extents are compact exactly when the file system succeeds at what it wants anyway: putting a file in one piece.

*The argument in one line:* why do extents save space? when a big file sits in long runs → one extent covers a whole run → a few numbers replace hundreds.

### Extra 11 <span class="lbl lbl-deeper">Deeper, Q2</span> FAT links each block to the next in one table {#extra-11 data-toc-label="Extra 11 [Deeper, Q2] FAT links each block to the next in one table"}

Pointers need a list in every inode. A simpler idea needs no list at all: let each block of a file say which block comes next, like the links of a chain. This is **linked allocation**. The directory entry names the first block, the first block names the second, and so on.

The trouble shows at the end of a file. To reach the last block, you must read every block before it, just to learn where the next one is. Jumping to the middle of a file, which programs do all the time, is just as slow.

The fix is to pull all the "next" numbers out of the blocks and into one table. That table is the **file allocation table**, and it gives its name to **FAT**, the file system of early Windows and of Microsoft's systems before it. FAT is still on most USB sticks and camera memory cards.

<figure markdown="1">
![Figure E11.1. A file in blocks 4, 7 and 2. Entry n of the table holds the number of the block after block n: entry 4 says 7, entry 7 says 2, and entry 2 says the file ends. Following textbook section 40.3.](figs/c2_fat.svg){width=100%}
<figcaption markdown="1">Figure E11.1. A file in blocks 4, 7 and 2. Entry n of the table holds the number of the block after block n: entry 4 says 7, entry 7 says 2, and entry 2 says the file ends. Following textbook section 40.3.</figcaption>
</figure>

Figure E11.1 shows a file whose blocks are 4, 7 and 2, in that order. The directory entry holds the first block, 4. Entry 4 of the table holds 7, the block after 4. Entry 7 holds 2. Entry 2 holds a mark that says "end of file". Entries 0 and 1 are reserved, and the free entries are marked free. So the table also records free space: it plays the part of a bitmap too.

The table is stored on the disk, and a copy is kept in memory. With the copy in memory, finding block n of a file means following n links in memory, with no disk reads, and then one read fetches the block.

FAT has no inodes. The facts about a file, its size and times, sit in its directory entry, next to its name and its first block. That has a consequence you can now see: a second name for a file would need a second directory entry, with its own copy of those facts, and the copies would drift apart. So FAT has no hard links: one file cannot have two names.

*The argument in one line:* why keep the table in memory? a chain on disk means one read per block to find block n → so FAT moves every next-pointer out of the blocks into one table → a table in memory is searched with no disk reads → then one read fetches the block.

### Extra 12 <span class="lbl lbl-deeper">Deeper, Q1</span> xv6's disk adds a log and has no inode bitmap {#extra-12 data-toc-label="Extra 12 [Deeper, Q1] xv6's disk adds a log and has no inode bitmap"}

[Chapter 4](#chapter-4) built the regions of vsfs and found them again in ext2. A teaching kernel makes its own choices, and they are worth comparing. When xv6 is built, a program called `mkfs` makes `fs.img`, the file that serves as xv6's disk, and it prints the layout as it goes:

```text
nmeta 47 (boot, super, log blocks 31, inode blocks 13, bitmap blocks 1) blocks 1953 total 2000
balloc: first 976 blocks have been allocated
balloc: write bitmap block at sector 46
```

The first line says that 47 blocks come before the data, that 1,953 are data blocks, and that the disk has 2,000 blocks in all. The 47 are `nmeta`, the blocks that hold the file system's own records. **Metadata** is data about data. The first class used the word for one file's facts, such as its size and owner, kept in its inode; here it means the file system's own bookkeeping. Check: 47 + 1,953 = 2,000. The second line says that after copying xv6's programs into the image, the first 976 blocks are in use; that is the 47 metadata blocks and 976 − 47 = 929 data blocks of files. The third line says that the one bitmap block is block 46 (`mkfs` calls it a sector here).

The same layout is written at the top of `kernel/fs.h`, with the superblock that records it:

```c linenums="5" hl_lines="1 2 5 6 15 16 17 18"
#define ROOTINO  1   // root i-number
#define BSIZE 1024  // block size

// Disk layout:
// [ boot block | super block | log | inode blocks |
//                                          free bit map | data blocks]
//
// mkfs computes the super block and builds an initial file system. The
// super block describes the disk layout:
struct superblock {
  uint magic;        // Must be FSMAGIC
  uint size;         // Size of file system image (blocks)
  uint nblocks;      // Number of data blocks
  uint ninodes;      // Number of inodes.
  uint nlog;         // Number of log blocks
  uint logstart;     // Block number of first log block
  uint inodestart;   // Block number of first inode block
  uint bmapstart;    // Block number of first free map block
};
```

- Line 5: the root directory is inode 1 in xv6 (most UNIX file systems use 2).
- Line 6: an xv6 block is 1,024 bytes (vsfs and ext2 used 4 KB).
- Lines 8 to 10: the regions in order: a boot block, the superblock, the log, the inode blocks, the free bit map (the data bitmap), and the data blocks.
- Lines 14 to 23: the superblock. Besides the sizes, it records where the log, the inodes and the bitmap start (lines 20 to 22). `FSMAGIC`, the value in `magic` (line 15), marks a disk as an xv6 file system.

<figure markdown="1">
![Figure E12.1. The first 47 blocks of xv6's fs.img, to scale: boot block 0, superblock 1, the log in blocks 2 to 32, the inodes in 33 to 45, the bitmap in 46; the data starts at block 47.](figs/c2_xv6_layout.svg){width=100%}
<figcaption markdown="1">Figure E12.1. The first 47 blocks of xv6's fs.img, to scale: boot block 0, superblock 1, the log in blocks 2 to 32, the inodes in 33 to 45, the bitmap in 46; the data starts at block 47.</figcaption>
</figure>

Figure E12.1 draws it. Count the blocks to place each region. Block 0 is a **boot block**: kept for the code that starts a computer, and unused by xv6's file system. Block 1 is the superblock (vsfs used block 0). The log takes the 31 blocks 2 to 32. The inodes start at 1 + 1 + 31 = 33 and take 13 blocks, 33 to 45. Where 31 comes from: xv6 lets one change touch at most 10 blocks (`MAXOPBLOCKS`, line 13 of `param.h`). It keeps room in the log for 3 × 10 = 30 blocks (`LOGBLOCKS`, line 14), so that changes made at about the same time by several programs fit in the log together. Then it adds 1 block that heads the log: 30 + 1 = 31 (`kernel/param.h` and `mkfs/mkfs.c`). Where 13 comes from: an xv6 inode on the disk is `struct dinode`, lines 32 to 39 of `fs.h`. It has four `short` fields of 2 bytes, one `uint` of 4 bytes and 13 block numbers of 4 bytes each: 4 × 2 + 4 + 13 × 4 = 8 + 4 + 52 = 64 bytes. So a 1 KB block holds 1,024 / 64 = 16 inodes. `mkfs` makes 200 inodes, a design choice written into `mkfs/mkfs.c` (line 18, `NINODES 200`). And 200 / 16 = 12.5, so 12 full blocks are not enough. `mkfs` computes 200 / 16 + 1 = 12 + 1 = 13 (dropping the remainder, then adding one). The bitmap is block 33 + 13 = 46, as `mkfs` printed. The data starts at 47, which is why [Section 7.5](#sec-7-5) found the root directory in block 47 and the first inodes in block 33.

Two differences from vsfs stand out.

1. **A log.** xv6 writes each change first into the log and only then to its real place, so that a crash in the middle never leaves a change half done. That is the subject of a later class.
2. **No inode bitmap.** xv6 marks a free inode by its type field being 0. To allocate one, `ialloc()` in `kernel/fs.c` simply reads the inodes one after another and takes the first free one:

```c linenums="200" hl_lines="7 8 10 12 13"
ialloc(uint dev, short type)
{
  int inum;
  struct buf *bp;
  struct dinode *dip;

  for(inum = 1; inum < sb.ninodes; inum++){
    bp = bread(dev, IBLOCK(inum, sb));
    dip = (struct dinode*)bp->data + inum%IPB;
    if(dip->type == 0){  // a free inode
      memset(dip, 0, sizeof(*dip));
      dip->type = type;
      log_write(bp);   // mark it allocated on the disk
      brelse(bp);
      return iget(dev, inum);
    }
    brelse(bp);
  }
  printf("ialloc: no inodes\n");
  return 0;
}
```

Line 206 tries inode numbers from 1 up; `sb` is the superblock, read into memory at start-up, and `sb.ninodes` is its count of inodes. The dot picks a field of a struct held directly, the way `->` picks a field of a struct reached through a pointer. Line 207 reads the block that holds inode `inum` (`IBLOCK()` computes which block, with the same arithmetic as [Section 5.2](#sec-5-2)). Line 208 finds the inode inside that block. `IPB` is the number of inodes per block, 16, and `%` gives the remainder of a division. So `inum % IPB` is the inode's place in its block: inode 20, for example, is place 20 − 16 = 4 of its block. Adding that place to `bp->data` (read as a list of `struct dinode`) gives `dip`, a pointer to the inode. Adding to a pointer counts in items, not bytes: because the cast makes `bp->data` a pointer to inodes of 64 bytes, adding 4 moves forward 4 inodes, which is 4 × 64 = 256 bytes. Line 209 tests the type field: 0 means free. Only for a free inode does the code go on. Line 210, `memset()`, then fills that inode with zeros, so no old value is left in it. `memset(p, 0, n)` writes `n` zero bytes starting at `p`. `sizeof(*dip)` is the size of the thing `dip` points to, one inode. (A `*` in front of a pointer means "the thing it points to".) Line 211 gives the inode its type, which marks it used, and line 212 writes the block back through the log. So xv6 pays for having no inode bitmap with a slower search: it may read many inode blocks to find a free inode, where a bitmap would need one block.

So xv6 has the regions of vsfs, plus a log, minus the inode bitmap.
