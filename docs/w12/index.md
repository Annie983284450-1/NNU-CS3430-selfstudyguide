# Files, directories, and how a file system is built

*Self-study guide · COMP3430 Operating Systems*

## Where this guide comes from {#source}

This guide follows *Operating Systems: Three Easy Pieces* (OSTEP) by Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau, which the authors publish free at [https://pages.cs.wisc.edu/~remzi/OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/). The figures and examples credited to the textbook are theirs. The code the guide reads is from [xv6](https://github.com/mit-pdos/xv6-riscv), the teaching operating system from MIT, and its [xv6 book](https://mit-pdos.github.io/xv6-riscv-book/).

Read with this week:

- [OSTEP chapter 39. Interlude: Files and Directories](https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf)
- [OSTEP chapter 40. File System Implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf)

## Part 0. Where we are, and what this week stands on {#part-0}

This part does five jobs before the new material starts. It shows where this week sits in the course. It gives you just enough C, the language of the code in this guide, to read the short programs and the pieces of kernel code the week is built on. It gives just enough about bits to read the yes-or-no marks that a file system keeps. It says how to read the outputs saved from real runs, and what the units mean. And it rebuilds the ideas from earlier weeks that this week uses, above all last week's picture of a disk. Everything later uses these words without stopping, so if one is shaky, fix it here.

A few words first. The **operating system** (the **OS**) is the program that runs the computer and shares it between all the other programs; its core is called the **kernel**. A **program** is a file of instructions; a **process** is a program while it is running. The **CPU** (the processor) is the part of the computer that runs **instructions**, the small steps a program is made of, one after another. **Memory**, also called **RAM**, is where a running program's data and instructions live. Memory is a long row of numbered cells of one **byte** each, and a cell's number is its **address**. The textbook is OSTEP, *Operating Systems: Three Easy Pieces*; the guide names its chapters, sections and figures.

#### The course map

<figure markdown="1">
![Figure 0.1. The three pieces of the course, the weeks behind us in grey, and this week marked "we are here": the second week of the third piece.](figs/p0_course_map.svg){width=100%}
<figcaption markdown="1">Figure 0.1. The three pieces of the course, the weeks behind us in grey, and this week marked "we are here": the second week of the third piece.</figcaption>
</figure>

An operating system has three big jobs, and the course takes them in order. The first is **virtualization**: one computer pretends to be many, so every program behaves as if it had its own CPU and its own memory. The second is **concurrency**: many things happening at once, without chaos. The third is **persistence**: data that survives the power going off. Figure 0.1 shows the first two pieces finished and the third one under way.

Each step of the course so far answered the question the step before it left open. The words in rows 1 to 10 belong to those weeks and their guides; the rows are reminders, and a word in them that this week does not use is not explained again here. This week leans on a few of them: the process and the system call from rows 1 and 2, the page from row 4, and the lock from row 8. The subsection "What the earlier weeks built" at the end of this part restates each of them. Row 11 is the one to have in mind.

1. **The process**: a running program with its own view of the machine. Left open: how does a program get the OS to do anything for it?
2. **Limited direct execution**: the program runs on the real CPU; a trap (a forced jump into the kernel), a system call (a request a program makes to the kernel) or a timer hands control back. Left open: how is memory shared without programs seeing each other?
3. **The address space**: a private memory numbered from 0, translated by base and bounds (two numbers that shift and limit every address). Left open: one block per program wastes its empty middle.
4. **Segments, then pages and a TLB**: fixed-size pieces end the holes; the TLB is a small fast copy of recent translations. Left open: the table is too big, and we assumed every page is in memory.
5. **A tree, and pages on disk**: the page table (the map from a program's addresses to real memory) stores only the parts in use. A page fault (the trap taken when a page is not in memory) brings a page back. Left open: which process runs next, and for how long?
6. **Scheduling**: turnaround time for batch work, response time for people; a scheduler that learns a job's type. Left open: a priority ranks jobs; it cannot promise anyone a share.
7. **A share, then many CPUs**: tickets and Linux's weights; a queue per CPU, or one shared queue. Left open: two CPUs take the same job from one queue; what is the lock?
8. **Threads, the race, the lock**: a second point of execution in one program; a lock from one instruction the hardware will not split. Left open: how does a thread wait for an event?
9. **Locks inside structures; waiting**: condition variables and semaphores, with which a thread sleeps until another thread acts. Left open: every tool is in hand, and a program using them still hung.
10. **The bugs, and deadlock**: most bugs are a missing lock or a missing wait; a deadlock needs four conditions. Left open: everything we built lives in memory, and memory is wiped when the power goes.
11. **Devices and disks**: the OS talks to a device through a driver, and the CPU works on while the device does. A hard disk is a row of numbered sectors, and a far one costs much more to reach than a near one. Left open: nothing on the disk says which blocks hold whose data, or what that data is called.
12. **This week: files and file systems.** First, what a program sees in place of block numbers: files with names, inside directories, and the calls that reach them. Then, in the second class, how a file system lays those files out on the numbered blocks, what each call costs in disk requests, and how memory makes it cheaper.

Row 11 left exactly the gap this week fills. A disk answers "read block 7" and nothing more; people want "the report I saved yesterday".

#### Reading the C in this guide

The code in this guide is written in **C**, the language most kernels are written in. You do not need to write C to follow the guide, but you need to read the symbols it uses. Each one is explained again where it first appears, when that is far from here. The list is long because this week reads both small user programs and kernel code; skim it now and come back when a symbol stops you.

**Names and values.**

- A **variable** is a named storage place. `int fd` is a variable called `fd` that holds a whole number. `long` is a whole number with more room. `char` is one byte (one letter of plain text), and `short` is a small whole number of 2 bytes. `uint` and `ushort` are xv6's names for whole numbers that are never negative (`ushort` takes only 2 bytes). A number written with a leading 0, such as `0644`, is in **octal** in C. It uses only the digits 0 to 7, and each digit adds up some of the values 4, 2 and 1 (6 is 4 + 2, for example). [Section 2.2](class-1.md#sec-2-2) reads `0644` this way, and [Extra 8](class-1.md#extra-8) shows that each digit holds three yes-or-no marks. The semicolon `;` ends a statement. `//` starts a comment, a note for people that the computer ignores.
- `...` in a listing means lines left out. It is not C.
- A **string** is text in double quotes, such as `"hello"`. Inside a string, `\n` is one byte, the end-of-line mark that starts a new line. A function that takes a string has an argument of type `char *`: C hands a string over as a pointer (see below) to its first letter.
- `#define NAME value` makes `NAME` a name for `value`, so `#define NDIRECT 12` lets the code say `NDIRECT` wherever it means 12. `#include <stdio.h>` pulls in a file of names that a program uses, here the ones for printing.
- `NULL` is the value that means "points to nothing". Many calls return a negative number (often −1) or `NULL` to say they failed; 0 or a positive number means they worked.

**Functions and control.**

- A **function** is a named piece of code. `int main(void) { ... }` defines the function `main`, where every C program starts. The curly braces hold its body. `void` says the function takes nothing (or, in front of a name, that it hands nothing back), and `return 0;` ends it and hands back 0. The guide names a function with its parentheses, as in `open()`.
- `if (x) ... else ...` runs one of two things. `while (x) { ... }` repeats the body as long as `x` is true. `for (int i = 0; i < 4; i++) { ... }` sets `i` to 0, runs the body while `i` is less than 4, and adds 1 to `i` after each pass, so the body runs 4 times. `goto bad;` jumps to the line labeled `bad:`; xv6 uses it to give up with an error. `switch (x) { case A: ... }` jumps to the `case` whose label matches the value of `x`. `static` in front of a function means it is used only inside its own file.

**Operators.**

| symbol | meaning | example |
|---|---|---|
| `=` | store a value | `n = 5` puts 5 in `n` |
| `==`, `!=` | is equal, is not equal | `n == 0` is true when `n` is 0 |
| `<`, `>`, `>=` | less, greater, greater or equal | `i < 4` |
| `+=`, `-=` | add to, subtract from | `off += 6` adds 6 to `off` |
| `++`, `--` | add 1, subtract 1 | `nlink--` lowers `nlink` by 1 |
| `&&`, `\|\|`, `!` | and, or, not | `!valid` is true when `valid` is false |
| `%` | the remainder of a division | `17 % 5` is 2 |

**Records, pointers and arrays.**

- A **struct** is a bundle of named fields kept together in memory, like a form with several boxes. `struct file` is xv6's record for one open file.
- A **pointer** is a variable that holds the address of something in memory. A `*` after a type name means "pointer to": `struct point *p` is a pointer to a record of type `struct point`. If `p` points to a struct, `p->x` is its field `x`: the arrow `->` reads "the field of the thing this pointer leads to".
- `&x` means "the address of `x`". A program passes `&x` to a function so that the function can fill `x` in.
- `a[i]` is element number `i` of the **array** `a`, a row of numbered elements of one type, counted from 0. `char buffer[100]` is room for 100 bytes, `buffer[0]` to `buffer[99]`.
- `(uint64) x` is a **cast**: it treats `x` as a value of another type, here a whole number of 64 bits (a bit is one binary digit; the next subsection explains it). A cast to a pointer type, such as `(uint*) bp->data` in [Section 5.8](class-2.md#sec-5-8), says "treat this address as pointing to that kind of record". `sizeof(x)` is the size of `x` in bytes.

**Printing and running.** `printf("read %d bytes\n", n)` prints the text with the value of `n` in place of `%d`. The other markers are `%ld` for a `long`, `%lu` for a number that is never negative, and `%s` for a string; a number between, as in `%3d`, pads the value to 3 places so that columns line up. `printf()` writes to `stdout`. That is the name C's ready-made set of functions (its **library**) gives the program's standard output, the place its normal printing goes, usually the screen ([Section 2.3](class-1.md#sec-2-3) says more). A C file must be **compiled**, turned into machine instructions, before it runs. On Linux the compiler is `gcc`: `gcc -o read300 read300.c` makes a program called `read300`, and `./read300` runs it.

#### Bits and bytes

A **bit** is one binary digit, 0 or 1: one yes-or-no answer. A byte is 8 bits. Two places this week use single bits as answers. In the second class a file system keeps one bit for each piece of the disk, 0 for "free" and 1 for "in use"; a row of such bits is called a **bitmap**. And in an optional part, each file carries nine bits that say who may read it, write it and run it. A **block** is the piece of a disk that a file system reads or writes at once, and **KB** (kilobyte) means 1,024 bytes; both are defined again with the units below. Because a byte holds 8 bits, one 4,096-byte block can hold 4,096 × 8 = 32,768 yes-or-no answers. Check: 32,768 / 8 = 4,096. If each bit stands for one block of 4 KB, one bitmap block keeps track of 32,768 × 4 KB = 131,072 KB, which is 128 MB of disk (131,072 / 1,024 = 128). That is why a small number of blocks can track a large disk.

#### Reading the captures in this guide

The guide prints **captures**: what was typed and what came back, saved as text when the runs were made. Each one is kept in a file whose name ends in `.out`, such as `tree.out`. A capture is a saved copy of a run's output, not a program.

- Most captures are from a **shell**, the program that reads the commands a person types and runs them. `$` at the start of a line is the shell's **prompt**: what follows it is the command. Lines without `$` are what the computer printed back. The runs were made by small **scripts**, text files of commands for the shell to run one after another ([Appendix A](appendix.md#appendix-a)). A script prints each command after a `$` and then runs it, with the output going into a file. So a `$` line shows the command as you would type it.
- A line `...` means lines were left out, usually with a word on how many.
- The first line of most capture files names the computer it ran on. The exceptions are the six captures of the second class whose names start with `c2_` and three xv6 captures (`xv6_mkfs.out`, `xv6_readtwice.out` and `xv6_fsimg_check.out`); the text names their platform, and [Appendix A](appendix.md#appendix-a) lists them. A platform line looks like this: `# platform: Ubuntu 22.04.5 LTS aarch64, Linux 6.8.0, file system ext4`. The guide usually leaves that line out and names the platform in the text. In it, `aarch64` is the name Linux gives a 64-bit ARM processor and `x86_64` a 64-bit x86 one. (ARM and x86 are two families of processors; the next list says which computer had which.) `LTS` (long-term support) marks a version of Ubuntu that gets updates for years.
- The runs were made from a work folder one level below the programs. So a capture shows `../read300`, where `../` means "the folder above this one". If you build a program in your own folder, you run it as `./read300` (`./` means "this folder").
- In a command, `*` is the shell's **wildcard**: it stands for any letters. `ls notes.txt*` lists every name that starts with `notes.txt`.

A handful of commands appear again and again:

- `echo hello` prints the word hello and an end-of-line mark. `echo hello > foo` sends that output into the file `foo` instead of the screen. The `>` is called a **redirect**: it makes the file if it is not there, and throws its old contents away if it is.
- `cat foo` prints the contents of the file `foo`.
- `ls` lists the names in a directory, the list of files that a desktop calls a folder; the first class explains directories properly. `ls -i` also prints a number beside every name; the first class explains that number too.
- `mkdir d` makes a directory called `d`. `rm foo` removes the file `foo`.
- Two more tools, `strace` and `stat`, print what happens inside a run and what the system knows about a file. They are explained where they first appear.

#### The three platforms, and the units

The captures come from three computers, and the guide always says which.

- **The Ubuntu 22.04 VM.** A **virtual machine**, or **VM**, is a computer simulated by software on another computer. This one runs Ubuntu 22.04, a packaged version of the Linux operating system, with the Linux kernel 6.8, on a 64-bit ARM processor (the family in phones and Apple's recent Macs). Its files live on **ext4**, the usual file system of Ubuntu. Most captures of the first class and the Linux captures of the second class come from it.
- **xv6 under QEMU.** **xv6** is a small teaching operating system from MIT. The course reads its code, from the students' copy of the source. **QEMU** is a program that pretends to be a whole computer, here one with a **RISC-V** processor (a family of processors, like the x86 family in most PCs). The QEMU of these runs was version 8.2.2, on a computer with Ubuntu 24.04 and an x86-64 processor.
- **The Ubuntu 24.04 x86-64 machine.** The guide wrote four short programs of its own: `forkshare.c`, `dupshare.c`, `safesave.c` and `listdir.c`. They are run in the optional parts of the first class, and [Section 2.2](class-1.md#sec-2-2) borrows two lines of `safesave.c` to show one call. They were written later, for this guide, and compiled and run on the computer where the guide was built: Ubuntu 24.04, Linux 6.18, an x86-64 processor and an ext4 file system. The numbers they print do not depend on the processor. The exact names of system calls in a trace (a list of the system calls a program made, [Section 2.3](class-1.md#sec-2-3)) can differ a little between processors. On 64-bit ARM, for example, Linux has no call named `rename` and uses `renameat2` instead. Their captures say so on their first line. The other programs of the first class, `read300.c`, `seek200.c` and `twoopen.c`, ran on the Ubuntu 22.04 VM.

The units. In this guide **KB** means 1,024 bytes, the way the textbook counts for blocks. So a 4 KB block is 4 × 1,024 = 4,096 bytes. **MB** is 1,024 KB, about a million bytes, and **GB** is 1,024 MB, about a billion. Two more units come from last week. A **sector** is the smallest piece a disk reads or writes: traditionally 512 bytes, and 4,096 on many newer disks. A **block** is the file system's unit, one sector or a few of them. The textbook's examples use blocks of 4 KB, which is 8 sectors of 512 bytes (8 × 512 = 4,096). xv6 uses blocks of 1,024 bytes, which is 2 such sectors.

#### What the earlier weeks built, and what this week uses

Six ideas from earlier weeks come back this week. Each gets a few lines here, so you do not have to go back.

**Two modes, and the system call.** The CPU runs in one of two modes. In **user mode**, where programs run, some instructions are forbidden, and a program cannot touch a device or another program's memory. In **kernel mode**, where the kernel runs, everything is allowed. A program that wants the kernel to do something, such as reading a file, makes a **system call**. That is a special instruction that switches the CPU to kernel mode and jumps into the kernel, at a place the kernel chose in advance. That forced jump is called a **trap**. This matters all week: every file operation a program does, `open()`, `read()`, `write()`, `close()`, is a system call, so the kernel sees and checks every one. That is how the kernel can keep a record of what each program has open.

**The process, and fork().** A process is a running program with its own memory. The system call **`fork()`** makes a copy of the running process. The copy is called the **child**, and the original the **parent**. Both go on from the line after `fork()`. The call returns 0 in the child and a positive number (the child's process number) in the parent, which is how the code tells the two apart. One optional part of the first class asks what the child's copy shares with the parent when a file is open.

**A page of memory, and LRU.** The memory weeks cut memory into fixed-size pieces called **pages**, 4 KB on the systems in this guide. When memory ran short, a policy chose which page to push out; **LRU**, least recently used, pushes out the page that has gone unused the longest. The second class reuses both ideas for disk blocks kept in memory.

**A lock.** A **thread** is one line of execution inside a program. A **lock** lets only one thread at a time use some shared data. xv6's file system code locks each file's record before it reads or changes it, and the guide mentions that only in passing.

**Last week: the disk.** Figure 0.2 sums up what last week built, and this week starts from it.

<figure markdown="1">
![Figure 0.2. Last week in one picture. Top: the operating system sees a disk as a row of numbered blocks and asks for one by its number. Bottom: on a hard disk drive, one request pays a seek, a rotational wait and a transfer. So reading in order is far faster than reading at random places.](figs/p0_last_week.svg){width=100%}
<figcaption markdown="1">Figure 0.2. Last week in one picture. Top: the operating system sees a disk as a row of numbered blocks and asks for one by its number. Bottom: on a hard disk drive, one request pays a seek, a rotational wait and a transfer. So reading in order is far faster than reading at random places.</figcaption>
</figure>

- To the operating system, a disk is a row of numbered sectors, read or written by number, and a file system works in blocks of one or more sectors.
- On a **hard disk drive**, the kind with a spinning platter and a moving arm, one request pays three costs, one after another. The **seek**: the arm moves to the ring of the disk that holds the data. The **rotational delay**: the drive waits until the data turns under the arm. The **transfer**: the bytes are read or written. The seek and the wait are slow because parts must move.
- On one real drive, the Seagate Cheetah 15K.5, one small read of 4 KB at a random place took about 6 ms. (A **millisecond**, ms, is a thousandth of a second.) That is about 4 ms to seek and 2 ms of rotation. So small reads at random places got about 0.66 MB a second. Here is the arithmetic: 4 KB every 6 ms is 4 / 6, about 0.667 KB each millisecond, and a second has 1,000 milliseconds, so that is about 667 KB a second. With 1 MB = 1,024 KB, as this guide counts, that is 667 / 1,024, about 0.65 MB. The textbook writes "about 0.66 MB/s" for a different reason. Its 6 ms is really 4 + 2 + 0.03 = 6.03 ms (the last part is the transfer). And 4 KB every 6.03 ms is 663 KB a second, which it writes as 0.66 MB, counting 1 MB as 1,000 KB for rates. The difference does not change the story. One long run read in order got 125 MB a second. 125 / 0.66 is about 190, so reading in order was about 190 times faster. Check: 0.66 × 190 = 125.4. Keep that ratio in mind: a file system that scatters a file across the disk pays for it.
- **Disk scheduling**: when many requests wait, the operating system or the drive picks their order so the arm travels less.
- A **device driver** is the part of the kernel that talks to one kind of device. It hides the device behind two simple requests: read block N, write block N.

**xv6's one door to the disk.** In xv6, the file system never talks to the disk driver itself. It calls one function, **`bread()`** ("block read"), with a block number, and gets back that block's bytes in memory. A second function, `bwrite()`, writes a block back. The second class looks inside `bread()` and finds that it does not always go to the disk.

That is everything this week stands on. What is missing is the meaning of the numbers: nothing on a disk says which blocks belong together, whose they are, or what they are called. The first class starts there.
