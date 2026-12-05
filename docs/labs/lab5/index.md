# Lab 5 · fs: large files, and symbolic links

This is Lab 5, step by step: the kernel code you add, one page per step.
Each step has the same shape:

0. Why: the one question this step answers, and an everyday picture of it.
1. A picture: what the kernel does underneath.
2. Procedure: the commands you type on your own laptop, and the exact edits to make.
3. You should see: the real output, captured on a real run.
4. The answer: the complete standard code for the step, folded in a box. Try the step
   first, then open the box and check yours line by line.
5. Connect to theory: where the run proves something from the theory classes, a box
   links to that section of the self-study guide and says why the output confirms it.
6. Think: one question. Its answer is not printed here. Answer it in your own words.

## The seven steps, and the one idea behind them

Lab 4 was about CPUs sharing kernel data. Lab 5 is about the disk. A disk is
only a long row of numbered blocks, 1,024 bytes each in xv6. A file system is
the bookkeeping that turns that row into named files. The center of the
bookkeeping is the inode: one small record per file that says how big the
file is and which blocks hold its data. Every step of this lab reads or
changes what an inode can say.

| Step | What you do | The question it answers |
|---|---|---|
| 0 | run `bigfile` on the starter | How big can an xv6 file get, and what sets the limit? |
| 1 | a doubly-indirect block in `bmap()` | How does a fixed-size inode reach 65,803 blocks? |
| 2 | free the new blocks in `itrunc()` | What happens to a file's blocks when the file is deleted? |
| 3 | `symlink()`, and `open()` follows links | How can a file be a pointer to another file's name? |
| 4 | `readlink()` | How do you read a link itself, without following it? |
| 5 | `nblocks()` | How much disk does a file really use? |
| 6 | `time.txt` and `make grade` | Did it all hold together? |

Within a step the numbering is always the same: `.1` why, `.2` the picture, `.3` the
procedure (`.3a`, `.3b` for its parts), `.4` you should see, `.5` the answer (`.5a`,
`.5b`, ... and a "reading the answer" section), `.6` think. So "2.3" always means
[Step 2](step-2.md)'s procedure.

Unlike Lab 4, nothing in this lab depends on how many cores your laptop has.
Everyone should see the same output and the same score. Only the times
differ: `bigfile` writes and reads back 65,803 blocks, one at a time, and
that takes one to four minutes depending on your laptop.

## What you will create

One new file, in [Step 6](step-6.md) (`time.txt`). The test programs (`bigfile`,
`leaktest`, `symlinktest`, `readlinktest`, `nblockstest`) are already written
and are in `user/`. What you write is kernel code, plus the plumbing for three new
system calls.

| What | Where | Step |
|---|---|---|
| `NDIRECT` 11, `NDINDIRECT`, `MAXFILE`, `addrs[NDIRECT+2]` | `kernel/fs.h` | 1 |
| `addrs[NDIRECT+2]` in the in-memory inode | `kernel/file.h` | 1 |
| the doubly-indirect case in `bmap()` | `kernel/fs.c` | 1 |
| the doubly-indirect case in `itrunc()` | `kernel/fs.c` | 2 |
| `T_SYMLINK`, `O_NOFOLLOW` | `kernel/stat.h`, `kernel/fcntl.h` | 3 |
| the `symlink` system call: one line each | `kernel/syscall.h`, `kernel/syscall.c` (two lines), `user/user.h`, `user/usys.pl` | 3 |
| `sys_symlink()`, and the link-following loop in `sys_open()` | `kernel/sysfile.c` | 3 |
| the `readlink` system call: the same four plumbing files, and `sys_readlink()` | as [Step 3](step-3.md), `kernel/sysfile.c` | 4 |
| the `nblocks` system call: the same four plumbing files, `countblocks()`, its prototype, and `sys_nblocks()` | as [Step 3](step-3.md), `kernel/fs.c`, `kernel/defs.h`, `kernel/sysfile.c` | 5 |
| one test program per step in `UPROGS` | `Makefile` | 3, 4, 5 |
| the hours you spent | `time.txt` (new) | 6 |

Twelve files in all (`fs.h`, `file.h`, `fs.c`, `stat.h`, `fcntl.h`,
`syscall.h`, `syscall.c`, `user.h`, `usys.pl`, `sysfile.c`, `defs.h`,
`Makefile`) plus `time.txt`. `fs.c` is edited in three steps, `sysfile.c` in
three, and the four plumbing files and the `Makefile` in three.

