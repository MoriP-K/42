let is_digit n = '0' <= n && n <= '9'

let is_alpha c = ('a' <= c && c <= 'z' ) || ('A' <= c && c <= 'Z')

let rec check_string func i str =
	let len = String.length str in
	if i < len then begin
		if func str.[i] = true then check_string func (i + 1) str
		else false
	end else true

let ft_string_all func str =
	let i = 0 in
	if check_string func i str = false then false
	else true

let () =
	print_endline "- is_alpha -";
	print_endline (string_of_bool (ft_string_all is_alpha "A"));
	print_endline (string_of_bool (ft_string_all is_alpha "ASFHEFdffg"));
	print_endline (string_of_bool (ft_string_all is_alpha "ASfd234VDSg"));
	print_endline (string_of_bool (ft_string_all is_alpha "ASFDG9"));
	print_endline (string_of_bool (ft_string_all is_alpha ""));
	print_endline "- is_digit -";
	print_endline (string_of_bool (ft_string_all is_digit "4"));
	print_endline (string_of_bool (ft_string_all is_digit "0123456789"));
	print_endline (string_of_bool (ft_string_all is_digit "O12EAS67B9"));
	print_endline (string_of_bool (ft_string_all is_digit "01234A"));
	print_endline (string_of_bool (ft_string_all is_digit ""))