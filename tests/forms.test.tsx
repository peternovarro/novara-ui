import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar, shiftDay, shiftMonth } from "../src/components/calendar";
import { Combobox } from "../src/components/combobox";
import { DatePicker, readDay } from "../src/components/date-picker";
import { DateRange } from "../src/components/date-range";
import { InlineEdit } from "../src/components/inline-edit";
import { PasswordField, passwordStrength } from "../src/components/password-field";
import { Popover } from "../src/components/popover";
import { Segmented } from "../src/components/segmented";
import { Signature, type SignatureValue } from "../src/components/signature";
import { Slider } from "../src/components/slider";
import { Swatches } from "../src/components/swatches";
import { TagsInput } from "../src/components/tags-input";

const TODAY = "2027-06-14";
beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"], now: new Date(2027, 5, 14, 12) }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const day = (name: string) => screen.getByRole("button", { name: new RegExp(`\\b${name} 2027`) });

describe("Days", () => {
  it("moves through months and clock changes without losing one", () => {
    expect(shiftDay("2027-03-27", 1)).toBe("2027-03-28");
    expect(shiftDay("2027-03-28", 1)).toBe("2027-03-29");
    expect(shiftDay("2027-10-31", 1)).toBe("2027-11-01");
    expect(shiftMonth("2027-01-31", 1)).toBe("2027-02-28");
    expect(shiftMonth("2028-02-29", -12)).toBe("2027-02-28");
    expect(shiftMonth("2027-12-15", 1)).toBe("2028-01-15");
  });

  it("reads dates the way people write them", () => {
    for (const text of ["14/6/2027", "14.6.27", "14-06-2027", "14 June 2027", "june 14, 2027", "Mon 14 June 2027", "14th jun 27", "2027-06-14", "14062027", "today", " TODAY "]) expect(readDay(text, TODAY), text).toBe(TODAY);
    expect(readDay("tomorrow", TODAY)).toBe("2027-06-15");
    expect(readDay("1 March", TODAY)).toBe("2028-03-01");
    expect(readDay("1 March", TODAY, { max: TODAY })).toBe("2027-03-01");
    expect(readDay("20 June", TODAY, { max: TODAY })).toBe("2026-06-20");
    expect(readDay("3/4/84", TODAY)).toBe("1984-04-03");
    expect(readDay("7/6/2027", TODAY, { locale: "en-US" })).toBe("2027-07-06");
    expect(readDay("14 juin", TODAY, { locale: "fr-FR" })).toBe(TODAY);
    expect(readDay("1 août 2027", TODAY, { locale: "fr-FR" })).toBe("2027-08-01");
  });

  it("does not guess at what is not a date", () => {
    for (const text of ["", "soup", "31/2/2027", "30 February", "14", "99/99/9999", "june 2027", "14 smarch", "1/2/3/4", "2027-13-01"]) expect(readDay(text, TODAY), text).toBeNull();
  });
});

describe("Calendar", () => {
  it("draws nothing on the server that could be wrong for the visitor", () => {
    expect(renderToString(<Calendar />)).not.toContain("data-day");
  });

  it("puts the days under the right weekday", () => {
    render(<Calendar />);
    const cells = within(screen.getByRole("grid", { name: "June 2027" })).getAllByRole("gridcell");
    // 1 June 2027 is a Tuesday, in the second column of a week that starts on Monday.
    expect(cells[0]).toBeEmptyDOMElement();
    expect(cells[1]).toHaveTextContent("1");
    expect(day("14 June")).toHaveAttribute("aria-current", "date");
  });

  it("walks about with the keyboard and turns the page", () => {
    const onValueChange = vi.fn();
    render(<Calendar onValueChange={onValueChange} />);
    day("14 June").focus();
    const press = (key: string, more = {}) => fireEvent.keyDown(document.activeElement!, { key, ...more });
    press("ArrowRight");
    expect(day("15 June")).toHaveFocus();
    press("End");
    expect(day("20 June")).toHaveFocus();
    press("PageDown");
    expect(screen.getByRole("grid", { name: "July 2027" })).toBeInTheDocument();
    expect(day("20 July")).toHaveFocus();
    press("PageUp", { shiftKey: true });
    expect(document.activeElement).toHaveAttribute("data-day", "2026-07-20");
    fireEvent.click(document.activeElement!);
    expect(onValueChange).toHaveBeenCalledWith("2026-07-20");
  });

  it("keeps to its limits and refuses days that are taken", () => {
    const onValueChange = vi.fn();
    render(<Calendar min="today" max="2027-07-10" isFree={(date) => date !== "2027-06-16"} onValueChange={onValueChange} />);
    fireEvent.click(day("13 June"));
    fireEvent.click(day("16 June"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Earlier, May 2027" })).toHaveAttribute("aria-disabled", "true");
    day("14 June").focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(day("14 June")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Later, July 2027" }));
    fireEvent.click(day("11 July"));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(day("10 July"));
    expect(onValueChange).toHaveBeenCalledWith("2027-07-10");
  });

  it("jumps to a year and swipes to a month", () => {
    const { container } = render(<Calendar max="today" />);
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "1984" } });
    expect(screen.getByRole("grid", { name: "June 1984" })).toBeInTheDocument();
    const root = container.querySelector(".nv-cal")!;
    fireEvent.pointerDown(root, { pointerType: "touch", clientX: 200, clientY: 50 });
    fireEvent.pointerUp(root, { pointerType: "touch", clientX: 100, clientY: 60 });
    expect(screen.getByRole("grid", { name: "July 1984" })).toBeInTheDocument();
  });
});

