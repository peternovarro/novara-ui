import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Areas } from "../src/components/areas";
import { CtaBar } from "../src/components/cta-bar";
import { HeroForm } from "../src/components/hero-form";
import { HeroLetters } from "../src/components/hero-letters";
import { HeroMosaic } from "../src/components/hero-mosaic";
import { Icon, ICONS } from "../src/components/icon";
import { NotFound } from "../src/components/not-found";
import { PlanTable } from "../src/components/plan-table";
import { ReviewSummary } from "../src/components/review-summary";
import { SideNav } from "../src/components/side-nav";
import { SignIn } from "../src/components/sign-in";
import { TabBar } from "../src/components/tab-bar";

const picture = { src: "/a.jpg", alt: "A bay" };

describe("Icon", () => {
  it("hides itself unless it has something to say", () => {
    const { container, rerender } = render(<Icon name="home" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<Icon name="home" label="Home" />);
    expect(screen.getByRole("img", { name: "Home" })).toBeInTheDocument();
  });

  it("has a drawing for every name", () => {
    const drawings = ICONS.map((name) => render(<Icon name={name} />).container.querySelector("path")!.getAttribute("d")!);
    drawings.forEach((drawing, index) => expect(drawing, ICONS[index]).toMatch(/^M/));
    expect(new Set(drawings).size).toBe(ICONS.length);
  });
});

describe("Heroes", () => {
  it("reads the stretched words out as one heading", () => {
    render(<HeroLetters lines={["Somewhere", "by the sea"]} image={picture} />);
    expect(screen.getByRole("heading", { level: 1, name: "Somewhere by the sea" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "A bay" })).toBeInTheDocument();
  });

  it("describes each picture on the wall once, however often it goes round", async () => {
    const images = Array.from({ length: 7 }, (_, index) => ({ src: `/${index}.jpg`, alt: `Picture ${index}` }));
    const { container } = render(<HeroMosaic headline="Pack light" images={images} />);
    expect(screen.getAllByRole("img")).toHaveLength(7);
    expect(container.querySelectorAll("img").length).toBeGreaterThan(14);
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(container.querySelector(".nv-mosaic")).toHaveAttribute("data-stopped");
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });

  it("hands over the answers", async () => {
    const onSearch = vi.fn();
    render(<HeroForm headline="Which way?" image={picture} submitLabel="Go" onSearch={onSearch} fields={[{ name: "to", label: "Going to", kind: "select", options: ["Orra", "Holm"] }, { name: "people", label: "People", kind: "number" }]} />);
    await userEvent.selectOptions(screen.getByLabelText("Going to"), "Holm");
    await userEvent.type(screen.getByLabelText("People"), "3");
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSearch).toHaveBeenCalledWith({ to: "Holm", people: "3" });
  });
});

