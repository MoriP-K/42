#!/usr/bin/env bash
# Creates the "ft_linux" VM that boots the finished LFS disk.
# The disk must not be attached to lfs-host at the same time.
set -euo pipefail

VM=ft_linux
BASE="$HOME/goinfre/vm"
DISK="$BASE/ft_linux/ft_linux.vdi"

[ -f "$DISK" ] || { echo "Disk not found: $DISK"; exit 1; }
if VBoxManage showvminfo "$VM" >/dev/null 2>&1; then
    echo "VM $VM already exists"; exit 1
fi

# 1. Create and register the VM (settings file in ~/goinfre/vm/ft_linux/)
VBoxManage createvm --name "$VM" --ostype Linux_64 --basefolder "$BASE" --register

# 2. Hardware: BIOS boot (MBR disk), Intel PRO/1000 NIC on NAT (e1000 driver → enp0s3),
#    hardware clock in UTC (matches /etc/sysconfig/clock), VMSVGA graphics
VBoxManage modifyvm "$VM" \
    --memory 2048 --cpus 2 \
    --firmware bios \
    --graphicscontroller vmsvga --vram 32 \
    --nic1 nat --nictype1 82540EM \
    --rtcuseutc on \
    --audio-enabled off \
    --boot1 disk --boot2 none --boot3 none --boot4 none

# 3. The LFS disk as the ONLY disk (SATA port 0 → /dev/sda inside the VM)
VBoxManage storagectl "$VM" --name SATA --add sata --controller IntelAhci --portcount 1
VBoxManage storageattach "$VM" --storagectl SATA --port 0 --device 0 --type hdd --medium "$DISK"

# 4. Boot it with a window, to watch GRUB and the kernel messages
VBoxManage startvm "$VM" --type gui