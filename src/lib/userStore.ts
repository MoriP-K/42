let currentUser: any = null;

export function setCurrentUser(user: any) {
	currentUser = user;
}

export function getCurrentUser() {
	return currentUser;
}
