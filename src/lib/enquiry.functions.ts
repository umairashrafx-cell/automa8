import { createServerFn } from "@tanstack/react-start";
import { enquirySchema, type EnquiryResult } from "./enquiry";

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => data)
  .handler(async ({ data }): Promise<EnquiryResult> => {
    const parsed = enquirySchema.safeParse(data);
    if (!parsed.success) {
      // A filled honeypot means a bot: pretend it worked so it doesn't retry.
      if (parsed.error.issues.some((i) => i.path[0] === "website")) return { ok: true };
      return {
        ok: false,
        reason: "invalid",
        message: parsed.error.issues[0]?.message ?? "Please check the form.",
      };
    }

    const { saveEnquiry, sendEnquiryEmail, sendConfirmationEmail, emailConfigured } =
      await import("./enquiry.server");
    const enquiry = parsed.data;

    const succeeded = (work: Promise<void>) =>
      work.then(
        () => true,
        (error: unknown) => {
          console.error(error);
          return false;
        },
      );

    // Store first (the source of truth), then notify by email if Resend is configured, so the
    // email can warn when the enquiry wasn't stored.
    // The visitor sees success if either one got the enquiry through.
    const saved = await succeeded(saveEnquiry(enquiry));
    const emailed = emailConfigured() && (await succeeded(sendEnquiryEmail(enquiry, saved)));

    if (!saved && !emailed) return { ok: false, reason: "unavailable" };

    // Only confirm once the enquiry is safely in. A failed confirmation never fails the enquiry.
    if (emailConfigured()) {
      await sendConfirmationEmail(enquiry).catch((error: unknown) => console.error(error));
    }
    return { ok: true };
  });
