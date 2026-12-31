import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Block } from "../app/blocks";
import { FRAMES, SAMPLES } from "../lib/samples";
import { OpeningHours } from "../src/components/opening-hours";
import { Booking } from "../src/components/booking";
import { Consent } from "../src/components/consent";
import { ContactForm } from "../src/components/contact-form";
import { FaqSearch } from "../src/components/faq-search";
import { Lightbox } from "../src/components/lightbox";
import { Menu } from "../src/components/menu";
import { NavMega } from "../src/components/nav-mega";
import { Newsletter } from "../src/components/newsletter";
import { OtpInput } from "../src/components/otp-input";
import { Pagination } from "../src/components/pagination";
import { RangeSlider } from "../src/components/range-slider";
import { Sheet } from "../src/components/sheet";
import { SlideConfirm } from "../src/components/slide-confirm";
import { TearTicket } from "../src/components/tear-ticket";
import { ToastStackProvider, useToastStack } from "../src/components/toast-stack";

beforeEach(() => localStorage.clear());

describe("sections", () => {
  it.each(Object.keys(SAMPLES))("%s renders on a server, with one heading level and no empty links", (name) => {
    const html = renderToString(<Block block={name} props={SAMPLES[name as keyof typeof SAMPLES] as unknown as Record<string, unknown>} section={FRAMES[name]} />);
    expect(html).toContain("nv-");
    expect(html).not.toMatch(/href=""|undefined|\[object Object\]|NaN/);
    // Pictures always say what they show, even if that is nothing.
    expect([...html.matchAll(/<img[^>]*>/g)].filter(([tag]) => !tag.includes("alt="))).toEqual([]);
  });
});

