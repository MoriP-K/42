import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { getUser, ApiError, breakToken } from "@/lib/api42";

export default function SearchScreen() {
	const [login, setLogin] = useState("");
	const [result, setResult] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function onSearch() {
		if (loading) return;

		const name = login.trim().toLowerCase();
		setResult("");
		setError("");
		if (name === "") {
			setError("Please input login name");
			return;
		}

		setLoading(true);
		try {
			// breakToken(); // TEST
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
		} finally {
			setLoading(false);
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
				onSubmitEditing={onSearch}
				returnKeyType="search"
			/>

			<Pressable
				style={[styles.button, loading && styles.buttonDisabled]}
				onPress={onSearch}
				disabled={loading}
			>
				<Text style={styles.buttonText}>{loading ? "Searching..." : "Search"}</Text>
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
	buttonDisabled: { opacity: 0.5 },
});
