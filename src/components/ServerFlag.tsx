import { hasFlag } from "country-flag-icons";
import { cn } from "@/lib/utils";

export default function ServerFlag({
	country_code,
	className,
}: {
	country_code: string;
	className?: string;
}) {
	const code = (country_code || "").trim().replace(/_/g, "-").toUpperCase();
	if (!hasFlag(code)) return null;
	return (
		<span className={cn("text-[12px] text-muted-foreground", className)}>
			<span
				role="img"
				aria-label={code}
				className={`fi fi-${code.toLowerCase()}`}
			/>
		</span>
	);
}
