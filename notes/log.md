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

## Phase 2 — Target disk
- ft_linux.vdi: 40 GB dynamic, ~/goinfre/vm/ft_linux/, attached to lfs-host on SATA port 1 (/dev/sdb).
- Partitioned by hand with fdisk (MBR):
  sdb1 512M  type 83  bootable → /boot   ext4  label lfs-boot
  sdb2 2G    type 82           → swap    swap  label lfs-swap
  sdb3 37.5G type 83           → /       ext4  label lfs-root
- $LFS=/mnt/lfs and umask 022 set in /root/.bash_profile.
- Mounts don't survive a reboot: run `sudo bash mount-lfs.sh` after every boot.

## Phase 3 — Sources
- wget-list-sysv and md5sums from linuxfromscratch.org/lfs/view/12.4 (Tokyo mirror gave 503).
- savannah redirected to an unreachable mirror (wget retried 20× ~2 min) →
  replaced with download-mirror.savannah.gnu.org, added --timeout=30 --tries=3.
- 14 files (mostly ftp.gnu.org) still failed; grub was half-downloaded (checksum FAILED) →
  deleted it, fetched all 14 from mirror.freedif.org/pub/lfs/lfs-packages/12.4.
- Result: 99 files, 581 MB, md5sum -c all OK. Backup copy on sgoinfre.

## Phase 4 — Final preparations (book ch. 4)
- $LFS layout: etc, var, usr/{bin,lib,sbin}, lib64, tools; bin/lib/sbin are symlinks to usr/*.
- User lfs (uid 1001), owns etc, var, usr/*, lib64, tools.
- /etc/bash.bashrc → /etc/bash.bashrc.NOUSE (Ubuntu's global bashrc leaked into lfs's shell).
- lfs's ~/.bash_profile: exec env -i … (empty environment); ~/.bashrc: LFS, LC_ALL=POSIX,
  LFS_TGT=x86_64-lfs-linux-gnu, PATH=/mnt/lfs/tools/bin:/usr/bin, MAKEFLAGS=-j12.

## Phase 5 — Cross-toolchain (book ch. 5)
- 5.2 Binutils 2.45 Pass 1: OK. 1 SBU = 46 s (real), -j12.
- 5.3 GCC 15.2.0 Pass 1: OK (time: …). limits.h created.
- 5.3 GCC 15.2.0 Pass 1: OK, limits.h created.
- 5.4 Linux 6.16.x API headers: OK (600 files in usr/include/linux).
- 5.5 Glibc 2.42: built (make 1m54s ≈ 2.5 SBU). Install + sanity check: to do.
- 5.5 Glibc 2.42: installed, sanity check all OK.
- 5.6 Libstdc++: OK (17 s). Chapter 5 complete.

## Phase 5 — Cross Compiling Temporary Tools (book ch. 6)
- 6.2–6.16: m4, ncurses, bash, coreutils, diffutils, file, findutils, gawk, grep, gzip,
  make, patch, sed, tar, xz — all OK.
- 6.17 Binutils 2.45 Pass 2: OK.
- 6.18 GCC 15.2.0 Pass 2: OK (8m31s). Chapter 6 complete.

## Phase 5 — Chroot and temporary tools (book ch. 7)
- 7.2 ownership → root; 7.3 virtual FS mounted; 7.4 chroot OK (gcc 15.2.0 inside).
- 7.5–7.6 FHS directory tree, /etc/passwd, /etc/group, log files.
- 7.7–7.12 gettext, bison, perl 5.42, python 3.13.7, texinfo, util-linux: OK.
- 7.13 cleanup (docs, .la, /tools removed). Checkpoint A: lfs-temp-tools-12.4.tar.xz,
  1076 MB, on ~/sgoinfre/ft_linux/ (xz -T0, 2m40s).