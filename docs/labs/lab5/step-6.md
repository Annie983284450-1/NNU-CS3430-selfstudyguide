# Step 6. `time.txt` and `make grade`

## 6.3 Procedure

**`time.txt`** does not exist yet. Create it with one line holding a whole
number: the hours you spent on this lab. The grader rejects anything else.

**On Ubuntu (or Mac), in the lab folder** (quit xv6 first with Ctrl-a then x):

```
$ echo 8 > time.txt
$ cat time.txt
$ make grade
```

(Put your own number, not 8. `echo` prints nothing; `cat` prints the number
back.)

`make grade` first runs `make clean` and builds everything again, so the
long compiler lines scroll by once more. Then it runs `bigfile`,
`leaktest`, `symlinktest`, the full `usertests -q`, `readlinktest` and
`nblockstest`, each in a fresh xv6, and checks `time.txt`. It takes five to
twelve minutes. `bigfile`,
`leaktest` and `usertests` are the slow parts, and nothing is printed while
each one runs. Do not use the laptop for anything heavy while it runs: the
grader stops `bigfile` and `leaktest` after 600 seconds each and `usertests`
after 900.

## 6.4 You should see

After the build lines, the grader's own output starts at the first
`== Test` line. This is the student tree plus exactly the edits in this
lab:

```
== Test running bigfile (takes minutes) == 
$ make qemu-gdb
running bigfile (takes minutes): OK (184.4s) 
== Test leaktest (NNU, takes a minute or two) == 
$ make qemu-gdb
leaktest (NNU, takes a minute or two): OK (115.1s) 
== Test running symlinktest == 
$ make qemu-gdb
(2.0s) 
== Test   symlinktest: symlinks == 
  symlinktest: symlinks: OK 
== Test   symlinktest: concurrent symlinks == 
  symlinktest: concurrent symlinks: OK 
== Test usertests (takes minutes) == 
$ make qemu-gdb
usertests (takes minutes): OK (222.3s) 
== Test readlink (NNU) == 
$ make qemu-gdb
readlink (NNU): OK (0.6s) 
== Test nblocks (NNU) == 
$ make qemu-gdb
nblocks (NNU): OK (0.6s) 
== Test time == 
time: OK 
Score: 120/120
```

The times in parentheses will differ. The `$ make qemu-gdb` lines are the
grader starting a fresh xv6 for each test; you do not type them.
`Score: 120/120` is the line to look for.

`usertests` matters here even though you did not write it. It creates,
grows, truncates and deletes files in every way xv6 allows, and every one of
those goes through your `bmap` and your `itrunc`.

If `bigfile`, `leaktest` or `usertests` says `FAIL` with a line about a timeout, and it
passed when you ran it by hand inside xv6, your code is right and the laptop
was too slow or too busy during that run. Close other programs, plug the
laptop in, and run `make grade` again. If it still times out, the by-hand
run is what shows that your code is right.

## Everything you changed in this lab

| File | What |
|---|---|
| `kernel/fs.h` | `NDIRECT` 11, `NDINDIRECT`, `MAXFILE`, `addrs[NDIRECT+2]` |
| `kernel/file.h` | `addrs[NDIRECT+2]` |
| `kernel/fs.c` | the doubly-indirect case in `bmap()` and in `itrunc()`; `countblocks()` |
| `kernel/stat.h`, `kernel/fcntl.h` | `T_SYMLINK`, `O_NOFOLLOW` |
| `kernel/syscall.h`, `kernel/syscall.c` | numbers 22, 23, 24; three `extern` lines and three table lines |
| `user/user.h`, `user/usys.pl` | `symlink`, `readlink`, `nblocks` declarations and stub entries |
| `kernel/sysfile.c` | the link-following loop in `sys_open()`; `sys_symlink()`, `sys_readlink()`, `sys_nblocks()` |
| `kernel/defs.h` | the `countblocks` prototype |
| `Makefile` | `_symlinktest`, `_readlinktest`, `_nblockstest` in `UPROGS` |
| `time.txt` | your hours |

The complete standard code for all twelve files is in the "The answer"
sections of this lab's pages. Applied to a fresh `lab5-fs-student` folder, it
scores 120/120.

## What you can do now

You can read an inode and say where every block of a file is. You can
explain why a file system gives small files a short path and large files a
tree, and what the tree costs. You have written the code that grows a file
and the code that gives its blocks back, and you have seen that the second
one can be wrong for a long time before anything fails. You can add a new
kind of file to a kernel, and you know the difference between a name for an
inode and a name for a name. And you know why `ls -l` and `du` disagree.
