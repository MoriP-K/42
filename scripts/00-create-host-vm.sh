#!/usr/bin/env bash
# Creates the disposable LFS build host VM ("lfs-host") on goinfre.
# Re-run this after a goinfre wipe, then install Ubuntu by hand (~5 min of clicks).
# Note: VBoxManage "unattended install" does not work with the 24.04 desktop
# installer on VirtualBox 7.0, so the ISO is just attached as a DVD.
set -euo pipefail

VM=lfs-host
BASE="$HOME/goinfre/vm"
ISO="$BASE/ubuntu-24.04.5.1-desktop-amd64.iso"
DISK="$BASE/$VM/$VM.vdi"
SSH_PORT=2222

[ -f "$ISO" ] || { echo "ISO not found: $ISO"; exit 1; }
if VBoxManage showvminfo "$VM" >/dev/null 2>&1; then
    echo "VM $VM already exists"; exit 1
fi

# 1. Create and register the VM (files go in ~/goinfre/vm/lfs-host/)
VBoxManage createvm --name "$VM" --ostype Ubuntu_64 --basefolder "$BASE" --register

# 2. Hardware: 6 GB RAM, 12 CPUs, VBoxSVGA (avoids the boot-logo hang),
#    NAT network with SSH forwarded to 127.0.0.1:2222, no audio
VBoxManage modifyvm "$VM" \
    --memory 6144 --cpus 12 \
    --graphicscontroller vboxsvga --vram 64 \
    --nic1 nat --natpf1 "ssh,tcp,127.0.0.1,${SSH_PORT},,22" \
    --audio-enabled off \
    --boot1 dvd --boot2 disk --boot3 none --boot4 none

# 3. System disk (port 0): 30 GB, dynamically allocated
VBoxManage createmedium disk --filename "$DISK" --size 30720 --format VDI
VBoxManage storagectl "$VM" --name SATA --add sata --controller IntelAhci --portcount 4
VBoxManage storageattach "$VM" --storagectl SATA --port 0 --device 0 --type hdd --medium "$DISK"

# 4. Installer ISO as a DVD (port 3; port 1 is kept for ft_linux.vdi in Phase 2)
VBoxManage storageattach "$VM" --storagectl SATA --port 3 --device 0 --type dvddrive --medium "$ISO"

# 5. Boot the installer
VBoxManage startvm "$VM" --type gui
echo "Install Ubuntu by hand (hostname lfs-host, user kmoriyam)."
echo "Afterwards: sudo apt install -y openssh-server"
echo "Then from the school machine: ssh -p ${SSH_PORT} kmoriyam@localhost"