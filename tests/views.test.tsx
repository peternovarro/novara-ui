import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CaseStudy } from "../src/components/case-study";
import { Drafting } from "../src/components/drafting";
import { GuestBook } from "../src/components/guest-book";
import { Halftone } from "../src/components/halftone";
import { Meadow } from "../src/components/meadow";
import { NightSky, starAt } from "../src/components/night-sky";
import { Panorama } from "../src/components/panorama";
import { fillRows, PhotoRows } from "../src/components/photo-rows";
import { PhotoTable } from "../src/components/photo-table";
import { ProofBar } from "../src/components/proof-bar";
import { Reflection } from "../src/components/reflection";
import { ScratchCard } from "../src/components/scratch-card";
import { Snow } from "../src/components/snow";
import { ViewHours } from "../src/components/view-hours";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Night sky", () => {
  const LONDON = [51.5, -0.12] as const;
  it("keeps the Pole Star as high as the latitude, and due north", () => {
    for (const latitude of [20, 51.5, 70]) {
      for (const hour of [0, 7, 15]) {
        const { up, round } = starAt(37.95, 89.26, Date.UTC(2027, 3, 2, hour), [latitude, -0.12]);
        expect(Math.abs(up - latitude)).toBeLessThan(0.8);
        expect(Math.min(round, 360 - round)).toBeLessThan(2.5);
      }
    }
  });
  it("puts Orion in the south on a January evening and nowhere on a July one", () => {
    // Alnilam, the middle star of the belt, crosses the south at about 22:00 in the middle of January.
    const winter = starAt(84.05, -1.2, new Date("2027-01-15T22:00:00Z"), LONDON);
    expect(winter.up).toBeCloseTo(90 - 51.5 - 1.2, 0);
    expect(Math.abs(winter.round - 180)).toBeLessThan(6);
    expect(starAt(84.05, -1.2, new Date("2027-07-15T22:00:00Z"), LONDON).up).toBeLessThan(0);
  });
  it("turns with the Earth, rising in the east and setting in the west", () => {
    const before = starAt(84.05, -1.2, new Date("2027-01-15T17:30:00Z"), LONDON);
    const after = starAt(84.05, -1.2, new Date("2027-01-16T02:30:00Z"), LONDON);
    expect(before.round).toBeGreaterThan(80);
    expect(before.round).toBeLessThan(120);
    expect(after.round).toBeGreaterThan(230);
    expect(after.round).toBeLessThan(280);
  });
});

describe("Drawn backgrounds and photo effects", () => {
  it("come out of the server, hide the drawing from screen readers and keep the photograph's description", () => {
    const scenes = [<Snow key="1" settle=".card" />, <NightSky key="2" />, <Meadow key="3" />, <Drafting key="4" />];
    for (const scene of scenes) expect(renderToString(scene)).toContain('aria-hidden="true"');
    const { container } = render(<><Halftone src="/a.jpg" alt="A harbour" /><Reflection src="/b.jpg" alt="A beach" /></>);
    expect(screen.getByAltText("A harbour")).toBeInTheDocument();
    expect(screen.getByAltText("A beach")).toBeInTheDocument();
    // jsdom has no WebGL, so this is also what a browser without it gets: the plain photograph.
    expect(container.querySelector("canvas")).toBeNull();
  });
});

describe("Scratch card", () => {
  it("keeps what is underneath out of reach until it is uncovered, with a button for anyone who cannot scratch", async () => {
    const onReveal = vi.fn();
    render(<ScratchCard onReveal={onReveal}><a href="/prize">Your prize</a></ScratchCard>);
    const under = screen.getByText("Your prize").parentElement!;
    expect(under).toHaveAttribute("inert");
    await userEvent.click(screen.getByRole("button", { name: "Show me instead" }));
    expect(under).not.toHaveAttribute("inert");
    expect(onReveal).toHaveBeenCalledTimes(1);
  });
});

describe("View through the day", () => {
  const views = [{ src: "/day.jpg", alt: "By day", label: "Afternoon", hour: 14 }, { src: "/dusk.jpg", alt: "At dusk", label: "Dusk", hour: 18 }, { src: "/night.jpg", alt: "By night", label: "Night", hour: 22 }];
  it("says the time and describes the picture that is showing", () => {
    render(<ViewHours views={views} />);
    const slider = screen.getByRole("slider", { name: "Time of day" });
    expect(slider).toHaveAttribute("aria-valuetext", "14:00, Afternoon");
    fireEvent.change(slider, { target: { value: "19" } });
    expect(slider).toHaveAttribute("aria-valuetext", "19:00, Dusk");
    expect(screen.getByAltText("At dusk")).toBeInTheDocument();
    expect(screen.queryByAltText("By day")).toBeNull();
    fireEvent.change(slider, { target: { value: "22" } });
    expect(screen.getByAltText("By night")).toBeInTheDocument();
  });
  it("starts at the time it is now, within the hours there are pictures for", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 0, 5, 20, 0));
    const { unmount } = render(<ViewHours views={views} startNow />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "20:00, Night");
    unmount();
    vi.setSystemTime(new Date(2027, 0, 5, 6, 0));
    render(<ViewHours views={views} startNow />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "14:00, Afternoon");
  });
});

