import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Blinds } from "../src/components/blinds";
import { CarouselRing } from "../src/components/carousel-ring";
import { NotificationBell } from "../src/components/notification-bell";
import { OfflineNotice } from "../src/components/offline-notice";
import { TaskTrayProvider, useTask, type TaskTools } from "../src/components/task-tray";
import { ReceiptProvider, useReceipt } from "../src/components/toast-receipt";
import { UndoProvider, useUndo, type UndoOptions } from "../src/components/toast-undo";

afterEach(() => void vi.useRealTimers());

describe("Undo toast", () => {
  function Setup({ list }: { list: UndoOptions[] }) {
    const undoable = useUndo();
    return <>{list.map((options) => <button key={options.message} onClick={() => undoable(options)}>{options.message}</button>)}<input aria-label="Field" /></>;
  }
  const things = () => ["First", "Second"].map((message) => ({ message, onUndo: vi.fn(), onCommit: vi.fn() }));

  it("only commits once the time is up", () => {
    vi.useFakeTimers();
    const list = things();
    render(<UndoProvider seconds={5}><Setup list={list} /></UndoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    act(() => void vi.advanceTimersByTime(4900));
    expect(list[0]!.onCommit).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(200));
    expect(list[0]!.onCommit).toHaveBeenCalledOnce();
    expect(list[0]!.onUndo).not.toHaveBeenCalled();
  });

  it("adds several up and puts all of them back at once", () => {
    vi.useFakeTimers();
    const list = things();
    render(<UndoProvider><Setup list={list} /></UndoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    fireEvent.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("status")).toHaveTextContent("2 things removed");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    act(() => void vi.advanceTimersByTime(20000));
    list.forEach((thing) => {
      expect(thing.onUndo).toHaveBeenCalledOnce();
      expect(thing.onCommit).not.toHaveBeenCalled();
    });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("stops the clock while it has focus", () => {
    vi.useFakeTimers();
    const list = things();
    render(<UndoProvider seconds={5}><Setup list={list} /></UndoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    act(() => screen.getByRole("button", { name: "Undo" }).focus());
    act(() => void vi.advanceTimersByTime(60000));
    expect(list[0]!.onCommit).not.toHaveBeenCalled();
  });

  it("answers the keyboard, but leaves fields alone", () => {
    const list = things();
    render(<UndoProvider><Setup list={list} /></UndoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    fireEvent.keyDown(screen.getByLabelText("Field"), { key: "z", ctrlKey: true });
    expect(list[0]!.onUndo).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "z", metaKey: true });
    expect(list[0]!.onUndo).toHaveBeenCalledOnce();
  });

  it("commits when they leave the page", () => {
    const list = things();
    render(<UndoProvider><Setup list={list} /></UndoProvider>);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    act(() => void window.dispatchEvent(new Event("pagehide")));
    expect(list[0]!.onCommit).toHaveBeenCalledOnce();
  });
});

describe("Receipt toast", () => {
  it("lists what was bought and can be put away", async () => {
    function Setup() {
      const print = useReceipt();
      return <button onClick={() => print({ title: "Orra Ferries", lines: [{ label: "2 adults", value: "£28" }], total: { label: "Paid", value: "£28" }, duration: 0 })}>Pay</button>;
    }
    render(<ReceiptProvider><Setup /></ReceiptProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Pay" }));
    expect(screen.getByRole("status")).toHaveTextContent("Orra Ferries2 adults£28Paid£28");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(screen.queryByText("Orra Ferries")).not.toBeInTheDocument());
  });
});

describe("Task tray", () => {
  function Setup({ work }: { work: (tools: TaskTools) => Promise<unknown> }) {
    const run = useTask();
    return <button onClick={() => run("photo.jpg", work)}>Send</button>;
  }

  it("shows progress, says why it failed and tries the same work again", async () => {
    let tries = 0;
    const work = vi.fn(async ({ report }: TaskTools) => {
      report(0.5);
      if (++tries === 1) throw new Error("No signal");
    });
    render(<TaskTrayProvider><Setup work={work} /></TaskTrayProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText("No signal")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 did not finish");
    await userEvent.click(screen.getByRole("button", { name: "Try photo.jpg again" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("All done"));
    expect(work).toHaveBeenCalledTimes(2);
  });

  it("tells the work when it is cancelled", async () => {
    let signal: AbortSignal | undefined;
    render(<TaskTrayProvider><Setup work={(tools) => { signal = tools.signal; return new Promise(() => undefined); }} /></TaskTrayProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel photo.jpg" }));
    expect(signal!.aborted).toBe(true);
    expect(screen.queryByText("photo.jpg")).not.toBeInTheDocument();
  });
});

describe("Notification bell", () => {
  const items = [{ id: "a", title: "Boarding", at: new Date(Date.now() - 5 * 60000).toISOString() }, { id: "b", title: "Late", read: true }];

  it("counts what is new, and stops once it has been read", async () => {
    const onRead = vi.fn();
    const { rerender } = render(<NotificationBell items={items} onRead={onRead} />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications, 1 new" }));
    expect(screen.getByText("5 minutes ago")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Boarding/ }));
    expect(onRead).toHaveBeenCalledWith(["a"]);
    expect(screen.getByRole("button", { name: "Notifications" })).toHaveAttribute("aria-expanded", "true");
    rerender(<NotificationBell items={[{ id: "c", title: "Ready" }, ...items]} onRead={onRead} />);
    expect(screen.getByRole("button", { name: "Notifications, 1 new" })).toHaveAttribute("data-ring");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("Boarding")).not.toBeInTheDocument();
  });
});

describe("Offline notice", () => {
  it("speaks up when the connection goes, and when it returns", () => {
    vi.useFakeTimers();
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    render(<OfflineNotice waiting={2} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^$/);
    online.mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(screen.getByRole("status")).toHaveTextContent("No connection");
    expect(screen.getByRole("status")).toHaveTextContent("2 waiting");
    online.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event("online")));
    expect(screen.getByRole("status")).toHaveTextContent("You are back online");
    act(() => void vi.advanceTimersByTime(4000));
    expect(screen.getByRole("status")).not.toHaveTextContent("You are back online");
    online.mockRestore();
  });
});

describe("Carousels", () => {
  const slides = ["One", "Two", "Three"].map((title) => ({ src: `/${title}.webp`, alt: `${title} photo`, title }));

  it("turns the blinds both ways and round the end", async () => {
    render(<Blinds label="Seasons" slides={slides} />);
    expect(screen.getByRole("img", { name: "One photo" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("img", { name: "Three photo" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pause" })).not.toBeInTheDocument();
  });

  it("fills the ring from a short list without reading the copies out", () => {
    const { container } = render(<CarouselRing label="Postcards" items={slides} />);
    expect(container.querySelectorAll(".nv-ring-hub li")).toHaveLength(9);
    expect(screen.getAllByRole("img")).toHaveLength(3);
  });
});
