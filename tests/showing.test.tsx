import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ComingSoon } from "../src/components/coming-soon";
import { CtaWords } from "../src/components/cta-words";
import { FaqChat } from "../src/components/faq-chat";
import { FeatureAccordion } from "../src/components/feature-accordion";
import { FooterHorizon } from "../src/components/footer-horizon";
import { FrontPage } from "../src/components/front-page";
import { HoverCard } from "../src/components/hover-card";
import { Letter } from "../src/components/letter";
import { Picture } from "../src/components/picture";
import { Policy } from "../src/components/policy";
import { Schedule } from "../src/components/schedule";
import { ShopLook } from "../src/components/shop-look";
import { Tour } from "../src/components/tour";

const image = { src: "/a.jpg", alt: "A harbour" };
beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Hover card", () => {
  it("is a link first, and shows its card to the keyboard and the mouse but not to a finger", async () => {
    render(<HoverCard href="/calf" title="The Calf" text="Only seals." delay={10}>the island</HoverCard>);
    const link = screen.getByRole("link", { name: "the island" });
    expect(link).toHaveAttribute("href", "/calf");
    fireEvent.pointerEnter(link.parentElement!, { pointerType: "touch" });
    await new Promise((done) => setTimeout(done, 40));
    expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Only seals.");
    expect(link).toHaveAccessibleDescription(/The Calf/);
  });
});

