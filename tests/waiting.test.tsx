import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Archive } from "../src/components/archive";
import type { EventEntry } from "../src/components/event-list";
import { FaqPane, questionId } from "../src/components/faq-pane";
import { Helpful } from "../src/components/helpful";
import { LoadMore } from "../src/components/load-more";
import { MonthEvents } from "../src/components/month-events";
import { OfferBar } from "../src/components/offer-bar";
import { PageProgress } from "../src/components/page-progress";
import { ReadAloud, sentences } from "../src/components/read-aloud";
import { SeatPicker, seatsTogether } from "../src/components/seat-picker";
import { ServiceStatus } from "../src/components/service-status";
import { WaitSteps } from "../src/components/wait-steps";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  window.location.hash = "";
});

describe("Wait steps", () => {
  const steps = [{ label: "Checking the tides" }, { label: "Finding your seats", note: "By the window" }, { label: "Holding them" }];
  it("marks what is done, what is being done and what is to come, and says so", () => {
    const { rerender } = render(<WaitSteps steps={steps} at={1} done="All set." />);
    expect(screen.getAllByRole("listitem").map((item) => item.dataset.state)).toEqual(["done", "now", "next"]);
    expect(screen.getByRole("status")).toHaveTextContent("Finding your seats, step 2 of 3");
    rerender(<WaitSteps steps={steps} at={3} done="All set." />);
    expect(screen.getByRole("status")).toHaveTextContent("All set.");
  });
  it("stops at the one that went wrong and offers to try again", async () => {
    const onRetry = vi.fn();
    render(<WaitSteps steps={steps} at={1} failed="They have gone." onRetry={onRetry} />);
    expect(screen.getAllByRole("listitem")[1]).toHaveAttribute("data-state", "failed");
    expect(screen.getByRole("status")).toHaveTextContent("Finding your seats: They have gone.");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("Page progress", () => {
  it("shows nothing for something quick", () => {
    vi.useFakeTimers();
    const { rerender } = render(<PageProgress active />);
    act(() => void vi.advanceTimersByTime(100));
    rerender(<PageProgress active={false} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
  it("only gives a number when it knows one", () => {
    vi.useFakeTimers();
    const { rerender } = render(<PageProgress active />);
    act(() => void vi.advanceTimersByTime(200));
    expect(screen.getByRole("progressbar", { name: "Loading" })).not.toHaveAttribute("aria-valuenow");
    rerender(<PageProgress active value={0.42} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "42");
    rerender(<PageProgress active={false} />);
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
});

describe("Load more", () => {
  it("waits for what it is given, ignores a second press, and stops at the end", async () => {
    let finish = () => {};
    const onMore = vi.fn(() => new Promise<void>((next) => (finish = next)));
    const { rerender } = render(<LoadMore shown={4} total={6} noun="walks" onMore={onMore} />);
    const button = screen.getByRole("button", { name: /Show me more/ });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(onMore).toHaveBeenCalledOnce();
    expect(screen.getByRole("img", { name: "Loading" })).toBeInTheDocument();
    await act(async () => finish());
    rerender(<LoadMore shown={6} total={6} noun="walks" onMore={onMore} />);
    expect(screen.getByRole("status")).toHaveTextContent("That is all 6 walks");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("says so when it fails, and can be tried again", async () => {
    const onMore = vi.fn().mockRejectedValueOnce(new Error("No signal")).mockResolvedValue(undefined);
    render(<LoadMore shown={4} total={6} onMore={onMore} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("alert")).toHaveTextContent("That did not load");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("only does it unasked as many times as it was told", async () => {
    const seen: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
    vi.stubGlobal("IntersectionObserver", class { constructor(call: (entries: { isIntersecting: boolean }[]) => void) { seen.push(call); } observe() {} disconnect() {} });
    const onMore = vi.fn().mockResolvedValue(undefined);
    render(<LoadMore shown={4} total={60} onMore={onMore} unasked={2} />);
    for (let at = 0; at < 4; at++) await act(async () => seen.at(-1)!([{ isIntersecting: true }]));
    expect(onMore).toHaveBeenCalledTimes(2);
  });
});

describe("Offer bar", () => {
  it("gives a date while it is far off, then days, then seconds, then goes", () => {
    vi.useFakeTimers({ now: new Date("2027-03-01T12:00:00Z") });
    render(<OfferBar text="A fifth off." ends="2027-03-31T12:00:00Z" />);
    expect(screen.getByText("Until 31 March")).toBeInTheDocument();
    expect(screen.queryByRole("timer")).toBeNull();
    const at = (when: string) => act(() => { vi.setSystemTime(new Date(when)); vi.advanceTimersByTime(1000); });
    at("2027-03-29T10:59:59Z");
    expect(screen.getByRole("timer")).toHaveAccessibleName("Ends in 2 days 1 hour");
    at("2027-03-31T11:58:29Z");
    expect(screen.getByRole("timer")).toHaveAccessibleName("Ends in 1 min 30 sec");
    at("2027-03-31T11:59:59Z");
    expect(screen.queryByText("A fifth off.")).toBeNull();
  });
  it("copies its code, and stays away once closed", async () => {
    const user = userEvent.setup();
    const offer = <OfferBar text="A fifth off." ends="2031-03-31T12:00:00Z" code="GULL20" storageKey="spring" />;
    const { unmount } = render(offer);
    await user.click(screen.getByRole("button", { name: "Copy the code GULL20" }));
    expect(await navigator.clipboard.readText()).toBe("GULL20");
    expect(await screen.findByText("GULL20 copied")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close this offer" }));
    unmount();
    render(offer);
    expect(screen.queryByText("A fifth off.")).toBeNull();
  });
});

describe("Service status", () => {
  it("names the one thing wrong, counts more than one, and says when all is well", () => {
    const { rerender } = render(<ServiceStatus lines={[{ name: "Great Orra", state: "good" }, { name: "North Holm", state: "late", note: "Fog." }]} />);
    const top = () => screen.getByRole("button");
    expect(top()).toHaveTextContent("North Holm: delayed");
    expect(top()).toHaveAttribute("aria-expanded", "false");
    rerender(<ServiceStatus lines={[{ name: "Great Orra", state: "off" }, { name: "North Holm", state: "late" }]} />);
    expect(top()).toHaveTextContent("2 of 2 have problems");
    rerender(<ServiceStatus lines={[{ name: "Great Orra", state: "good" }]} />);
    expect(top()).toHaveTextContent("Everything is running");
  });
  it("unfolds by itself when something is off, and says when it last looked", () => {
    vi.useFakeTimers({ now: new Date("2027-01-02T09:00:00Z") });
    render(<ServiceStatus updated="2027-01-02T08:48:00Z" lines={[{ name: "The Calf", state: "off", note: "Too much swell." }]} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button")).toHaveTextContent("Checked 12 minutes ago");
  });
});

describe("Month of events", () => {
  const events: EventEntry[] = [
    { title: "Folk weekend", start: "2031-05-09", end: "2031-05-11", href: "#folk" },
    { title: "Dawn trip", start: "2031-05-10T05:10", end: "2031-05-10T08:30", href: "#dawn" },
    { title: "Lamp room", start: "2031-05-23T22:00", end: "2031-05-24T00:30" },
    { title: "Seal count", start: "2031-05-30", end: "2031-06-02" },
  ];
  const day = (name: RegExp) => screen.queryByRole("button", { name });
  it("opens on what comes next and starts the week on the right day", () => {
    render(<MonthEvents events={events} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("May 2031");
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("Mon");
    // The first of May 2031 is a Thursday.
    expect(within(screen.getAllByRole("row")[1]!).getAllByRole("cell").findIndex((cell) => cell.textContent === "1")).toBe(3);
  });
  it("runs a long event across its days and keeps a late night to the night it began", () => {
    render(<MonthEvents events={events} />);
    expect(day(/^Friday,? 9 May: Folk weekend$/)).toBeInTheDocument();
    expect(day(/10 May: Folk weekend, Dawn trip$/)).toBeInTheDocument();
    expect(day(/24 May/)).toBeNull();
    const bars = day(/10 May/)!.querySelectorAll<HTMLElement>("i");
    expect(new Set(Array.from(bars, (bar) => bar.style.getPropertyValue("--lane"))).size).toBe(2);
  });
  it("shows one day when it is pressed, and everything when it is pressed again", async () => {
    render(<MonthEvents events={events} />);
    await userEvent.click(day(/10 May/)!);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "All of May" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });
  it("carries an event over into the next month, and stops where they stop", async () => {
    render(<MonthEvents events={events} />);
    expect(screen.getByRole("button", { name: "Earlier month" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(screen.getByRole("button", { name: "Later month" }));
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("June 2031");
    expect(day(/1 June: Seal count/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Later month" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("Seat picker", () => {
  const rows = [{ name: "A", seats: "aa bb aa" }, { name: "B", seats: "aa bb aa" }, { name: "C", seats: "ww bbb a" }];
  const kinds = { a: { label: "Window", price: 18 }, b: { label: "Middle", price: 14 }, w: { label: "Wheelchair space", price: 14, access: true } };
  const seat = (name: RegExp) => screen.getByRole("button", { name });
  it("finds the best ones together, and never across a gap", () => {
    expect(seatsTogether(rows, 2, () => true)).toEqual(["A3", "A4"]);
    expect(seatsTogether(rows, 2, (id) => id !== "A3")).toEqual(["B3", "B4"]);
    expect(seatsTogether(rows, 3, () => true)).toEqual(["C3", "C4", "C5"]);
    expect(seatsTogether(rows, 4, () => true)).toEqual([]);
  });
  it("adds up, keeps them in order, and refuses a seat that has gone", async () => {
    render(<SeatPicker rows={rows} kinds={kinds} taken={["A1"]} max={2} />);
    await userEvent.click(seat(/^B3/));
    await userEvent.click(seat(/^A2/));
    expect(screen.getByText("A2 and B3")).toBeInTheDocument();
    expect(screen.getByText("£32")).toBeInTheDocument();
    expect(seat(/^A1, Window, taken/)).not.toHaveAttribute("aria-pressed");
    await userEvent.click(seat(/^B4/));
    expect(screen.getByRole("status")).toHaveTextContent("2 is the most");
  });
  it("does not offer a wheelchair space to somebody who did not ask for one", async () => {
    render(<SeatPicker rows={[{ name: "A", seats: "ww" }]} kinds={kinds} />);
    await userEvent.click(screen.getByRole("button", { name: "Find 2 together" }));
    expect(screen.getByRole("status")).toHaveTextContent("There are not 2 together");
    await userEvent.click(seat(/^A1, Wheelchair space/));
    expect(seat(/^A1/)).toHaveAttribute("aria-pressed", "true");
  });
  it("moves with the arrow keys, over the gaps and from row to row", () => {
    render(<SeatPicker rows={rows} kinds={kinds} />);
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    seat(/^A2/).focus();
    press("ArrowRight");
    expect(seat(/^A3/)).toHaveFocus();
    press("ArrowDown");
    expect(seat(/^B3/)).toHaveFocus();
    press("End");
    expect(seat(/^B6/)).toHaveFocus();
    expect(seat(/^B6/)).toHaveAttribute("tabindex", "0");
  });
  it("books once, and says so if it did not work", async () => {
    const onBook = vi.fn().mockRejectedValueOnce(new Error("Gone")).mockResolvedValue(undefined);
    render(<SeatPicker rows={rows} kinds={kinds} onBook={onBook} />);
    await userEvent.click(screen.getByRole("button", { name: "Find 2 together" }));
    await userEvent.click(screen.getByRole("button", { name: "Book these" }));
    expect(screen.getByRole("status")).toHaveTextContent("Nothing has been booked");
    await userEvent.click(screen.getByRole("button", { name: "Book these" }));
    expect(screen.getByRole("status")).toHaveTextContent("A3 and A4 are yours.");
    await userEvent.click(screen.getByRole("button", { name: "Booked" }));
    expect(onBook).toHaveBeenCalledTimes(2);
    expect(onBook).toHaveBeenLastCalledWith(["A3", "A4"], 28);
  });
  it("lets go of a seat somebody else has just taken", async () => {
    const { rerender } = render(<SeatPicker rows={rows} kinds={kinds} />);
    await userEvent.click(seat(/^A3/));
    await userEvent.click(seat(/^A4/));
    rerender(<SeatPicker rows={rows} kinds={kinds} taken={["A3"]} />);
    expect(screen.getByText("A4")).toBeInTheDocument();
    expect(screen.getByText("£14", { selector: "b" })).toBeInTheDocument();
  });
});

describe("Read aloud", () => {
  const voice = () => {
    const spoken: { text: string; rate: number; onend?: () => void; onerror?: (event: { error: string }) => void }[] = [];
    vi.stubGlobal("SpeechSynthesisUtterance", class { rate = 1; constructor(public text: string) {} });
    vi.stubGlobal("speechSynthesis", { speak: (words: (typeof spoken)[number]) => spoken.push(words), cancel: vi.fn(), getVoices: () => [] });
    return spoken;
  };
  const paragraphs = ["Nobody counted them. Then somebody did.", "There were four."];
  it("splits into sentences that join back up exactly", () => {
    const text = "“Is it far?” she asked. It was 3.5 miles. He shrugged…  Off they went!";
    expect(sentences(text).join("")).toBe(text);
    expect(sentences(paragraphs[0]!)).toHaveLength(2);
  });
  it("reads one sentence after another and marks the one it is on", async () => {
    const spoken = voice();
    const { container } = render(<ReadAloud title="Seals" paragraphs={paragraphs} />);
    await userEvent.click(screen.getByRole("button", { name: "Listen" }));
    expect(spoken.map((words) => words.text)).toEqual(["Seals"]);
    act(() => spoken.at(-1)!.onend!());
    expect(spoken.at(-1)!.text).toBe("Nobody counted them.");
    expect(container.querySelector("[data-on]")).toHaveTextContent("Nobody counted them.");
    fireEvent.click(screen.getByText("There were four."));
    act(() => spoken.at(-1)!.onend!());
    expect(container.querySelector("[data-on]")).toBeNull();
    expect(screen.getByRole("button", { name: "Listen" })).toBeInTheDocument();
  });
  it("carries on from where it was paused, and a stopped sentence does not start the next", async () => {
    const spoken = voice();
    render(<ReadAloud paragraphs={paragraphs} />);
    await userEvent.click(screen.getByRole("button", { name: "Listen" }));
    act(() => spoken[0]!.onend!());
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => spoken[1]!.onend!());
    expect(spoken).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Carry on" }));
    expect(spoken[2]!.text).toBe("Then somebody did.");
    await userEvent.click(screen.getByRole("button", { name: "Speed, 1 times" }));
    expect(spoken.at(-1)).toMatchObject({ text: "Then somebody did.", rate: 1.25 });
  });
  it("simply shows the words where nothing can read them", () => {
    render(<ReadAloud paragraphs={paragraphs} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("There were four.")).toBeInTheDocument();
  });
});

describe("Archive", () => {
  const posts = [
    { title: "The winter of soup", href: "#1", date: "2027-02-18", topic: "Stories", minutes: 7 },
    { title: "Three walks that end at a café", href: "#2", date: "2025-10-08", topic: "Guides" },
    { title: "How to pack", href: "#3", date: "2025-09-04", topic: "Guides" },
  ];
  it("groups by year and finds a word without its accent", async () => {
    render(<Archive posts={posts} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((year) => year.textContent)).toEqual(["2027", "2025"]);
    await userEvent.type(screen.getByRole("searchbox"), "CAFE");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText("café").tagName).toBe("MARK");
    expect(screen.getByRole("status")).toHaveTextContent("1 found");
  });
  it("counts each topic as you type, and gives a way back from nothing", async () => {
    render(<Archive posts={posts} />);
    expect(screen.getByRole("button", { name: /Guides/ })).toHaveTextContent("Guides2");
    await userEvent.click(screen.getByRole("button", { name: /Guides/ }));
    await userEvent.type(screen.getByRole("searchbox"), "soup");
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Show everything" }));
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
});

describe("Question pane", () => {
  const groups = [{ title: "Before", items: [{ question: "How early?", answer: "Ten minutes.\n\nThe ramp goes up." }] }, { title: "On board", items: [{ question: "Is there a café?", answer: "All day." }] }];
  const ask = (name: string) => screen.getByRole("button", { name });
  it("turns a question into an address", () => {
    expect(questionId("Is there a café?")).toBe("is-there-a-cafe");
    expect(questionId("  Où est l’île ? ")).toBe("ou-est-l-ile");
  });
  it("opens the first, then whichever is pressed, one at a time", async () => {
    render(<FaqPane groups={groups} />);
    expect(ask("How early?")).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(ask("Is there a café?"));
    expect(ask("How early?")).toHaveAttribute("aria-expanded", "false");
    expect(ask("Is there a café?")).toHaveAttribute("aria-expanded", "true");
  });
  it("opens the one in the address, and is not upset by a strange one", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    window.location.hash = "is-there-a-cafe";
    render(<FaqPane groups={groups} />);
    expect(ask("Is there a café?")).toHaveAttribute("aria-expanded", "true");
    window.location.hash = "how-early";
    await waitFor(() => expect(ask("How early?")).toHaveAttribute("aria-expanded", "true"));
    window.location.hash = "50%-off";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(ask("How early?")).toHaveAttribute("aria-expanded", "true");
  });
  it("copies a link to one answer", async () => {
    const user = userEvent.setup();
    render(<FaqPane groups={groups} />);
    await user.click(screen.getAllByRole("button", { name: "Copy a link to this" })[0]!);
    expect(await navigator.clipboard.readText()).toMatch(/#how-early$/);
  });
});

describe("Was it helpful", () => {
  it("takes one press for yes and remembers it", async () => {
    const onAnswer = vi.fn();
    const { unmount } = render(<Helpful storageKey="page" onAnswer={onAnswer} />);
    await userEvent.click(screen.getByRole("button", { name: "Yes" }));
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ helpful: true });
    unmount();
    render(<Helpful storageKey="page" />);
    expect(screen.queryByRole("button", { name: "Yes" })).toBeNull();
  });
  it("asks why after no, and sends what they say", async () => {
    const onAnswer = vi.fn();
    render(<Helpful onAnswer={onAnswer} />);
    await userEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onAnswer).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("radio", { name: "It is out of date" }));
    await userEvent.type(screen.getByRole("textbox"), "The pier moved.");
    await userEvent.click(screen.getByRole("button", { name: "Send it" }));
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ helpful: false, reason: "It is out of date", note: "The pier moved." });
    expect(screen.getByRole("status")).toHaveTextContent("Thank you");
  });
});
