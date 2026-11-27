import { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { getCurrentUser } from "@/lib/userStore";
import { getAccessToken } from "@/lib/api42";

export default function UserScreen() {
	const router = useRouter();
	const { login } = useLocalSearchParams<{ login: string }>();
	const user = getCurrentUser();

	const [token, setToken] = useState<string | null>(null);
	const [imageFailed, setImageFailed] = useState(false);

	useEffect(() => {
		getAccessToken()
			.then(setToken)
			.catch(() => setImageFailed(true));
	}, []);

	if (!user || user.login !== login) {
		return (
			<View style={styles.center}>
				<Text>user not found</Text>
				<Pressable onPress={() => router.replace("/")}>
					<Text style={styles.link}>Back to search</Text>
				</Pressable>
			</View>
		);
	}

	const cursus =
		user.cursus_users?.find((c:any) => c.cursus_id === 21) ??
		user.cursus_users?.[user.cursus_users.length - 1];
	const level = cursus ? cursus.level.toFixed(2) : "-";
	const campuses = user.campus?.map((c: any) => c.name).join(", ") || "-";
	const avatarUrl = user.image?.link ?? user.image?.versions?.medium ?? user.image_url ?? null;

	const details: [string, string][] = [
		["Login", user.login],
		["Campus", campuses],
		["Level", level],
		["Location", user.location ?? "Unavailable"],
		["Wallet", `${user.wallet ?? 0} ₳`],
		["Evaluation points", String(user.correction_point ?? 0)],
		["Email", user.email ?? "-"],
	];

	return (
		<ScrollView
			contentInsetAdjustmentBehavior="automatic"
			contentContainerStyle={styles.container}
		>
			<Stack.Screen options={{ title: user.login }} />
			{avatarUrl && token && !imageFailed ? (
				<Image
					source={{ uri: avatarUrl, headers: { Authorization: `Bearer ${token}` } }}
					style={styles.avatar}
					contentFit="cover"
					onError={(e) => {
						console.log("image error:", e.error)
						setImageFailed(true);
					}}
						/>
			) : (
				<View style={[styles.avatar, styles.avatarEmpty]}>
					<Text style={styles.initials}>{user.login.slice(0, 2).toUpperCase()}</Text>
				</View>
			)}

			<View style={styles.card}>
				{details.map(([label, value]) => (
					<View key={label} style={styles.row}>
						<Text style={styles.label}>{label}</Text>
						<Text style={styles.value}>{value}</Text>
					</View>
				))}
			</View>
		</ScrollView>
	)
}

const styles = StyleSheet.create({
	container: { padding: 24, gap: 16, alignItems: "center" },
	center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
	link: { color: "#00babc", fontSize: 16 },
	avatar: { width: 120, height: 120, borderRadius: 60 },
	avatarEmpty: { backgroundColor: "#ddd" },
	initials: { fontSize: 36, fontWeight: "bold", color: "#666" },
	name: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
	card: {
		alignSelf: "stretch",
		borderWidth: 1,
		borderColor: "#ddd",
		borderRadius: 12,
		paddingHorizontal: 16,
	},
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
		gap: 12,
		paddingVertical: 12,
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: "#ddd",
	},
	label: { color: "#666", fontSize: 15 },
	value: { fontSize: 15, fontWeight: "600", flexShrink: 1, textAlign: "right" },
});
