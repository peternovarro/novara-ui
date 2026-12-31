"use client";

import * as React from "react";
import { Button } from "./button";
import { Input } from "./input";
import { Select } from "./select";
import { Textarea } from "./textarea";

export interface ContactFormProps {
  headline?: string;
  intro?: string;
  /** Adds a menu of what it is about. */
  topics?: readonly string[];
  /** Other ways to reach you. */
  details?: readonly { label: string; value: string; href?: string }[];
  /** Sends the message. Throw to show the error. */
  onSend?: (message: Record<string, string>) => void | Promise<void>;
  /** Posts the fields as JSON to this address when onSend is not given. One of the two is needed. */
  action?: string;
  submitLabel?: string;
  /** Shown once it has gone. Say when you will reply. */
  thanks?: string;
}

const css = `
.nv-contact { container-type: inline-size; width: 100%; color: var(--novara-color-text); font-family: var(--novara-font-body); }
.nv-contact-grid { display: grid; gap: 2rem; }
.nv-contact-title { margin: 0; font: var(--novara-weight-display, 300) clamp(2rem, 6cqw, 3.75rem)/1.06 var(--novara-font-display); text-wrap: balance; }
.nv-contact-intro { max-width: 40ch; margin: 0.875rem 0 0; color: var(--novara-color-textMuted); font-size: var(--novara-text-lg); line-height: 1.6; }
.nv-contact-details { display: grid; gap: 0.75rem; margin: 1.75rem 0 0; }
.nv-contact-details dt { color: var(--novara-color-textMuted); font-size: var(--novara-text-sm); }
.nv-contact-details dd { margin: 0; font-weight: 700; }
.nv-contact-details a { color: inherit; text-underline-offset: 0.25em; }
.nv-contact-form { display: grid; gap: 1.125rem; }
.nv-contact-form > :last-child { justify-self: start; }
.nv-contact-failed { margin: 0; color: var(--novara-color-danger); font-weight: 600; }
.nv-contact-thanks { display: grid; align-content: center; justify-items: start; min-height: 16rem; outline: none; }
.nv-contact-thanks svg { color: var(--novara-color-success); }
.nv-contact-thanks path { stroke-dasharray: 60; animation: nv-contact-draw 700ms 120ms var(--novara-ease) backwards; }
.nv-contact-thanks h3 { margin: 1rem 0 0.25rem; font: var(--novara-weight-title, 400) 1.75rem/1.2 var(--novara-font-display); }
.nv-contact-thanks p { margin: 0; color: var(--novara-color-textMuted); line-height: 1.6; }
@keyframes nv-contact-draw { from { stroke-dashoffset: 60; } }
@container (min-width: 50rem) { .nv-contact-grid { grid-template-columns: 1fr 1.1fr; gap: clamp(3rem, 8cqw, 7rem); } }
@media (prefers-reduced-motion: reduce) { .nv-contact-thanks path { animation: none; } }`;

/** Checks each field when you leave it, takes you to the first problem, and never loses what was typed. */
export function ContactForm({ headline = "Get in touch", intro, topics, details = [], onSend, action, submitLabel = "Send message", thanks = "We will reply within one working day." }: ContactFormProps) {
  const id = React.useId();
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed" | "unconnected">("idle");
  const done = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (state === "sent") done.current?.focus();
  }, [state]);

  const check = (name: string, value: string): string => {
    if (name === "name" && !value.trim()) return "Tell us what to call you";
    if (name === "email" && !/^\S+@\S+\.\S+$/.test(value.trim())) return value.trim() ? "Check the address, such as name@example.com" : "We need an email address to reply to";
    if (name === "message" && value.trim().length < 10) return "Give us a sentence or two";
    return "";
  };
  const onBlur = ({ currentTarget: { name, value } }: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (value && !errors[name] && check(name, value)) setErrors((now) => ({ ...now, [name]: check(name, value) }));
  };
  // Clear a fixed mistake while typing. Doing it on blur would move the send button out from under the press.
  const onChange = ({ currentTarget: { name, value } }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (errors[name] && !check(name, value)) setErrors((now) => ({ ...now, [name]: "" }));
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const message = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, String(value)]));
    const found = Object.fromEntries(["name", "email", "message"].map((name) => [name, check(name, message[name] ?? "")]));
    setErrors(found);
    const first = Object.keys(found).find((name) => found[name]);
    if (first) return (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    // Never say it was sent when there is nowhere for it to go.
    if (!onSend && !action) return setState("unconnected");
    setState("sending");
    try {
      if (onSend) await onSend(message);
      else {
        const reply = await fetch(action!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message) });
        if (!reply.ok) throw new Error(String(reply.status));
      }
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <section className="nv-contact" aria-label={headline}>
      <style href="nv-contact-form" precedence="novara">{css}</style>
      <div className="nv-contact-grid">
        <div>
          <h2 className="nv-contact-title">{headline}</h2>
          {intro ? <p className="nv-contact-intro">{intro}</p> : null}
          {details.length ? <dl className="nv-contact-details">{details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.href ? <a href={detail.href}>{detail.value}</a> : detail.value}</dd></div>)}</dl> : null}
        </div>
        {state === "sent" ? (
          <div ref={done} className="nv-contact-thanks" tabIndex={-1}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M8 25l11 11 21-24" /></svg>
            <h3>Message sent</h3>
            <p>{thanks}</p>
          </div>
        ) : (
          <form className="nv-contact-form" noValidate onSubmit={submit}>
            <Input id={`${id}-name`} name="name" label="Name" autoComplete="name" error={errors.name || undefined} onBlur={onBlur} onChange={onChange} />
            <Input id={`${id}-email`} name="email" type="email" inputMode="email" label="Email" autoComplete="email" error={errors.email || undefined} onBlur={onBlur} onChange={onChange} />
            {topics?.length ? <Select id={`${id}-topic`} name="topic" label="What is it about?" options={topics.map((topic) => ({ label: topic, value: topic }))} /> : null}
            <Textarea id={`${id}-message`} name="message" label="Message" rows={5} error={errors.message || undefined} onBlur={onBlur} onChange={onChange} />
            {state === "unconnected" ? <p className="nv-contact-failed" role="alert">This form is not connected yet, so nothing was sent.{details.length ? " Please use the details on this page instead." : ""}</p> : null}
            {state === "failed" ? <p className="nv-contact-failed" role="alert">It did not send, and nothing you typed is lost. Try again in a minute.</p> : null}
            <Button type="submit" size="lg" loading={state === "sending"}>{submitLabel}</Button>
          </form>
        )}
      </div>
    </section>
  );
}
