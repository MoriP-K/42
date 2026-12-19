#!/usr/bin/env bash
# Mounts the virtual kernel filesystems in $LFS and enters the chroot (book 7.3 + 7.4).
# Run as root on lfs-host, after mount-lfs.sh:   sudo bash enter-chroot.sh
set -euo pipefail

LFS=/mnt/lfs
mountpoint -q "$LFS" || { echo "$LFS is not mounted: run mount-lfs.sh first"; exit 1; }

# 7.3 — virtual kernel filesystems (each one only if not mounted yet)
mkdir -pv $LFS/{dev,proc,sys,run}
mountpoint -q $LFS/dev     || mount -v --bind /dev $LFS/dev
mountpoint -q $LFS/dev/pts || mount -vt devpts devpts -o gid=5,mode=0620 $LFS/dev/pts
mountpoint -q $LFS/proc    || mount -vt proc proc $LFS/proc
mountpoint -q $LFS/sys     || mount -vt sysfs sysfs $LFS/sys
mountpoint -q $LFS/run     || mount -vt tmpfs tmpfs $LFS/run
if [ -h $LFS/dev/shm ]; then
  install -v -d -m 1777 $LFS$(realpath /dev/shm)
else
  mountpoint -q $LFS/dev/shm || mount -vt tmpfs -o nosuid,nodev tmpfs $LFS/dev/shm
fi

# 7.4 — enter the chroot with a clean environment
chroot "$LFS" /usr/bin/env -i   \
    HOME=/root                  \
    TERM="$TERM"                \
    PS1='(lfs chroot) \u:\w\$ ' \
    PATH=/usr/bin:/usr/sbin     \
    MAKEFLAGS="-j$(nproc)"      \
    TESTSUITEFLAGS="-j$(nproc)" \
    /bin/bash --login