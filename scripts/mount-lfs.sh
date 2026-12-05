#!/usr/bin/env bash
# Mounts the ft_linux partitions in lfs-host. Run after every boot, as root:
#   sudo bash mount-lfs.sh
set -euo pipefail

LFS=/mnt/lfs

# Root partition first, found by label (never by sda/sdb name)
mkdir -pv "$LFS"
mountpoint -q "$LFS" || mount -v -t ext4 /dev/disk/by-label/lfs-root "$LFS"

# /boot lives inside the root partition's tree
mkdir -pv "$LFS/boot"
mountpoint -q "$LFS/boot" || mount -v -t ext4 /dev/disk/by-label/lfs-boot "$LFS/boot"

# The book: $LFS must be owned by root with mode 755
chown root:root "$LFS"
chmod 755 "$LFS"

findmnt -R "$LFS"