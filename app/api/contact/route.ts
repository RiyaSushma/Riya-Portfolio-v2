import { NextResponse } from "next/server";
import { validate, type Field } from "@/lib/contact-validation";

// Only this server route reads the key, so it is never inlined into client code. Do not reference it from a "use client" file.
const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const FIELDS: Field[] = ["name", "email", "message"];

export async function POST(req: Request) {
  if (!WEB3FORMS_KEY) {
    console.error("Contact API: NEXT_PUBLIC_WEB3FORMS_KEY is not set.");
    return NextResponse.json({ success: false }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const values = Object.fromEntries(FIELDS.map((f) => [f, typeof body[f] === "string" ? (body[f] as string).trim() : ""])) as Record<Field, string>;
  if (FIELDS.some((f) => validate(f, values[f]))) {
    return NextResponse.json({ success: false }, { status: 422 });
  }

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      ...values,
      subject: `Portfolio Contact: ${values.name}`,
      from_name: "Riya Portfolio",
    }),
  }).catch(() => null);

  const ok = !!res && (await res.json().catch(() => ({ success: false }))).success === true;
  return NextResponse.json({ success: ok }, { status: ok ? 200 : 502 });
}
