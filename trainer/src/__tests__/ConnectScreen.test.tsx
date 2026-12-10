import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConnectScreen } from "../components/ConnectScreen";
import * as trainerApi from "../api/trainerApi";

vi.mock("../api/trainerApi", () => ({
  configureApi: vi.fn(),
  getAvailableSets: vi.fn(),
}));

describe("ConnectScreen", () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    vi.clearAllMocks();
  });

  it("показывает ошибку при неверном коде и не очищает поле", async () => {
    vi.mocked(trainerApi.getAvailableSets).mockRejectedValueOnce(
      new Error("Неверный учебный код.")
    );

    const onSuccess = vi.fn();
    render(<ConnectScreen onSuccess={onSuccess} />);

    const codeInput = screen.getByRole("textbox", { name: /код доступа/i });
    await user.type(codeInput, "WRONG-CODE");
    await user.click(screen.getByRole("button", { name: /подключиться/i }));

    expect(await screen.findByText(/Неверный учебный код/i)).toBeInTheDocument();
    expect(codeInput).toHaveValue("WRONG-CODE");
    expect(onSuccess).not.toHaveBeenCalled();
  });
});