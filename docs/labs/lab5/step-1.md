# Step 1. Large files: a doubly-indirect block

## 1.1 Why this step

The question: how does a fixed-size inode reach 65,803 blocks?

The inode cannot grow: every inode on disk is 64 bytes, and 16 of them fill
one block exactly. So the 13 entries of `addrs[]` are all you get. The trick
is to change what one entry means. You give up one direct entry and make it
a doubly-indirect entry: it names a block of 256 block numbers, and each of
those names an indirect block of 256 more.

The picture: the index card still has 13 lines. Eleven of them name pages
directly. The twelfth names a page that is a list of 256 pages. The
thirteenth names a page that is a list of 256 lists. You gave up one page
you could reach in one hop, and gained 65,536 pages you can reach in three.

## 1.2 The picture

```
   struct dinode after Step 1: still 13 entries, still 64 bytes

   addrs[0..10]  ----> 11 data blocks                         NDIRECT = 11

   addrs[11]     ----> indirect block
                          [0..255] ----> 256 data blocks      NINDIRECT = 256

   addrs[12]     ----> doubly-indirect block
                          [0]   ----> indirect block [0..255] ----> 256 data blocks
                          [1]   ----> indirect block [0..255] ----> 256 data blocks
                           ...                                      NDINDIRECT =
                          [255] ----> indirect block [0..255] ----> 256 x 256 = 65,536

   MAXFILE = 11 + 256 + 65,536 = 65,803 blocks

   bmap(ip, bn): "which disk block holds block number bn of this file?"

     bn < 11                    ->  ip->addrs[bn]
     bn - 11 < 256              ->  read block addrs[11], take entry [bn - 11]
     bn - 11 - 256 < 65,536     ->  read block addrs[12], take entry [(bn-267) / 256]
                                    read that block,      take entry [(bn-267) % 256]
```

`bmap` is the only function that knows this layout when a file is read or
written. `readi` and `writei` call it once per block and never look at
`addrs[]` themselves. If the entry it needs is zero, `bmap` allocates a new
block with `balloc`, stores its number in the entry, and returns it. That is
how a file grows.

## 1.3a Procedure, part A: the layout, `kernel/fs.h` and `kernel/file.h`

**`kernel/fs.h`, lines 27 to 29.** Replace these three lines

```c
#define NDIRECT 12
#define NINDIRECT (BSIZE / sizeof(uint))
#define MAXFILE (NDIRECT + NINDIRECT)
```

with these four. Fill the two blanks.

```c
#define NDIRECT ____
#define NINDIRECT (BSIZE / sizeof(uint))
#define NDINDIRECT (NINDIRECT * ________)
#define MAXFILE (NDIRECT + NINDIRECT + NDINDIRECT)
```

**`kernel/fs.h`, line 39** (it was line 38 before the edit above), inside
`struct dinode`. Replace `uint addrs[NDIRECT+1];   // Data block addresses`
with:

```c
  uint addrs[NDIRECT+2];   // Data block addresses (direct, singly-, doubly-indirect)
```

**`kernel/file.h`, line 29**, inside `struct inode`. This is the copy of the
inode the kernel keeps in memory while a file is in use. Replace
`uint addrs[NDIRECT+1];` with:

```c
  uint addrs[NDIRECT+2];
```

The two arrays must be the same length. `ilock` copies the disk inode's
`addrs` into the memory inode and `iupdate` copies it back, both with
`sizeof(ip->addrs)`. If you change one file and forget the other, the build
stops with `error: static assertion failed: "addrs[] in kernel/file.h and in
kernel/fs.h are not the same size: change both"`. That check is the last
line of `kernel/fs.c`; it is already there.

## 1.3b Procedure, part B: `bmap()` in `kernel/fs.c`

Open `kernel/fs.c` and find `bmap` (line 406). Line 441 is the `}` that
closes the singly-indirect case, `if(bn < NINDIRECT){`. Line 442 is empty and
line 443 is `panic("bmap: out of range");`. Insert the block below after
line 441, so that it sits between that `}` and the empty line. Fill the
three blanks.

