import {
	ArrowDownIcon,
	ArrowsUpDownIcon,
	ArrowUpIcon,
	ChartBarSquareIcon,
	MapIcon,
	ViewColumnsIcon,
} from "@heroicons/react/20/solid";
import { GlassButton, GlassSwitch } from "@zakisheriff/liquid-glass";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import GroupSwitch from "@/components/GroupSwitch";
import { SORT_TYPES, type SortContextType } from "@/context/sort-context";
import { cn } from "@/lib/utils";
import type { useServerPreferences } from "./use-server-preferences";

type Props = ReturnType<typeof useServerPreferences> &
	SortContextType & {
		hasServers: boolean;
		hasServices: boolean;
		groupTabs: string[];
		customBackgroundImage: string | undefined;
	};

export function ServerControls({
	hasServers,
	hasServices,
	groupTabs,
	customBackgroundImage,
	showMap,
	showServices,
	inline,
	currentGroup,
	handleTagChange,
	toggleMap,
	toggleServices,
	toggleInline,
	sortType,
	sortOrder,
	setSortType,
	setSortOrder,
}: Props) {
	const { t } = useTranslation();
	const viewId = useId();
	return (
		<div
			hidden={!hasServers}
			className="flex mt-6 items-center justify-between gap-3 server-overview-controls"
		>
			<section className="glass-view-options">
				<label className="glass-view-option" htmlFor={`${viewId}-map`}>
					<MapIcon aria-hidden="true" />
					<GlassSwitch
						id={`${viewId}-map`}
						aria-label={t("glass.map", { defaultValue: "Map" })}
						checked={showMap === "1"}
						onChange={toggleMap}
					/>
				</label>
				{hasServices && (
					<label className="glass-view-option" htmlFor={`${viewId}-services`}>
						<ChartBarSquareIcon aria-hidden="true" />
						<GlassSwitch
							id={`${viewId}-services`}
							aria-label={t("glass.services", {
								defaultValue: "Service monitoring",
							})}
							checked={showServices === "1"}
							onChange={toggleServices}
						/>
					</label>
				)}
				<label className="glass-view-option" htmlFor={`${viewId}-list`}>
					<ViewColumnsIcon aria-hidden="true" />
					<GlassSwitch
						id={`${viewId}-list`}
						aria-label={t("glass.listView", { defaultValue: "List view" })}
						checked={inline === "1"}
						onChange={toggleInline}
					/>
				</label>
				<GroupSwitch
					tabs={groupTabs}
					currentTab={currentGroup}
					setCurrentTab={handleTagChange}
				/>
			</section>
			<div
				className={cn(
					"glass-sort flex items-center rounded-full border border-stone-200 bg-white text-sm text-stone-600 shadow-xs transition-all dark:border-stone-800 dark:bg-stone-800 dark:text-stone-300 dark:shadow-none shrink-0",
					{
						"dark:border-stone-600/80 dark:bg-stone-800/80 bg-white/75":
							customBackgroundImage,
					},
					{
						" text-blue-600  dark:text-blue-400": sortType !== "default",
					},
				)}
			>
				<GlassButton
					aria-label="Toggle sort direction"
					onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
					disabled={sortType === "default"}
					variant="clear"
					size="sm"
					icon={
						sortType === "default" ? (
							<ArrowsUpDownIcon />
						) : sortOrder === "asc" ? (
							<ArrowUpIcon />
						) : (
							<ArrowDownIcon />
						)
					}
				>
					{t("sort.label")}
				</GlassButton>
				<span className="text-stone-300 dark:text-stone-600 mb-0.5">|</span>
				<span className="relative ml-2 mr-3.25 inline-flex items-center">
					<span
						className="pointer-events-none select-none opacity-0 text-sm font-medium whitespace-nowrap"
						aria-hidden
					>
						{t(`sort.types.${sortType.replace(/ /g, "_")}`)}
					</span>
					<select
						aria-label="Sort metric"
						value={sortType}
						onChange={(e) => {
							const val = e.target.value as typeof sortType;
							setSortType(val);
							if (val === "default") setSortOrder("desc");
						}}
						className="absolute inset-0 cursor-pointer appearance-none bg-transparent text-sm font-medium outline-none"
					>
						{SORT_TYPES.map((type) => (
							<option key={type} value={type}>
								{t(`sort.types.${type.replace(/ /g, "_")}`)}
							</option>
						))}
					</select>
				</span>
			</div>
		</div>
	);
}
