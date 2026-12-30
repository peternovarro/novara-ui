import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button";
import { Dialog } from "../src/components/dialog";
import { Input } from "../src/components/input";
import { Table } from "../src/components/table";
import { Toast } from "../src/components/toast";

describe("Button", () => {
  it("does not fire onClick while loading, but stays focusable", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Publish
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Publish" });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});

describe("Input", () => {
  it("associates description and error with the control", () => {
    render(<Input description="Shown in the browser tab." error="Title is required." id="title" label="Page title" />);
    const input = screen.getByLabelText("Page title");
    expect(input.getAttribute("aria-describedby")?.split(" ")).toHaveLength(2);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Title is required.");
  });
});

describe("Dialog", () => {
  it("exposes a labelled modal dialog", () => {
    render(
      <Dialog open onClose={() => undefined} title="Confirm">
        Save this page?
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Confirm" })).toBeInTheDocument();
  });
});

describe("Table", () => {
  it("requires a caption and renders an empty state", () => {
    render(
      <Table
        caption="Orders"
        columns={[{ key: "id", header: "ID", render: (row: { id: string }) => row.id }]}
        rows={[]}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByRole("table", { name: "Orders" })).toBeInTheDocument();
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });
});

describe("Toast", () => {
  it("announces errors assertively", () => {
    render(<Toast tone="error">Could not save.</Toast>);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save.");
  });
});
