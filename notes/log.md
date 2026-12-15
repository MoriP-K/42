# Build log

## Phase 0 — Repo
- Repo created: README, .gitignore, scripts/, config/, notes/.

## Phase 1 — Host VM (lfs-host)
- Old VMs on this machine were gone (ft_ping files deleted from sgoinfre);
  removed the stale entry with `VBoxManage unregistervm`.
- lfs-host created with scripts/00-create-host-vm.sh:
  Ubuntu 24.04 desktop, 6 GB RAM, 12 CPUs, VBoxSVGA, 30 GB disk on goinfre,
  SSH forwarded to 127.0.0.1:2222.
- `VBoxManage unattended install` does not drive the 24.04 desktop installer
  on VirtualBox 7.0 → installed Ubuntu by hand; script now only attaches the ISO.
- SSH: Ubuntu 24.04 uses socket activation (ssh.socket), so ssh.service shows
  "inactive" until the first connection. Old host key for [localhost]:2222
  removed with `ssh-keygen -R`.
- Host packages: build-essential bison gawk texinfo m4 patch python3 xz-utils wget git.
- /bin/sh changed from dash to bash (`ln -sf bash /bin/sh`); awk → gawk, yacc → bison.
- Book: LFS 12.4-sysv. version-check.sh: all OK (GCC 13.3.0, Binutils 2.42,
  kernel 7.0.0, 12 cores).
- tmux installed on lfs-host; long builds run inside `tmux attach -t lfs || tmux new -s lfs`.

## Phase 2 — Target disk (book ch. 2)
- ft_linux.vdi: 40 GB dynamic, ~/goinfre/vm/ft_linux/, attached to lfs-host on SATA port 1 (/dev/sdb).
- Partitioned by hand with fdisk (MBR):
  sdb1 512M  type 83  bootable → /boot   ext4  label lfs-boot
  sdb2 2G    type 82           → swap    swap  label lfs-swap
  sdb3 37.5G type 83           → /       ext4  label lfs-root
- $LFS=/mnt/lfs and umask 022 set in /root/.bash_profile.
- Mounts don't survive a reboot: run `sudo bash mount-lfs.sh` after every boot.

## Phase 3 — Sources (book ch. 3)
- wget-list-sysv and md5sums from linuxfromscratch.org/lfs/view/12.4 (Tokyo mirror gave 503).
- savannah redirected to an unreachable mirror (wget retried 20× ~2 min) →
  replaced with download-mirror.savannah.gnu.org, added --timeout=30 --tries=3.
- 14 files (mostly ftp.gnu.org) still failed; grub was half-downloaded (checksum FAILED) →
  deleted it, fetched all 14 from mirror.freedif.org/pub/lfs/lfs-packages/12.4.
- Result: md5sum -c all OK (96 archives/patches + wget-list-sysv + md5sums).
  Backup copy on ~/sgoinfre/ft_linux/sources-12.4.

