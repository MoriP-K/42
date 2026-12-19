hardlink
- points to inode directly, so can't link to directory
- they are the same file with two names
"real.txt" ──┐
             ├──►  inode #1234  ──►  "hello"
"hard.txt" ──┘

symlink
- points to a file name, so can link to directory
- if delete the original, the link is broken
- can cross partitions/filesystem
"mylink" ──► "real.txt" ──► inode #1234 ──► "hello"
