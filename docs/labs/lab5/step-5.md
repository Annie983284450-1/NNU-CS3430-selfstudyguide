# Step 5. `nblocks()`: how much disk does a file really use?

## 5.1 Why this step

The question: how much disk does a file really use?

`ls` prints a file's size in bytes. That is how much data is in it, not how
much disk it occupies. A file also needs the blocks that hold its block map:
the singly-indirect block, the doubly-indirect block and the second-level
blocks under it. You add a system call, `nblocks(path)`, that walks a file's
block map and counts every block the file holds, data and map together.

It is the walk you wrote for `itrunc` in [Step 2](step-2.md), with one change: it counts
where `itrunc` frees.

The picture: `ls` tells you how many pages of writing are in the binder.
`nblocks` also counts the divider pages that say where everything is.

In a real system: this is the difference between `ls -l` (size in bytes)
and `du` (blocks allocated) on Linux. `stat somefile` prints both, as
`Size` and `Blocks`.

## 5.2 The picture

```
   int nblocks(const char *path);       -1 if the path does not exist

   user program            kernel/sysfile.c            kernel/fs.c
   nblocks("nbf2") --->    sys_nblocks()        --->   countblocks(ip)
                             namei, ilock                walks ip->addrs[]
                             n = countblocks(ip)         returns the count
                             iunlockput

   A file of 13 data blocks (nbf2 in the test):

   addrs[0..10]  ----> 11 data blocks                        count 11
   addrs[11]     ----> indirect block                        count  1
                          [0] ----> data block               count  1
                          [1] ----> data block               count  1
   addrs[12]     =  0  (never allocated)                     count  0
                                                             --------
                                                 nblocks  =        14
   ls would say 13,312 bytes, which is 13 blocks.
```

The walk lives in `fs.c` because that is where the block map is known. The
system call wrapper lives in `sysfile.c` with the other file system calls.
`defs.h` is how one file's function is made known to the other.

## 5.3a Procedure, part A: the plumbing

**`kernel/syscall.h`.** After line 24, `#define SYS_readlink 23`:

```c
#define SYS_nblocks  24
```

**`kernel/syscall.c`, two lines.** After line 105,
`extern uint64 sys_readlink(void);`:

```c
extern uint64 sys_nblocks(void);
```

and in the table, after `[SYS_readlink] sys_readlink,` (line 133 now):

```c
[SYS_nblocks] sys_nblocks,
```

**`user/user.h`.** After line 22, `int readlink(const char*, char*, int);`:

```c
int nblocks(const char*);
```

**`user/usys.pl`.** After line 40, `entry("readlink");`:

```perl
entry("nblocks");
```

**`kernel/defs.h`.** This one is new in this step. After line 55,
`void            itrunc(struct inode*);`:

```c
int             countblocks(struct inode*);
```

## 5.3b Procedure, part B: `countblocks()` in `kernel/fs.c`

Find the end of `itrunc`: line 533 is its closing `}`, line 534 is empty,
and line 535 is the comment `// Copy stat information from inode.` Add the
block below after line 533. It starts with an empty line. Fill the two
blanks.

```c

// NNU: count every disk block a file actually occupies -- its data blocks plus
// the indirect and doubly-indirect blocks that hold the block map (the way `du`
// counts).  Walks the same on-disk structure itrunc() frees, but counts instead
// of freeing.  Caller must hold ip->lock.
int
countblocks(struct inode *ip)
{
  int i, j, n = 0;
  struct buf *bp;
  uint *a;

  // direct blocks
  for(i = 0; i < ________; i++)
    if(ip->addrs[i])
      n++;

  // singly-indirect: the indirect block itself, plus the data blocks it names
  if(ip->addrs[NDIRECT]){
    n++;
    bp = bread(ip->dev, ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT; j++)
      if(a[j])
        n++;
    brelse(bp);
  }

  // doubly-indirect: the top block, each singly-indirect block, and their data
  if(ip->addrs[NDIRECT+1]){
    n++;
    bp = bread(ip->dev, ip->addrs[________]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT; j++){
      if(a[j]){
        n++;
        struct buf *bp2 = bread(ip->dev, a[j]);
        uint *a2 = (uint*)bp2->data;
        for(int k = 0; k < NINDIRECT; k++)
          if(a2[k])
            n++;
        brelse(bp2);
      }
    }
    brelse(bp);
  }

  return n;
}
```

