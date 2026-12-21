FROM debian:12

# Let apt install man pages (Docker's Debian image skips them by default)
RUN rm -f /etc/dpkg/dpkg.cfg.d/docker

# Install build tool and man
RUN apt-get update && apt-get install -y \
    gcc \
    make \
    libc6-dev \
    wget \
    xz-utils \
	sudo \
	valgrind \
	less \
	netbase \
    man-db \
    manpages \
    manpages-dev \
    && rm -rf /var/lib/apt/lists/*

# inetutils-2.0 をソースからビルド
RUN wget https://ftpmirror.gnu.org/gnu/inetutils/inetutils-2.0.tar.xz \
    && tar -xf inetutils-2.0.tar.xz \
    && cd inetutils-2.0 \
    && ./configure --disable-servers --disable-clients --enable-ping \
    && make \
    && make install \
    && cd .. \
    && rm -rf inetutils-2.0 inetutils-2.0.tar.xz \
    && mandb -q

WORKDIR /app