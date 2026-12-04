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