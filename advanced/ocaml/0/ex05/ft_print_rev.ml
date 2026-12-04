let rec print_rev i str =
	if i > 0 then begin
		print_char (String.get str (i - 1));
		print_rev (i - 1) str
	end

let ft_print_rev str =
	let len = String.length str in
	print_rev len str;
	print_char '\n'

let () =
	ft_print_rev "Hello world !";
	ft_print_rev ""