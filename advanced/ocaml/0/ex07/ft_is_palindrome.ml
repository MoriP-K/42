let rec check_string i str =
	let start_i = i in
	let end_j = String.length (str) - i - 1 in
	if i < end_j then begin
		if String.get str start_i = String.get str end_j then begin
			check_string (i + 1) str
		end
		else false
	end else true

let ft_is_palindrome str =
	let i = 0 in
	check_string i str

let () =
	print_string "radar: "; print_endline (string_of_bool (ft_is_palindrome "radar"));
	print_string "madam: "; print_endline (string_of_bool (ft_is_palindrome "madam"));
	print_string "car: "; print_endline (string_of_bool (ft_is_palindrome "car"));
	print_string "(empty): ";  print_endline (string_of_bool (ft_is_palindrome ""));
	print_string "ab: "; print_endline (string_of_bool (ft_is_palindrome "ab"));
	print_string "abba: "; print_endline (string_of_bool (ft_is_palindrome "abba"));
	print_string "a: "; print_endline (string_of_bool (ft_is_palindrome "a"));
	print_string "abcdefgfedcba: "; print_endline (string_of_bool (ft_is_palindrome "abcdefgfedcba"))