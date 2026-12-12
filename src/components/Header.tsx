import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Clock3, ImageMinus } from "lucide-react";
import { DateTime } from "luxon";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ModeToggle } from "@/components/ThemeSwitcher";
import { Skeleton } from "@/components/ui/skeleton";
import { useBackground } from "@/hooks/use-background";
import { useLoginUser } from "@/hooks/use-login-user";
import { useWebSocketContext } from "@/hooks/use-websocket-context";
import { fetchSetting } from "@/lib/nezha-api";
import { useRuntimeConfig } from "@/lib/runtime-config";
import { safeSessionStorage } from "@/lib/storage";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { Loader, LoadingSpinner } from "./loading/Loader";
import SkeletonBar from "./loading/SkeletonBar";
import { SearchButton } from "./SearchButton";

function Clock() {
	const { t } = useTranslation();
	const [time, setTime] = useState(() => DateTime.now().toFormat("HH:mm:ss"));
	useEffect(() => {
		const interval = window.setInterval(
			() => setTime(DateTime.now().toFormat("HH:mm:ss")),
			1000,
		);
		return () => window.clearInterval(interval);
	}, []);
	return (
		<time title={t("whereTheTimeIs")}>
			<Clock3 size={14} aria-hidden />
			{time}
		</time>
	);
}

function Header({
	configurationLoading = false,
}: {
	configurationLoading?: boolean;
}) {
	const { t } = useTranslation();
	const { backgroundImage, updateBackground } = useBackground();

	const { data: settingData, isLoading } = useQuery({
		queryKey: ["setting"],
		queryFn: () => fetchSetting(),
		refetchOnMount: true,
		refetchOnWindowFocus: true,
		retry: false,
	});

	const { lastData, connected, reconnect } = useWebSocketContext();

	const home = useLocation().pathname === "/";

	const siteName = settingData?.data?.config?.site_name;
	const brandingLoading = isLoading || configurationLoading;

	const config = useRuntimeConfig();
	const customLogo = config.customLogo || "/terminal.svg";
	const customDesc = config.customDesc || t("terminal.description");
	const customMobileBackgroundImage = config.mobileBackgroundImage;

	useEffect(() => {
		const link =
			document.querySelector<HTMLLinkElement>("link[rel*='icon']") ||
			document.createElement("link");
		link.rel = "shortcut icon";
		link.removeAttribute("type");
		link.href = customLogo;
		document.head.appendChild(link);
	}, [customLogo]);

	useEffect(() => {
		document.title = siteName || "哪吒监控 Nezha Monitoring";
	}, [siteName]);

	const handleBackgroundToggle = () => {
		if (backgroundImage) {
			// Store the current background image before removing it
			safeSessionStorage.setItem("savedBackgroundImage", backgroundImage);
			updateBackground(undefined);
		} else {
			// Restore the saved background image
			const savedImage = safeSessionStorage.getItem("savedBackgroundImage");
			if (savedImage) {
				updateBackground(savedImage);
			}
		}
	};

	const connection = (
		<button
			type="button"
			className="connection"
			disabled={connected}
			data-connected={connected}
			onClick={reconnect}
			aria-label={connected ? undefined : t("retry")}
		>
			{connected ? <span className="status-dot" /> : <Loader visible />}
			{connected &&
				(lastData ? lastData.online || 0 : <SkeletonBar className="w-4 h-4" />)}
			<span>{connected ? t("online") : t("offline")}</span>
		</button>
	);
	return (
		<header className="mx-auto w-full max-w-5xl">
			<div className="header-top">
				<Link
					to="/"
					className="site-name"
					onClick={() => safeSessionStorage.removeItem("selectedGroup")}
					aria-busy={brandingLoading}
				>
					<div className="header-logo">
						{brandingLoading ? (
							<Skeleton className="size-8 rounded-md" />
						) : (
							<img
								width={32}
								height={32}
								alt="apple-touch-icon"
								aria-hidden="true"
								src={customLogo}
							/>
						)}
					</div>
					{brandingLoading ? (
						<Skeleton className="h-6 w-20" />
					) : (
						<span>{siteName || "Nezha"}</span>
					)}
				</Link>
				<nav className="header-handles">
					<div className="hidden sm:flex">
						<Links />
					</div>
					<SearchButton />
					<LanguageSwitcher />
					<ModeToggle />
					{(backgroundImage ||
						safeSessionStorage.getItem("savedBackgroundImage")) && (
						<button
							type="button"
							aria-label={t("glass.background", {
								defaultValue: "Toggle background",
							})}
							aria-pressed={Boolean(backgroundImage)}
							onClick={handleBackgroundToggle}
							className={
								customMobileBackgroundImage
									? "header-icon desktop-only"
									: "header-icon"
							}
						>
							<ImageMinus size={17} />
						</button>
					)}
					<div className="hidden sm:flex">
						<DashboardLink />
					</div>
				</nav>
				<div className="sm:hidden">
					<DashboardLink />
				</div>
			</div>
			<div className="sm:hidden">
				<Links />
			</div>
			{home ? (
				<div className="monitor-hero">
					<div className="hero-copy">
						<div className="monitor-meta">
							{connection}
							<Clock />
						</div>
						<h1>{t("terminal.heading")}</h1>
						<p>{customDesc}</p>
					</div>
					{!config.disableAnimatedMan && (
						<img
							src={config.customIllustration || "/server-stack.svg"}
							width={360}
							height={214}
							alt=""
							className="rack-art"
						/>
					)}
				</div>
			) : (
				<div className="monitor-meta detail-meta">
					{connection}
					<Clock />
					{config.customDesc && <span>{config.customDesc}</span>}
				</div>
			)}
		</header>
	);
}

