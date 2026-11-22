# First class: what a program sees on a disk, how it reaches a file's bytes, and why deleting is unlink (OSTEP 39) {#class-1}

<!-- classmap:start -->
<details class="abstract cmap-details" markdown="0" open>
<summary>Map of this class: the questions, and the steps of each</summary>
<div class="cmap-wrap">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 796 2102" class="cmap" role="img" aria-label="Map of this class: each question, why we ask it, its steps, how we know, and what it settles; each box a link to its section">
<style>.cmap .cmap-link rect{transition:filter .15s} .cmap .cmap-link:hover rect{stroke-width:2.2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))} .cmap .cmap-link:hover text{text-decoration:underline}</style>
<rect x="0" y="0" width="796" height="2102" fill="#ffffff"/>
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
<a href="#opening-1" class="cmap-link"><title>Where we left off: a disk is a row of numbered blocks, and nothing says whose</title><rect x="10" y="122" width="206" height="61" rx="6" fill="#f3f4f6" stroke="#9aa3b2" stroke-width="1.1"/><text x="20" y="138" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">Where we left off: a disk is a</text><text x="20" y="153" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">row of numbered blocks, and</text><text x="20" y="168" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#3a4350">nothing says whose</text></a>
<a href="#sec-1-1" class="cmap-link"><title>1.1 Problem: Memory forgets at power-off; a disk does not</title><rect x="384" y="205" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="211" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="221.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="223" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.1 Memory forgets at power-off; a disk does not</text></a>
<a href="#sec-1-2" class="cmap-link"><title>1.2 Problem: Block numbers cannot say whose data is where</title><rect x="384" y="236" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="242" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="252.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="254" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.2 Block numbers cannot say whose data is where</text></a>
<path d="M352,234 C368,234 368,218 384,218" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,234 C368,234 368,250 384,250" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="221" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="238" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-1-3" class="cmap-link"><title>1.3 Concept: A file is a row of bytes, and its real name is a number</title><rect x="384" y="275" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="281" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="291.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="293" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.3 A file is a row of bytes, and its real name is a</text><text x="448" y="308" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">number</text></a>
<a href="#sec-1-4" class="cmap-link"><title>1.4 Concept: A directory is a list of names, each with its number</title><rect x="384" y="321" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="327" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="337.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="339" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.4 A directory is a list of names, each with its number</text></a>
<a href="#sec-1-5" class="cmap-link"><title>1.5 Concept: Directories inside directories make one tree</title><rect x="384" y="352" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="358" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="368.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="370" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.5 Directories inside directories make one tree</text></a>
<path d="M352,327 C368,327 368,296 384,296" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,327 C368,327 368,334 384,334" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,327 C368,327 368,366 384,366" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="314" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="331" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-1-6" class="cmap-link"><title>1.6 Real machine: On Ubuntu, ls -i shows the number behind every name</title><rect x="384" y="391" width="400" height="42" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="397" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="407.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="409" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.6 On Ubuntu, ls -i shows the number behind every</text><text x="476" y="424" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">name</text></a>
<path d="M352,412 C368,412 368,412 384,412" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="399" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="416" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-1-7" class="cmap-link"><title>1.7 Check yourself: What the first question settled</title><rect x="384" y="445" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="451" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="461.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="463" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">1.7 What the first question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="476" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="492" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: UNIX file systems: a file is a row of bytes with an</text><text x="394" y="507" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">inode number. A directory is a list of (name, inode number)</text><text x="394" y="522" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">pairs. Directories inside directories make one tree, and a path</text><text x="394" y="537" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">names a place in it. Problem solved: people use names, and the</text><text x="394" y="552" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">file system uses numbers.</text></a>
<path d="M352,506 C368,506 368,458 384,458" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,506 C368,506 368,522 384,522" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="493" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="510" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-9" class="cmap-link"><title>Extra 9 Deeper, Q1: mount pastes a file system onto a directory of the tree</title><rect x="384" y="579" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="585" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="595.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q1</text><text x="465" y="597" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 9 mount pastes a file system onto a directory</text><text x="465" y="612" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">of the tree</text></a>
<path d="M352,600 C368,600 368,600 384,600" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="587" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="604" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,415 C232,415 232,234 248,234" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,415 C232,415 232,327 248,327" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,415 C232,415 232,412 248,412" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,415 C232,415 232,506 248,506" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,415 C232,415 232,600 248,600" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-1" class="cmap-link"><title>Q1. What does a program see on a disk, in place of numbered blocks?</title><rect x="10" y="381" width="206" height="68" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="401" r="11" fill="#555e6b"/><text x="28" y="405" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q1</text><text x="48" y="405" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">What does a program see</text><text x="48" y="421" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">on a disk, in place of</text><text x="48" y="437" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">numbered blocks?</text></a>
<text x="113.0" y="643" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-2-1" class="cmap-link"><title>2.1 Problem: A name does not say which byte comes next</title><rect x="384" y="655" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="661" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="671.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="673" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.1 A name does not say which byte comes next</text></a>
<path d="M352,668 C368,668 368,668 384,668" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="656" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="672" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-2-2" class="cmap-link"><title>2.2 Concept: open() looks the name up once and returns a small number</title><rect x="384" y="694" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="700" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="710.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="712" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.2 open() looks the name up once and returns a small</text><text x="448" y="727" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">number</text></a>
<a href="#sec-2-4" class="cmap-link"><title>2.4 Concept: Every open file has a current offset, kept by the OS</title><rect x="384" y="740" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="746" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="756.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="758" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.4 Every open file has a current offset, kept by the OS</text></a>
<a href="#sec-2-5" class="cmap-link"><title>2.5 Worked example: Reading a 300-byte file, 100 bytes at a time</title><rect x="384" y="771" width="400" height="27" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="777" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="787.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="789" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.5 Reading a 300-byte file, 100 bytes at a time</text></a>
<a href="#sec-2-6" class="cmap-link"><title>2.6 Concept: lseek() changes the offset and does not touch the disk</title><rect x="384" y="802" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="808" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="818.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="820" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.6 lseek() changes the offset and does not touch the</text><text x="448" y="835" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">disk</text></a>
<path d="M352,769 C368,769 368,715 384,715" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,769 C368,769 368,754 384,754" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,769 C368,769 368,784 384,784" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,769 C368,769 368,823 384,823" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="756" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="773" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-2-3" class="cmap-link"><title>2.3 Real machine: Under strace, five of cat&#x27;s calls do the work</title><rect x="384" y="856" width="400" height="27" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="862" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="872.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="874" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.3 Under strace, five of cat&#x27;s calls do the work</text></a>
<a href="#sec-2-7" class="cmap-link"><title>2.7 Real kernel: In xv6: an array in each process, and one table for all</title><rect x="384" y="887" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="893" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="903.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="905" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.7 In xv6: an array in each process, and one table</text><text x="471" y="920" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">for all</text></a>
<path d="M352,892 C368,892 368,870 384,870" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,892 C368,892 368,908 384,908" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="880" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="896" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-2-8" class="cmap-link"><title>2.8 Check yourself: What the second question settled</title><rect x="384" y="941" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="947" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="957.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="959" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">2.8 What the second question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="972" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="988" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: UNIX file systems: open() finds the file once and</text><text x="394" y="1003" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">returns a file descriptor. The OS keeps a current offset for each</text><text x="394" y="1018" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">open file, in the open file table. read() and write() move it,</text><text x="394" y="1033" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">and lseek() sets it. Problem solved: no path and no position in</text><text x="394" y="1048" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">every request. The cost: a record in the OS for every open file.</text></a>
<path d="M352,1002 C368,1002 368,954 384,954" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1002 C368,1002 368,1018 384,1018" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="989" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1006" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-1" class="cmap-link"><title>Extra 1 Deeper, Q2: Two descriptors for one file: opened twice, each has its own offset</title><rect x="384" y="1075" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1081" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1091.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="1093" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 1 Two descriptors for one file: opened twice,</text><text x="465" y="1108" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">each has its own offset</text></a>
<a href="#extra-2" class="cmap-link"><title>Extra 2 Deeper, Q2: After fork(), parent and child share one offset</title><rect x="384" y="1121" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1127" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1137.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="1139" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 2 After fork(), parent and child share one</text><text x="465" y="1154" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">offset</text></a>
<a href="#extra-3" class="cmap-link"><title>Extra 3 Deeper, Q2: dup() gives one open file a second descriptor</title><rect x="384" y="1167" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1173" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1183.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q2</text><text x="465" y="1185" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 3 dup() gives one open file a second descriptor</text></a>
<a href="#extras-1" class="cmap-link"><title>Going deeper</title><rect x="384" y="1198" width="400" height="31" rx="6" fill="#fafafa" stroke="#9aa3b2" stroke-width="1.1"/><text x="394" y="1214" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-style="italic" fill="#5b6675">and 2 more optional extras on this question</text></a>
<path d="M352,1152 C368,1152 368,1096 384,1096" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1152 C368,1152 368,1142 384,1142" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1152 C368,1152 368,1180 384,1180" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1152 C368,1152 368,1214 384,1214" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="1139" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="1156" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,944 C232,944 232,668 248,668" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,944 C232,944 232,769 248,769" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,944 C232,944 232,892 248,892" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,944 C232,944 232,1002 248,1002" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,944 C232,944 232,1152 248,1152" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-2" class="cmap-link"><title>Q2. How does a program reach a file&#x27;s bytes, and what does the OS remember while the file is open?</title><rect x="10" y="902" width="206" height="84" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="922" r="11" fill="#555e6b"/><text x="28" y="926" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q2</text><text x="48" y="926" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">How does a program reach</text><text x="48" y="942" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">a file&#x27;s bytes, and what</text><text x="48" y="958" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">does the OS remember</text><text x="48" y="974" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">while the file is open?</text></a>
<text x="113.0" y="1251" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="10" font-style="italic" fill="#6b7482">↓ what is left open leads to the next question</text>
<a href="#sec-3-1" class="cmap-link"><title>3.1 Problem: One of rm&#x27;s calls does the work, and its name is unlink</title><rect x="384" y="1263" width="400" height="42" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1269" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1279.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1281" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.1 One of rm&#x27;s calls does the work, and its name is</text><text x="448" y="1296" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">unlink</text></a>
<a href="#sec-3-4" class="cmap-link"><title>3.4 Problem: One file is often wanted under two names</title><rect x="384" y="1309" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1315" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1325.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1327" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.4 One file is often wanted under two names</text></a>
<a href="#sec-3-8" class="cmap-link"><title>3.8 Problem: A hard link cannot reach a directory or another disk</title><rect x="384" y="1340" width="400" height="27" rx="6" fill="#ffffff" stroke="#b23a48" stroke-width="1.1"/><rect x="390" y="1346" width="51" height="15" rx="3" fill="#b23a48"/><text x="396" y="1356.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Problem</text><text x="448" y="1358" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.8 A hard link cannot reach a directory or another disk</text></a>
<path d="M352,1315 C368,1315 368,1284 384,1284" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,1315 C368,1315 368,1322 384,1322" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<path d="M352,1315 C368,1315 368,1354 384,1354" fill="none" stroke="#b23a48" stroke-width="1.4"/>
<rect x="248" y="1302" width="104" height="26" rx="13" fill="#ffffff" stroke="#b23a48" stroke-width="1.5"/>
<text x="300.0" y="1319" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#b23a48">Why we ask</text>
<a href="#sec-3-2" class="cmap-link"><title>3.2 Concept: Everything about a file except its name is in its inode</title><rect x="384" y="1379" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1385" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1395.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1397" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.2 Everything about a file except its name is in its</text><text x="448" y="1412" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">inode</text></a>
<a href="#sec-3-3" class="cmap-link"><title>3.3 Concept: Creating a file does two things: an inode, then a link</title><rect x="384" y="1425" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1431" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1441.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1443" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.3 Creating a file does two things: an inode, then a</text><text x="448" y="1458" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">link</text></a>
<a href="#sec-3-5" class="cmap-link"><title>3.5 Concept: There are two ways to give a file a second name</title><rect x="384" y="1471" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1477" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1487.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1489" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.5 There are two ways to give a file a second name</text></a>
<a href="#sec-3-7" class="cmap-link"><title>3.7 Worked example: Three names, then none: the link count decides</title><rect x="384" y="1502" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1508" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1518.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1520" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.7 Three names, then none: the link count</text><text x="487" y="1535" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">decides</text></a>
<a href="#sec-3-9" class="cmap-link"><title>3.9 Concept: A symbolic link is a small file that holds a path</title><rect x="384" y="1548" width="400" height="27" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1554" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1564.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1566" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.9 A symbolic link is a small file that holds a path</text></a>
<a href="#sec-3-10" class="cmap-link"><title>3.10 Worked example: Following a symbolic link, one step at a time</title><rect x="384" y="1579" width="400" height="42" rx="6" fill="#ffffff" stroke="#5b7a2a" stroke-width="1.1"/><rect x="390" y="1585" width="90" height="15" rx="3" fill="#5b7a2a"/><text x="396" y="1595.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Worked example</text><text x="487" y="1597" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.10 Following a symbolic link, one step at a</text><text x="487" y="1612" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">time</text></a>
<a href="#sec-3-11" class="cmap-link"><title>3.11 Concept: A hard link shares the inode; a symbolic link holds a path</title><rect x="384" y="1625" width="400" height="42" rx="6" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.1"/><rect x="390" y="1631" width="51" height="15" rx="3" fill="#1f6f8b"/><text x="396" y="1641.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Concept</text><text x="448" y="1643" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.11 A hard link shares the inode; a symbolic link holds</text><text x="448" y="1658" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">a path</text></a>
<path d="M352,1523 C368,1523 368,1400 384,1400" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1446 384,1446" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1484 384,1484" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1523 384,1523" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1562 384,1562" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1600 384,1600" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<path d="M352,1523 C368,1523 368,1646 384,1646" fill="none" stroke="#1f6f8b" stroke-width="1.4"/>
<rect x="248" y="1510" width="104" height="26" rx="13" fill="#ffffff" stroke="#1f6f8b" stroke-width="1.5"/>
<text x="300.0" y="1527" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#1f6f8b">The steps</text>
<a href="#sec-3-6" class="cmap-link"><title>3.6 Real machine: A hard link is a second name for the same inode</title><rect x="384" y="1679" width="400" height="27" rx="6" fill="#ffffff" stroke="#a0632a" stroke-width="1.1"/><rect x="390" y="1685" width="79" height="15" rx="3" fill="#a0632a"/><text x="396" y="1695.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real machine</text><text x="476" y="1697" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.6 A hard link is a second name for the same inode</text></a>
<a href="#sec-3-12" class="cmap-link"><title>3.12 Real kernel: In xv6, unlink() removes a name and subtracts 1 from the link count</title><rect x="384" y="1710" width="400" height="42" rx="6" fill="#ffffff" stroke="#6b4fa0" stroke-width="1.1"/><rect x="390" y="1716" width="74" height="15" rx="3" fill="#6b4fa0"/><text x="396" y="1726.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Real kernel</text><text x="471" y="1728" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.12 In xv6, unlink() removes a name and subtracts 1</text><text x="471" y="1743" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">from the link count</text></a>
<path d="M352,1716 C368,1716 368,1692 384,1692" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<path d="M352,1716 C368,1716 368,1731 384,1731" fill="none" stroke="#a0632a" stroke-width="1.4"/>
<rect x="248" y="1702" width="104" height="26" rx="13" fill="#ffffff" stroke="#a0632a" stroke-width="1.5"/>
<text x="300.0" y="1720" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#a0632a">How we know</text>
<a href="#sec-3-13" class="cmap-link"><title>3.13 Check yourself: What the third question settled</title><rect x="384" y="1764" width="400" height="27" rx="6" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.1"/><rect x="390" y="1770" width="90" height="15" rx="3" fill="#2a7a6b"/><text x="396" y="1780.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Check yourself</text><text x="487" y="1782" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">3.13 What the third question settled</text></a>
<a href="#summary-1" class="cmap-link"><title>The answer</title><rect x="384" y="1795" width="400" height="91" rx="6" fill="#eef7f4" stroke="#2a7a6b" stroke-width="1.1"/><text x="394" y="1811" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">The answer: UNIX file systems: the metadata is in the inode. A</text><text x="394" y="1826" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">name is a link to the inode. unlink() removes one link, and the</text><text x="394" y="1841" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">file is freed when the last one is gone and no program has it</text><text x="394" y="1856" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">open. A symbolic link holds a path. Problem solved: the puzzle of</text><text x="394" y="1871" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#1b2430">unlink. A name is only a link, so one file can have several. …</text></a>
<path d="M352,1825 C368,1825 368,1778 384,1778" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<path d="M352,1825 C368,1825 368,1840 384,1840" fill="none" stroke="#2a7a6b" stroke-width="1.4"/>
<rect x="248" y="1812" width="104" height="26" rx="13" fill="#ffffff" stroke="#2a7a6b" stroke-width="1.5"/>
<text x="300.0" y="1829" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#2a7a6b">What it settles</text>
<a href="#extra-6" class="cmap-link"><title>Extra 6 Deeper, Q3: In xv6, two names show one inode number</title><rect x="384" y="1898" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1904" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1914.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1916" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 6 In xv6, two names show one inode number</text></a>
<a href="#extra-7" class="cmap-link"><title>Extra 7 Deeper, Q3: A directory is read one entry at a time</title><rect x="384" y="1929" width="400" height="27" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1935" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1945.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1947" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 7 A directory is read one entry at a time</text></a>
<a href="#extra-8" class="cmap-link"><title>Extra 8 Deeper, Q3: Nine permission bits say who may read, write and run</title><rect x="384" y="1960" width="400" height="42" rx="6" fill="#fafafa" stroke="#7a7a7a" stroke-width="1.1" stroke-dasharray="4 3"/><rect x="390" y="1966" width="68" height="15" rx="3" fill="#7a7a7a"/><text x="396" y="1976.5" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#fff">Deeper, Q3</text><text x="465" y="1978" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">Extra 8 Nine permission bits say who may read, write</text><text x="465" y="1993" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" fill="#5b6675">and run</text></a>
<path d="M352,1950 C368,1950 368,1912 384,1912" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1950 C368,1950 368,1942 384,1942" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<path d="M352,1950 C368,1950 368,1981 384,1981" fill="none" stroke="#7a7a7a" stroke-width="1.4" stroke-dasharray="4 3"/>
<rect x="248" y="1937" width="104" height="26" rx="13" fill="#ffffff" stroke="#7a7a7a" stroke-width="1.5" stroke-dasharray="4 3"/>
<text x="300.0" y="1954" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#7a7a7a">Going deeper</text>
<path d="M216,1634 C232,1634 232,1315 248,1315" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1634 C232,1634 232,1523 248,1523" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1634 C232,1634 232,1716 248,1716" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1634 C232,1634 232,1825 248,1825" fill="none" stroke="#555e6b" stroke-width="1.4"/>
<path d="M216,1634 C232,1634 232,1950 248,1950" fill="none" stroke="#555e6b" stroke-width="1.4" stroke-dasharray="4 3"/>
<a href="#chapter-3" class="cmap-link"><title>Q3. Where is the information about a file kept, and why is deleting a file called unlink?</title><rect x="10" y="1592" width="206" height="84" rx="8" fill="#ffffff" stroke="#555e6b" stroke-width="1.9"/><circle cx="28" cy="1612" r="11" fill="#555e6b"/><text x="28" y="1616" text-anchor="middle" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="11" font-weight="700" fill="#fff">Q3</text><text x="48" y="1616" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">Where is the information</text><text x="48" y="1632" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">about a file kept, and</text><text x="48" y="1648" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">why is deleting a file</text><text x="48" y="1664" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#1b2430">called unlink?</text></a>
<a href="#summary-1" class="cmap-link"><title>What the first class settled</title><rect x="10" y="2036" width="206" height="50" rx="7" fill="#555e6b"/><text x="21" y="2055" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">Summary: What the first class</text><text x="21" y="2071" font-family="Source Sans 3, Helvetica Neue, Arial, sans-serif" font-size="12" font-weight="600" fill="#fff">settled</text></a>
</svg>
</div>
<p><a href="../maps/class-1.svg" target="_blank" rel="noopener">Open the map in its own tab</a></p>
</details>
<!-- classmap:end -->

