const API = "https://api.intra.42.fr";
const UID = process.env.EXPO_PUBLIC_42_UID;
const SECRET = process.env.EXPO_PUBLIC_42_SECRET;

export type ApiErrorKind = "not_found" | "network" | "auth" | "rate_limit" | "server";

export class ApiError extends Error {
	kind: ApiErrorKind;
	constructor(kind: ApiErrorKind, message: string) {
		super(message);
		this.name = "ApiError";
		this.kind = kind;
	}
}

let token: {  value: string; expiresAt: number } | null = null;


export function breakToken() {
	token = { value: "invalid_token", expiresAt: Date.now() + 60 * 60 * 1000 };
}

async function fetchToken() {
	console.log("fetch token");

	if (!UID || !SECRET) {
		throw new ApiError("auth", "UID / SECRET is not set on .env");
	}

	let res: Response;
	try {
		res = await fetch(`${API}/oauth/token`, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body:
			"grant_type=client_credentials" +
			`&client_id=${encodeURIComponent(UID)}` +
			`&client_secret=${encodeURIComponent(SECRET)}`,
		});
	} catch {
		throw new ApiError("network", "Could not connect to the network");
	}

	if (!res.ok) {
		throw new ApiError("auth", `Could not fetch token (${res.status})`);
	}

	return await res.json();
}

async function getToken(): Promise<string> {
	if (token && Date.now() < token.expiresAt) {
		return token.value;
	}
	const data = await fetchToken();
	token = {
		value: data.access_token,
		expiresAt: Date.now() + (data.expires_in - 60) * 1000,
	};
	return token.value;
}

export async function apiGet(path: string, retry = false): Promise<any> {
	const accessToken = await getToken();

	let res: Response;
	try {
		res = await fetch(`${API}${path}`, {
			headers: { Authorization: `Bearer ${accessToken}` },
		});
	} catch {
		throw new ApiError("network", "Could not connect to the network");
	}
	if (res.status === 401) {
		token = null;
		if (!retry) {
			console.log("token rejected, retrying");
			return apiGet(path, true);
		}
		throw new ApiError("auth", "Access token was rejected");
	}
	if (res.status === 404) {
		throw new ApiError("not_found", "login name not found");
	}
	if (res.status === 429) {
		throw new ApiError("rate_limit", "Too many requests. Wait for a minute");
	}
	if (!res.ok) {
		throw new ApiError("server", `A server error occurred(${res.status})`)
	}
	return await res.json();
}

export async function getUser(login: string) {
	return apiGet(`/v2/users/${encodeURIComponent(login)}`);
}

export async function getAccessToken(): Promise<string> {
	return getToken();
}
