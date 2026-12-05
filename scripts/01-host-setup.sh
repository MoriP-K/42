#!/usr/bin/env bash
# Phase 1: prepares the Ubuntu host (lfs-host) for building LFS 12.4.
# Run inside lfs-host after installing Ubuntu:  sudo bash 01-host-setup.sh
# Safe to run again: every step only changes what is not already correct.
set -euo pipefail

# 1. Tools the book needs on the host (Chapter 2.2), plus wget and git
apt-get update
apt-get install -y build-essential bison gawk texinfo m4 patch python3 xz-utils wget git

# 2. /bin/sh must be bash, not dash (build scripts use bash-only syntax)
ln -sf bash /bin/sh

# 3. Show the result: sh -> bash, awk -> gawk, yacc -> bison
ls -l /bin/sh
readlink -f /usr/bin/awk /usr/bin/yacc
echo "Now run: bash version-check.sh   (every line must say OK)"