import { useState } from "react";
import {
	View,
	Text,
	TextInput,
	Pressable,
	ActivityIndicator,
	Keyboard,
	StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { getUser, ApiError, breakToken } from "@/lib/api42";
import { setCurrentUser } from "@/lib/userStore";

export default function SearchScreen() {
	const router = useRouter();
	const [login, setLogin] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function onSearch() {
		if (loading) return;

		setError("");

		const name = login.trim().toLowerCase();
		if (name === "") {
			setError("Please enter a login");
			return;
		}

		Keyboard.dismiss(); // close keyboard
		setLoading(true);
		try {
			// breakToken(); // TEST
			const user = await getUser(name);
			console.log(user);
			setCurrentUser(user);
			router.push({ pathname: "/user/[login]", params: { login: user.login } });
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
				onSubmitEditing={onSearch}
				returnKeyType="search"
				placeholder="42 login"
				autoCapitalize="none"
				autoCorrect={false}
				editable={!loading}
			/>

			<Pressable
				style={[styles.button, loading && styles.buttonDisabled]}
				onPress={onSearch}
				disabled={loading}
			>
				{loading ? (
					<ActivityIndicator color="#ffff" />
				) : (
					<Text style={styles.buttonText}>Search</Text>
				)}
			</Pressable>

			<Text style={styles.error}>{error}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
	title: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
	input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
	button: { backgroundColor: "#00babc", borderRadius: 8, padding: 14, alignItems: "center" },
	buttonDisabled: { opacity: 0.6 },
	buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
	result: { textAlign: "center", fontSize: 16 },
	error: { textAlign: "center", fontSize: 14, color: "#d33" },
});
