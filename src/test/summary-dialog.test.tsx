import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SummaryDialog } from "@/components/SummaryDialog";

describe("SummaryDialog", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("offers a retry after a failure, then keeps the loaded summary when reopened", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 502 }))
      .mockResolvedValueOnce(
        Response.json({ summary: { overview: "About tides.", key_points: ["Moon."] } }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<SummaryDialog jobId="job-1" videoUrl="https://example.com/a.mp4" />);

    fireEvent.click(screen.getByRole("button", { name: "AI summary" }));
    fireEvent.click(await screen.findByRole("button", { name: /try again/i }));
    expect(await screen.findByText("About tides.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/jobs/job-1/summary", { method: "POST" });

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "AI summary" }));
    expect(await screen.findByText("Moon.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
