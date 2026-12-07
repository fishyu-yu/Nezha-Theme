import { GlassNav } from "@zakisheriff/liquid-glass";
import { Activity, ChartNoAxesCombined, Network } from "lucide-react";
import { useTranslation } from "react-i18next";

const icons: Record<string, typeof Activity> = {
	Detail: ChartNoAxesCombined,
	Network,
	Online: Activity,
};

export default function TabSwitch({
	tabs,
	currentTab,
	setCurrentTab,
}: {
	tabs: string[];
	currentTab: string;
	setCurrentTab: (tab: string) => void;
}) {
	const { t } = useTranslation();
	return (
		<GlassNav
			aria-label={t("glass.detailNavigation", {
				defaultValue: "Server detail views",
			})}
			className="server-info-tab"
			items={tabs.map((tab) => {
				const Icon = icons[tab];
				return { label: t(`tabSwitch.${tab}`), icon: Icon && <Icon /> };
			})}
			activeIndex={Math.max(0, tabs.indexOf(currentTab))}
			onChange={(index) => {
				const tab = tabs[index];
				if (tab !== undefined) setCurrentTab(tab);
			}}
		/>
	);
}