describe("Photo rows", () => {
  it("fills every row, keeps them in order and gives a very wide picture room", () => {
    const shapes = [4 / 3, 4, 4 / 3, 4 / 3, 2 / 3, 4 / 3, 1];
    const shares = fillRows(shapes, 4.3);
    let row = 0;
    let height = 0;
    for (const [index, { share, gaps }] of shares.entries()) {
      // Everything in a row is as tall as everything else in it.
      if (row > 0.001) expect(share / shapes[index]!).toBeCloseTo(height, 6);
      height = share / shapes[index]!;
      row += share;
      expect(gaps).toBeLessThan(shapes.length);
      if (row > 0.999) row = 0;
    }
    expect(row).toBe(0);
    expect(fillRows([1.5], 4)).toEqual([{ share: 1, gaps: 0 }]);
    expect(fillRows([], 4)).toEqual([]);
  });
  it("gives each picture its own shape and opens it large", async () => {
    render(<PhotoRows headline="Sent in" photos={[{ src: "/a.jpg", thumb: "/a-s.jpg", alt: "A", width: 300, height: 100, caption: "By Wen" }, { src: "/b.jpg", alt: "B", width: 100, height: 200 }]} />);
    const open = screen.getByRole("button", { name: "Open photo: A" });
    expect(open.parentElement!.style.getPropertyValue("--shape")).toBe("3");
    expect(open.querySelector("img")).toHaveAttribute("src", "/a-s.jpg");
    await userEvent.click(open);
    const viewer = screen.getByRole("dialog", { name: "Photo viewer" });
    expect(within(viewer).getByAltText("A")).toHaveAttribute("src", "/a.jpg");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Panorama", () => {
  it("names what can be seen, and can be scrolled from the keyboard", () => {
    render(<Panorama headline="From the hill" image={{ src: "/wide.jpg", alt: "The sound", width: 3600, height: 900 }} spots={[{ label: "The Old Light", note: "1871", at: [0.1, 0.2] }, { label: "The quay", at: [0.95, 0.5] }]} />);
    expect(screen.getByAltText("The sound")).toBeInTheDocument();
    expect(screen.getByText("The Old Light")).toHaveTextContent("1871");
    // Near the right edge its words go to the left of the line.
    expect(screen.getByText("The quay")).toHaveAttribute("data-left");
    expect(screen.getByRole("group", { name: /left and right/ })).toHaveAttribute("tabindex", "0");
  });
});

describe("Photo table", () => {
  const photos = [1, 2, 3, 4, 5].map((n) => ({ src: `/${n}.jpg`, alt: `Print ${n}`, caption: `Number ${n}` }));
  const place = (n: number) => screen.getByRole("button", { name: new RegExp(`^Print ${n}\\.`) }).parentElement!;
  it("is laid out the same on the server and in the browser", () => {
    const html = renderToString(<PhotoTable photos={photos} />);
    const { container } = render(<PhotoTable photos={photos} />);
    const spots = (root: ParentNode) => [...root.querySelectorAll("li")].map((li) => li.getAttribute("style")?.replace(/\s/g, ""));
    const server = document.createElement("div");
    server.innerHTML = html;
    expect(spots(container)).toEqual(spots(server).map((style) => `${style};`.replace(";;", ";")));
  });
  it("picks a print up and puts it down, one at a time", async () => {
    render(<PhotoTable photos={photos} />);
    await userEvent.click(screen.getByRole("button", { name: "Print 2. Pick it up" }));
    expect(screen.getByRole("button", { name: "Print 2. Put it down" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Print 4. Pick it up" }));
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryAllByRole("button", { pressed: true })).toHaveLength(0);
  });
  it("is pushed about with the arrow keys and comes to the top", async () => {
    render(<PhotoTable photos={photos} />);
    const before = Number(place(1).style.getPropertyValue("--v"));
    screen.getByRole("button", { name: /^Print 1/ }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    // jsdom has no size, so the table counts as a phone, where v is what runs across.
    expect(Number(place(1).style.getPropertyValue("--v"))).toBeGreaterThan(before);
    expect(Number(place(1).style.getPropertyValue("--top"))).toBeGreaterThan(5);
  });
});

describe("Guest book", () => {
  const entries = [1, 2, 3].map((n) => ({ text: `Entry ${n}`, name: `Guest ${n}`, place: "Leeds", date: "2026-08-14" }));
  it("turns to the next page and stops at the ends", () => {
    vi.useFakeTimers();
    render(<GuestBook headline="The book" entries={entries} />);
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
    expect(screen.getAllByText("Leeds, 14 August 2026").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Turn back" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Turn the page" }));
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Turn the page" }));
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("button", { name: "Turn the page" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Turn the page" }));
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(screen.getByText("Entry 3").closest("article")).toHaveAttribute("data-now");
  });
});

describe("Case studies", () => {
  const cases = ["Bakery", "Trust", "Light"].map((client) => ({ client, result: `${client} result`, image: { src: `/${client}.jpg`, alt: client }, figures: [{ value: "340", label: `${client} loaves` }], quote: { text: "It works", name: "Joss", role: "Owner" } }));
  it("is a set of tabs with every story in the page", async () => {
    render(<CaseStudy headline="Our work" cases={cases} />);
    expect(screen.getByText("Light result")).toBeInTheDocument();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual(["true", "false", "false"]);
    await userEvent.click(tabs[0]!);
    await userEvent.keyboard("{ArrowLeft}");
    expect(tabs[2]).toHaveFocus();
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(document.getElementById(tabs[2]!.getAttribute("aria-controls")!)).toHaveAttribute("data-on");
  });
});

describe("Proof bar", () => {
  it("reads the stars out and links only what has somewhere to go", () => {
    render(<ProofBar items={[{ value: "4.8", stars: 4.8, label: "from 2,140 reviews", href: "/reviews" }, { value: "1998", label: "when we began" }]} />);
    expect(screen.getByRole("img", { name: "4.8 out of 5 stars" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/reviews");
  });
});
