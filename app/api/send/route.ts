import { headers } from "next/headers";
import { Resend } from "resend";
import { auth } from "@/lib/auth";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await resend.emails.send({
      from: "Onboarding Osint Engine <onboarding@osintengine.space>",
      to: [session.user.email],
      subject: "OSINT Engine Email Test",
      text: "Your email configuration is working.",
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
