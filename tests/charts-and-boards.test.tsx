import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityFeed } from "../src/components/activity-feed";
import { BarChart } from "../src/components/bar-chart";
import { Board, type BoardCard } from "../src/components/board";
import { CalendarHeat } from "../src/components/calendar-heat";
import { chartColour, chartFigures, chartScale } from "../src/components/chart";
import { Goal } from "../src/components/goal";
import { LineChart } from "../src/components/line-chart";
import { ShareBar } from "../src/components/share-bar";
import { Sparkline } from "../src/components/sparkline";
import { StatCard } from "../src/components/stat-card";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Chart sums", () => {
  it("puts round numbers up the side", () => {
    expect(chartScale(0, 5610).marks).toEqual([0, 2000, 4000, 6000]);
    expect(chartScale(0, 0.3).marks).toEqual([0, 0.1, 0.2, 0.3]);
    expect(chartScale(-12, 30).marks).toEqual([-20, 0, 20, 40]);
    expect(chartScale(7, 7).marks.length).toBeGreaterThan(1);
  });

  it("always covers the lowest and the highest", () => {
    for (const [low, high] of [[0, 1], [3, 97], [0, 123456], [-5, -1], [0.02, 0.09]] as const) {
      const { from, to, place } = chartScale(low, high);
      expect(from).toBeLessThanOrEqual(low);
      expect(to).toBeGreaterThanOrEqual(high);
      expect(place(to)).toBe(0);
      expect(place(from)).toBe(100);
    }
  });

  it("has five colours and never goes round again", () => {
    expect(new Set([0, 1, 2, 3, 4].map(chartColour)).size).toBe(5);
    expect(chartColour(5)).toBe(chartColour(9));
    expect(chartColour(5)).not.toBe(chartColour(0));
  });

  it("shortens only the big numbers", () => {
    const { full, side } = chartFigures("en-GB", { style: "currency", currency: "GBP" });
    expect(full(1200)).toBe("£1,200.00");
    expect(side(1000, 6000)).toBe("£1,000");
    expect(side(20000, 60000)).toMatch(/^£20k$/i);
  });
});

