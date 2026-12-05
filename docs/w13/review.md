# Exercises and answers

## The first class in ten points {#the-week}

1. On a hard disk drive, every request pays for positioning: the arm moves to the right track, and the head waits for the block to turn under it. So a far block costs much more than a near one, and, worked out from a real drive's published numbers, one long run reads about 190 times faster than small random reads.
2. The first UNIX file system was simple and correct, but it got only about 2% of the disk's bandwidth, the bytes per second the disk can deliver.
3. It was slow for three reasons. A file's inode sat at the start of the disk, far from its data. The free list scattered new files over the holes that deleted files left, which is called fragmentation. And 512-byte blocks brought few bytes for each trip of the arm.
4. FFS, the Fast File System built at Berkeley, kept the calls that programs use and changed what lies on the disk. It moved to 4 KB blocks and cut the disk into groups of blocks that sit close together: cylinder groups of nearby tracks in FFS, and block groups, runs of consecutive block numbers, in Linux's ext2, ext3 and ext4.
5. In FFS, each group is a small file system of its own: a copy of the superblock, an inode bitmap, a data bitmap, its part of the inode table, and its data blocks. (ext2 keeps the superblock copies in only some groups, as point 6 says.) So a file can keep its inode and its data in one group.
6. A real 1 GB ext2 disk with 4 KB blocks has 262,144 / 32,768 = 8 groups of 128 MB. Each group has 8,192 inodes of 256 bytes in a 512-block inode table, and groups 1, 3, 5 and 7 hold copies of the superblock.
7. FFS places new things with two rules. Rule 1: a new directory goes to a group with few directories and many free inodes. Rule 2: a new file goes to the group of its directory. Together they follow the mantra "keep related stuff together (and its corollary, keep unrelated stuff far apart)" (Section 41.4).
8. The rules rest on locality. In the SEER traces, nearly 40% of opens were the same file or a file in the same folder, and rule 2 keeps those in one group. A pair at distance 2, such as a source file in a folder called `src` and the compiled file made from it in a folder called `obj`, both under one folder, is not helped.
9. In one small run on a real ext2 disk, each file's inode landed in its folder's group, and the group can be read from the inode number: group = (inode number − 1) / 8,192, rounded down.
10. One very big file would fill its directory's group, so the large-file exception keeps its first 12 blocks with the inode and puts each further 4 MB chunk in another group. A chunk is big enough when, for a share p of the peak, reading it takes p / (1 − p) times as long as positioning: 819.2 KB for half the peak on a disk with 8 ms of positioning and 100 MB/s.

## The second class in ten points {#the-week-2}