## <span class="lbl lbl-roadmap">Roadmap</span> Where we left off: a disk is a row of numbered blocks, and nothing says whose {#opening-1 data-toc-label="[Roadmap] Where we left off: a disk is a row of numbered blocks, and nothing says whose"}

Until now, everything in this course lived in memory. A process ran on the CPU, its data sat in RAM, and threads shared that data under locks. All of it disappears when the power goes off. This class begins the part of the system that keeps data when the power is off, and it looks at that part the way a program sees it: as files and directories.

Start with what the last class gave us. Part 0 restates it in full; here is the short form.

- **What the OS sees.** The disk hardware is a long row of numbered pieces called sectors. A sector is traditionally 512 bytes (many newer disks use 4,096). A file system works in **blocks**, and a block is one sector or a few of them in a row. So to the file system, a disk is a row of numbered blocks, and from here on the guide counts in blocks.
- **What one request costs.** On a hard disk drive, a request pays for three things in a row. First comes a seek: the arm moves to the right ring of the disk. Then a rotation: the disk turns until the data is under the arm. Then the transfer. So the order of reading matters a great deal. On the drive of last class, one long run read in order was about 190 times faster than small reads at random places.
- **Who picks the order.** When many requests wait, the OS or the drive chooses their order, so the arm travels less. That is disk scheduling.

All of that was about how fast a disk answers. None of it said what the numbers mean. The driver, the part of the OS that talks to the disk, can fetch any block when it is given the block's number. That is its whole service. Figure 1.1 shows what is missing.

<figure markdown="1">
![Figure 1.1. The disk as the operating system sees it: a row of numbered blocks. The driver can read block 7 when asked, but nothing on the disk says whose data is in block 7, which blocks belong together, or what the data is called.](figs/c1_numbered_blocks.svg){width=100%}
<figcaption markdown="1">Figure 1.1. The disk as the operating system sees it: a row of numbered blocks. The driver can read block 7 when asked, but nothing on the disk says whose data is in block 7, which blocks belong together, or what the data is called.</figcaption>
</figure>

Three things are missing. The disk does not know who owns a block. It does not know which blocks belong together. And it has no names at all. So the last class left two questions open.

1. Which blocks hold whose data?
2. Under what name does a person find that data again?

