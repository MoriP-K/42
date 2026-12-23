let repeat_x n =
	let rec make_str_x num str =
		if num < 0 then "Error"
		else (
			if num = 0 then str
			else make_str_x (num - 1) str ^ "x"
		)
	in
	make_str_x n ""

let () =
	print_endline (repeat_x (-1));
	print_endline (repeat_x 0);
	print_endline (repeat_x 1);
	print_endline (repeat_x 2);
	print_endline (repeat_x 5)