# Step 4. `readlink()`: read the link, not the file

## 4.1 Why this step

The question: how do you read a link itself, without following it?

After [Step 3](step-3.md), every `open` of a link lands on the target. A program that
wants to know where a link points (a backup tool, or `ls -l` drawing its
arrow) needs a call that stops at the link. That call is `readlink`. It is
the mirror of `symlink`: `symlink` wrote a length and a path into the inode,
and `readlink` reads them back and copies the path into the caller's buffer.

The picture: `open` reads the sticky note and walks to the box it names.
`readlink` reads the sticky note out loud and stays where it is.

In a real system: `readlink /usr/bin/python3` on your Ubuntu prints the
target. The system call underneath has the same three arguments as yours,
and like yours it does not add a 0 byte at the end.

## 4.2 The picture

```
   int readlink(const char *path, char *buf, int n);

   the inode of "rllink", a link to "rltarget"        the caller's buffer, n = 64
   +---------------------------+
   | type = T_SYMLINK          |                      readlink("rllink", buf, 64)
   | size = 12                 |                         returns 8
   | data: 08 00 00 00         |  <- len, 4 bytes        buf = r l t a r g e t
   |       r l t a r g e t     |  <- 8 bytes
   +---------------------------+                      readlink("rllink", buf, 3)
                                                         returns 3
     readi(ip, 0, &len, 0, 4)        into the kernel     buf = r l t
     readi(ip, 1, ubuf, 4, len)      into user memory
              ^                                       readlink("rltarget", buf, 64)
              1 = the destination is a user address      returns -1: not a link
```

## 4.3a Procedure, part A: the plumbing, one line each

The same four files as [Step 3](step-3.md), one line lower each time.

**`kernel/syscall.h`.** After line 23, `#define SYS_symlink  22`:

```c
#define SYS_readlink 23
```

**`kernel/syscall.c`, two lines.** After line 104,
`extern uint64 sys_symlink(void);`:

```c
extern uint64 sys_readlink(void);
```

and in the table, after `[SYS_symlink] sys_symlink,` (line 131 now):

```c
[SYS_readlink] sys_readlink,
```

**`user/user.h`.** After line 21, `int symlink(const char*, const char*);`:

```c
int readlink(const char*, char*, int);
```

**`user/usys.pl`.** After line 39, `entry("symlink");`:

```perl
entry("readlink");
```

## 4.3b Procedure, part B: `sys_readlink()`, at the end of `kernel/sysfile.c`

The last line of the file is now line 562, the `}` that closes
`sys_symlink`. Add the block below after it. It starts with an empty line.
Fill the three blanks.

```c

// readlink(path, buf, n): copy up to n bytes of a symbolic link's target into
// the user buffer buf WITHOUT following the link.  Returns the number of bytes
// copied, or -1 if path is not a symlink.  (NNU exercise: the read-back mirror
// of symlink's write.)
uint64
sys_readlink(void)
{
  char path[MAXPATH];
  uint64 ubuf;
  int n, len;
  struct inode *ip;

  if(argstr(0, path, MAXPATH) < 0)
    return -1;
  argaddr(1, &ubuf);
  argint(2, &n);
  if(n < 0)
    return -1;

  begin_op();
  if((ip = namei(path)) == 0){
    end_op();
    return -1;
  }
  ilock(ip);
  if(ip->type != ________){
    iunlockput(ip);
    end_op();
    return -1;
  }
  if(readi(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) || len < 0){
    iunlockput(ip);
    end_op();
    return -1;
  }
  if(len > n)
    len = ____;                          // truncate to fit the caller's buffer
  if(readi(ip, ____, ubuf, sizeof(int), len) != len){
    iunlockput(ip);
    end_op();
    return -1;
  }
  iunlockput(ip);
  end_op();
  return len;
}
```

## 4.3c Procedure, part C: `Makefile`

Line 265 is `$U/_symlinktest`, the last program in the list. Replace that
one line with these two (one Tab in front of each; `_symlinktest` gains a
backslash and the new last line has none):

```make
	$U/_symlinktest\
	$U/_readlinktest
```

`user/readlinktest.c` already exists.

Then rebuild and run.

**On Ubuntu (or Mac), in the lab folder:**

```
$ make qemu
```

**At the xv6 `$` prompt:**

```
$ readlinktest
```

## 4.4 You should see

```
$ readlinktest
readlink_test: ok
```

One line, at once. `readlinktest` makes a file `rltarget` and a link
`rllink` to it, and checks the three calls in the picture: a full read
returns 8 and the bytes `rltarget`, a read into a 3-byte buffer returns 3,
and `readlink` on the plain file returns an error. It prints a line
starting `readlink_test: FAIL` for the first check that fails.

