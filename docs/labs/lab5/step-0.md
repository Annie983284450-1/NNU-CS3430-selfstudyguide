# Step 0. The starter: how big can a file get? (do it first)

## 0.1 Why this step

The question: how big can an xv6 file get, and what sets the limit?

Everything in Steps 1 and 2 is measured against the starter, so run the
starter first and write its number down.

The picture: an inode is an index card for one file. The card has room for
13 block numbers and no more, because every card on the disk is the same
size. Twelve of the lines on the card name data blocks directly. The
thirteenth names a block that is itself a list of 256 more block numbers.
When both are full, the card has nothing left to write on, and the file
cannot grow.

## 0.2 The picture

```
   struct dinode, on disk, 64 bytes        (kernel/fs.h, starter)

   type, major, minor, nlink, size
   addrs[0]   ----> data block   \
   addrs[1]   ----> data block    |   NDIRECT = 12 direct blocks
     ...                          |
   addrs[11]  ----> data block   /
   addrs[12]  ----> indirect block: 256 block numbers
                       [0]   ----> data block   \
                       [1]   ----> data block    |  NINDIRECT = 1024 / 4 = 256 blocks
                        ...                      |
                       [255] ----> data block   /

   MAXFILE = NDIRECT + NINDIRECT = 12 + 256 = 268 blocks = 274,432 bytes
```

## 0.3 Procedure

**On Ubuntu (or Mac), in the lab folder:**

```
$ cd ~/lab5-fs-student
$ pwd
$ ls
$ make clean
$ make qemu
```

`pwd` must start with `/home/`, not `/mnt/c/` (on Windows the lab must be in
your Ubuntu home folder, exactly as in Labs 1 to 4). `ls` should show
`Makefile`, `user`, `kernel`, `mkfs` and `grade-lab-fs` side by side. If it
also shows another `lab5-fs-student`, you have a folder inside a folder; work
in the one where `Makefile` and `user/` sit next to each other.

`make clean` once at the start of the lab, then never again; it prints a few
`rm` lines and that is normal. `make qemu` prints the build (a few seconds
to a minute, depending on your laptop), then `xv6 kernel is booting`, then `init: starting sh` and
the `$` prompt. This lab's xv6 runs on one CPU (the Makefile sets `CPUS := 1`
for it), so the `hart N starting` lines you saw in Lab 4 do not appear.

**At the xv6 `$` prompt:**

```
$ bigfile
$ ls
$ symlinktest
```

On the starter, `bigfile` finishes in a second. Read what `bigfile` printed
before you type `ls`: `ls` prints about 25 lines and scrolls it
off the top of the window.

## 0.4 You should see

`bigfile` on the starter:

```
$ bigfile
..
wrote 268 blocks
bigfile: file is too small
```

and the first and the last lines of `ls`:

```
$ ls
.              1 1 1024
..             1 1 1024
README         2 2 2425
```

```
console        3 24 0
big.file       2 25 274432
```

`bigfile` writes one block at a time to a new file called `big.file` until
`write` refuses. It prints a dot for every 100 blocks, so two dots is 200 and
some. Then it prints how many blocks it wrote, and it wants 65,803. The
starter stops at 268.

Read the `ls` lines. The columns are name, type, inode number and size in
bytes. Type 2 is a regular file, type 1 a directory, type 3 a device.
`big.file` is 274,432 bytes, which is 268 times 1,024. Between `README` and
`console` there are about twenty lines, one per program on the disk (`cat`,
`echo`, `sh`, ...). They are cut here because the sizes of the programs
differ a little from one laptop to another. The inode numbers do not: every
`make qemu` builds the same fresh disk, so `big.file` is inode 25 for
everyone.

!!! theory "Connect to theory: a fixed-size inode sets the largest file"

    **What the theory says.** An inode is a record of a fixed size, so it has room for a
    fixed number of block numbers. Direct pointers name data blocks. One more pointer names
    an indirect block, a block that holds only block numbers
    ([Week 12, Sections 5.4](../../w12/class-2.md#sec-5-4) and [5.5](../../w12/class-2.md#sec-5-5)).
    What those entries can name is the largest file the inode can describe.
    [Section 5.8](../../w12/class-2.md#sec-5-8) reads the two lines of xv6's `kernel/fs.h` that
    set the sizes.

    **What this run showed.** On the starter, `bigfile` printed `wrote 268 blocks` and
    `file is too small`, and `ls` showed `big.file` at 274,432 bytes.

    **Why the run confirms the theory.** The disk has 70,000 blocks, and almost all of
    them were free when `write` refused. So the disk was not full. The file stopped
    growing because its inode had no entry left that could name one more block. The limit
    belongs to the inode's layout, which is why the number is the same on every laptop.

`symlinktest` on the starter:

```
$ symlinktest
exec symlinktest failed
```

`exec symlinktest failed` is the shell saying there is no such program on
xv6's disk. `user/symlinktest.c` is in the folder, but it is not in the
Makefile's `UPROGS` list yet, because it calls a system call that does not
exist yet. [Step 3](step-3.md) adds both. The same is true of `readlinktest` ([Step 4](step-4.md)) and
`nblockstest` ([Step 5](step-5.md)). `leaktest`, the test for [Step 2](step-2.md), is different: it
needs no new system call, so it is on the disk from the start. On the
starter it only prints `leaktest: MAXFILE is 268 blocks; do Step 1 first`.

Quit xv6 with Ctrl-a then x. Write down your starter number, 268.

!!! question "Think"

    The starter's `bigfile` stops at exactly 268 blocks on every machine. Which
    two constants in `kernel/fs.h` add up to 268, and what is each one counting?
    Before you run [Step 1](step-1.md), predict the new limit if one of the 12 direct entries
    is turned into a pointer to a block of 256 pointers to indirect blocks. Show
    the arithmetic.

    Answer it in your own words before you read on. The answer is not printed here.
