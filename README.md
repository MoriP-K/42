# ft_linux — kmoriyam

Linux From Scratch (SysVinit edition) built in VirtualBox.

| Item | Value |
|---|---|
| Book | LFS 12.4-sysv (stable) |
| Login / hostname | kmoriyam |
| Kernel | <X.Y.Z>-kmoriyam |
| Init | SysVinit + LFS bootscripts |
| Module loader | udev (+ kmod) |
| Bootloader | GRUB (BIOS, MBR) |
| Partitions | /boot (sda1), swap (sda2), / (sda3) |

## Repo layout
- `scripts/` — every command I ran, per chapter, so the build can be replayed
- `config/`  — files installed on the target (fstab, grub.cfg, kernel .config, ...)
- `notes/`   — log of decisions and problems
- `disk.sha` — checksum of the final disk image (added at the end)