!!! theory "Connect to theory: readlink returns the stored path"

    **What the theory says.** On Linux, `readlink file2` prints the path that the link
    holds, and it still prints it after the target has been removed. The size of the link
    is the length of that path ([Week 12, Sections 3.9](../../w12/class-1.md#sec-3-9) and
    [3.10](../../w12/class-1.md#sec-3-10)).

    **What this run showed.** `readlinktest` printed `ok`. Its full read of `rllink`
    returned 8 and the bytes `rltarget`. A read into a 3-byte buffer returned 3. On the
    plain file `rltarget`, `readlink` returned an error.

    **Why the run confirms the theory.** 8 is the length of the name `rltarget`, the path
    stored in the link. The call read the link's own data and never opened the target.
    The error on the plain file shows that the call checks the inode's type first: only a
    link holds a path to return. One detail belongs to this lab's kernel: it stores a
    4-byte length in front of the path, so the link's size is 12 bytes, where a Linux
    link's size would be 8.

The grader has a test for this step: `./grade-lab-fs readlink` on Ubuntu
(quit xv6 first).

??? success "4.5a The answer: the three blanks"

    `if(ip->type != T_SYMLINK){`, `len = n;` and
    `readi(ip, 1, ubuf, sizeof(int), len)`.

??? success "4.5b The answer: `sys_readlink()`, complete (lines 564 to 609 of `kernel/sysfile.c`)"

    ```c linenums="564"
    // readlink(path, buf, n): copy up to n bytes of a symbolic link's target into
    // the user buffer buf WITHOUT following the link.  Returns the number of bytes
    // copied, or -1 if path is not a symlink.  (NNU exercise: the read-back mirror
    // of symlink's write.)
    uint64
    sys_readlink(void)
    {
      char path[MAXPATH];
      uint64 ubuf;
      int n, len;
      struct inode *ip;

      if(argstr(0, path, MAXPATH) < 0)
        return -1;
      argaddr(1, &ubuf);
      argint(2, &n);
      if(n < 0)
        return -1;

      begin_op();
      if((ip = namei(path)) == 0){
        end_op();
        return -1;
      }
      ilock(ip);
      if(ip->type != T_SYMLINK){
        iunlockput(ip);
        end_op();
        return -1;
      }
      if(readi(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) || len < 0){
        iunlockput(ip);
        end_op();
        return -1;
      }
      if(len > n)
        len = n;                          // truncate to fit the caller's buffer
      if(readi(ip, 1, ubuf, sizeof(int), len) != len){
        iunlockput(ip);
        end_op();
        return -1;
      }
      iunlockput(ip);
      end_op();
      return len;
    }
    ```

??? success "4.5c The answer: the plumbing and the `Makefile` block"

    The five plumbing lines are the listings in 4.3a. The `Makefile` block,
    lines 262 to 267:

    ```make
    ifeq ($(LAB),fs)
    UPROGS += \
    	$U/_bigfile\
    	$U/_symlinktest\
    	$U/_readlinktest
    endif
    ```

??? success "4.5d Reading the answer"

    - Lines 576 to 581 fetch the three arguments. The path is a string, so
      `argstr` copies it in. The buffer is only an address for now: `argaddr`
      stores the number in `ubuf` and nothing is copied yet. `n` is an `int`.
    - Lines 583 to 588: `namei` and `ilock`, with no loop. This call never
      follows anything.
    - Lines 589 to 593: a path that is not a link is an error. This is the
      third check in the test.
    - Line 594 reads the stored length into the kernel variable `len`, with 0
      as the second argument because `&len` is a kernel address.
    - Lines 599 and 600: if the caller's buffer is smaller than the path, copy
      only what fits. This is the second check in the test. Without it the
      kernel would write past the end of the caller's buffer.
    - Line 601 copies the path bytes, starting at offset 4 in the inode, to the
      user's buffer. The second argument is 1: the destination is an address in
      the calling process, so `readi` goes through `copyout`, which walks that
      process's page table (Lab 3) and checks that the pages are really the
      process's own.
    - Line 608 returns the number of bytes copied. No 0 byte is written; the
      caller knows the length from the return value.

!!! question "Think"

    `sys_readlink` calls `readi` twice, once with 0 and once with 1 as the
    second argument. What does that argument tell `readi`, and why is it
    different in the two calls? What would go wrong if the second call also
    passed 0? Use what you learned about user and kernel addresses in Lab 3.

    Answer it in your own words before you read on. The answer is not printed here.
