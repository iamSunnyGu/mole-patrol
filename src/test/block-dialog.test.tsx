import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConfirmBlockSender, EVIDENCE_LINE } from "@/components/dm-shield/bulk-actions";

const noop = () => {};
describe("ConfirmBlockSender", () => {
  it("shows the evidence line when asked", () => {
    render(<ConfirmBlockSender username="test_sender" evidence onCancel={noop} onConfirm={noop} />);
    expect(screen.getByText("Block @test_sender?")).toBeTruthy();
    expect(screen.getByText(EVIDENCE_LINE)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Block (demo)" })).toBeTruthy();
  });
  it("leaves the evidence line out otherwise", () => {
    render(<ConfirmBlockSender username="test_sender" evidence={false} onCancel={noop} onConfirm={noop} />);
    expect(screen.queryByText(EVIDENCE_LINE)).toBeNull();
  });
});
