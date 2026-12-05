# Step 3. `symlink()`: a file that points at a name

## 3.1 Why this step

The question: how can a file be a pointer to another file's name?

xv6 already has hard links: `ln a b` makes a second directory entry for the
same inode. A symbolic link is a different thing. It is a small file of its
own, with its own inode, and its contents are a path. When a program opens
the link, the kernel reads the path out of it and opens that path instead.
You add a new inode type for it, a system call that creates one, and a loop
in `open` that follows it.

The picture: a hard link is a second name tag on the same box. A symbolic
link is a sticky note that says "look in the box called X". If box X is
thrown away, the second name tag still holds the box, but the sticky note
points at nothing.

In a real system: this is `ln -s` on Linux and macOS. `/usr/bin/python3` on
your Ubuntu is very likely a symbolic link; `ls -l /usr/bin/python3` shows
the arrow.

## 3.2 The picture

```
   symlink("/testsymlink/a", "/testsymlink/b")

   directory /testsymlink            inode of b                   inode of a
   +-----------------+               +------------------+         +---------------+
   | "a" -> inode A  |               | type = T_SYMLINK |         | type = T_FILE |
   | "b" -> inode B  | ------------> | size = 4 + 14    |         | data: ...     |
   +-----------------+               | data:            |         +---------------+
                                     |  [14]            |                 ^
                                     |  /testsymlink/a  |                 |
                                     +------------------+                 |
                                              |                           |
   open("/testsymlink/b", O_RDWR):            |   namei("/testsymlink/a") |
     namei finds inode B, type is T_SYMLINK   +---------------------------+
     read the length, read the path, look that path up, repeat

   open("/testsymlink/b", O_RDONLY | O_NOFOLLOW):
     namei finds inode B, and that is the file you get

   a -> b -> a -> b ...   every pass counts one hop; more than 10 and open returns -1
```

The link's data is stored the way this lab's kernel chooses to store it:
first the length of the path as a 4-byte `int`, then the bytes of the path,
with no 0 byte at the end. [Step 4](step-4.md) reads the same layout back.

## 3.3a Procedure, part A: the new type and the new flag

**`kernel/stat.h`.** After line 3, `#define T_DEVICE  3   // Device`, add:

```c
#define T_SYMLINK 4   // Symbolic link
```

**`kernel/fcntl.h`.** After line 5, `#define O_TRUNC   0x400`, add:

```c
#define O_NOFOLLOW 0x800
```

## 3.3b Procedure, part B: the plumbing, one line each

This is the route from Lab 2. Each file already has the line named; add the
new line after it.

**`kernel/syscall.h`.** After line 22, `#define SYS_close  21`. 22 is the
next free number:

```c
#define SYS_symlink  22
```

**`kernel/syscall.c`, two lines.** After line 103,
`extern uint64 sys_close(void);`:

```c
extern uint64 sys_symlink(void);
```

and in the table, after `[SYS_close]   sys_close,` (line 129 now, because
of the line you just added):

```c
[SYS_symlink] sys_symlink,
```

**`user/user.h`.** After line 20, `int mkdir(const char*);`:

```c
int symlink(const char*, const char*);
```

**`user/usys.pl`.** After line 38, `entry("mkdir");`:

```perl
entry("symlink");
```

## 3.3c Procedure, part C: `open` follows links, in `kernel/sysfile.c`

Find `sys_open` (line 305). Lines 326 to 330 are the five lines that look a
path up and lock its inode when the file is not being created:

```c
    if((ip = namei(path)) == 0){
      end_op();
      return -1;
    }
    ilock(ip);
```

Replace those five lines with the loop below. The `} else {` on line 325
above them and the `if(ip->type == T_DIR && omode != O_RDONLY){` below them
stay. Fill the two blanks.