describe("Tour", () => {
  const steps = [{ title: "Hello", text: "Two things." }, { target: "#gone", title: "Never seen", text: "Not on this page." }, { target: "#here", title: "This one", text: "Look." }];

  it("skips what is not on the page, and says whether they finished", async () => {
    const onClose = vi.fn();
    render(<><div id="here">Here</div><Tour open steps={steps} onClose={onClose} /></>);
    expect(screen.getByRole("dialog", { name: "Hello" })).toBeVisible();
    expect(screen.getByRole("img", { name: "Step 1 of 2" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "This one" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenLastCalledWith(false);
  });
});

describe("Picture", () => {
  it("says what is missing when it cannot be had, and tries again", async () => {
    render(<Picture src="/seals.jpg" alt="Seals on a beach" />);
    const first = screen.getByRole("img", { name: "Seals on a beach" });
    expect(first).toHaveAttribute("loading", "lazy");
    fireEvent.error(first);
    expect(screen.getByText(/did not arrive.*Seals on a beach/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    const second = screen.getByAltText("Seals on a beach");
    expect(second).not.toBe(first);
    fireEvent.load(second);
    expect(second.closest(".nv-picture")).toHaveAttribute("data-state", "ready");
    expect(screen.queryByText(/did not arrive/)).toBeNull();
  });
});

describe("Feature accordion", () => {
  it("moves on by itself until somebody chooses", async () => {
    const items = ["One", "Two", "Three"].map((title) => ({ title, text: `${title} text`, image }));
    const { container } = render(<FeatureAccordion items={items} />);
    const opened = () => screen.getByRole("button", { expanded: true }).textContent;
    const root = container.querySelector(".nv-facc")!;
    expect(root).toHaveAttribute("data-auto");
    // jsdom only knows the old name for it.
    for (const name of ["animationend", "webkitAnimationEnd"]) fireEvent(container.querySelectorAll(".nv-facc-line i")[0]!, new Event(name, { bubbles: true }));
    expect(opened()).toBe("Two");
    await userEvent.click(screen.getByRole("button", { name: "Three" }));
    expect(opened()).toBe("Three");
    expect(root).not.toHaveAttribute("data-auto");
  });
});

describe("FAQ chat", () => {
  const items = [{ question: "Dogs?", answer: "Yes." }, { question: "Bikes?", answer: "Twelve." }];

  it("answers only in the words it was given, and keeps the keyboard's place", () => {
    vi.useFakeTimers();
    render(<FaqChat greeting="Morning." items={items} from={{ name: "Bea" }} fallback={{ text: "Else?", label: "Ring", href: "tel:1" }} />);
    const log = screen.getByRole("log");
    expect(log).toHaveTextContent("Bea: Morning.");
    fireEvent.click(screen.getByRole("button", { name: "Dogs?" }));
    expect(log).toHaveTextContent("You: Dogs?");
    expect(log).not.toHaveTextContent("Yes.");
    expect(screen.getByRole("button", { name: "Bikes?" })).toHaveFocus();
    // One at a time.
    fireEvent.click(screen.getByRole("button", { name: "Bikes?" }));
    expect(log).not.toHaveTextContent("You: Bikes?");
    act(() => void vi.advanceTimersByTime(1500));
    expect(log).toHaveTextContent("Bea: Yes.");
    fireEvent.click(screen.getByRole("button", { name: "Bikes?" }));
    expect(log).toHaveFocus();
    expect(screen.getByText(/everything people usually ask/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ring" })).toBeInTheDocument();
  });
});

describe("Schedule", () => {
  const sessions = [
    { title: "Late", start: "2027-06-18T19:30", end: "2027-06-18T21:00", place: "Wall" },
    { title: "Supper", start: "2027-06-18T18:00", end: "2027-06-18T20:00", place: "Table" },
    { title: "Swim", start: "2027-06-19T05:00", end: "2027-06-19T06:00", place: "Beach" },
    { title: "After", start: "2027-06-18T21:00", end: "2027-06-18T22:00", place: "Table" },
  ];

  it("sorts, filters, warns when two picks overlap and remembers them", async () => {
    const { unmount } = render(<Schedule sessions={sessions} saveAs="fest" />);
    const titles = () => screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(titles()).toEqual(["Supper", "Late", "After"]);
    await userEvent.click(screen.getByRole("button", { name: "Pick Supper" }));
    await userEvent.click(screen.getByRole("button", { name: "Pick After" }));
    // One starts as the other ends, which is not an overlap.
    expect(screen.queryByText(/Overlaps/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Pick Late" }));
    expect(screen.getByText("Overlaps with Late")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Saturday/ }));
    expect(titles()).toEqual(["Swim"]);
    unmount();
    render(<Schedule sessions={sessions} saveAs="fest" />);
    await userEvent.click(screen.getByRole("button", { name: "My picks (3)" }));
    expect(titles()).toEqual(["Supper", "Late", "After"]);
  });

  it("knows what is on now where it happens, whatever the visitor's own clock says", () => {
    vi.useFakeTimers({ now: new Date("2027-06-18T18:45:00Z") });
    render(<Schedule sessions={sessions} timeZone="Europe/London" />);
    const on = screen.getAllByText("On now").map((label) => within(label.closest("li")!).getByRole("heading").textContent);
    expect(on).toEqual(["Supper", "Late"]);
    expect(screen.queryByRole("button", { name: /Pick/ })).toBeNull();
  });
});

describe("Shop the picture", () => {
  it("opens one pin at a time and never adds up what is sold out", async () => {
    render(<ShopLook image={image} total products={[{ name: "Red", price: 38, href: "/red", at: [0.1, 0.5] }, { name: "Blue", price: 12.5, href: "/blue", at: [0.9, 0.1] }, { name: "Gone", price: 99, href: "/gone", at: [0.5, 0.5], soldOut: true }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Red" }));
    expect(screen.getAllByRole("link", { name: /Red/ })).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "Blue" }));
    expect(screen.getAllByRole("link", { name: /Red/ })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Blue" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{Escape}");
    expect(screen.getAllByRole("link", { name: /Blue/ })).toHaveLength(1);
    expect(screen.getByText("£50.50")).toBeInTheDocument();
  });
});

describe("Coming soon", () => {
  it("has no form unless there is somewhere for the address to go", () => {
    render(<ComingSoon headline="Soon" image={image} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("says thank you only once it has been saved", async () => {
    const onNotify = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValueOnce(undefined);
    render(<ComingSoon headline="Soon" image={image} onNotify={onNotify} />);
    const send = screen.getByRole("button", { name: "Tell me when" });
    await userEvent.click(send);
    expect(screen.getByRole("status")).toHaveTextContent("Type your email address first.");
    await userEvent.type(screen.getByLabelText("Email address"), "bea");
    await userEvent.click(send);
    expect(screen.getByRole("status")).toHaveTextContent(/missing something/);
    expect(onNotify).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText("Email address"), "@example.com");
    await userEvent.click(send);
    expect(screen.getByRole("status")).toHaveTextContent(/did not go through/);
    await userEvent.click(screen.getByRole("button", { name: "Tell me when" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Thank you/);
    expect(onNotify).toHaveBeenLastCalledWith("bea@example.com");
  });
});

describe("Policy page", () => {
  it("gives every part its own address, even two with the same name", () => {
    const { container } = render(<Policy title="Privacy" updated="2027-03-14" parts={[{ heading: "What we keep", short: "Your name.", body: ["A **bold** word.", ["one", "two"]] }, { heading: "Other", body: ["x"] }, { heading: "Other", body: ["y"] }]} />);
    expect([...container.querySelectorAll("section")].map((part) => part.id)).toEqual(["what-we-keep", "other", "other-2"]);
    expect(screen.getByText("14 March 2027")).toBeInTheDocument();
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getByRole("region", { name: "What we keep" })).toHaveTextContent("In shortYour name.");
  });
});

describe("Horizon footer", () => {
  const sky = (html: string) => /--top:([^;"]+)/.exec(html)![1];

  it("changes with the hour and is the same on the server every time", () => {
    const at = (hour?: number) => renderToString(<FooterHorizon brand="Orra" hour={hour} />);
    expect(at()).toBe(at(19));
    expect(sky(at(12))).not.toBe(sky(at(0)));
    expect(sky(at(24))).toBe(sky(at(0)));
    expect(at(0)).toMatch(/nv-horizon-orb" data-moon/);
    expect(at(13)).not.toMatch(/nv-horizon-orb" data-moon/);
    for (let hour = 0; hour <= 24; hour += 0.25) expect(at(hour), String(hour)).not.toMatch(/NaN|undefined/);
  });
});

describe("The rest", () => {
  it("reads moving words once", () => {
    render(<CtaWords words="Come aboard" href="/book" />);
    expect(screen.getByRole("link")).toHaveAccessibleName(/^Come aboard\.?$/);
  });

  it("leads with the first story and keeps the later ones brief", () => {
    const posts = ["Lead", "Second", "Third", "Fourth"].map((title, index) => ({ title, href: `/${index}`, date: "2027-02-18", image }));
    render(<FrontPage posts={posts} />);
    expect(screen.getAllByAltText("A harbour")).toHaveLength(3);
    expect(screen.getAllByRole("heading").map((heading) => heading.textContent)).toEqual(expect.arrayContaining(["Lead", "Fourth"]));
  });

  it("signs a letter with a name when there is no picture of one", () => {
    const { container, rerender } = render(<Letter greeting="Hello," paragraphs={["One."]} from={{ name: "Bea" }} />);
    expect(container.querySelector(".nv-letter-sign")).toHaveTextContent("Bea");
    rerender(<Letter greeting="Hello," paragraphs={["One."]} from={{ name: "Bea" }} signature="/sig.svg" />);
    expect(container.querySelector(".nv-letter-sign img")).toHaveAttribute("src", "/sig.svg");
  });
});
