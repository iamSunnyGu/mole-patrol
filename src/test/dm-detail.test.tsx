import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DMDetail } from "@/components/dm-shield/dm-detail";
import { MOCK_DMS, type Analysis } from "@/data/mock-dms";

const elmStreet = MOCK_DMS.find((d) => d.id === "dm_003")!;

const analysis = (over: Partial<Analysis>): Analysis => ({
  risk_level: "high",
  category: "threat",
  account_flags: ["0 followers"],
  content_flags: ["Implies they know where you live"],
  summary: "A no-photo account implies they know where you live.",
  recommended_action: "call 000 and report",
  ...over,
});

function renderDetail(analysisValue: Analysis | undefined, level: "high" | "low", instagramHref?: string) {
  render(
    <DMDetail
      dm={elmStreet}
      analysis={analysisValue}
      level={level}
      onMarkSafe={vi.fn()}
      {...(instagramHref ? { instagramHref } : {})}
    />,
  );
}

describe("detail panel reporting actions", () => {
  it("keeps Report in Instagram disabled for the sample inbox and never links to instagram.com", () => {
    renderDetail(analysis({}), "high");

    expect(screen.getByRole("button", { name: /Report in Instagram/i })).toBeDisabled();
    expect(document.querySelector('a[href*="instagram.com"]')).toBeNull();
  });

  it("explains the report flow under the button", () => {
    renderDetail(analysis({}), "high");

    expect(screen.getByText(/long-press it in your chat/i)).toBeInTheDocument();
  });

  it("shows the sample tooltip when hovering the disabled button", async () => {
    renderDetail(analysis({}), "high");

    const trigger = screen.getByRole("button", { name: /Report in Instagram/i }).parentElement as HTMLElement;
    fireEvent.pointerMove(trigger);

    expect(await screen.findByText("Sample accounts are fictional")).toBeInTheDocument();
  });

  it("shows Report to eSafety for a high risk threat, opening in a new tab", () => {
    renderDetail(analysis({ category: "threat" }), "high");

    const link = screen.getByRole("link", { name: /Report to eSafety/i });
    expect(link).toHaveAttribute("href", "https://www.esafety.gov.au/report");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("hides Report to eSafety when the category is not a threat, sextortion or sexual harassment", () => {
    renderDetail(analysis({ category: "harassment" }), "high");
    expect(screen.queryByRole("link", { name: /Report to eSafety/i })).toBeNull();
  });

  it("hides Report to eSafety once the message is marked safe", () => {
    renderDetail(analysis({ category: "threat", risk_level: "low" }), "low");
    expect(screen.queryByRole("link", { name: /Report to eSafety/i })).toBeNull();
  });

  it("links to the sender's profile for a connected Instagram account", () => {
    renderDetail(analysis({}), "high", "https://instagram.com/jx_88231904");

    const link = screen.getByRole("link", { name: /Report in Instagram/i });
    expect(link).toHaveAttribute("href", "https://instagram.com/jx_88231904");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
