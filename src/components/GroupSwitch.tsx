import { GlassSegmented } from "@zakisheriff/liquid-glass";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { safeSessionStorage } from "@/lib/storage";

export default function GroupSwitch({
	tabs,
	currentTab,
	setCurrentTab,
}: {
	tabs: string[];
	currentTab: string;
	setCurrentTab: (tab: string) => void;
}) {
	const { t } = useTranslation();
	const scrollRef = useRef<HTMLDivElement>(null);
	const showGroups =
		tabs.length > 1 || (tabs.length === 1 && tabs[0] !== "All");
	const activeIndex = Math.max(0, tabs.indexOf(currentTab));

	useEffect(() => {
		const container = scrollRef.current;
		if (!showGroups || !container) return;
		const scrollGroups = (event: WheelEvent) => {
			if (event.deltaX || !event.deltaY) return;
			const before = container.scrollLeft;
			container.scrollLeft += event.deltaY;
			if (container.scrollLeft !== before) event.preventDefault();
		};
		container.addEventListener("wheel", scrollGroups, { passive: false });
		return () => container.removeEventListener("wheel", scrollGroups);
	}, [showGroups]);

	useEffect(() => {
		if (tabs.length === 1 && tabs[0] === "All") {
			setCurrentTab("All");
			return;
		}
		const savedGroup = safeSessionStorage.getItem("selectedGroup");
		if (savedGroup && tabs.includes(savedGroup)) setCurrentTab(savedGroup);
	}, [tabs, setCurrentTab]);

	useEffect(() => {
		const container = scrollRef.current;
		const selected = container?.querySelectorAll<HTMLElement>(
			'[role="tablist"]:not([data-lg-copy]) > [role="tab"]',
		)[activeIndex];
		if (
			!container ||
			!selected ||
			container.scrollWidth <= container.clientWidth
		)
			return;
		const offset =
			selected.getBoundingClientRect().left -
			container.getBoundingClientRect().left;
		container.scrollLeft = Math.max(
			0,
			container.scrollLeft +
				offset -
				(container.clientWidth - selected.offsetWidth) / 2,
		);
	}, [activeIndex]);

	if (!showGroups) return null;

	return (
		<div ref={scrollRef} className="glass-group-scroll">
			<GlassSegmented
				className="glass-group-segments"
				aria-label={t("glass.groups", { defaultValue: "Server groups" })}
				options={tabs.map((tab) =>
					tab === "All" ? t("group.all", { defaultValue: "All" }) : tab,
				)}
				value={activeIndex}
				onChange={(index) => {
					const tab = tabs[index];
					if (tab !== undefined) setCurrentTab(tab);
				}}
			/>
		</div>
	);
}