```c
    int nfollow = 0;
    for(;;){
      if((ip = namei(path)) == 0){
        end_op();
        return -1;
      }
      ilock(ip);
      // Follow symbolic links (unless O_NOFOLLOW), catching cycles by depth.
      if(ip->type == T_SYMLINK && !(omode & ________)){
        if(++nfollow > ____){          // too many hops -> probably a cycle
          iunlockput(ip);
          end_op();
          return -1;
        }
        int len;
        if(readi(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) ||
           len < 0 || len >= MAXPATH){
          iunlockput(ip);
          end_op();
          return -1;
        }
        if(readi(ip, 0, (uint64)path, sizeof(len), len) != len){
          iunlockput(ip);
          end_op();
          return -1;
        }
        path[len] = 0;
        iunlockput(ip);
        continue;                    // resolve the target on the next pass
      }
      break;
    }
```

## 3.3d Procedure, part D: `sys_symlink()`, at the end of `kernel/sysfile.c`

Go to the very end of the file. The last line is line 532, the `}` that
closes `sys_pipe`. Add the block below after it. It starts with an empty
line. Fill the blank.

```c

// symlink(target, path): create a symbolic link at `path` that points to
// `target`.  The target string (its length, then its bytes) is stored in the
// new symlink inode's own data blocks.  `target` need not exist.
uint64
sys_symlink(void)
{
  char target[MAXPATH], path[MAXPATH];
  struct inode *ip;
  int len;

  if((len = argstr(0, target, MAXPATH)) < 0 || argstr(1, path, MAXPATH) < 0)
    return -1;

  begin_op();
  if((ip = create(path, ________, 0, 0)) == 0){
    end_op();
    return -1;
  }
  // create() returns the inode locked.  Store the target as: int length, bytes.
  if(writei(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) ||
     writei(ip, 0, (uint64)target, sizeof(len), len) != len){
    iunlockput(ip);
    end_op();
    return -1;
  }
  iunlockput(ip);
  end_op();
  return 0;
}
```

## 3.3e Procedure, part E: put the test on the disk, `Makefile`

Line 264 is `$U/_bigfile`, the only program in the `ifeq ($(LAB),fs)` block
(line 262). Replace that one line with these two. Each starts with one Tab,
like the line it replaces. `_bigfile` now ends with a backslash, and the
last line of the list has none. (A few lines further down there is a second,
smaller `ifeq ($(LAB),fs)` block that holds `$U/_leaktest`. Leave that one
alone in every step.) The backslash means "the list continues on
the next line", so every line of the list has one except the last:

```make
	$U/_bigfile\
	$U/_symlinktest
```

`user/symlinktest.c` already exists. It could not be in the list before this
step because it calls `symlink()` and uses `O_NOFOLLOW` and `T_SYMLINK`,
which did not exist.

Then rebuild and run.

**On Ubuntu (or Mac), in the lab folder:**

```
$ make qemu
```

**At the xv6 `$` prompt:**

```
$ symlinktest
$ ls testsymlink
```

## 3.4 You should see

```
$ symlinktest
Start: test symlinks
test symlinks: ok
Start: test concurrent symlinks
test concurrent symlinks: ok
```

Both tests take a second or two. Then the first lines of `ls testsymlink`
(the list goes on with `aa`, `ab`, ... for another 50 lines):

```
$ ls testsymlink
.              1 26 1008
..             1 1 1024
a              2 2 2425
b              2 2 2425
ls: cannot stat testsymlink/c
1              2 27 1
2              2 27 1
3              2 27 1
4              2 27 1
```

`testsymlink` is the directory the test left behind, and this listing is
worth a minute. When the test ends, `a` is a symbolic link to `/README`, and
`b` is a symbolic link to `/testsymlink/a`. `ls` shows both as type 2, inode
2, 2,425 bytes. Those are `README`'s numbers (compare the `README` line in
[Step 0](step-0.md)'s `ls`). `ls` opens every name to ask about it, `open` follows the
link, and so `ls` reports the file at the end of the chain. `b` took two
hops to get there. Nothing in this listing shows type 4, because nothing
here opens a link with `O_NOFOLLOW`.

`c` is a link to a path that does not exist. Creating it worked, because
`symlink` never looks at the target. Opening it fails, so `ls` prints
`cannot stat`. `1` is a link to `2`, which is a link to `3`, which is a link
to `4`, a real one-byte file with inode 27: all four names show inode 27.

