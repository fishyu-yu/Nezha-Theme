import SkeletonBar from "./SkeletonBar";

export default function HomeSkeleton() {
	return (
		<div role="status" aria-busy="true" className="w-full max-w-5xl mx-auto">
			<div className="status-terminal">
				<div className="terminal-bar">
					<span className="window-dots" aria-hidden="true">
						<i />
						<i />
						<i />
					</span>
					<span>nezha@dashboard:~</span>
				</div>
				<div className="terminal-output min-h-52">Loading…</div>
			</div>
			<div className="view-options" aria-hidden="true">
				{[1, 2, 3].map((key) => (
					<SkeletonBar key={key} className="h-24 sm:h-36" />
				))}
			</div>
		</div>
	);
}
