let rec ascii_alpha n =
	if n <= 122 then (
		print_char (char_of_int n);
		ascii_alpha (n + 1)
	)
	else print_char '\n'

let ft_print_alphabet () =
	ascii_alpha 97

let () =
	ft_print_alphabet ()
