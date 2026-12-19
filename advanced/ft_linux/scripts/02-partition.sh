#!/usr/bin/env bash
# Partitions the ft_linux target disk (MBR): 512 MiB /boot, 2 GiB swap, rest root.
# Usage: sudo bash scripts/02-partition.sh /dev/sdb
set -euo pipefail

DISK="${1:?usage: $0 /dev/sdX}"

# Safety 1: must be a whole disk, not a partition
[ "$(lsblk -dno TYPE "$DISK")" = disk ] || { echo "$DISK is not a disk"; exit 1; }

# Safety 2: never the disk that holds the host's root filesystem
ROOTDISK="/dev/$(lsblk -no PKNAME "$(findmnt -no SOURCE /)")"
[ "$DISK" != "$ROOTDISK" ] || { echo "$DISK holds the host system, refusing"; exit 1; }

# Safety 3: must be empty (lsblk prints only the disk itself, no partitions)
[ "$(lsblk -no NAME "$DISK" | wc -l)" -eq 1 ] || { echo "$DISK already has partitions, refusing"; exit 1; }

# MBR ("dos") table: 1 = /boot (bootable flag), 2 = swap (type 82), 3 = root (rest of disk)
sfdisk "$DISK" <<'EOF'
label: dos
size=512MiB, type=83, bootable
size=2GiB, type=82
type=83
EOF

fdisk -l "$DISK"