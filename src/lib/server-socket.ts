export const SERVER_SOCKET_PATH = "/api/v1/ws/server";

export function serverSocketUrl(path = SERVER_SOCKET_PATH) {
	const url = new URL(path, window.location.origin);
	url.protocol = url.protocol.replace("http", "ws");
	return url.toString();
}