describe("Date picker", () => {
  it("reads what was typed and sends it as a plain date", () => {
    const onValueChange = vi.fn();
    const { container } = render(<DatePicker id="d" name="when" label="When" onValueChange={onValueChange} />);
    const box = screen.getByLabelText("When");
    fireEvent.change(box, { target: { value: "21 june" } });
    fireEvent.blur(box);
    expect(onValueChange).toHaveBeenCalledWith("2027-06-21");
    expect(box).toHaveDisplayValue(/^Mon,? 21 June 2027$/);
    expect(container.querySelector('input[name="when"]')).toHaveValue("2027-06-21");
    fireEvent.change(box, { target: { value: "" } });
    fireEvent.blur(box);
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("says what is wrong and keeps the words", () => {
    render(<DatePicker id="d" label="When" min="today" isFree={(date) => date !== "2027-06-20"} />);
    const box = screen.getByLabelText("When");
    const type = (value: string) => {
      fireEvent.change(box, { target: { value } });
      fireEvent.blur(box);
    };
    type("whenever");
    expect(screen.getByRole("alert")).toHaveTextContent("does not look like a date. Try 14 June 2027");
    expect(box).toHaveValue("whenever");
    expect(box).toHaveAttribute("aria-invalid", "true");
    type("1/6/2027");
    expect(screen.getByRole("alert")).toHaveTextContent(/Choose Mon,? 14 June 2027 or later\./);
    type("20/6/2027");
    expect(screen.getByRole("alert")).toHaveTextContent("is not available");
    type("22/6/2027");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("picks from the calendar and gives focus back", () => {
    render(<DatePicker id="d" label="When" quick={[{ label: "In a week", in: 7 }]} />);
    const box = screen.getByLabelText("When");
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(screen.getByRole("dialog", { name: "When" })).toBeInTheDocument();
    expect(day("14 June")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    fireEvent.click(document.activeElement!);
    expect(box).toHaveDisplayValue(/^Mon,? 21 June 2027$/);
    expect(box).toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(box);
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Date range", () => {
  const draw = (props = {}) => {
    const onValueChange = vi.fn();
    render(<DateRange legend="Stay" onValueChange={onValueChange} {...props} />);
    fireEvent.click(screen.getByRole("button", { name: /Arrive/ }));
    return onValueChange;
  };

  it("takes an arrival and a departure", () => {
    const onValueChange = draw({ summary: (_from: string, _to: string, count: number) => `£${count * 80}` });
    fireEvent.click(day("18 June"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText("Leave: choose the last day.")).toBeInTheDocument();
    fireEvent.click(day("21 June"));
    expect(onValueChange).toHaveBeenCalledWith(["2027-06-18", "2027-06-21"]);
    expect(screen.getByText("£240")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Leave/ })).toHaveTextContent(/Mon,? 21 Jun/);
  });

  it("will not go across a night that is taken, but will leave on that day", () => {
    const onValueChange = draw({ isFree: (night: string) => night !== "2027-06-20" });
    expect(day("20 June")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(day("18 June"));
    expect(day("20 June")).not.toHaveAttribute("aria-disabled");
    fireEvent.click(day("22 June"));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(day("24 June"));
    expect(onValueChange).toHaveBeenCalledWith(["2027-06-22", "2027-06-24"]);
  });

  it("keeps to the shortest stay and starts again from an earlier day", () => {
    const onValueChange = draw({ shortest: 3 });
    fireEvent.click(day("18 June"));
    expect(day("20 June")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(day("15 June"));
    fireEvent.click(day("18 June"));
    expect(onValueChange).toHaveBeenCalledWith(["2027-06-15", "2027-06-18"]);
  });

  it("counts days of hire, where one day is enough", () => {
    const onValueChange = draw({ inclusive: true, unit: ["day", "days"] });
    fireEvent.click(day("18 June"));
    fireEvent.click(day("18 June"));
    expect(onValueChange).toHaveBeenCalledWith(["2027-06-18", "2027-06-18"]);
    expect(screen.getAllByText(/1 day/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("Combobox", () => {
  const ports = [
    { value: "a", label: "North Holm", group: "Islands" },
    { value: "b", label: "Saint-Église", group: "Mainland" },
    { value: "c", label: "Holmside", group: "Mainland" },
    { value: "d", label: "Little Merrin", group: "Islands", disabled: true },
  ];
  const names = () => screen.getAllByRole("option").map((option) => option.textContent);

  it("finds by any part, without accents, best first", () => {
    render(<Combobox id="c" label="Port" options={ports} />);
    const box = screen.getByRole("combobox", { name: "Port" });
    fireEvent.change(box, { target: { value: "eglise" } });
    expect(names()).toEqual(["Saint-Église"]);
    fireEvent.change(box, { target: { value: "holm" } });
    expect(names()).toEqual(["Holmside", "North Holm"]);
    fireEvent.change(box, { target: { value: "mainland" } });
    expect(names()).toHaveLength(2);
    fireEvent.change(box, { target: { value: "zzz" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Nothing like that here.")).toBeInTheDocument();
  });

  it("chooses with the keyboard, skips what cannot be had and sends the value", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Combobox id="c" name="port" label="Port" options={ports} onValueChange={onValueChange} />);
    const box = screen.getByRole("combobox");
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(document.getElementById(box.getAttribute("aria-activedescendant")!)).toHaveTextContent("Saint-Église");
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(box).toHaveValue("Saint-Église");
    expect(container.querySelector('input[name="port"]')).toHaveValue("b");
    fireEvent.click(screen.getByRole("button", { name: "Clear Port" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("goes back to what it was when left half typed, and accepts a name in full", () => {
    render(<Combobox id="c" label="Port" options={ports} defaultValue="a" />);
    const box = screen.getByRole("combobox");
    fireEvent.change(box, { target: { value: "sai" } });
    fireEvent.blur(box);
    expect(box).toHaveValue("North Holm");
    fireEvent.change(box, { target: { value: "holmside" } });
    fireEvent.blur(box);
    expect(box).toHaveValue("Holmside");
  });

  it("offers to add something new", () => {
    const onCreate = vi.fn();
    render(<Combobox id="c" label="Port" options={ports} onCreate={onCreate} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Kellness " } });
    fireEvent.click(screen.getByRole("option", { name: "Add “Kellness”" }));
    expect(onCreate).toHaveBeenCalledWith("Kellness");
  });

  it("does not draw a list nobody could scroll", () => {
    render(<Combobox id="c" label="Port" options={Array.from({ length: 250 }, (_, at) => ({ value: String(at), label: `Berth ${at}` }))} />);
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option")).toHaveLength(100);
    expect(screen.getByText("150 more. Keep typing to find them.")).toBeInTheDocument();
  });
});

describe("Tags input", () => {
  it("adds with Enter and commas and splits a pasted list", async () => {
    const onValueChange = vi.fn();
    render(<TagsInput id="t" label="Guests" onValueChange={onValueChange} />);
    const box = screen.getByLabelText("Guests");
    await userEvent.type(box, "Bea{Enter}Tom,");
    expect(onValueChange).toHaveBeenLastCalledWith(["Bea", "Tom"]);
    await userEvent.click(box);
    await userEvent.paste("Ines, bea\nOla");
    expect(onValueChange).toHaveBeenLastCalledWith(["Bea", "Tom", "Ines", "Ola"]);
    expect(box).toHaveValue("");
  });

  it("keeps the ones that are wrong in the box and says why", () => {
    render(<TagsInput id="t" label="Guests" check={(tag) => (tag.includes("@") ? undefined : `${tag} is not an email address.`)} />);
    const box = screen.getByLabelText("Guests");
    fireEvent.change(box, { target: { value: "a@b.c, soup," } });
    expect(screen.getByRole("button", { name: "Remove a@b.c" })).toBeInTheDocument();
    expect(box).toHaveValue("soup");
    expect(screen.getByRole("alert")).toHaveTextContent("soup is not an email address.");
  });

  it("picks one out before removing it, and stops at the most", () => {
    const { container } = render(<TagsInput id="t" label="Guests" name="guest" most={2} defaultValue={["Bea", "Tom"]} suggestions={["Ola"]} />);
    const box = screen.getByLabelText("Guests");
    fireEvent.change(box, { target: { value: "Ola" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(screen.getByRole("alert")).toHaveTextContent("the most you can add, which is 2");
    fireEvent.change(box, { target: { value: "" } });
    fireEvent.keyDown(box, { key: "Backspace" });
    expect(screen.getByRole("button", { name: "Remove Tom" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Backspace" });
    expect([...container.querySelectorAll<HTMLInputElement>('input[name="guest"]')].map((input) => input.value)).toEqual(["Bea"]);
    fireEvent.click(screen.getByRole("button", { name: "Ola" }));
    expect(screen.getByRole("button", { name: "Remove Ola" })).toBeInTheDocument();
  });
});

describe("Password strength", () => {
  const score = (password: string, options = {}) => passwordStrength(password, options).score;

  it("is not fooled by the usual tricks", () => {
    expect(score("short")).toBe(0);
    for (const password of ["password123", "P4ssw0rd123!", "aaaaaaaaaaaa", "qwertyuiop12", "abcdefghijkl", "1234567890", "Liverpool2027"]) expect(score(password), password).toBeLessThan(3);
    for (const password of ["password123", "aaaaaaaaaaaa", "1234567890"]) expect(score(password), password).toBe(1);
  });

  it("likes length more than symbols", () => {
    expect(score("marmalade otter bicycle")).toBe(4);
    expect(score("harbourlantern")).toBe(3);
    expect(score("lantern-otter")).toBeGreaterThan(score("Abc123!!!!"));
  });

  it("will not have their own name in it", () => {
    const own = passwordStrength("lindqvist1962", { avoid: ["Bea Lindqvist"] });
    expect(own.score).toBeLessThan(3);
    expect(own.hint).toContain("your own name");
    expect(score("lindqvist1962 otter bicycle", { avoid: ["Bea Lindqvist"] })).toBeGreaterThan(2);
  });

  it("shows the password, the advice and the score", () => {
    const onStrength = vi.fn();
    render(<PasswordField id="p" label="Password" onStrength={onStrength} />);
    const box = screen.getByLabelText("Password");
    expect(box).toHaveAttribute("autocomplete", "new-password");
    fireEvent.change(box, { target: { value: "marmalade otter bicycle" } });
    expect(onStrength).toHaveBeenLastCalledWith(4);
    expect(screen.getByText("Strong.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(box).toHaveAttribute("type", "text");
  });

  it("leaves signing in alone", () => {
    render(<PasswordField id="p" label="Password" strength={false} />);
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.queryByText(/characters/)).not.toBeInTheDocument();
  });
});

describe("Slider", () => {
  const draw = (props = {}) => {
    const change = vi.fn();
    const commit = vi.fn();
    const { container } = render(<Slider label="Heat" min={0} max={100} step={5} defaultValue={20} onValueChange={change} onValueCommit={commit} {...props} />);
    const bar = container.querySelector<HTMLElement>(".nv-slider-bar")!;
    bar.getBoundingClientRect = () => ({ left: 0, width: 200, top: 0, height: 50, right: 200, bottom: 50, x: 0, y: 0, toJSON: () => "" });
    return { change, commit, bar, input: screen.getByRole("slider", { name: "Heat" }) };
  };
  const touch = { pointerType: "touch", pointerId: 1, button: 0 };

  it("goes straight to a tap", () => {
    const { bar, commit, input } = draw();
    fireEvent.pointerDown(bar, { ...touch, clientX: 100 });
    fireEvent.pointerUp(bar, { ...touch, clientX: 100 });
    expect(input).toHaveValue("50");
    expect(commit).toHaveBeenCalledWith(50);
  });

  it("moves along from where it was under a finger, and commits once", () => {
    const { bar, commit, input } = draw();
    fireEvent.pointerDown(bar, { ...touch, clientX: 150 });
    fireEvent.pointerMove(bar, { ...touch, clientX: 170 });
    fireEvent.pointerMove(bar, { ...touch, clientX: 190 });
    expect(input).toHaveValue("40");
    fireEvent.pointerUp(bar, { ...touch, clientX: 190 });
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith(40);
  });

  it("puts itself back when the page scrolls instead", () => {
    const { bar, commit, input } = draw();
    fireEvent.pointerDown(bar, { ...touch, clientX: 50 });
    fireEvent.pointerMove(bar, { ...touch, clientX: 90 });
    fireEvent.pointerCancel(bar, touch);
    expect(input).toHaveValue("20");
    expect(commit).not.toHaveBeenCalled();
  });

  it("does not leave crumbs behind decimals", () => {
    const { bar, input } = draw({ min: 0, max: 1, step: 0.1, defaultValue: 0 });
    fireEvent.pointerDown(bar, { ...touch, clientX: 60 });
    fireEvent.pointerUp(bar, { ...touch, clientX: 60 });
    expect(input).toHaveValue("0.3");
  });
});

describe("Segmented control and swatches", () => {
  it("is a set of radio buttons", () => {
    const onValueChange = vi.fn();
    render(<Segmented legend="Ticket" name="t" onValueChange={onValueChange} options={[{ value: "a", label: "Single" }, { value: "b", label: "Return" }]} />);
    expect(screen.getByRole("radio", { name: "Single" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Return" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("writes out the colour and refuses what is sold out", () => {
    render(<Swatches legend="Colour" options={[{ value: "a", label: "Moss", colour: "green", soldOut: true }, { value: "b", label: "Soot", colour: "black" }]} />);
    expect(screen.getByRole("radio", { name: "Soot" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Moss, sold out" })).toBeDisabled();
    expect(screen.getByText("Soot")).toBeInTheDocument();
  });
});

describe("Signature", () => {
  it("draws, undoes and clears", () => {
    let latest: SignatureValue | null | undefined;
    const { container } = render(<Signature label="Sign" name="sig" onValueChange={(value) => (latest = value)} />);
    const pad = container.querySelector(".nv-sign-pad")!;
    const stroke = (from: number) => {
      fireEvent.pointerDown(pad, { pointerId: 1, button: 0, clientX: from, clientY: 20 });
      for (let at = 1; at < 6; at++) fireEvent.pointerMove(pad, { pointerId: 1, clientX: from + at * 12, clientY: 20 + at * 5 });
      fireEvent.pointerUp(pad, { pointerId: 1 });
    };
    stroke(10);
    stroke(120);
    expect(latest).toMatchObject({ kind: "drawn", svg: expect.stringMatching(/^<svg xmlns[^>]+viewBox="0 0 800 \d+".*<path d="M[\d. ]+Q.*<\/svg>$/) });
    expect(container.querySelector<HTMLInputElement>('input[name="sig"]')!.value).toContain("<path");
    const both = (latest as { svg: string }).svg.length;
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect((latest as { svg: string }).svg.length).toBeLessThan(both);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(latest).toBeNull();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
  });

  it("can be typed by anyone who cannot draw", () => {
    const onValueChange = vi.fn();
    render(<Signature label="Sign" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Type it instead" }));
    const box = screen.getByRole("textbox", { name: "Sign, typed" });
    expect(box).toHaveFocus();
    fireEvent.change(box, { target: { value: "Bea Lindqvist " } });
    expect(onValueChange).toHaveBeenLastCalledWith({ kind: "typed", name: "Bea Lindqvist" });
  });
});

describe("Inline edit", () => {
  it("saves with Enter, puts it back with Escape and returns focus", async () => {
    const onSave = vi.fn();
    render(<InlineEdit label="Boat" defaultValue="Maud" onSave={onSave} />);
    fireEvent.click(screen.getByRole("button", { name: "Boat: Maud. Edit" }));
    const box = screen.getByRole("textbox", { name: "Boat" });
    expect(box).toHaveFocus();
    fireEvent.change(box, { target: { value: "Maude" } });
    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Boat: Maud. Edit" })).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Edit/ }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " Maude " } });
    await act(async () => void fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" }));
    expect(onSave).toHaveBeenCalledWith("Maude");
    expect(screen.getByRole("button", { name: "Boat: Maude. Edit" })).toHaveFocus();
  });

  it("keeps the words when saving fails", async () => {
    render(<InlineEdit label="Boat" defaultValue="Maud" onSave={() => Promise.reject(new Error("The office is shut."))} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Titanic" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("The office is shut."));
    expect(screen.getByRole("textbox")).toHaveValue("Titanic");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Boat cannot be empty.");
  });
});

describe("Popover", () => {
  it("moves focus in, and gives it back on Escape but not on a press elsewhere", () => {
    render(<><Popover trigger="Passengers">{(close) => <button onClick={close}>Done</button>}</Popover><button>Elsewhere</button></>);
    const trigger = screen.getByRole("button", { name: "Passengers" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Passengers" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger).toHaveFocus();
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