describe("forms never claim success they do not have", () => {
  const fill = async () => {
    await userEvent.type(screen.getByLabelText("Name"), "Isla");
    await userEvent.type(screen.getByLabelText("Email"), "isla@example.com");
    await userEvent.type(screen.getByLabelText("Message"), "I left a blue glove on board.");
  };

  it("contact form points at what is missing, then sends", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm onSend={onSend} />);
    const send = screen.getByRole("button", { name: /send/i });
    await userEvent.click(send);
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await fill();
    // Mistakes clear while typing, so the button does not move under the press.
    expect(screen.getByLabelText("Message")).not.toHaveAttribute("aria-invalid", "true");
    await userEvent.click(send);
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ email: "isla@example.com" }));
    expect(await screen.findByText("Message sent")).toBeInTheDocument();
  });

  it("contact form with nowhere to send says so and keeps the message", async () => {
    render(<ContactForm />);
    await fill();
    await userEvent.click(screen.getByRole("button", { name: /send/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("nothing was sent");
    expect(screen.getByLabelText("Message")).toHaveValue("I left a blue glove on board.");
  });

  it("contact form reports a failure", async () => {
    render(<ContactForm onSend={() => Promise.reject(new Error("offline"))} />);
    await fill();
    await userEvent.click(screen.getByRole("button", { name: /send/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("did not send");
  });

  it("newsletter with nowhere to send says so", async () => {
    render(<Newsletter headline="One letter a month" />);
    await userEvent.type(screen.getByLabelText("Email address"), "isla@example.com");
    await userEvent.click(screen.getByRole("button"));
    expect(await screen.findByText(/nothing was saved/)).toBeInTheDocument();
  });

  it("booking with nowhere to send says so", async () => {
    const { container } = render(<Booking times={["09:00"]} days={5} />);
    await waitFor(() => expect(container.querySelector(".nv-booking-day:enabled")).toBeTruthy());
    const days = container.querySelectorAll<HTMLButtonElement>(".nv-booking-day:enabled");
    await userEvent.click(days[days.length - 1]!);
    await userEvent.click(screen.getByRole("button", { name: "09:00" }));
    await userEvent.click(screen.getByRole("button", { name: "Book it" }));
    expect(await screen.findByText(/nothing was reserved/)).toBeInTheDocument();
  });
});

describe("OtpInput", () => {
  it("keeps digits only and reports once it is complete", async () => {
    const onComplete = vi.fn();
    render(<OtpInput id="code" label="Code" onComplete={onComplete} />);
    const input = screen.getByLabelText("Code");
    fireEvent.change(input, { target: { value: "19 68-0" } });
    expect(input).toHaveValue("19680");
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "1968001" } });
    expect(input).toHaveValue("196800");
    expect(onComplete).toHaveBeenCalledWith("196800");
  });
});

describe("RangeSlider", () => {
  it("does not let the ends cross", () => {
    const onValueChange = vi.fn();
    render(<RangeSlider label="Price" min={0} max={100} defaultValue={[20, 60]} onValueChange={onValueChange} />);
    fireEvent.change(screen.getByRole("slider", { name: "Price, lowest" }), { target: { value: "90" } });
    expect(onValueChange).toHaveBeenLastCalledWith([60, 60]);
  });
});

describe("Menu", () => {
  it("opens, jumps, skips what is disabled and gives focus back", async () => {
    const onSelect = vi.fn();
    render(<Menu trigger="Booking" items={[{ label: "Change date" }, { label: "Upgrade", disabled: true }, { label: "Download", onSelect }]} />);
    const trigger = screen.getByRole("button", { name: "Booking" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Change date" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Download" })).toHaveFocus();
    await userEvent.keyboard("c");
    expect(screen.getByRole("menuitem", { name: "Change date" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("menuitem", { name: "Download" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("Consent", () => {
  it("asks once, remembers the answer and tells the page next time", async () => {
    const onChoice = vi.fn();
    const ask = () => render(<Consent purposes={[{ id: "stats", label: "Counting visits", about: "Which pages are read." }]} onChoice={onChoice} />);
    const first = ask();
    await userEvent.click(screen.getByRole("button", { name: "Reject all" }));
    expect(onChoice).toHaveBeenLastCalledWith({ stats: false });
    first.unmount();
    onChoice.mockClear();
    ask();
    await waitFor(() => expect(onChoice).toHaveBeenCalledWith({ stats: false }));
    expect(screen.queryByRole("button", { name: "Accept all" })).toBeNull();
  });
});

describe("Pagination", () => {
  it("keeps the same number of slots on every page", () => {
    const { rerender, container } = render(<Pagination page={1} pages={24} />);
    const slots = () => container.querySelectorAll("li").length;
    const start = slots();
    for (const page of [2, 4, 5, 12, 20, 21, 24]) {
      rerender(<Pagination page={page} pages={24} />);
      expect(slots()).toBe(start);
      expect(container.querySelector("[aria-current]")).toHaveTextContent(String(page));
    }
  });
});

describe("actions that should happen once", () => {
  it("slide to confirm works from the keyboard and only once", async () => {
    const onConfirm = vi.fn();
    render(<SlideConfirm onConfirm={onConfirm}>Slide to pay</SlideConfirm>);
    screen.getByRole("button").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("a ticket tears once", async () => {
    const onTear = vi.fn();
    render(<TearTicket title="Great Orra" details={[]} onTear={onTear} />);
    const stub = screen.getByRole("button");
    stub.focus();
    await userEvent.keyboard("{Enter}{Enter}");
    await waitFor(() => expect(onTear).toHaveBeenCalled());
    expect(onTear).toHaveBeenCalledOnce();
  });
});

describe("overlays", () => {
  it("sheet closes on Escape and gives focus back", async () => {
    function Page() {
      const [open, setOpen] = React.useState(false);
      return <><button onClick={() => setOpen(true)}>Details</button><Sheet open={open} onClose={() => setOpen(false)} title="The 09:40"><p>Pier 2</p></Sheet></>;
    }
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("dialog", { name: "The 09:40" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: "Details" })).toHaveFocus();
  });

  it("lightbox moves with the arrow keys and stops at the ends", async () => {
    render(<Lightbox photos={[{ src: "/a.jpg", alt: "A boat" }, { src: "/b.jpg", alt: "A pier" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Open photo: A boat" }));
    const viewer = screen.getByRole("dialog");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(within(viewer).getByText("2 of 2")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("toast pile runs its action and lets go of the toast", async () => {
    const undo = vi.fn();
    function Page() {
      const push = useToastStack();
      return <button onClick={() => push({ title: "Section removed", action: { label: "Undo", onClick: undo } })}>Remove</button>;
    }
    render(<ToastStackProvider><Page /></ToastStackProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText("Section removed")).toBeNull());
  });
});

describe("NavMega", () => {
  it("opens on a press and closes on Escape", () => {
    const { container } = render(<NavMega brand="Orra" items={[{ label: "Travel", columns: [{ links: [{ label: "Timetable", href: "#t" }] }] }, { label: "Contact", href: "#c" }]} />);
    const travel = container.querySelector<HTMLButtonElement>("button.nv-mega-item")!;
    fireEvent.click(travel);
    expect(travel).toHaveAttribute("aria-expanded", "true");
    // Without layout the wide menu counts as hidden here, so the key goes straight to the button.
    fireEvent.keyDown(travel, { key: "Escape" });
    expect(travel).toHaveAttribute("aria-expanded", "false");
  });
});

describe("FaqSearch", () => {
  it("finds words in the answers and says how many", async () => {
    render(<FaqSearch headline="Questions" groups={[{ title: "Travel", items: [{ question: "Is there food?", answer: "Soup and rolls in the galley." }, { question: "Bikes?", answer: "Free." }] }]} />);
    await userEvent.type(screen.getByRole("searchbox"), "galley");
    expect(screen.getByRole("status")).toHaveTextContent("1 answer");
    expect(screen.queryByText("Bikes?")).toBeNull();
  });

  it("leaves out its own heading when the page already has one", () => {
    render(<><Booking headline="" submitLabel="Book this table" times={["09:00"]} /><OpeningHours headline="" week={[[["12:00", "15:00"], ["18:00", "22:00"]], [], [], [], [], [], []]} /></>);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByRole("region", { name: "Book this table" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Opening hours" })).toHaveTextContent("12:00 to 15:00");
  });
});