```c
  bn -= NINDIRECT;

  if(bn < NDINDIRECT){
    // Doubly-indirect block: addrs[NDIRECT+1] -> block of NINDIRECT pointers,
    // each pointing to a block of NINDIRECT data-block pointers.
    if((addr = ip->addrs[NDIRECT+1]) == 0){
      addr = balloc(ip->dev);
      if(addr == 0)
        return 0;
      ip->addrs[________] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    uint idx = bn / ________;              // which second-level block
    if((addr = a[idx]) == 0){
      addr = balloc(ip->dev);
      if(addr){
        a[idx] = addr;
        log_write(bp);
      }
    }
    brelse(bp);
    if(addr == 0)
      return 0;
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    uint off = bn % ________;               // which entry in that block
    if((addr = a[off]) == 0){
      addr = balloc(ip->dev);
      if(addr){
        a[off] = addr;
        log_write(bp);
      }
    }
    brelse(bp);
    return addr;
  }
```

Two rules this block follows, and yours must too. Every `bread` has a
matching `brelse`: `bread` locks a buffer in the kernel's small block cache
(30 buffers), and a buffer that is never released is lost. Every block whose
contents you changed gets a `log_write` before its `brelse`: that is what
puts the change in the log so it reaches the disk.

Then rebuild and run.

**On Ubuntu (or Mac), in the lab folder:**

```
$ make qemu
```

`make qemu` notices that `fs.h` changed and rebuilds the kernel, `mkfs` and
the disk. You do not need to delete `fs.img` yourself.

**At the xv6 `$` prompt:**

```
$ bigfile
$ ls
```

`bigfile` now takes one to four minutes. It prints a dot for every 100
blocks, 658 dots while writing and 658 more while reading back. As long as
dots keep appearing, it is working.

## 1.4 You should see

The end of the writing half of `bigfile`:

```
wrote 65803 blocks
reading bigfile
```

the end of the reading half:

```
bigfile done; ok
```

and the last two lines of `ls`:

```
console        3 24 0
big.file       2 25 67382272
```

(The dots are cut here; there are two long rows of them.) `wrote 65803
blocks` is the number from the picture. `reading bigfile` and
`bigfile done; ok` mean it then read all 65,803 blocks back and each one
held the number that was written to it, so every block number `bmap` handed
out on the way in was found again on the way out. `big.file` is now
67,382,272 bytes, which is 65,803 times 1,024.

