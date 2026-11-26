import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { fetchToken } from "@/lib/api42";

export default function SearchScreen() {
	const [login, setLogin] = useState("");
	const [result, setResult] = useState("");

	async function onSearch() {
		const data = await fetchToken();
		console.log("expires_in:", data.expires_in);
		setResult(data.access_token ? "Got token!" : "failed to get token...");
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
});
