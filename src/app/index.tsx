import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { getUser, ApiError } from "@/lib/api42";
import { setGestureState } from "react-native-reanimated";

export default function SearchScreen() {
	const [login, setLogin] = useState("");
	const [result, setResult] = useState("");
	const [error, setError] = useState("");

	async function onSearch() {
		setResult("");
		setError("");

		const name = login.trim().toLowerCase();
		if (name === "") {
			setError("Please input login name");
			return;
		}

		try {
			const user = await getUser(name);
			setResult(`${user.login} / ${user.displayname}`);
		} catch (e) {
			if (e instanceof ApiError) {
				console.log("api error:", e.kind);
				setError(e.message);
			} else {
				console.log("unknown error:", e);
				setError("unexpected error occurred");
			}
		}
	}

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Swifty Companion</Text>
			<TextInput
				style={styles.input}
				value={login}
				onChangeText={setLogin}
				placeholder="42 login"
				autoCapitalize="none"
				autoCorrect={false}
			/>

			<Pressable style={styles.button} onPress={onSearch}>
				<Text style={styles.buttonText}>Search</Text>
			</Pressable>

			<Text style={styles.result}>{result}</Text>
			<Text style={styles.error}>{error}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
	title: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
	input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
	button: { backgroundColor: "#00babc", borderRadius: 8, padding: 14, alignItems: "center" },
	buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
	result: { textAlign: "center", fontSize: 16 },
	error: { textAlign: "center", fontSize: 14, color: "#d33" },
});
