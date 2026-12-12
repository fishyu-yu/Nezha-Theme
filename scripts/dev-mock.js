import { spawn } from "node:child_process";

// Invoke Vite through Node, not a Windows .cmd shim (which needs a shell).
const viteCli = "node_modules/vite/bin/vite.js";
const mockArgs = process.argv.slice(2);

const children = [
	spawn(process.execPath, ["scripts/mock-nezha-server.js", ...mockArgs], {
		stdio: "inherit",
	}),
	spawn(process.execPath, [viteCli], {
		stdio: "inherit",
	}),
];

let shuttingDown = false;

function shutdown(exitCode = 0) {
	if (shuttingDown) return;
	shuttingDown = true;

	for (const child of children) {
		if (!child.killed) {
			child.kill("SIGTERM");
		}
	}

	process.exit(exitCode);
}

for (const child of children) {
	child.on("exit", (code, signal) => {
		if (shuttingDown) return;
		if (code === 0 || signal === "SIGTERM") return;

		shutdown(code ?? 1);
	});
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