describe("App menus", () => {
  beforeEach(() => localStorage.clear());
  const items = [{ label: "Home", href: "/", icon: "home" }, { label: "Trips", href: "/trips", icon: "boat", badge: 120 }];

  it("marks the page they are on and says how many are new", () => {
    const { rerender, container } = render(<TabBar inline items={items} current="/trips" />);
    expect(screen.getByRole("link", { name: "Trips, 120 new" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("99+")).toBeInTheDocument();
    rerender(<TabBar inline items={items} current="/elsewhere" />);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  it("only takes over the link when asked to", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<TabBar inline items={items} onSelect={onSelect} />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Home" }))).toBe(false);
    expect(onSelect).toHaveBeenCalledWith("/");
    rerender(<TabBar inline items={items.map((item) => ({ ...item, href: `#${item.label}` }))} />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Home" }))).toBe(true);
  });

  it("remembers that the side menu was folded", async () => {
    const first = render(<SideNav brand="Harbour" groups={[{ items }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Fold the menu" }));
    first.unmount();
    render(<SideNav brand="Harbour" groups={[{ items }]} />);
    expect(await screen.findByRole("button", { name: "Open the menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the phone menu with Escape and after a choice", async () => {
    // The button only shows on a phone, which jsdom is not, so it is found by its class and pressed directly.
    const { container } = render(<SideNav brand="Harbour" groups={[{ items }]} onSelect={() => undefined} />);
    const menu = container.querySelector<HTMLElement>(".nv-side-menu")!;
    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(menu);
    await userEvent.click(screen.getByText("Trips"));
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  it("names the quick buttons on the call bar", () => {
    render(<CtaBar inline quick={[{ label: "Call", href: "tel:1", icon: "phone" }]} primary={{ label: "Book", href: "/book" }} />);
    expect(screen.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:1");
    expect(screen.getByRole("link", { name: "Book" })).toBeInTheDocument();
  });
});

describe("Areas", () => {
  const setup = () => render(<Areas headline="Where" places={[{ name: "Orra" }]} postcodes={["BT7", "SW1A"]} cta={{ label: "Ask", href: "/ask" }} />);
  const check = async (text: string) => {
    const field = screen.getByLabelText("Your postcode");
    await userEvent.clear(field);
    if (text) await userEvent.type(field, text);
    await userEvent.click(screen.getByRole("button", { name: "Check" }));
    return screen.getByRole("status").textContent;
  };

  it("takes a postcode however they type it", async () => {
    setup();
    for (const text of ["BT7", "bt7 1aa", "BT71AA"]) expect(await check(text), text).toContain("Yes, we cover BT7.");
    expect(await check("sw1a 1aa")).toContain("Yes, we cover SW1A.");
  });

  it("does not mistake BT71 for BT7", async () => {
    setup();
    expect(await check("BT71 4AA")).toContain("BT71 is a little far");
    expect(screen.getByRole("link", { name: "Ask" })).toBeInTheDocument();
  });

  it("says so when it is not a postcode", async () => {
    setup();
    expect(await check("hello")).toContain("does not look like a postcode");
    expect(await check("")).toContain("does not look like a postcode");
  });
});

describe("Plan table", () => {
  it("lines every value up with its plan", () => {
    render(<PlanTable plans={[{ name: "Day", price: "£22" }, { name: "Season" }]} groups={[{ title: "Getting across", rows: [{ label: "Bring a bike", values: [true, false] }, { label: "Crossings", values: ["Until midnight"] }] }]} />);
    const bike = within(screen.getByRole("row", { name: /Bring a bike/ })).getAllByRole("cell");
    expect(within(bike[0]!).getByRole("img", { name: "Yes" })).toBeInTheDocument();
    expect(within(bike[1]!).getByRole("img", { name: "No" })).toBeInTheDocument();
    const crossings = within(screen.getByRole("row", { name: /Crossings/ })).getAllByRole("cell");
    expect(crossings[0]).toHaveTextContent("Until midnight");
    expect(within(crossings[1]!).getByRole("img", { name: "No" })).toBeInTheDocument();
  });
});

describe("Review summary", () => {
  it("works the average out from the counts", () => {
    render(<ReviewSummary counts={[261, 41, 9, 4, 3]} />);
    expect(screen.getByRole("img", { name: "4.7 out of 5" })).toBeInTheDocument();
    expect(screen.getByText(/318 reviews/)).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "3 gave 1 star" })).toBeInTheDocument();
  });

  it("copes with no reviews at all", () => {
    render(<ReviewSummary counts={[0, 0, 0, 0, 0]} />);
    expect(screen.getByRole("img", { name: "0.0 out of 5" })).toBeInTheDocument();
  });
});

describe("Whole pages", () => {
  it("offers somewhere to go when the page is missing", () => {
    render(<NotFound links={Array.from({ length: 8 }, (_, index) => ({ label: `Place ${index}`, href: `/${index}` }))} />);
    const radar = screen.getByRole("navigation", { name: "Try one of these" });
    expect(within(radar).getAllByRole("link")).toHaveLength(6);
  });

  it("explains a mistake and goes to the field", async () => {
    const onSignIn = vi.fn();
    render(<SignIn headline="Welcome" onSignIn={onSignIn} />);
    const send = screen.getByRole("button", { name: "Sign in" });
    await userEvent.click(send);
    expect(screen.getByRole("alert")).toHaveTextContent("Type your email address first.");
    expect(screen.getByLabelText("Email")).toHaveFocus();
    await userEvent.type(screen.getByLabelText("Email"), "bea@example.com");
    await userEvent.click(send);
    expect(screen.getByRole("alert")).toHaveTextContent("Type your password too.");
    expect(screen.getByLabelText("Password")).toHaveFocus();
    expect(onSignIn).not.toHaveBeenCalled();
  });

  it("shows what went wrong, then lets them in", async () => {
    const onSignIn = vi.fn().mockRejectedValueOnce(new Error("That password is not right.")).mockResolvedValueOnce(undefined);
    render(<SignIn headline="Welcome" onSignIn={onSignIn} />);
    await userEvent.type(screen.getByLabelText("Email"), "bea@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "tide");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("That password is not right.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(onSignIn).toHaveBeenLastCalledWith({ email: "bea@example.com", password: "tide" });
  });

  it("shows the password when asked", async () => {
    render(<SignIn headline="Welcome" />);
    const field = screen.getByLabelText("Password");
    expect(field).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(field).toHaveAttribute("type", "text");
  });
});
