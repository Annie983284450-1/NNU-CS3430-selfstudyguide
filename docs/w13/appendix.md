# Appendix A. The numbers of this week, checked a second way {#appendix-a}

The main numbers of this week are listed here once, first those of the first class, then those of the second. Each is given with where it comes from, how it is computed, and a second way to check it. A number read from a capture or measured by others is marked so; it is not computed, but it is still checked against something else.

| Number | Value | How it is computed | Checked a second way |
|---|---|---|---|
| Long run against small random reads, on a real drive ([Section 0.2](index.md#sec-0-2)) | about 190 times | both in KB a second: 125 × 1,024 = 128,000 KB a second against 4 KB / 6.03 ms ≈ 663 KB a second; 128,000 / 663 ≈ 193 | 663 × 190 = 125,970 KB, close to 128,000 |
| Reads to open `/foo/bar` in vsfs, nothing in memory ([Section 0.3](index.md#sec-0-3)) | 5 | 2 directories × 2 reads + 1 inode = 5 | list them: root's inode, root's data, `foo`'s inode, `foo`'s data, `bar`'s inode |
| Share of the disk's bandwidth the first UNIX file system got ([Section 1.2](class-1.md#sec-1-2)) | about 2% | measured at Berkeley (Section 41.1) | not computed; the drive of [Section 0.2](index.md#sec-0-2) shows why: small scattered reads run about 190 times slower than one long run |
| Free blocks after Q and S are deleted ([Section 1.3](class-1.md#sec-1-3)) | 4, in 2 holes | Q's blocks 3 and 4, S's blocks 8 and 9 | 10 blocks − P's 3 − R's 3 = 4; R (blocks 5 to 7) sits between the holes |
| Pieces of the new file T ([Section 1.3](class-1.md#sec-1-3)) | 2, so 1 extra jump | T1, T2 in blocks 3, 4; T3, T4 in blocks 8, 9 | 2 + 2 = 4 blocks, all of T |
| One extra positioning, counted in 4 KB blocks read ([Section 1.3](class-1.md#sec-1-3)) | 192, about 200 | 6 ms / 0.03125 ms per block = 192 | 192 × 0.03125 = 6 ms |
| 512-byte blocks in one 4 KB block ([Section 1.4](class-1.md#sec-1-4)) | 8 | 4,096 / 512 = 8 | 8 × 512 = 4,096 |
| Positioning for 4 KB in 8 scattered 512-byte blocks, against one 4 KB block ([Section 1.4](class-1.md#sec-1-4)) | 48 ms against 6 ms | 8 × 6 = 48 | 48 / 6 = 8, the number of blocks |
| Space wasted by a 600-byte file ([Section 1.4](class-1.md#sec-1-4)) | 424 bytes with 512-byte blocks, 3,496 with one 4 KB block | 2 × 512 − 600 = 424; 4,096 − 600 = 3,496 | 600 + 424 = 1,024, two blocks; 600 + 3,496 = 4,096, one block |
| Blocks changed by creating one small file ([Section 2.3](class-1.md#sec-2-3)) | at least 6 | 4 in the file's group (inode bitmap, inode, data bitmap, data block) + 2 for its directory (data block, inode) | list them one by one: 4 + 2 = 6 |
| Groups of the 1 GB ext2 disk ([Section 2.4](class-1.md#sec-2-4)) | 8 | 262,144 blocks / 32,768 per group = 8 | 8 × 128 MB = 1,024 MB = 1 GB |
| Size of one group ([Section 2.4](class-1.md#sec-2-4)) | 128 MB | 32,768 × 4 KB = 131,072 KB, / 1,024 = 128 MB | 1,024 MB / 8 groups = 128 MB |
| Blocks of group 0's inode table ([Section 2.4](class-1.md#sec-2-4)) | 512 | blocks 67 to 578: 578 − 67 + 1 = 512 | 67 + 512 − 1 = 578 |
| Size of one inode ([Section 2.4](class-1.md#sec-2-4)) | 256 bytes | 512 × 4,096 / 8,192 = 256 | 8,192 × 256 = 2,097,152 = 512 × 4,096 |
| Inodes on the 1 GB disk ([Section 2.4](class-1.md#sec-2-4)) | 65,536 | 8 × 8,192 | [Exercise 11](review.md#exercise-11)'s capture finds inode 65536 in group 7, the last group |
| Groups with a superblock copy ([Section 2.4](class-1.md#sec-2-4)) | 1, 3, 5 and 7 | read from the capture's full listing | each copy is its group's first block: 32,768, 98,304, 163,840 and 229,376 are 1, 3, 5 and 7 × 32,768 |
| Reserved blocks, room for the group descriptors to grow ([Section 2.4](class-1.md#sec-2-4)) | 2 to 64 | read from the capture | 64 − 2 + 1 = 63 blocks; with the superblock (block 0) and the descriptors (block 1) that is 65 blocks, and the block bitmap is at block 65 |
| Group 2's bitmaps and inode table ([Section 2.4](class-1.md#sec-2-4)) | +0, +1 and +2 | read from the capture: blocks 65,536, 65,537 and 65,538 | group 2 starts at 2 × 32,768 = 65,536 |
| Blocks per group ([Section 2.4](class-1.md#sec-2-4)) | 32,768 | bits in one 4 KB bitmap block: 4,096 × 8 = 32,768 | 32,768 / 8 = 4,096 bytes, one block |
| Inodes per group ([Section 2.4](class-1.md#sec-2-4)) | 8,192 | mkfs.ext2's setting, one inode per 16 KB: 131,072 KB / 16 = 8,192 | 8,192 × 16 = 131,072 KB = 128 MB, one group |
| Used and free blocks of group 0 ([Section 2.4](class-1.md#sec-2-4)) | 585 used, 32,183 free | read from the capture: free blocks 585 to 32,767 | 32,767 − 585 + 1 = 32,183, the printed count; 585 + 32,183 = 32,768 |
| Used and free blocks of groups 1 and 2 ([Section 2.4](class-1.md#sec-2-4)) | 579 and 514 used; 32,189 and 32,254 free | 1 + 1 + 63 + 2 + 512 = 579; 2 + 512 = 514 | 32,768 − 579 = 32,189 and 32,768 − 514 = 32,254, the printed counts |
| Naive rule, groups of the files of `/music` ([Section 3.1](class-1.md#sec-3-1)) | 3, 4 and 5 | `/music` 1, `/notes` 2, then one group further each time | then `n1` goes to 5 + 1 = 6, which wraps to 0, and `n2` to 1 |
| FFS, group 1 ([Section 3.2](class-1.md#sec-3-2)) | 4 of 8 inode slots, 7 of 8 data blocks | `/music` and 3 files; 1 + 3 × 2 = 7 | all blocks: 1 (root) + 7 + 5 = 13 = 3 directories × 1 + 5 files × 2 |
| FFS, group 2 ([Section 3.2](class-1.md#sec-3-2)) | 3 inodes, 5 data blocks | `/notes` and 2 files; 1 + 2 × 2 = 5 | all inodes: 1 + 4 + 3 = 8 things made |
| Distance of `thesis/text/ch1.tex` and `thesis/figs/plot.pdf` ([Section 3.4](class-1.md#sec-3-4)) | 2 | from `ch1.tex`: `text` is 1 level up, `thesis` 2 | from `plot.pdf`: `figs` is 1 level up, `thesis` 2 |
| SEER traces ([Section 3.4](class-1.md#sec-3-4)) | about 7%, nearly 40%, about 65% | measured (Section 41.5): distance 0; distance 0 or 1; 0, 1 or 2 | 40% + about 25% more at distance 2 = 65% |
| Group of `/a`, inode 49153 ([Section 3.5](class-1.md#sec-3-5)) | 6 | (49,153 − 1) / 8,192 = 49,152 / 8,192 = 6 exactly | 6 × 8,192 + 1 = 49,153, the first inode of group 6 |
| Group of `/b`, inode 32769 ([Section 3.5](class-1.md#sec-3-5)) | 4 | (32,769 − 1) / 8,192 = 4 | 4 × 8,192 + 1 = 32,769, the first inode of group 4 |
| Group 0 with `/video` and rule 2 alone ([Section 4.1](class-1.md#sec-4-1)) | 21 of 24 used | 1 (root) + 20 = 21 | 24 − 21 = 3 left |
| `/video` in chunks of 4 ([Section 4.2](class-1.md#sec-4-2)) | groups 0 to 4 | 20 / 4 = 5 chunks | 5 × 4 = 20 |
| Part of a big file kept with its inode, real FFS ([Section 4.2](class-1.md#sec-4-2)) | 48 KB | 12 direct pointers × 4 KB | 48 / 4 = 12 blocks |
| Block numbers in one indirect block ([Section 4.2](class-1.md#sec-4-2)) | 1,024 | 4,096 bytes / 4 bytes per number | 1,024 × 4 = 4,096 |
| FFS's chunk ([Section 4.2](class-1.md#sec-4-2)) | 4 MB | 1,024 × 4 KB = 4,096 KB | 4,096 / 1,024 = 4 MB |
| Moves between groups reading a 40 MB file in real FFS ([Section 4.2](class-1.md#sec-4-2)) | about 10 | (40,960 − 48) / 4,096 ≈ 9.99, so 10 chunks | 48 + 9 × 4,096 = 36,912 KB, and 40,960 − 36,912 = 4,048 KB, a 10th, short chunk |
| Model disk's speed in KB per ms ([Section 4.3](class-1.md#sec-4-3)) | 102.4 | 100 × 1,024 KB / 1,000 ms | 102.4 × 1,000 = 102,400 KB = 100 MB in one second |
| Chunk for half the peak ([Section 4.3](class-1.md#sec-4-3)) | 819.2 KB | 8 ms × 102.4 KB per ms | 100 MB/s × 0.008 s = 0.8 MB = 0.8 × 1,024 = 819.2 KB |
| Chunk for 90% of the peak ([Section 4.3](class-1.md#sec-4-3)) | 7.2 MB | 9 × 819.2 = 7,372.8 KB, / 1,024 = 7.2 MB | 0.9 / 0.1 = 9; and 72 ms of reading / (8 + 72) = 0.9 |
| Chunk for 99% of the peak ([Section 4.3](class-1.md#sec-4-3)) | 79.2 MB | 99 × 819.2 = 81,100.8 KB, / 1,024 = 79.2 MB | 0.99 / 0.01 = 99; and 792 / (8 + 792) = 0.99 |
| Share of the peak for a 4 MB chunk ([Section 4.3](class-1.md#sec-4-3)) | about 83% | 4,096 / 102.4 = 40 ms; 40 / (8 + 40) = 0.833 | 40 / 8 = 5 = p / (1 − p) gives p = 5 / 6 = 0.833 |
| Space wasted by a 2 KB file in a 4 KB block ([Extra 1](class-1.md#extra-1)) | 2 KB, half the block | 4 − 2 = 2 KB | 2 / 4 = 50% |
| Sub-blocks for a 1,500-byte file ([Extra 1](class-1.md#extra-1)) | 3, 1,536 bytes, 36 wasted | 1,500 / 512 = 2.9, so 3 sub-blocks, the next whole number; 3 × 512 = 1,536 | 1,536 − 1,500 = 36; 2 sub-blocks (1,024 bytes) would be too few |
| Order of blocks on the ring of 10, skipping one place ([Extra 2](class-1.md#extra-2)) | 0 5 1 6 2 7 3 8 4 9 | block k at place 2 × k for k = 0 to 4, block k at place 2 × (k − 5) + 1 for k = 5 to 9 | blocks 0 to 9 each appear once in the 10 places |

The second class's numbers follow, in the order of its sections.

| Number | Value | How it is computed | Checked a second way |
|---|---|---|---|
| A 4 KB block cut after 5 of its 8 sectors ([Section 0.6](index.md#sec-0-6)) | 2,560 bytes new, 1,536 old | 5 × 512 = 2,560; 3 × 512 = 1,536 | 2,560 + 1,536 = 4,096, the whole block |
| States after a crash between two writes ([Section 5.1](class-2.md#sec-5-1)) | 4, of them 2 whole | 2 × 2 = 4 | list them: neither, only A, only B, both |
| Data bitmap of the model disk, before and after the append ([Section 5.2](class-2.md#sec-5-2)) | `0001000000` → `0001100000` | bit 4 set for block 4 | the 1 bits {3, 4} are inode 6's blocks {3, 4}; two 1 bits, size 2 blocks |
| Combinations the append's three writes can leave ([Section 5.3](class-2.md#sec-5-3)) | 8, of them 6 partial | 2 × 2 × 2 = 8; 8 − 2 whole = 6 | 3 with one write + 3 with two writes = 6; with the 2 whole, 2 + 3 + 3 = 8 |
| Consistent combinations among the 8 ([Section 5.4](class-2.md#sec-5-4)) | 4 | the inode and the bitmap both new or both old (2 choices) × the data landed or not (2) = 4 | count the table's "yes" rows: none, only the new data, the new inode and the new bitmap, all three |
| Crash cases in which fsck changes something ([Section 6.2](class-2.md#sec-6-2)) | 4 of 6 | cases 2, 3, 5 and 6 | exactly the cases where the size and the number of 1 bits differ |
| `Blockcount: 8` of `song.mp3` ([Section 6.3](class-2.md#sec-6-3)) | 4,096 bytes, one block | 8 × 512 = 4,096 | 4,096 / 4,096 = 1, the file's one block, 2065 |
| Size of the e2fsck test disk ([Section 6.3](class-2.md#sec-6-3)) | 64 MB | read from the capture: 16,384 blocks of 4 KB; 16,384 × 4 = 65,536 KB | 65,536 / 1,024 = 64 MB, the size `truncate` gave |
| Inodes of that disk ([Section 6.3](class-2.md#sec-6-3)) | 16,384 | one inode per 4 KB, mkfs's setting for small disks: 65,536 KB / 4 | read from the capture: `12/16384 files`; one inode per block of the 16,384-block disk |
| Inodes in use on that disk ([Section 6.3](class-2.md#sec-6-3)) | 12 | 11 set aside or taken by `lost+found`, + 1 for `song.mp3` | read from the capture: `12/16384 files` |
| Blocks in use on that disk, broken down ([Section 6.3](class-2.md#sec-6-3)) | 2,066 | inode table 16,384 × 256 / 4,096 = 1,024; journal 1,024; 18 others | 1,024 + 1,024 + 18 = 2,066, the capture's count (breakdown from a dumpe2fs re-run, not in the capture) |
| Share of that disk's blocks in use ([Section 6.3](class-2.md#sec-6-3)) | about 12.6% | 2,066 / 16,384 ≈ 0.126, both counts from the capture's `2066/16384 blocks` | 0.126 × 16,384 ≈ 2,064, close to 2,066 |
| Files in more than one run ([Section 6.3](class-2.md#sec-6-3)) | 8.3% | read from the capture; it fits 1 file of the 12: 1 / 12 ≈ 0.083 | 0.083 × 12 ≈ 1 file |
| Inode-table blocks fsck reads on the 1 GB ext2 disk ([Section 6.4](class-2.md#sec-6-4)) | 4,096 | 8 groups × 512 | 65,536 inodes × 256 bytes = 16,777,216 bytes, / 4,096 = 4,096 |
| fsck's reading against the 3 changed blocks ([Section 6.4](class-2.md#sec-6-4)) | about 1,365 times | 4,096 / 3 ≈ 1,365.3 | 1,365 × 3 = 4,095, just under 4,096 |
| Reading those blocks on the model disk of [Section 4.3](class-1.md#sec-4-3) ([Section 6.4](class-2.md#sec-6-4)) | 0.16 s | 4,096 × 4 KB = 16 MB; 16 / 100 = 0.16 s | 100 MB/s × 0.16 s = 16 MB |
| The same on a 4 TB disk ([Section 6.4](class-2.md#sec-6-4)) | about 655 s, 11 minutes | 0.16 × 4,096 ≈ 655 | 32,768 × 512 blocks = 64 GB = 65,536 MB; 65,536 / 100 ≈ 655 s |
| Positionings for 100,000 scattered directories ([Section 6.4](class-2.md#sec-6-4)) | 800 s | 100,000 × 8 ms | 800 / 60 ≈ 13 minutes |
| fsck on the 4 TB disk, both parts ([Section 6.4](class-2.md#sec-6-4)) | about 24 minutes | 655 + 800 = 1,455 s | 1,455 / 60 ≈ 24.3; 11 + 13 = 24 minutes |
| Blocks recovery reads, against fsck ([Section 7.1](class-2.md#sec-7-1)) | about 819 times fewer | 4,096 / 5 ≈ 819 | 819 × 5 = 4,095, just under 4,096 |
| Journal blocks of the append ([Section 7.2](class-2.md#sec-7-2)) | 5 | TxB + 3 blocks + TxE | the protocol's step 1 sends 4, step 2 sends 1: 4 + 1 = 5 |
| Block writes of a data-journaled append ([Section 7.2](class-2.md#sec-7-2)) | 8 | 5 in the journal + 3 home | each of 3 blocks twice, 3 × 2 = 6, + the 2 marks = 8 |
| Orders in which the disk can finish 5 blocks ([Section 7.3](class-2.md#sec-7-3)) | 120, of them 24 with TxE last | 5 × 4 × 3 × 2 × 1 = 120; 4 × 3 × 2 × 1 = 24 | TxE is in each of the 5 places equally often: 120 / 5 = 24; unsafe 4 × 24 = 96 = 120 − 24 |
| Ways a crash can leave the 8 sectors of a 4 KB block, written in order ([Section 7.4](class-2.md#sec-7-4)) | 9, of them 7 torn | 0 to 8 sectors new: 8 + 1 = 9; 9 − 2 clean = 7 | list the torn ones: 1 to 7 sectors new, 7 ways; a one-sector TxE: 2 ways, neither torn |
| Waiting before TxE, for 100 commits ([Section 7.4](class-2.md#sec-7-4)) | about 400 ms | 100 × 4 ms per turn | 100 × 0.004 s = 0.4 s |
| Home writes when a crash hits at moment 4 ([Section 7.5](class-2.md#sec-7-5)) | 5 instead of 3 | 2 by the checkpoint + 3 by recovery | 5 − 3 = 2, the two blocks written twice |
| Live part of xv6's log header ([Section 7.7](class-2.md#sec-7-7)) | at most 124 bytes | 4 bytes for `n` + 30 × 4 bytes for the home numbers | 124 < 512: it fits in the header block's first sector |
| xv6 log slots of a 3-block transaction ([Section 7.7](class-2.md#sec-7-7)) | blocks 3, 4 and 5 | `log.start + tail + 1` = 2 + 0 + 1 = 3, then 4, then 5 | the last block, `tail` = 3 − 1 = 2: 2 + 2 + 1 = 5; slots 3 to 5 are 3 blocks |
| Lines of the crash-test patch ([Section 7.9](class-2.md#sec-7-9)) | 12 lines become 29 | read from the patch's `@@ -191,12 +191,29 @@` | patch lines 4 to 32 are 29 lines, 12 of them without `+` |
| Block holding xv6's inode 26 ([Section 7.10](class-2.md#sec-7-10)) | 34 | 1,024 / 64 = 16 inodes per block; 26 / 16 = 1 rounded down; 33 + 1 = 34 | block 34 holds inodes 16 × 1 = 16 to 31, and 26 is among them |
| Block holding xv6's inode 1, the root's ([Section 7.10](class-2.md#sec-7-10)) | 33 | 1 / 16 = 0 rounded down; 33 + 0 = 33 | recovery's capture printed `dst 33`, as one of its three lines |
| ext4's transaction in the journal ([Section 7.11](class-2.md#sec-7-11)) | 8 journal blocks | 1 descriptor + 6 copies + 1 commit | journal blocks 1 to 8: 8 − 1 + 1 = 8 |
| Blocks of the 64 MB ext4 disk ([Section 7.11](class-2.md#sec-7-11)) | 16,384 | 64 × 1,024 / 4 | 16,384 × 4 KB = 65,536 KB = 64 MB |
| Its inode table ([Section 7.11](class-2.md#sec-7-11)) | 1,024 blocks, 16,384 inodes | blocks 41 to 1064: 1,064 − 41 + 1 = 1,024; × 16 inodes per block | 4,096 / 256 = 16 inodes per block; 16,384 inodes = one per block of the disk |
| Bytes `mkfile` wrote ([Section 7.11](class-2.md#sec-7-11)) | 6 | 5 letters of `hello` + 1 line end | `head -c 6` printed `hello` and its line end |
| Entry lengths in the root directory's block ([Section 7.11](class-2.md#sec-7-11)) | 4,084 + a 12-byte checksum tail | 12 + 12 + 4,060 = 4,084 | 4,084 + 12 = 4,096, one block |
| Transactions in a journal of 41 blocks, one of them the journal superblock ([Section 7.12](class-2.md#sec-7-12)) | 8 | (41 − 1) / 5 = 40 / 5 | 1 + 8 × 5 = 41; after freeing 3, 25 + 15 = 40 |
| Bitmap blocks for the 400 MB video ([Section 8.1](class-2.md#sec-8-1)) | 4 | 102,400 / 32,768 = 3.125: 3 full blocks and part of a fourth | 4 × 32,768 = 131,072 ≥ 102,400, and 3 × 32,768 = 98,304 is too few |
| Copying a 400 MB video on the model disk of [Section 4.3](class-1.md#sec-4-3) ([Section 8.1](class-2.md#sec-8-1)) | 4 s once, 8 s with data journaling, 50 MB/s | 400 / 100 = 4; 800 / 100 = 8; 400 / 8 = 50 | every byte written twice halves the speed: 100 / 2 = 50 |
| The same with 200 switches of the arm ([Section 8.1](class-2.md#sec-8-1)) | 9.6 s, about 41.7 MB/s | 100 pieces × 2 switches × 8 ms = 1.6 s; 8 + 1.6 = 9.6; 400 / 9.6 ≈ 41.7 | 41.7 × 9.6 ≈ 400 MB |
| Blocks of the 400 MB video ([Section 8.1](class-2.md#sec-8-1)) | 102,400 of data, about 105 of metadata | 400 × 1,024 / 4 = 102,400; 1 inode + about 4 bitmap + 100 indirect | 102,400 / 102,505 ≈ 99.9% of the blocks are data |
| Block writes of the append with ordered journaling ([Section 8.3](class-2.md#sec-8-3)) | 7 | 1 data + 4 journal + 2 checkpoint | 8 − 7 = 1, the journal copy of the new data |
| Where `dd` read block 2065 ([Section 8.4](class-2.md#sec-8-4)) | byte 8,458,240 | 2,065 × 4,096 | 8,458,240 / 4,096 = 2,065 |
