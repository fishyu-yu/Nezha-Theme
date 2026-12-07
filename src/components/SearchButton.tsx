import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import { GlassButton } from "@zakisheriff/liquid-glass";
import { useTranslation } from "react-i18next";
import { useCommand } from "@/hooks/use-command";

export function SearchButton() {
	const { t } = useTranslation();
	const { openCommand } = useCommand();
	const label = t("glass.search", { defaultValue: "Search" });
	return (
		<GlassButton
			aria-label={label}
			aria-haspopup="dialog"
			title={label}
			size="sm"
			icon={<MagnifyingGlassIcon className="size-4" />}
			onClick={openCommand}
		/>
	);
}
