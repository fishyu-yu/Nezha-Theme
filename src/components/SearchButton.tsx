import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCommand } from "@/hooks/use-command";

export function SearchButton() {
	const { t } = useTranslation();
	const { openCommand } = useCommand();
	const label = t("glass.search", { defaultValue: "Search" });
	const isMac = /macintosh|mac os x/i.test(navigator.userAgent);
	return (
		<button
			type="button"
			className="search-trigger"
			aria-label={label}
			aria-haspopup="dialog"
			title={label}
			onClick={openCommand}
		>
			<Search size={17} aria-hidden />
			<span>{t("terminal.search")}</span>
			<kbd>{isMac ? "⌘ K" : "Ctrl K"}</kbd>
		</button>
	);
}