!!! theory "Connect to theory: one more level of block numbers"

    **What the theory says.** For bigger files, one pointer in the inode leads to a block
    of block numbers, and each of those numbers names an indirect block. That pointer is
    the double indirect pointer. With the textbook's 4 KB blocks, a block holds 1,024
    numbers, so the three kinds of pointer reach 12 + 1,024 + 1,024 × 1,024 blocks
    ([Week 12, Section 5.5](../../w12/class-2.md#sec-5-5)).

    **What this run showed.** After Step 1, `bigfile` printed `wrote 65803 blocks`, read
    every block back, and ended with `bigfile done; ok`. `ls` showed 67,382,272 bytes.

    **Why the run confirms the theory.** It is the textbook's count with xv6's sizes. An
    xv6 block is 1,024 bytes and holds 256 block numbers, so the inode now reaches
    11 + 256 + 256 × 256 = 65,803 blocks. The inode did not grow: it still has 13 entries
    and is still 64 bytes. Only the meaning of one entry changed, and the file's limit went
    from 268 blocks to 65,803.

The grader has a test for this step: `./grade-lab-fs bigfile` on Ubuntu (quit
xv6 first with Ctrl-a then x).

??? success "1.5a The answer: the five blanks"

    `#define NDIRECT 11`, `(NINDIRECT * NINDIRECT)`,
    `ip->addrs[NDIRECT+1] = addr;`, `uint idx = bn / NINDIRECT;` and
    `uint off = bn % NINDIRECT;`.

??? success "1.5b The answer: `kernel/fs.h`, lines 27 to 40"

    ```c linenums="27"
    #define NDIRECT 11
    #define NINDIRECT (BSIZE / sizeof(uint))
    #define NDINDIRECT (NINDIRECT * NINDIRECT)
    #define MAXFILE (NDIRECT + NINDIRECT + NDINDIRECT)

    // On-disk inode structure
    struct dinode {
      short type;           // File type
      short major;          // Major device number (T_DEVICE only)
      short minor;          // Minor device number (T_DEVICE only)
      short nlink;          // Number of links to inode in file system
      uint size;            // Size of file (bytes)
      uint addrs[NDIRECT+2];   // Data block addresses (direct, singly-, doubly-indirect)
    };
    ```

??? success "1.5c The answer: `kernel/file.h`, the in-memory inode (lines 17 to 30)"

    ```c linenums="17"
    struct inode {
      uint dev;           // Device number
      uint inum;          // Inode number
      int ref;            // Reference count
      struct sleeplock lock; // protects everything below here
      int valid;          // inode has been read from disk?

      short type;         // copy of disk inode
      short major;
      short minor;
      short nlink;
      uint size;
      uint addrs[NDIRECT+2];
    };
    ```

??? success "1.5d The answer: `bmap()` after Step 1, complete (lines 402 to 481 of `kernel/fs.c`; the new lines are 442 to 478)"

    ```c linenums="402" hl_lines="41-77"
    // Return the disk block address of the nth block in inode ip.
    // If there is no such block, bmap allocates one.
    // returns 0 if out of disk space.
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
      bn -= NINDIRECT;

      if(bn < NDINDIRECT){
        // Doubly-indirect block: addrs[NDIRECT+1] -> block of NINDIRECT pointers,
        // each pointing to a block of NINDIRECT data-block pointers.
        if((addr = ip->addrs[NDIRECT+1]) == 0){
          addr = balloc(ip->dev);
          if(addr == 0)
            return 0;
          ip->addrs[NDIRECT+1] = addr;
        }
        bp = bread(ip->dev, addr);
        a = (uint*)bp->data;
        uint idx = bn / NINDIRECT;              // which second-level block
        if((addr = a[idx]) == 0){
          addr = balloc(ip->dev);
          if(addr){
            a[idx] = addr;
            log_write(bp);
          }
        }
        brelse(bp);
        if(addr == 0)
          return 0;
        bp = bread(ip->dev, addr);
        a = (uint*)bp->data;
        uint off = bn % NINDIRECT;               // which entry in that block
        if((addr = a[off]) == 0){
          addr = balloc(ip->dev);
          if(addr){
            a[off] = addr;
            log_write(bp);
          }
        }
        brelse(bp);
        return addr;
      }

      panic("bmap: out of range");
    }
    ```

??? success "1.5e Reading the answer"

    - `NDIRECT` goes from 12 to 11 and the array from `NDIRECT+1` to
      `NDIRECT+2`. 12 + 1 and 11 + 2 are both 13, so `struct dinode` is still 64
      bytes: four `short`s (8 bytes), `size` (4) and 13 block numbers (52). That
      matters because 1,024 / 64 is exactly 16 inodes per block, and the program
      that builds the disk, `mkfs/mkfs.c`, refuses to run if an inode does not
      divide a block evenly.
    - `addrs[NDIRECT]`, entry 11, is still the singly-indirect block.
      `addrs[NDIRECT+1]`, entry 12, is the new doubly-indirect block.
    - Line 442, `bn -= NINDIRECT;`. By this line `bn` has already had `NDIRECT`
      subtracted (line 420), so after it `bn` counts from the first block of the
      doubly-indirect region: file block 267 is `bn` 0 here.
    - Lines 447 to 452 load the top block's number from the inode, allocating it
      the first time. This is the same code as lines 424 to 429 with `+1`.
    - Lines 453 to 463 read the top block and pick entry `bn / NINDIRECT`: which
      of the 256 second-level blocks. If that entry is zero, a block is
      allocated, its number is stored in the top block, and `log_write(bp)`
      records that the top block changed. Then the top block is released.
    - Lines 466 to 476 do the same one level down: read the second-level block,
      pick entry `bn % NINDIRECT`, allocate the data block if the entry is zero,
      `log_write`, release.
    - Line 464, `if(addr == 0) return 0;`: `balloc` returns 0 when the disk is
      full. `bmap` passes the 0 up, and `writei` stops writing.
    - For `bn` 0 the three allocations happen in one call: the top block, the
      first second-level block and the first data block. After that most calls
      allocate only a data block.

!!! question "Think"

    Follow your `bmap` for three blocks of an existing file: file block 5, file
    block 200 and file block 30,000. For each one, how many blocks does the
    kernel have to read from the disk (count the `bread` calls in `bmap`) before
    it knows where the data block is? Why do you think the designers gave the
    first 11 blocks the shortest path?

    Answer it in your own words before you read on. The answer is not printed here.