## Phase 4 — Final preparations (book ch. 4)
- $LFS layout: etc, var, usr/{bin,lib,sbin}, lib64, tools; bin/lib/sbin are symlinks to usr/*.
- User lfs (uid 1001), owns etc, var, usr/*, lib64, tools.
- /etc/bash.bashrc → /etc/bash.bashrc.NOUSE (Ubuntu's global bashrc leaked into lfs's shell).
- lfs's ~/.bash_profile: exec env -i … (empty environment); ~/.bashrc: LFS, LC_ALL=POSIX,
  LFS_TGT=x86_64-lfs-linux-gnu, PATH=/mnt/lfs/tools/bin:/usr/bin, MAKEFLAGS=-j12.

## Phase 5 — Cross-toolchain (book ch. 5)
- 5.2 Binutils 2.45 Pass 1: OK. 1 SBU = 46 s (real), -j12.
- 5.3 GCC 15.2.0 Pass 1: OK, full limits.h created.
- 5.4 Linux 6.16.x API headers: OK (600 files in usr/include/linux).
- 5.5 Glibc 2.42: make 1m54s (≈ 2.5 SBU), installed, sanity check all OK
  (crt files, headers, libc.so.6 and ld-linux all from /mnt/lfs).
- 5.6 Libstdc++: OK (17 s). Chapter 5 complete.

## Phase 6 — Cross-compiling temporary tools (book ch. 6)
- 6.2–6.16: m4, ncurses, bash, coreutils, diffutils, file, findutils, gawk, grep, gzip,
  make, patch, sed, tar, xz — all OK.
- 6.17 Binutils 2.45 Pass 2: OK.
- 6.18 GCC 15.2.0 Pass 2: OK (8m31s). Chapter 6 complete.

## Phase 7 — Chroot and temporary tools (book ch. 7)
- 7.2 ownership → root; 7.3 virtual FS mounted; 7.4 chroot OK (gcc 15.2.0 inside).
- scripts/enter-chroot.sh: mounts the virtual FS (7.3) and enters the chroot (7.4).
- 7.5–7.6 FHS directory tree, /etc/passwd, /etc/group, log files.
- 7.7–7.12 gettext, bison, perl 5.42, python 3.13.7, texinfo, util-linux: OK.
- 7.13 cleanup (docs, .la, /tools removed). Checkpoint A: lfs-temp-tools-12.4.tar.xz,
  1076 MB, on ~/sgoinfre/ft_linux/ (xz -T0, 2m40s).

## Phase 8 — Final system (book ch. 8)
- 8.3 Man-pages, 8.4 Iana-Etc: OK.
- 8.5 Glibc 2.42: make check 14m28s. FAIL: io/tst-lchmod, misc/tst-preadvwritev2,
  misc/tst-preadvwritev64v2 (all in the book's list), misc/tst-rseq (not listed:
  host kernel 7.0 returns EINVAL instead of EBUSY on duplicate rseq registration →
  host-kernel behaviour, ignored). XPASS elf/tst-ifunc-isa-* (CPU supports the ISA, harmless).
  - Locales: the book's list; C.UTF-8, en_US.UTF-8, ja_JP.UTF-8 confirmed.
  - /etc/nsswitch.conf (hosts: files dns), /etc/localtime → Asia/Tokyo (date shows JST),
    /etc/ld.so.conf (/usr/local/lib, /opt/lib, include ld.so.conf.d).
- 8.6 Zlib: tests OK; libz.a removed after install.
- 8.7 Bzip2: shared lib installed by hand; bzcat/bunzip2 → bzip2.
- 8.8–8.19 Xz, Lz4, Zstd, File, Readline, M4, Bc, Flex, Tcl, Expect, DejaGNU, Pkgconf: OK.
  - Tcl: built from tcl8.6.16-src.tar.gz (folder tcl8.6.16), configure in unix/.
- 8.20 Binutils 2.45: OK (test numbers not recorded).
- 8.21 GMP 6.3.0: built with --host=none-linux-gnu (generic CPU code, so the image
  also runs on other PCs' CPUs). Test count not recorded.
- 8.22–8.23 MPFR, MPC: OK.
- 8.24–8.26 Attr, Acl, Libcap: OK. Acl: FAIL test/cp.test is expected (coreutils
  has no ACL support yet).
- 8.27 Libxcrypt: OK. Obsolete API (libcrypt.so.1) skipped: nothing on the system
  needs it, and LSB compliance isn't graded.
- 8.28 Shadow 4.18.0: YESCRYPT hashing, pwconv/grpconv, `useradd -D --gid 999`.
  Root password set (/etc/shadow shows $y$ = yescrypt).
  - "libtool: warning: remember to run 'libtool --finish /lib'" is harmless.
- 8.29 GCC 15.2.0: make 8m46s. Tests: g++ 0 unexpected failures, libstdc++ 0,
  gcc 4 (all gcc.target/i386/pr90579.c scan-assembler checks, likely due to
  --enable-default-pie; code correctness unaffected). ≈485,000 tests passed.
  Final sanity check OK: /usr/lib/libc.so.6, /usr/lib/ld-linux-x86-64.so.2,
  no /mnt/lfs or /tools paths.
  - A second sanity-check attempt in /sources read stale ch.5 files (an lfs-owned
    dummy.log; fs.protected_regular blocks root from writing another user's file in
    a sticky world-writable dir) → removed them; the run in the build dir was valid.
- 8.30–8.57: … up to XML::Parser 2.47 (make test PASS), Intltool, …: OK.
- 8.58 Kmod 34.2 (meson/ninja): kmod +ZSTD +XZ +ZLIB +OPENSSL;
  modprobe/lsmod/insmod/rmmod/depmod/modinfo → ../bin/kmod.
- Checkpoint lfs-ch8-kmod.tar.xz (1.5 GB) on ~/sgoinfre/ft_linux/.

## Move to another PC (2026-12-14)
- Old cluster closed (seminar). Rebuilt on a new 42 PC:
  - home folder was 100% full (Chrome download of the ISO into ~/Downloads) →
    removed the partial download and ~/.npm cache (3.2 GB free).
  - Ubuntu 24.04.5.1 desktop ISO downloaded with wget into ~/goinfre/vm,
    sha256sum -c OK. 00-create-host-vm.sh, manual install, openssh-server + tmux,
    01-host-setup.sh, /root/.bash_profile ($LFS, umask 022).
  - VBoxManage closemedium by UUID failed: the old disks weren't registered here
    (a VM's media registry lives in its .vbox file, which stayed on the old PC).
  - New ft_linux.vdi, fdisk/mkfs exactly like Phase 2 (lsblk showed sdb3 empty
    until `udevadm settle` — display delay only).
  - Restored lfs-ch8-kmod.tar.xz into /mnt/lfs (tar -xpf, 44 s).
    gcc 15.2.0 in chroot, md5sum -c all OK. Nothing lost.

## Phase 8 (continued) — Final system after the move
- 8.59 Coreutils 9.7: check-root 1 FAIL tests/ls/capability (ls --color highlighting
  of files with capabilities; only colour escape codes differ; chroot/host-kernel
  xattr environment; cosmetic). Main tests as tester: … (fill in).
- 8.60 Check: OK (in the subject's list).
- 8.61–8.64 Diffutils, Gawk, Findutils, Groff: OK.
- 8.65 GRUB 2.12: `unset {C,CPP,CXX,LD}FLAGS` (nothing was set in the chroot anyway).
  Programs only; installation to the disk comes in chapter 10. BIOS build, no UEFI.
- 8.66–8.74 Gzip, IPRoute2, Kbd, Libpipeline, Make, Patch, Tar, Texinfo, Vim: OK.
- 8.75–8.76 MarkupSafe, Jinja2: OK (needed to build udev).
- 8.77 Udev (from systemd): udevadm + rules in /usr/lib/udev/rules.d.
  Replaces Eudev from the subject's list (Eudev is no longer developed; LFS uses the
  original udev + the udev-lfs tarball). Udev + kmod = kernel module loader.
- 8.78–8.79 Man-DB, Procps-ng: OK.
- 8.80 Util-linux 2.41.1: tests as tester 335/336. FAIL kill/decode (decodes signal
  masks from /proc, which comes from the host kernel 7.0 → environment).
  Full root test suite (tests/run.sh) skipped as the book advises.
- 8.81 E2fsprogs: OK. metadata_csum_seed sed skipped (not needed; GRUB 2.12 reads it;
  existing partitions were made by Ubuntu's mkfs anyway).
- 8.82–8.83 Sysklogd, SysVinit: OK.
- Checkpoint C: lfs-ch8-before-strip.tar.xz (1.5 GB) on sgoinfre
  (first attempt failed: /home/kmoriyam/backup didn't exist on the new VM → mkdir -p).
  Deleted lfs-ch8-kmod.tar.xz.
- 8.85 Stripping: book's block; system still works (ls, gcc, bash). /usr = 1.5 GB.
- 8.86 Cleaning up: /tmp emptied, .la files and x86_64-lfs-linux-gnu* leftovers
  removed, `userdel -r tester` (warning: no mail spool, harmless).
- Chapter 8 complete.

## Phase 9 — System configuration (book ch. 9)
- 9.2 LFS-Bootscripts: installed (/etc/rc.d/init.d scripts; rc0.d–rc6.d and rcS.d
  links: S## = start, K## = kill, number = order).
- 9.3–9.4 read: udev (uevents, modalias → libkmod, coldplug via udevadm trigger/settle).
  Kept predictable interface names (no 9.4 commands run).
  - Interface name checked on lfs-host (same VirtualBox NIC, same PCI slot):
    `ip -br link` → enp0s3 (en = Ethernet, p0 = PCI bus 0, s3 = slot 3).
    To confirm with `ip link` after the first boot.
- 9.5 Network (VirtualBox NAT values instead of the book's 192.168.1.x examples):
  - /etc/sysconfig/ifconfig.enp0s3: ONBOOT=yes, SERVICE=ipv4-static, IP=10.0.2.15,
    GATEWAY=10.0.2.2, PREFIX=24, BROADCAST=10.0.2.255.
  - /etc/resolv.conf: nameserver 10.0.2.3 (VirtualBox DNS proxy → 42 PC's DNS).
  - /etc/hostname: kmoriyam (subject requirement).
  - /etc/hosts: localhost; 127.0.1.1 and 10.0.2.15 → kmoriyam.localdomain kmoriyam.
- 9.6 SysV:
  - /etc/inittab as in the book: default runlevel 3; si → rc S; l0–l6 → rc 0–6;
    Ctrl+Alt+Del → shutdown -r; sulogin for S/1; agetty on tty1–tty6.
  - /etc/sysconfig/clock: UTC=1 (VirtualBox hardware clock is UTC; TZ = Asia/Tokyo).
  - /etc/sysconfig/console: UNICODE="1", FONT="Lat2-Terminus16", no KEYMAP
    (US keyboard = kernel default keymap).
  - rc.site: left as installed (all optional).
- 9.7 Locale: en_US.UTF-8 checked (charmap UTF-8, int_prefix 1, USD).
  /etc/profile: LANG=C.UTF-8 on the Linux console (TERM=linux), en_US.UTF-8 elsewhere.
- 9.8 /etc/inputrc and 9.9 /etc/shells (/bin/sh, /bin/bash) as in the book.
- Chapter 9 complete.