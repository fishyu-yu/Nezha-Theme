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
			'[role="tablist"] > [role="tab"]',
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
			<div
				className="glass-group-segments"
				role="tablist"
				aria-label={t("glass.groups", { defaultValue: "Server groups" })}
			>
				{tabs.map((tab, index) => (
					<button
						type="button"
						role="tab"
						aria-selected={index === activeIndex}
						tabIndex={index === activeIndex ? 0 : -1}
						key={tab}
						onClick={() => setCurrentTab(tab)}
						onKeyDown={(event) => {
							if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
								return;
							event.preventDefault();
							const next =
								(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
								tabs.length;
							setCurrentTab(tabs[next]);
							scrollRef.current
								?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
								[next]?.focus();
						}}
					>
						{tab === "All" ? t("group.all", { defaultValue: "All" }) : tab}
					</button>
				))}
			</div>
		</div>
	);
}
