let ascend_char num target =
	if ('a' <= target && target <= 'z') then begin
		let small_n = num mod 26 in
		if (int_of_char 'z' < int_of_char target + small_n) then char_of_int ((int_of_char target + small_n) - 26)
		else char_of_int (int_of_char target + small_n)
	end else if ('A' <= target && target <= 'Z') then begin
		let big_n = num mod 26 in
		if (int_of_char 'Z' < int_of_char target + big_n) then char_of_int ((int_of_char target + big_n) - 26)
		else char_of_int (int_of_char target + big_n)
	end else target

	let ft_rot_n n str =
		let f = ascend_char n in 
	String.map f str

let () =
	print_endline (ft_rot_n 1 "abcdefghijklmnopqrstuvwxyz");
	print_endline (ft_rot_n 13 "abcdefghijklmnopqrstuvwxyz");
	print_endline (ft_rot_n 42 "0123456789");
	print_endline (ft_rot_n 2 "OI2EAS67B9");
	print_endline (ft_rot_n 0 "Damned");
	print_endline (ft_rot_n 42 "");
	print_endline (ft_rot_n 1 "NBzlk qnbjr !")