let ft_print_comb2 () =
	let rec ft_print_comb_sub left right =
		if left = 99 then ()
		else if left >= right then ft_print_comb_sub left (left + 1) 
		else (
			if left < 10 then print_int 0;
			print_int left; print_char ' ';
			if right < 10 then print_int 0;
			print_int right;
			if left = 98 && right = 99 then print_char '\n'
			else (print_char ','; print_char ' ');
			if right = 99 then ft_print_comb_sub (left + 1) 0
			else ft_print_comb_sub left (right + 1)
		)
	in
	ft_print_comb_sub 0 0 

let () =
	ft_print_comb2 ()