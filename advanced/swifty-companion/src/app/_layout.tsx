import { Stack } from "expo-router";

export default function RootLayout() {
	return (
		<Stack>
			<Stack.Screen name="index" options={{ title: "Search" }}/>
			<Stack.Screen name="user/[login]" options={{ title: "Profile" }} />
		</Stack>
	);
}
