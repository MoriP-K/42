# ft_linux — kmoriyam

Linux From Scratch (SysVinit edition) built in VirtualBox.

| Item | Value |
|---|---|
| Book | LFS 12.4-sysv (stable) |
| Login / hostname | kmoriyam |
| Kernel | 6.16.1-kmoriyam |
| Init | SysVinit + LFS bootscripts |
| Module loader | udev (+ kmod) |
| Bootloader | GRUB (BIOS, MBR) |
| Partitions | /boot (sda1), swap (sda2), / (sda3) |

## Repo layout
- `scripts/` — every command I ran, per chapter, so the build can be replayed
- `config/`  — files installed on the target (fstab, grub.cfg, kernel .config, ...)
- `notes/`   — log of decisions and problems
- `disk.sha` — checksum of the final disk image (added at the end)

## check hash value
```bash
cd ~/goinfre/vm/ft_linux
shasum < ft_linux.vdi | diff - <git clone dir>/disk.sha && echo "SIGNATURE OK"
```

## Prepare for evaluation
```bash
vbm clonevm ft_linux --name ft_linux-eval --basefolder ~/goinfre/vm --register
vbm startvm ft_linux-eval 
# vbm unregistervm ft_linux-eval --delete
```

## Linux kernel version
```bash
uname -s  # or -a
dmesg -T | grep "Linux version"
grep "Linux version" /var/log/kern.log
# cat /proc/verion
```

## Partitions
```bash
lsblk
cat /etc/fstab
swapon --show
```

## Module loader
```bash
ps aux | grep udevd
ls /lib/modules/6.16.1-kmoriyam/kernel # modules
ls /lib/modules/6.16.1-kmoriyam/modules.builtin # built-in to kernel, not module
find /lib/modules/6.16.1-kmoriyam -name '*.ko*'
lsmod
modprobe iptable_nat
modprobe -r iptable_nat
```

## Boot loader
```bash
ls /boot  # vmlinuz-6.16.1-kmoriyam
cat /boot/grub/grub.cfg
```

## Deamon manager
```bash
ps -p 1  # CMD init
cat /etc/inittab
ls -l /sbin/init
```

- run level
	- 0 - Halt / power off
	- 1 - Single-user mode (maintenance, root access, minimal services)
	- 2 - Multi-user mode without full networking on network file system
	- 3 - Multi-user mode with full CLI/text login (standard for most servers)
	- 4 - Unused / user-definable
	- 5 - Multi-user mode with graphical login (GUI)
	- 6 - Reboot

```bash
# run level script
ls -l /etc/rc.d/
```

## Test scripts
```bash
# on 42PC dir where the script in 
python3 -m http.server 8000
# on VM
cd /root/eval
wget http://10.0.2.2:8000/ft_linux_basic.sh
wget http://10.0.2.2:8000/ft_linux_others.sh 
bash ft_linux_basic.sh
bash ft_linux_others.sh
```

## Internet config
```bash
cat /etc/sysconfig/ifconfig.enp0s3
ping -c 3 8.8.8.8
wget -O - https://example.com | head
md5sum <file>
```