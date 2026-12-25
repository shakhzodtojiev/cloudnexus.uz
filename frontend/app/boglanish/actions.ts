"use server";

import { redirect } from "next/navigation";

import { createLead, type Lead } from "@/lib/api";
import { uz } from "@/lib/uz";

export type LeadState = {
  values: Lead;
  errors: Partial<Record<keyof Lead, string>>;
  failed?: boolean;
};

const SENT = "/boglanish/yuborildi";

export async function sendLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  // Brauzer qator oxirini "\r\n" qilib yuboradi, uzunlik esa "\n" bilan o'lchanadi.
  const text = (name: string) =>
    String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const values = {
    name: text("name"),
    contact: text("contact"),
    message: text("message"),
  };

  // Odamga ko'rinmaydigan maydonni faqat spam-botlar to'ldiradi.
  if (text("qoshimcha")) redirect(SENT);

  let response: Response;
  try {
    response = await createLead(values);
    if (response.status === 400) {
      const problems: Record<keyof Lead, string[]> = await response.json();
      const errors = Object.fromEntries(
        Object.entries(problems).map(([field, messages]) => [field, messages[0]]),
      );
      return { values, errors };
    }
    if (!response.ok) throw new Error(`API leads: ${response.status}`);
  } catch (error) {
    console.error("Ariza saqlanmadi:", error);
    return { values, errors: {}, failed: true };
  }
  redirect(SENT);
}
