import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button";
import { Dialog } from "../src/components/dialog";
import { Input } from "../src/components/input";
import { Table } from "../src/components/table";
import { CommandMenu } from "../src/components/command-menu";
import { HoldButton } from "../src/components/hold-button";
import { Odometer } from "../src/components/odometer";
import { Select } from "../src/components/select";
import { SplitFlap } from "../src/components/split-flap";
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

describe("HoldButton", () => {
  it("completes only after a full hold", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<HoldButton duration={1000} onComplete={onComplete}>Delete</HoldButton>);
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button, { button: 0 });
    act(() => vi.advanceTimersByTime(600));
    fireEvent.pointerUp(button);
    act(() => vi.advanceTimersByTime(1000));
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(1000));
    expect(onComplete).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe("CommandMenu", () => {
  it("filters, then runs the highlighted command and closes", async () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(<CommandMenu open onOpenChange={onOpenChange} commands={[{ id: "a", label: "New client", onSelect: vi.fn() }, { id: "b", label: "New invoice", onSelect }]} />);
    await userEvent.type(screen.getByRole("combobox"), "inv{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("Text for screen readers", () => {
  it("gives whole values, not separate tiles or wheels", () => {
    render(<><SplitFlap value="On time" length={10} /><Odometer value={1284.5} format={{ style: "currency", currency: "GBP" }} /></>);
    expect(screen.getByText("On time")).toBeInTheDocument();
    expect(screen.getByText("£1,284.50")).toBeInTheDocument();
  });
});

describe("Select", () => {
  it("starts on its placeholder", () => {
    render(<Select id="berth" label="Berth" placeholder="Choose" options={[{ label: "Inner", value: "inner" }]} />);
    expect(screen.getByLabelText("Berth")).toHaveValue("");
  });
});
