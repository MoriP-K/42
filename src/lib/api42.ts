const API = "https://api.intra.42.fr";
const UID = process.env.EXPO_PUBLIC_42_UID;
const SECRET = process.env.EXPO_PUBLIC_42_SECRET;

let token: {  value: string; expiresAt: number } | null = null;

export async function fetchToken() {
	console.log("fetch token");

	const res = await fetch(`${API}/oauth/token`, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body:
			"grant_type=client_credentials" +
			`&client_id=${encodeURIComponent(UID ?? "")}` +
			`&client_secret=${encodeURIComponent(SECRET ?? "")}`,
	});
	const data = await res.json();
	return data;
}

async function getToken(): Promise<string> {
	if (token && Date.now() < token.expiresAt) {
		return token.value;
	}
	const data = await fetchToken();
	token = {
		value: data.access_token,
		expiresAt: Date.now() + data.expires_in * 1000,
	};
	return token.value;
}

export async function getUser(login: string) {
	const tokenData = await fetchToken();

	const res = await fetch(`${API}/v2/users/${encodeURIComponent(login)}`, {
		headers: { Authorization: `Bearer ${tokenData.access_token}` },
	});
	const data = await res.json();
	return data;
}