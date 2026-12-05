# Placing files on a disk, and keeping them safe in a crash: FFS and journaling

*Self-study guide · COMP3430 Operating Systems*

## Where this guide comes from {#source}

This guide follows *Operating Systems: Three Easy Pieces* (OSTEP) by Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau, which the authors publish free at [https://pages.cs.wisc.edu/~remzi/OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/). The figures and examples credited to the textbook are theirs. The code the guide reads is from [xv6](https://github.com/mit-pdos/xv6-riscv), the teaching operating system from MIT, and its [xv6 book](https://mit-pdos.github.io/xv6-riscv-book/).

Read with this week:

- [OSTEP chapter 41. Locality and The Fast File System](https://pages.cs.wisc.edu/~remzi/OSTEP/file-ffs.pdf)

## Part 0. Where we are, and what this week stands on {#part-0}

This part prepares what the two classes of this week use. The first class asks where on a disk a file system should put each file's blocks; Sections [0.1](#sec-0-1) to [0.5](#sec-0-5) prepare it. The second class asks what a power failure does in the middle of an update; [Section 0.6](#sec-0-6) adds what it needs. To follow the answer, you need four things: a picture of a hard disk drive and what one request to it costs, last week's file system, a few units, and a way to read the saved outputs of real runs. Each subsection gives one of them and ends with a short check. Later parts use these words without stopping, so if one feels shaky, fix it here.

A few words first. The **operating system** (the **OS**) is the program that runs the computer and shares it between all the other programs. Its core is called the **kernel**. A **program** is a file of instructions; a **process** is a program while it runs. **Memory**, also called **RAM**, is where running programs keep their data; it is fast, and it forgets everything when the power goes off. A **disk** keeps its data without power. It stores it in **blocks**: numbered pieces of a fixed size ([Section 0.3](#sec-0-3) says more). A **byte** is the basic unit of stored data, enough for one letter of text ([Section 0.4](#sec-0-4) has the sizes). **UNIX** is an operating system from the 1970s, and **Linux** is a widely used free operating system modeled on it. The textbook is OSTEP, *Operating Systems: Three Easy Pieces*. This week reads its chapters 41 and 42, and the guide names its sections, such as "Section 41.1".

### 0.1 The course map {#sec-0-1}

Each step of this course answered the question that the step before it left open. This week's question only makes sense as the next link of that chain, so here is the chain.

<figure markdown="1">
![Figure 0.1. The three pieces of the course. The numbered boxes are the weeks; the grey ones are done, and the box marked 13 is this week, in the third piece.](figs/p0_course_map.svg){width=100%}
<figcaption markdown="1">Figure 0.1. The three pieces of the course. The numbered boxes are the weeks; the grey ones are done, and the box marked 13 is this week, in the third piece.</figcaption>
</figure>

An operating system has three big jobs, and the course takes them in order. The first is **virtualization**: one computer seems to be many, so each running program behaves as if it had its own processor and its own memory. The second is **concurrency**: many activities at once, without chaos. The third is **persistence**: data that survives when the power goes off. Figure 0.1 shows the first two pieces done and the third under way.

1. **Steps 1 to 7, virtualization.** Each running program seems to have its own processor and its own memory. Left open: what happens when several activities share data at once?
2. **Steps 8 to 10, concurrency.** A **thread** is one activity inside a program, and several threads can run at once. A **lock** lets only one thread at a time use a piece of shared data. Left open: all of it lives in memory, and all of it is lost when the power goes off.
3. **Step 11, devices and disks.** The OS reaches a disk through a **driver**, the small part of the kernel that talks to one kind of device. On a hard disk, a block far away costs much more to reach than a block nearby. Left open: which blocks hold whose data, and under what name?
4. **Step 12, files.** A name leads to an inode, the record that describes a file. A file system keeps fixed regions on the disk, and a cache keeps recently used blocks in memory. Left open: where should each file's blocks go? And what happens if the power fails in the middle of an update?
5. **This week.** First, where to place files on a hard disk, which is the first class. Then, in the second class, what a power failure does in the middle of an update.

So this week takes the two questions that step 12 left open, one per class. The words of step 12 (inode, region, cache) come back all through this class, and [Section 0.3](#sec-0-3) restates them. The disk words of step 11 come first, in [Section 0.2](#sec-0-2).

**Check this.** Say in one sentence why everything built in steps 1 to 10 needed a disk at all. (Answer: it all lived in memory, and memory forgets everything when the power goes off.)

### 0.2 A hard disk drive, and what one request costs {#sec-0-2}

Everything in the first class is about saving time on a hard disk drive. The time goes into moving parts, so you need to know what the parts are and what each one costs. This subsection rebuilds that picture, with the numbers of one real drive. The picture and the numbers come from the guides of the two previous weeks.

A **hard disk drive** (an **HDD**) stores data on spinning disks. Figure 0.2 shows the parts.

<figure markdown="1">
![Figure 0.2. The parts of a hard disk drive. Left: one platter from above, with its tracks (one is red), the spindle at the center and one head carried by the arm. Right: two platters from the side; every surface has its own head, and all the heads sit on one arm.](figs/p0_hdd_parts.svg){width=100%}
<figcaption markdown="1">Figure 0.2. The parts of a hard disk drive. Left: one platter from above, with its tracks (one is red), the spindle at the center and one head carried by the arm. Right: two platters from the side; every surface has its own head, and all the heads sit on one arm.</figcaption>
</figure>

- A **platter** is one spinning disk inside the drive. A drive often has several, stacked on one axle.
- The axle is the **spindle**. It turns all the platters together, many thousands of times a minute.
- Each platter has two **surfaces**, a top and a bottom, and both hold data.
- A **track** is one ring of a surface. A surface holds many tracks, one inside the other.
- A **head** reads and writes one surface. It floats just above the surface while the platter turns under it.
- The **arm** carries the heads. It swings in and out to put a head over the track it needs. There is one head per surface, all on the same arm, so all the heads move together.

To read one block, the drive does three things, one after another.

1. The **seek**: the arm moves the head to the right track.
2. The **rotation**: the drive waits until the block turns under the head. This wait is also called the rotational delay.
3. The **transfer**: the bytes pass under the head and are read or written.

The first two move parts, and moving parts are slow. Together they are called **positioning**: positioning = seek + rotation. During positioning the head reads nothing. The transfer is the only part that does useful work.

Here are the numbers of one real drive, the Seagate Cheetah 15K.5, as the earlier guides gave them. Figure 0.3 draws them.

- **Rotation.** The platters turn 15,000 times a minute. A minute is 60,000 ms (a **millisecond**, ms, is a thousandth of a second; [Section 0.4](#sec-0-4) has all the units). So one turn takes 60,000 / 15,000 = 4 ms. On average the drive waits half a turn: 4 / 2 = 2 ms. Half, because the block is equally likely to be anywhere around the ring: sometimes it is just arriving under the head, sometimes it has just gone past.
- **Seek.** An average seek on this drive takes about 4 ms. That is a design fact of the drive, from its data sheet.
- **Transfer.** Once the head is in place, the drive reads 125 MB a second. (A **KB**, kilobyte, is 1,024 bytes, and an **MB**, megabyte, is 1,024 KB, about a million bytes; [Section 0.4](#sec-0-4) has all the sizes.) That is 128 KB each millisecond ([Section 0.4](#sec-0-4) shows this step: 125 × 1,024 / 1,000 = 128). So a 4 KB block takes 4 / 128 = 0.03125 ms, about 0.03 ms.

So one small read at a random place costs about 4 + 2 + 0.03 = 6.03 ms, which is about 6 ms. Almost all of it is positioning. Check: the transfer is 0.03 out of 6.03, about half of one percent of the time.

<figure markdown="1">
![Figure 0.3. Top: one 4 KB read at a random place on the Seagate Cheetah 15K.5, drawn to scale. The seek and the rotation take about 6 ms; the transfer is the thin green sliver at the end. Bottom: one long run read in order pays the positioning once, then transfers block after block.](figs/p0_request_cost.svg){width=100%}
<figcaption markdown="1">Figure 0.3. Top: one 4 KB read at a random place on the Seagate Cheetah 15K.5, drawn to scale. The seek and the rotation take about 6 ms; the transfer is the thin green sliver at the end. Bottom: one long run read in order pays the positioning once, then transfers block after block.</figcaption>
</figure>

Now compare two ways of reading the same drive.

- **Small reads at random places.** Each 4 KB read costs 6.03 ms. A second is 1,000 ms, so it holds 1,000 / 6.03 ≈ 165.8 such reads, which bring 165.8 × 4 ≈ 663 KB. So the drive delivers about **663 KB a second** this way, well under 1 MB.
- **One long run in order.** The drive positions once, then reads block after block as they turn under the head, with no more moving. It delivers its full rate, 125 MB a second.

Now compare the two speeds in one unit, KB a second. One long run gives 125 MB a second, which is 125 × 1,024 = 128,000 KB a second. Small random reads give about 663 KB a second. So reading in order was 128,000 / 663 ≈ 193 times faster, which the course rounds to **about 190 times faster**. Check: 663 × 190 = 125,970 KB, close to 128,000. Keep this ratio in mind all through the class. A file system that sends the arm to a new place for every block throws most of the disk's speed away.

Two more facts follow from the picture.

- **Near is cheap, far is expensive.** If the next block sits right after the last one on the same track, it simply turns under the head: no seek. If it sits on a nearby track, the arm moves a little. If it sits on a track far across the platter, the arm makes a long trip. A drive numbers its blocks so that blocks with nearby numbers usually sit near each other on the platters. So "far apart in block numbers" usually means "a long trip for the arm".
- **Bandwidth** is how many bytes per second a disk delivers. The **peak** is the most it can deliver, which it reaches when reading one long run in order: 125 MB a second for this drive.

**Check this.** Another drive spins 10,000 times a minute. How long is one turn, and what is the average rotational wait? (Answer: 60,000 / 10,000 = 6 ms a turn; half a turn is 3 ms.)

### 0.3 Last week's file system in one page {#sec-0-3}

The first class moves last week's structures around on the disk. It never invents new kinds of records; it only changes where they sit. So you need to know what each record is and what it costs to use. Here is last week's file system, piece by piece.

**Sectors and blocks.** A **sector** is the smallest piece a disk reads or writes, traditionally 512 bytes. A block is the file system's unit: one sector or a few in a row. This course's examples use blocks of 4 KB, which is 8 sectors (8 × 512 = 4,096 bytes). A **file system** is the part of the OS that turns a disk's numbered blocks into named files.

**The inode.** Every file has an **inode**: the record of everything about the file except its name. It holds the file's size, its owner, a few times (such as when it was last read), and where its data blocks are. The inodes are numbered, and the file system knows each file by its **inode number**.

**Direct pointers and the indirect block.** An inode names its data blocks by their block numbers. A block number kept for this purpose is called a **pointer**, because it points at a block. Figure 0.4 shows the two kinds.

<figure markdown="1">
![Figure 0.4. An inode holds 12 direct pointers, which name the file's first 12 data blocks, and one indirect pointer. The indirect pointer names a whole block filled with block numbers: 1,024 of them, each 4 bytes, each naming one more data block.](figs/p0_inode_pointers.svg){width=100%}
<figcaption markdown="1">Figure 0.4. An inode holds 12 direct pointers, which name the file's first 12 data blocks, and one indirect pointer. The indirect pointer names a whole block filled with block numbers: 1,024 of them, each 4 bytes, each naming one more data block.</figcaption>
</figure>

- The inode holds 12 **direct pointers**. Each one names one data block, so they cover the file's first 12 × 4 KB = 48 KB. Check: 48 / 4 = 12 blocks.
- For a bigger file, the inode also holds an **indirect pointer**. It names an **indirect block**: a block that holds no file data, only more block numbers.
- A block number takes 4 bytes. A 4 KB block is 4,096 bytes, so one indirect block holds 4,096 / 4 = 1,024 block numbers. Check: 1,024 × 4 = 4,096.
- Those 1,024 numbers name 1,024 more data blocks: 1,024 × 4 KB = 4,096 KB, which is 4 MB (4,096 / 1,024 = 4).

A bigger file also uses a **double indirect pointer**. It names a block of 1,024 numbers, each naming one more indirect block. So a big file has many indirect blocks, one for every further 1,024 data blocks (4 MB): the first one is named by the inode's own indirect pointer, and the further ones are reached through the double indirect pointer. The first class needs no further levels, and it needs the number 1,024 again in its last chapter.

**Bitmaps.** A **bit** is one binary digit, 0 or 1. A **bitmap** is a row of bits, one for each inode or one for each data block: 0 means free, 1 means in use. A file system keeps two of them, an **inode bitmap** and a **data bitmap**. To find a free block, it looks for a 0. Because a byte is 8 bits, one 4 KB block of bitmap holds 4,096 × 8 = 32,768 bits, enough to track 32,768 blocks.

**The superblock.** The **superblock** is the block that describes the file system itself: how big it is, how many inodes there are, and where each region starts. When the OS starts to use a disk, it reads the superblock first. Starting to use a disk's file system is called **mounting** it.

**Directories.** A **directory**, which a desktop calls a folder, is a file whose data is a list of entries. An **entry** is one line of that list: a name and its inode number. Here is a directory with two entries, using made-up inode numbers.

| name | inode number |
|---|---|
| `notes.txt` | 14 |
| `photos` | 22 |

So a directory turns a name into an inode number, and the inode leads to the blocks. The top directory of the whole tree is the **root directory**, written `/`. A **path name** such as `/foo/bar` lists the names from the root down, joined by slashes. Here `foo` is a directory inside the root, and `bar` is a file inside `foo`.

**The five regions.** Last week's model file system kept each kind of record in its own **region**, a stretch of blocks at a fixed place on the disk. In order from the start of the disk:

1. **S**, the superblock, at block 0.
2. **i**, the inode bitmap.
3. **d**, the data bitmap.
4. **I**, the inodes, all of them, packed together in the **inode table**.
5. **D**, the data blocks: the rest of the disk, and by far its biggest part.

The textbook's model, called **vsfs** (the very simple file system), puts these five regions on a small disk of 64 blocks. The size does not matter this week. What matters is the shape: every inode sits in one region near the start, and every data block sits after it.

**Opening a file costs reads.** A program starts using a file with `open()`, a **call**: a request a program makes to the OS, here with the file's path name. The two parentheses after the name mark it as a call. That is how **C**, the programming language that most operating systems are written in, writes a call. With nothing kept in memory, opening `/foo/bar` takes 5 reads before the first byte of the file. Figure 0.5 shows them.

<figure markdown="1">
![Figure 0.5. The five regions, drawn schematically, and the five reads that open /foo/bar with nothing in memory. The reads hop between the inode region and the data region.](figs/p0_open_path.svg){width=100%}
<figcaption markdown="1">Figure 0.5. The five regions, drawn schematically, and the five reads that open /foo/bar with nothing in memory. The reads hop between the inode region and the data region.</figcaption>
</figure>

1. The inode of `/`. The root's inode number is fixed in advance, so the walk can start there.
2. The data of `/`: its list of entries, where `foo` is found with its inode number.
3. The inode of `foo`.
4. The data of `foo`, where `bar` is found.
5. The inode of `bar`. Now the file's block numbers are known.

Each directory on the path costs 2 reads, its inode and its data, and the file itself costs 1, its inode. Two directories, `/` and `foo`, give 2 × 2 + 1 = 5 reads. After that, each block the program reads costs at least one more request, for the block itself.

Look at where those reads go. They hop from the inode region to the data region and back, again and again. On a hard disk drive each hop can be a trip of the arm. Last week only counted the reads. This week asks how far apart they are.

**The cache.** A **cache** is a small, fast memory that keeps copies of recently used data. The file system keeps recently used disk blocks in memory. When a program asks for a block that is in the cache, the copy is used, and the disk is not touched. When the block is not there, the request still goes to the disk; that is called a **miss**. Last week's run on xv6, a small teaching operating system, showed both sides: reading a three-block file the first time sent 3 requests to the disk, one for each data block, and reading it a second time sent 0.

**Check this.** With nothing in memory, how many reads does opening `/a/b/c` cost? (Answer: three directories, `/`, `a` and `b`, at 2 reads each, plus the inode of `c`: 3 × 2 + 1 = 7.)

### 0.4 Units and a little arithmetic {#sec-0-4}

The first class compares speeds and sizes, and its last chapter works out how big a piece of a file must be. Those steps need a few units and three kinds of arithmetic: changing units, taking a share, and rounding down. They also need one kind of chart, the log scale. Here is each one, with an example.

**Sizes.** A byte is 8 bits, enough for one letter of plain text.

- KB (kilobyte) is 1,024 bytes in this course, the way the textbook counts for blocks. So 4 KB = 4 × 1,024 = 4,096 bytes.
- MB (megabyte) is 1,024 KB, which is 1,024 × 1,024 = 1,048,576 bytes, about a million.
- **GB** (gigabyte) is 1,024 MB, about a billion bytes.

**Time and speed.** A **millisecond** (ms) is 1/1,000 of a second. A speed such as **100 MB/s** means 100 MB each second. The class often needs the speed in KB per millisecond instead. Change both units at once: 100 MB is 100 × 1,024 = 102,400 KB, and a second is 1,000 ms. So 100 MB/s = 102,400 KB / 1,000 ms = 102.4 KB per ms. Check: 102.4 KB × 1,000 ms = 102,400 KB, which is 100 MB. The same steps turn the 125 MB/s of the drive in [Section 0.2](#sec-0-2) into 125 × 1,024 / 1,000 = 128 KB per ms.

**Shares and percent.** A **percent** is a share out of 100: 2% means 2 out of every 100. To find a share, divide the part by the whole and multiply by 100. A disk that could deliver 100 MB/s but gives you 2 MB/s gives you 2 / 100 × 100 = 2% of its speed. When the class says one thing is "190 times faster" than another, it means one speed divided by the other, both in the same unit: 128,000 KB a second / 663 KB a second ≈ 190 ([Section 0.2](#sec-0-2)). The sign ≈ means "is about".

**Dividing and rounding down.** Sometimes a division says which box an item falls in. Then only the whole part of the answer counts, and the rest is dropped. That is called **rounding down**.

- Items numbered from 0, in boxes of 8: item 20 falls in box 20 / 8 = 2.5, rounded down, box 2. Check: box 0 holds items 0 to 7, box 1 holds 8 to 15, and box 2 holds 16 to 23, which includes 20.
- Items numbered from 1: subtract 1 first, so that the first item counts as 0. Item 17 falls in box (17 − 1) / 8 = 2. Check: box 0 holds 1 to 8, box 1 holds 9 to 16, and box 2 holds 17 to 24.

**A log scale.** Some charts must show sizes from a few KB to many MB on one line. On an ordinary scale the small values get squeezed against zero. A **log scale** fixes that: each equal step along the axis multiplies the value by 10, as in 100 KB, 1 MB, 10 MB, 100 MB. Figure 0.6 shows both scales.

<figure markdown="1">
![Figure 0.6. Top: an ordinary scale from 0 to 100 MB, where 100 KB and 1 MB are squeezed against 0. Bottom: a log scale, where each equal step is 10 times more, so 100 KB, 1 MB, 10 MB and 100 MB are evenly spaced.](figs/p0_log_scale.svg){width=100%}
<figcaption markdown="1">Figure 0.6. Top: an ordinary scale from 0 to 100 MB, where 100 KB and 1 MB are squeezed against 0. Bottom: a log scale, where each equal step is 10 times more, so 100 KB, 1 MB, 10 MB and 100 MB are evenly spaced.</figcaption>
</figure>

Reading a log scale takes one new habit. Halfway between 1 MB and 10 MB is not 5.5 MB but about 3 MB, because on a log scale, halfway means that the same factor takes you from 1 MB to the midpoint and from the midpoint to 10 MB. So that factor, multiplied by itself, must give 10. The number that, multiplied by itself, gives 10 is called the **square root** of 10. It is about 3.16 (a calculator finds it with its √ key), so the halfway point is about 3.16 MB. Check: 1 MB × 3.16 ≈ 3.16 MB, and 3.16 MB × 3.16 ≈ 10 MB.

**Check this.** Change 200 MB/s into KB per ms. (Answer: 200 × 1,024 / 1,000 = 204.8 KB per ms.)

### 0.5 How to read a capture {#sec-0-5}

The first class checks its ideas twice on a real Linux system: once on the layout of a real file system, once on where real files landed. Those results appear as captures, so here is how to read one.

A **capture** is a saved copy of what was typed and what came back, kept as text in a file whose name ends in `.out`. Here are the first three lines of `c1_groups.out`, which [Section 2.4](class-1.md#sec-2-4) reads in full.

```text
# platform: Ubuntu 24.04.5 LTS, Linux 6.18.44-fc-v726, x86-64; ext2 mounted through Linux's ext4 code
$ truncate -s 1G g.img; mkfs.ext2 -q -b 4096 g.img
$ dumpe2fs g.img   (the lines about sizes and the 8 groups)
```

- **The platform line.** The first line, starting with `# platform:`, names the computer the run was made on. The guide prints it with some captures and leaves it out of others, and it names the platform in the text either way.
- **The prompt.** A line starting with `$` is a command, as you would type it into a **shell**, the program that reads typed commands and runs them. The `$` is the shell's prompt; the command is what follows it. Lines without `$` are what the computer printed back. In this guide's captures, a `$` line shows the command in a short form. Sometimes the **script** that made the capture, a file of commands that run one after another, printed that line as a label, and the command that really ran was longer. The full commands are in the script listing at the end of [Section 2.4](class-1.md#sec-2-4).
- **Two commands on one line.** A `;` between two commands means: run the first, then the second.
- **Notes in brackets.** Words in brackets after a command, such as `(the lines about sizes and the 8 groups)`, are notes added when the capture was saved. They were not typed.
- **Lines left out.** A line `...` means that lines were left out of the capture as printed in the guide.

The platform line has several names in it.

- **Ubuntu 24.04.5 LTS** is a packaged version of Linux (Part 0's opening). (LTS, long-term support, marks a version that gets updates for years.)
- **Linux 6.18.44** is the version of the Linux kernel. The `-fc-v726` after it labels one particular build of it, which the guide does not need.
- **x86-64** is the family of 64-bit processors found in most PCs: processors that work on 64 bits at a time.
- **ext2**, the second extended file system, is an older file system of Linux. It is simple and close to the design this class studies, which is why it was chosen. **ext4** is the usual file system of Linux today; it descends from ext2, and Linux reads an ext2 disk with its ext4 code. That is what "ext2 mounted through Linux's ext4 code" means. (Mounting was defined in [Section 0.3](#sec-0-3).)

The runs did not use a real disk. They used a **disk image**: an ordinary file whose bytes serve as a disk's blocks. Three tools make and inspect it.

- `truncate -s 1G g.img` makes `g.img`, a file of 1 GB, to serve as the disk.
- `mkfs.ext2 -q -b 4096 g.img` makes an empty ext2 file system on it. `-q` means quietly, and `-b 4096` asks for blocks of 4,096 bytes.
- `dumpe2fs g.img` prints the superblock and the layout of an ext2 or ext4 file system: where each region of the image starts and ends.

Two everyday commands appear too. `mkdir` makes a directory, and `ls -i` lists the names in a directory with the inode number of each. In the captures of the disk image, a name such as `/a` means a directory at the top of the image's own tree, not of the whole computer.

One capture, `c1_inode_group.out`, was made later, on a different computer, to show where each inode sits on the disk: an Ubuntu 22.04 virtual machine. A **virtual machine** is a computer simulated by software on another computer. The guide prints that capture without its platform line and names the platform in the text instead ([Exercise 11](review.md#exercise-11)).

**Check this.** In the capture line `$ dumpe2fs g.img   (the lines about sizes and the 8 groups)`, which words name the command, and which are a note? (Answer: `dumpe2fs g.img` is the command, in the short form described above. The `$` is the prompt, and the words in brackets are a note added when the capture was saved.)

### 0.6 What the second class stands on {#sec-0-6}

The second class of this week asks what happens to a file system when the power fails in the middle of a change. Sections [0.1](#sec-0-1) to [0.5](#sec-0-5) prepared the first class, which was only about speed, so they never asked what survives a power failure. To follow the second class, you need four more things: what a power failure erases and what it leaves, where a written block waits before it reaches the disk, what a disk can promise about one single write, and the names of the systems the class runs. Part 0 already gave some of the words. This subsection adds the rest, and each paragraph says which earlier word it builds on.

**Memory forgets, the disk keeps.** Part 0's opening said it: memory (RAM) forgets everything when the power goes off, and a disk keeps its data without power. A **power failure** is the electricity stopping suddenly, with no warning to the programs that were running. Right after it, two things are true. Whatever existed only in memory is gone. Whatever had reached the disk is still there, exactly as it was last written. The second class keeps asking one question about that split: which pieces of a change had reached the disk, and which were still only in memory?

**The page cache: written blocks wait in memory.** [Section 0.3](#sec-0-3) described the cache as a help for reading: a block read once is kept in memory, so the next read of it needs no trip to the disk. The same memory also holds writes. When a program writes to a file, it makes a **system call**: a request a program makes to the kernel, the core of the operating system (Part 0's opening). [Section 0.3](#sec-0-3) called such a request a call, for short; "system call" is its full name, the one the textbook and this class use. The system call for writing is `write()`. The kernel does not send the bytes to the disk right away. It changes the copy of the block that sits in memory, and `write()` returns at once, so the program can go on. The block on the disk changes only later. The part of memory where the operating system keeps copies of disk blocks is called the **page cache**. (A **page** is the piece of memory the operating system handles as one unit, 4 KB on most PCs, the same size as a block in this course.) A block that has been changed in memory but not yet written to the disk is called **dirty**. The operating system writes dirty blocks out after some seconds. The textbook's example is 5 or 30 seconds (Section 42.1). Figure 0.7 shows the two sides.

<figure markdown="1">
![Figure 0.7. Left: a program calls write(), and write() returns at once; the changed blocks wait in the page cache in memory and are written out to the disk some seconds later. Right: after a power failure, memory is empty; the disk holds only what had reached it.](figs/p0_memory_disk.svg){width=100%}
<figcaption markdown="1">Figure 0.7. Left: a program calls write(), and write() returns at once; the changed blocks wait in the page cache in memory and are written out to the disk some seconds later. Right: after a power failure, memory is empty; the disk holds only what had reached it.</figcaption>
</figure>

Waiting has a good reason. If a program changes the same block ten times in a second, the disk gets one write instead of ten. And a batch of waiting blocks can be sent in an order that saves trips of the arm, the gain of the first class. But waiting has a price. For those seconds, the change exists only in memory. Here is the price in numbers. Say a program writes a block at time 0, and the operating system writes it out 5 seconds later. If the power fails at second 3, the change is lost, because 3 is less than 5. If the power fails at second 7, the block had reached the disk 2 seconds earlier and is safe. Check the other way round: a change is lost exactly when the power fails before its write-out, so with a wait of 30 seconds instead of 5, a failure at second 7 would lose it too, since 7 is less than 30.

A program that cannot accept that risk can ask not to wait. The system call `fsync()` makes the program wait until all of a file's changes are on the disk. When `fsync()` returns, the disk has reported the changes written. That is the strongest promise a program can ask for, with one caveat: some disks report a write as done while it still sits in their own memory ([Extra 5](class-2.md#extra-5)). The second class uses it in its runs on Linux.

**A sector is written whole or not at all.** [Section 0.3](#sec-0-3) defined a **sector**: the smallest piece a disk reads or writes, traditionally 512 bytes. A 4 KB block is 8 sectors, and a hard disk drive writes them one after another as they pass under the head. So the power can fail in the middle of a block. Figure 0.8 shows it failing after 5 of the 8 sectors. Then 5 × 512 = 2,560 bytes of the block are new, and 3 × 512 = 1,536 bytes are old. Check: 2,560 + 1,536 = 4,096 bytes, the whole block. The block is left part new and part old (here 5 sectors new and 3 old), which is neither the old block nor the new one.

<figure markdown="1">
![Figure 0.8. Top: a 4 KB block is 8 sectors of 512 bytes, written one after another; if the power fails after sector 5, the block is left part new and part old. Bottom: one 512-byte sector is written whole or not at all, never a mix.](figs/p0_sector_whole.svg){width=100%}
<figcaption markdown="1">Figure 0.8. Top: a 4 KB block is 8 sectors of 512 bytes, written one after another; if the power fails after sector 5, the block is left part new and part old. Bottom: one 512-byte sector is written whole or not at all, never a mix.</figcaption>
</figure>

A single sector is different. A hard disk drive promises that a write of one 512-byte sector either happens completely or does not happen at all; it is never left half written (Section 42.3). That is a design fact of hard disk drives, which the textbook states. An action that happens completely or not at all, and is never seen half done, is called **atomic**. ([Extra 3](class-1.md#extra-3), an optional part of the first class, uses the same word for renaming a file; here it is used for writing.) So one sector write is atomic, and a 4 KB block write is not. The second class builds its fix on exactly this difference.

**xv6 and QEMU.** [Section 0.3](#sec-0-3) mentioned **xv6**: a small teaching operating system, built like UNIX, whose code is short enough to read. The second class reads xv6's code for surviving a crash, and then makes xv6 stop on purpose at a chosen moment. It does that safely because xv6 does not run on a real computer. It runs under **QEMU**, a program that simulates a computer: a virtual machine, in the words of [Section 0.5](#sec-0-5). The simulated computer's disk is a disk image, an ordinary file ([Section 0.5](#sec-0-5)). So stopping QEMU is like pulling the power cord of the simulated computer: its memory is gone, and its disk keeps exactly what had been written to it. The runs on Linux use ext4, the usual file system of Linux today ([Section 0.5](#sec-0-5)), on disk images as well.

**Check this.** A program calls `write()` and the call returns. Two seconds later the power fails, and the operating system writes changed blocks out after 5 seconds. Is the change on the disk? And could a 4 KB block on the disk be left half written, or a single 512-byte sector? (Answer: no, 2 is less than 5, so the change was still only in the page cache and is lost. A 4 KB block can be left half written, because its 8 sectors are written one after another; a single sector cannot, because a hard disk drive writes it whole or not at all.)
