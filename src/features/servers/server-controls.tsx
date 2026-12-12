import {
	Activity,
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	ChevronDown,
	Globe,
	Rows3,
	Server,
} from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import GroupSwitch from "@/components/GroupSwitch";
import { SORT_TYPES, type SortContextType } from "@/context/sort-context";
import { useStatus } from "@/hooks/use-status";
import type { useServerPreferences } from "./use-server-preferences";

type Counts = { total: number; online: number; offline: number };

export function StatusFilter({ total, online, offline }: Counts) {
	const { t } = useTranslation();
	const { status, setStatus } = useStatus();
	const filters = [
		["all", "serverOverview.totalServers", "group.all", total],
		["online", "serverOverview.onlineServers", "online", online],
		["offline", "serverOverview.offlineServers", "offline", offline],
	] as const;
	return (
		<div className="node-filter">
			{filters.map(([key, label, text, count]) => (
				<button
					type="button"
					key={key}
					aria-label={t(label)}
					aria-pressed={status === key}
					onClick={() => setStatus(key)}
				>
					{t(text)} <span>{count}</span>
				</button>
			))}
		</div>
	);
}

function SortControl({
	sortType,
	sortOrder,
	setSortType,
	setSortOrder,
}: SortContextType) {
	const { t } = useTranslation();
	const Direction =
		sortType === "default"
			? ArrowUpDown
			: sortOrder === "asc"
				? ArrowUp
				: ArrowDown;
	return (
		<div className="node-sort">
			<button
				type="button"
				aria-label="Toggle sort direction"
				title={t("sort.label")}
				disabled={sortType === "default"}
				onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
			>
				<Direction size={16} aria-hidden />
			</button>
			<label>
				<select
					aria-label="Sort metric"
					value={sortType}
					onChange={(event) => {
						const value = event.target.value as typeof sortType;
						setSortType(value);
						if (value === "default") setSortOrder("desc");
					}}
				>
					{SORT_TYPES.map((type) => (
						<option key={type} value={type}>
							{t(`sort.types.${type.replace(/ /g, "_")}`)}
						</option>
					))}
				</select>
				<ChevronDown size={14} aria-hidden />
			</label>
		</div>
	);
}

type Props = ReturnType<typeof useServerPreferences> &
	SortContextType &
	Counts & {
		hasServers: boolean;
		hasServices: boolean;
		groupTabs: string[];
		children: ReactNode;
	};

export function ServerControls(props: Props) {
	const { t } = useTranslation();
	const {
		hasServers,
		hasServices,
		groupTabs,
		currentGroup,
		handleTagChange,
		children,
	} = props;
	const cards = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const group = cards.current;
		if (
			!hasServers ||
			!group ||
			!window.IntersectionObserver ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			group.classList.add("enter");
			observer.disconnect();
		});
		observer.observe(group);
		return () => observer.disconnect();
	}, [hasServers]);

	const options = [
		{
			key: "map",
			icon: Globe,
			value: props.showMap,
			toggle: props.toggleMap,
			hint: "terminal.mapHint",
		},
		{
			key: "services",
			icon: Activity,
			value: props.showServices,
			toggle: props.toggleServices,
			hint: hasServices ? "terminal.servicesHint" : "serviceTracker.noService",
			disabled: !hasServices,
		},
		{
			key: "listView",
			icon: Rows3,
			value: props.inline,
			toggle: props.toggleInline,
			hint: "terminal.listHint",
		},
	];
	return (
		<div hidden={!hasServers} className="server-overview-controls">
			<div className="view-options" ref={cards}>
				{options.map(({ key, icon: Icon, value, toggle, hint, disabled }) => (
					<button
						type="button"
						role="switch"
						className="view-card"
						aria-checked={value === "1"}
						disabled={disabled}
						onClick={toggle}
						key={key}
						aria-label={t(`glass.${key}`)}
					>
						<Icon
							className="view-icon"
							size={25}
							strokeWidth={1.65}
							aria-hidden
						/>
						<span className="view-switch" aria-hidden />
						<strong>{t(`terminal.${key}`)}</strong>
						<span className="view-hint">{t(hint)}</span>
					</button>
				))}
			</div>
			{children}
			<div className="node-tools">
				<h2>
					<Server size={19} aria-hidden />
					{t("terminal.nodes")}
				</h2>
				<StatusFilter {...props} />
				<SortControl {...props} />
			</div>
			<GroupSwitch
				tabs={groupTabs}
				currentTab={currentGroup}
				setCurrentTab={handleTagChange}
			/>
		</div>
	);
}
