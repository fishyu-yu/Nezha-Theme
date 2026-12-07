import {
	ArrowDownCircleIcon,
	ArrowUpCircleIcon,
} from "@heroicons/react/20/solid";
import { GlassCard } from "@zakisheriff/liquid-glass";
import { useTranslation } from "react-i18next";
import { CardContent } from "@/components/ui/card";
import { useStatus } from "@/hooks/use-status";
import { formatBytes } from "@/lib/format";
import { useRuntimeConfig } from "@/lib/runtime-config";
import { cn } from "@/lib/utils";
import SkeletonBar from "./loading/SkeletonBar";
import NumericText from "./NumericText";

type ServerOverviewProps = {
	loading?: boolean;
	online: number;
	offline: number;
	total: number;
	up: number;
	down: number;
	upSpeed: number;
	downSpeed: number;
};

export default function ServerOverview({
	loading = false,
	online,
	offline,
	total,
	up,
	down,
	upSpeed,
	downSpeed,
}: ServerOverviewProps) {
	const { t } = useTranslation();
	const { status, setStatus } = useStatus();

	const { disableAnimatedMan, customIllustration = "/animated-man.webp" } =
		useRuntimeConfig();

	return (
		<section
			aria-busy={loading}
			className={cn(
				"grid grid-cols-2 gap-4 lg:grid-cols-4 server-overview",
				loading && "pointer-events-none",
			)}
		>
			<GlassCard
				padding="0"
				radius="22px"
				intensity={3}
				className="glass-stat glass-stat--filter"
				data-filter="all"
				data-selected={status === "all"}
			>
				<button
					className="glass-stat-hit"
					type="button"
					disabled={loading}
					aria-label={t("serverOverview.totalServers")}
					aria-pressed={status === "all"}
					onClick={() => setStatus("all")}
				/>
				<CardContent
					className={cn(
						"relative flex h-full items-center px-6 py-3",
						loading && "[&>section]:invisible",
					)}
				>
					{loading && <OverviewPlaceholder />}
					<section className="flex flex-col gap-1">
						<p className="text-sm font-medium md:text-base">
							{t("serverOverview.totalServers")}
						</p>
						<div className="flex items-center gap-2">
							<span className="relative flex h-2 w-2">
								<span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
							</span>
							<NumericText value={total} className="text-lg font-semibold" />
						</div>
					</section>
				</CardContent>
			</GlassCard>
			<GlassCard
				padding="0"
				radius="22px"
				intensity={3}
				className="glass-stat glass-stat--filter"
				data-filter="online"
				data-selected={status === "online"}
			>
				<button
					className="glass-stat-hit"
					type="button"
					disabled={loading}
					aria-label={t("serverOverview.onlineServers")}
					aria-pressed={status === "online"}
					onClick={() => setStatus("online")}
				/>
				<CardContent
					className={cn(
						"relative flex h-full items-center px-6 py-3",
						loading && "[&>section]:invisible",
					)}
				>
					{loading && <OverviewPlaceholder />}
					<section className="flex flex-col gap-1">
						<p className="text-sm font-medium md:text-base">
							{t("serverOverview.onlineServers")}
						</p>
						<div className="flex items-center gap-2">
							<span className="relative flex h-2 w-2">
								<span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
							</span>
							<NumericText value={online} className="text-lg font-semibold" />
						</div>
					</section>
				</CardContent>
			</GlassCard>
			<GlassCard
				padding="0"
				radius="22px"
				intensity={3}
				className="glass-stat glass-stat--filter"
				data-filter="offline"
				data-selected={status === "offline"}
			>
				<button
					className="glass-stat-hit"
					type="button"
					disabled={loading}
					aria-label={t("serverOverview.offlineServers")}
					aria-pressed={status === "offline"}
					onClick={() => setStatus("offline")}
				/>
				<CardContent
					className={cn(
						"relative flex h-full items-center px-6 py-3",
						loading && "[&>section]:invisible",
					)}
				>
					{loading && <OverviewPlaceholder />}
					<section className="flex flex-col gap-1">
						<p className="text-sm font-medium md:text-base">
							{t("serverOverview.offlineServers")}
						</p>
						<div className="flex items-center gap-2">
							<span className="relative flex h-2 w-2">
								<span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
							</span>
							<NumericText value={offline} className="text-lg font-semibold" />
						</div>
					</section>
				</CardContent>
			</GlassCard>
			<GlassCard
				padding="0"
				radius="22px"
				intensity={3}
				className="glass-stat glass-stat--network group"
			>
				<CardContent
					className={cn(
						"flex h-full items-center relative px-6 py-3",
						loading && "[&>section]:invisible",
					)}
				>
					{loading && <OverviewPlaceholder network />}
					<section className="flex flex-col gap-1 w-full">
						<div className="flex items-center w-full justify-between">
							<p className="text-sm font-medium md:text-base">
								{t("serverOverview.network")}
							</p>
						</div>
						<section className="flex items-start flex-row z-10 pr-0 gap-1">
							<NumericText
								value={`↑${formatBytes(up)}`}
								className="sm:text-[12px] text-[10px] text-blue-800 dark:text-blue-400  text-nowrap font-medium"
							/>
							<NumericText
								value={`↓${formatBytes(down)}`}
								className="sm:text-[12px] text-[10px]  text-purple-800 dark:text-purple-400  text-nowrap font-medium"
							/>
						</section>
						<section className="flex flex-col sm:flex-row -mr-1 sm:items-center items-start gap-1">
							<p className="text-[11px] flex items-center text-nowrap font-semibold">
								<ArrowUpCircleIcon className="size-3 mr-0.5 sm:mb-px" />
								{formatBytes(upSpeed)}/s
							</p>
							<p className="text-[11px] flex items-center  text-nowrap font-semibold">
								<ArrowDownCircleIcon className="size-3 mr-0.5" />
								{formatBytes(downSpeed)}/s
							</p>
						</section>
					</section>
					{!loading && !disableAnimatedMan && (
						<img
							className="absolute right-3 top-[-85px] z-50 w-20 scale-90 group-hover:opacity-50 md:scale-100 transition-all"
							alt={"animated-man"}
							src={customIllustration}
							loading="eager"
						/>
					)}
				</CardContent>
			</GlassCard>
		</section>
	);
}

function OverviewPlaceholder({ network = false }: { network?: boolean }) {
	return (
		<div
			aria-hidden="true"
			className="absolute inset-x-6 inset-y-3 flex flex-col justify-center gap-1"
		>
			<div className="flex h-5 items-center md:h-6">
				<SkeletonBar className="h-4 w-20 max-w-full" />
			</div>
			{network ? (
				<>
					<div className="flex h-[15px] items-center sm:h-[18px]">
						<SkeletonBar className="h-3 w-28 max-w-full" />
					</div>
					<div className="flex flex-col gap-1 sm:flex-row">
						{[0, 1].map((key) => (
							<div key={key} className="flex h-[16.5px] items-center">
								<SkeletonBar className="h-3 w-14" />
							</div>
						))}
					</div>
				</>
			) : (
				<div className="flex h-7 items-center">
					<SkeletonBar className="h-5 w-12" />
				</div>
			)}
		</div>
	);
}
