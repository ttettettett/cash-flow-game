import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("App smoke", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it("starts a game, applies paycheck, and undoes it", async () => {
    const user = userEvent.setup();
    const { default: App } = await import("../App");

    render(<App />);

    await user.type(screen.getByLabelText("プレイヤー名"), "A");
    await user.type(screen.getByLabelText("職業"), "Engineer");
    await setNumber(user, "給料", "5000");
    await setNumber(user, "利息・配当", "500");
    await setNumber(user, "その他支出", "3000");
    await setNumber(user, "貯金", "1000");
    await setNumber(user, "子ども1人の支出", "400");

    await user.click(screen.getByRole("button", { name: "ゲーム開始" }));
    expect(screen.getByText("脱出まであと")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /給料日/ }));
    expect(screen.getByRole("dialog", { name: /給料日/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "受け取る" }));

    const latest = screen.getByText("最新の操作").closest("section");
    expect(latest).not.toBeNull();
    expect(within(latest as HTMLElement).getByText("給料日")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "1つ戻す" }));
    expect(within(latest as HTMLElement).queryByText("給料日")).not.toBeInTheDocument();
  });
});

async function setNumber(user: ReturnType<typeof userEvent.setup>, label: string, value: string): Promise<void> {
  const input = screen.getByLabelText(label);
  await user.clear(input);
  await user.type(input, value);
}