!!! theory "Connect to theory: a symbolic link is followed at open"

    **What the theory says.** A symbolic link is a file of its own, of a different type,
    and its contents are a path ([Week 12, Section 3.9](../../w12/class-1.md#sec-3-9)). Opening
    one takes several small steps: look the name up, see that the inode is a link, read the
    path it holds, and start again with that path
    ([Week 12, Section 3.10](../../w12/class-1.md#sec-3-10)).

    **What this run showed.** In `ls testsymlink`, `a` and `b` printed type 2, inode 2 and
    2,425 bytes, which are `README`'s numbers. The names `1` to `4` all printed inode 27.
    For `c`, `ls` printed `cannot stat`.

    **Why the run confirms the theory.** `ls` opens each name, and your loop in `open`
    follows the link, so `ls` prints the file at the end of the chain and never the link's
    own inode. For `b` the steps ran twice, first to `/testsymlink/a` and then to
    `/README`. `c` holds a path that leads nowhere: making the link only stored the path,
    and the lookup that fails happens later, at open. Section 3.9 calls such a link
    dangling.

The grader has a test for this step: `./grade-lab-fs symlinktest` on Ubuntu
(quit xv6 first).

??? success "3.5a The answer: the three blanks"

    `!(omode & O_NOFOLLOW)`, `if(++nfollow > 10){` and
    `create(path, T_SYMLINK, 0, 0)`.

??? success "3.5b The answer: the two constants and the five plumbing lines"

    They are the listings in 3.3a and 3.3b, exactly as shown.

??? success "3.5c The answer: `sys_open()` after Step 3, complete (lines 304 to 398 of `kernel/sysfile.c`; the new lines are 326 to 357)"

    ```c linenums="304" hl_lines="23-54"
    uint64
    sys_open(void)
    {
      char path[MAXPATH];
      int fd, omode;
      struct file *f;
      struct inode *ip;
      int n;

      argint(1, &omode);
      if((n = argstr(0, path, MAXPATH)) < 0)
        return -1;

      begin_op();

      if(omode & O_CREATE){
        ip = create(path, T_FILE, 0, 0);
        if(ip == 0){
          end_op();
          return -1;
        }
      } else {
        int nfollow = 0;
        for(;;){
          if((ip = namei(path)) == 0){
            end_op();
            return -1;
          }
          ilock(ip);
          // Follow symbolic links (unless O_NOFOLLOW), catching cycles by depth.
          if(ip->type == T_SYMLINK && !(omode & O_NOFOLLOW)){
            if(++nfollow > 10){          // too many hops -> probably a cycle
              iunlockput(ip);
              end_op();
              return -1;
            }
            int len;
            if(readi(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) ||
               len < 0 || len >= MAXPATH){
              iunlockput(ip);
              end_op();
              return -1;
            }
            if(readi(ip, 0, (uint64)path, sizeof(len), len) != len){
              iunlockput(ip);
              end_op();
              return -1;
            }
            path[len] = 0;
            iunlockput(ip);
            continue;                    // resolve the target on the next pass
          }
          break;
        }
        if(ip->type == T_DIR && omode != O_RDONLY){
          iunlockput(ip);
          end_op();
          return -1;
        }
      }

      if(ip->type == T_DEVICE && (ip->major < 0 || ip->major >= NDEV)){
        iunlockput(ip);
        end_op();
        return -1;
      }

      if((f = filealloc()) == 0 || (fd = fdalloc(f)) < 0){
        if(f)
          fileclose(f);
        iunlockput(ip);
        end_op();
        return -1;
      }

      if(ip->type == T_DEVICE){
        f->type = FD_DEVICE;
        f->major = ip->major;
      } else {
        f->type = FD_INODE;
        f->off = 0;
      }
      f->ip = ip;
      f->readable = !(omode & O_WRONLY);
      f->writable = (omode & O_WRONLY) || (omode & O_RDWR);

      if((omode & O_TRUNC) && ip->type == T_FILE){
        itrunc(ip);
      }

      iunlock(ip);
      end_op();

      return fd;
    }
    ```

??? success "3.5d The answer: `sys_symlink()`, complete (lines 534 to 562 of `kernel/sysfile.c`)"

    ```c linenums="534"
    // symlink(target, path): create a symbolic link at `path` that points to
    // `target`.  The target string (its length, then its bytes) is stored in the
    // new symlink inode's own data blocks.  `target` need not exist.
    uint64
    sys_symlink(void)
    {
      char target[MAXPATH], path[MAXPATH];
      struct inode *ip;
      int len;

      if((len = argstr(0, target, MAXPATH)) < 0 || argstr(1, path, MAXPATH) < 0)
        return -1;

      begin_op();
      if((ip = create(path, T_SYMLINK, 0, 0)) == 0){
        end_op();
        return -1;
      }
      // create() returns the inode locked.  Store the target as: int length, bytes.
      if(writei(ip, 0, (uint64)&len, 0, sizeof(len)) != sizeof(len) ||
         writei(ip, 0, (uint64)target, sizeof(len), len) != len){
        iunlockput(ip);
        end_op();
        return -1;
      }
      iunlockput(ip);
      end_op();
      return 0;
    }
    ```

??? success "3.5e The answer: the `Makefile` block (lines 262 to 266)"

    ```make linenums="262"
    ifeq ($(LAB),fs)
    UPROGS += \
    	$U/_bigfile\
    	$U/_symlinktest
    endif
    ```

??? success "3.5f Reading the answer"

    `sys_symlink`, lines 537 to 562:

    - Line 544. `argstr` copies a string argument in from user space and returns
      its length. The length of the target is kept in `len`; the path of the new
      link is only checked.
    - Line 548. `create` makes a new inode of the given type, adds a directory
      entry for it, and returns the inode locked. It returns 0 if the name
      already exists, so `symlink` onto an existing name fails.
    - Lines 553 and 554. Two `writei` calls into the new inode: 4 bytes of
      length at offset 0, then `len` bytes of path at offset 4. The second
      argument, 0, says the source address is a kernel address (`len` and
      `target` are kernel variables). `writei` calls your `bmap` to get the
      block.
    - Lines 559 and 560. `iunlockput` unlocks the inode and drops the reference;
      `end_op` ends the transaction that `begin_op` on line 547 started, and
      that is when the log is written to the disk.

    The loop in `sys_open`, lines 326 to 357:

    - Lines 328 to 332 are the five lines you replaced, now inside `for(;;)`.
    - Line 334. Follow only if the inode is a link and the caller did not ask
      for the link itself.
    - Lines 335 to 339. Each hop adds one to `nfollow`. The eleventh hop gives
      up. This does not detect a cycle exactly; it only refuses any chain longer
      than 10. A cycle is a chain of infinite length, so it is always refused.
    - Lines 341 to 351 read the length, check that it is sane, and read that
      many bytes of path straight into `path`, the same buffer the original
      path was in.
    - Line 352. The stored path has no 0 byte at the end, so one is added. This
      is why the length check on line 342 is `len >= MAXPATH`: there must be
      room for it.
    - Line 353. The link's inode is unlocked and released before the next
      `namei`. Holding one inode's lock while looking up another path is how
      two processes opening `a -> b` and `b -> a` could deadlock.
    - Line 354, `continue`, goes back to `namei` with the new path. Line 356,
      `break`, leaves the loop with `ip` locked, which is the state the code
      after the loop expects.

    Every early `return -1` first calls `iunlockput` (if an inode is locked) and
    `end_op`. A path that leaves either out locks up the file system later, not
    at the line with the mistake.

    In a real system: Linux does the same thing with a hop limit of 40 and
    reports the error as `ELOOP`, "Too many levels of symbolic links". ext4
    stores a short target (under 60 bytes) inside the inode itself, where the
    block numbers would be, and does not use a data block at all.

!!! question "Think"

    In the `ls testsymlink` output, `a` shows the same inode number as `README`.
    A hard link made with `ln README h` would show that same inode number too,
    so `ls` cannot tell the two kinds of link apart. Describe one experiment,
    using only commands that exist in xv6 (`ln`, `rm`, `wc`, `ls`, and
    `symlinktest` to create the links), whose result is different for the hard
    link and for the symbolic link. Say what each one prints, and explain the
    difference in terms of inodes and link counts.

    Answer it in your own words before you read on. The answer is not printed here.
