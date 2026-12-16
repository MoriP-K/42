#!/bin/bash
# get-config.sh — run on the 42 PC while ft_linux serves /root on port 8000.
# Downloads config.tar.gz from the VM and unpacks it into the repo's config/.
set -e
REPO=~/42_review/advanced/ft_linux
VM=ft_linux
# host 127.0.0.1:8080 -> VM port 8000 (removed again when the script ends)
VBoxManage controlvm "$VM" natpf1 delete getcfg 2>/dev/null || true
VBoxManage controlvm "$VM" natpf1 "getcfg,tcp,127.0.0.1,8080,,8000"
trap 'VBoxManage controlvm "$VM" natpf1 delete getcfg' EXIT
tmp=$(mktemp -d)
wget -O "$tmp/config.tar.gz" http://127.0.0.1:8080/config.tar.gz
rm -rf "$REPO/config"
tar -xzf "$tmp/config.tar.gz" -C "$REPO"
rm -rf "$tmp"
ls -l "$REPO/config"
