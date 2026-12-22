let repeat_x n =
	let rec rec_func num str =
		if num < 0 then "Error"
		else (
			if num = 0 then str
			else (
				let str_x = str ^ "x" in
				rec_func (num - 1) str_x
			)
		)
	in
	rec_func n ""

let () =
	print_endline (repeat_x (-1));
	print_endline (repeat_x 0);
	print_endline (repeat_x 1);
	print_endline (repeat_x 2);
	print_endline (repeat_x 5)