This class answers the second question, about names. The next class answers the first, about blocks. ([Section 1.2](#sec-1-2) lists the same two needs with names first, because names are this class.)

One word needs pinning down first. In this class, **file system** means the part of the OS that turns the disk's numbered blocks into named files. In particular, it means a UNIX file system on one computer. **UNIX** is the family of operating systems that Linux and xv6 belong to. The Linux captures use **ext4**, the usual file system of Ubuntu (Ubuntu is a widely used version of Linux). The kernel code is from xv6. Other systems, such as Windows, have files too, and their calls and details can differ.

OSTEP chapter 39 answers the question of names in three steps, and they are the three questions of this class:

1. What does a program see on a disk, in place of numbered blocks? ([Chapter 1](#chapter-1))
2. How does a program reach a file's bytes, and what does the OS remember while the file is open? ([Chapter 2](#chapter-2))
3. Where is the information about a file kept, and why is deleting a file called unlink? ([Chapter 3](#chapter-3))

Each answer leaves a problem that the next question picks up. The first question replaces numbers with two things a person can use: the file and the directory. That leaves a program holding a name, such as `/foo/bar.txt`, with no way yet to get from the name to the bytes. The second question builds that way: a program opens a file once, gets back a small number, and the OS remembers where the program is in the file. That still says nothing about where a file's size and owner are kept, or what removing a file does, and the third question answers both. The last part of the class answers the three in this order.

## Chapter 1. What a program sees in place of numbered blocks {#chapter-1}

*The question this chapter answers: what does a program see on a disk, in place of numbered blocks?*

### 1.1 <span class="lbl lbl-problem">Problem</span> Memory forgets at power-off; a disk does not {#sec-1-1 data-toc-label="1.1 [Problem] Memory forgets at power-off; a disk does not"}

What we have so far are two illusions, both built in earlier weeks. The **process** makes each program seem to have a CPU of its own. The **address space** makes each program seem to have a memory of its own. Both illusions live in memory, in RAM.

Where it breaks is the power switch. When the power is lost, RAM loses its contents, and with them every process and every address space. That is acceptable for the work of running programs, because nobody expects a running program to survive a power cut. It is not acceptable for a thesis, a photo library or a bank's records. People need somewhere to keep data that outlasts the power.

So the system needs a third piece: **persistent storage**, a device that keeps its contents without power. A hard disk drive is one such device. A **solid-state drive** (SSD), which stores data in flash chips with no moving parts, is another. In this guide, "a disk" is the short word for any such device. The table compares the two kinds of storage.

| | memory (RAM) | a disk (any persistent storage) |
|---|---|---|
| in a real computer | the RAM chips on the main circuit board | a hard disk drive, an SSD, a USB stick, a phone's flash storage |
| when the power is lost | the contents are lost | the contents stay |
| so it holds | the work of running programs | the data people want to keep |

The textbook asks the central question of this part of the course, its **crux**, like this: "How should the OS manage a persistent device?" Two smaller questions follow from it. Which calls should the OS offer to programs? And what matters inside the OS when it builds them? This class is about the calls. The next class is about the inside.

The reason a disk deserves so much care is in the table's last row. A power loss empties memory, so nobody trusts memory to keep anything. A disk keeps its data, so people put the data they care about there. A mistake in memory loses a running program's work. A mistake on the disk loses the user's own data.

*The argument in one line:* why must the OS take extra care with a disk? a power loss empties memory | a disk keeps its data → people keep the data they care about on it → what is lost there is the user's own data.

This part settled why a third piece is needed. It did not say what that piece should look like to a program. The disk already exists, and so does its driver, so the next part asks why the driver alone is not enough.

### 1.2 <span class="lbl lbl-problem">Problem</span> Block numbers cannot say whose data is where {#sec-1-2 data-toc-label="1.2 [Problem] Block numbers cannot say whose data is where"}

What we have is the driver. Give it a block number, and it reads or writes that block. That is all a disk offers: numbered blocks, and nothing that says what any of them mean.

The earliest computers had nothing more. They had no file system. A program sent its data straight to the disk and kept its own private list of which blocks held its data. That was fine while a computer ran one program at a time.

Where it broke was when computers began to run several programs at once. Nothing on the disk recorded which blocks were already taken. Figure 1.2 shows what follows. Program A keeps its data in blocks 12, 13 and 17. Program B does not know that, and it picks blocks 13 and 14. When B writes block 13, A's data there is gone, and neither program finds out until A reads block 13 back and gets B's bytes.

<figure markdown="1">
![Figure 1.2. With no file system, each program keeps its own list of blocks. Program A uses blocks 12, 13 and 17; program B picks 13 and 14. Both write block 13, and B's data replaces A's.](figs/c1_two_programs.svg){width=100%}
<figcaption markdown="1">Figure 1.2. With no file system, each program keeps its own list of blocks. Program A uses blocks 12, 13 and 17; program B picks 13 and 14. Both write block 13, and B's data replaces A's.</figcaption>
</figure>

So what we need is two things.

1. A name that a person can remember, in place of a number.
2. A record of which blocks belong to which name, kept by one owner, so two programs never take the same block.

The first need, names, is this class. The second, the record of blocks, is the next class.

In place of "read block 17", a program would rather give a name and a place: "bytes 0 to 99 of `report.txt`". The rest of this chapter builds exactly that.

This part settled what is wrong with bare block numbers. It left open what the OS should hand a program in their place, and the next part gives the simplest answer.

### 1.3 <span class="lbl lbl-concept">Concept</span> A file is a row of bytes, and its real name is a number {#sec-1-3 data-toc-label="1.3 [Concept] A file is a row of bytes, and its real name is a number"}

The simplest thing the OS could hand a program in place of blocks is a single object with a name, holding the program's data in order. That object is the file.

A **file** is a row of bytes, numbered from 0, each of which a program can read or write. The textbook puts it in one line: "A file is simply a linear array of bytes, each of which you can read or write." Figure 1.3 shows a tiny one. The command `echo hello > foo` puts the word `hello` into a file named `foo`. (`echo` prints its words, and `>` sends that output into a file in place of the screen; Part 0 explains both.)
The file holds 6 bytes: the 5 letters h, e, l, l, o, and one **end-of-line mark**, written `\n`, which is the single byte that ends a line of text. So the bytes are numbered 0 to 5.

<figure markdown="1">
![Figure 1.3. A file is a row of bytes, numbered from 0. The file foo holds 6 bytes: hello and the end-of-line mark. The name foo is for people; the file system knows the file by its inode number, 525410 in this run. Following textbook section 39.1.](figs/c1_file_bytes.svg){width=100%}
<figcaption markdown="1">Figure 1.3. A file is a row of bytes, numbered from 0. The file foo holds 6 bytes: hello and the end-of-line mark. The name foo is for people; the file system knows the file by its inode number, 525410 in this run. Following textbook section 39.1.</figcaption>
</figure>

The name `foo` is for people. The file system knows the file by a number of its own, called the **inode number**: the number the file system uses as the file's real name. People rarely see it. The command `ls -i foo` prints it. In our run on the Ubuntu 22.04 virtual machine (Part 0 describes it), the number was 525410. The file system hands out these numbers itself, often in rising order, as the captures below show. They differ from one computer to another, and a number can be used again after its file is gone. For now, treat the inode number only as a number that every file has. [Chapter 3](#chapter-3) says what it numbers.

Notice what the OS does not do. It does not look inside the file. Text, a picture and C code are all bytes to it. The file system's job is to store the bytes and to give back exactly the same bytes when asked. What those bytes mean is left to the programs that use them. So the ending `.txt` or `.jpg` in a file's name is only a habit that helps people and programs guess the contents. The OS does not check it, and nothing stops a picture from being named `notes.txt`.

*The argument in one line:* why does the OS not care what is in a file? its job is to store the bytes and return the same bytes → for that it never needs to know what they mean | so what they mean is left to programs → so .txt or .jpg in a name is only a habit, which the OS does not check.

This part settled what a file is: a row of bytes, known to people by a name and to the file system by a number. It left open how a name gets connected to that number, since a number is a poor name for a person.

### 1.4 <span class="lbl lbl-concept">Concept</span> A directory is a list of names, each with its number {#sec-1-4 data-toc-label="1.4 [Concept] A directory is a list of names, each with its number"}

People do not remember numbers like 525410. They remember names. The file system, though, works with numbers. So something must connect each name to its number, and it must be stored on the disk, because the connection has to survive the power going off.

That something is the directory. A **directory**, which a desktop calls a folder, is a list of pairs. Each pair holds a name people can read and the inode number it stands for. One pair is called an **entry** of the directory. Figure 1.4 shows two directories from a new run on the Ubuntu virtual machine; [Section 1.6](#sec-1-6) prints the commands of that run and their output. (In this run, `foo` is a directory, not the small file of [Section 1.3](#sec-1-3).)

<figure markdown="1">
![Figure 1.4. A directory is a list of (name, inode number) pairs. In the directory where the commands ran, the name foo stands for 525397. That number leads to a second list, the directory foo, where bar.txt stands for 525406, the file that holds hello. Following textbook section 39.1.](figs/c1_directory_lists.svg){width=100%}
<figcaption markdown="1">Figure 1.4. A directory is a list of (name, inode number) pairs. In the directory where the commands ran, the name foo stands for 525397. That number leads to a second list, the directory foo, where bar.txt stands for 525406, the file that holds hello. Following textbook section 39.1.</figcaption>
</figure>

Read the figure from the left.

- The directory where the commands ran lists two entries we made. (It also holds two entries named `.` and `..`, which a plain `ls` hides; see the end of this part.) The name `foo` stands for 525397, and the name `bar` stands for 525398.
- One entry is the pair `("foo", 525397)`: a name and a number, nothing else.
- In this run, 525397 is itself a directory. A directory has an inode number of its own, exactly as a file does. So its number can appear in another directory's list.
- The number 525397 leads to a second list, the directory `foo`. In that list the name `bar.txt` stands for 525406.
- The number 525406 leads to a file, whose bytes are `hello` and the end-of-line mark.

So a directory is the list that translates the names people use into the numbers the file system uses. The textbook says it this way: a directory "contains a list of (user-readable name, low-level name) pairs". Low-level name is the textbook's term for the inode number. Every directory also holds two more entries, named `.` and `..`, and [Section 3.3](#sec-3-3) shows them.

*The argument in one line:* why do we need a directory at all? people use names | the file system uses numbers → something must turn a name into a number → a directory is the list that does it.

This part settled where a file's name lives: in a directory's list, beside its number. Because a directory can be an entry in another directory, the lists can nest. The next part shows the shape that nesting makes.

### 1.5 <span class="lbl lbl-concept">Concept</span> Directories inside directories make one tree {#sec-1-5 data-toc-label="1.5 [Concept] Directories inside directories make one tree"}

One list is not enough for a computer that holds hundreds of thousands of files. Nobody could find anything in a single list that long, and every name in it would have to be different. [Section 1.4](#sec-1-4) already showed the way out: a directory can be an entry in another directory. Lists inside lists make a shape, and the shape is a tree.

Figure 1.5 draws the tree that the run of [Section 1.4](#sec-1-4) built. A rounded box is a directory, and a square box is a file.

<figure markdown="1">
![Figure 1.5. Directories inside directories make one tree. The root, written /, is at the top. The red path from the root through foo to bar.txt is the path name /foo/bar.txt. Two files are named bar.txt, in different directories. Our own run, after the idea of OSTEP Figure 39.1.](figs/c1_tree.svg){width=100%}
<figcaption markdown="1">Figure 1.5. Directories inside directories make one tree. The root, written /, is at the top. The red path from the root through foo to bar.txt is the path name /foo/bar.txt. Two files are named bar.txt, in different directories. Our own run, after the idea of OSTEP Figure 39.1.</figcaption>
</figure>

Three words describe the tree.

- The **root directory** is the top of the tree. It is written as a single slash, `/`.
- A **path name** is the list of names from the root down to a file, joined by slashes. The red path in the figure goes from the root into `foo` and ends at `bar.txt`, so its path name is `/foo/bar.txt`.
- The **current directory** is the directory where a program is working. A name with no `/` in front, such as `foo/bar.txt`, is looked up starting from the current directory, not from the root.

The tree also allows two files with the same name. In Figure 1.5 there are two files named `bar.txt`. That is fine, because they sit in different directories, so their path names differ: `/foo/bar.txt` and `/bar/foo/bar.txt`. The **directory tree** is the whole of it: all the directories and files, arranged under the root.

A path name can find any file for a simple reason. A tree has exactly one root, and each file sits in exactly one place below it. So the names on the way down from the root lead to that one place, and to no other. ([Chapter 3](#chapter-3) shows that one file may also have several names, in several places of the tree. Each name is still one path to the file, so this rule holds for each name.)

*The argument in one line:* why can a path name find any file? the tree has one root | every name of a file has one place under it → a path from the root leads to it.

This part settled the shape: one tree, with a path name for every file. So far it is a drawing. The next part builds the same tree on a real computer and prints the numbers behind the names.

### 1.6 <span class="lbl lbl-machine">Real machine</span> On Ubuntu, ls -i shows the number behind every name {#sec-1-6 data-toc-label="1.6 [Real machine] On Ubuntu, ls -i shows the number behind every name"}

[Section 1.5](#sec-1-5)'s tree was a drawing. To check that it is real, we built the same tree on the Ubuntu 22.04 virtual machine and asked for the numbers. Here is the capture `tree.out`. Each line that starts with `$` is a command we typed, and the lines under it are what the computer printed.

```text
$ mkdir foo bar
$ mkdir bar/bar bar/foo
$ echo hello > foo/bar.txt
$ echo hello > bar/foo/bar.txt
$ ls -i
525398 bar
525397 foo
$ ls -i foo
525406 bar.txt
$ ls -i bar
525399 bar
525400 foo
$ ls -i bar/foo
525407 bar.txt
```

The first four commands build the tree. `mkdir` makes directories, and `mkdir foo bar` makes two at once. (The empty directory `bar/bar` is there only to give the tree the shape of [Section 1.5](#sec-1-5)'s drawing; nothing later uses it.) `echo hello > foo/bar.txt` makes a file holding `hello` inside the directory `foo`. Then `ls` lists a directory, and its option `-i` adds each entry's inode number in front of its name.

- **The top directory** holds two names, and each name has a number: `bar` is 525398 and `foo` is 525397.
- **In `foo`**, the file `bar.txt` has the number 525406.
- **In `bar/foo`**, the other `bar.txt` has the number 525407. Two numbers mean two different files. The names match, but to the file system the files have nothing in common.

Figure 1.6 puts every captured number on the tree.

<figure markdown="1">
![Figure 1.6. The tree of Figure 1.5 with the inode numbers that ls -i printed. The top box is the directory where the commands ran, marked (top); the shape under it is the tree of Section 1.5.](figs/c1_tree_numbers.svg){width=100%}
<figcaption markdown="1">Figure 1.6. The tree of Figure 1.5 with the inode numbers that ls -i printed. The top box is the directory where the commands ran, marked (top); the shape under it is the tree of [Section 1.5](#sec-1-5).</figcaption>
</figure>

One detail differs from the drawing. The commands ran inside a working directory (another name for the current directory of [Section 1.5](#sec-1-5)), not at the very top of the disk. So the top box of Figure 1.6 is that working directory, marked "(top)", and not the root `/`. The shape under it is the tree of [Section 1.5](#sec-1-5).

This part settled that the drawing is real: every name in the tree has a number behind it, and a directory's list holds them. It left the first question ready to be closed, which the next part does.

### 1.7 <span class="lbl lbl-check">Check yourself</span> What the first question settled {#sec-1-7 data-toc-label="1.7 [Check yourself] What the first question settled"}

!!! settled "Settled"

    A file system shows the disk's blocks as files and directories in one tree. A file has a path name for people and an inode number for the file system. A directory is the list that connects the two.

!!! open "Still open"

    A program has a path such as `/foo/bar.txt`. How does it get from that name to the bytes?

!!! able "You should now be able to"

    Draw the directory tree for a list of path names, and say what one entry of a directory contains.

Try it on the names `/home`, `/home/ann`, `/home/ann/todo.txt` and `/tmp/todo.txt`. The root holds `home` and `tmp`; `home` holds `ann`; `ann` holds `todo.txt`; `tmp` holds another `todo.txt`. Each entry along the way is one pair: a name and an inode number.

## Chapter 2. How a program reaches a file's bytes, and what the OS remembers {#chapter-2}

*The question this chapter answers: how does a program reach a file's bytes, and what does the OS remember while the file is open?*

### 2.1 <span class="lbl lbl-problem">Problem</span> A name does not say which byte comes next {#sec-2-1 data-toc-label="2.1 [Problem] A name does not say which byte comes next"}

What we have is a program that knows a file by its path name, such as `/foo/bar.txt`, and a file that is a row of bytes. Now suppose the program wants to read a big file one piece at a time, 100 bytes per request, and suppose we design the read call ourselves.

The first idea is that every request carries the whole story: the full path, and the exact bytes wanted.

- read `/foo/bar.txt`, bytes 0 to 99
- read `/foo/bar.txt`, bytes 100 to 199
- read `/foo/bar.txt`, bytes 200 to 299

Where it breaks is the cost, and it has two parts. First, every request starts at the root and searches the tree again: the root's list for `foo`, then `foo`'s list for `bar.txt`. For a file of 1,000 pieces, that is 1,000 searches for the same name, all with the same answer. Second, the program must keep count of where it is in every file it reads, and send that count each time.

So what we need is two things.

1. One call that finds the file once, and gives back something short to use afterwards.
2. A place inside the OS that remembers how far the program has read.

The shortest thing the OS could hand back to stand for "the file I just found" is a small whole number. The next part shows the call that hands it back.

This part settled what is wrong with naming the file in every request. It left open what that call looks like.

### 2.2 <span class="lbl lbl-concept">Concept</span> open() looks the name up once and returns a small number {#sec-2-2 data-toc-label="2.2 [Concept] open() looks the name up once and returns a small number"}

The first need from [Section 2.1](#sec-2-1) is a call that finds the file once and gives back something short. That call is `open()`. It is a **system call**: a request from a program to the OS (Part 0). Here is one, from our own small program `safesave.c` ([Extra 4](#extra-4) lists the whole program, and [Extra 5](#extra-5) runs it). It opens a file for writing and makes it if it is not there. This is the full form of `open()`, the one that can create a file. It comes first because it shows every part the call can take; opening a file for reading, as Sections [2.3](#sec-2-3) to [2.5](#sec-2-5) do, is the simple case of it, with one flag and no permissions.

```c linenums="11" hl_lines="1"
    int fd = open("notes.txt.tmp", O_CREAT | O_WRONLY | O_TRUNC, 0644);
    if (fd < 0) { perror("open"); return 1; }
```

Line 11 is one call with three arguments, read from left to right.

- **The name.** `"notes.txt.tmp"` is the file to open. Whatever `open()` returns is stored in the variable `fd`, a whole number (`int`).
- **Three flags, joined by `|`.** A **flag** is an option passed to a call, and `|` joins several flags into one argument.
    1. `O_CREAT`: create the file if it is not there.
    2. `O_WRONLY`: open it for writing only.
    3. `O_TRUNC`: if the file already has contents, cut it to 0 bytes.
- **Permissions for a new file.** `0644` matters only when `open()` makes a new file. It says that the file's owner, the user who made it, may read and write it, and everyone else may only read it. The textbook's example writes this argument with named flags: `S_IRUSR|S_IWUSR` means the owner may read (`S_IRUSR`) and may write (`S_IWUSR`). That is a little stricter than our `0644`: it gives everyone else nothing, the same as the digits `0600`. Here is how to read such digits. After the leading 0 come three digits: the owner's, then a **group**'s (a named set of users that the file is shared with; [Extra 8](#extra-8) says more), then everyone else's. Each digit adds 4 for read, 2 for write and 1 for run. So 6 = 4 + 2 is read and write, 4 is read only, and 0 is nothing. `0644` is the owner reading and writing and the rest only reading; `0600` is the owner reading and writing and the rest nothing.

Line 12 checks the result. A negative number means the call failed, and `perror()`, a library function, prints a message that says why.

The important part is what comes back. It is a **file descriptor**: a small whole number that stands for one open file. The usual short name for it is `fd`. Think of the numbered ticket from a coat check. You do not describe your coat again when you collect it; you hand over the ticket. In the same way, every later call names the file by this number only: `read(fd, ...)`, `write(fd, ...)`, `close(fd)`. The number is private to the process. Each process has its own set of descriptors, so descriptor 3 in another process names whatever that process opened. (One exception comes in [Extra 2](#extra-2): after `fork()`, the child starts with copies of its parent's descriptors.)

Figure 2.1 shows what the OS does inside one `open()`, in order.

<figure markdown="1">
![Figure 2.1. What open() does, in order: look the name up in its directory, check that this program is allowed, create the file if needed and make a record of the open file, and return a small number, the file descriptor. Following textbook section 39.3.](figs/c1_open_steps.svg){width=100%}
<figcaption markdown="1">Figure 2.1. What open() does, in order: look the name up in its directory, check that this program is allowed, create the file if needed and make a record of the open file, and return a small number, the file descriptor. Following textbook section 39.3.</figcaption>
</figure>

1. The program calls `open()` with a name.
2. The OS looks the name up in its directory.
3. The OS checks that this program is allowed to open the file this way. If not, `open()` returns −1.
4. The OS creates the file if needed, and makes a record of its own for this open file.
5. `open()` returns the file descriptor.

Handing back a number pays off because two jobs happen only once, inside `open()`: the search for the name, and the permission check. After that, every call carries only the number, and the OS goes straight from the number to its record of the open file. The program never pays for the search again.

*The argument in one line:* why hand back a number, and not use the name every time? the name is looked up once, at open() | permission is checked once, at open() → later calls pass only the number → the OS goes straight to its record.

This part settled the first need: `open()` finds the file once and returns a descriptor. It did not show a real program using one, and it said nothing yet about the second need, the place where the OS remembers how far a program has read. The next part watches a real program.

### 2.3 <span class="lbl lbl-machine">Real machine</span> Under strace, five of cat's calls do the work {#sec-2-3 data-toc-label="2.3 [Real machine] Under strace, five of cat's calls do the work"}

The command `cat foo` prints the file `foo`. To see which calls the program `cat` makes, we run it under **strace**, a Linux tool that lists every system call a program makes, with what each call returned. The option `-o trace.txt` puts that list in a file instead of on the screen. Here is the capture `cat_strace.out` from the Ubuntu 22.04 virtual machine. The file `foo` holds `hello` and the end-of-line mark, 6 bytes, as in [Section 1.3](#sec-1-3).

```text
$ strace -o trace.txt cat foo
hello
$ cat trace.txt
...
openat(AT_FDCWD, "foo", O_RDONLY)       = 3
...
read(3, "hello\n", 131072)              = 6
write(1, "hello\n", 6)                  = 6
read(3, "", 131072)                     = 0
...
close(3)                                = 0
```

The trace has 121 lines, and most are trimmed here; each `...` marks lines left out. The first 108 lines only load the program `cat` and the code it needs, and they come before the first `openat`. Then 3 lines are left out between the open and the first read, 1 line between the last read and the close, and 4 lines after the close, while `cat` exits. Five calls do the work.

1. **The open.** `openat(AT_FDCWD, "foo", O_RDONLY) = 3`. `openat` is the system call that today's Linux runs when a program calls `open()`; it does the same job. Programs still write `open()`, as every program in this guide does, and the C library turns it into `openat`. `AT_FDCWD` means "look the name up in the current directory". `O_RDONLY` means open for reading only. The call returns 3: the file descriptor.
2. **The first read.** `read(3, "hello\n", 131072) = 6`. It asks descriptor 3 for up to 131,072 bytes, a size `cat` chose: 128 × 1,024 = 131,072, which is 128 KB, room for a big piece of a file at once. The file has only 6, so the call returns 6, and strace shows the bytes: `hello` and the end-of-line mark.
3. **The write.** `write(1, "hello\n", 6) = 6` sends those 6 bytes to descriptor 1, which is normally the screen. That is how `hello` appeared.
4. **The second read.** `read(3, "", 131072) = 0`. It returns 0. A return of 0 from `read()` means the end of the file.
5. **The close.** `close(3) = 0`. `cat` is done with descriptor 3, and 0 means the call succeeded.

The descriptor is 3, and not 0, because the shell starts every program with three descriptors already open, as Figure 2.2 shows. Descriptor 0 is **standard input**, where a program reads its input, normally the keyboard. Descriptor 1 is **standard output**, where it writes its normal output, normally the screen. Descriptor 2 is **standard error**, for error messages, also normally the screen. So the first file a program opens gets the next free number, 3.

<figure markdown="1">
![Figure 2.2. Why cat's file is descriptor 3: descriptors 0, 1 and 2 (standard input, output and error) are open before the program starts, so the first file it opens gets 3. Following textbook section 39.4.](figs/c1_std_descriptors.svg){width=100%}
<figcaption markdown="1">Figure 2.2. Why cat's file is descriptor 3: descriptors 0, 1 and 2 (standard input, output and error) are open before the program starts, so the first file it opens gets 3. Following textbook section 39.4.</figcaption>
</figure>

Now the second read. `cat` reads again, after it already has all 6 bytes, because one read does not tell `cat` how long the file is. A read that returns 6 when 131,072 were asked could mean the end of the file. But a read can also return fewer bytes for other reasons. For example, when the input is a keyboard or another program, `read()` returns whatever has arrived so far. So `cat` keeps reading until a read returns 0, and that 0 is the agreed sign for the end of the file.

*The argument in one line:* why does cat read a second time? cat does not know how long the file is | a read may return fewer bytes than asked even before the end → so one short read does not prove the end → it reads until a read returns 0 → 0 bytes means the end of the file.

One detail is easy to miss. `cat` called `read()` twice with the same three arguments, and it never said where in the file to read. The second read still did not return `hello` again. Something remembered that the first 6 bytes were already taken. This part settled which calls a real program makes. The next part says who keeps the place.

### 2.4 <span class="lbl lbl-concept">Concept</span> Every open file has a current offset, kept by the OS {#sec-2-4 data-toc-label="2.4 [Concept] Every open file has a current offset, kept by the OS"}

[Section 2.3](#sec-2-3) ended with a puzzle. `cat` never told `read()` where in the file to start, and still the second read did not repeat the first. So someone keeps the place, and it is not the program. The OS keeps the place.

For every open file, the OS remembers one number, the **current offset**: the place in the file where the next read or write will start. The OS keeps it in its record of the open file. Such a record is one entry of the **open file table**, the OS's list of the records of every open file. The OS sets the offset to 0 at `open()`. After each read or write, it adds the number of bytes that call delivered. The textbook says it plainly: when a read or write of N bytes takes place, "N is added to the current offset".

To watch that number, here is a small program of ours, `read300.c`. It opens a file of 300 bytes, asks for 100 bytes four times, and closes the file. After each call it prints the offset. You do not need to follow every line; the list below walks the important ones.

```c linenums="13" hl_lines="3 4 6 9"
int main(void) {
    char buffer[100];
    int fd = open("file", O_RDONLY);
    show("open ", fd, fd);
    for (int i = 0; i < 4; i++) {
        int n = read(fd, buffer, 100);
        show("read ", n, fd);
    }
    printf("close returned %3d\n", close(fd));
    return 0;
}
```

- `main()` is where a C program starts. `char buffer[100]` is room for 100 bytes; `read()` puts the bytes there.
- **Line 15.** `open()` finds the file once. It is opened for reading only (`O_RDONLY`). The OS sets this open file's offset to 0.
- **Line 16.** `show(label, n, fd)` is our own helper, listed in full at the end of [Section 2.5](#sec-2-5). It prints its second argument, the value the call returned. Then it asks the OS where the offset of descriptor `fd` is now, and prints that too.
- **Lines 17 to 20.** The `for` loop repeats its body 4 times. Each pass asks for 100 bytes with `read(fd, buffer, 100)` at line 18, and line 19 prints the result. The file holds 300 bytes, so the fourth read will get nothing. After each read, the OS adds what the read returned to the offset.
- **Line 21.** `close(fd)` ends this program's use of the file. Nothing else uses the record, so the OS drops it. `printf` prints a line of text, with the number `close()` returned in place of `%3d` (Part 0 explains `printf`).

So the loop is simple. The program reads at the offset, the OS moves the offset, and this happens four times. The OS keeps the place, and not the program, for a reason. If the program kept it, every read would have to carry a position, which is the costly design of [Section 2.1](#sec-2-1). Because the OS does the adding itself, the program just calls `read()` again and receives the next piece.

*The argument in one line:* why does the OS keep the place, and not the program? otherwise every read must carry a position, and the program must keep count for every file ([Section 2.1](#sec-2-1)) → so the OS keeps it: the OS adds each read to the offset itself → so the program just calls read() again.

This part settled the second need of [Section 2.1](#sec-2-1): the OS remembers the place, as the current offset in the open file table. The next part runs `read300.c` one call at a time and watches the offset move.

### 2.5 <span class="lbl lbl-example">Worked example</span> Reading a 300-byte file, 100 bytes at a time {#sec-2-5 data-toc-label="2.5 [Worked example] Reading a 300-byte file, 100 bytes at a time"}

[Section 2.4](#sec-2-4) said that the OS adds each read to the offset. Here is that claim checked one call at a time, on a real run. We compiled `read300.c` and ran it on the Ubuntu 22.04 virtual machine, on a file named `file` of exactly 300 bytes. The command `head -c 300 /dev/zero > file` made it. `head -c 300` copies the first 300 bytes of its input. `/dev/zero` is a special file that gives out bytes whose value is 0, as many as are asked for. So `file` holds 300 bytes, each of value 0. Here is what the program printed.

```text
$ ../read300
open  returned   3   offset is now   0
read  returned 100   offset is now 100
read  returned 100   offset is now 200
read  returned 100   offset is now 300
read  returned   0   offset is now 300
close returned   0
```

Figure 2.3 draws the file as a bar, to scale, after each of the six calls. The red line is the offset. The amber part is the 100 bytes the last read delivered, and the green part is the bytes read earlier.

<figure markdown="1">
![Figure 2.3. The current offset after each call of read300.c, on a 300-byte file drawn to scale. The red line is the offset; amber, the bytes the last read delivered; green, bytes read before. After the fourth read the offset stays at 300, and close removes the entry.](figs/c1_offset_steps.svg){width=100%}
<figcaption markdown="1">Figure 2.3. The current offset after each call of read300.c, on a 300-byte file drawn to scale. The red line is the offset; amber, the bytes the last read delivered; green, bytes read before. After the fourth read the offset stays at 300, and close removes the entry.</figcaption>
</figure>

Follow the six steps, each against its printed line.

1. **open (line 15).** `open()` finds the file, and the OS makes a new entry in the open file table. Descriptor 3 now leads to that entry, and the entry's offset starts at 0. Printed: `open returned 3`, `offset is now 0`. Descriptors 0 to 2 were open before the program started ([Section 2.3](#sec-2-3)); they belong to the process, not to this file.
2. **first read (line 18).** The read takes bytes 0 to 99. The OS adds what the read returned to the offset: 0 + 100 = 100. Printed: `read returned 100`, `offset is now 100`.
3. **second read.** The program makes the same call, with the same arguments, and still receives different bytes, because the offset moved in between. It takes bytes 100 to 199, and 100 + 100 = 200.
4. **third read.** It takes the last 100 bytes, bytes 200 to 299. 200 + 100 = 300, which is the size of the file, so the whole bar is read.
5. **fourth read.** Nothing is left to read. `read()` returns 0, and the offset stays at 300, since 300 + 0 = 300. A return of 0 means the end of the file: the same signal `cat` used to stop in [Section 2.3](#sec-2-3).
6. **close (line 21).** `close()` frees descriptor 3. Nothing else uses the entry, so the OS removes it. Printed: `close returned 0`, which means success.

Check the arithmetic a second way. The four reads returned 100 + 100 + 100 + 0 = 300 bytes in all, and the offset ended at 300. Every byte of the file was delivered exactly once, and none twice.

<!-- anim:w12offset:start -->
Step through the run yourself: one call at a time, the entry's offset and the bar move together.

<div class="anim" data-anim="w12offset" markdown="0"></div>
<!-- anim:w12offset:end -->


This part settled, on a real run, that the OS moves the offset by what each read returned, and that a read at the end returns 0. In this run the offset only ever moved forward. The next part shows a call that sets it directly.

#### The program read300.c (you can skip this listing)

The capture above came from this program. Lines 13 to 23 are explained in [Section 2.4](#sec-2-4). Lines 1 to 12 hold the comments, the `#include` lines, and the helper `show()`.

```c linenums="1" hl_lines="8 9 10"
// read300.c: read a 300-byte file 100 bytes at a time,
// and print the current offset after every call.
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

// show(): print what a call returned, and where the offset is now
void show(char *call, long returned, int fd) {
    long offset = lseek(fd, 0, SEEK_CUR);     // ask the OS for the offset
    printf("%s returned %3ld   offset is now %3ld\n", call, returned, offset);
}

int main(void) {
    char buffer[100];
    int fd = open("file", O_RDONLY);
    show("open ", fd, fd);
    for (int i = 0; i < 4; i++) {
        int n = read(fd, buffer, 100);
        show("read ", n, fd);
    }
    printf("close returned %3d\n", close(fd));
    return 0;
}
```

- Lines 3 to 5 bring in the declarations of the library calls the program uses: `printf()` from `stdio.h`, `open()` and its flags from `fcntl.h`, and `read()`, `lseek()` and `close()` from `unistd.h`. A **library** is a collection of ready-made functions that a program can call.
- Line 8 starts `show()`. Its arguments are a label, such as `"read "` (the type `char *` is how C hands over a string, Part 0), the value a call returned (`long`, a whole number), and a descriptor.
- Line 9 asks the OS for the offset of `fd` with `lseek(fd, 0, SEEK_CUR)`: move the offset by 0 from where it is now, and return where that is. [Section 2.6](#sec-2-6) explains `lseek()`.
- Line 10 prints the label, the returned value and the offset. `%3ld` prints a `long` in 3 columns, and `%s` prints the label.

You do not need to run anything to follow this guide; the captures show what happened. If you have a Linux computer with the C compiler `gcc`, save the listing as `read300.c` (without the line numbers) and type these lines in a folder that holds it. [Appendix A](appendix.md#appendix-a) says how every capture was made. (The capture shows `../read300` because it was run from a work folder one level down, Part 0.)

```text
$ head -c 300 /dev/zero > file
$ gcc -Wall -o read300 read300.c
$ ./read300
```

`gcc` is the C compiler; `-o read300` names the program it makes, and `-Wall` asks for all warnings. The output is the capture above.

### 2.6 <span class="lbl lbl-concept">Concept</span> lseek() changes the offset and does not touch the disk {#sec-2-6 data-toc-label="2.6 [Concept] lseek() changes the offset and does not touch the disk"}

Reading from the start is not always what a program wants. A program that keeps an index of a long document may need byte 200 first, and nothing before it. With only `read()`, it would have to read bytes 0 to 199 and throw them away.

The call for this is `lseek()`. It sets the current offset of an open file directly. `lseek(fd, 200, SEEK_SET)` sets the offset of `fd` to byte 200, counted from the start of the file. The third argument says where to count from.

- `SEEK_SET`: from the start of the file.
- `SEEK_CUR`: from the current offset. (So `lseek(fd, 0, SEEK_CUR)` moves nothing and only reports where the offset is, which is how `show()` asks.)
- `SEEK_END`: from the end of the file.

`lseek()` returns the new offset. Here is the core of our program `seek200.c`. Its `show()` is the same as in `read300.c`.

```c linenums="13" hl_lines="5 7"
int main(void) {
    char buffer[50];
    int fd = open("file", O_RDONLY);
    show("open ", fd, fd);
    long r = lseek(fd, 200, SEEK_SET);
    show("lseek", r, fd);
    int n = read(fd, buffer, 50);
    show("read ", n, fd);
    printf("close returned %3d\n", close(fd));
    return 0;
}
```

- **Line 17** sets the offset to 200 and keeps the returned value in `r`, a `long` (a whole number).
- **Line 19** reads 50 bytes, starting at the offset, so it takes bytes 200 to 249.

The compiled program, run on the same 300-byte file on the Ubuntu virtual machine, printed this.

```text
$ ../seek200
open  returned   3   offset is now   0
lseek returned 200   offset is now 200
read  returned  50   offset is now 250
close returned   0
```

Figure 2.4 shows the two moves on the bar. The offset jumps from 0 straight to 200, and no byte is read on the way. The read that follows starts at 200 and takes 50 bytes, so the offset ends at 200 + 50 = 250. The capture prints exactly these values: `lseek returned 200`, then `read returned 50` with the offset at 250.

<figure markdown="1">
![Figure 2.4. lseek() sets the offset from 0 to 200 without reading any byte; the read of 50 that follows takes bytes 200 to 249 and leaves the offset at 250. Following textbook section 39.5.](figs/c1_lseek_bar.svg){width=100%}
<figcaption markdown="1">Figure 2.4. lseek() sets the offset from 0 to 200 without reading any byte; the read of 50 that follows takes bytes 200 to 249 and leaves the offset at 250. Following textbook section 39.5.</figcaption>
</figure>

Be careful with the word seek. In the last class, a seek was the arm of a hard disk drive moving to another ring of the disk, and that takes real time. `lseek()` is something else entirely, as the table shows.

| | `lseek()`, a system call | a disk seek, inside a hard disk drive |
|---|---|---|
| what changes | one number in the OS's memory: the offset of one open file | the position of the drive's arm |
| does the disk do anything? | no | yes: the arm moves to another ring |

The names look alike, but they are two different things. `lseek()` is so cheap for a simple reason. The offset is one variable in the OS's memory. `lseek()` only writes a new value into it. No request goes to the disk until the next read or write. (That next read may then cause a disk seek, if byte 200 is far from what was read last. The call itself never does.)

*The argument in one line:* why is lseek() so cheap? the offset is one variable in the OS's memory → lseek() only writes a new value into it → no request goes to the disk until the next read or write.

This part settled how a program reads out of order: it sets the offset with `lseek()`, at no cost on the disk. We have now used two things without saying where they live: the numbered descriptors of a process, and the entry that holds the offset. The next part finds both in a real kernel.

#### The program seek200.c (you can skip this listing)

```c linenums="1" hl_lines="17"
// seek200.c: jump to byte 200 of a 300-byte file, then read 50 bytes,
// and print the current offset after every call.
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

// show(): print what a call returned, and where the offset is now
void show(char *call, long returned, int fd) {
    long offset = lseek(fd, 0, SEEK_CUR);     // ask the OS for the offset
    printf("%s returned %3ld   offset is now %3ld\n", call, returned, offset);
}

int main(void) {
    char buffer[50];
    int fd = open("file", O_RDONLY);
    show("open ", fd, fd);
    long r = lseek(fd, 200, SEEK_SET);
    show("lseek", r, fd);
    int n = read(fd, buffer, 50);
    show("read ", n, fd);
    printf("close returned %3d\n", close(fd));
    return 0;
}
```

Lines 1 to 12 are the same as in `read300.c`, apart from the comment on lines 1 and 2: the `#include` lines and the helper `show()`, explained under [Section 2.5](#sec-2-5). Line 14 makes room for 50 bytes instead of 100. To compile and run it, on the same 300-byte file: `gcc -Wall -o seek200 seek200.c`, then `./seek200`. The output is the capture above.

### 2.7 <span class="lbl lbl-kernel">Real kernel</span> In xv6: an array in each process, and one table for all {#sec-2-7 data-toc-label="2.7 [Real kernel] In xv6: an array in each process, and one table for all"}

So far the descriptor and the entry with the offset were drawings. In a real kernel they are two data structures, and the question is how one leads to the other. The number 3 means something only inside one process, while the entry must hold everything the OS needs to know about the open file. xv6 answers with two steps: an array in each process, and one table for the whole system.

The first step is in `kernel/proc.h`, inside `struct proc`, the kernel's record of one process. A **struct** is a record: several named fields kept together (Part 0).

```c linenums="104" hl_lines="1"
  struct file *ofile[NOFILE];  // Open files
```

Line 104 declares `ofile`, an array of `NOFILE` slots. Each slot holds a **pointer**, a value that says where something else is in memory; the `*` marks it. `//` starts a comment. The file descriptor is simply the index into this array: descriptor 3 is `ofile[3]`. And `kernel/param.h` sets the size of the array.

```c linenums="7" hl_lines="1"
#define NOFILE       16  // open files per process
```

So in xv6 a process can have at most 16 files open, descriptors 0 to 15. Each slot points to an entry of the open file table. Here is one entry, from `kernel/file.h`.

```c linenums="1" hl_lines="3 4 5 7 8"
struct file {
  enum { FD_NONE, FD_PIPE, FD_INODE, FD_DEVICE } type;
  int ref; // reference count
  char readable;
  char writable;
  struct pipe *pipe; // FD_PIPE
  struct inode *ip;  // FD_INODE and FD_DEVICE
  uint off;          // FD_INODE
  short major;       // FD_DEVICE
};
```

- **Line 3.** `ref` counts how many descriptors lead to this entry. In the runs of this chapter each file was opened once through one descriptor, so the count would have been 1 (the runs were on Linux, which keeps a count of the same kind; no xv6 run is shown here). Extras [2](#extra-2) and [3](#extra-3) show cases where it is 2. (In [Extra 1](#extra-1) a file is opened twice, but each of its two entries still has a count of 1.)
- **Lines 4 and 5.** `readable` and `writable` record how the file was opened, so `read()` on a file opened for writing only can be refused.
- **Line 7.** `ip` leads to the file itself, through its **inode**: the record of the file that its inode number ([Section 1.3](#sec-1-3)) names. [Chapter 3](#chapter-3) opens the inode up.
- **Line 8.** `off` is the current offset that [Section 2.5](#sec-2-5) watched move. `uint` is a whole number that is never negative.
- Lines 2, 6 and 9 (`type`, `pipe`, `major`) are used when the open thing is not a file but a pipe (a channel between two programs) or a device. `enum` lists the possible kinds, and `short` is a small whole number of 2 bytes.

All such entries together make the open file table. In xv6 it is one array of entries for the whole system, in `kernel/file.c`.

```c linenums="17" hl_lines="3"
struct {
  struct spinlock lock;
  struct file file[NFILE];
} ftable;
```

`NFILE` is 100 (`kernel/param.h`, line 8), so the whole system can have at most 100 open files at once. Line 18 is a lock (Part 0) that protects the table, since many processes use it.

Figure 2.5 follows one `read(3, buffer, 100)` through these structures.

<figure markdown="1">
![Figure 2.5. In xv6, descriptor 3 is slot 3 of the process's ofile array. The slot points to a struct file in the open file table; off says where to start, and ip leads to the file. Following textbook section 39.5.](figs/c1_xv6_ofile.svg){width=100%}
<figcaption markdown="1">Figure 2.5. In xv6, descriptor 3 is slot 3 of the process's ofile array. The slot points to a struct file in the open file table; off says where to start, and ip leads to the file. Following textbook section 39.5.</figcaption>
</figure>

1. The descriptor, 3, selects slot 3 of the process's `ofile` array.
2. The slot leads to the entry, a `struct file`.
3. The entry says where to start (`off`) and which file (`ip`).
4. After the read, the kernel adds the bytes read to `off`. Here is that line, in xv6's `fileread()` in `kernel/file.c`:

```c linenums="120" hl_lines="3 4"
  } else if(f->type == FD_INODE){
    ilock(f->ip);
    if((r = readi(f->ip, 1, addr, f->off, n)) > 0)
      f->off += r;
    iunlock(f->ip);
```

Line 122 calls `readi()`, which reads up to `n` bytes of the file `f->ip`, starting at `f->off`, and returns how many it read, `r`. The `1` says the bytes go to a user program's memory, and `addr` is where in that memory they go. (`f->ip` means "the field `ip` of the entry that `f` points to"; Part 0 explains `->`.) Line 123 runs only when `r` is more than 0, and adds `r` to the offset. That is the rule of [Section 2.4](#sec-2-4), in one line of C. Lines 121 and 124 lock and unlock the file's inode while it is read.

There are two steps, first the array and then the entry, for a reason. The number 3 means something only inside one process: another process's descriptor 3 is usually a different file ([Extra 2](#extra-2) shows the exception after `fork()`). The entry holds what the OS must know about the open file. And one entry can be shared by several descriptors, even in two processes (Extras [2](#extra-2) and [3](#extra-3)), so the entries live in one table for the whole system, not inside any one process. The array is the step that turns the small private number into that entry.

*The argument in one line:* why two steps, first the array and then the entry? the number 3 means something only inside one process | the entry holds what the OS must know about the open file, and one entry may be reached from several descriptors, even in two processes (Extras [2](#extra-2) and [3](#extra-3) show it) → so the entries sit in one table for all, outside any process → the array turns the number into the entry.

This part settled where xv6 keeps the two things the chapter used: the descriptors in an array inside each process, and the offsets in one table for the system. The entry leads on to the file's inode, which the next chapter opens.

### 2.8 <span class="lbl lbl-check">Check yourself</span> What the second question settled {#sec-2-8 data-toc-label="2.8 [Check yourself] What the second question settled"}

!!! settled "Settled"

    `open()` finds a file by its path once and returns a file descriptor, a small number private to the process. The OS keeps an open file table. Each entry holds a current offset, and every read or write moves it.

!!! open "Still open"

    Where does the OS keep a file's size and its owner? And what does removing a file really do?

!!! able "You should now be able to"

    Fill in what each call returns and where the offset is, for a list of `open()`, `read()`, `lseek()` and `close()` calls.

Try it on a file of 120 bytes, in a process with descriptors 0 to 2 already open.

1. `open` returns 3, and the offset is 0.
2. `read(3, buf, 50)` returns 50, and the offset is 50.
3. `lseek(3, 100, SEEK_SET)` returns 100, and the offset is 100.
4. `read(3, buf, 50)` returns 20, and the offset is 120: only bytes 100 to 119 are left.
5. `read(3, buf, 50)` returns 0, and the offset stays at 120.
6. `close(3)` returns 0.

## Chapter 3. Where a file's information is kept, and why deleting is unlink {#chapter-3}

*The question this chapter answers: where is the information about a file kept, and why is deleting a file called unlink?*

### 3.1 <span class="lbl lbl-problem">Problem</span> One of rm's calls does the work, and its name is unlink {#sec-3-1 data-toc-label="3.1 [Problem] One of rm's calls does the work, and its name is unlink"}

What we have so far: a program can open a file, read it and move its offset, and [Chapter 2](#chapter-2) followed each of those steps. The same `open()` can also create a file ([Section 2.2](#sec-2-2)), and `write()` sends bytes the other way. One everyday action is still missing. We have never removed a file.

On the outside, removing a file looks simple. The command **rm** (short for remove) takes a name, and the file is gone. If `ls` listed one name, `foo`, then after `rm foo` the same `ls` lists nothing, because the directory is empty. So we would expect `rm` to make a system call named something like remove or delete.

Where the expectation breaks: we can watch which system calls `rm` really makes, with the same tool [Chapter 2](#chapter-2) used on `cat`. **strace** runs a program and writes down every system call it makes, with what each call returned. Here is the trace of `rm foo` on the Ubuntu 22.04 VM:

```text
$ strace -o trace.txt rm foo
$ cat trace.txt
...
unlinkat(AT_FDCWD, "foo", 0)            = 0
```

The full trace has 116 lines (the capture file `rm_strace.out` holds them all). Almost all of them only load the program `rm` and the code it needs, as they did for `cat`. One line does the actual work, and it is the one kept above. Its name is `unlinkat`. That is the name today's Linux gives to an older call, **unlink()**. The extra letters "at" and the first argument `AT_FDCWD` say the same thing they said for `openat` in [Chapter 2](#chapter-2): look the name up starting from the current directory. The call returned 0, which means it worked.

Nothing in the trace says delete. The designers of UNIX could have named the call remove or delete. They chose unlink. The textbook calls this "a great puzzle" (section 39.10): the question of why removing a file is called unlinking it.

The short answer is that `rm` removes a name, and leaves the file itself alone. To see why a name deserves the word "link", three things are needed first, and the next parts build them in order:

1. where the information about a file is kept ([Section 3.2](#sec-3-2));
2. what a name in a directory really is ([Section 3.3](#sec-3-3));
3. what a link is, and what happens when a file has more than one ([Section 3.4](#sec-3-4) to [Section 3.7](#sec-3-7)).

This part settled one fact: removing a file is done by one call, `unlink()`. It left open why that name fits.

### 3.2 <span class="lbl lbl-concept">Concept</span> Everything about a file except its name is in its inode {#sec-3-2 data-toc-label="3.2 [Concept] Everything about a file except its name is in its inode"}

The first thing we need is a place for the facts about a file. A file has a size. It has an owner, the user who made it. It has dates. The bytes inside the file are the file's contents, but these facts are not part of the contents. So the file system must keep them somewhere else.

The command **stat** prints what the file system knows about one file. Here it is on a fresh 6-byte file:

```text
$ echo hello > file
$ stat file
  File: file
  Size: 6         	Blocks: 8          IO Block: 4096   regular file
Device: 10300h/66304d	Inode: 525414      Links: 1
...
Access: 2026-11-12 22:45:16.549001801 +0000
Modify: 2026-11-12 22:45:16.549001801 +0000
Change: 2026-11-12 22:45:16.549001801 +0000
 Birth: 2026-11-12 22:45:16.549001801 +0000
```

The capture has two lines that start with `Access:`. The first one is left out here (`...`); it holds the **permissions** (who may read and write the file) and the owner. The second one, which is shown, is a time. The owner is shown as a user number, **Uid**; on this run it was user 1015. Read the rest field by field.

- **Size: 6.** The file holds 6 bytes: the five letters of hello and the end-of-line mark.
- **Blocks: 8.** This counts the room set aside on the disk, in units of 512 bytes, whatever the disk's own sector size is. That unit was fixed long ago, when sectors were 512 bytes, and it is kept so that the number means the same on every disk. So 8 × 512 = 4,096 bytes. So the 6-byte file has 4,096 bytes set aside for it. A file system sets disk space aside in whole blocks, and a 6-byte file needs only the smallest amount it can set aside: one block. So on this ext4 disk one block is 4,096 bytes, which is 4 KB (4 × 1,024 = 4,096). **IO Block: 4096** is a different field: the size of piece the file system prefers programs to read and write at once.
- **regular file** means an ordinary file, not a directory. **Device: 10300h/66304d** says which disk the file is on, as one number written twice, in two different number systems (marked `h` and `d`). You will not need it.
- **Inode: 525414** is the file's inode number, the number [Chapter 1](#chapter-1) met behind every name.
- **Links: 1.** This field counts the names that lead to this file. Keep an eye on it. The puzzle of [Section 3.1](#sec-3-1) turns on it.
- The last four lines are times: when the file was last read (Access), when its contents last changed (Modify), when this information last changed (Change), and when it was created (Birth). The textbook's own list stops at the first three; ext4, the file system of this Ubuntu run, keeps the fourth as well.

All of this is data about a file, as opposed to the bytes in it. The word for it is **metadata**. The file system keeps each file's metadata in a small structure on the disk, called the **inode**. The textbook describes the inode as "a persistent data structure kept by the file system" (section 39.9). Persistent means it stays on the disk when the power is off. So the inode number from [Chapter 1](#chapter-1) is exactly that: the number of the inode that holds this file's metadata.

<figure markdown="1">
![Figure 3.1. The name sits in a directory, beside the inode number. Everything else about the file sits in inode 525414: its size, its link count, its owner, its permissions, its times, and where its bytes are. Following textbook section 39.9.](figs/c1_name_vs_inode.svg){width=100%}
<figcaption markdown="1">Figure 3.1. The name sits in a directory, beside the inode number. Everything else about the file sits in inode 525414: its size, its link count, its owner, its permissions, its times, and where its bytes are. Following textbook section 39.9.</figcaption>
</figure>

One thing is missing from the stat output, and Figure 3.1 shows where it went. The first line, `File: file`, only repeats the name we typed. The inode does not hold the name. The name sits in a directory, in the pair (name, inode number) of [Chapter 1](#chapter-1). The inode holds everything else.

They are kept apart for a reason. A file may be wanted under more than one name, in more than one directory. A name is looked up in its directory's list ([Chapter 1](#chapter-1)), so the name belongs there. The facts about the file should be kept once, so they go in the inode, which every name can reach. So the name and the file are two separate things. That opens a door: if a name is only an entry that points at an inode, nothing stops a second entry from pointing at the same inode. [Section 3.4](#sec-3-4) walks through that door.

*The argument in one line:* why is the name not in the inode? a name is looked up in a directory's list ([Chapter 1](#chapter-1)) → so the name is kept in that list | a file may have more than one name | the facts about the file must be kept once, where any name can reach them → so they go in the inode → name and file are apart → so a second name needs only a second entry.

This part settled where a file's facts live: in its inode, with no name inside. It left open what exactly the directory entry is, and what creating a file does to it.

### 3.3 <span class="lbl lbl-concept">Concept</span> Creating a file does two things: an inode, then a link {#sec-3-3 data-toc-label="3.3 [Concept] Creating a file does two things: an inode, then a link"}

[Section 3.2](#sec-3-2) split a file into two places. The name is in a directory, and everything else is in the inode. That changes what it means to create a file. Creating a file has to fill in both places, so it is really two separate actions.

The textbook says it this way (section 39.14): "When you create a file, you are really doing two things." In order:

1. The file system makes a new inode for the file. Here that is inode 525414, with a link count of 1 and a size of 0 bytes at first (6 once hello is written).
2. It adds an entry to a directory: the name and the inode number, here ("file", 525414).

<figure markdown="1">
![Figure 3.2. Creating a file: (1) a new inode, 525414, which will describe the file; (2) a new entry in the directory, ("file", 525414). The entry leads to the inode, and that connection is called a link. Following textbook section 39.14.](figs/c1_create_link.svg){width=100%}
<figcaption markdown="1">Figure 3.2. Creating a file: (1) a new inode, 525414, which will describe the file; (2) a new entry in the directory, ("file", 525414). The entry leads to the inode, and that connection is called a link. Following textbook section 39.14.</figcaption>
</figure>

The entry in step 2 has a name of its own. It is called a **link**, because it links a human-readable name to an inode (Figure 3.2). A new file starts with exactly 1 link, which is why `stat` printed `Links: 1` in [Section 3.2](#sec-3-2). In the terms of [Chapter 2](#chapter-2), `open("file", O_CREAT ...)` does both steps when the file does not exist yet: make the inode, then add the link.

Directories are built from the same links. Here is a new, empty directory `d`. `ls -a` also lists the entries whose names start with a dot, which a plain `ls` hides. `ls -d` lists the directory itself rather than what is inside it, and `-i` adds the inode numbers as before:

```text
$ ls -ia d
525417 .
525416 ..
$ ls -id d
525417 d
$ ls -id .
525416 .
```

<figure markdown="1">
![Figure 3.3. A new directory d (inode 525417) already holds two entries. The entry . leads back to d itself, and the entry .. leads to its parent, the directory it sits in (inode 525416). Both are links.](figs/c1_dots.svg){width=100%}
<figcaption markdown="1">Figure 3.3. A new directory d (inode 525417) already holds two entries. The entry . leads back to d itself, and the entry .. leads to its parent, the directory it sits in (inode 525416). Both are links.</figcaption>
</figure>

The directory is "empty", but it already holds two entries, as Figure 3.3 shows. Check them against the numbers:

- The entry named `.` (one dot) has number 525417. `ls -id d` prints 525417 for `d` itself. So `.` is a link from `d` back to `d`.
- The entry named `..` (two dots) has number 525416. `ls -id .` prints 525416 for the directory we were working in, which is the **parent** of `d`: the directory that holds `d`. So `..` is a link from `d` up to its parent.

This is why a path such as `../notes` works: `..` is an ordinary entry, and the lookup follows it like any other name.

The two steps are separate because they are two different jobs. The inode describes the file: its size, its owner, where its bytes are. The entry only gives it a name, in one directory. Two jobs, kept in two places, so creating a file does both. And because they are apart, giving a file a second name should need nothing more than a second entry.

*The argument in one line:* why are these two separate steps? the inode describes the file | the entry only gives it a name, in one directory → two different jobs, kept in two places → so creating a file does both | and a second name needs only a second entry.

This part settled that a name is a link: a directory entry that leads to an inode. It left open whether one file can really have two such entries, and why anyone would want that.

### 3.4 <span class="lbl lbl-problem">Problem</span> One file is often wanted under two names {#sec-3-4 data-toc-label="3.4 [Problem] One file is often wanted under two names"}

What we have: a file has one name. That name is one entry in one directory, and the entry leads to the file's inode.

Where it breaks: people often want one file in two places. You keep a report in your Documents folder, and you also want to open it straight from the desktop. The obvious fix is a copy, and a copy is the wrong fix:

- A copy is a second file, with a second inode and its own bytes. It takes the space twice.
- A change made through one of them does not reach the other. Edit the desktop copy, and the report in Documents is now out of date.

<figure markdown="1">
![Figure 3.4. Left: a copy is a second file, so the bytes are stored twice and the two drift apart. Right: a second name reaches the same file, so there is one copy of the bytes and both names see every change.](figs/c1_copy_vs_name.svg){width=100%}
<figcaption markdown="1">Figure 3.4. Left: a copy is a second file, so the bytes are stored twice and the two drift apart. Right: a second name reaches the same file, so there is one copy of the bytes and both names see every change.</figcaption>
</figure>

You already use the other fix every day. On Windows you make a **shortcut** on the desktop, and on a Mac you make an **alias**: a second way to reach the same file, with no second copy of its bytes (Figure 3.4, right). A shortcut is one way to build such a second name; [Section 3.5](#sec-3-5) shows that file systems have two ways, and which one a shortcut resembles.

So what we need is:

1. a second name for the same file;
2. no second copy of its bytes.

[Section 3.3](#sec-3-3) already tells us how that could work. A name is a directory entry holding an inode number. So a second name could simply be one more entry that holds the same inode number. File systems have done exactly this for a long time, and they call such a name a link.

This part settled what we want: two names, one file. It left open how a file system builds it, and the next part shows that there are two ways.

### 3.5 <span class="lbl lbl-concept">Concept</span> There are two ways to give a file a second name {#sec-3-5 data-toc-label="3.5 [Concept] There are two ways to give a file a second name"}

[Section 3.4](#sec-3-4) asked for a second name with no second copy. Real systems use two ways to get it, and both are in use on the Ubuntu 22.04 VM. Here is one real example of each, found in **/usr/bin**, the directory where Ubuntu keeps most programs. (`perl` and `python3` are two programming languages that Ubuntu installs; their programs live there.)

```text
$ ls -i /usr/bin/perl /usr/bin/perl5.34.0
5080 /usr/bin/perl
5080 /usr/bin/perl5.34.0
$ stat -c "%n: %h links" /usr/bin/perl
/usr/bin/perl: 2 links
$ ls -i /usr/bin/python3 /usr/bin/python3.10
1907 /usr/bin/python3
6465 /usr/bin/python3.10
$ readlink /usr/bin/python3
python3.10
$ stat -c "%n: %F" /usr/bin/python3 /usr/bin/python3.10
/usr/bin/python3: symbolic link
/usr/bin/python3.10: regular file
```

Read the capture in two halves. **readlink** prints the path that a symbolic link holds, a word defined below. `stat -c "..."` makes `stat` print only the items asked for: `%n` is the name, `%h` the number of links, `%F` the kind of file.

<figure markdown="1">
![Figure 3.5. Way 1, a hard link: two entries in /usr/bin, perl and perl5.34.0, hold the same inode number, 5080, whose link count is 2. Way 2, a symbolic link: the name python3 leads to a small file of its own whose bytes are the path python3.10, and the OS follows that path to the real file. Following textbook sections 39.14 and 39.15.](figs/c1_two_ways.svg){width=100%}
<figcaption markdown="1">Figure 3.5. Way 1, a hard link: two entries in /usr/bin, perl and perl5.34.0, hold the same inode number, 5080, whose link count is 2. Way 2, a symbolic link: the name python3 leads to a small file of its own whose bytes are the path python3.10, and the OS follows that path to the real file. Following textbook sections 39.14 and 39.15.</figcaption>
</figure>

**Way 1: a hard link.** The first two names, `perl` and `perl5.34.0`, print the same inode number, 5080, and `stat` says the file has 2 links. So the directory `/usr/bin` holds two entries with one inode number, exactly the idea of [Section 3.4](#sec-3-4). A **hard link** is one more directory entry with the same inode number. Both names lead straight to the file. Neither one is the original: the file system sees no difference between them.

**Way 2: a symbolic link.** The next two names print different numbers, 1907 and 6465. So `python3` is not a second entry for the same inode. `stat` says what it is: a **symbolic link**, also called a **soft link**. A symbolic link is a small file of its own whose contents are the path of another file. `readlink` prints that path: `python3.10`. When a program uses the name `python3`, the OS reads the path stored there and follows it to the real file, `python3.10`, a regular file. This is the same idea as a shortcut on a desktop: the shortcut is not the program, it only says where the program is.

Figure 3.5 puts the two side by side. There are two ways because way 1 is simple, and it has limits. A user cannot make a hard link to a directory. (The entries `.` and `..` of [Section 3.3](#sec-3-3) are links the file system makes itself; [Section 3.8](#sec-3-8) says why only those are allowed.) And a hard link cannot reach a file on another disk. [Section 3.8](#sec-3-8) explains both, and shows the first with a real run. Way 2 was added to get past those limits: it stores a path, not an inode number. The next parts make each one by hand, starting with the hard link.

*The argument in one line:* why are there two ways? way 1 stores an inode number | users may not add such entries for a directory, since they could close a loop in the tree, and an inode number means nothing on another disk ([Section 3.8](#sec-3-8)) → so way 2 stores a path instead → a path can name a directory, or a file on any disk.

This part settled that a second name comes in two kinds: a second entry for the same inode, or a small file that holds a path. It left open how each behaves when a name is removed.

### 3.6 <span class="lbl lbl-machine">Real machine</span> A hard link is a second name for the same inode {#sec-3-6 data-toc-label="3.6 [Real machine] A hard link is a second name for the same inode"}

Way 1 can be made by hand. The command **ln** (short for link) takes an existing name and a new one, `ln old new`, and adds the new name for the file `old`. Here is the run:

```text
$ echo hello > file
$ cat file
hello
$ ln file file2
$ cat file2
hello
$ ls -i file file2
525420 file
525420 file2
$ rm file
$ cat file2
hello
```

Walk it in three steps.

1. `ln file file2` adds a second name. Nothing is copied: no new inode, no new bytes. `cat file2` prints hello, the contents of the one file.
2. `ls -i file file2` is the proof. Both names show the same inode number, 525420. They are one file.
3. `rm file` removes the name we started with. Then `cat file2` still prints hello. The bytes are still there, under the other name.

<figure markdown="1">
![Figure 3.6. After ln file file2: the directory holds two entries with the same inode number, 525420. The inode counts two links, and the file's bytes are stored once.](figs/c1_hardlink.svg){width=100%}
<figcaption markdown="1">Figure 3.6. After ln file file2: the directory holds two entries with the same inode number, 525420. The inode counts two links, and the file's bytes are stored once.</figcaption>
</figure>

Figure 3.6 shows the state after step 1: two entries, one inode, a link count of 2. After `ln`, there is no first name and second name any more. Both are equal links to one inode.

Now step 3 makes sense. `rm` removed one name. The inode and the bytes were not touched, so `file2` still leads to them. This is the first half of the answer to the puzzle of [Section 3.1](#sec-3-1): removing a name is not the same thing as removing a file.

*The argument in one line:* why does cat file2 still work after rm file? rm removed one name → the inode and the bytes were not touched → file2 still leads to them.

This part settled that a hard link is an equal second name, and that `rm` of one name leaves the file. It left open when the file's bytes do go away.

### 3.7 <span class="lbl lbl-example">Worked example</span> Three names, then none: the link count decides {#sec-3-7 data-toc-label="3.7 [Worked example] Three names, then none: the link count decides"}

[Section 3.6](#sec-3-6) showed that the bytes survive `rm` as long as a name is left. The question now is the exact moment they go away. The answer is in the field `Links` that `stat` printed in [Section 3.2](#sec-3-2). That field is the inode's **link count**: how many directory entries lead to this inode. The textbook calls it a reference count, "sometimes called the link count" (section 39.14).

To watch it, this run makes a file, gives it three names, and removes them one by one. After each command, `stat -c 'inode %i   links %h'` prints the inode number (`%i`) and the link count (`%h`), asked through a name that still exists:

```text
$ echo hello > file
$ stat -c 'inode %i   links %h' file
inode 525424   links 1
$ ln file file2
$ stat -c 'inode %i   links %h' file
inode 525424   links 2
$ stat -c 'inode %i   links %h' file2
inode 525424   links 2
$ ln file2 file3
$ stat -c 'inode %i   links %h' file
inode 525424   links 3
$ rm file
$ stat -c 'inode %i   links %h' file2
inode 525424   links 2
$ rm file2
$ stat -c 'inode %i   links %h' file3
inode 525424   links 1
$ rm file3
$ stat -c 'inode %i   links %h' file3
stat: cannot statx 'file3': No such file or directory
```

<figure markdown="1">
![Figure 3.7. The link count of inode 525424, step by step. Steps 1 to 5 are what stat printed; step 6's count of 0 is worked out, because no name is left to ask with; step 7, the freeing of the inode and its block, follows from the rule, not from a capture. Following textbook section 39.14.](figs/c1_linkcount.svg){width=100%}
<figcaption markdown="1">Figure 3.7. The link count of inode 525424, step by step. Steps 1 to 5 are what stat printed; step 6's count of 0 is worked out, because no name is left to ask with; step 7, the freeing of the inode and its block, follows from the rule, not from a capture. Following textbook section 39.14.</figcaption>
</figure>

Figure 3.7 draws each step. Follow the count:

| step | command | entries in the directory | link count | where the count comes from |
|---|---|---|---|---|
| 1 | `echo hello > file` | file | 1 | printed: a new inode, one link |
| 2 | `ln file file2` | file, file2 | 2 | printed: 1 + 1 = 2 |
| 3 | `ln file2 file3` | file, file2, file3 | 3 | printed: 2 + 1 = 3 |
| 4 | `rm file` | file2, file3 | 2 | printed (asked through file2): 3 − 1 = 2 |
| 5 | `rm file2` | file3 | 1 | printed (asked through file3): 2 − 1 = 1 |
| 6 | `rm file3` | none | 0 | worked out: 1 − 1 = 0 |
| 7 | (nothing typed) | none | freed | the rule below |

Read the steps slowly.

- **Steps 1 to 3.** Every `ln` adds one entry with the same inode number, 525424, and the count goes up by one. Step 2 asked through two names, `file` and `file2`, and both printed 2, because both lead to the same inode. In step 3, `ln file2 file3` gives the same result as `ln file file3` would: all three names are equal, and none is the original.
- **Steps 4 and 5.** Every `rm` removes one entry, and the count goes down by one. The inode number stays 525424 and the contents stay hello. `stat` must be asked through a name that still exists, so step 4 asks through `file2` and step 5 through `file3`.
- **Step 6.** `rm file3` removes the last entry. The count must now be 1 − 1 = 0. This value is worked out, not captured: there is no name left to ask `stat` with. Indeed the last `stat` fails with "No such file or directory".
- **Step 7.** With 0 links, the file system frees the inode and the file's block, so both can be used again for another file. This is the rule of the textbook (section 39.14): only when the count "reaches zero does the file system also free the inode and related data blocks". We did not capture this moment either. One more condition belongs to the rule, and [Section 3.12](#sec-3-12) shows it in real code: no program may still have the file open.

Now the puzzle of [Section 3.1](#sec-3-1) is solved. `rm` never deletes a file. Its one call removes one link, a name that leads to an inode, so the call is named `unlink()`. The file disappears only as a side effect, when the last link is gone.

<!-- anim:w12links:start -->
Step through the seven steps yourself: every ln adds an entry, every rm removes one, and the count follows.

<div class="anim" data-anim="w12links" markdown="0"></div>
<!-- anim:w12links:end -->


This part settled when a file is really deleted: when its link count reaches 0 (and nobody has it open). It left open the limits of hard links, which the next part runs into.

### 3.8 <span class="lbl lbl-problem">Problem</span> A hard link cannot reach a directory or another disk {#sec-3-8 data-toc-label="3.8 [Problem] A hard link cannot reach a directory or another disk"}

What we have: a hard link is one more directory entry with the same inode number, and nothing more. It works well for files.

Where it breaks: the design has two limits. The first one shows in a real run. Here we ask `ln` for a hard link to a directory:

```text
$ mkdir dir
$ ln dir dir2
ln: dir: hard link not allowed for directory
```

`ln` refuses: "hard link not allowed for directory". Two limits, in plain words:

1. **No hard links to directories.** If a user could hard-link a directory, a directory could end up inside itself. Say `dir2` were a hard link to `dir`, placed inside `dir`. Then the path `dir/dir2/dir2/dir2/...` would never end. The tree of [Chapter 1](#chapter-1) would have a **loop**, a path that comes back to where it started, and it would no longer be a tree. Programs that walk the whole tree, such as a backup program, would walk forever. The entries `.` and `..` of [Section 3.3](#sec-3-3) also lead back, but they are different. The file system makes them itself, always with those two names, and every program that walks the tree knows to skip them. A hard link made by a user could have any name, so a walk could not tell it from a real subdirectory.
2. **No hard links to another disk.** Each file system has its own inodes, numbered from small numbers up. (A disk usually holds one file system; a disk can also be divided into parts, and then each part holds one.) An inode number means something only inside its own file system. Number 5080 on a second disk is some other file, or nothing. So a directory entry on one disk cannot use an inode number to reach a file on another disk. (This case was not run here.) Yet every disk in use still appears inside the one tree: each one is attached at a directory of the tree, so a path such as `/sessions/x` can lead onto a second disk. [Extra 9](#extra-9) shows this, called mounting, on the Ubuntu VM.

<figure markdown="1">
![Figure 3.8. Left: a hard link from inside dir back to dir would make a loop, so the tree would no longer be a tree. Right: inode 5080 on disk A and inode 5080 on disk B are different files, because an inode number is only unique inside one file system.](figs/c1_link_limits.svg){width=100%}
<figcaption markdown="1">Figure 3.8. Left: a hard link from inside dir back to dir would make a loop, so the tree would no longer be a tree. Right: inode 5080 on disk A and inode 5080 on disk B are different files, because an inode number is only unique inside one file system.</figcaption>
</figure>

So what we need is:

1. a second name that does not depend on an inode number;
2. one that works for directories and across disks.

If a link cannot hold an inode number, it has to hold something else. It can hold a path. A path can name a directory, and it can name a file on any disk, because every disk in use is attached somewhere in the one tree ([Section 3.8](#sec-3-8)).

This part settled why hard links stop where they do (Figure 3.8). It left open what a link that holds a path looks like, and the next part builds one.

### 3.9 <span class="lbl lbl-concept">Concept</span> A symbolic link is a small file that holds a path {#sec-3-9 data-toc-label="3.9 [Concept] A symbolic link is a small file that holds a path"}

[Section 3.8](#sec-3-8) asked for a link that holds a path instead of an inode number. That is way 2 of [Section 3.5](#sec-3-5), the symbolic link, and `ln -s` makes one (the option `-s` means symbolic). Here is the run:

```text
$ echo hello > file
$ ln -s file file2
$ cat file2
hello
$ stat -c "%n: %F, %s bytes" file file2
file: regular file, 6 bytes
file2: symbolic link, 4 bytes
$ readlink file2
file
$ rm file
$ cat file2
cat: file2: No such file or directory
```

Walk it in three steps.

1. `ln -s file file2` makes a symbolic link named `file2`. At first it behaves like a hard link: `cat file2` prints hello, the contents of `file`.
2. `stat` shows the difference. `file` is a regular file of 6 bytes, but `file2` is a **symbolic link** of 4 bytes, a third kind of file next to regular files and directories. Why 4 bytes? Its contents are the path it points to, the four letters of the word `file`. `readlink file2` prints that stored path. The textbook says it this way (section 39.15): a symbolic link "is actually a file itself, of a different type."
3. `rm file` removes the target. The link is still there, and it still holds the same 4 bytes. But the path now leads nowhere, so `cat file2` fails with "No such file or directory". A link whose target is gone is called a **dangling reference**, or a dangling link.

<figure markdown="1">
![Figure 3.9. Left: after ln -s file file2, file2 has its own inode, of kind symbolic link, whose 4 bytes are the path file; the OS looks that path up to reach the real file. Right: after rm file, the link still holds the path, but no entry named file exists, so the path leads nowhere. Following textbook section 39.15.](figs/c1_symlink.svg){width=100%}
<figcaption markdown="1">Figure 3.9. Left: after ln -s file file2, file2 has its own inode, of kind symbolic link, whose 4 bytes are the path file; the OS looks that path up to reach the real file. Right: after rm file, the link still holds the path, but no entry named file exists, so the path leads nowhere. Following textbook section 39.15.</figcaption>
</figure>

Figure 3.9 draws both states. A symbolic link can reach a directory or another disk because it stores a path, not an inode number. And a path can name anything in the tree, on any disk. So neither limit of the hard link applies. (A symbolic link can still point back up the tree and close a loop. Most programs that walk a whole tree recognize a symbolic link by its kind and, unless told otherwise, do not follow it, so such a loop usually does no harm.)

That is why symbolic links are everywhere in practice. Two uses:

1. **A fixed name for something that changes.** On Ubuntu, `python3` leads to `python3.10` ([Section 3.5](#sec-3-5)). When a new version is installed, only the link changes, and every program that runs `python3` gets the new version.
2. **A way to reach a directory, or a file on another disk.** [Section 3.11](#sec-3-11) shows a symbolic link to a directory working where a hard link was refused.

*The argument in one line:* why can a symbolic link reach a directory or another disk? it stores a path, not an inode number | every disk in use is attached to the one tree → a path can name anything in the tree, on any disk.

This part settled what a symbolic link is and what it costs: it can dangle. It left open what the OS actually does when a program opens one, which the next part follows step by step.

### 3.10 <span class="lbl lbl-example">Worked example</span> Following a symbolic link, one step at a time {#sec-3-10 data-toc-label="3.10 [Worked example] Following a symbolic link, one step at a time"}

[Section 3.9](#sec-3-9) showed only what the commands printed. Inside the OS, one `cat file2` does several small steps before it reads a single byte. This run makes the same link again and prints the inode numbers this time:

```text
$ echo hello > file
$ ln -s file file2
$ ls -i file file2
526176 file
526177 file2
$ stat -c "%n: %F, %s bytes" file file2
file: regular file, 6 bytes
file2: symbolic link, 4 bytes
$ readlink file2
file
$ cat file2
hello
$ rm file
$ cat file2
cat: file2: No such file or directory
$ readlink file2
file
```

So `file` is inode 526176, a regular file of 6 bytes, and `file2` is inode 526177, a symbolic link of 4 bytes. Now follow `cat file2` inside the OS. When `cat` asks the OS to open `file2`, five steps happen:

1. **Look up `file2`.** The OS finds the entry `file2` in the directory. It leads to inode 526177.
2. **Check the kind.** The inode says what kind of file this is: a symbolic link. So its bytes are not what `cat` gets. They say where to look next.
3. **Read the path.** The OS reads the 4 bytes that the link holds. They spell the path `file`.
4. **Start again with that path.** The OS looks up `file` in the directory. That entry leads to inode 526176.
5. **Open the real file.** Inode 526176 is a regular file. The OS opens it, and `cat` reads its 6 bytes: hello and the end-of-line mark.

<figure markdown="1">
![Figure 3.10. The five steps inside the OS for cat file2: (1) look up file2, inode 526177; (2) its kind is symbolic link; (3) read its 4 bytes, the path file; (4) look up file, inode 526176; (5) a regular file, so cat reads hello. Following textbook section 39.15.](figs/c1_symfollow.svg){width=100%}
<figcaption markdown="1">Figure 3.10. The five steps inside the OS for cat file2: (1) look up file2, inode 526177; (2) its kind is symbolic link; (3) read its 4 bytes, the path file; (4) look up file, inode 526176; (5) a regular file, so cat reads hello. Following textbook section 39.15.</figcaption>
</figure>

Figure 3.10 numbers the five steps on one picture. Steps 1 and 4 are the same kind of work, a lookup of a name in a directory. A symbolic link costs one extra lookup, plus reading the link's own bytes.

Then the run removes the target, in two more steps:

6. **`rm file`.** The OS erases the entry `file`. No name leads to inode 526176 any more, so the file system frees it (its count fell from 1 to 0, as in [Section 3.7](#sec-3-7)). Nobody tells the link: it still holds the path `file`.
7. **`cat file2` again.** The OS finds the link and reads the path `file`, exactly as in steps 1 to 3. Then step 4 fails: no entry is named `file`. The OS returns an error, and `cat` prints "No such file or directory". This is what dangling means. The last `readlink file2` confirms that the link itself is unchanged: it still holds `file`.

<!-- anim:w12symlink:start -->
Step through it yourself: the five steps of cat file2, then rm file and the look-up that fails.

<div class="anim" data-anim="w12symlink" markdown="0"></div>
<!-- anim:w12symlink:end -->


This part settled how a symbolic link is followed: look up the link, read its path, and look up again. It left open a tidy comparison of the two kinds, which the next part gives.

### 3.11 <span class="lbl lbl-concept">Concept</span> A hard link shares the inode; a symbolic link holds a path {#sec-3-11 data-toc-label="3.11 [Concept] A hard link shares the inode; a symbolic link holds a path"}

The two kinds of link are easy to mix up, because both give a file a second name. They do it in different ways, and they fail in different ways. Three more commands of the run from [Section 3.8](#sec-3-8) complete the comparison: a symbolic link to a directory works where the hard link was refused.

```text
$ mkdir dir
$ ln dir dir2
ln: dir: hard link not allowed for directory
$ ln -s dir dir3
$ echo hello > dir/file
$ cat dir3/file
hello
```

| | a hard link (made by `ln`) | a symbolic link (made by `ln -s`) |
|---|---|---|
| what it is | one more directory entry with the same inode number | a small file of its own; its contents are a path |
| what it is used for | two equal names for one file, with no copy (`perl` and `perl5.34.0`) | the common kind: a fixed name for something that changes (`python3` leads to `python3.10`), and links to directories or to other disks |
| can it lead to a directory? | no: `ln dir dir2` prints "hard link not allowed for directory" | yes: `ln -s dir dir3` works, and `cat dir3/file` prints hello |
| when the name `file` is removed | nothing is lost: the bytes stay until the last link is gone | the link dangles: "No such file or directory" |

The last row is the important difference: a symbolic link can dangle, and a hard link cannot. A hard link leads to the inode itself, and it is counted there, in the link count. So the file system knows every hard link exists, and it never frees an inode that a hard link still reaches. A symbolic link only stores a name. Nothing counts it, and nobody tells it when that name goes away.

*The argument in one line:* why can a symbolic link dangle, and a hard link not? a hard link leads to the inode itself, and is counted there → the file system never frees an inode whose count is above 0 → so a hard link cannot dangle | a symbolic link only stores a name → nobody tells it when that name goes away → so it can dangle.

This part settled the difference between the two kinds. It left open what removing a link looks like inside a real kernel, which the next part reads.

### 3.12 <span class="lbl lbl-kernel">Real kernel</span> In xv6, unlink() removes a name and subtracts 1 from the link count {#sec-3-12 data-toc-label="3.12 [Real kernel] In xv6, unlink() removes a name and subtracts 1 from the link count"}

[Section 3.7](#sec-3-7) stated a rule: removing a name lowers the link count, and the file is freed at 0. The rule should be visible in a real kernel. In xv6, the function that carries out the `unlink()` system call is `sys_unlink()`, in `kernel/sysfile.c`. Here is its middle part. Before line 211, it has found the directory that holds the name and locked it (a **lock** keeps other programs out of that directory while this one changes it):

```c linenums="211" hl_lines="1 12 13 21 22 23"
  if((ip = dirlookup(dp, name, &off)) == 0)
    goto bad;
  ilock(ip);

  if(ip->nlink < 1)
    panic("unlink: nlink < 1");
  if(ip->type == T_DIR && !isdirempty(ip)){
    iunlockput(ip);
    goto bad;
  }

  memset(&de, 0, sizeof(de));
  if(writei(dp, 0, (uint64)&de, off, sizeof(de)) != sizeof(de))
    panic("unlink: writei");
  if(ip->type == T_DIR){
    dp->nlink--;
    iupdate(dp);
  }
  iunlockput(dp);

  ip->nlink--;
  iupdate(ip);
  iunlockput(ip);
```

A few words first. While a file or directory is in use, the kernel keeps a copy of its inode in memory, so it does not read the disk for every look; it counts how many parts of the kernel are using that copy. `dp` points to the directory's inode, held in memory this way, and `ip` will point to the file's inode. `name` is the last name of the path, such as `file`. `de` is one directory entry (a `struct dirent`: a 2-byte inode number and a 14-byte name), and `off` is where an entry sits inside the directory. The highlighted lines are the three small steps, plus the call where freeing may happen.

- **Line 211** calls `dirlookup()`, which searches the directory `dp` for `name`. It returns the file's inode, stored in `ip`, and it fills in `off` with the place of the matching entry. `&off` is the address of `off`, so that the function can fill it in. If no entry matches, it returns 0, and `goto bad` (line 212) gives up with an error.
- Lines 213 to 220 lock the file's inode and make two checks. `panic()` (line 216) stops the whole kernel with a message; it is used for things that must never happen, such as a count below 1. Lines 217 to 220 refuse to remove a directory that is not empty (`T_DIR` marks a directory).
- **Line 222** calls `memset()`, which fills the entry `de` with zeros. `sizeof(de)` is its size in bytes, 16. **Line 223** calls `writei()`, which writes those 16 zero bytes into the directory `dp` at the place `off`, over the old entry. (The 0 says the bytes come from the kernel's own memory, and `(uint64)&de` is the address of `de` treated as a plain 64-bit number.) From this moment on, the name does not exist.
- Lines 225 to 228 matter only for a directory: its `..` entry was a link to the parent, so the parent's count goes down too.
- **Line 231** subtracts 1 from the link count. `ip->nlink` is the field `nlink` of the inode that `ip` points to; `nlink` is xv6's name for the link count, and `--` subtracts 1. **Line 232** calls `iupdate()`, which writes the changed inode back to the disk.
- **Line 233** calls `iunlockput()`, which unlocks the inode and gives up this function's use of it. That call is where the file may be freed.

<figure markdown="1">
![Figure 3.11. What xv6's unlink() does, in order: find the name, erase the entry, subtract 1 from the link count. Only then is the count checked, and the inode and its blocks are freed when the count is 0 and no program has the file open.](figs/c1_unlink_flow.svg){width=100%}
<figcaption markdown="1">Figure 3.11. What xv6's unlink() does, in order: find the name, erase the entry, subtract 1 from the link count. Only then is the count checked, and the inode and its blocks are freed when the count is 0 and no program has the file open.</figcaption>
</figure>

So the file is not deleted in `sys_unlink()`. Nothing in it frees an inode or a block. Freeing happens in another function, `iput()` in `kernel/fs.c`, which `iunlockput()` calls:

```c linenums="337" hl_lines="6 15 16 17"
void
iput(struct inode *ip)
{
  acquire(&itable.lock);

  if(ip->ref == 1 && ip->valid && ip->nlink == 0){
    // inode has no links and no other references: truncate and free.

    // ip->ref == 1 means no other process can have ip locked,
    // so this acquiresleep() won't block (or deadlock).
    acquiresleep(&ip->lock);

    release(&itable.lock);

    itrunc(ip);
    ip->type = 0;
    iupdate(ip);
    ip->valid = 0;

    releasesleep(&ip->lock);

    acquire(&itable.lock);
  }

  ip->ref--;
  release(&itable.lock);
}
```

- **Line 342** holds the two conditions. `ip->nlink == 0` means no name is left. `ip->ref == 1` means this is the only use of the inode left in the kernel's memory. (This `ref` is the inode's own counter, a different one from the `ref` of [Chapter 2](#chapter-2)'s `struct file`, which counted descriptors.) The 1 is the use held by the code running now, the unlink or close that called `iput()`. Every open file holds a use of its inode too ([Chapter 2](#chapter-2)'s `struct file` points to it), so a count of exactly 1 means no program still has the file open. (`ip->valid` only says the inode's copy in memory has been filled in from the disk; `&&` means "and".)
- Lines 340, 349, 358 and 362 take and give back a lock on `itable`, xv6's table of inodes in memory: `acquire()` takes a lock and `release()` gives it back. Lines 347 and 356 do the same for the inode itself, with a kind of lock (a sleep lock) that a process may hold while it waits for the disk.
- When both hold, **line 351** calls `itrunc()`, which frees the file's data blocks. **Line 352** sets the inode's type to 0, which marks the inode free in xv6. **Line 353** writes it back to the disk.

Figure 3.11 puts the steps in order. The second condition, that nobody has the file open, has a reason. A process may still be reading the file. Its file descriptor leads to the inode through the open file table, not through a name. So the bytes must stay until it closes the file. Only the last `close()` then brings the use count down, and that call frees the file.

*The argument in one line:* why wait until nobody has the file open? a process may still be reading the file → its descriptor leads to the inode, not to a name → so the bytes must stay until it closes the file.

This part settled that a real kernel does exactly what the rule says: `unlink()` erases one name and counts down, and the file is freed later, at count 0 with no open use. It left open how an inode is laid out on the disk, which the summary hands to the next class.

### 3.13 <span class="lbl lbl-check">Check yourself</span> What the third question settled {#sec-3-13 data-toc-label="3.13 [Check yourself] What the third question settled"}

!!! settled "Settled"

    A file's metadata is in its inode. A name is a link: a directory entry that leads to an inode. `unlink()` removes one link. The file is freed when the last link is gone and no program has it open. A symbolic link is a small file that holds a path.

!!! open "Still open"

    What does an inode look like on the disk? And how does it find the blocks that hold the file's bytes?

!!! able "You should now be able to"

    Give the link count after a list of `ln` and `rm` commands, and say at which command the file is really freed.

To try the skill: start with a new file `a` (1 link). Run `ln a b`, then `ln -s a c`, then `rm a`, then `rm b`. The count goes 1, 2, then stays 2 (a symbolic link is not counted), then 1, then 0. The file is freed at `rm b`, if nothing has it open. After that, `c` dangles.

## <span class="lbl lbl-summary">Summary</span> What the first class settled {#summary-1 data-toc-label="[Summary] What the first class settled"}

The three questions of the first class, with their answers:

1. **What does a program see on a disk, in place of numbered blocks?** UNIX file systems: a file is a row of bytes with an inode number. A directory is a list of (name, inode number) pairs. Directories inside directories make one tree, and a path names a place in it. Problem solved: people use names, and the file system uses numbers.
2. **How does a program reach a file's bytes, and what does the OS remember while the file is open?** UNIX file systems: `open()` finds the file once and returns a file descriptor. The OS keeps a current offset for each open file, in the open file table. `read()` and `write()` move it, and `lseek()` sets it. Problem solved: no path and no position in every request. The cost: a record in the OS for every open file.
3. **Where is the information about a file kept, and why is deleting a file called unlink?** UNIX file systems: the metadata is in the inode. A name is a link to the inode. `unlink()` removes one link, and the file is freed when the last one is gone and no program has it open. A symbolic link holds a path. Problem solved: the puzzle of unlink. A name is only a link, so one file can have several. The cost: a symbolic link can dangle.

The words of the class: persistent storage, file, inode number, directory, directory entry, directory tree, root directory, path name, current directory, file descriptor, current offset, open file table, metadata, inode, link, link count, hard link, symbolic link, dangling reference.

In short: a program never sees blocks. It sees names in a tree, opens a file once, and lets the OS keep its place. Behind every name is an inode, and a name is only a link to it. What this class never opened is the inode itself: how it sits on the disk, and how it leads to the blocks that hold the bytes. The next class builds a file system on the disk's blocks (OSTEP chapter 40).

## Going deeper (optional) {#extras-1}

These nine parts go past what the first class needs. Each one is tagged with the question of the class it deepens. Q1 is what a program sees on a disk ([Chapter 1](#chapter-1)). Q2 is how a program reaches a file's bytes ([Chapter 2](#chapter-2)). Q3 is where a file's information is kept ([Chapter 3](#chapter-3)). Read any of them on its own. Each one explains its words again, and points back to the section where an idea was first built.

### Extra 1 <span class="lbl lbl-deeper">Deeper, Q2</span> Two descriptors for one file: opened twice, each has its own offset {#extra-1 data-toc-label="Extra 1 [Deeper, Q2] Two descriptors for one file: opened twice, each has its own offset"}

[Section 2.4](#sec-2-4) showed that the operating system keeps a **current offset** for every open file: the place where the next read or write starts. It keeps that offset in an **entry** of the **open file table**, a record the OS makes when a file is opened. A **file descriptor** is the small number a program gets back from `open()`, and it leads to that entry ([Section 2.7](#sec-2-7)). So far one process opened one file once, so one descriptor led to one entry with one offset.

That picture leaves a question open, and it matters for real programs. A program may hold two descriptors for the same file. Then a read through one of them could move the place of the other, or it could leave it alone. If the two places were shared by accident, two parts of a program reading the same file would skip each other's bytes. There are two common ways to get two descriptors for one file:

- **Case 1:** one process calls `open()` twice on the same file.
- **Case 2:** a process opens a file once, and then calls `fork()`, which makes a copy of the running process (Part 0). The original is the **parent**, the copy is the **child**, and each holds a descriptor.

For each case we need to know one thing: does a read through one descriptor move the other one's offset? The answer differs, and the reason is the number of entries. This Extra runs case 1. [Extra 2](#extra-2) runs case 2.

The program below opens a 300-byte file twice and reads 100 bytes through each descriptor. After each step it prints both offsets. The file is made as in [Section 2.5](#sec-2-5), with `head -c 300 /dev/zero > file`, and the program is compiled with `gcc -Wall -o twoopen twoopen.c` and run with `./twoopen`.

```c linenums="1" hl_lines="15 16 18 20"
// twoopen.c: open the same file twice, then read 100 bytes through each descriptor.
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

// show(): print where the offset of each descriptor is now
void show(int fd1, int fd2) {
    long offset1 = lseek(fd1, 0, SEEK_CUR);   // ask the OS for each offset
    long offset2 = lseek(fd2, 0, SEEK_CUR);
    printf("descriptor %d: offset %3ld   descriptor %d: offset %3ld\n", fd1, offset1, fd2, offset2);
}

int main(void) {
    char buffer[100];
    int fd1 = open("file", O_RDONLY);
    int fd2 = open("file", O_RDONLY);
    show(fd1, fd2);
    read(fd1, buffer, 100);
    show(fd1, fd2);
    read(fd2, buffer, 100);
    show(fd1, fd2);
    close(fd1);
    close(fd2);
    return 0;
}
```

- Lines 7 to 11 are a helper, `show()`. It asks the OS where the offset of each descriptor is, with `lseek(fd, 0, SEEK_CUR)`, and prints both. `lseek()` with 0 and `SEEK_CUR` moves the offset by 0 bytes from where it is, so it only reports the place ([Section 2.6](#sec-2-6)). `long` is a whole number that may be larger than an `int`.
- Lines 15 and 16 open the same file, named `file`, twice, for reading only (`O_RDONLY`).
- Line 18 reads 100 bytes through the first descriptor, and line 20 reads 100 bytes through the second. `char buffer[100]` on line 14 is room for the 100 bytes.

Here is what the program printed on the Ubuntu 22.04 virtual machine:

```text
$ ../twoopen
descriptor 3: offset   0   descriptor 4: offset   0
descriptor 3: offset 100   descriptor 4: offset   0
descriptor 3: offset 100   descriptor 4: offset 100
```

Read the three lines in order.

- First line: the two `open()` calls returned 3 and 4. Descriptors 0, 1 and 2 were already taken when the program started, so the first free numbers were 3 and 4. Those three are standard input, standard output and standard error: normally the keyboard, the screen, and the screen again for error messages ([Section 2.3](#sec-2-3)). Both offsets start at 0.
- Second line: the read through descriptor 3 moved descriptor 3 to 100 (0 + 100). Descriptor 4 is still at 0.
- Third line: the read through descriptor 4 moved descriptor 4 to 100 (0 + 100). Descriptor 3 stayed at 100.

So the two offsets never touched each other. The reason is simple. Every call to `open()` makes a new entry in the open file table, and each entry has its own offset. Here the first `open()` made entry A and the second made entry B. Both entries lead to the same file, but they keep separate places in it.

<figure markdown="1">
![Figure E1.1. One process opened one file twice. Each open() made its own entry, so each descriptor has its own offset; both entries lead to the same file. Following textbook section 39.6.](figs/c1_twoopen_entries.svg){width=100%}
<figcaption markdown="1">Figure E1.1. One process opened one file twice. Each open() made its own entry, so each descriptor has its own offset; both entries lead to the same file. Following textbook section 39.6.</figcaption>
</figure>

Figure E1.1 shows the state at the end of the run. Each entry also has a **reference count**: the number of descriptors that lead to it. Here each count is 1. When a count drops to 0, nothing uses the entry any more, and the OS removes it.

This settles case 1: two `open()` calls give two entries and two offsets. It leaves case 2 open, where only one `open()` was made, and that is [Extra 2](#extra-2).

### Extra 2 <span class="lbl lbl-deeper">Deeper, Q2</span> After fork(), parent and child share one offset {#extra-2 data-toc-label="Extra 2 [Deeper, Q2] After fork(), parent and child share one offset"}

[Extra 1](#extra-1) found that two `open()` calls give two entries in the open file table, so two offsets. Case 2 is different in one way: the file is opened only once, and then the process is copied. `fork()` is the call that makes the copy (Part 0). It returns 0 in the copy, the **child**, and the child's process number in the original, the **parent**. The question is what the copy gets. If the child got its own entry, its reads would not move the parent's place. If it shares the parent's entry, they would. A program that splits work between a parent and a child needs to know which.

Here is a small program of our own that tests it. The parent opens a 300-byte file once and calls `fork()`. The child reads 100 bytes and ends. The parent waits for the child and then asks where the offset is.

```c linenums="1" hl_lines="16 18 19 21 25 26"
// forkshare.c: open a file once, then fork(). The child reads 100 bytes;
// the parent waits for it and then asks where the offset is.
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/wait.h>

// show(): print what a call returned, and where the offset is now
void show(char *who, char *call, long returned, int fd) {
    long offset = lseek(fd, 0, SEEK_CUR);     // ask the OS for the offset
    printf("%s %s returned %3ld   offset is now %3ld\n", who, call, returned, offset);
}

int main(void) {
    char buffer[100];
    int fd = open("file", O_RDONLY);
    show("parent:", "open ", fd, fd);
    fflush(stdout);                           // print what is waiting before the copy is made
    int pid = fork();                         // 0 in the child, the child's number in the parent
    if (pid == 0) {
        int n = read(fd, buffer, 100);
        show("child: ", "read ", n, fd);
        return 0;
    }
    wait(NULL);                               // wait until the child has ended
    printf("parent: after the child ended,  offset is now %3ld\n", lseek(fd, 0, SEEK_CUR));
    close(fd);
    return 0;
}
```

Walk the highlighted lines.

- Line 16: the parent opens the file. There is one entry, with offset 0, and one descriptor leads to it.
- Line 18: `fflush(stdout)` prints anything that `printf()` is still holding. This line is there because of how `printf()` works, not because of the file. `printf()` does not always print at once. When its output goes to a file, it collects the text in the program's own memory and prints it later in one piece. `fork()` copies all of the program's memory, so text still waiting there would be copied into the child too, and both processes would print it. The capture below was made with the output going into a file, as every capture is, and without line 18 the line "parent: open ..." showed up twice in it. `fflush()` empties that waiting text before the copy is made.
- Line 19: `fork()` makes the child. From here on two processes run the same code. In the child `pid` is 0, so only the child runs the lines inside `if (pid == 0)`.
- Line 21: the child reads 100 bytes through descriptor 3, and `show()` prints the offset it now sees. Then the child returns, which ends it.
- Line 25: `wait(NULL)` makes the parent wait until the child has ended. `NULL` means the parent does not want the child's exit details. `#include <sys/wait.h>` on line 6 is the library header that declares `wait()`.
- Line 26: the parent asks for the offset with `lseek(fd, 0, SEEK_CUR)`, which reports the place without moving it ([Section 2.6](#sec-2-6)). The parent itself never read a byte.

The program ran on the Ubuntu 24.04 x86-64 machine:

```text
$ head -c 300 /dev/zero > file
$ ../forkshare
parent: open  returned   3   offset is now   0
child:  read  returned 100   offset is now 100
parent: after the child ended,  offset is now 100
```

The first command, `head -c 300 /dev/zero > file`, makes the test file: 300 bytes, all zero. `/dev/zero` is a special file that gives back zero bytes forever, and `head -c 300` keeps the first 300 of them. Then the three printed lines:

- The parent opened the file and got descriptor 3, at offset 0.
- The child read 100 bytes, and its offset is now 100 (0 + 100).
- The parent never read, yet after the child ended its offset is 100 too.

So the child's read moved the parent's place. The reason is what `fork()` copies. `fork()` copies the parent's array of descriptors into the child, so the child's slot 3 holds the same pointer as the parent's slot 3. It does not copy the entries those pointers lead to. Both slots 3 therefore lead to one and the same entry, and that entry has one offset. Its reference count went from 1 to 2 at the `fork()`, because two descriptors now lead to it.

<figure markdown="1">
![Figure E2.1. After fork(), the child's descriptor array is a copy of the parent's, so both slots 3 lead to one entry with one offset and a reference count of 2. Our own program, after the idea of OSTEP Figure 39.3. Following textbook section 39.6.](figs/c1_fork_shared.svg){width=100%}
<figcaption markdown="1">Figure E2.1. After fork(), the child's descriptor array is a copy of the parent's, so both slots 3 lead to one entry with one offset and a reference count of 2. Our own program, after the idea of OSTEP Figure 39.3. Following textbook section 39.6.</figcaption>
</figure>

Figure E2.1 shows the state while both processes are alive. When the child ended, its descriptors were closed, so the count dropped back to 1. The entry stays while the parent's descriptor still leads to it, and it is removed when the parent closes the file too.

Side by side with [Extra 1](#extra-1):

| | how many open() calls | how many entries | offsets |
|---|---|---|---|
| case 1: opened twice ([Extra 1](#extra-1)) | 2 | 2 | each descriptor has its own |
| case 2: opened, then fork() | 1 | 1, reference count 2 | parent and child share one |

The textbook gives a use for the sharing: several processes working together on one task "can write to the same output file without any extra coordination" (section 39.6). Each write starts where the last one, from any of them, ended, so they do not write over each other.

*The argument in one line:* why does fork() share the entry? fork() copies the descriptors, not the entries → both copies lead to the same entry → one offset for parent and child.

This settles the two cases: count the `open()` calls, and you know how many offsets there are. It leaves open whether one process can make such a shared descriptor on purpose, without `fork()`. [Extra 3](#extra-3) answers that.

### Extra 3 <span class="lbl lbl-deeper">Deeper, Q2</span> dup() gives one open file a second descriptor {#extra-3 data-toc-label="Extra 3 [Deeper, Q2] dup() gives one open file a second descriptor"}

[Extra 2](#extra-2) showed that after `fork()` two descriptors, in two processes, lead to one entry of the open file table and so share one offset. Sometimes a single process wants exactly that, inside itself: two numbers for one open file. The most important user is the **shell**, the program that reads the commands you type and starts them (Part 0). Take a command such as `ls | wc` (`wc` counts the lines, words and bytes it is given). When you type it, the shell must make the output of `ls` go into a **pipe** instead of to the screen. A pipe is a channel that carries one program's output to another program's input. But `ls` always writes to descriptor 1, **standard output**, and knows nothing of pipes. So the shell must make descriptor 1 itself lead somewhere else. The call that does this is `dup()`.

`dup(fd)` returns a new descriptor that leads to the same entry as `fd`. Nothing is opened again, so no new entry is made. Here is a small program of our own that shows it.

```c linenums="1" hl_lines="17 19"
// dupshare.c: give one open file a second descriptor with dup(),
// read through the first one, and print both offsets.
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

// show(): print where the offset of each descriptor is now
void show(int fd1, int fd2) {
    long offset1 = lseek(fd1, 0, SEEK_CUR);   // ask the OS for each offset
    long offset2 = lseek(fd2, 0, SEEK_CUR);
    printf("descriptor %d: offset %3ld   descriptor %d: offset %3ld\n", fd1, offset1, fd2, offset2);
}

int main(void) {
    char buffer[100];
    int fd1 = open("file", O_RDONLY);
    int fd2 = dup(fd1);                       // a second number for the same open file
    show(fd1, fd2);
    read(fd1, buffer, 100);
    show(fd1, fd2);
    close(fd1);
    close(fd2);
    return 0;
}
```

- Line 16 opens the file once and gets descriptor 3.
- Line 17 calls `dup(fd1)`. It returns 4, a second number for the same open file.
- Line 19 reads 100 bytes through descriptor 3 only. `show()`, on lines 8 to 12, prints both offsets, as in [Extra 1](#extra-1).

It ran on the Ubuntu 24.04 x86-64 machine:

```text
$ head -c 300 /dev/zero > file
$ ../dupshare
descriptor 3: offset   0   descriptor 4: offset   0
descriptor 3: offset 100   descriptor 4: offset 100
```

After the read through descriptor 3, descriptor 4 is at 100 too. Compare the second line of [Extra 1](#extra-1) (`descriptor 3: offset 100   descriptor 4: offset   0`), where the second `open()` gave descriptor 4 an offset of its own, so a read through descriptor 3 left it at 0. Here both numbers lead to one entry, so they share one offset, exactly as parent and child did after `fork()`. The entry's reference count is 2.

Now the shell. Which new number does `dup()` hand out? In xv6 the answer is in `fdalloc()`, the kernel function that picks a free descriptor for a new open file. It is in `kernel/sysfile.c`:

```c linenums="39" hl_lines="7 8 9 10"
static int
fdalloc(struct file *f)
{
  int fd;
  struct proc *p = myproc();

  for(fd = 0; fd < NOFILE; fd++){
    if(p->ofile[fd] == 0){
      p->ofile[fd] = f;
      return fd;
    }
  }
  return -1;
}
```

- Line 43: `p` points to the record of the running process (`myproc()`).
- Lines 45 to 48: the loop tries slot 0, then 1, then 2, and so on up to `NOFILE`, which is 16 in xv6. The first slot whose pointer is 0 (empty) gets the open file, and its number is returned. `ofile` is the process's array of descriptors ([Section 2.7](#sec-2-7)).
- Line 51: if all 16 slots are taken, it returns −1, the sign of failure.

So xv6 always hands out the **lowest free number**. The system call `dup()` itself, `sys_dup()` on lines 55 to 66 of the same file, calls `fdalloc()` with the existing entry and then adds 1 to the entry's reference count. Here is the part of the xv6 shell, `user/sh.c`, that sets up the left side of a pipe:

```c linenums="101" hl_lines="6 7"
  case PIPE:
    pcmd = (struct pipecmd*)cmd;
    if(pipe(p) < 0)
      panic("pipe");
    if(fork1() == 0){
      close(1);
      dup(p[1]);
      close(p[0]);
      close(p[1]);
      runcmd(pcmd->left);
    }
```

- Lines 101 and 102: the shell keeps each command as a record, and `case PIPE:` is the part of a `switch` (Part 0) that handles a command with a `|`. Line 102 is a cast (Part 0) that lets the code use the record's two halves, the left and the right command.
- Line 103 makes the pipe. `pipe(p)` fills `p[0]` with a descriptor for the pipe's read end and `p[1]` with one for its write end.
- Line 105: `fork1()` is the shell's wrapper around `fork()`. The lines inside run in the child, which is about to become the program on the left of the `|`.
- Line 106: `close(1)` frees slot 1, standard output.
- Line 107: `dup(p[1])` takes the lowest free slot. Slots 0 and 2 are still taken, and slot 1 was just freed, so the lowest free slot is 1. Descriptor 1 now leads to the pipe's write end.
- Lines 108 and 109 close the two original pipe descriptors, which are no longer needed, and line 110 runs the command.

<figure markdown="1">
![Figure E3.1. Left: dup() gives the open file a second number, 4, and both lead to one entry. Right: in the xv6 shell, close(1) frees slot 1, so dup(p[1]) takes slot 1, and standard output now leads to the pipe. Following textbook section 39.6.](figs/c1_dup_slots.svg){width=100%}
<figcaption markdown="1">Figure E3.1. Left: dup() gives the open file a second number, 4, and both lead to one entry. Right: in the xv6 shell, close(1) frees slot 1, so dup(p[1]) takes slot 1, and standard output now leads to the pipe. Following textbook section 39.6.</figcaption>
</figure>

The program that runs next writes to descriptor 1 as always. It never learns that descriptor 1 is a pipe and not the screen. That is why `dup()` exists: a program's output can be sent anywhere without changing the program.

This settles how one process makes a shared descriptor on purpose. Extras [1](#extra-1) to [3](#extra-3) together answer who owns an offset: the entry does, and one entry can be reached by several descriptors. The next two Extras turn from reading to writing.

### Extra 4 <span class="lbl lbl-deeper">Deeper, Q2</span> write() returns early; fsync() waits for the disk {#extra-4 data-toc-label="Extra 4 [Deeper, Q2] write() returns early; fsync() waits for the disk"}

So far the guide has read files. Writing raises a question that reading never does: when `write()` returns, is the data on the disk? A program that saves something people care about needs to know. If the power fails one second later, the data on the disk is all that is left.

The answer is usually no. A request to a disk is slow; on last week's drive one random 4 KB read took about 6 ms (Part 0). A CPU runs on the order of a billion simple instructions a second, so 6 ms is about 1,000,000,000 × 0.006 = 6,000,000 instructions. If every `write()` waited for the disk, programs would spend most of their time waiting. So the file system keeps the written data in memory for a while, the textbook says "say 5 seconds, or 30" (section 39.7), and sends it to the disk later, together with other writes. `write()` returns as soon as the data is in that memory. Data that has been changed in memory but not yet written to the disk is called **dirty**.

That is fast, and it has a price. If the computer crashes after `write()` returned but before the dirty data reached the disk, the data is lost. Most programs accept that small risk. Some cannot. A **database**, a program that stores records for other programs and has promised not to lose them, must know when its data is really safe.

For them the file system offers `fsync(fd)`. It makes the file system write all the dirty data of that open file to the disk now, and it returns only when the disk has it. Here is a short program of our own that uses it. [Extra 5](#extra-5) explains the rest of the program.

```c linenums="1" hl_lines="11 13 14"
// safesave.c: replace notes.txt with a new version, safely.
// Write the new text to a temporary file, force it to the disk,
// and only then give it the old name in one step.
#include <stdio.h>
#include <string.h>
#include <fcntl.h>
#include <unistd.h>

int main(void) {
    char *text = "version 2\n";
    int fd = open("notes.txt.tmp", O_CREAT | O_WRONLY | O_TRUNC, 0644);
    if (fd < 0) { perror("open"); return 1; }
    if (write(fd, text, strlen(text)) != (long) strlen(text)) { perror("write"); return 1; }
    if (fsync(fd) != 0) { perror("fsync"); return 1; }    // wait until the disk has it
    close(fd);
    if (rename("notes.txt.tmp", "notes.txt") != 0) { perror("rename"); return 1; }
    return 0;
}
```

- Line 11 opens a file named `notes.txt.tmp` for writing, creating it if needed (`O_CREAT`) and emptying it if it exists (`O_TRUNC`). `0644` gives the new file its permission bits ([Extra 8](#extra-8)). If `open()` fails it returns a negative number, and line 12 prints an error with `perror()` and stops.
- Line 13 writes the 10 bytes of `"version 2\n"`: 9 characters for `version 2` (7 letters, a space and the digit 2) and 1 end-of-line mark. `strlen(text)` counts them. If `write()` wrote fewer bytes, something went wrong.
- Line 14 calls `fsync(fd)`. When it returns 0, the 10 bytes are on the disk.

So after `write()`, the data takes one of two paths:

1. With `fsync()`: the data is on the disk before `fsync()` returns.
2. Without it: the data waits in the OS's memory and is written later; a crash before that loses it.

*The argument in one line:* why does write() not go to the disk at once? a disk request is slow → the file system collects writes in memory → programs do not wait | the price: a crash before the data is written loses it.

This settles when written data is safe. It leaves open a harder case: replacing a whole file with a new version, so that a crash in the middle never leaves a broken file. That is [Extra 5](#extra-5).

### Extra 5 <span class="lbl lbl-deeper">Deeper, Q2</span> rename() swaps the new file in, all or nothing {#extra-5 data-toc-label="Extra 5 [Deeper, Q2] rename() swaps the new file in, all or nothing"}

[Extra 4](#extra-4) made one write safe with `fsync()`. Now take an editor that saves a new version of a file called `notes.txt`. The simple way is to write the new text over the old file. But a crash can come in the middle of that. Then the file holds half of the new version and half of the old, or a file cut short, and neither version can be recovered. The editor needs a way to switch from the old version to the new one in a single step that a crash cannot split.

The call for that is `rename(old, new)`. It gives a file a new name, and if a file with the new name already exists, it replaces it. It is **atomic** with respect to a crash, which means all or nothing: after a crash, the name leads either to the whole old file or to the whole new one, never to something in between. The textbook puts it this way: "if the system crashes during the renaming, the file will either be named the old name or the new name, and no odd in-between state can arise" (section 39.8).

So the safe save has four steps, and `safesave.c` of [Extra 4](#extra-4) does exactly these:

```c linenums="9" hl_lines="3 5 6 7 8"
int main(void) {
    char *text = "version 2\n";
    int fd = open("notes.txt.tmp", O_CREAT | O_WRONLY | O_TRUNC, 0644);
    if (fd < 0) { perror("open"); return 1; }
    if (write(fd, text, strlen(text)) != (long) strlen(text)) { perror("write"); return 1; }
    if (fsync(fd) != 0) { perror("fsync"); return 1; }    // wait until the disk has it
    close(fd);
    if (rename("notes.txt.tmp", "notes.txt") != 0) { perror("rename"); return 1; }
    return 0;
}
```

1. Lines 11 and 13: open a file under a temporary name, `notes.txt.tmp`, and write the new version into it. The old `notes.txt` is not touched.
2. Line 14: `fsync()`, so the new version is really on the disk.
3. Line 15: `close()` it.
4. Line 16: `rename("notes.txt.tmp", "notes.txt")`. In one step, the name `notes.txt` now leads to the new file, and the old version is gone.

We ran it under `strace`, the tool that lists every system call a program makes ([Section 2.3](#sec-2-3)). The option `-e trace=` keeps only the calls named after it, and `-o trace.txt` puts the list in a file. The `sed` line (`sed` is a tool that prints or edits lines of text) prints the list from the first mention of `notes.txt.tmp` on, to skip the calls that load the program. The run was on the Ubuntu 24.04 x86-64 machine:

```text
$ echo "version 1" > notes.txt
$ ls -i notes.txt
820217 notes.txt
$ strace -e trace=openat,write,fsync,close,rename -o trace.txt ../safesave
$ sed -n "/notes.txt.tmp/,\$p" trace.txt
openat(AT_FDCWD, "notes.txt.tmp", O_WRONLY|O_CREAT|O_TRUNC, 0644) = 3
write(3, "version 2\n", 10)             = 10
fsync(3)                                = 0
close(3)                                = 0
rename("notes.txt.tmp", "notes.txt")    = 0
+++ exited with 0 +++
$ ls -i notes.txt*
820219 notes.txt
$ cat notes.txt
version 2
```

- `openat` is the name today's Linux gives `open()`; `AT_FDCWD` means "look in the current directory". It returned descriptor 3.
- `write` sent 10 bytes, `fsync` returned 0 (the data is on the disk), and `close` freed descriptor 3.
- `rename` returned 0, and `+++ exited with 0 +++` says the program ended normally.
- Afterwards only one file is left, and `cat` shows the new text.

Now look at the two `ls -i` lines, which print the inode number, the file system's own number for a file ([Section 1.3](#sec-1-3)). The second one, `ls -i notes.txt*`, uses the shell's wildcard `*` of Part 0, so it would also list `notes.txt.tmp` if that name were still there. Before the save, `notes.txt` was inode 820217. After it, `notes.txt` is inode 820219. (The number between them, 820218, most likely went to `trace.txt`, which `strace` created first; the capture does not show it.) The name stayed, but the file behind it changed. That is exactly how `rename()` works: the new file was a separate file with its own inode from the moment line 11 created it. `rename()` only changed which inode the name `notes.txt` leads to, in one directory entry. The old inode lost its last name, so it was freed, as in [Section 3.7](#sec-3-7).

<figure markdown="1">
![Figure E5.1. The safe save in three moments. At every moment the name notes.txt leads to one whole version: the old one until rename(), the new one after it. Our own program, after the idea of OSTEP section 39.8.](figs/c1_safesave_order.svg){width=100%}
<figcaption markdown="1">Figure E5.1. The safe save in three moments. At every moment the name notes.txt leads to one whole version: the old one until rename(), the new one after it. Our own program, after the idea of OSTEP section 39.8.</figcaption>
</figure>

Figure E5.1 shows why a crash cannot leave the name on a half-written file. Before the `rename()`, the name leads to the old, whole file; a half-written temporary file may be left over, but the old version is untouched. After it, the name leads to the new, whole file, whose bytes `fsync()` already put on the disk. (The rename itself is a change to the directory. A crash just after it may still leave the name on the old version; a careful program also calls `fsync()` on the directory to make the rename last. Either way the name leads to one whole version.)

*The argument in one line:* why not write over notes.txt directly? a crash in the middle leaves half old, half new | with a temporary file the old one stays whole → fsync() puts the whole new file on the disk first → then one atomic step replaces it.

This settles the safe save: `fsync()` makes the data last, and `rename()` makes the switch all or nothing. The cost is a second file during the save, and a new inode number afterwards.

### Extra 6 <span class="lbl lbl-deeper">Deeper, Q3</span> In xv6, two names show one inode number {#extra-6 data-toc-label="Extra 6 [Deeper, Q3] In xv6, two names show one inode number"}

[Section 3.6](#sec-3-6) made a **hard link**, a second name for the same file, on Linux, and [Section 3.12](#sec-3-12) read the xv6 code that removes a name. One thing is still hidden: what a name looks like on the disk. Linux's `ext4` stores directory entries in a complicated format. xv6, the small teaching system, stores them in the simplest possible way, so it lets us see one entry byte by byte and check the size of a directory against it.

Here is the hard-link run again, this time inside xv6. It runs under QEMU, the program that pretends to be a whole computer (Part 0). You do not need to run it yourself; [Appendix A](appendix.md#appendix-a) says how it was made. xv6's `ls` prints four columns for each entry: the name, the type (1 for a directory, 2 for a file), the inode number, and the size in bytes.

```text
$ mkdir d
$ echo hello > d/file
$ ls d
.              1 26 48
..             1 1 1024
file           2 27 6
$ ln d/file d/file2
$ ls d
.              1 26 64
..             1 1 1024
file           2 27 6
file2          2 27 6
$ rm d/file
$ ls d
.              1 26 64
..             1 1 1024
file2          2 27 6
$ cat d/file2
hello
```

- `mkdir d` makes a directory d, and `echo hello > d/file` makes a file in it. The first `ls d` shows three entries: `.` (d itself, inode 26), `..` (the directory above, inode 1, which is xv6's root), and `file` (inode 27, 6 bytes). The root's size is 1,024 for a different reason. xv6's disk is built by a program called `mkfs` ("make file system"). After it copies the first files in, it sets the root directory's size up to the next whole block of 1,024 bytes (`mkfs.c` line 168). That is room for 1,024 / 16 = 64 entries of the size worked out below. A directory made later, such as `d`, grows only by its entries, 16 bytes at a time.
- `ln d/file d/file2` adds a second name. Both `file` and `file2` show inode 27. They are one file with two names.
- `rm d/file` removes one name. `file2` still leads to inode 27, and `cat` still prints `hello`.

Now the size of d, in the fourth column of the line `.`. It was 48 bytes before `ln` and 64 after. The reason is in xv6's definition of one directory entry, in `kernel/fs.h`:

```c linenums="53" hl_lines="2 5 6"
// Directory is a file containing a sequence of dirent structures.
#define DIRSIZ 14

struct dirent {
  ushort inum;
  char name[DIRSIZ];
};
```

- Line 54: `DIRSIZ` is 14, the longest name xv6 allows. (`ext4` allows 255 bytes.)
- Line 57: `inum`, the inode number, is a `ushort`, a whole number of 2 bytes that is never negative.
- Line 58: `name` is room for 14 characters.

So one entry is 2 + 14 = 16 bytes. Three entries take 3 × 16 = 48 bytes, and four take 4 × 16 = 64. That is exactly what `ls` printed for d before and after `ln`. Check the other way: 64 / 16 = 4 entries, which are `.`, `..`, `file` and `file2`.

<figure markdown="1">
![Figure E6.1. The directory d in xv6 after ln: four entries of 16 bytes, each a 2-byte inode number and a 14-byte name. Both file and file2 hold inode 27.](figs/c1_xv6_dirents.svg){width=100%}
<figcaption markdown="1">Figure E6.1. The directory d in xv6 after ln: four entries of 16 bytes, each a 2-byte inode number and a 14-byte name. Both file and file2 hold inode 27.</figcaption>
</figure>

After `rm d/file`, d is still 64 bytes. [Section 3.12](#sec-3-12) showed why: xv6's `unlink()` writes zeros over the entry instead of moving the others up. An entry whose inode number is 0 counts as empty, and `ls` skips it. The 16 bytes stay in place and can be reused by the next name.

This settles what a link is on the disk in xv6: 16 bytes holding a number and a name, and two links to one file are two such entries with the same number.

### Extra 7 <span class="lbl lbl-deeper">Deeper, Q3</span> A directory is read one entry at a time {#extra-7 data-toc-label="Extra 7 [Deeper, Q3] A directory is read one entry at a time"}

The command `ls` lists a directory. A directory is a list of entries, each a name and an inode number ([Section 1.4](#sec-1-4)), so a program like `ls` must read that list. On Linux it cannot simply `open()` the directory and `read()` its bytes: `read()` on a directory fails. xv6 allows it: its `ls` reads the 16-byte entries of [Extra 6](#extra-6) with `read()`. But the layout of the entries on the disk differs from one file system to the next. [Extra 6](#extra-6) showed xv6's 16-byte entries, and `ext4` uses another layout. A program written for one layout would break on the next. So the C library offers three functions that hand out one entry at a time, in the same form everywhere: `opendir()`, `readdir()` and `closedir()`. They are not system calls themselves; inside, the library asks the kernel for many entries at once with a system call (on Linux, `getdents64`) and hands them out one by one.

Here is a small program of our own that lists the current directory with them.

```c linenums="1" hl_lines="7 14 15 18"
// listdir.c: read the current directory one entry at a time,
// and print each entry's inode number and name.
#include <stdio.h>
#include <dirent.h>

int main(void) {
    DIR *dir = opendir(".");                  // open the directory for reading
    if (dir == NULL) {
        perror("opendir");
        return 1;
    }
    int count = 0;
    struct dirent *entry;
    while ((entry = readdir(dir)) != NULL) {  // NULL: no entry is left
        printf("%8lu  %s\n", (unsigned long) entry->d_ino, entry->d_name);
        count++;
    }
    closedir(dir);
    printf("%d entries\n", count);
    return 0;
}
```

- Line 4: `#include <dirent.h>` brings in the declarations of the three calls.
- Line 7: `opendir(".")` opens the current directory, written `.`, for reading. It returns a **handle**, `dir`, a value the program passes to the next calls. `DIR *` is its type. If it fails it returns `NULL`, the value that means "nothing", and lines 8 to 11 print an error and stop.
- Line 14: each `readdir(dir)` returns the next entry, as a pointer to a record of type `struct dirent`. When no entry is left it returns `NULL`, and the `while` loop ends. This `struct dirent` is the C library's record on Linux, with the fields `d_ino` and `d_name`. It is not xv6's 16-byte disk entry of [Extra 6](#extra-6), which has the same name.
- Line 15: the program prints the entry's inode number, `entry->d_ino`, and its name, `entry->d_name`. `%8lu` prints a whole number in 8 places, and `(unsigned long)` makes the number the right type for `%lu`.
- Line 18: `closedir()` ends the reading, and line 19 prints how many entries came back.

It ran on the Ubuntu 24.04 x86-64 machine, in a directory where we first made a file and a subdirectory:

```text
$ echo hello > file
$ mkdir sub
$ ../listdir
  820214  file
  820213  .
  820215  sub
  820183  ..
4 entries
```

Four entries came back: our `file` and `sub`, and the two entries every directory holds from the start, `.` for the directory itself and `..` for the one above it ([Section 3.3](#sec-3-3)). The order is not alphabetical. It is the order in which the file system keeps the entries, and `readdir()` does not sort them. The real `ls` sorts them before printing.

There is no call to write a directory. A program changes a directory only by creating, linking, renaming or removing files in it, and the file system writes the entry itself. The textbook explains why: the file system "considers itself responsible for the integrity of directory data" (section 39.11). If programs could write entries directly, one wrong byte could make a name lead to an inode that does not exist. Two more calls manage directories as a whole: `mkdir()` makes one, and `rmdir()` removes one, but only if it is empty.

This settles how a program reads the list that turns names into numbers: one entry at a time, through calls that hide the layout on the disk.

### Extra 8 <span class="lbl lbl-deeper">Deeper, Q3</span> Nine permission bits say who may read, write and run {#extra-8 data-toc-label="Extra 8 [Deeper, Q3] Nine permission bits say who may read, write and run"}

The first two pieces of the course made each process private: its own CPU, its own memory. Files are different. They are meant to be shared, between programs and between the different people who use one computer, called **users**. Sharing raises a new problem. Your private notes and the system's own files sit in the same tree as everything else, and any program could open them. So the file system needs a rule, kept with each file, that says who may do what to it.

UNIX keeps that rule as **permission bits**: nine yes-or-no marks stored with each file, in its inode ([Section 3.2](#sec-3-2)). They come in three groups of three. The groups are for the file's **owner** (the user who made it), for a **group** of users the file belongs to, and for everyone else, called **other**. In each group the three marks are:

- **r**, read: may read the file;
- **w**, write: may change it;
- **x**, execute: may run it as a program.

The command `stat -c "%A %n"` prints the marks as ten letters, then the name. Here is a run on the Ubuntu 22.04 virtual machine:

```text
$ echo hello > foo.txt
$ stat -c "%A %n" foo.txt
-rw-r--r-- foo.txt
$ chmod 600 foo.txt
$ stat -c "%A %n" foo.txt
-rw------- foo.txt
$ printf "#!/bin/sh\necho hello, from shell world.\n" > hello.sh
$ chmod 700 hello.sh
$ ./hello.sh
hello, from shell world.
$ chmod 600 hello.sh
$ ./hello.sh
bash: line 1: ./hello.sh: Permission denied
```

Read the first result, `-rw-r--r--`, as Figure E8.1 does. The first character is the kind of file, not a permission: `-` is a regular file (a directory would show `d`). Then come three groups of three. `rw-` means the owner may read and write but not run it. `r--` means the group may only read, and so may everyone else. A dash means that mark is off.

<figure markdown="1">
![Figure E8.1. The ten characters of -rw-r--r--: the kind of file, then three groups of three permission bits, for the owner, the group and everyone else. Each group is also one digit: r counts 4, w 2 and x 1. Following textbook section 39.16.](figs/c1_perm_bits.svg){width=100%}
<figcaption markdown="1">Figure E8.1. The ten characters of -rw-r--r--: the kind of file, then three groups of three permission bits, for the owner, the group and everyone else. Each group is also one digit: r counts 4, w 2 and x 1. Following textbook section 39.16.</figcaption>
</figure>

The command `chmod` changes the marks, and it takes one digit per group. Each mark has a value: read is 4, write is 2, execute is 1. A group's digit is the sum of the marks that are on. So:

- `600` means owner 6 = 4 + 2 (read and write), group 0, other 0. After `chmod 600 foo.txt`, stat prints `-rw-------`: only the owner may read or write it.
- `700` means owner 7 = 4 + 2 + 1 (read, write and run), and nobody else anything.
- Check the first result the other way: `rw-r--r--` is 4 + 2 = 6, then 4, then 4, so it is `644`.

The last part of the run shows the execute mark at work. `printf` here is a shell command, a cousin of the C function of Part 0: it prints its text, turning each `\n` into a new line. With `>` it writes a two-line **script** into `hello.sh`: a text file of commands for the shell. Its first line, `#!/bin/sh`, says which program should run the commands. With `chmod 700` the owner may run it, and `./hello.sh` (run the file `hello.sh` in this directory) prints its line. With `chmod 600` the execute mark is off, and the shell, here `bash`, refuses: `Permission denied`. (To type the `printf` line by hand in `bash`, put the text in single quotes, `'#!/bin/sh\necho ...'`: inside double quotes `bash` treats `!` as a special mark. The run script passed the line in a way where that did not happen.)

This settles who may touch a file: the owner, the group and everyone else each get read, write and execute marks, kept with the file.

### Extra 9 <span class="lbl lbl-deeper">Deeper, Q1</span> mount pastes a file system onto a directory of the tree {#extra-9 data-toc-label="Extra 9 [Deeper, Q1] mount pastes a file system onto a directory of the tree"}

[Section 1.5](#sec-1-5) built one tree of directories, with a single root written `/`, and every full path starts there (a name without a `/` in front starts at the current directory). But a computer can have several disks, and each disk carries its own **file system**, the part of the operating system that keeps files and directories on that disk, with its own root and its own inode numbers. If each disk were a separate tree, a path would have to say which disk it means. Some systems do that: Windows writes `C:` and `D:` in front of paths. UNIX keeps one tree and attaches each extra file system to a directory of it.

That attaching is called **mounting**. The command `mount` (or the system call `mount()`) takes an existing directory, called the **mount point**, and pastes a whole file system onto it. After that, the root of the attached file system appears as that directory, and everything on the second disk sits under it. A disk must first hold an empty file system before it can be mounted. The tool **mkfs** ("make file system") writes one, with only a root directory in it. The second class makes small file systems this way, with `mkfs.ext2`, which writes ext2, an older file system of Linux and the ancestor of ext4.

Typed alone, `mount` lists what is mounted. On the Ubuntu 22.04 virtual machine it printed 40 lines; here are four of them. Each line names where the file system comes from, the mount point after `on`, and the kind after `type`. Skip the words in brackets.

```text
$ mount
/dev/nvme0n1p1 on / type ext4 (rw,nosuid,nodev,relatime,discard)
...
proc on /proc type proc (rw,nosuid,nodev,relatime)
...
sysfs on /sys type sysfs (rw,nosuid,nodev,relatime)
...
/dev/nvme1n1 on /sessions type ext4 (rw,nosuid,nodev,relatime)
```

- `/dev/nvme0n1p1 on / type ext4`: the root of the tree is an `ext4` file system on the first disk. `/dev/nvme0n1p1` is the name Linux gives to one part of that disk.
- `/dev/nvme1n1 on /sessions type ext4`: a second disk, with an `ext4` file system of its own, is attached at the directory `/sessions`. Every file under `/sessions` is on the second disk.
- `proc on /proc type proc` and `sysfs on /sys type sysfs`: these two are not on any disk. The kernel makes them up in memory to show information about itself, the running processes and the hardware, as files you can read with ordinary commands such as `cat`.

<figure markdown="1">
![Figure E9.1. One tree from several file systems: the first disk is the root, a second disk is attached at /sessions, and two file systems that the kernel makes up in memory are attached at /proc and /sys. Following textbook section 39.17.](figs/c1_mount_tree.svg){width=100%}
<figcaption markdown="1">Figure E9.1. One tree from several file systems: the first disk is the root, a second disk is attached at /sessions, and two file systems that the kernel makes up in memory are attached at /proc and /sys. Following textbook section 39.17.</figcaption>
</figure>

Figure E9.1 shows the result: two disks and two made-up file systems, all reached by one kind of name, a path from `/`. That is the reason for mounting. A program opens `/sessions/x` or `/proc/cpuinfo` exactly as it opens a file on the first disk, and it never needs to know which disk, or whether a disk is involved at all.

This settles how many file systems make one tree. It also explains one limit met in [Section 3.8](#sec-3-8): an inode number only means something inside its own file system, so a hard link cannot cross from `/` into `/sessions`, while a symbolic link, which holds a path, can.
