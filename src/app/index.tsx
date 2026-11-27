import { useState } from "react";
import {
	Text,
	TextInput,
	Pressable,
	ActivityIndicator,
	Keyboard,
	KeyboardAvoidingView,
	ScrollView,
	Platform,
	StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getUser, ApiError, breakToken } from "@/lib/api42";
import { setCurrentUser } from "@/lib/userStore";

export default function SearchScreen() {
	const router = useRouter();
	const headerHeight = useHeaderHeight();
	const insets = useSafeAreaInsets();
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
		<KeyboardAvoidingView
			style={styles.flex}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
			keyboardVerticalOffset={headerHeight}
		>
			<ScrollView
				contentContainerStyle={[
					styles.container,
					{
						paddingLeft: 24 + insets.left,
						paddingRight: 24 + insets.right,
					},
				]}
				keyboardShouldPersistTaps="handled"
			>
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
						<ActivityIndicator color="#fff" />
					) : (
						<Text style={styles.buttonText}>Search</Text>
					)}
				</Pressable>

				<Text style={styles.error}>{error}</Text>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	flex: { flex: 1 },
	container: {
		flexGrow: 1,
		justifyContent: "center",
		paddingVertical: 24,
		gap: 12,
		width: "100%",
		maxWidth: 600,
		alignSelf: "center",
	},
	title: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
	input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
	button: { backgroundColor: "#00babc", borderRadius: 8, padding: 14, alignItems: "center" },
	buttonDisabled: { opacity: 0.6 },
	buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
	error: { textAlign: "center", fontSize: 14, color: "#d33" },
});
