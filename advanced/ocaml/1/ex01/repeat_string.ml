let repeat_string ?(str="") n =
	let rec make_rep_str src_str num =
		if num < 0 then "Error"
		else (
			if num = 0 then src_str
			else if num = 1 then src_str
			else make_rep_str (src_str ^ str) (num -1)
		)
	in
	let repeat_x n =
		let rec make_str_x num str =
			if num < 0 then "Error"
			else (
				if num = 0 then str
				else make_str_x (num - 1) str ^ "x"
			)
		in
		make_str_x n ""
	in
	if str = "" || n = 0 then ""
	else make_rep_str str n 

let () =
	print_endline (repeat_string (-1));
	print_endline (repeat_string 0);
	print_endline (repeat_string ~str:"Toto" 1);
	print_endline (repeat_string 2);
	print_endline (repeat_string ~str:"a" 5);
	print_endline (repeat_string ~str:"what" 3);
	print_endline (repeat_string ~str:"Toto" 0);
	print_endline (repeat_string ~str:"" 3)