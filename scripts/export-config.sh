#!/bin/bash
# export-config.sh — run inside ft_linux as root.
# Collects the hand-written config files into /root/config and packs them.
out=/root/config
rm -rf "$out"; mkdir -p "$out"
copy() {   # copy SOURCE NAME_IN_CONFIG
  if [ -e "$1" ]; then cp "$1" "$out/$2" && echo "copied   $1"
  else echo "MISSING  $1"; fi
}
copy /etc/fstab                          fstab
copy /boot/grub/grub.cfg                 grub.cfg
copy /usr/src/kernel-6.16.1/.config      kernel.config
copy /etc/hostname                       hostname
copy /etc/hosts                          hosts
copy /etc/resolv.conf                    resolv.conf
copy /etc/sysconfig/ifconfig.enp0s3      ifconfig.enp0s3
copy /etc/inittab                        inittab
copy /etc/sysconfig/clock                clock
copy /etc/sysconfig/console              console
copy /etc/profile                        profile
copy /etc/inputrc                        inputrc
copy /etc/shells                         shells
copy /etc/modprobe.d/usb.conf            usb.conf
copy /etc/os-release                     os-release
copy /etc/lsb-release                    lsb-release
copy /etc/lfs-release                    lfs-release
copy /usr/local/bin/r                    r
cd /root && tar -czf config.tar.gz config
ls -l /root/config.tar.gz
echo "Next: cd /root && python3 -m http.server 8000"