describe("Line chart", () => {
  const draw = (props = {}) => render(<LineChart title="Passengers" labels={["Jan", "Feb", "Mar"]} series={[{ name: "This year", values: [10, null, 30] }, { name: "Last year", values: [5, 15, 25] }]} {...props} />);

  it("reads out a month at a time from the keyboard", () => {
    draw();
    const plot = screen.getByRole("slider", { name: "Passengers" });
    fireEvent.keyDown(plot, { key: "Home" });
    fireEvent.keyDown(plot, { key: "Home" });
    expect(plot).toHaveAttribute("aria-valuetext", "Jan. This year 10, Last year 5");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot).toHaveAttribute("aria-valuetext", "Feb. This year No figure, Last year 15");
    fireEvent.keyDown(plot, { key: "End" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(plot).toHaveAttribute("aria-valuenow", "3");
  });

  it("leaves a gap where there is no figure", () => {
    const { container } = draw();
    expect([...container.querySelectorAll("path")]).toHaveLength(3);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("has every figure in the table", async () => {
    draw({ target: { label: "Break even", value: 12 } });
    expect(screen.getByText("Break even 12")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Table" }));
    expect(screen.getByRole("row", { name: "Feb No figure 15" })).toBeInTheDocument();
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("copes with one point and with none", () => {
    expect(render(<LineChart title="One" labels={["Jan"]} series={[{ name: "A", values: [4] }]} />).container.innerHTML).not.toMatch(/NaN|Infinity/);
    expect(render(<LineChart title="None" labels={[]} series={[]} />).container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("waits to draw when it is further down the page", () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 5000 } as DOMRect);
    expect(draw().container.querySelector("figure")).toHaveAttribute("data-wait");
  });
});

describe("Bar chart", () => {
  it("prints one number, the one that matters", () => {
    const { container, rerender } = render(<BarChart title="Tickets" labels={["Mon", "Sat"]} series={[{ name: "Tickets", values: [12, 48] }]} />);
    expect([...container.querySelectorAll(".nv-bars-cap")].map((cap) => cap.textContent)).toEqual(["48"]);
    rerender(<BarChart title="Tickets" highlight="Mon" labels={["Mon", "Sat"]} series={[{ name: "Tickets", values: [12, 48] }]} />);
    expect([...container.querySelectorAll(".nv-bars-cap")].map((cap) => cap.textContent)).toEqual(["12"]);
  });

  it("adds up what is piled together", async () => {
    render(<BarChart stacked title="Tickets" labels={["Mon"]} series={[{ name: "Adults", values: [30] }, { name: "Children", values: [12] }]} />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Mon. Adults 30, Children 12, in total 42");
    await userEvent.click(screen.getByRole("button", { name: "Table" }));
    expect(screen.getByRole("row", { name: "Mon 30 12 42" })).toBeInTheDocument();
  });

  it("writes every value beside rows", () => {
    render(<BarChart layout="rows" title="Where" labels={["Orra", "Holm"]} series={[{ name: "People", values: [5210, 0] }]} />);
    expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["Orra5,210", "Holm0"]);
  });
});

describe("Small figures", () => {
  it("works out the change and whether it is good news", () => {
    const { container, rerender } = render(<StatCard label="Takings" value={110} was={100} versus="May" />);
    expect(container).toHaveTextContent("+10% on May");
    expect(container.querySelector("[data-good]")).not.toBeNull();
    rerender(<StatCard label="Wait" value={110} was={100} lowerIsBetter />);
    expect(container.querySelector("[data-bad]")).not.toBeNull();
    rerender(<StatCard label="Same" value={100} was={100} versus="May" />);
    expect(container).toHaveTextContent("No change since May");
    expect(container.querySelector("[data-good], [data-bad]")).toBeNull();
    rerender(<StatCard label="First" value={3} was={0} />);
    expect(container).toHaveTextContent("Up on last time");
  });

  it("draws a level line when nothing changed", () => {
    const { container } = render(<Sparkline values={[4, 4, 4]} label="Level" />);
    expect(container.querySelector("path")!.getAttribute("d")).toBe("M0.00 50.00L50.00 50.00L100.00 50.00");
    expect(screen.getByRole("img", { name: "Level" })).toBeInTheDocument();
  });

  it("adds the small pieces together after five", () => {
    render(<ShareBar title="Money" otherLabel="The rest" parts={[40, 20, 10, 10, 10, 6, 4, 0].map((value, index) => ({ label: `Part ${index}`, value }))} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    expect(rows[5]).toHaveTextContent("The rest10 10%");
  });

  it("raises the water to the right height, and past the line if need be", () => {
    const { container, rerender } = render(<Goal title="Engine" value={50} target={100} milestones={[{ at: 25, label: "Propeller" }]} />);
    const meter = screen.getByRole("meter", { name: "Engine" });
    expect(meter).toHaveAttribute("aria-valuetext", "50 of 100");
    expect(screen.getAllByRole("img", { name: "Reached" })).toHaveLength(1);
    rerender(<Goal title="Engine" value={150} target={100} />);
    const level = (name: string) => parseFloat((container.querySelector(name) as HTMLElement).style.getPropertyValue(name === "li" ? "--at" : "--level"));
    expect(level(".nv-goal-gauge")).toBeGreaterThan(level("li"));
    expect(level(".nv-goal-gauge")).toBeLessThanOrEqual(100);
  });
});

describe("Calendar heat", () => {
  it("moves by days and weeks", () => {
    render(<CalendarHeat title="Bookings" unit={["booking", "bookings"]} weeks={4} until="2027-06-16" days={[{ date: "2027-06-16", value: 1 }, { date: "2027-06-09", value: 12 }]} />);
    const grid = screen.getByRole("slider");
    expect(grid).toHaveAttribute("aria-valuetext", expect.stringMatching(/^Wednesday,? 16 June 2027\. 1 booking$/));
    fireEvent.keyDown(grid, { key: "End" });
    fireEvent.keyDown(grid, { key: "ArrowLeft" });
    expect(grid).toHaveAttribute("aria-valuetext", expect.stringMatching(/^Wednesday,? 9 June 2027\. 12 bookings$/));
    fireEvent.keyDown(grid, { key: "ArrowUp" });
    expect(grid).toHaveAttribute("aria-valuetext", expect.stringMatching(/^Tuesday,? 8 June 2027\. 0 bookings$/));
  });

  it("starts each column on a Monday", () => {
    const { container } = render(<CalendarHeat title="Bookings" weeks={4} until="2027-06-16" days={[]} />);
    expect(container.querySelectorAll(".nv-heat-days i")).toHaveLength(3 * 7 + 3);
  });
});

describe("Activity feed", () => {
  it("puts the newest first and gathers days together", () => {
    vi.useFakeTimers({ now: new Date("2027-06-14T12:00:00") });
    const at = (text: string) => new Date(text).toISOString();
    render(<ActivityFeed entries={[{ id: "1", who: "Tom Okafor", did: "slept", at: at("2027-06-13T09:00:00") }, { id: "2", who: "Bea Lindqvist", did: "sailed", at: at("2027-06-14T11:48:00") }, { id: "3", who: "Wen Li", did: "left", at: at("2027-06-10T09:00:00") }]} />);
    expect(screen.getAllByRole("heading").map((heading) => heading.textContent)).toEqual(["Today", "Yesterday", "Thursday 10 June"]);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Bea Lindqvist sailed12 minutes ago");
  });

  it("shows the rest when asked", async () => {
    render(<ActivityFeed show={2} entries={Array.from({ length: 3 }, (_, index) => ({ id: String(index), who: "Tom", did: `did ${index}`, at: `2027-06-1${index}T09:00:00Z` }))} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("Board", () => {
  const columns = [{ id: "todo", title: "To do" }, { id: "doing", title: "Doing", limit: 1 }];
  const cards: BoardCard[] = [{ id: "a", column: "todo", title: "Paint" }, { id: "b", column: "todo", title: "Splice" }, { id: "c", column: "doing", title: "Scrape" }];
  const inside = (name: string) => within(screen.getByRole("region", { name })).queryAllByRole("button", { name: /^Move (?!left|right|up|down)/ }).map((button) => button.getAttribute("aria-label")!.slice(5));

  it("moves a card with the keyboard and hands over the new order", async () => {
    const onChange = vi.fn();
    render(<Board columns={columns} cards={cards} onChange={onChange} />);
    act(() => screen.getByRole("button", { name: "Move Paint" }).focus());
    await userEvent.keyboard("{Enter}{ArrowRight}");
    expect(inside("Doing")).toEqual(["Paint", "Scrape"]);
    expect(screen.getByRole("button", { name: "Move Paint" })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(inside("Doing")).toEqual(["Scrape", "Paint"]);
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange.mock.calls[0]![0].map((card: BoardCard) => `${card.id}${card.column}`)).toEqual(["btodo", "cdoing", "adoing"]);
    expect(screen.getByRole("status")).toHaveTextContent("Put down Paint. Doing, 2 of 2");
    expect(screen.getByText("2 of 1")).toHaveAttribute("data-over");
  });

  it("puts it back with Escape", async () => {
    const onChange = vi.fn();
    render(<Board columns={columns} cards={cards} onChange={onChange} />);
    act(() => screen.getByRole("button", { name: "Move Splice" }).focus());
    await userEvent.keyboard("{Enter}{ArrowUp}{ArrowRight}{Escape}");
    expect(inside("To do")).toEqual(["Paint", "Splice"]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("can be used with taps alone", async () => {
    render(<Board columns={columns} cards={cards} />);
    await userEvent.click(screen.getByRole("button", { name: "Move Paint" }));
    expect(screen.getByRole("button", { name: "Move left" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Move down" }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(inside("To do")).toEqual(["Splice", "Paint"]);
  });

  it("keeps moves when the same cards are written out again", async () => {
    const { rerender } = render(<Board columns={columns} cards={cards} />);
    await userEvent.click(screen.getByRole("button", { name: "Move Paint" }));
    await userEvent.click(screen.getByRole("button", { name: "Move right" }));
    rerender(<Board columns={columns} cards={cards.map((card) => ({ ...card }))} />);
    expect(inside("Doing")).toEqual(["Paint", "Scrape"]);
  });
});
