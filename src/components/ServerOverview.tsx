import { useTranslation } from "react-i18next";
import { StatusTerminal } from "@/features/servers/status-terminal";
import { formatBytes } from "@/lib/format";

export default function ServerOverview({
	connected,
	group,
	online,
	offline,
	total,
	up,
	down,
	upSpeed,
	downSpeed,
}: {
	connected: boolean;
	group: string;
	online: number;
	offline: number;
	total: number;
	up: number;
	down: number;
	upSpeed: number;
	downSpeed: number;
}) {
	const { t } = useTranslation();
	const prefix = group === "All" ? "" : `[${group}]  `;
	const rate = (value: number) => `${formatBytes(value)}/s`;
	return (
		<StatusTerminal
			connected={connected}
			summary={prefix + t("terminal.summary", { total, online, offline })}
			speed={`${t("terminal.speed")}   ↑ ${rate(upSpeed).padEnd(15)} ↓ ${rate(downSpeed)}`}
			transfer={`${t("terminal.transfer")}   ↑ ${formatBytes(up).padEnd(15)} ↓ ${formatBytes(down)}`}
		/>
	);
}
