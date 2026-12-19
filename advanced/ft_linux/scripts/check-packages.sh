#!/bin/bash
# check-packages.sh — checks that every package from the ft_linux subject is installed.
# For each package: one command (cmd), file (file) or Perl module (perl) that proves it.
ok=0; missing=0
check() {   # check NAME TYPE TARGET
  local name=$1 type=$2 target=$3 found=""
  case $type in
    cmd)  found=$(type -P "$target") ;;
    file) [ -e "$target" ] && found=$target ;;
    perl) perl -M"$target" -e1 2>/dev/null && found="perl module $target" ;;
  esac
  if [ -n "$found" ]; then
    printf 'OK       %-16s %s\n' "$name" "$found"; ok=$((ok + 1))
  else
    printf 'MISSING  %-16s (%s %s)\n' "$name" "$type" "$target"; missing=$((missing + 1))
  fi
}

check Acl             cmd  getfacl
check Attr            cmd  getfattr
check Autoconf        cmd  autoconf
check Automake        cmd  automake
check Bash            cmd  bash
check Bc              cmd  bc
check Binutils        cmd  ld
check Bison           cmd  bison
check Bzip2           cmd  bzip2
check Check           file /usr/lib/libcheck.so
check Coreutils       cmd  ls
check DejaGNU         cmd  runtest
check Diffutils       cmd  diff
check "Eudev(udev)"   cmd  udevadm
check E2fsprogs       cmd  mkfs.ext4
check Expat           file /usr/lib/libexpat.so
check Expect          cmd  expect
check File            cmd  file
check Findutils       cmd  find
check Flex            cmd  flex
check Gawk            cmd  gawk
check GCC             cmd  gcc
check GDBM            cmd  gdbmtool
check Gettext         cmd  msgfmt
check Glibc           cmd  ldd
check GMP             file /usr/lib/libgmp.so
check Gperf           cmd  gperf
check Grep            cmd  grep
check Groff           cmd  groff
check GRUB            cmd  grub-install
check Gzip            cmd  gzip
check Iana-Etc        file /etc/services
check Inetutils       cmd  ping
check Intltool        cmd  intltoolize
check IPRoute2        cmd  ip
check Kbd             cmd  loadkeys
check Kmod            cmd  modprobe
check Less            cmd  less
check Libcap          file /usr/lib/libcap.so
check Libpipeline     file /usr/lib/libpipeline.so
check Libtool         cmd  libtool
check M4              cmd  m4
check Make            cmd  make
check Man-DB          cmd  man
check Man-pages       file /usr/share/man/man2/open.2
check MPC             file /usr/lib/libmpc.so
check MPFR            file /usr/lib/libmpfr.so
check Ncurses         file /usr/lib/libncursesw.so
check Patch           cmd  patch
check Perl            cmd  perl
check Pkg-config      cmd  pkg-config
check Procps          cmd  ps
check Psmisc          cmd  killall
check Readline        file /usr/lib/libreadline.so
check Sed             cmd  sed
check Shadow          cmd  passwd
check Sysklogd        cmd  syslogd
check Sysvinit        cmd  init
check Tar             cmd  tar
check Tcl             cmd  tclsh
check Texinfo         cmd  makeinfo
check "Time Zone Data" file /usr/share/zoneinfo/Asia/Tokyo
check Udev-lfs        file /usr/lib/udev/init-net-rules.sh
check Util-linux      cmd  mount
check Vim             cmd  vim
check XML::Parser     perl XML::Parser
check Xz              cmd  xz
check Zlib            file /usr/lib/libz.so
echo "--- download tools (subject: must be able to download source code)"
check Wget            cmd  wget
check "CA certs"      file /etc/pki/tls/certs/ca-bundle.crt

echo
echo "$ok OK, $missing MISSING"
