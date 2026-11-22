# Exercises and answers

## The first class in ten points {#the-week}

1. A disk keeps its contents when the power goes off, but it offers only numbered blocks, and a block number says nothing about whose data is there or what it is called.
2. A file system shows those blocks to programs as files and directories: a file is a row of bytes, and the file system knows it by a number, its inode number.
3. A directory is a list of pairs, each a name and an inode number, and since a directory has an inode number too, directories inside directories make one tree under the root, `/`.
4. A path name such as `/home/ana/notes.txt` names a place in that tree, so two files may share a name when they sit in different directories.
5. `open()` looks a path up once, checks permission once, and returns a file descriptor: a small number, private to the process, that every later call uses.
6. The OS keeps a record for each open file, an entry of the open file table, and in it the current offset. Every `read()` or `write()` moves the offset by the bytes it moved, and `read()` returns 0 at the end of the file.
7. `lseek()` only writes a new value into the offset, so it never touches the disk; in xv6 a descriptor is an index into the process's array `ofile`, which leads to a `struct file` with the field `off`.
8. Everything about a file except its name (size, owner, permissions, times, link count, where its bytes are) is its metadata, kept on the disk in its inode.
9. A name is a link: a directory entry that leads to an inode; a hard link is one more entry with the same inode number, and the link count says how many there are.
10. `unlink()`, the call behind `rm`, removes one link; the file is freed only when the count reaches 0 and no program has it open, while a symbolic link stores a path and can be left dangling.

## The second class in ten points {#the-week-2}

1. A file system is software with two parts: the data structures it keeps on the disk, and the access methods, the steps each call takes through them.
2. Since memory starts empty, the disk must describe itself: a superblock at a fixed place says where the other regions are.
3. The model file system vsfs divides the disk into a superblock, an inode bitmap, a data bitmap, an inode table and a data region; a real ext2 image has the same regions, plus group descriptors.
4. All inodes of one file system have the same size (256 bytes in vsfs), so inode n starts n × 256 bytes into the vsfs table. One multiply and one add find its place on the disk, and one division by the block size finds its block.
5. An inode holds the file's facts and a list of block numbers: in ext2, 12 direct pointers, then an indirect pointer to a block of 1,024 more numbers, then double and triple indirect pointers.
6. Most files are small and most bytes sit in a few large files, so the lopsided tree serves small files from the inode alone and makes only big files pay extra reads.
7. A directory is a file whose data blocks hold entries of an inode number, a record length and a name. A bitmap of one bit per inode or block finds free space, and is touched only when something is allocated or freed.
8. With nothing kept in memory, opening a file costs 2 reads for each directory on its path plus 1 for its inode, and each block read costs 3 requests.
9. Creating a file also reads and writes a bitmap, the directory and two inodes, so creating and writing cost more requests than reading.
10. A cache of recent blocks in memory (today one page cache shared with programs) lets a repeated read skip the disk. Holding writes back for seconds lets the file system batch, schedule or avoid them, at the risk of losing them in a crash unless the program calls `fsync()`.

## Exercises {#exercises}
<!-- answers folded under their exercises -->