type links = {
	link: string;
	name: string;
};

function parseCustomLinks(customLinks: string | undefined): links[] | null {
	if (!customLinks) return null;

	try {
		const parsedLinks = JSON.parse(customLinks);

		if (!Array.isArray(parsedLinks)) {
			return null;
		}

		return parsedLinks.filter(
			(link): link is links =>
				typeof link?.link === "string" && typeof link?.name === "string",
		);
	} catch {
		return null;
	}
}

function Links() {
	const { customLinks } = useRuntimeConfig();

	const links = parseCustomLinks(customLinks);

	if (!links) return null;

	return (
		<div className="custom-links">
			{links.map((link, index) => {
				return (
					<a
						key={index}
						href={link.link}
						target="_blank"
						rel="noopener noreferrer"
						className="site-link"
					>
						{link.name}
					</a>
				);
			})}
		</div>
	);
}

export function RefreshToast() {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const { needReconnect } = useWebSocketContext();

	useEffect(() => {
		if (!needReconnect) return;
		safeSessionStorage.removeItem("needRefresh");
		const timer = setTimeout(() => navigate(0), 1000);
		return () => clearTimeout(timer);
	}, [needReconnect, navigate]);

	if (!needReconnect) return null;

	return (
		<div className="refresh-toast-animate fixed left-1/2 -translate-x-1/2 top-8 z-999 flex items-center justify-between gap-4 rounded-[50px] border border-solid bg-white px-2 py-1.5 shadow-xl shadow-black/5 dark:border-stone-700 dark:bg-stone-800 dark:shadow-none">
			<section className="flex items-center gap-1.5">
				<LoadingSpinner />
				<p className="text-[12.5px] font-medium">{t("refreshing")}...</p>
			</section>
		</div>
	);
}

function DashboardLink() {
	const { t } = useTranslation();
	const { setNeedReconnect } = useWebSocketContext();
	const previousLoginState = useRef<boolean | null>(null);
	const { isAuthenticated: isLogin, authStatus } = useLoginUser();

	useEffect(() => {
		if (authStatus === "unknown") return;
		if (
			previousLoginState.current !== null &&
			previousLoginState.current !== isLogin
		) {
			setNeedReconnect(true);
		}
		previousLoginState.current = isLogin;
	}, [isLogin, authStatus, setNeedReconnect]);

	return (
		<div className="flex items-center gap-2">
			<a
				href={"/dashboard"}
				rel="noopener noreferrer"
				className="dashboard-link"
			>
				{!isLogin && t("login")}
				{isLogin && t("dashboard")} <ArrowUpRight size={16} aria-hidden />
			</a>
		</div>
	);
}

export default Header;
