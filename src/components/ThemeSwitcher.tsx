import { CheckCircleIcon } from "@heroicons/react/20/solid";
import { GlassButton } from "@zakisheriff/liquid-glass";
import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Theme } from "@/components/ThemeProvider";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { useTheme } from "../hooks/use-theme";

export function ModeToggle() {
	const { t } = useTranslation();
	const { setTheme, theme } = useTheme();

	const handleSelect = (e: Event, newTheme: Theme) => {
		e.preventDefault();
		setTheme(newTheme);
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<GlassButton
					size="sm"
					aria-label="Toggle theme"
					icon={
						<>
							<Sun className="size-4 dark:hidden" />
							<Moon className="hidden size-4 dark:block" />
						</>
					}
				/>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="flex flex-col gap-0.5" align="end">
				<DropdownMenuItem
					className={cn("rounded-b-[5px] text-xs", {
						"gap-3 bg-muted font-semibold": theme === "light",
					})}
					onSelect={(e) => handleSelect(e, "light")}
				>
					{t("theme.light")}
					{theme === "light" && <CheckCircleIcon className="size-4" />}
				</DropdownMenuItem>
				<DropdownMenuItem
					className={cn("rounded-[5px] text-xs", {
						"gap-3 bg-muted font-semibold": theme === "dark",
					})}
					onSelect={(e) => handleSelect(e, "dark")}
				>
					{t("theme.dark")}
					{theme === "dark" && <CheckCircleIcon className="size-4" />}
				</DropdownMenuItem>
				<DropdownMenuItem
					className={cn("rounded-t-[5px] text-xs", {
						"gap-3 bg-muted font-semibold": theme === "system",
					})}
					onSelect={(e) => handleSelect(e, "system")}
				>
					{t("theme.system")}
					{theme === "system" && <CheckCircleIcon className="size-4" />}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
