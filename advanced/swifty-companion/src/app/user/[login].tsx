import { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { getCurrentUser } from "@/lib/userStore";
import { getAccessToken } from "@/lib/api42";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function UserScreen() {
	const router = useRouter();
	const { login } = useLocalSearchParams<{ login: string }>();
	const user = getCurrentUser();
	const [token, setToken] = useState<string | null>(null);
	const [imageFailed, setImageFailed] = useState(false);
	const insets = useSafeAreaInsets();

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
	const skills: { id: number; name: string; level: number }[] = [
		...(cursus?.skills ?? [])].sort((a, b) => b.level - a.level);
	const projects: any[] = (user.projects_users ?? [])
		.filter((p: any) => p.status === "finished")
		.sort((a: any, b: any) => (b.marked_at ?? "").localeCompare(a.marked_at ?? ""));
	const passedCount = projects.filter((p) => p["validated?"]).length;
	const failedCount = projects.length - passedCount; 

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
			contentContainerStyle={[
				styles.container,
				{ paddingLeft: 24 + insets.left, paddingRight: 24 + insets.right },
			]}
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
			<Text style={styles.sectionTitle}>Skills</Text>
			<View style={styles.card}>
				{skills.length === 0 ? (
					<Text style={styles.empty}>No skills yet</Text>
				) : (
					skills.map((s) => {
						const lvl = Math.floor(s.level);
						const pct = Math.round((s.level - lvl) * 100);
						return (
							<View key={s.id} style={styles.skill}>
								<View style={styles.skillHead}>
									<Text style={styles.skillName}>{s.name}</Text>
									<Text style={styles.skillValue}>
										{s.level.toFixed(2)} ・ Lv{lvl} ・ {pct}%
									</Text>
								</View>
								<View style={styles.track}>
									<View style={[styles.fill, { width: `${pct}%` }]} />
								</View>
							</View>
						);
					})
				)}
			</View>
			<Text style={styles.sectionTitle}>
				Projects ({passedCount} passed ・ {failedCount} failed)
			</Text>
			<View style={styles.card}>
				{projects.length === 0 ? (
					<Text style={styles.empty}>No finished projects yet</Text>
				) : (
					projects.map((p) => {
						const passed = p["validated?"] === true;
						return (
							<View key={p.id} style={styles.row}>
								<Text style={styles.projectName}>{p.project?.name ?? "-"}</Text>
								<Text style={[styles.mark, passed ? styles.passed : styles.failed]}>
									{passed ? "✓" : "✗"} {p.final_mark ?? "-"}
								</Text>
							</View>
						);
					})
				)}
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
	sectionTitle: { alignSelf: "flex-start", fontSize: 18, fontWeight: "bold" },
	empty: { paddingVertical: 12, color: "#666" },
	skill: { paddingVertical: 10, gap: 6 },
	skillHead: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
	skillName: { fontSize: 15, flexShrink: 1 },
	skillValue: { fontSize: 13, color: "#666", fontVariant: ["tabular-nums"] },
	track: { height: 6, borderRadius: 3, backgroundColor: "#e5e5e5", overflow: "hidden" },
	fill: { height: "100%", backgroundColor: "#00babc" },
	projectName: { fontSize: 15, flexShrink: 1 },
	mark: { fontSize: 15, fontWeight: "600", fontVariant: ["tabular-nums"] },
	passed: { color: "#1f8a4c" },
	failed: { color: "#d33" },
});
