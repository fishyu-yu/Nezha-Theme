import { Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@/hooks/use-media-query";
import { serverSocketUrl } from "@/lib/server-socket";

const CHARACTER_MS = 34;
const LINE_PAUSE_MS = 260;

function CopyCommand({ command }: { command: string }) {
	const { t } = useTranslation();
	const [result, setResult] = useState<"copy" | "copied" | "manual">("copy");
	const reset = useRef<number | undefined>(undefined);
	useEffect(() => () => window.clearTimeout(reset.current), []);

	async function copy() {
		try {
			await navigator.clipboard.writeText(command);
			setResult("copied");
		} catch {
			setResult("manual");
		}
		window.clearTimeout(reset.current);
		reset.current = window.setTimeout(() => setResult("copy"), 1600);
	}

	return (
		<button
			type="button"
			className="copy-command"
			onClick={copy}
			data-result={result}
			aria-live="polite"
		>
			{result === "copy" && <Copy aria-hidden size={14} />}
			{t(`terminal.${result}`)}
		</button>
	);
}

// Freeze only the typing schedule. New WebSocket frames never restart the intro.
function useTyping(lines: string[]) {
	const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
	const [lengths] = useState(() => lines.map((text) => text.length));
	const [position, setPosition] = useState({ line: 0, offset: 0 });
	const finished = reduce || position.line === lines.length - 1;

	useEffect(() => {
		if (position.line === lines.length - 1) return;
		if (reduce) {
			setPosition({ line: lengths.length - 1, offset: 0 });
			return;
		}

		const { line, offset } = position;
		const pause = offset >= lengths[line];
		const timer = window.setTimeout(
			() => {
				setPosition(
					pause ? { line: line + 1, offset: 0 } : { line, offset: offset + 1 },
				);
			},
			pause ? LINE_PAUSE_MS : CHARACTER_MS,
		);
		return () => window.clearTimeout(timer);
	}, [lines.length, lengths, position, reduce]);

	return finished ? { line: lines.length - 1, offset: 0 } : position;
}

export function StatusTerminal({
	connected,
	summary,
	speed,
	transfer,
}: {
	connected: boolean;
	summary: string;
	speed: string;
	transfer: string;
}) {
	const { t } = useTranslation();
	const command = `websocat -1 ${serverSocketUrl()}`;
	const lines = [
		command,
		connected
			? `✓ ${t("info.websocketConnected")}`
			: t("info.websocketDisconnected"),
		summary,
		speed,
		transfer,
		"",
	];
	const { line, offset } = useTyping(lines);
	const kinds = [
		"command",
		connected ? "success" : "disconnected",
		"summary",
		"speed",
		"transfer",
		"prompt",
	];
	return (
		<section className="status-terminal" aria-label={t("terminal.title")}>
			<div className="terminal-bar">
				<span className="window-dots" aria-hidden="true">
					<i />
					<i />
					<i />
				</span>
				<span>nezha@dashboard:~</span>
				<CopyCommand command={command} />
			</div>
			<div className="terminal-output">
				{lines.map((text, index) => {
					const active = line === index;
					const shown = index < line ? text.length : active ? offset : 0;
					const prompt = index === 0 || index === lines.length - 1;
					return (
						<div className="terminal-line" data-kind={kinds[index]} key={index}>
							{prompt && index <= line && (
								<span className="shell-prompt" aria-hidden="true">
									$
								</span>
							)}
							<span className="sr-only">{text}</span>
							<span aria-hidden="true">
								{text.slice(0, shown)}
								{active && <i className="shell-cursor" />}
								<span className="untyped">{text.slice(shown)}</span>
							</span>
						</div>
					);
				})}
			</div>
		</section>
	);
}
