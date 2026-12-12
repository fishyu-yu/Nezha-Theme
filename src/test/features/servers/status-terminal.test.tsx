import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StatusTerminal } from "@/features/servers/status-terminal";

const props = {
	connected: true,
	summary: "6 nodes",
	speed: "4 KiB/s",
	transfer: "8 GiB",
};
const command = "websocat -1 wss://localhost/api/v1/ws/server";

describe("StatusTerminal", () => {
	it("types at 34ms per character and advances to the next line after 260ms", () => {
		vi.useFakeTimers();
		const { container, unmount, rerender } = render(
			<StatusTerminal {...props} />,
		);
		const cursor = () => container.querySelector(".shell-cursor");
		const step = (ms: number) =>
			act(() => {
				vi.advanceTimersByTime(ms);
			});
		step(33);
		expect(cursor()?.previousSibling).toBeNull();
		step(1);
		expect(cursor()?.previousSibling?.textContent).toBe("w");
		rerender(<StatusTerminal {...props} speed="8 KiB/s" />);
		for (let i = 1; i < command.length; i++) step(34);
		step(259);
		expect(cursor()?.previousSibling?.textContent).toBe(command);
		step(1);
		expect(cursor()?.closest(".terminal-line")).toHaveAttribute(
			"data-kind",
			"success",
		);
		unmount();
		expect(vi.getTimerCount()).toBe(0);
	});

	it("renders the entire live report with no typing timer for reduced motion", () => {
		vi.useFakeTimers();
		vi.spyOn(window, "matchMedia").mockReturnValue({
			...window.matchMedia(""),
			matches: true,
		});
		const { container, rerender } = render(<StatusTerminal {...props} />);
		expect(
			container.querySelector('[data-kind="prompt"] .shell-cursor'),
		).not.toBeNull();
		expect(container.querySelectorAll(".untyped:not(:empty)")).toHaveLength(0);
		rerender(<StatusTerminal {...props} connected={false} summary="7 nodes" />);
		expect(
			container.querySelector('[data-kind="disconnected"]'),
		).toHaveTextContent("info.websocketDisconnected");
		expect(container.querySelector('[data-kind="summary"]')).toHaveTextContent(
			"7 nodes",
		);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("copies the complete command before typing finishes and resets feedback after 1.6s", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		render(<StatusTerminal {...props} />);
		const button = screen.getByRole("button", { name: "terminal.copy" });
		await act(async () => {
			fireEvent.click(button);
		});
		expect(writeText).toHaveBeenCalledWith(command);
		act(() => {
			vi.advanceTimersByTime(1599);
		});
		expect(button).toHaveTextContent("terminal.copied");
		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(button).toHaveTextContent("terminal.copy");
	});

	it("never reports a successful copy when clipboard access is rejected", async () => {
		vi.stubGlobal("navigator", {
			clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
		});
		render(<StatusTerminal {...props} />);
		fireEvent.click(screen.getByRole("button"));
		expect(await screen.findByText("terminal.manual")).toBeInTheDocument();
	});
});
