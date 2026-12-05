# Step 2. Give the blocks back: `itrunc()`

## 2.1 Why this step

The question: what happens to a file's blocks when the file is deleted?

`rm big.file` removes the name. When the last name is gone and nobody has
the file open, the kernel calls `itrunc`, which walks the inode's block map
and hands every block back to the free list with `bfree`. The starter's
`itrunc` knows about the 11 direct entries and the singly-indirect block.
It has never heard of `addrs[12]`. After [Step 1](step-1.md), deleting a big file frees
267 data blocks and the singly-indirect block, and silently loses the other
65,793. Nothing crashes. The blocks are simply marked used forever.

The picture: you return a library card with 13 lines on it, and the clerk
only reads the first 12. Every book listed behind line 13 stays checked out
to nobody.

## 2.2 The picture

```
   itrunc(ip), after this step               blocks freed for a 65,803-block file

   for each addrs[0..10]     bfree(data)                    11
   addrs[11]:  read it
        for each entry       bfree(data)                   256
        bfree(addrs[11])                                     1
   addrs[12]:  read it                                              <- new
        for each entry a[j]: read it                                <- new
             for each entry  bfree(data)                65,536      <- new
             bfree(a[j])                                   256      <- new
        bfree(addrs[12])                                     1      <- new
                                                        ------
                                                        66,061

   Before this step the last three rows are missing: 65,793 blocks leak
   every time a full-size file is deleted.
```

Order matters inside the loop: a block's contents are read before the block
is freed, and the data blocks a list names are freed before the list itself.

## 2.3 Procedure

Open `kernel/fs.c` and find `itrunc` (line 486 now). Line 509 is the `}` that
closes `if(ip->addrs[NDIRECT]){`, line 510 is empty and line 511 is
`ip->size = 0;`. Insert the block below after line 509. It starts with an
empty line. Fill the two blanks.

```c

  if(ip->addrs[NDIRECT+1]){
    bp = bread(ip->dev, ip->addrs[NDIRECT+1]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT; j++){
      if(a[j]){
        struct buf *bp2 = bread(ip->dev, a[j]);
        uint *a2 = (uint*)bp2->data;
        for(int k = 0; k < NINDIRECT; k++){
          if(a2[k])
            bfree(ip->dev, a2[k]);
        }
        brelse(bp2);
        bfree(ip->dev, ________);
      }
    }
    brelse(bp);
    bfree(ip->dev, ip->addrs[NDIRECT+1]);
    ip->addrs[NDIRECT+1] = ____;
  }
```

Then rebuild and run the test for this step. `user/leaktest.c` already
exists and is already in the Makefile.

**On Ubuntu (or Mac), in the lab folder:**

```
$ make qemu
```

**At the xv6 `$` prompt:**

```
$ leaktest
```

`leaktest` takes one to three minutes and prints nothing while it writes.
It writes a file of 65,803 blocks, deletes it, and then writes a second
file of 8,000 blocks. The disk has 70,000 blocks, so the second file only
fits if the delete gave the blocks back.

## 2.4 You should see

```
$ leaktest
leaktest: wrote 65803 blocks
leaktest: deleted the file
leaktest: wrote 8000 more blocks
leaktest: ok
```

For comparison, this is the same test on the [Step 1](step-1.md) code, before this
step's edit:

```
$ leaktest
leaktest: wrote 65803 blocks
leaktest: deleted the file
balloc: out of blocks
leaktest: FAIL after the delete only 3200 free blocks were left
leaktest: FAIL itrunc() is not giving every block back
```

`balloc: out of blocks` is the kernel saying the disk has no free block
left, although the only file on it was just deleted.

You can see the same thing by hand, with commands you already know. This is
what we ran in one xv6 on the [Step 1](step-1.md) code:

```
$ bigfile
$ rm big.file
$ bigfile
```

`rm` prints nothing when it works. The first `bigfile` ended with
`wrote 65803 blocks` and `bigfile done; ok`. The second:

```
$ bigfile
................................balloc: out of blocks

wrote 3204 blocks
bigfile: file is too small
```

With this step's edit, the same three commands end like this, both times:

```
wrote 65803 blocks
reading bigfile
```

```
bigfile done; ok
```

Try the three commands with your Step 2 code if you want to see this
yourself (two `bigfile` runs, so two to eight minutes). Notice what one run
alone shows: `bigfile` passes, `rm` prints nothing, and `ls` no longer lists
`big.file`. That is exactly what you would have seen before this step too.
A leak does not show until the disk runs out.