## 5.3c Procedure, part C: `sys_nblocks()`, at the end of `kernel/sysfile.c`

The last line of the file is now line 609, the `}` that closes
`sys_readlink`. Add the block below after it. It starts with an empty line.
Fill the blank.

```c

// nblocks(path): number of disk blocks the file at path occupies, or -1.
// countblocks() (in fs.c) walks the inode's on-disk block map.
uint64
sys_nblocks(void)
{
  char path[MAXPATH];
  struct inode *ip;
  int n;

  if(argstr(0, path, MAXPATH) < 0)
    return -1;

  begin_op();
  if((ip = namei(path)) == 0){
    end_op();
    return -1;
  }
  ilock(ip);
  n = ________(ip);
  iunlockput(ip);
  end_op();
  return n;
}
```

## 5.3d Procedure, part D: `Makefile`

Line 266 is `$U/_readlinktest`, the last program in the list. Replace that
one line with these two (one Tab in front of each):

```make
	$U/_readlinktest\
	$U/_nblockstest
```

`user/nblockstest.c` already exists.

Then rebuild and run.

**On Ubuntu (or Mac), in the lab folder:**

```
$ make qemu
```

**At the xv6 `$` prompt:**

```
$ nblockstest
```

## 5.4 You should see

```
$ nblockstest
nblocks_test: ok
```

One line, at once. `nblockstest` writes two files. `nbf1` has 4 blocks, all
direct, and must count 4. `nbf2` has `NDIRECT + 2` = 13 blocks, the file in
the picture, and must count 14. On a wrong count it prints
`nblocks_test: FAIL` with the number it wanted and the number it got.

