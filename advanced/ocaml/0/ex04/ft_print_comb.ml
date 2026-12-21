let rec num_up small big =
	if small <= big then num_up (small + 1) big
	else small

let rec comb a b c =
	if a <= 7 then begin
		if b <= 8 then begin
			if c <= 9 then begin
				if b < c then begin
					print_int a; print_int b; print_int c;
					if a < 7 then print_string(", ");
				end;
				comb a b (c + 1)
			end else comb a (b + 1) (num_up 0 (b + 1))
		end else comb (a + 1) (num_up 0 (a + 1)) 0
	end else ()

let ft_print_comb () =
	comb 0 1 2;
	print_string ("\n")

let () =
	ft_print_comb ()