Everything in this lab runs in `lab5-fs-student`, the lab folder. It is a
fresh copy of xv6. Nothing you wrote in Labs 1 to 4 is in it, and nothing
from those labs is needed. Keep two terminals open in that folder: one for
xv6 (`make qemu`), one for editing.

Two prompts look the same. Your Ubuntu (or Mac) terminal shows a `$`, and so
does xv6 once it has booted. They are different machines. `make`, `nano`,
`grep -n` and `pwd` are Ubuntu commands. `bigfile`, `leaktest`,
`symlinktest`, `readlinktest`, `nblockstest`, and the `ls` and `rm` in the
steps below are xv6 commands: you type them after `make qemu` has printed
`xv6 kernel is booting` and `init: starting sh`, until you quit with Ctrl-a
then x. Every command block in this lab is labeled either **On Ubuntu (or
Mac), in the lab folder** or **At the xv6 `$` prompt**. If you type `make` at
the xv6 prompt you get `exec make failed`. If you type `bigfile` at the
Ubuntu prompt you get a `command not found` message.

Line numbers. Every edit in this lab says "line N" for the file as it is at
that moment, after the edits that come before it. Do the edits in the order
given and the numbers will match. To see line numbers, use
`grep -n 'some text' kernel/fs.c` on Ubuntu, or turn them on in your editor
(`nano -l kernel/fs.c`). If a number is off by one or two, you have an extra
or missing blank line somewhere; find the line by its text instead.

Blanks. Some Procedure blocks have a blank, a short row of underscores such
as `________`. Fill it yourself first. The answers are in the folded "The
answer" section of the same step. A block with a blank in it does not
compile until the blank is filled.

Kernel functions you will meet. The code in this lab calls a handful of
functions that already exist in xv6. You do not write them, but the code
reads much more easily once you know what each one does:

| Function | What it does |
|---|---|
| `bread(dev, n)` | gives you block number `n` of the disk as a locked buffer `bp`; its 1,024 bytes are `bp->data` |
| `brelse(bp)` | gives the buffer back; every `bread` needs one |
| `log_write(bp)` | says "I changed this buffer"; without it the change never reaches the disk |
| `balloc(dev)` | finds a free disk block, marks it used, and returns its number (0 if the disk is full) |
| `bfree(dev, n)` | marks block `n` free again |
| `namei(path)` | looks a path up and returns its inode (0 if there is no such file) |
| `ilock(ip)`, `iunlockput(ip)` | lock an inode before using it; unlock it and let go of it when done |
| `begin_op()`, `end_op()` | start and end a group of disk changes that must happen together |
| `readi(ip, user, addr, off, n)`, `writei(...)` | read or write `n` bytes of a file at offset `off`; `user` is 1 if `addr` is an address in a user program, 0 if it is in the kernel |

One thing about this lab's xv6: its disk is bigger than in the other labs.
The disk is the file `fs.img`, and this lab sets it to 70,000 blocks
(`FSSIZE` in `kernel/param.h`, line 17). A 65,803-block file fits on it
once. It does not fit twice, and [Step 2](step-2.md) uses that. `make qemu` builds a
fresh `fs.img` every time (it first renames the old one to `fs.img.bk`). So
every `make qemu` starts with a clean disk, and any file you made inside
xv6 is gone after the next `make qemu`. That is why commands that belong
together are always in one xv6 block in this lab.

Where this connects to the theory: the first class of [Week 12](../../w12/index.md) gave the
vocabulary: a file is a row of bytes whose real name is a number, the inode number
([Section 1.3](../../w12/class-1.md#sec-1-3)); a directory is a list of names, each with its
inode number ([Section 1.4](../../w12/class-1.md#sec-1-4)); a hard link is a second name for
the same inode ([Section 3.6](../../w12/class-1.md#sec-3-6)); a symbolic link is a small file
that holds a path ([Section 3.9](../../w12/class-1.md#sec-3-9)). The second class showed how an
inode finds its data blocks through direct pointers, an indirect pointer and a double
indirect pointer ([Section 5.5](../../w12/class-2.md#sec-5-5)), and why: most files are small
([Section 5.6](../../w12/class-2.md#sec-5-6)). [Section 5.8](../../w12/class-2.md#sec-5-8) reads
xv6's `bmap()`, the function you extend in [Step 1](step-1.md). The file system chapter of the xv6
book describes the code you edit here, `bmap`, `itrunc`, `readi` and `writei`. From
Lab 2 you reuse the route a system call takes, and from Lab 3 the difference between a
user address and a kernel address.
