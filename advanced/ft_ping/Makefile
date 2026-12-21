NAME := ft_ping

CC := cc

CFLAGS := -Wall -Wextra -Werror
LDLIBS := -lm

SRC_DIR := srcs
OBJ_DIR := obj
INC_DIR := includes

SRCS := main.c utils.c print.c usage.c icmp.c set.c
OBJS := $(addprefix $(OBJ_DIR)/, $(SRCS:.c=.o))
INCLUDES := -I $(INC_DIR)

HDR := $(INC_DIR)/ft_ping.h

all: $(NAME)

$(NAME): $(OBJS)
	$(CC) $(CFLAGS) $(OBJS) -o $(NAME) $(LDLIBS)

$(OBJ_DIR)/%.o: $(SRC_DIR)/%.c $(HDR)
	mkdir -p $(dir $@)
	$(CC) $(CFLAGS) $(INCLUDES) -c $< -o $@

clean:
	rm -rf $(OBJ_DIR)

fclean: clean
	rm -f $(NAME)

re: fclean all

debug: CFLAGS += -g
debug: re

.PHONY: all clean fclean re d

# valgrind command options
# --leak-check=full --show-leak-kinds=all --track-origins=yes
