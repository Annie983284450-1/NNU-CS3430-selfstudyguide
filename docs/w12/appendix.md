# Appendix A. How the captures were made {#appendix-a}

Every capture in this guide was saved from a real run, as text, into a file whose name ends in `.out`. The first line of most of them names the platform. Nine have no such line: `c2_blocks.out`, `c2_cache.out`, `c2_dirs.out`, `c2_e4layout.out`, `c2_extents.out` and `c2_layout.out` (the second class's Linux captures, made on the Ubuntu 22.04 VM), and `xv6_fsimg_check.out`, `xv6_mkfs.out` and `xv6_readtwice.out` (xv6). The list below says where each one came from. Three platforms were used.

- **The Ubuntu 22.04 VM.** Ubuntu 22.04.5 on a 64-bit ARM processor, with Linux 6.8 and the ext4 file system. It made every Linux capture of both classes, except the four below.
- **xv6 under QEMU.** The students' xv6 source tree, the folder of all of xv6's source files, at commit db9a9d8. (A **commit** is one saved version of the files, named by a code.) It ran under QEMU 8.2.2, which simulates a RISC-V computer with 1 CPU, on an Ubuntu 24.04 x86-64 computer. It made `xv6_links.out` and `xv6_readtwice.out`. `xv6_mkfs.out` is not a run of xv6: `mkfs` is a program that runs on that Ubuntu computer while xv6 is built, and it printed the layout of the disk it made.
- **The Ubuntu 24.04 x86-64 machine.** Ubuntu 24.04.5 with the ext4 file system. It ran the guide's own four programs, `forkshare.c`, `dupshare.c`, `listdir.c` and `safesave.c`.

Inode numbers depend on what the file system has done before, so they change from run to run and from computer to computer. A new run prints different numbers with the same pattern: equal where the guide says they are equal, different where it says they differ. Times printed by a run change too.

## The scripts

The captures of the first class come from a script, `run.sh`; those of the second class from `run_c2.sh`; those of the four programs from `run_own.sh`. A **script** is a text file of shell commands that are run one after another. Here is `run_own.sh`, the shortest of the three:

```bash linenums="1"
#!/bin/bash
# run_own.sh: makes the captures of the four programs the guide writes in place of OSTEP's listings
# (forkshare, dupshare, listdir, safesave). Run on Linux, in this folder. Each capture starts with the platform.
PLAT="# platform: $(. /etc/os-release; echo $PRETTY_NAME) $(uname -m), Linux $(uname -r | cut -d- -f1), file system $(df -T . | tail -1 | awk '{print $2}')"
W=work; rm -rf $W 2>/dev/null; mkdir -p $W
for p in forkshare dupshare listdir safesave; do gcc -Wall -o $W/$p $p.c || exit 1; done
sh_run() {  # sh_run <out> <dir> <commands...>
  out=$1; dir=$2; shift 2; mkdir -p $W/$dir
  { echo "$PLAT"; for c in "$@"; do echo "\$ $c"; (cd $W/$dir && bash -c "$c" 2>&1); done; } > $out
}
sh_run forkshare.out fk 'head -c 300 /dev/zero > file' '../forkshare'
sh_run dupshare.out dp 'head -c 300 /dev/zero > file' '../dupshare'
sh_run listdir.out ld 'echo hello > file' 'mkdir sub' '../listdir'
sh_run safesave.out sv 'echo "version 1" > notes.txt' 'ls -i notes.txt' 'strace -e trace=openat,write,fsync,close,rename -o trace.txt ../safesave' 'sed -n "/notes.txt.tmp/,\$p" trace.txt' 'ls -i notes.txt*' 'cat notes.txt'
```

You do not need to read shell scripts for this course; the notes below only say what each line does.

- Line 1 says the file is run by `bash`, a shell. Lines 2 and 3 are comments: in a script, `#` starts a note.
- Line 4 builds the platform line and keeps it in a variable, `PLAT`. `$(...)` runs the command inside and puts its output in place. The commands read the system's name (`/etc/os-release`), its processor (`uname -m`), its Linux version (`uname -r`, cut at the first dash) and the file system type (`df -T`, whose second column `awk` picks out).
- Line 5 makes an empty work folder, `work`: `rm -rf` removes an old one if there is one, `2>/dev/null` throws away any error message about it, and `mkdir -p` makes the new one.
- Line 6 compiles each program with `gcc`, the C compiler. `|| exit 1` means "if that failed, stop the script".
- Lines 7 to 10 define `sh_run`, a small helper. `$1` and `$2` are the first two words it is given, the name of the `.out` file and a folder; `shift 2` drops them, so `"$@"` is the list of commands left. For each command it prints `$` and the command, runs it in its folder, and catches its normal output and its error messages together (`2>&1`). Everything goes into the `.out` file.
- Lines 11 to 14 are the four runs. `head -c 300 /dev/zero > file` makes a file of 300 bytes, all zero; `/dev/zero` is a special file that gives out bytes whose value is 0, as many as are asked for. Line 14 runs `safesave` under `strace`, which writes down the calls it makes, and then prints the part of the trace that starts at `notes.txt.tmp` (`sed -n "/notes.txt.tmp/,$p"` prints from the first line that mentions that name to the end).

`run.sh` uses the same helper. `run_c2.sh` prints each command line itself, and it times the two reads of [Section 7.3](class-2.md#sec-7-3) with a small helper of its own, `t`. One detail matters when you read the listing below. The `dd` command that writes `big.bin` runs on line 66, quietly (`status=none`). Line 70 only prints that command, so the capture `c2_cache.out` starts with it as its first line:

```bash linenums="66"
dd if=/dev/urandom of=big.bin bs=1M count=64 oflag=direct status=none
# timed: the clock is read just before and just after cat, and the difference is printed.
t() { local s=$(date +%s.%N); cat big.bin > /dev/null; local e=$(date +%s.%N); echo "$e - $s" | bc | awk '{printf "%.3f s\n", $1}'; }
{
  echo '$ dd if=/dev/urandom of=big.bin bs=1M count=64 oflag=direct'
  echo '$ fincore big.bin'
  fincore big.bin
  echo '$ cat big.bin > /dev/null     (first read, timed)'
  t
  echo '$ fincore big.bin'
  fincore big.bin
  echo '$ cat big.bin > /dev/null     (second read, timed)'
  t
} > "$OUT/c2_cache.out"
```

- Line 68 defines `t`. `date +%s.%N` reads the clock in seconds, with the fraction, once before `cat` and once after; `bc` subtracts the two, and `awk` prints the result with three decimals and an `s`.
- Lines 70 to 78 print each command line with `echo` (so the note in brackets is part of the printed line, not of the command) and run `fincore` and `t` in order. The braces collect all of it into `c2_cache.out`.

`run_c2.sh` needs no special rights: its small disks are ordinary files (disk images), and the tool `debugfs` writes files into them directly.

## The xv6 runs

`xv6_links.out` was typed into xv6's own shell. `xv6_readtwice.out` came from a copy of xv6 with three small additions: a print inside `bread()`, a call `disktrace()` that turns the print on and off, and the program `readtwice` of [Section 7.4](class-2.md#sec-7-4). The copy was used only for that run; the students' tree is unchanged. A small script started the copy, typed `readtwice README`, and saved what the console printed. `xv6_fsimg_check.out` is not a run of xv6 either: a small script read the disk image `fs.img` that `mkfs` made and printed its superblock, the root's inode and first directory entries, and `README`'s inode. It agrees with [Section 7.5](class-2.md#sec-7-5): the root's entries are in block 47, `README`'s inode is in block 33, and its bytes are in blocks 48, 49 and 50.