!!! theory "Connect to theory: size in bytes, and blocks on the disk"

    **What the theory says.** `stat` prints two different numbers for a file: Size, the
    bytes in the file, and Blocks, the room set aside for it on the disk
    ([Week 12, Section 3.2](../../w12/class-1.md#sec-3-2)). An indirect block is taken from the
    data region like any data block, but it holds none of the file's data
    ([Week 12, Section 5.5](../../w12/class-2.md#sec-5-5)).

    **What this run showed.** `nblockstest` printed `ok`: the 4-block file `nbf1` counted
    4, and `nbf2`, which holds 13 blocks of data, counted 14.

    **Why the run confirms the theory.** The first 11 blocks of `nbf2` hang off the direct
    entries. Blocks 12 and 13 need the indirect block, and that block is the 14th. `ls`
    would print 13,312 bytes for `nbf2`, which is 13 blocks, and it has no column for the
    block that holds the map. `nbf1` fits in the direct entries, has no map block, and so
    its two numbers agree.

The grader has a test for this step: `./grade-lab-fs nblocks` on Ubuntu
(quit xv6 first).

??? success "5.5a The answer: the three blanks"

    `for(i = 0; i < NDIRECT; i++)`,
    `bp = bread(ip->dev, ip->addrs[NDIRECT+1]);` and `n = countblocks(ip);`.

??? success "5.5b The answer: `countblocks()`, complete (lines 535 to 582 of `kernel/fs.c`)"

    ```c linenums="535"
    // NNU: count every disk block a file actually occupies -- its data blocks plus
    // the indirect and doubly-indirect blocks that hold the block map (the way `du`
    // counts).  Walks the same on-disk structure itrunc() frees, but counts instead
    // of freeing.  Caller must hold ip->lock.
    int
    countblocks(struct inode *ip)
    {
      int i, j, n = 0;
      struct buf *bp;
      uint *a;

      // direct blocks
      for(i = 0; i < NDIRECT; i++)
        if(ip->addrs[i])
          n++;

      // singly-indirect: the indirect block itself, plus the data blocks it names
      if(ip->addrs[NDIRECT]){
        n++;
        bp = bread(ip->dev, ip->addrs[NDIRECT]);
        a = (uint*)bp->data;
        for(j = 0; j < NINDIRECT; j++)
          if(a[j])
            n++;
        brelse(bp);
      }

      // doubly-indirect: the top block, each singly-indirect block, and their data
      if(ip->addrs[NDIRECT+1]){
        n++;
        bp = bread(ip->dev, ip->addrs[NDIRECT+1]);
        a = (uint*)bp->data;
        for(j = 0; j < NINDIRECT; j++){
          if(a[j]){
            n++;
            struct buf *bp2 = bread(ip->dev, a[j]);
            uint *a2 = (uint*)bp2->data;
            for(int k = 0; k < NINDIRECT; k++)
              if(a2[k])
                n++;
            brelse(bp2);
          }
        }
        brelse(bp);
      }

      return n;
    }
    ```

??? success "5.5c The answer: `sys_nblocks()`, complete (lines 611 to 633 of `kernel/sysfile.c`)"

    ```c linenums="611"
    // nblocks(path): number of disk blocks the file at path occupies, or -1.
    // countblocks() (in fs.c) walks the inode's on-disk block map.
    uint64
    sys_nblocks(void)
    {
      char path[MAXPATH];
      struct inode *ip;
      int n;

      if(argstr(0, path, MAXPATH) < 0)
        return -1;

      begin_op();
      if((ip = namei(path)) == 0){
        end_op();
        return -1;
      }
      ilock(ip);
      n = countblocks(ip);
      iunlockput(ip);
      end_op();
      return n;
    }
    ```

??? success "5.5d The answer: the plumbing and the final `Makefile` block"

    The six plumbing lines are the listings in 5.3a. The `Makefile` block,
    lines 262 to 268, as it is at the end of the lab:

    ```make
    ifeq ($(LAB),fs)
    UPROGS += \
    	$U/_bigfile\
    	$U/_symlinktest\
    	$U/_readlinktest\
    	$U/_nblockstest
    endif
    ```

??? success "5.5e Reading the answer"

    Put `countblocks` (lines 539 to 582) next to your `itrunc` (lines 485 to
    533) and read them side by side.

    - Lines 547 to 549 are `itrunc`'s first loop with `n++` in place of `bfree`.
    - Lines 552 to 560, the singly-indirect block. Line 553 counts the indirect
      block itself; that line is the whole difference between "blocks of data"
      and "blocks on disk". Then the block is read and every nonzero entry is
      counted. An entry that is zero is a block the file never wrote.
    - Lines 563 to 579, the doubly-indirect tree: one for the top block (line
      564), one for each second-level block that exists (line 569), one for
      each data block under it (line 574).
    - Every `bread` has its `brelse` (lines 554 and 559, 565 and 578, 570 and
      575), as in `bmap`. Nothing is changed, so there is no `log_write`.
    - Nothing here takes a lock. The comment on line 538 says why that is
      allowed: the caller must hold `ip->lock`.

    `sys_nblocks` (lines 613 to 633) is the caller. `namei` finds the inode,
    `ilock` locks it and reads it from disk if it is not in memory yet, and only
    then is `countblocks` called. `begin_op` and `end_op` are there because
    `iunlockput` can free an inode (if the file was deleted while we held it),
    and freeing writes to the disk.

!!! question "Think"

    `nblockstest` checks a 4-block file and a 13-block file. Work out, on
    paper, what `nblocks("big.file")` returns after `bigfile` has written its
    65,803 blocks. List each kind of block and how many there are. What
    fraction of the file's disk space is block map and not data? Then compare
    with [Step 2](step-2.md): what is the connection between this number and the number of
    blocks `rm big.file` has to free?

    Answer it in your own words before you read on. The answer is not printed here.
