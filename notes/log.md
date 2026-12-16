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
  has no ACL support yet). Acl's `make install` was missed → installed in Phase 13.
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
- 8.30–8.57 Ncurses, Sed, Psmisc, Gettext, Bison, Grep, Bash, Libtool, GDBM, Gperf,
  Expat, Inetutils, Less, Perl, XML::Parser (make test PASS), Intltool, Autoconf,
  Automake, OpenSSL, Libelf, Libffi, Python, Flit-core, Wheel, Setuptools, Ninja,
  Meson: OK (test results not recorded).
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
  xattr environment; cosmetic). Main tests as tester: not recorded.
- 8.60 Check: skipped by mistake (in the subject's list) → installed in Phase 13.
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
    Confirmed at the first boot (Phase 11).
- 9.5 Network (VirtualBox NAT values instead of the book's 192.168.1.x examples):
  - /etc/sysconfig/ifconfig.enp0s3: ONBOOT=yes, SERVICE=ipv4-static, IP=10.0.2.15,
    GATEWAY=10.0.2.2, PREFIX=24, BROADCAST=10.0.2.255.
  - /etc/resolv.conf: nameserver 10.0.2.3 (VirtualBox DNS proxy) — didn't work at first
    boot, replaced by 8.8.8.8 + 1.1.1.1 (see Phase 11).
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

## Phase 10 — Making the system bootable (book ch. 10)
- 10.2 /etc/fstab: /dev/sda3 / ext4 (fsck 1), /dev/sda1 /boot ext4 (fsck 2),
  /dev/sda2 swap (pri=1), plus the book's virtual filesystems.
  sda, not sdb: the disk is the only (first) disk when ft_linux boots in its own VM.
  Separate /boot line added (not in the book's template).
- 10.3 Kernel 6.16.1: sources unpacked straight into /usr/src/kernel-6.16.1 (subject rule).
  make mrproper → defconfig (AHCI, e1000, ext4 built in) → menuconfig:
  LOCALVERSION="-kmoriyam", LOCALVERSION_AUTO off, WERROR off, book's list
  (PSI, MEMCG, DEVTMPFS(+MOUNT), UEVENT_HELPER off, SYSFB_SIMPLEFB, DRM_SIMPLEDRM,
  DRM_FBDEV_EMULATION [in "Supported DRM clients"], FRAMEBUFFER_CONSOLE [appears after
  fbdev], INTEL_IOMMU + IRQ_REMAP, KASLR, X2APIC, PCI_MSI, STACKPROTECTOR_STRONG).
  `make kernelrelease` showed 6.16.1 until `make prepare` generated include/config/auto.conf.
  Build 2m28s; rebuilt with KBUILD_BUILD_HOST=kmoriyam (root@kmoriyam, #2).
  modules_install → /lib/modules/6.16.1-kmoriyam. /boot: vmlinuz-, System.map-, config-6.16.1-kmoriyam.
  chown -R 0:0 sources; /etc/modprobe.d/usb.conf. Sources kept (not deleted).
- 10.4 GRUB: grub-install --target=i386-pc /dev/sdb (NOT sda = Ubuntu).
  grub.cfg adapted: part_msdos (MBR), root=(hd0,1) (/boot partition), kernel path without
  /boot (separate partition), root=/dev/sda3. Rescue ISO skipped (no xorriso, no CD).

## Phase 11 — First boot (book ch. 11)
- Release files with VERSION_CODENAME="kmoriyam". Checkpoint D: lfs-ch10-before-boot.tar.xz (1.2 GB).
- scripts/03-create-ftlinux-vm.sh: BIOS, 82540EM NIC on NAT, RTC UTC, VMSVGA, LFS disk on SATA port 0.
  ft_linux.vdi detached from lfs-host first (a disk must never be used by two running VMs).
- First boot: all bootscripts [OK]; udev "enp0s3: renamed from eth0"; swap sda2, / sda3, /boot sda1.
  uname -r 6.16.1-kmoriyam, hostname kmoriyam, PID 1 init, udevd running.
- Login: only root exists (no kmoriyam user in LFS).
- DNS: 10.0.2.3 (VirtualBox DNS proxy) failed → resolv.conf 8.8.8.8 + 1.1.1.1.
  ping to 10.0.2.2 fails: NAT doesn't pass ICMP (normal).
  Python urllib: HTTP 302 → HTTPS handshake OK, only CERTIFICATE_VERIFY_FAILED (no CA certs yet).
- PATH: added /usr/local/{sbin,bin} in /etc/profile (./configure's default prefix;
  login.defs ENV_SUPATH only had /usr/sbin:/usr/bin).

## Phase 12 — Download tools (BLFS 12.4)
- No download tool yet → Python urllib. File transfer from the 42 PC:
  VBoxManage modifyvm ft_linux --nat-localhostreachable1 on (VirtualBox 7 blocks the host's
  localhost by default) + python3 -m http.server on the 42 PC, VM fetches from 10.0.2.2:8000.
  Scripts in scripts/blfs (r, get.sh, b1–b4); md5 of all tarballs checked against BLFS.
  /usr/local/bin/r = helper: download a script from the 42 PC, run it, log to /root/NAME.log.
- libtasn1 4.20.0 (tests 9/9 + 31/31), p11-kit 0.25.5 (meson), make-ca 1.16.1
  (make-ca -g fetched certdata.txt itself; /etc/ssl/certs 501 entries), wget 1.25.0.
- wget -O /dev/null https://www.linuxfromscratch.org/ → 200 OK, certificate verified.
- Bootstrap /root/fetch.py (certificate check disabled) removed after make-ca.

### Rehearsal of the evaluation: download, build, install a package (GNU hello)
Run in ft_linux as root. Shows the subject's "download source code" + "install packages".

```bash
cd /tmp
wget https://ftp.gnu.org/gnu/hello/hello-2.12.2.tar.gz   # HTTPS, certificate verified (make-ca)
tar -xf hello-2.12.2.tar.gz
cd hello-2.12.2
./configure                  # no --prefix → default /usr/local
make
make install                 # → /usr/local/bin/hello (+ man, info, translations)
hello                        # → Hello, world!
type hello                   # → hello is hashed (/usr/local/bin/hello)
```

- Works without extra steps because /usr/local/bin is in PATH (added to /etc/profile).
- `which` is not in LFS (BLFS) → `type` is the bash built-in equivalent
  (`which` was installed later, see Phase 13).
- Uninstall (needs the build folder; /tmp is emptied at boot by the cleanfs bootscript):

```bash
cd /tmp/hello-2.12.2
make uninstall
```

- LFS has no package manager (book 8.2): files installed by `make install` are only
  tracked by the package's own Makefile.

## Phase 13 — Final checks (subject requirements)
- `which`: not in LFS → BLFS script /usr/bin/which:
  `type -pa "$@" | head -n 1 ; exit ${PIPESTATUS[0]}` (chmod 755). `which gcc` → /usr/bin/gcc.
- Module loader demo (udev + kmod), on iptable_nat:
  - `modinfo iptable_nat` → vermagic 6.16.1-kmoriyam SMP preempt mod_unload; depends empty
    (netfilter/NAT are built into the kernel).
  - `modprobe -v iptable_nat` → insmod /lib/modules/6.16.1-kmoriyam/…/iptable_nat.ko
    (found by name through modules.dep).
  - `lsmod` → iptable_nat 12288 0. `modprobe -rv iptable_nat` → rmmod; lsmod empty again.
- Package-list check: scripts/check-packages.sh (run in the VM with `r check-packages.sh`).
  One command (type -P), file ([ -e ]) or Perl module (perl -M… -e1) per subject package,
  plus wget and the CA bundle.
  - First run: 67 OK, 3 MISSING → Acl, Check, CA certs.
  - CA certs: wrong target in the script. make-ca's bundle is /etc/pki/tls/certs/ca-bundle.crt
    (ca-certificates.crt is the Debian/Ubuntu name). Script fixed.
  - Acl: really missing. Tests had run in ch8, but `make install` was never done.
    Reinstalled from /sources/acl-2.3.2.tar.xz on the booted system (book 8.25 commands).
    `getfacl /etc/hostname` works.
    Side effect: packages built after Acl in ch8 (Coreutils, Tar, …) have no ACL support.
  - Check: really missing, tarball gone too. Downloaded in ft_linux with wget from
    github.com/libcheck/check (release 0.15.2), md5 50fcafcecde5a380415b12e9c574e0b2 matches
    the book. Built with the book 8.60 commands (tests skipped, optional, ~4 SBU).
  - Final run: 70 OK, 0 MISSING (68 subject packages + wget + CA bundle).
- Config files exported to the repo (config/, 18 files: fstab, grub.cfg, kernel.config,
  hostname, hosts, resolv.conf, ifconfig.enp0s3, inittab, clock, console, profile, inputrc,
  shells, usb.conf, os/lsb/lfs-release, r):
  - scripts/export-config.sh (in the VM, via `r`) copies them to /root/config → config.tar.gz;
    then `python3 -m http.server 8000` in /root.
  - scripts/get-config.sh (on the 42 PC) adds a temporary NAT port forward
    127.0.0.1:8080 → VM:8000 (`VBoxManage controlvm ft_linux natpf1 …`), downloads,
    unpacks into config/, and removes the forward (trap … EXIT).

## Phase 14 — Freeze
- In ft_linux: rm -rf /root/config /root/config.tar.gz; `shutdown -h now`
  (never VirtualBox "Power off" or "Save state").
- VM state checked: VMState="poweroff"; nothing running.
- Signature: `shasum < ft_linux.vdi` → abf25710b8fb1048daba40ceb78125a6811d76b6  -
  saved in disk.sha. `-` = stdin (no file name), kept: it's the exact output of the
  subject's command.
- Safe copy: `xz -T0 -v -c ft_linux.vdi > ~/sgoinfre/ft_linux/ft_linux-final.vdi.xz`.
  The first attempt was interrupted with Ctrl+C (xz prints nothing without -v): incomplete
  file deleted, redone with -v.
- Verified: `xz -dc ft_linux-final.vdi.xz | shasum` → same hash.
- disk.sha had lost its final newline (edited) → `diff` reported a difference.
  Fixed with `printf '\n' >> disk.sha`.
  `shasum < ft_linux.vdi | diff - disk.sha && echo "SIGNATURE OK"` → SIGNATURE OK.
- Old ft_linux-after-wget.vdi.xz deleted (no Acl/Check).
- Kept on sgoinfre: ft_linux-final.vdi.xz, lfs-ch10-before-boot.tar.xz, sources-12.4/.

### Evaluation day
1. Before booting: `cd ~/goinfre/vm/ft_linux` and
   `shasum < ft_linux.vdi | diff - ~/42_review/advanced/ft_linux/disk.sha && echo "SIGNATURE OK"`.
2. If goinfre was wiped or the hash differs:
   `xz -dc ~/sgoinfre/ft_linux/ft_linux-final.vdi.xz > ~/goinfre/vm/ft_linux/ft_linux.vdi`,
   re-create the VM with scripts/03-create-ftlinux-vm.sh, check the hash again.
3. Only then boot. Afterwards the hash differs (normal); restore from the .xz for the next one.
- Never start ft_linux or lfs-host (with the disk attached) outside an evaluation.

## Todo
- Mock evaluation; Defense Q&A for ch9–11 and BLFS in the runbook.