Try each one on paper before you open its answer. The section named in brackets teaches the method the exercise needs, with a worked example ([Exercise 14](#exercise-14)'s double indirect case is worked in [Section 5.5](class-2.md#sec-5-5)). Exercises 1 to 9 are on the first class, and Exercises 10 to 20 are on the second class.

### Exercise 1 {#exercise-1}

What is a file descriptor? Say what it is, which call gives it out, which calls take it, and what it leads to inside the OS. ([Section 2.2](class-1.md#sec-2-2), [Section 2.4](class-1.md#sec-2-4) and [Section 2.7](class-1.md#sec-2-7))

<details class="success answer" id="answer-1" markdown="1">
<summary>Answer 1 <span class="hint">click to show</span></summary>

A file descriptor is a small whole number that stands for one open file, and it belongs to one process. `open()` gives it out ([Section 2.2](class-1.md#sec-2-2)). `read()`, `write()`, `lseek()` and `close()` take it in place of the file's name. Inside the OS it is an index into the process's own array of open files; in xv6 that array is `ofile`. The slot it picks leads to an entry of the open file table, and that entry holds the current offset and leads on to the file's inode ([Section 2.4](class-1.md#sec-2-4) and [Section 2.7](class-1.md#sec-2-7)). The number is short, so the search for the name and the permission check happen once, inside `open()`.

</details>

### Exercise 2 {#exercise-2}

Why not just store a file's metadata (its size, owner and so on) in the directory instead of in the inode? Think about a file with two hard links. ([Section 3.2](class-1.md#sec-3-2), [Section 3.3](class-1.md#sec-3-3) and [Section 3.6](class-1.md#sec-3-6))

<details class="success answer" id="answer-2" markdown="1">
<summary>Answer 2 <span class="hint">click to show</span></summary>

A file can have several names, in several directories: each hard link is one more directory entry for the same file ([Section 3.6](class-1.md#sec-3-6)). If the size, the owner and the rest were stored beside each name, every name would need its own copy. Each time the file grew, every copy in every directory would have to be found and changed, and nothing in the file says where its other names are. One inode, reached from every name, holds the metadata once, so every name sees the same size and owner ([Section 3.2](class-1.md#sec-3-2) and [Section 3.3](class-1.md#sec-3-3)).

</details>

### Exercise 3 {#exercise-3}

A file named `data` holds 500 bytes. A program has opened no file of its own yet (descriptors 0, 1 and 2 are taken, as always). It runs these calls in order: `fd = open("data", O_RDONLY)`, then `read(fd, buf, 200)` four times, then `lseek(fd, 50, SEEK_SET)`, then `read(fd, buf, 100)`, then `close(fd)`. For each call, give the value it returns and the offset right after it. ([Section 2.3](class-1.md#sec-2-3) to [Section 2.6](class-1.md#sec-2-6))

<details class="success answer" id="answer-3" markdown="1">
<summary>Answer 3 <span class="hint">click to show</span></summary>

The method is [Section 2.4](class-1.md#sec-2-4)'s: the OS adds what each call returned to the offset, a read at the end returns 0, and `lseek()` sets the offset and returns its new value. Descriptors 0, 1 and 2 are already in use, so the first `open()` returns 3 ([Section 2.3](class-1.md#sec-2-3)). Figure R.1 shows the offset after every call.

<figure markdown="1">
![Figure R.1. Answer 3. The offset of descriptor 3 after each call on the 500-byte file: 0, 200, 400, 500, 500, 50 and 150. Green marks the bytes each read took.](figs/ans_offsets.svg){width=100%}
<figcaption markdown="1">Figure R.1. [Answer 3](#answer-3). The offset of descriptor 3 after each call on the 500-byte file: 0, 200, 400, 500, 500, 50 and 150. Green marks the bytes each read took.</figcaption>
</figure>

- `open` returns 3. The offset is 0.
- The first `read` asks for 200 bytes, gets bytes 0 to 199 and returns 200. The offset is 0 + 200 = 200.
- The second `read` returns 200. The offset is 200 + 200 = 400.
- The third `read` asks for 200, but only 500 − 400 = 100 bytes are left. It returns 100, and the offset is 400 + 100 = 500.
- The fourth `read` finds nothing left. It returns 0, and the offset stays at 500.
- `lseek(fd, 50, SEEK_SET)` returns 50. The offset is 50, and the disk did nothing.
- The last `read` takes bytes 50 to 149 and returns 100. The offset is 50 + 100 = 150.
- `close` returns 0, and the entry with its offset is removed.

Check: the three reads that returned bytes took 200 + 200 + 100 = 500, the whole file, before the `lseek()`.

</details>

### Exercise 4 {#exercise-4}

In an empty directory, a user types these commands in order: `echo hi > a`, `ln a b`, `ln b c`, `rm a`, `ln c d`, `rm b`, `rm c`, `rm d`. (a) Give the link count of the file after each command. (b) At which command is the file really freed? (c) What would change if, while `rm d` ran, another program still had the file open? ([Section 3.6](class-1.md#sec-3-6), [Section 3.7](class-1.md#sec-3-7) and [Section 3.12](class-1.md#sec-3-12))

<details class="success answer" id="answer-4" markdown="1">
<summary>Answer 4 <span class="hint">click to show</span></summary>

The method is [Section 3.7](class-1.md#sec-3-7)'s. `ln` adds an entry and 1 to the count, and `rm` removes an entry and 1 from the count. The file is freed when the count is 0 and no program has it open. Figure R.2 shows the entries and the count after each command.

<figure markdown="1">
![Figure R.2. Answer 4. The directory's entries and the inode's link count after each command: 1, 2, 3, 2, 3, 2, 1, and then 0, when the inode is freed.](figs/ans_linkcount.svg){width=100%}
<figcaption markdown="1">Figure R.2. [Answer 4](#answer-4). The directory's entries and the inode's link count after each command: 1, 2, 3, 2, 3, 2, 1, and then 0, when the inode is freed.</figcaption>
</figure>

- (a) `echo hi > a`: 1. `ln a b`: 1 + 1 = 2. `ln b c`: 2 + 1 = 3 (`ln b c` names the same inode as `ln a c` would, because `b` leads to it). `rm a`: 3 − 1 = 2. `ln c d`: 2 + 1 = 3. `rm b`: 3 − 1 = 2. `rm c`: 2 − 1 = 1. `rm d`: 1 − 1 = 0.
- (b) At `rm d`, the last command: the count reaches 0 and, with no program holding the file open, the file system frees the inode and the block that holds `hi`. Every earlier `rm` only removed a name.
- (c) The name `d` would still be erased and the count would still drop to 0, so no name would find the file. But the bytes would stay until that program closes the file, because its descriptor leads to the inode without any name. In xv6, `iput()` frees the file only when the count is 0 and no one uses it ([Section 3.12](class-1.md#sec-3-12)).

Check: four `ln`-or-create steps added 1 + 1 + 1 + 1 = 4 links, and four `rm` commands took 4 away, so the count ends at 0.

</details>

### Exercise 5 {#exercise-5}

Draw the directory tree that holds exactly these four path names: `/home/ana/notes.txt`, `/home/ana/pics/cat.jpg`, `/home/ben/notes.txt` and `/tmp/x`. How many directories does it have, counting the root, and how many files? Why may two files be called `notes.txt`? ([Section 1.4](class-1.md#sec-1-4) and [Section 1.5](class-1.md#sec-1-5))

<details class="success answer" id="answer-5" markdown="1">
<summary>Answer 5 <span class="hint">click to show</span></summary>

The method is [Section 1.5](class-1.md#sec-1-5)'s: each name before a `/` is a directory, the last name is the file, and paths that share a beginning share those directories. Figure R.3 shows the tree.

<figure markdown="1">
![Figure R.3. Answer 5. The root holds home and tmp; home holds ana and ben; ana holds notes.txt and pics; pics holds cat.jpg; ben holds notes.txt; tmp holds x.](figs/ans_tree.svg){width=100%}
<figcaption markdown="1">Figure R.3. [Answer 5](#answer-5). The root holds home and tmp; home holds ana and ben; ana holds notes.txt and pics; pics holds cat.jpg; ben holds notes.txt; tmp holds x.</figcaption>
</figure>

- Directories: `/`, `home`, `ana`, `pics`, `ben` and `tmp`. That is 6, counting the root.
- Files: `notes.txt` in `ana`, `cat.jpg`, `notes.txt` in `ben`, and `x`. That is 4.
- The two `notes.txt` may share a name because they sit in different directories. Each directory has its own list of names, and the two full path names, `/home/ana/notes.txt` and `/home/ben/notes.txt`, differ ([Section 1.4](class-1.md#sec-1-4)). To the file system they are two different inode numbers.

Check: list each path's directories and strike the repeats. `/home/ana/notes.txt` gives `/`, `home`, `ana`; `/home/ana/pics/cat.jpg` adds `pics`; `/home/ben/notes.txt` adds `ben`; `/tmp/x` adds `tmp`. That is 3 + 1 + 1 + 1 = 6.

</details>

### Exercise 6 {#exercise-6}

A user types `echo hi > report`, then `ln report r2`, then `ln -s report r3`, then `rm report`. (a) What does `cat r2` print now, and what does `cat r3` print? (b) What is the link count of the file that holds `hi`? (c) Next the user types `echo new > report`. What do `cat r2` and `cat r3` print now? ([Section 3.6](class-1.md#sec-3-6), [Section 3.9](class-1.md#sec-3-9) and [Section 3.10](class-1.md#sec-3-10))

<details class="success answer" id="answer-6" markdown="1">
<summary>Answer 6 <span class="hint">click to show</span></summary>

The method is [Section 3.9](class-1.md#sec-3-9)'s and [Section 3.10](class-1.md#sec-3-10)'s: a hard link leads to the inode itself, while a symbolic link holds a path that is looked up again each time. Figure R.4 shows the three moments.

<figure markdown="1">
![Figure R.4. Answer 6. Before rm, report and r2 lead to inode A (links 2) and r3 to a symbolic link that holds the path report. After rm report, A has 1 link and r3's path finds nothing. After a new report, r3's path finds the new inode C.](figs/ans_links.svg){width=100%}
<figcaption markdown="1">Figure R.4. [Answer 6](#answer-6). Before rm, report and r2 lead to inode A (links 2) and r3 to a symbolic link that holds the path report. After rm report, A has 1 link and r3's path finds nothing. After a new report, r3's path finds the new inode C.</figcaption>
</figure>

- (a) `cat r2` prints `hi`: `r2` is a second entry for the same inode, and `rm report` took away only the other entry. `cat r3` fails with `No such file or directory`: `r3` still holds the path `report`, and no entry has that name any more. The link dangles.
- (b) 1. It was 2 after `ln report r2` (the symbolic link does not count), and `rm report` took 1 away.
- (c) `echo new > report` makes a new file with a new inode under the name `report`. `cat r2` still prints `hi`, because `r2` leads to the old inode. `cat r3` now prints `new`, because the path `report` leads to the new file. A symbolic link follows a name, not a file.

</details>

### Exercise 7 {#exercise-7}

The capture `stat.out` of [Section 3.2](class-1.md#sec-3-2) shows a 6-byte file made by `echo hello > file`. `stat file` printed, among other things, `Size: 6`, `Blocks: 8`, `IO Block: 4096`, `Inode: 525414` and `Links: 1`. (a) How many bytes of data does the file hold, and how many bytes of the disk are set aside for it? (b) What share of that space holds data? (c) The user then types `ln file file9` and runs `stat file9`. Which numbers on the `Inode:` line change, and which stay the same? ([Section 3.2](class-1.md#sec-3-2) and [Section 3.6](class-1.md#sec-3-6))

<details class="success answer" id="answer-7" markdown="1">
<summary>Answer 7 <span class="hint">click to show</span></summary>

The method is [Section 3.2](class-1.md#sec-3-2)'s reading of `stat`.

- (a) `Size: 6`: the file holds 6 bytes (`hello` and the end-of-line mark). `Blocks: 8` counts 512-byte units, so 8 × 512 = 4,096 bytes of the disk are set aside, which is one block of this file system (`IO Block: 4096`).
- (b) 6 / 4,096 is about 0.0015, so less than 0.2% of the space holds data. Check: 4,096 × 0.0015 = 6.1, about 6.
- (c) `ln` adds a second name for the same inode. `stat file9` prints the same `Inode: 525414`, because both names lead to one inode. `Links:` changes from 1 to 2. The `Device:` number stays the same too, since the file did not move.

</details>

### Exercise 8 {#exercise-8}

This one needs two optional parts, [Extra 1](class-1.md#extra-1) and [Extra 3](class-1.md#extra-3). A program has opened no file of its own yet (descriptors 0, 1 and 2 are taken, as always). It runs `fd1 = open("f", O_RDONLY)`, `fd2 = open("f", O_RDONLY)`, `fd3 = dup(fd1)`, then `read(fd1, buf, 100)`, `read(fd3, buf, 50)` and `read(fd2, buf, 20)`. The file is 1,000 bytes long. What numbers do `fd1`, `fd2` and `fd3` hold, and what is the offset of each descriptor at the end? ([Extra 1](class-1.md#extra-1) and [Extra 3](class-1.md#extra-3))

<details class="success answer" id="answer-8" markdown="1">
<summary>Answer 8 <span class="hint">click to show</span></summary>

Descriptors 0, 1 and 2 are taken, and each call takes the lowest free number. So `fd1` is 3 and `fd2` is 4. `dup(fd1)` returns the next free number, 5 ([Extra 3](class-1.md#extra-3)). Two `open()` calls make two entries, A for 3 and B for 4, each with its own offset ([Extra 1](class-1.md#extra-1)). `dup()` makes no new entry: 5 leads to entry A, like 3.

- `read(fd1, buf, 100)` moves entry A from 0 to 100.
- `read(fd3, buf, 50)` also moves entry A, from 100 to 150.
- `read(fd2, buf, 20)` moves entry B from 0 to 20.

At the end, descriptors 3 and 5 both report offset 150, and descriptor 4 reports 20. Check: entry A moved 100 + 50 = 150 bytes, and entry B moved 20. All three reads stayed within the file's 1,000 bytes.

</details>

### Exercise 9 {#exercise-9}

In your own words: why is the call that removes a file named `unlink()`? What exactly does `rm` take away, and when do the file's bytes really go? ([Section 3.1](class-1.md#sec-3-1), [Section 3.7](class-1.md#sec-3-7) and [Section 3.12](class-1.md#sec-3-12))

<details class="success answer" id="answer-9" markdown="1">
<summary>Answer 9 <span class="hint">click to show</span></summary>

A file's name is not part of the file. It is one entry in a directory, a pair of a name and an inode number, and that entry is called a link because it links the name to the inode ([Section 3.3](class-1.md#sec-3-3)). `rm` makes one call, `unlink()`, and that call erases one entry and subtracts 1 from the inode's link count ([Section 3.12](class-1.md#sec-3-12)). The inode and the bytes are not touched. They go only when the last link is gone and no program has the file open; until then any other name, or an open descriptor, still reaches them ([Section 3.7](class-1.md#sec-3-7)). So "unlink" is the exact name for what the call does.

</details>

### Exercise 10 {#exercise-10}

What problem does multi-level indexing solve? ([Section 5.4](class-2.md#sec-5-4) to [Section 5.6](class-2.md#sec-5-6))

<details class="success answer" id="answer-10" markdown="1">
<summary>Answer 10 <span class="hint">click to show</span></summary>

An inode must stay small, so it has room for only a few block numbers: 12 direct pointers reach 12 × 4 KB = 48 KB, and a 3 MB photo would need 768 numbers ([Section 5.4](class-2.md#sec-5-4)). Multi-level indexing keeps the inode small and still reaches big files. The inode's indirect pointer leads to a block that holds 1,024 more block numbers, and a double indirect pointer to a block of 1,024 indirect blocks ([Section 5.5](class-2.md#sec-5-5)). Small files, which are most files, use only the direct pointers in the inode and pay nothing extra; only big files pay one more read per level ([Section 5.6](class-2.md#sec-5-6)).

</details>

### Exercise 11 {#exercise-11}

How is it that writes can be faster than reads? Here "faster" means how long the program waits for the call, not how many disk requests the file system makes in the end. ([Section 7.2](class-2.md#sec-7-2) and [Section 7.6](class-2.md#sec-7-6))

<details class="success answer" id="answer-11" markdown="1">
<summary>Answer 11 <span class="hint">click to show</span></summary>

A `write()` can return as soon as the data is in memory. The file system writes it to the disk seconds later, together with other writes, so the program does not wait for the disk ([Section 7.6](class-2.md#sec-7-6)). A `read()` of a block that is not in the cache has nothing to return until the disk answers ([Section 7.2](class-2.md#sec-7-2)). So the program waits for every uncached read, but a buffered write usually does not wait for the disk. (It can still wait in some cases. For example, a write to part of a block that is not in memory must first read that block.) The price is that a crash before the delayed write loses that data, unless the program calls `fsync()`.

</details>

### Exercise 12 {#exercise-12}

A vsfs-style disk has 256 blocks of 4 KB. Block 0 is the superblock, block 1 the inode bitmap and block 2 the data bitmap. The inode table takes the next 8 blocks, and an inode is 256 bytes. (a) Which blocks hold the inode table, and how many inodes are there? (b) Which blocks form the data region, and how many are there? (c) Of the bits in the data bitmap's block, how many stand for a data block? ([Section 4.3](class-2.md#sec-4-3))

<details class="success answer" id="answer-12" markdown="1">
<summary>Answer 12 <span class="hint">click to show</span></summary>

The method is [Section 4.3](class-2.md#sec-4-3)'s: count the regions from block 0 in order. Figure R.5 shows the layout.

<figure markdown="1">
![Figure R.5. Answer 12. The 256-block disk: the superblock in block 0, the two bitmaps in blocks 1 and 2, the inode table in blocks 3 to 10, and the data region in blocks 11 to 255.](figs/ans_regions.svg){width=100%}
<figcaption markdown="1">Figure R.5. [Answer 12](#answer-12). The 256-block disk: the superblock in block 0, the two bitmaps in blocks 1 and 2, the inode table in blocks 3 to 10, and the data region in blocks 11 to 255.</figcaption>
</figure>

- (a) Blocks 0, 1 and 2 are taken, so the inode table starts at block 3. Its 8 blocks are blocks 3 to 10 (3 + 8 − 1 = 10). Each 4 KB block holds 4,096 / 256 = 16 inodes, so there are 8 × 16 = 128 inodes.
- (b) The data region is blocks 11 to 255. That is 256 − 11 = 245 blocks.
- (c) The data bitmap's block has 4,096 × 8 = 32,768 bits, and only 245 of them stand for a data block. The rest are unused.

Check: 1 + 1 + 1 + 8 + 245 = 256, every block of the disk.

</details>

### Exercise 13 {#exercise-13}

Use the model disk of [Section 4.3](class-2.md#sec-4-3) (the inode table starts at block 3, with 16 inodes of 256 bytes in each 4 KB block). (a) In which disk block does inode 45 sit, and how many bytes into that block does it start? (b) In which 512-byte sector does it start? (c) Where would inode 70 be? ([Section 4.3](class-2.md#sec-4-3) and [Section 5.2](class-2.md#sec-5-2))

<details class="success answer" id="answer-13" markdown="1">
<summary>Answer 13 <span class="hint">click to show</span></summary>

The method is [Section 5.2](class-2.md#sec-5-2)'s: multiply the inode number by the inode size, and add where the table starts. Figure R.6 shows the place.

<figure markdown="1">
![Figure R.6. Answer 13. Inode 45 is in block 5, the inode table's third block (inodes 32 to 47), in the second half of sector 46.](figs/ans_inode45.svg){width=100%}
<figcaption markdown="1">Figure R.6. [Answer 13](#answer-13). Inode 45 is in block 5, the inode table's third block (inodes 32 to 47), in the second half of sector 46.</figcaption>
</figure>

- (a) 45 × 256 = 11,520 bytes into the table. The table starts at block 3, which is 3 × 4,096 = 12,288 bytes from the start of the disk. So inode 45 starts at 12,288 + 11,520 = 23,808 bytes. In blocks: 23,808 / 4,096 = 5.81, so it is in disk block 5. Block 5 starts at 5 × 4,096 = 20,480, so inode 45 starts 23,808 − 20,480 = 3,328 bytes into it. Check another way: block 5 is the table's third block and holds inodes 32 to 47; inode 45 is 45 − 32 = 13 places in, and 13 × 256 = 3,328.
- (b) 23,808 / 512 = 46.5, so inode 45 starts in sector 46, halfway through it. Each 512-byte sector holds 2 inodes, and inode 45 is the second of the two in sector 46 (44 and 45). Check: block 5 starts at sector 5 × 8 = 40, and 3,328 / 512 = 6.5 sectors more gives 46.5.
- (c) Nowhere. The model's table has 4 × 16 = 64 inodes, numbered 0 to 63, so inode 70 does not exist on this disk. The number of inodes is fixed when the file system is made.

</details>

### Exercise 14 {#exercise-14}

An ext2 inode has 12 direct pointers, one indirect pointer, one double indirect pointer and one triple indirect pointer (this exercise does not need the last), and blocks are 4 KB, so a block of pointers holds 1,024 numbers. Block numbers within a file start at 0. (a) Which pointer reaches file block 5, file block 500, and file block 2000? Give the entry used in each block of pointers. (b) Once the inode is in memory, how many disk reads does each of the three blocks cost? ([Section 5.5](class-2.md#sec-5-5) and [Section 5.7](class-2.md#sec-5-7))

<details class="success answer" id="answer-14" markdown="1">
<summary>Answer 14 <span class="hint">click to show</span></summary>

The method is [Section 5.5](class-2.md#sec-5-5)'s: the first 12 blocks use direct pointers, the next 1,024 the indirect block, and the next 1,024 × 1,024 the double indirect pointer. Subtract each level before moving to the next. Figure R.7 shows the three paths.

<figure markdown="1">
![Figure R.7. Answer 14. File block 5 comes from direct pointer 5. File block 500 comes from entry 488 of the indirect block. File block 2000 comes from entry 0 of the double indirect block, then entry 964 of that indirect block.](figs/ans_pointers.svg){width=100%}
<figcaption markdown="1">Figure R.7. [Answer 14](#answer-14). File block 5 comes from direct pointer 5. File block 500 comes from entry 488 of the indirect block. File block 2000 comes from entry 0 of the double indirect block, then entry 964 of that indirect block.</figcaption>
</figure>

- File block 5: 5 is less than 12, so direct pointer 5 in the inode gives the disk block. One read, the data block itself.
- File block 500: 500 is 12 or more, so subtract 12: 488. That is less than 1,024, so the indirect block's entry 488 holds the number. Two reads: the indirect block, then the data block.
- File block 2000: 2000 − 12 = 1,988, which is 1,024 or more, so subtract 1,024 again: 964. Now the double indirect block is used. 964 / 1,024 is 0 with 964 left over, so entry 0 of the double indirect block leads to an indirect block, and entry 964 of that block leads to the data. Three reads: the double indirect block, the indirect block, the data block.

Check: the direct pointers cover blocks 0 to 11, the indirect block covers 12 to 12 + 1,024 − 1 = 1,035, and 500 lies between 12 and 1,035 while 2000 is past 1,035.

</details>

### Exercise 15 {#exercise-15}

In vsfs with nothing in memory but the superblock, a program opens `/a/b/c/f` for reading and calls `read()` once for 4,096 bytes; `f` is one block long. List every disk request in order, and count them. ([Section 6.4](class-2.md#sec-6-4))

<details class="success answer" id="answer-15" markdown="1">
<summary>Answer 15 <span class="hint">click to show</span></summary>

The method is [Section 6.4](class-2.md#sec-6-4)'s. Each directory on the path costs a read of its inode and a read of its data, and the file costs a read of its inode. Then each `read()` reads the inode, reads the data block, and writes the inode back for its last-accessed time. Figure R.8 lists the requests.

<figure markdown="1">
![Figure R.8. Answer 15. The 12 requests of opening /a/b/c/f and reading its one block: nine reads for open(), then a read of f's inode, a read of its data, and a write of its inode.](figs/ans_readpath.svg){width=100%}
<figcaption markdown="1">Figure R.8. [Answer 15](#answer-15). The 12 requests of opening /a/b/c/f and reading its one block: nine reads for open(), then a read of f's inode, a read of its data, and a write of its inode.</figcaption>
</figure>

- `open()`: read the root's inode, read the root's data (find `a`), read `a`'s inode, read `a`'s data (find `b`), read `b`'s inode, read `b`'s data (find `c`), read `c`'s inode, read `c`'s data (find `f`), read `f`'s inode. That is 9 reads.
- `read()`: read `f`'s inode, read `f`'s data block 0, write `f`'s inode. That is 3 requests.

In all, 9 + 3 = 12. Check by the rule: the root, `a`, `b` and `c` are 4 directories, 4 × 2 + 1 = 9 for `open()`, and 1 × 3 = 3 for the one block. No bitmap is read, because nothing is allocated.

</details>

### Exercise 16 {#exercise-16}

In vsfs with nothing in memory but the superblock, a program creates `/a/b/f` (the directories `a` and `b` already exist) and then writes 4 new blocks into it, one `write()` per block. How many disk requests does it make? List the requests of the creation, and of one `write()`. ([Section 6.6](class-2.md#sec-6-6))

<details class="success answer" id="answer-16" markdown="1">
<summary>Answer 16 <span class="hint">click to show</span></summary>

The method is [Section 6.6](class-2.md#sec-6-6)'s. Figure R.9 lists the requests.

<figure markdown="1">
![Figure R.9. Answer 16. Creating /a/b/f takes 12 requests: six reads along the path, the inode bitmap read and written, the name written into b's data, f's inode block read and written, and b's inode written. Each write() of a new block then takes 5.](figs/ans_create.svg){width=100%}
<figcaption markdown="1">Figure R.9. [Answer 16](#answer-16). Creating /a/b/f takes 12 requests: six reads along the path, the inode bitmap read and written, the name written into b's data, f's inode block read and written, and b's inode written. Each write() of a new block then takes 5.</figcaption>
</figure>

- The creation: walk the path, reading the root's inode and data, `a`'s inode and data, and `b`'s inode and data (6; `f` does not exist yet). Read and write the inode bitmap to take a free inode (2). Write the new name into `b`'s data (1). Read and write the block that holds `f`'s new inode, to set it up (2). Write `b`'s inode, whose size and times changed (1). That is 6 + 2 + 1 + 2 + 1 = 12.
- Each `write()` of a new block: read `f`'s inode, read and write the data bitmap to take a free block, write the data block, and write `f`'s inode with the new block number. That is 5.

In all, 12 + 4 × 5 = 12 + 20 = 32 requests. Check against [Section 6.6](class-2.md#sec-6-6): creating `/notes/todo` walked 2 directories, so its creation cost 2 × 2 + 6 = 10. Here the walk has one more directory, which adds 2 reads: 10 + 2 = 12.

</details>

### Exercise 17 {#exercise-17}

An ext2 directory block of 4,096 bytes holds five entries whose record lengths are 12, 12, 20, 12 and 16 bytes, and after them one last entry. What record length does the last entry show, and why is it so large? ([Section 6.2](class-2.md#sec-6-2))

<details class="success answer" id="answer-17" markdown="1">
<summary>Answer 17 <span class="hint">click to show</span></summary>

The method is [Section 6.2](class-2.md#sec-6-2)'s: in ext2 the last entry of a block stretches to the end of the block, so its record length is the block size minus the lengths of the entries before it. The five entries take 12 + 12 + 20 + 12 + 16 = 72 bytes, so the last one shows 4,096 − 72 = 4,024. It is large because it counts all the unused space after its name. A new entry can later be placed in that space, and then the old last entry's record length shrinks.

</details>

### Exercise 18 {#exercise-18}

A program opens `/e1/e2/e3/e4/e5/e6/e7/e8/e9/e10/e11/e12/data.txt`. (a) With nothing in memory but the superblock, how many disk reads does `open()` make? (b) The program closes the file and opens it again right away. With a cache that kept every block, how many disk reads does the second `open()` make? ([Section 6.4](class-2.md#sec-6-4), [Section 7.1](class-2.md#sec-7-1) and [Section 7.2](class-2.md#sec-7-2))

<details class="success answer" id="answer-18" markdown="1">
<summary>Answer 18 <span class="hint">click to show</span></summary>

The method is [Section 7.1](class-2.md#sec-7-1)'s count, with [Section 7.2](class-2.md#sec-7-2)'s cache.

- (a) The path passes through the root and the 12 directories `e1` to `e12`, which is 13 directories. Each costs 2 reads, its inode and its data, and the file's inode costs 1 more: 13 × 2 + 1 = 27 reads. Check by counting: the names after the root are 13 (`e1` to `e12` and `data.txt`), and the last of them costs 1 read, not 2, so 2 + 12 × 2 + 1 = 27.
- (b) None. Every one of those 27 blocks was read moments ago and is still in the cache, so the second `open()` finds each of them in memory and asks the disk for nothing.

</details>

### Exercise 19 {#exercise-19}

The capture `c2_blocks.out` of [Section 5.7](class-2.md#sec-5-7) shows two files of the ext2 image. For `big` it printed `Size: 61440` and the block list `(0-11):19-30, (IND):31, (12-14):32-34`; for `foo/bar` it printed `Size: 12288` and `(0-2):16-18`. (a) How many 4 KB blocks does each file hold? (b) Which disk block holds block 13 of `big`, and which holds block 5? (c) With `big`'s inode already in memory and nothing else, how many disk reads does each of those two blocks cost? ([Section 5.7](class-2.md#sec-5-7))

<details class="success answer" id="answer-19" markdown="1">
<summary>Answer 19 <span class="hint">click to show</span></summary>

The method is [Section 5.7](class-2.md#sec-5-7)'s reading of `debugfs`: each pair is file blocks, then disk blocks.

- (a) `big`: 61,440 / 4,096 = 15 blocks. `foo/bar`: 12,288 / 4,096 = 3 blocks.
- (b) Block 13 of `big` is in the range `(12-14):32-34`, which starts at file block 12 on disk block 32, so block 13 is disk block 33. Block 5 is in `(0-11):19-30`, which starts at disk block 19, so block 5 is disk block 19 + 5 = 24.
- (c) Block 5 is reached through a direct pointer in the inode, so it costs 1 read, disk block 24. Block 13 is past the 12 direct pointers, so its number is in the indirect block, disk block 31: 2 reads, block 31 and then block 33.

Check: `big` uses disk blocks 19 to 34, which is 16 blocks: its 15 data blocks and the indirect block.

</details>

### Exercise 20 {#exercise-20}

In your own words: what does a cache in memory save, what does holding writes back save, and what does each one cost? Why would a database call `fsync()`? ([Section 7.2](class-2.md#sec-7-2), [Section 7.6](class-2.md#sec-7-6) and [Extra 4](class-1.md#extra-4))

<details class="success answer" id="answer-20" markdown="1">
<summary>Answer 20 <span class="hint">click to show</span></summary>

A cache keeps recently used disk blocks in memory, so a second request for the same block needs no disk at all. The second open of a long path, or the second read of a file, needs no disk reads ([Section 7.2](class-2.md#sec-7-2)). Writes are another matter: an update such as the last-accessed time of [Section 6.4](class-2.md#sec-6-4) still reaches the disk, later, as a held-back write. Its cost is memory; in many systems today one page cache shares memory with programs, so it takes what the programs do not need. Holding writes back lets several changes to one block go out as one write. It lets the writes go out in an order that suits the disk. And some never go out at all, for a file deleted soon after it is made ([Section 7.6](class-2.md#sec-7-6)). Its cost is safety: a crash loses the writes still waiting in memory. A database must not lose data it has accepted, so it calls `fsync()`, which returns only when that file's data is on the disk ([Extra 4](class-1.md#extra-4)).

</details>