1. One small append changes three blocks: the new inode, the new bitmap and the new data. The disk writes them one at a time, so a crash can leave any of 2 × 2 × 2 = 8 combinations on the disk, and 6 of them are partial.
2. A partial append can leave the inode and the bitmap disagreeing (inconsistent), a block marked in use that no file owns (a space leak), or a file that reads garbage. In one case, the new inode and the new bitmap without the new data, the records agree and the file still reads garbage.
3. fsck, the file system checker, runs before the disk is mounted and checks every structure against the others. Where the bitmap disagrees with the inodes, it rebuilds the bitmap from them: the inodes win. A real run of e2fsck found and fixed a wrong link count and a wrong bit in the block bitmap.
4. fsck is slow and blind. On the 1 GB ext2 disk of [Section 2.4](class-1.md#sec-2-4) it reads 8 × 512 = 4,096 blocks of inode tables to repair at most 3 changed blocks, about 1,365 times as many, so its time grows with the disk, not with the change. And it cannot see garbage behind records that agree.
5. A journal writes a note first, at a known place: a transaction made of TxB, full copies of the changed blocks, and TxE with the same number. For the append that is 5 journal blocks, then 3 writes home in the checkpoint, 8 writes in all.
6. TxE may go out only after the rest of the transaction is on the disk. Sent all at once, the five blocks may land in any order, and TxE is last in only 24 of the 120 orders; a TxE that lands early fakes a commit. TxE is one 512-byte sector, which a hard disk drive writes whole or not at all.
7. The protocol has four steps: journal write, journal commit, checkpoint, free. Crashed at every moment, it ends in the old file before TxE lands and in the new file after. Recovery skips every transaction without TxE and replays the committed ones in order (redo logging), and a block replayed twice is harmless, because each journal block holds the block's whole contents. The free step lets a fixed journal be reused in a circle.
8. Real systems do this. xv6's `commit()` writes the log, then the header (the commit), then the homes, then an empty header; a crash just after the commit was replayed (3 blocks: 34, 47 and 33), and one just before it left nothing. On ext4, a copy taken after `fsync()` held the new file's name only in the journal (the root directory's home block did not list it yet): 1 descriptor block + 6 copies + 1 commit block = 8 journal blocks, replayed at mount.
9. Data journaling writes every data block twice: on the model disk of [Section 4.3](class-1.md#sec-4-3) (100 MB/s), copying a 400 MB video takes 8 s instead of 4 s, half the peak, plus the arm's trips between the journal and the home blocks.
10. Ordered journaling logs only the metadata and writes the data home before the commit, after the rule "write the pointed-to object before the object that points to it" (Section 42.3): 7 writes for the append instead of 8. ext4 ran this way by default; its mount line says so, while the capture shows that the data went home and not into the journal. Two questions, asked in order, choose among the three modes: a program that repairs its own files from its own log can use writeback; data blocks rewritten in place that must change together need data journaling; otherwise ordered journaling, the default.

## Exercises {#exercises}
<!-- answers folded under their exercises -->

Try each one on paper before you open its answer. The section named in brackets teaches the method the exercise needs, with a worked example. Exercises 1, 2 and 10 ask why FFS's rules are built the way they are. Exercises 3 to 9 and 11 use the methods of the first class on new numbers, and [Exercise 11](#exercise-11) reads a real capture. Exercises 12 to 21 are about the second class. Exercises 12 and 13 are two questions the textbook itself asks in Section 42.3, and [Exercise 21](#exercise-21) asks for the journal's two key ideas in your own words. Exercises 14 to 20 use the methods of the second class on new numbers, and [Exercise 15](#exercise-15) reads a real capture.

### Exercise 1 {#exercise-1}

Why not put all directories in one cylinder group that is not yet full? (A cylinder group is FFS's word for a group.) ([Section 3.2](class-1.md#sec-3-2) and [Section 3.3](class-1.md#sec-3-3))

<details class="success answer" id="answer-1" markdown="1">
<summary>Answer 1 <span class="hint">click to show</span></summary>

Rule 2 of FFS sends every new file to its directory's group. So if every directory sat in one group, every file would be sent there too. A group that is not full yet would fill soon, while the other groups stayed empty. The files made after that would find no room near their directory and would land in some far group, which is the scattering FFS was built to stop. Rule 1 spreads the directories, and that spreads their files, so each directory keeps room around it for its own files. It also follows the second half of the mantra of [Section 3.3](class-1.md#sec-3-3): keep unrelated stuff far apart, so one folder's files do not crowd out another's.

Take the tree of [Section 3.2](class-1.md#sec-3-2): 6 groups, each with 8 inode slots and 8 data blocks, where a directory takes 1 data block and a file takes 2. Suppose `/music` and `/notes` had gone to group 0, with the root. Then rule 2 sends all 5 files there too. Figure R.1 shows what happens.

<figure markdown="1">
![Figure R.1. Answer 1. The tree of Section 3.2 with every directory in group 0: the 8 inodes fill all 8 slots, and 13 data blocks meet 8 places, so 5 blocks find no room, while groups 1 to 5 stay empty.](figs/ans_onegroup.svg){width=100%}
<figcaption markdown="1">Figure R.1. [Answer 1](#answer-1). The tree of [Section 3.2](class-1.md#sec-3-2) with every directory in group 0: the 8 inodes fill all 8 slots, and 13 data blocks meet 8 places, so 5 blocks find no room, while groups 1 to 5 stay empty.</figcaption>
</figure>

- Inodes: 3 directories and 5 files make 3 + 5 = 8, all 8 slots of group 0.
- Data blocks: 3 × 1 + 5 × 2 = 3 + 10 = 13, but group 0 has only 8. So 13 − 8 = 5 blocks must go to another group, away from their directory.

With rule 1, `/music` went to group 1 and `/notes` to group 2. Group 1 used 4 of 8 slots and 7 of 8 blocks, group 2 used 3 slots and 5 blocks, and everything fit. Check: the root's 1 block, plus 7, plus 5, is 1 + 7 + 5 = 13, the same 13 blocks, now spread over three groups.

</details>

### Exercise 2 {#exercise-2}

Why does FFS have a large-file exception? ([Section 4.1](class-1.md#sec-4-1) and [Section 4.2](class-1.md#sec-4-2))

<details class="success answer" id="answer-2" markdown="1">
<summary>Answer 2 <span class="hint">click to show</span></summary>

Rule 2 keeps a file in its directory's group. For a very big file that rule backfires: the one file fills the group, and the other files of its directory find no room near it. Take the example of [Section 4.1](class-1.md#sec-4-1): groups with 24 data blocks, and a 20-block file `/video` in the root directory. Rule 2 puts it in group 0, beside the root's 1 block. Then 1 + 20 = 21 of the 24 blocks are used, and only 24 − 21 = 3 are left for every other file of `/`. Those files land in other groups, far from their directory.

The large-file exception keeps the first part of a big file in its group and puts each further chunk in another group. With chunks of 4 blocks, groups 0 to 4 hold 4 blocks each, and 5 × 4 = 20. Group 0 now uses 1 + 4 = 5 blocks and keeps 24 − 5 = 19 free. The cost is one positioning each time a read in order moves to the next chunk. That cost is small when chunks are big. Real FFS uses 4 MB chunks, and on the model disk of [Section 4.3](class-1.md#sec-4-3) (8 ms of positioning, 102.4 KB per ms) a 4 MB chunk reads for 4,096 / 102.4 = 40 ms per 8 ms of positioning: 40 / (8 + 40) = 40 / 48, about 83% of the peak. Check: 21 + 3 = 24, and 5 + 19 = 24.

</details>

### Exercise 3 {#exercise-3}

A data region has 12 blocks, numbered 0 to 11. As in [Section 1.3](class-1.md#sec-1-3), deleted blocks go on the free list in the order they were freed, and a new file takes the next blocks on the list. Five files sit side by side: J in blocks 0 and 1, K in blocks 2 to 4, L in blocks 5 and 6, M in blocks 7 and 8, and N in blocks 9 to 11. (a) J, L and N are deleted, in that order. Which blocks are free, and in how many holes? Is there a run of 6 free blocks? (b) A new file W needs 6 blocks. Which blocks does it get? (c) To read W from start to end, how many pieces does the arm visit, and how many jumps does it make between pieces, after the first positioning? (A jump, as in [Section 1.3](class-1.md#sec-1-3), is a wait or a short move past blocks of another file.) ([Section 1.3](class-1.md#sec-1-3))

<details class="success answer" id="answer-3" markdown="1">
<summary>Answer 3 <span class="hint">click to show</span></summary>

The method is [Section 1.3](class-1.md#sec-1-3)'s: deleted blocks go back on the free list, and a new file takes the next free blocks in order, wherever they are. Figure R.2 shows the three steps and the reading.

<figure markdown="1">
![Figure R.2. Answer 3. Step 1: five files, each in one run. Step 2: J, L and N are deleted, leaving 7 free blocks in 3 holes. Step 3: W takes blocks 0, 1, 5, 6, 9 and 10. Reading W: 2 blocks, a jump past K, 2 blocks, a jump past M, 2 blocks.](figs/ans_frag12.svg){width=100%}
<figcaption markdown="1">Figure R.2. [Answer 3](#answer-3). Step 1: five files, each in one run. Step 2: J, L and N are deleted, leaving 7 free blocks in 3 holes. Step 3: W takes blocks 0, 1, 5, 6, 9 and 10. Reading W: 2 blocks, a jump past K, 2 blocks, a jump past M, 2 blocks.</figcaption>
</figure>

- (a) J frees blocks 0 and 1, L frees 5 and 6, and N frees 9, 10 and 11, so the list holds 0, 1, 5, 6, 9, 10, 11 in that order. That is 2 + 2 + 3 = 7 free blocks in 3 holes, because K (blocks 2 to 4) and M (blocks 7 and 8) sit between them. The biggest hole has 3 blocks, so there is no run of 6.
- (b) W takes the next 6 free blocks in order: W1 and W2 in blocks 0 and 1, W3 and W4 in blocks 5 and 6, W5 and W6 in blocks 9 and 10. Block 11 stays free.
- (c) W lies in 3 pieces. Reading it means 2 blocks, a jump past K, 2 blocks, a jump past M, and 2 blocks: 2 jumps between pieces, after the first positioning. In one run it would need none.

Check: 7 free blocks minus the 6 that W takes leaves 1, block 11. And the pieces hold 2 + 2 + 2 = 6 blocks, all of W.

</details>

### Exercise 4 {#exercise-4}

A file holds 64 KB. Use the model disk of [Section 4.3](class-1.md#sec-4-3) for the whole exercise (8 ms of positioning, 102.4 KB per ms), not the drive of [Section 0.2](index.md#sec-0-2). (a) How many blocks does it take with 512-byte blocks, and how many with 4 KB blocks? (b) Suppose every block sits in a different place, so each block needs its own trip of the arm, and a trip costs 8 ms of positioning, as on the model disk of [Section 4.3](class-1.md#sec-4-3). How much positioning time does reading the file cost each way? (c) How long does the reading itself take, at that disk's 102.4 KB per ms? ([Section 1.4](class-1.md#sec-1-4) and [Section 4.3](class-1.md#sec-4-3))

<details class="success answer" id="answer-4" markdown="1">
<summary>Answer 4 <span class="hint">click to show</span></summary>

The method is [Section 1.4](class-1.md#sec-1-4)'s: count the blocks, and count up to one trip of the arm per block. Figure R.3 shows both ways.

<figure markdown="1">
![Figure R.3. Answer 4. 64 KB is 128 blocks of 512 bytes or 16 blocks of 4 KB. If each block needs its own trip, positioning costs 1,024 ms against 128 ms, while the reading itself takes 0.625 ms either way.](figs/ans_trips.svg){width=100%}
<figcaption markdown="1">Figure R.3. [Answer 4](#answer-4). 64 KB is 128 blocks of 512 bytes or 16 blocks of 4 KB. If each block needs its own trip, positioning costs 1,024 ms against 128 ms, while the reading itself takes 0.625 ms either way.</figcaption>
</figure>

- (a) 64 KB is 64 × 1,024 = 65,536 bytes. With 512-byte blocks that is 65,536 / 512 = 128 blocks. With 4 KB blocks it is 65,536 / 4,096 = 16 blocks. Check: a 4 KB block is 8 blocks of 512 bytes, so there are 8 times fewer: 128 / 8 = 16.
- (b) With 512-byte blocks: 128 trips × 8 ms = 1,024 ms, about one second. With 4 KB blocks: 16 × 8 = 128 ms. Check: 1,024 / 128 = 8, the same factor as the blocks.
- (c) The bytes are the same either way: 64 / 102.4 = 0.625 ms of reading. Check: 102.4 × 0.625 = 64. So with scattered small blocks, almost all of the time goes to moving the arm, not to reading.

</details>

### Exercise 5 {#exercise-5}

An ext2 disk holds 4 GB. Like the 1 GB disk of [Section 2.4](class-1.md#sec-2-4), it has 4 KB blocks, 32,768 blocks per group, and 8,192 inodes of 256 bytes in each group. (a) How many blocks and how many groups does it have, and how big is one group? (b) How many bytes, and how many blocks, does one group's inode table take? (c) How many inodes does the whole disk have, and what share of the disk do all the inode tables take? ([Section 2.4](class-1.md#sec-2-4))

<details class="success answer" id="answer-5" markdown="1">
<summary>Answer 5 <span class="hint">click to show</span></summary>

The method is [Section 2.4](class-1.md#sec-2-4)'s: divide the disk by the group size, and multiply the inodes by their size. Figure R.4 draws the disk and one group to scale.

<figure markdown="1">
![Figure R.4. Answer 5. A 4 GB ext2 disk: 32 groups of 32,768 blocks. In each group, the inode table takes 512 blocks, 1/64 of the group.](figs/ans_groups4g.svg){width=100%}
<figcaption markdown="1">Figure R.4. [Answer 5](#answer-5). A 4 GB ext2 disk: 32 groups of 32,768 blocks. In each group, the inode table takes 512 blocks, 1/64 of the group.</figcaption>
</figure>

- (a) 4 GB is 4 × 1,024 × 1,024 KB = 4,194,304 KB. In 4 KB blocks that is 4,194,304 / 4 = 1,048,576 blocks. Divided into groups: 1,048,576 / 32,768 = 32 groups. One group is 32,768 × 4 KB = 131,072 KB, and 131,072 / 1,024 = 128 MB. Check: 32 × 128 MB = 4,096 MB = 4 GB. Another check: the 1 GB disk had 8 groups, and a disk 4 times bigger has 4 × 8 = 32.
- (b) 8,192 × 256 = 2,097,152 bytes, which is 2 MB (2,097,152 / 1,048,576 = 2). In blocks: 2,097,152 / 4,096 = 512. Check: [Section 2.4](class-1.md#sec-2-4)'s group 0 kept its inode table in blocks 67 to 578, and 578 − 67 + 1 = 512, the same, because each group has the same sizes on both disks.
- (c) 32 × 8,192 = 262,144 inodes. The inode tables take 32 × 2 MB = 64 MB, and 64 / 4,096 = 1/64 of the disk, about 1.6%. Check inside one group: 512 / 32,768 = 1/64 too.

</details>

### Exercise 6 {#exercise-6}

A small disk has 5 groups, numbered 0 to 4. Each group has 6 inode slots and 10 data blocks. A directory takes 1 data block and a file takes 2. The root directory `/` is already in group 0. Then these are made, in this order: `/photos`, `/work`, `/photos/p1`, `/work/w1`, `/photos/p2`, `/work/w2`, `/photos/p3`. (a) Place each one with the rule "next inode, next group" of [Section 3.1](class-1.md#sec-3-1): each new inode goes to the group after the last one, and after group 4 comes group 0. (b) Place each one with FFS's two rules. When several groups tie, take the lowest-numbered one, as the example of [Section 3.2](class-1.md#sec-3-2) does. (c) Under each way, in how many groups do the three files of `/photos` sit? (d) Under FFS, how full is group 1? ([Section 3.1](class-1.md#sec-3-1) and [Section 3.2](class-1.md#sec-3-2))

<details class="success answer" id="answer-6" markdown="1">
<summary>Answer 6 <span class="hint">click to show</span></summary>

The method is [Section 3.1](class-1.md#sec-3-1)'s naive rule, then [Section 3.2](class-1.md#sec-3-2)'s two rules, one decision at a time. Figure R.5 shows both results.

<figure markdown="1">
![Figure R.5. Answer 6. Left: next inode, next group puts the three files of /photos in groups 3, 0 and 2. Right: FFS puts /photos in group 1 and /work in group 2, and each file in its directory's group.](figs/ans_placement.svg){width=100%}
<figcaption markdown="1">Figure R.5. [Answer 6](#answer-6). Left: next inode, next group puts the three files of /photos in groups 3, 0 and 2. Right: FFS puts /photos in group 1 and /work in group 2, and each file in its directory's group.</figcaption>
</figure>

- (a) The root is in group 0, so each new inode goes one group further: `/photos` to group 1, `/work` to 2, `p1` to 3, `w1` to 4. After group 4 comes group 0, so `p2` goes to 0, `w2` to 1 and `p3` to 2. Each file's 2 data blocks go with its inode.
- (b) `/photos` is a directory, so rule 1 applies. Group 0 holds 1 directory, the root; groups 1 to 4 hold none and have 6 free slots each. They tie, and the lowest-numbered is group 1. `/work` is a directory too. Now groups 0 and 1 hold 1 directory each, and groups 2 to 4 hold none, so it goes to group 2. The files follow rule 2: `p1`, `p2` and `p3` go to group 1 with `/photos`, and `w1` and `w2` go to group 2 with `/work`.
- (c) Next inode, next group: groups 3, 0 and 2, so three groups, and none of them is the group of `/photos`. FFS: one group, group 1, the same as their directory.
- (d) Group 1 holds 1 + 3 = 4 inodes, so 4 of 6 slots. It holds 1 data block for `/photos` and 3 × 2 = 6 for the files: 1 + 6 = 7 of 10 blocks.

Check: 8 things need 8 inodes and 3 × 1 + 5 × 2 = 13 data blocks. Under FFS, group 0 has 1 block, group 1 has 7, and group 2 has 1 + 2 × 2 = 5. That makes 1 + 7 + 5 = 13. Under the naive rule, groups 0, 1 and 2 hold 3 blocks each and groups 3 and 4 hold 2 each, and 3 + 3 + 3 + 2 + 2 = 13.

</details>

### Exercise 7 {#exercise-7}

Each pair below is two files opened one right after the other. Give the distance of each pair, as [Section 3.4](class-1.md#sec-3-4) defines it, and say whether FFS's rule 2 keeps the two files in one group. (a) `code/app/main.c`, then `code/app/util.c`. (b) `code/app/main.c`, then `code/lib/list.c`. (c) `home/ana/docs/cv.txt`, then `home/ben/docs/cv.txt`. ([Section 3.2](class-1.md#sec-3-2) and [Section 3.4](class-1.md#sec-3-4))

<details class="success answer" id="answer-7" markdown="1">
<summary>Answer 7 <span class="hint">click to show</span></summary>

The method is [Section 3.4](class-1.md#sec-3-4)'s: from the deeper of the two files, climb the tree one level at a time until you reach a folder that holds both files, and count the levels. In every pair here both files sit at the same depth, so either file will do. Figure R.6 shows the two trees.

<figure markdown="1">
![Figure R.6. Answer 7. main.c and util.c share app, 1 level up. main.c and list.c share code, 2 levels up. The two cv.txt files share home, 3 levels up.](figs/ans_distance.svg){width=100%}
<figcaption markdown="1">Figure R.6. [Answer 7](#answer-7). main.c and util.c share app, 1 level up. main.c and list.c share code, 2 levels up. The two cv.txt files share home, 3 levels up.</figcaption>
</figure>

- (a) `main.c` and `util.c` are in the same folder, `app`, so the distance is 1. Rule 2 puts both files in the group of `app`, so they share a group.
- (b) From `main.c`, 1 level up is `app`, which does not hold `list.c`. 2 levels up is `code`, which holds both. The distance is 2. The files sit in two directories, `app` and `lib`, and rule 1 tends to put two directories in different groups, so rule 2 does not keep these two files together.
- (c) The names are the same, but the files are not: one is in `home/ana/docs`, the other in `home/ben/docs`. From the first, 1 level up is ana's `docs`, 2 levels up is `ana`, and 3 levels up is `home`, which holds both. The distance is 3. As in (b), the files sit in different directories, so rule 2 does not help.

Check: climbing from the second file of each pair gives the same counts, 1, 2 and 3, because in each pair both files sit at the same depth.

</details>

### Exercise 8 {#exercise-8}

(a) Groups have 30 data blocks each. A file `/movie` of 26 blocks is made in the root directory, whose 1 data block is in group 0. With rule 2 alone, how many of group 0's data blocks are used, and how many are left? (b) Now use the large-file exception with chunks of 6 blocks: the first 6 blocks stay in group 0 with the inode, and each later chunk of 6 goes to the next group. Which groups hold how many blocks of `/movie`, and how many blocks of group 0 stay free? (c) Real FFS with 4 KB blocks keeps a file's first 12 blocks with its inode and puts every further 4 MB chunk in another group. A file holds 20 MB. In how many groups does it lie, and how many times does reading it in order move from one group to another? ([Section 4.1](class-1.md#sec-4-1) and [Section 4.2](class-1.md#sec-4-2))

<details class="success answer" id="answer-8" markdown="1">
<summary>Answer 8 <span class="hint">click to show</span></summary>

The method is [Section 4.1](class-1.md#sec-4-1)'s count for rule 2 alone, and [Section 4.2](class-1.md#sec-4-2)'s chunks. Figure R.7 shows the groups.

<figure markdown="1">
![Figure R.7. Answer 8. Rule 2 alone fills 27 of group 0's 30 blocks. With chunks of 6, groups 0 to 4 hold 6, 6, 6, 6 and 2 blocks. Below: a 20 MB file under real FFS is 48 KB with the inode, then 4 chunks of 4 MB and one of 4,048 KB.](figs/ans_bigfile.svg){width=100%}
<figcaption markdown="1">Figure R.7. [Answer 8](#answer-8). Rule 2 alone fills 27 of group 0's 30 blocks. With chunks of 6, groups 0 to 4 hold 6, 6, 6, 6 and 2 blocks. Below: a 20 MB file under real FFS is 48 KB with the inode, then 4 chunks of 4 MB and one of 4,048 KB.</figcaption>
</figure>

- (a) The root's 1 block and the file's 26 make 1 + 26 = 27 of 30 used, so 30 − 27 = 3 are left for every other file of `/`.
- (b) 26 blocks in chunks of 6: groups 0, 1, 2 and 3 take 6 each, which is 24, and group 4 takes the last 26 − 24 = 2. Group 0 now holds the root's block and one chunk, 1 + 6 = 7, so 30 − 7 = 23 blocks stay free near the root. Check: 6 + 6 + 6 + 6 + 2 = 26.
- (c) 20 MB is 20 × 1,024 = 20,480 KB. The first 12 blocks are 12 × 4 = 48 KB and stay in the inode's group. That leaves 20,480 − 48 = 20,432 KB. A chunk is 4 MB = 4,096 KB, and 20,432 / 4,096 = 4.99, so there are 4 full chunks and a last one of 20,432 − 4 × 4,096 = 20,432 − 16,384 = 4,048 KB. That is 5 chunks in 5 other groups, plus the inode's group: 6 groups. Reading the file in order moves from one group to the next 5 times. Check: 48 + 16,384 + 4,048 = 20,480 KB. In blocks: 20,480 / 4 = 5,120 blocks, 5,120 − 12 = 5,108, and 5,108 / 1,024 = 4.99, the same 5 chunks.

</details>

### Exercise 9 {#exercise-9}

A disk takes 5 ms to position and transfers 200 MB/s. (a) How big must a chunk be for the disk to deliver half of its peak? (b) How big for 90% of the peak, and for 99%? (c) What share of the peak does FFS's 4 MB chunk give on this disk? ([Section 4.3](class-1.md#sec-4-3))

<details class="success answer" id="answer-9" markdown="1">
<summary>Answer 9 <span class="hint">click to show</span></summary>

The method is [Section 4.3](class-1.md#sec-4-3)'s: for a share p of the peak, read p / (1 − p) times as long as you position. First the speed in KB per ms: 200 MB/s = 200 × 1,024 KB in 1,000 ms = 204.8 KB per ms. Figure R.8 shows the three cases on one time line.

<figure markdown="1">
![Figure R.8. Answer 9. Each chunk costs 5 ms of positioning. Half the peak reads 1 MB in 5 ms; a 4 MB chunk reads for 20 ms, 80% of the time; 90% of the peak reads 9 MB in 45 ms.](figs/ans_chunks.svg){width=100%}
<figcaption markdown="1">Figure R.8. [Answer 9](#answer-9). Each chunk costs 5 ms of positioning. Half the peak reads 1 MB in 5 ms; a 4 MB chunk reads for 20 ms, 80% of the time; 90% of the peak reads 9 MB in 45 ms.</figcaption>
</figure>

- (a) Half the peak: 0.5 / 0.5 = 1, so read as long as you position, 5 ms. That is 5 × 204.8 = 1,024 KB = 1 MB. Check: 200 MB/s × 0.005 s = 1 MB.
- (b) 90%: 0.9 / 0.1 = 9, so read 9 × 5 = 45 ms, which is 9 × 1 MB = 9 MB (9,216 KB). Check: 45 / (5 + 45) = 45 / 50 = 0.9. 99%: 0.99 / 0.01 = 99, so read 99 × 5 = 495 ms, which is 99 MB. Check: 495 / 500 = 0.99.
- (c) 4 MB is 4,096 KB, and 4,096 / 204.8 = 20 ms of reading per 5 ms of positioning. The share is 20 / (5 + 20) = 20 / 25 = 80%. Check with the rule: reading is 20 / 5 = 4 times the positioning, and p / (1 − p) = 4 means p = 4 × (1 − p) = 4 − 4p, so 5p = 4 and p = 4 / 5 = 0.8. On the model disk of [Section 4.3](class-1.md#sec-4-3) the same chunk gave about 83%. This disk positions faster, but it also reads twice as fast, so the chunk's reading time halves (40 ms to 20 ms) while the positioning shrinks less (8 ms to 5 ms).

</details>

### Exercise 10 {#exercise-10}

In your own words: FFS spreads directories over the groups, but keeps each file in its directory's group. Why does it do both, and which kind of file use do the two rules not help? ([Section 3.2](class-1.md#sec-3-2), [Section 3.3](class-1.md#sec-3-3) and [Section 3.4](class-1.md#sec-3-4))

<details class="success answer" id="answer-10" markdown="1">
<summary>Answer 10 <span class="hint">click to show</span></summary>

FFS wants two things at once. Files of one folder are often used together, like the source files a compiler reads one after another, so they should be near each other. That is rule 2: a file goes to its directory's group, and a whole folder ends up in one group, a short trip apart. But a group has room for only so many files. If directories crowded into one group, their files would follow and fill it, and the rest would spill far away. So rule 1 spreads the directories over the groups, and each directory gets room around it for its own files. In the words of the mantra, related things stay together, and unrelated things stay apart, so they do not compete for the same space. The two rules do not help files that are used together but sit in different directories: a pair at distance 2 or more, such as a source file in `src` and its compiled file in `obj` under one folder. Rule 1 tends to put those two directories in different groups, so going from one file to the other still costs a long trip. In the SEER traces, about 25% of opens were at distance 2.

</details>

### Exercise 11 {#exercise-11}

The capture `c1_inode_group.out`, printed below without its platform line, was made later than the others, to show where each inode sits. It ran on a different computer, the one at hand when it was made, an Ubuntu 22.04 virtual machine ([Section 0.5](index.md#sec-0-5)), on a 1 GB ext2 disk built by the same commands as the disk of [Section 2.4](class-1.md#sec-2-4): 4 KB blocks, 8 groups of 32,768 blocks, and 8,192 inodes per group. Part (d) checks that the two computers made the same layout. The first command, `dumpe2fs -h`, prints only the superblock's lines, not the groups. The `|` (a pipe) sends what it prints into `grep`, which keeps only the line about inodes per group. `debugfs` is a tool that reads an ext2 disk image directly; `-R` hands it one request to carry out. Its request `imap <N>` asks where inode N is kept: in which group, in which block, and at which offset, which means how many bytes into the block (the offset is written in a notation this exercise does not need). (a) For each inode the capture asks about, compute its group with the rule of [Section 3.5](class-1.md#sec-3-5), and compare with the capture. (b) Use inode 8192 to show why the rule must subtract 1. (c) Inodes 1 and 2 both sit in block 67, and inode 8192 sits in block 578. Explain both from group 0's inode table in [Section 2.4](class-1.md#sec-2-4) (blocks 67 to 578, inodes of 256 bytes). (d) Inode 8193 sits in block 32835, and inode 16385 in block 65538. Which blocks of [Section 2.4](class-1.md#sec-2-4)'s listing are these? (e) Why does the capture stop at inode 65536? ([Section 2.4](class-1.md#sec-2-4) and [Section 3.5](class-1.md#sec-3-5))

The capture for [Exercise 11](#exercise-11), `c1_inode_group.out`:

```text
$ dumpe2fs -h g.img | grep "Inodes per group"
Inodes per group:         8192
$ debugfs -R "imap <1>" g.img
Inode 1 is part of block group 0
	located at block 67, offset 0x0000
$ debugfs -R "imap <2>" g.img
Inode 2 is part of block group 0
	located at block 67, offset 0x0100
$ debugfs -R "imap <8192>" g.img
Inode 8192 is part of block group 0
	located at block 578, offset 0x0f00
$ debugfs -R "imap <8193>" g.img
Inode 8193 is part of block group 1
	located at block 32835, offset 0x0000
$ debugfs -R "imap <16384>" g.img
Inode 16384 is part of block group 1
	located at block 33346, offset 0x0f00
$ debugfs -R "imap <16385>" g.img
Inode 16385 is part of block group 2
	located at block 65538, offset 0x0000
$ debugfs -R "imap <65536>" g.img
Inode 65536 is part of block group 7
	located at block 229954, offset 0x0f00
```

<details class="success answer" id="answer-11" markdown="1">
<summary>Answer 11 <span class="hint">click to show</span></summary>

The method is [Section 3.5](class-1.md#sec-3-5)'s rule, group = (inode number − 1) / 8,192 rounded down, with [Section 2.4](class-1.md#sec-2-4)'s inode tables. Figure R.9 places the seven inodes on the eight groups.

<figure markdown="1">
![Figure R.9. Answer 11. Inode numbers 1 to 65,536 in 8 groups of 8,192, with the seven inodes of the capture marked. Below: group 0's inode table, 16 inodes in each block, from inodes 1 to 16 in block 67 to inodes 8,177 to 8,192 in block 578.](figs/ans_inodegroups.svg){width=100%}
<figcaption markdown="1">Figure R.9. [Answer 11](#answer-11). Inode numbers 1 to 65,536 in 8 groups of 8,192, with the seven inodes of the capture marked. Below: group 0's inode table, 16 inodes in each block, from inodes 1 to 16 in block 67 to inodes 8,177 to 8,192 in block 578.</figcaption>
</figure>

- (a) Inode 1: 0 / 8,192 = 0, group 0. Inode 2: 1 / 8,192 = 0.0001, rounded down 0. Inode 8192: 8,191 / 8,192 = 0.9999, rounded down 0. Inode 8193: 8,192 / 8,192 = 1, group 1. Inode 16384: 16,383 / 8,192 = 1.9999, so 1. Inode 16385: 16,384 / 8,192 = 2, group 2. Inode 65536: 65,535 / 8,192 = 7.9999, so 7. All seven agree with the capture's "is part of block group" lines. Check the other way: the first inode of group g is 8,192 × g + 1, so group 1 starts at 8,193 and group 2 at 16,385, and each of the seven inodes lies in the range of the group it was given.
- (b) Without the − 1, inode 8192 would give 8,192 / 8,192 = 1, group 1. The capture says group 0. Inode numbers start at 1, so group 0 holds inodes 1 to 8,192, and 8,192 is its last one, not the first of group 1.
- (c) An inode is 256 bytes and a block is 4,096 bytes, so each block holds 4,096 / 256 = 16 inodes. Block 67, the first block of the table, holds inodes 1 to 16, which is why inodes 1 and 2 are both there. Inode 8192 is place 8,191 in its group, counting from 0, and 8,191 / 16 = 511.9, rounded down 511, so it is 511 blocks into the table: 67 + 511 = 578, the table's last block. Check: the table has 578 − 67 + 1 = 512 blocks, and 512 × 16 = 8,192 inodes, so the group's last inode must sit in the table's last block.
- (d) They are the first blocks of the inode tables of group 1 (blocks 32835 to 33346) and group 2 (blocks 65538 to 66049). The first inode of each group sits in the first block of its group's table. Check from where the groups start. Group 1 starts at block 1 × 32,768 = 32,768. It holds a superblock copy, so its table starts 67 blocks in, at 32,768 + 67 = 32,835. Group 2 starts at 2 × 32,768 = 65,536. It holds no copy, so its table starts 2 blocks in, at 65,536 + 2 = 65,538. In the same way inode 16384, the last of group 1, sits in block 33346, the last block of group 1's table.
- (e) The disk has 8 groups of 8,192 inodes, 8 × 8,192 = 65,536 in all, numbered 1 to 65,536. So inode 65536 is the very last one, in group 7, the last group. Check: group 7 starts at block 7 × 32,768 = 229,376. It holds a superblock copy, so its table starts at 229,376 + 67 = 229,443 and ends 511 blocks later, at 229,954. That is the block the capture gives for inode 65536.

The blocks in this capture, 67, 578, 32835, 33346 and 65538, are the same as in [Section 2.4](class-1.md#sec-2-4)'s listing, which was made on another computer. The same commands made the same layout.

</details>

### Exercise 12 {#exercise-12}

After it has built a journal that writes every block twice, the textbook asks: "Can you figure out a way to retain consistency without writing data twice?" (Section 42.3) Answer it for the append of [Chapter 5](class-2.md#chapter-5), where `diary.txt` gets a second block, block 4. Say which blocks go into the journal, when the new data is written, why that order is safe, and how many block writes the append then takes. ([Section 8.1](class-2.md#sec-8-1), [Section 8.2](class-2.md#sec-8-2) and [Section 8.3](class-2.md#sec-8-3))

<details class="success answer" id="answer-12" markdown="1">
<summary>Answer 12 <span class="hint">click to show</span></summary>

[Exercise 12](#exercise-12) asks for a way to keep the file system consistent without writing the data twice. The answer is ordered journaling, also called metadata journaling: put only the metadata (the inodes, bitmaps and directories) into the journal, and write the new data home, once, before the commit. Figure R.10 compares the writes for the append, where `diary.txt` (inode 6) gets its second block, block 4.

<figure markdown="1">
![Figure R.10. Answer 12. Top: data journaling writes 5 journal blocks and then 3 home blocks, 8 writes, and the new data twice. Bottom: ordered journaling writes the new data home first, then TxB, the new inode and the new bitmap into the journal, and TxE only after all of them are on the disk (dashed line); then the 2 metadata blocks go home: 7 writes, the data once.](figs/ans_c2_ordered.svg){width=100%}
<figcaption markdown="1">Figure R.10. [Answer 12](#answer-12). Top: data journaling writes 5 journal blocks and then 3 home blocks, 8 writes, and the new data twice. Bottom: ordered journaling writes the new data home first, then TxB, the new inode and the new bitmap into the journal, and TxE only after all of them are on the disk (dashed line); then the 2 metadata blocks go home: 7 writes, the data once.</figcaption>
</figure>

- **Leave the data out.** With data journaling, the transaction holds TxB, the new inode, the new bitmap, the new data and TxE, 5 journal blocks, and then the 3 blocks go home: 5 + 3 = 8 writes, and the new data is written twice. Without the data, the journal holds 4 blocks: TxB, the new inode, the new bitmap and TxE.
- **The order is the hard part.** Suppose the data is written after the commit. A crash after TxE but before block 4 gets the new data is replayed: the new inode and the new bitmap go home, inode 6 points at block 4, and block 4 still holds old bytes. The inode and the bitmap agree, so even fsck finds nothing, and the file reads garbage. Block 4 is not in the journal, so replay cannot fix it.
- **So write the data first.** The steps are: 1, the new data into block 4; 2, TxB, the new inode and the new bitmap into the journal; 3, TxE, only after steps 1 and 2 are both on the disk; 4, the new inode and the new bitmap home; 5, later, free the transaction. This follows the rule "write the pointed-to object before the object that points to it" (Section 42.3): block 4 is pointed to, and the new inode points to it.
- **Why it is safe.** A crash before TxE lands is skipped by recovery. Block 4 may already hold the new data, but no inode points to it and its bit is still 0, so the append is lost and nothing is broken. A crash after TxE lands is replayed, and by then block 4 already holds the new data, so the replayed pointer never meets garbage.
- **The count.** 1 data write + 4 journal blocks + 2 checkpoint writes = 7, against 8. Check: 8 − 7 = 1, exactly the journal's copy of the new data. For a big copy the saving is large: the 400 MB video of [Section 8.1](class-2.md#sec-8-1) is 400 × 1,024 / 4 = 102,400 data blocks, and ordered journaling writes each of them once instead of twice.

</details>

### Exercise 13 {#exercise-13}

Of the journal, the textbook asks: "If we keep adding transactions to it [...], it will soon fill. What do you think happens then?" (Section 42.3) Answer it, and say what the file system must do so that the journal never stays full. ([Section 7.12](class-2.md#sec-7-12))

<details class="success answer" id="answer-13" markdown="1">
<summary>Answer 13 <span class="hint">click to show</span></summary>

[Exercise 13](#exercise-13) asks what happens when the journal fills. The journal is a fixed region of the disk, set apart when the file system is made, and it never grows. If transactions only ever pile up, a new transaction finds no room. It cannot be written into the journal, so its TxE can never be written, so it can never commit. Every change to the file system goes through a transaction, so the file system can no longer change anything: no new file, no append, no rename. There is a second cost on the way to full. After a crash, recovery replays every committed transaction still in the journal, so the fuller the journal, the longer the start after a crash. Figure R.11 shows a small journal filling, then being reused.

<figure markdown="1">
![Figure R.11. Answer 13. A journal of 31 blocks: the journal superblock, and 30 blocks that hold 5 transactions of 6 blocks. Top: full, so Tx6 cannot be written and cannot commit. Bottom: Tx1 and Tx2 were checkpointed and freed, so Tx6 is written at the start of the journal again, and the journal superblock records Tx3 as the oldest transaction that still counts.](figs/ans_c2_fulljournal.svg){width=100%}
<figcaption markdown="1">Figure R.11. [Answer 13](#answer-13). A journal of 31 blocks: the journal superblock, and 30 blocks that hold 5 transactions of 6 blocks. Top: full, so Tx6 cannot be written and cannot commit. Bottom: Tx1 and Tx2 were checkpointed and freed, so Tx6 is written at the start of the journal again, and the journal superblock records Tx3 as the oldest transaction that still counts.</figcaption>
</figure>

The fix rests on one fact: once a transaction is checkpointed, all its blocks are at home, so a crash no longer needs its copy in the journal. So the protocol gets a fourth step, free: some time after the checkpoint, the file system updates the journal superblock, the journal's own first block, so that it no longer counts that transaction. Its blocks become free space, and the journal is used in a circle: after the last block, writing goes on at the first, over freed transactions. If the journal is full and the oldest transactions are not yet checkpointed, the file system checkpoints them first, then frees them, and the new transaction waits until then ([Section 7.12](class-2.md#sec-7-12)).

Here is a small example. Take a journal of 31 blocks. Its first block is the journal superblock, and the other 30 hold transactions, as in [Section 7.12](class-2.md#sec-7-12). With transactions of 6 blocks each (TxB, 4 changed blocks and TxE), it holds 30 / 6 = 5 transactions. Check: 1 + 5 × 6 = 31. When Tx1 and Tx2 are freed, 2 × 6 = 12 blocks come back, room for 12 / 6 = 2 new transactions, Tx6 and Tx7. Check: Tx3 to Tx5 still count and take 3 × 6 = 18 blocks, and 18 + 12 = 30.

</details>

### Exercise 14 {#exercise-14}

A model disk is built like the one of [Section 5.2](class-2.md#sec-5-2): an inode bitmap of 10 bits, a data bitmap of 10 bits, 10 inodes and 10 data blocks, numbered from 0. It holds one file, `todo.txt`, which is inode 8. The file has 2 blocks, in data blocks 0 and 1, so inode 8 says size 2 and points to blocks 0 and 1, and the data bitmap reads `1100000000` (bits 0 to 9 from the left). A program appends one block to `todo.txt`, and the file system picks block 2, the first free block. (a) List the three writes, and write the new data bitmap as 10 bits. How many combinations of the three can a crash leave, and how many of them are partial? (b) A crash leaves only the new bitmap and the new data on the disk. Which blocks does inode 8 name, which bits are 1, and what does block 2 hold? Is the file system consistent, and what does the user see? What would fsck do, and what is left after it? (c) The same questions for a crash that leaves only the new inode. (d) Which subset of the three writes leaves a file that reads garbage while fsck finds nothing to repair? ([Section 5.2](class-2.md#sec-5-2), [Section 5.3](class-2.md#sec-5-3), [Section 5.4](class-2.md#sec-5-4) and [Section 6.2](class-2.md#sec-6-2))

<details class="success answer" id="answer-14" markdown="1">
<summary>Answer 14 <span class="hint">click to show</span></summary>

[Exercise 14](#exercise-14) uses the method of [Section 5.2](class-2.md#sec-5-2) to list the writes, Sections [5.3](class-2.md#sec-5-3) and [5.4](class-2.md#sec-5-4) to read each crash, and [Section 6.2](class-2.md#sec-6-2)'s rule for fsck: build the data bitmap from the inodes, and keep it. Figure R.12 draws the disk before and after, and the two crashes.

<figure markdown="1">
![Figure R.12. Answer 14. The model disk with todo.txt (inode 8) before and after appending block 2, and two crashes. Crash (b): only the new bitmap and the new data landed: bit 2 is 1 but inode 8 does not name block 2, a leak; fsck clears bit 2. Crash (c): only the new inode landed: inode 8 names block 2 but bit 2 is 0, and block 2 holds old bytes; fsck sets bit 2, and the garbage stays.](figs/ans_c2_append3.svg){width=100%}
<figcaption markdown="1">Figure R.12. [Answer 14](#answer-14). The model disk with todo.txt (inode 8) before and after appending block 2, and two crashes. Crash (b): only the new bitmap and the new data landed: bit 2 is 1 but inode 8 does not name block 2, a leak; fsck clears bit 2. Crash (c): only the new inode landed: inode 8 names block 2 but bit 2 is 0, and block 2 holds old bytes; fsck sets bit 2, and the garbage stays.</figcaption>
</figure>

- (a) The three writes: the new inode, inode 8 with a third pointer, to block 2, and a size of 3 blocks; the new bitmap, the data bitmap with bit 2 set, `1110000000`; the new data, block 2 holding the appended bytes. The inode bitmap does not change, because no new file is made. Check: after the append, inode 8 names {0, 1, 2}, the 1 bits are {0, 1, 2}, and the size, 3 blocks, equals the number of 1 bits, 3. Each write either lands or not, so a crash can leave 2 × 2 × 2 = 8 combinations. Two are whole (none of the three, all three), so 8 − 2 = 6 are partial.
- (b) Only the new bitmap and the new data. Inode 8 is the old one: it names {0, 1}, size 2. The 1 bits are {0, 1, 2}. Block 2 holds the new data. The inode and the bitmap disagree about block 2, so the file system is inconsistent. Check by counting: size 2, but three 1 bits. Block 2 is marked in use and holds real data, but no inode points to it: a space leak, and for the user the append is lost. fsck reads inode 8, the only inode in use, and builds the bitmap it implies, `1100000000`. The disk's bitmap, `1110000000`, differs in bit 2. The inodes win, so fsck clears bit 2. After it, the file system is consistent, the leak is gone, and `todo.txt` is as it was before the append.
- (c) Only the new inode. Inode 8 names {0, 1, 2}, size 3. The 1 bits are {0, 1}. Block 2 still holds old bytes. The two disagree about block 2, so the file system is inconsistent (size 3, two 1 bits). A program that reads `todo.txt` gets its two old blocks and then garbage, and since the bitmap calls block 2 free, the next new file could be given block 2 and overwrite it. fsck builds `1110000000` from inode 8, which differs from the disk's `1100000000` in bit 2, so it sets bit 2. After it, the file system is consistent, but block 2 still holds old bytes: fsck never looks at a file's data, so the garbage stays.
- (d) The new inode and the new bitmap, without the new data. Inode 8 names {0, 1, 2} and the 1 bits are {0, 1, 2}, so every check fsck makes passes, yet block 2 holds old bytes. Check: of the 6 partial combinations, this is the only one in which the inode and the bitmap both changed, so it is the only partial one they agree on while block 2 was never written.

</details>

### Exercise 15 {#exercise-15}

The lines of `c2_journal.out` printed below are the journal of `crash.img`, the copy of the disk taken as a power cut, and the layout lines from the end of the same capture. [Section 8.4](class-2.md#sec-8-4) found the file's data in block 2065. (a) What does the first line say, and which block of the journal does it come from? (b) How many journal blocks did transaction 2 use? Which one plays the part of TxB, and which the part of TxE? (c) For each of journal blocks 2 to 7, name the home block and the record it holds. (d) What does the line about block 9 tell? (e) Is block 2065 among the logged blocks? What does that say about the mode ext4 ran in? (f) Suppose the copy had been taken a moment earlier, after journal block 7 was written and before journal block 8 was. What would mounting the copy do, and would `notes.txt` exist afterwards? ([Section 7.6](class-2.md#sec-7-6), [Section 7.11](class-2.md#sec-7-11), [Section 7.12](class-2.md#sec-7-12) and [Section 8.4](class-2.md#sec-8-4))

The capture for [Exercise 15](#exercise-15), `c2_journal.out`, lines 11 to 21 and 32 to 38:

```text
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
...
$ dumpe2fs crash.img   (group 0: which block is which)
  Primary superblock at 0, Group descriptors at 1-1
  Block bitmap at 9 (+9)
  Inode bitmap at 25 (+25)
  Inode table at 41-1064 (+41)
$ debugfs -R "blocks /" crash.img   (the block of the root directory)
10 
```

<details class="success answer" id="answer-15" markdown="1">
<summary>Answer 15 <span class="hint">click to show</span></summary>

[Exercise 15](#exercise-15) reads the journal the way [Section 7.11](class-2.md#sec-7-11) did, and the homes from the layout lines, as [Section 8.4](class-2.md#sec-8-4) did. Figure R.13 draws the journal blocks and where each copy goes home.

<figure markdown="1">
![Figure R.13. Answer 15. The journal of crash.img: block 0 the journal superblock, block 1 the descriptor block (like TxB), blocks 2 to 7 copies of six metadata blocks, block 8 the commit block (like TxE), block 9 no magic number. Each copy goes home to the FS block shown. The file's data block, 2065, is not in the journal: it was already home; the mount line says the mode was ordered.](figs/ans_c2_logdump.svg){width=100%}
<figcaption markdown="1">Figure R.13. [Answer 15](#answer-15). The journal of crash.img: block 0 the journal superblock, block 1 the descriptor block (like TxB), blocks 2 to 7 copies of six metadata blocks, block 8 the commit block (like TxE), block 9 no magic number. Each copy goes home to the FS block shown. The file's data block, 2065, is not in the journal: it was already home; the mount line says the mode was ordered.</figcaption>
</figure>

- (a) `Journal starts at block 1, transaction 2` comes from the journal superblock, the journal's own first block, journal block 0. It records the oldest transaction that still counts: it starts at journal block 1, and its number is 2.
- (b) Transaction 2 used journal blocks 1 to 8, which is 8 − 1 + 1 = 8 blocks. Journal block 1 is the descriptor block, the TxB of ext4: it lists the FS blocks that follow. Journal block 8 is the commit block, the TxE of ext4: once it is on the disk, the transaction is committed. Check: 1 descriptor + 6 copies + 1 commit = 8.
- (c) From the layout lines: block 0 is the superblock, block 1 the group descriptors, block 9 the block bitmap, block 25 the inode bitmap, blocks 41 to 1064 the inode table, and block 10 the root directory. So journal block 2 holds a copy of FS block 25, the inode bitmap; journal block 3 of FS block 1, the group descriptors; journal block 4 of FS block 41, the first block of the inode table, which holds the new file's inode; journal block 5 of FS block 10, the root directory's block, which gets the name `notes.txt`; journal block 6 of FS block 0, the superblock; journal block 7 of FS block 9, the block bitmap. Check: six lines, six different homes, and each home appears once in the layout.
- (d) Every block the journal writes for itself starts with a fixed value, the magic number. Block 9 does not, so it holds nothing the journal wrote. logdump stops there: transaction 2 is the only one in the journal.
- (e) No. All six logged blocks are metadata, and the data block 2065 is not among them. So ext4 did not journal the data: that rules out data journaling. It cannot tell ordered mode from writeback, since both log only metadata. The mount line settles it: ext4 said it mounted "with ordered data mode" ([Section 8.4](class-2.md#sec-8-4)), the mode that writes the data home before the commit. And [Section 8.4](class-2.md#sec-8-4) found that in the copy taken before any replay, block 2065 already held `hello`: the data was home, not in the journal.
- (f) Without journal block 8 there is no commit block, so transaction 2 never committed. Mounting the copy would skip it and copy nothing home. The root directory's home block, FS block 10, would still list only `.`, `..` and `lost+found`, so `notes.txt` would not exist. In ordered mode block 2065 may already hold `hello`, but no inode points to it and its bit in the block bitmap at home is still 0: the case "only the new data" of [Section 5.3](class-2.md#sec-5-3). The file system is consistent, and the new file is lost.

</details>

### Exercise 16 {#exercise-16}

A program moves the file `bill.pdf` from the folder `inbox` to the folder `done`. The file's own inode and data do not change, but four blocks must: the data block of `inbox`, which loses the name `bill.pdf`; the data block of `done`, which gains it; the inode of `done`, whose size grows by one entry; and the inode of `inbox`, which records when the folder last changed. (Say the two inodes sit in different inode blocks.) The file system journals the move as transaction 41, with the four-step protocol of [Section 7.4](class-2.md#sec-7-4). (a) Which blocks does the transaction put into the journal, in order, and how many block writes does the move take in all, journal and homes? (b) Make the table of [Section 7.5](class-2.md#sec-7-5) for this move: for moments 1 to 5, say what is on the disk and what a crash at that moment leaves after recovery, as "the old folders" (`bill.pdf` in `inbox`) or "the new folders" (`bill.pdf` in `done`). At moment 4, take the block and the inode of `done` as home, and those of `inbox` not yet. (c) At moment 4, what do the homes alone show, and which check of fsck would object? ([Section 6.2](class-2.md#sec-6-2), [Section 7.4](class-2.md#sec-7-4) and [Section 7.5](class-2.md#sec-7-5))

<details class="success answer" id="answer-16" markdown="1">
<summary>Answer 16 <span class="hint">click to show</span></summary>

[Exercise 16](#exercise-16) makes the table of [Section 7.5](class-2.md#sec-7-5) for a move between folders. The key fact is the same: TxE is the one dividing instant. Figure R.14 draws the five moments.

<figure markdown="1">
![Figure R.14. Answer 16. Moving bill.pdf from inbox to done as transaction 41: 6 journal blocks and 4 homes, at five moments. Before TxE lands (moments 1 and 2), a crash leaves the old folders; from the moment TxE lands (3 to 5), it leaves the new folders. At moment 4 the homes alone list bill.pdf in both folders.](figs/ans_c2_rename.svg){width=100%}
<figcaption markdown="1">Figure R.14. [Answer 16](#answer-16). Moving bill.pdf from inbox to done as transaction 41: 6 journal blocks and 4 homes, at five moments. Before TxE lands (moments 1 and 2), a crash leaves the old folders; from the moment TxE lands (3 to 5), it leaves the new folders. At moment 4 the homes alone list bill.pdf in both folders.</figcaption>
</figure>

- (a) The journal gets TxB (number 41, with the four homes), the new block of `inbox`, the new block of `done`, the new inode of `done`, the new inode of `inbox`, and TxE (number 41): 1 + 4 + 1 = 6 journal blocks. The checkpoint then writes the 4 blocks home. In all, 6 + 4 = 10 block writes. Check: each of the 4 blocks is written twice, 4 × 2 = 8, and the two marks add 2: 8 + 2 = 10.
- (b) The five moments:

| moment | what is on the disk | crash now → after recovery |
|---|---|---|
| 1. journal write sent | some of TxB and the 4 blocks in the journal, in any mix; no TxE; homes old | no TxE, so skipped → the old folders |
| 2. journal write confirmed | TxB and the 4 blocks in the journal; no TxE; homes old | no TxE, so skipped → the old folders (the move is lost, nothing is broken) |
| 3. TxE written (commit) | the whole transaction in the journal; homes old | committed, so replayed → the new folders |
| 4. checkpoint under way | the whole transaction in the journal; the block and the inode of `done` home, those of `inbox` old | committed, so all 4 replayed, 2 of them a second time → the new folders |
| 5. free | homes new; transaction 41 marked done | nothing to replay → the new folders |

A crash while TxE is being written adds no case: TxE is one sector, so it is whole (as at moment 3) or missing (as at moment 2). Check the last column: old, old, new, new, new. Every crash ends in one clean picture.
- (c) At moment 4 the homes alone show `bill.pdf` in both folders: `done`'s new block lists it, and `inbox`'s old block still does. So two names lead to the file's inode, while its link count, which did not change, says 1. fsck's link check ([Section 6.2](class-2.md#sec-6-2)) would count 2 names and set the count to 2. That leaves the file in two folders, which is not what the program asked for. The journal does better: transaction 41 is committed, so recovery copies all 4 blocks home, `inbox`'s block loses the name, and the move is finished.

</details>

### Exercise 17 {#exercise-17}

A journal holds 32 MB, in blocks of 4 KB. Each transaction takes 5 journal blocks, like the append of [Section 7.2](class-2.md#sec-7-2). (a) How many blocks does the journal have, and how many transactions fit before it is full? How many blocks are left over? (b) The journal is full, and a new transaction is waiting. What must happen before it can be written? (c) After the 4 oldest transactions are freed, how many new transactions fit? (d) In ext4 the journal's first block is the journal superblock. Does setting that block aside change the answer to (a)? ([Section 7.11](class-2.md#sec-7-11) and [Section 7.12](class-2.md#sec-7-12))

<details class="success answer" id="answer-17" markdown="1">
<summary>Answer 17 <span class="hint">click to show</span></summary>

[Exercise 17](#exercise-17) uses [Section 7.12](class-2.md#sec-7-12)'s count: the journal's blocks divided by the blocks of one transaction, rounded down. Figure R.15 draws the journal full, then reused.

<figure markdown="1">
![Figure R.15. Answer 17. A journal of 32 MB in 4 KB blocks has 8,192 blocks (drawn as in part (a), before the journal superblock is set aside): 1,638 transactions of 5 blocks take 8,190, and 2 blocks are left, too few for another. When the 4 oldest are checkpointed and freed, 20 blocks come back, room for 4 new transactions at the start. Not to scale.](figs/ans_c2_journal32.svg){width=100%}
<figcaption markdown="1">Figure R.15. [Answer 17](#answer-17). A journal of 32 MB in 4 KB blocks has 8,192 blocks (drawn as in part (a), before the journal superblock is set aside): 1,638 transactions of 5 blocks take 8,190, and 2 blocks are left, too few for another. When the 4 oldest are checkpointed and freed, 20 blocks come back, room for 4 new transactions at the start. Not to scale.</figcaption>
</figure>

- (a) 32 MB is 32 × 1,024 = 32,768 KB, and 32,768 / 4 = 8,192 blocks. 8,192 / 5 = 1,638.4, so 1,638 whole transactions fit. They take 1,638 × 5 = 8,190 blocks, and 8,192 − 8,190 = 2 blocks are left, too few for a transaction of 5. Check: 1,639 × 5 = 8,195, more than 8,192.
- (b) The new transaction cannot be written, so it cannot commit, and it must wait. The file system must give space back: it checkpoints the oldest transactions, if their blocks are not yet home, and then frees them by updating the journal superblock so that it no longer counts them. Then the new transaction is written after the newest one, going round to the start of the journal, over the freed space.
- (c) Freeing 4 transactions gives back 4 × 5 = 20 blocks, room for 20 / 5 = 4 new transactions. Check: 1,638 − 4 = 1,634 transactions still count, taking 1,634 × 5 = 8,170 blocks, and 8,170 + 20 + 2 = 8,192. (This counts whole free places, as [Section 7.12](class-2.md#sec-7-12) does; the 2 left-over blocks stay unused here.)
- (d) No. [Section 7.12](class-2.md#sec-7-12) counts the same way: the journal superblock is one of the journal's own blocks, and only the others hold transactions. With one block set aside, 8,191 / 5 = 1,638.2, still 1,638 whole transactions, now with 8,191 − 8,190 = 1 block left over.

</details>

### Exercise 18 {#exercise-18}

A program copies a 600 MB file onto the model disk of [Section 4.3](class-1.md#sec-4-3) (100 MB/s; a positioning costs 8 ms). (a) How long does writing it once take? (b) How long with data journaling, and at what speed does the program see its 600 MB stored? (c) Suppose the arm switches between the journal and the file's home blocks after every 4 MB, two switches for each piece (to the home blocks and back to the journal). How long does the copy take now, and at what speed? (d) With ordered journaling the data is written once, and only the metadata goes through the journal. Count the metadata as [Section 8.1](class-2.md#sec-8-1) does: 1 inode block, one bitmap block for every 32,768 data blocks, and one indirect block for every 1,024 data blocks. About how long does the copy take? ([Section 8.1](class-2.md#sec-8-1) and [Section 8.3](class-2.md#sec-8-3))

<details class="success answer" id="answer-18" markdown="1">
<summary>Answer 18 <span class="hint">click to show</span></summary>

[Exercise 18](#exercise-18) uses [Section 8.1](class-2.md#sec-8-1)'s method on the model disk of [Section 4.3](class-1.md#sec-4-3): time = megabytes / 100 MB/s, plus 8 ms for each switch of the arm. Figure R.16 draws the four cases to scale.

<figure markdown="1">
![Figure R.16. Answer 18. Copying 600 MB at 100 MB/s, to scale. Written once: 6 s. Data journaling: 6 s into the journal and 6 s home, 12 s. With 300 switches of the arm: 14.4 s. Ordered journaling: 6 s of data plus about 0.012 s of metadata, a sliver too thin to see.](figs/ans_c2_copy600.svg){width=100%}
<figcaption markdown="1">Figure R.16. [Answer 18](#answer-18). Copying 600 MB at 100 MB/s, to scale. Written once: 6 s. Data journaling: 6 s into the journal and 6 s home, 12 s. With 300 switches of the arm: 14.4 s. Ordered journaling: 6 s of data plus about 0.012 s of metadata, a sliver too thin to see.</figcaption>
</figure>

- (a) 600 / 100 = 6 s. That is the peak.
- (b) Data journaling writes 600 MB into the journal and 600 MB home: 1,200 MB, and 1,200 / 100 = 12 s. The program sees 600 MB stored in 12 s: 600 / 12 = 50 MB/s, half the peak. Check: each byte is written twice, so the speed halves: 100 / 2 = 50.
- (c) 600 / 4 = 150 pieces, with 2 switches each: 300 switches. 300 × 8 ms = 2,400 ms = 2.4 s. The copy takes 12 + 2.4 = 14.4 s, and 600 / 14.4 ≈ 41.7 MB/s. Check: 41.7 × 14.4 ≈ 600 MB.
- (d) The data is 600 × 1,024 / 4 = 153,600 blocks, written once: 6 s. The metadata is 1 inode block, 153,600 / 32,768 ≈ 4.7, which is 4 full bitmap blocks and part of a fifth, so 5 bitmap blocks, and 153,600 / 1,024 = 150 indirect blocks: 1 + 5 + 150 = 156 blocks. Each goes into the journal and then home: 2 × 156 = 312 writes, which is 312 × 4 = 1,248 KB, about 1.2 MB, and 1.2 / 100 = 0.012 s. So the copy takes about 6.01 s, close to the peak, plus a few short trips of the arm to the journal. Check: the difference from (b) is about 12 − 6 = 6 s, the time of writing the 600 MB of data a second time.

</details>

### Exercise 19 {#exercise-19}

Here are four ways to carry out the append of [Chapter 5](class-2.md#chapter-5) (`diary.txt` gets its second block, block 4) with only the metadata in the journal. "Wait" means that the file system sends nothing more until the disk reports the writes before it finished. (a) Write the new data into block 4; wait. Write TxB, the new inode and the new bitmap into the journal; wait. Write TxE; wait. Checkpoint, then free. (b) Send TxB, the new inode and the new bitmap to the journal and the new data to block 4, all together; wait for all four. Write TxE; wait. Checkpoint, then free. (c) Write TxB, the new inode and the new bitmap into the journal; wait. Write TxE; wait. Write the new data into block 4. Checkpoint, then free. (d) Send the new data to block 4. Write TxB, the new inode and the new bitmap into the journal and wait for those three only. Write TxE; wait. Checkpoint, then free. Which of the four are safe, and which break the rule that the data must be on the disk before the commit? For each unsafe one, say when a crash does harm and what recovery leaves. ([Section 7.3](class-2.md#sec-7-3), [Section 8.2](class-2.md#sec-8-2) and [Section 8.3](class-2.md#sec-8-3))

<details class="success answer" id="answer-19" markdown="1">
<summary>Answer 19 <span class="hint">click to show</span></summary>

[Exercise 19](#exercise-19) tests each way against the rule of [Section 8.3](class-2.md#sec-8-3): TxE may be sent only after the new data and the journal's metadata blocks are all on the disk. Sending a write is not enough; the disk may finish what it was sent in any order ([Section 7.3](class-2.md#sec-7-3)). Only the wait for the disk's report makes a write certain. Figure R.17 draws the four ways on a time line.

<figure markdown="1">
![Figure R.17. Answer 19. The four ways on a time line, with each wait for the disk as a dashed line. (a) and (b) are safe: the data is confirmed on the disk before TxE is sent. (c) writes the data after TxE, and (d) sends the data but never waits for it; in both, a crash after TxE lands and before the data does (red mark) leaves inode 6 pointing at block 4's old bytes.](figs/ans_c2_orders.svg){width=100%}
<figcaption markdown="1">Figure R.17. [Answer 19](#answer-19). The four ways on a time line, with each wait for the disk as a dashed line. (a) and (b) are safe: the data is confirmed on the disk before TxE is sent. (c) writes the data after TxE, and (d) sends the data but never waits for it; in both, a crash after TxE lands and before the data does (red mark) leaves inode 6 pointing at block 4's old bytes.</figcaption>
</figure>

- (a) Safe. This is ordered journaling exactly: the data is confirmed in block 4 before the journal write, so it is surely on the disk before TxE is sent.
- (b) Safe. Steps 1 and 2 of [Section 8.3](class-2.md#sec-8-3) may run side by side and land in any order. The file system waits for all four writes, so when TxE is sent, block 4 already holds the new data. This way is usually faster than (a), because the data and the journal blocks share one wait.
- (c) Unsafe: the data is written after the commit. A crash after TxE lands and before the data reaches block 4 is replayed: the new inode and the new bitmap go home, inode 6 points at block 4, and block 4 holds old bytes. The inode and the bitmap agree, so the file system is consistent, fsck would find nothing, and `diary.txt` reads garbage. This is try 1 of [Section 8.2](class-2.md#sec-8-2).
- (d) Unsafe: the data was sent first, but the file system waited only for the journal's three blocks. The disk may still be holding the data write when TxE is sent, and may finish TxE first. A crash in that window leaves the same result as (c): a committed transaction is replayed, and inode 6 points at block 4's old bytes.

Check by the question of [Section 8.2](class-2.md#sec-8-2): a moment is bad when TxE is on the disk while block 4 still holds old bytes. In (a) and (b) no such moment exists; in (c) and (d) one does.

</details>

### Exercise 20 {#exercise-20}

Choose a journaling mode for each of three programs, with the two questions of [Section 8.5](class-2.md#sec-8-5). (a) A database program that writes every change to its own write-ahead log, makes sure the log is on the disk before it touches its data files, and redoes the log after a crash. (b) A settings program that rewrites its settings file of 2 blocks in place; if a crash left one block new and the other old, the program could not start. (c) A music player that saves each downloaded song as a new file and never rewrites a song. Losing the song that was being saved at a crash is fine, but a song must never play leftover bytes of some other file. ([Section 8.5](class-2.md#sec-8-5))

<details class="success answer" id="answer-20" markdown="1">
<summary>Answer 20 <span class="hint">click to show</span></summary>

[Exercise 20](#exercise-20) asks the two questions of [Section 8.5](class-2.md#sec-8-5) in order. A "yes" decides; two "no" answers lead to ordered journaling, the default. Figure R.18 marks where each program stops.

<figure markdown="1">
![Figure R.18. Answer 20. The two questions in order. The database stops at question 1 (writeback), the settings program at question 2 (data journaling), and the music player, with two "no" answers, at the default (ordered journaling).](figs/ans_c2_modes.svg){width=100%}
<figcaption markdown="1">Figure R.18. [Answer 20](#answer-20). The two questions in order. The database stops at question 1 (writeback), the settings program at question 2 (data journaling), and the music player, with two "no" answers, at the default (ordered journaling).</figcaption>
</figure>

- (a) The database. Question 1 asks whether the program keeps its own log and repairs its own files from it after a crash. Yes: it writes every change to its write-ahead log first and redoes the log after a crash. So writeback is enough: the database's own log restores its data files, whatever mix a crash leaves, so the file system need not protect them. The file system still journals its own metadata, so its files and folders stay consistent. This is the choice PostgreSQL's manual names ([Extra 7](class-2.md#extra-7)).
- (b) The settings program. Question 1: no, it keeps no log of its own. Question 2: yes, the two blocks are rewritten in place and must change together, both new or both old. A rewrite in place changes no pointer, so in ordered or writeback mode the two new blocks go straight home outside any transaction, and a crash between them leaves one block new and one old. With data journaling both blocks go through the journal, and if the program writes them with one `write()` call, the file system usually puts them in one transaction, so a crash leaves both new or both old. So data journaling, with both blocks written in one call; even then one transaction is usual, not promised ([Section 8.5](class-2.md#sec-8-5)). Its cost, every block written twice, is small for a file of 2 blocks.
- (c) The music player. Question 1: no, it has no log of its own to repair its files. Question 2: no, it rewrites nothing in place, and losing the song being saved is fine. So ordered journaling, the default: each song's data is home before the commit that makes its inode point to it, so a song never plays leftover bytes. That also needs the revoke records of [Extra 4](class-2.md#extra-4), which ext3 and ext4 keep. Without them, a block freed by a deleted folder and given to a new song could be overwritten at replay by the folder's old list of names. A song is a new file, never rewritten in place, so ordered journaling's weak point, the rewrite in place, never comes up.

Check: three programs, three different modes. Two stopped at a "yes" (the database at question 1, the settings program at question 2), and the music player reached the default after two "no" answers.

</details>

### Exercise 21 {#exercise-21}

In your own words: why must TxE wait until the rest of the transaction is on the disk, and why is replaying a committed transaction twice harmless? ([Section 7.3](class-2.md#sec-7-3), [Section 7.4](class-2.md#sec-7-4) and [Section 7.6](class-2.md#sec-7-6))

<details class="success answer" id="answer-21" markdown="1">
<summary>Answer 21 <span class="hint">click to show</span></summary>

[Exercise 21](#exercise-21) asks for two ideas in your own words. Here is one way to put them.

**Why TxE must wait.** TxE is a promise: it tells recovery that every block before it in the transaction is on the disk. Recovery trusts that promise. If it finds a TxE with the same number as the TxB, it copies the blocks home. If TxE went out in the same request as the other blocks, the disk could write them in any order it liked, and TxE could land first. A crash at that moment would leave a TxE with a missing block before it, a fake commit, and recovery would copy the missing block's old bytes home as if they were new. With five blocks in one request there are 5 × 4 × 3 × 2 × 1 = 120 orders in which the disk could finish them, and TxE is last in only 4 × 3 × 2 × 1 = 24 of them. Waiting for the disk to report the other blocks written makes the promise true before TxE is sent. Making TxE one 512-byte sector, which a hard disk drive writes whole or not at all, makes sure a crash leaves it whole or missing, never half.

**Why replaying twice is harmless.** Each journal block holds the whole new contents of its block, not a description of the change. Replaying copies those contents to the home. If the home already holds them, from the checkpoint or from an earlier recovery that was cut short, it gets the same bytes again and stays exactly as it was. Take inode 6 of the append, whose size goes from 1 block to 2. The journal holds the inode with size 2. Copied once, the size is 2. Copied twice, the size is still 2. A note that said "add 1 to the size" would be wrong the second time: 1, then 2, then 3. So recovery can always start over from the beginning, and the result is the same.

</details>