!!! theory "Connect to theory: a block is free only when its bit says so"

    **What the theory says.** The file system keeps one bit per data block: 1 means in
    use, 0 means free. The bitmap is touched only when space is taken or given back
    ([Week 12, Section 6.3](../../w12/class-2.md#sec-6-3)). Space is given back when a file's
    last name is removed and no program has it open: xv6 then calls `itrunc()`, which
    frees the file's data blocks
    ([Week 12, Section 3.12](../../w12/class-1.md#sec-3-12)).

    **What this run showed.** On the [Step 1](step-1.md) code, `leaktest` deleted its 65,803-block file
    and then printed `balloc: out of blocks` and `FAIL`. On the Step 2 code, the same test
    printed `wrote 8000 more blocks` and `ok`.

    **Why the run confirms the theory.** `bfree()` is the function that sets a block's bit
    back to 0. A block that `itrunc()` never passes to `bfree()` keeps its 1, although no
    inode names it any more. `balloc()` looks only at the bits, so to it that block is
    still in use. That is how a disk whose only large file was just deleted can have no
    free block left.

One more number for the Think question below. Every `make qemu` prints,
near the end of the build, a line like
`balloc: first 989 blocks have been allocated`. That is `mkfs` saying how
much of the new 70,000-block disk is already used, by the file system's own
tables and by the programs, before xv6 boots. On the machine that made the
captures in this lab the number was 989 in Steps 1 and 2. Yours can differ
by a few blocks, because the programs' sizes differ a little from one
laptop to another; your second `bigfile` then stops a few blocks away from
the number in the capture too.

The grader has a test for this step: `./grade-lab-fs leaktest` on Ubuntu
(quit xv6 first).

??? success "2.5a The answer: the two blanks"

    `bfree(ip->dev, a[j]);` and `ip->addrs[NDIRECT+1] = 0;`.

??? success "2.5b The answer: `itrunc()` after Step 2, complete (lines 483 to 533 of `kernel/fs.c`; the new lines are 510 to 529)"

    ```c linenums="483" hl_lines="28-47"
    // Truncate inode (discard contents).
    // Caller must hold ip->lock.
    void
    itrunc(struct inode *ip)
    {
      int i, j;
      struct buf *bp;
      uint *a;

      for(i = 0; i < NDIRECT; i++){
        if(ip->addrs[i]){
          bfree(ip->dev, ip->addrs[i]);
          ip->addrs[i] = 0;
        }
      }

      if(ip->addrs[NDIRECT]){
        bp = bread(ip->dev, ip->addrs[NDIRECT]);
        a = (uint*)bp->data;
        for(j = 0; j < NINDIRECT; j++){
          if(a[j])
            bfree(ip->dev, a[j]);
        }
        brelse(bp);
        bfree(ip->dev, ip->addrs[NDIRECT]);
        ip->addrs[NDIRECT] = 0;
      }

      if(ip->addrs[NDIRECT+1]){
        bp = bread(ip->dev, ip->addrs[NDIRECT+1]);
        a = (uint*)bp->data;
        for(j = 0; j < NINDIRECT; j++){
          if(a[j]){
            struct buf *bp2 = bread(ip->dev, a[j]);
            uint *a2 = (uint*)bp2->data;
            for(int k = 0; k < NINDIRECT; k++){
              if(a2[k])
                bfree(ip->dev, a2[k]);
            }
            brelse(bp2);
            bfree(ip->dev, a[j]);
          }
        }
        brelse(bp);
        bfree(ip->dev, ip->addrs[NDIRECT+1]);
        ip->addrs[NDIRECT+1] = 0;
      }

      ip->size = 0;
      iupdate(ip);
    }
    ```

??? success "2.5c Reading the answer"

    - Lines 492 to 509 were already there: the direct entries and the
      singly-indirect block.
    - Line 512 reads the top block, and line 514 walks its 256 entries. An entry
      that is zero was never allocated (the file was smaller than that), so it
      is skipped.
    - Lines 516 to 522: for each second-level block, read it, free every data
      block it names, release it.
    - Line 523 frees the second-level block itself, `a[j]`. This is the first
      blank. The buffer `bp2` was released on the line before; what is freed
      here is the disk block, by its number.
    - Lines 526 to 528 release the top block's buffer, free the top block, and
      clear the entry in the inode, so the inode no longer points at a block
      that is free. This is the second blank.
    - `bp2`, `a2` and `k` are new names because `bp`, `a` and `j` are still in
      use for the top block while the inner loop runs.
    - Lines 531 and 532 were already there: the size becomes zero and `iupdate`
      writes the inode back to the disk.

!!! question "Think"

    After [Step 1](step-1.md) and before Step 2, `bigfile` passed. Explain why this bug
    cannot be seen in a single run of `bigfile`. Then use the numbers in this
    step to explain the second `bigfile` run in section 2.4: how many blocks
    does one `bigfile` plus `rm` lose with the [Step 1](step-1.md) code, how many free blocks
    does a fresh disk have, and why did the second run stop at exactly the
    number of blocks shown? What does that tell you about testing code that
    frees things?

    Answer it in your own words before you read on. The answer is not printed here.
