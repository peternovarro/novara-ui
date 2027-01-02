import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Article } from "../src/components/article";
import { BasketButton, BasketProvider, useBasket } from "../src/components/basket";
import { Countdown } from "../src/components/countdown";
import { Enquiry } from "../src/components/enquiry";
import { Estimate } from "../src/components/estimate";
import { EventList } from "../src/components/event-list";
import { Product } from "../src/components/product";

beforeEach(() => localStorage.clear());
afterEach(() => void vi.useRealTimers());

describe("Estimate", () => {
  const questions = [
    { label: "Where?", choices: [{ label: "Near", price: 0 }, { label: "Far", price: 90 }] },
    { label: "How many?", amount: { unit: "people", price: 12, min: 2, max: 10, start: 5 } },
    { label: "Extras", many: true, choices: [{ label: "Lunch", price: 40 }, { label: "Guide", price: 70 }] },
  ];

  it("adds up what is chosen and shows every line", async () => {
    const onChange = vi.fn();
    render(<Estimate base={{ label: "Boat", price: 100 }} questions={questions} onChange={onChange} />);
    expect(screen.getByRole("status")).toHaveTextContent("£160");
    await userEvent.click(screen.getByLabelText(/Far/));
    await userEvent.click(screen.getByLabelText(/Lunch/));
    await userEvent.click(screen.getByLabelText(/Guide/));
    await userEvent.click(screen.getByLabelText(/Lunch/));
    fireEvent.change(screen.getByRole("slider"), { target: { value: "10" } });
    // 100 + 90 + 70 + 10 × 12
    expect(screen.getByRole("status")).toHaveTextContent("£380");
    expect(onChange).toHaveBeenLastCalledWith(380, [{ label: "Boat", price: 100 }, { label: "Far", price: 90 }, { label: "10 people", price: 120 }, { label: "Guide", price: 70 }]);
  });

  it("gives a range when the price is uncertain, and writes the sum into an email", () => {
    render(<Estimate base={{ label: "Boat", price: 100 }} questions={questions} spread={0.1} cta={{ label: "Send", href: "mailto:a@example.com?subject=Boat" }} />);
    expect(screen.getByRole("status")).toHaveTextContent("£145 to £175");
    const href = decodeURIComponent(screen.getByRole("link", { name: "Send" }).getAttribute("href")!);
    expect(href).toContain("subject=Boat&body=Boat: £100\nNear: £0\n5 people: £60");
    expect(href).toContain("Rough price: £145 to £175");
  });
});

