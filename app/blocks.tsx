"use client";

import type * as React from "react";
import * as UI from "../src";
import { pascal } from "../lib/code";
import { SAMPLES, type Section as Part } from "../lib/samples";

// Every section is looked up by its registry name, so a recipe can be drawn without a switch statement.
const library = UI as unknown as Record<string, React.ComponentType<Record<string, unknown>>>;

export const isBlock = (name: string) => name in SAMPLES && pascal(name) in library;

/** Stand-ins for a server, so forms can be tried in a preview without sending anything anywhere. */
const pretend = () => new Promise<void>((done) => window.setTimeout(done, 900));
const refuse = async () => {
  await pretend();
  throw new Error("This is only a preview, so there is nobody to let you in.");
};
const PRETEND: Record<string, Record<string, unknown>> = { "contact-form": { onSend: pretend }, newsletter: { onSubscribe: pretend }, "coming-soon": { onNotify: pretend }, booking: { onBook: pretend }, "seat-picker": { onBook: pretend }, enquiry: { onSend: pretend }, "hero-form": { onSearch: () => undefined }, "sign-in": { onSignIn: refuse } };

export function Block({ block, props, section }: Part) {
  if (!isBlock(block)) return null;
  const Component = library[pascal(block)]!;
  const drawn = <Component {...props} {...PRETEND[block]} />;
  return section ? <UI.Section {...section}>{drawn}</UI.Section> : drawn;
}
