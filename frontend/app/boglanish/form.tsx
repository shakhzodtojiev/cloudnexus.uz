"use client";

import { useActionState, useEffect, useRef } from "react";

import type { Lead } from "@/lib/api";
import { uz } from "@/lib/uz";

import { type LeadState, sendLead } from "./actions";

const EMPTY: LeadState = { values: { name: "", contact: "", message: "" }, errors: {} };

export function LeadForm() {
  const [state, action, pending] = useActionState(sendLead, EMPTY);
  const form = useRef<HTMLFormElement>(null);

  // Xato bo'lsa, birinchi xato maydonga o'tiladi.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const field = (name: keyof Lead) => ({
    id: name,
    name,
    defaultValue: state.values[name],
    "aria-invalid": Boolean(state.errors[name]),
    "aria-describedby": state.errors[name] ? `${name}-xato` : undefined,
  });
  const problem = (name: keyof Lead) =>
    state.errors[name] && (
      <p className="problem" id={`${name}-xato`}>
        {state.errors[name]}
      </p>
    );

  return (
    <form ref={form} className="form" action={action} noValidate>
      <div className="field">
        <label htmlFor="name">{uz.contact.name}</label>
        <input {...field("name")} autoComplete="name" maxLength={100} required />
        {problem("name")}
      </div>
      <div className="field">
        <label htmlFor="contact">{uz.contact.contact}</label>
        <input {...field("contact")} autoComplete="tel" maxLength={100} required />
        {problem("contact")}
      </div>
      <div className="field">
        <label htmlFor="message">{uz.contact.message}</label>
        <textarea {...field("message")} rows={6} maxLength={3000} />
        {problem("message")}
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="qoshimcha">{uz.contact.trap}</label>
        <input id="qoshimcha" name="qoshimcha" tabIndex={-1} autoComplete="off" />
      </div>
      {state.failed && (
        <p className="problem" role="alert">
          {uz.contact.failed}
        </p>
      )}
      <button className="button" type="submit" disabled={pending}>
        {pending ? uz.contact.pending : uz.contact.submit}
      </button>
    </form>
  );
}