describe("Enquiry", () => {
  const questions = [
    { name: "trip", question: "What is it?", choices: ["A day out", "A wedding"] },
    { name: "more", question: "Anything else?", kind: "long" as const, optional: true },
    { name: "email", question: "Where do we reply?", kind: "email" as const },
  ];

  it("walks through, checks, lets one answer be changed, then sends", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<Enquiry questions={questions} onSend={onSend} />);
    await userEvent.click(screen.getByRole("button", { name: "A wedding" }));
    await userEvent.click(await screen.findByRole("button", { name: "Skip" }));
    await userEvent.type(screen.getByLabelText("Where do we reply?"), "isla@{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("name@example.com");
    await userEvent.type(screen.getByLabelText("Where do we reply?"), "example.com{Enter}");
    expect(screen.getByRole("heading", { name: "Does this look right?" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Change: What is it?" }));
    await userEvent.click(screen.getByRole("button", { name: "A day out" }));
    // Straight back to the end, not through every question again.
    expect(await screen.findByRole("heading", { name: "Does this look right?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledWith({ trip: "A day out", email: "isla@example.com" });
    expect(await screen.findByText("Sent. Thank you.")).toBeInTheDocument();
  });

  it("with nowhere to send says so and keeps the answers", async () => {
    render(<Enquiry questions={questions.slice(0, 1)} />);
    await userEvent.click(screen.getByRole("button", { name: "A wedding" }));
    await userEvent.click(await screen.findByRole("button", { name: "Send" }));
    expect(screen.getByRole("alert")).toHaveTextContent("nothing was sent");
    expect(screen.getByText("A wedding")).toBeInTheDocument();
  });

  it("does not take the focus when the page opens", () => {
    render(<Enquiry questions={questions} />);
    expect(document.body).toHaveFocus();
  });
});

describe("dates", () => {
  const events = [
    { title: "Winter supper", start: "2027-01-20T18:30", end: "2027-01-20T21:00", place: "The pier; deck 2" },
    { title: "Summer supper", start: "2027-07-20T18:30" },
    { title: "Folk weekend", start: "2027-08-06", end: "2027-08-08" },
  ];
  const ics = (name: string) => decodeURIComponent(screen.getByRole("link", { name: `Add ${name} to your calendar` }).getAttribute("href")!);

  it("writes calendar times that are right in winter and summer", () => {
    vi.useFakeTimers({ now: new Date("2027-01-02T00:00:00Z"), toFake: ["Date"] });
    render(<EventList events={events} timeZone="Europe/London" />);
    expect(ics("Winter supper")).toContain("DTSTART:20270120T183000Z");
    expect(ics("Winter supper")).toContain("LOCATION:The pier\\; deck 2");
    // Britain is an hour ahead in July, so half past six there is half past five in UTC.
    expect(ics("Summer supper")).toContain("DTSTART:20270720T173000Z");
    expect(ics("Summer supper")).toContain("DTEND:20270720T193000Z");
    // The last day of an all-day event is written as the morning after.
    expect(ics("Folk weekend")).toContain("DTSTART;VALUE=DATE:20270806\r\nDTEND;VALUE=DATE:20270809");
  });

  it("drops what is over, but not what is still going on", () => {
    vi.useFakeTimers({ now: new Date("2027-08-08T21:00:00Z"), toFake: ["Date"] });
    const { rerender } = render(<EventList events={events} />);
    expect(screen.queryByText("Summer supper")).toBeNull();
    expect(screen.getByText("Folk weekend")).toBeInTheDocument();
    vi.setSystemTime(new Date("2027-08-09T01:00:00Z"));
    rerender(<EventList key="later" events={events} empty="Nothing on." />);
    expect(screen.getByText("Nothing on.")).toBeInTheDocument();
  });

  it("counts down to the right moment and then says so", () => {
    vi.useFakeTimers({ now: new Date("2027-07-20T17:29:58Z") });
    const { container } = render(<Countdown to="2027-07-20T18:30" timeZone="Europe/London" done="Supper is on." />);
    expect([...container.querySelectorAll(".nv-count-row small")].map((unit) => unit.textContent)).toEqual(["days", "hours", "minutes", "seconds"]);
    expect(container.querySelector(".nv-count-row li:last-child .nv-count-number")).toHaveTextContent("02");
    act(() => void vi.advanceTimersByTime(3000));
    expect(screen.getByText("Supper is on.")).toBeInTheDocument();
  });
});

describe("shop", () => {
  const options = [{ label: "Size", choices: [{ label: "A5", soldOut: true }, { label: "A4" }, { label: "A3", extra: 14 }] }];

  it("starts on something in stock and adds the extra to the price", async () => {
    const onAdd = vi.fn();
    render(<Product name="Boat" price={32} images={[{ src: "/a.webp", alt: "A boat" }]} options={options} onAdd={onAdd} />);
    expect(screen.getByLabelText("A4")).toBeChecked();
    await userEvent.click(screen.getByLabelText("A3"));
    await userEvent.click(screen.getByRole("button", { name: "Add to basket" }));
    expect(onAdd).toHaveBeenCalledWith({ name: "Boat", price: 46, image: "/a.webp", choices: { Size: "A3" } });
    expect(await screen.findByText("It is in your basket.")).toBeInTheDocument();
  });

  function Shop({ onCheckout = vi.fn() }: { onCheckout?: () => void | Promise<void> }) {
    return <BasketProvider onCheckout={onCheckout} freeFrom={60}><Buttons /><BasketButton /></BasketProvider>;
  }
  function Buttons() {
    const { add } = useBasket();
    return <button onClick={() => add({ name: "Boat", detail: "A4", price: 32 })}>Add</button>;
  }

  it("counts the same thing once, remembers it, and lets it go", async () => {
    const first = render(<Shop />);
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    const basket = screen.getByRole("dialog", { name: "Your basket" });
    expect(within(basket).getByRole("status")).toHaveTextContent("£28 more for free delivery");
    await userEvent.click(screen.getByText("Add"));
    expect(within(basket).getByRole("status")).toHaveTextContent("Delivery is free");
    expect(within(basket).getAllByRole("listitem")).toHaveLength(1);
    first.unmount();

    render(<Shop />);
    await userEvent.click(await screen.findByRole("button", { name: "Basket, 2 items" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove Boat" }));
    expect(screen.getByText("Nothing in here yet.")).toBeInTheDocument();
    expect(localStorage.getItem("novara-basket")).toBe("[]");
  });

  it("keeps the basket when the checkout cannot be reached, and ignores a spoiled one", async () => {
    localStorage.setItem("novara-basket", JSON.stringify([{ id: "x", name: "Free boat", price: -5, count: 1 }, { id: "y", name: "Boat", price: 32, count: 2 }, null]));
    render(<Shop onCheckout={() => Promise.reject(new Error("offline"))} />);
    await userEvent.click(await screen.findByRole("button", { name: "Basket, 2 items" }));
    expect(screen.queryByText("Free boat")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Go to checkout" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your basket is safe");
    await waitFor(() => expect(screen.getByText("Boat")).toBeInTheDocument());
  });
});

describe("Article", () => {
  it("makes links and bold, and leaves anything unsafe as words", () => {
    const { container } = render(<Article title="Holm" body={[{ text: "See the [times](/times), **now**. [Bad](javascript:alert(1)) <img src=x onerror=alert(1)>" }]} />);
    expect(screen.getByRole("link", { name: "times" })).toHaveAttribute("href", "/times");
    expect(container.querySelector("strong")).toHaveTextContent("now");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(container.querySelector("img")).toBeNull();
  });

  it("gives two parts with the same name their own place in the contents", () => {
    render(<Article title="Holm" body={[{ heading: "Notes" }, { heading: "Notes" }, { heading: "End" }]} />);
    const targets = within(screen.getByRole("navigation", { hidden: true })).getAllByRole("link", { hidden: true }).map((link) => link.getAttribute("href")!.slice(1));
    expect(targets).toEqual(["notes", "notes-2", "end"]);
    expect(targets.every((id) => document.getElementById(id)?.tagName === "H3")).toBe(true);
  });
});
