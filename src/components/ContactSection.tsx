import { useState, type FormEvent } from "react";
import { PixelButton } from "@/components/PixelButton";
import { Reveal } from "@/components/Reveal";
import { ArcadeRoomBadge } from "@/components/ArcadeRoomBadge";
import { useKonami } from "@/hooks/use-konami";
import { SECTION_SHELL_CLASS, SectionHeading } from "@/components/SectionHeading";
import { profile } from "@/data/projects";

const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 2000;
const INVALID_EMAIL_MESSAGE =
  "Enter a valid email address with a full domain, such as you@example.com. Nothing has been sent.";

const inputClass =
  "min-h-11 w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactSection() {
  const { enabled: arcadeEnabled } = useKonami();
  const [emailDraftUrl, setEmailDraftUrl] = useState<string | null>(null);
  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setEmailError("");

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const emailInput = form.elements.namedItem("email");

    if (emailInput instanceof HTMLInputElement && !emailInput.validity.valid) {
      setEmailError(INVALID_EMAIL_MESSAGE);
      emailInput.focus();
      return;
    }
    if (!name || !email || !message) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (
      name.length > MAX_NAME_LENGTH ||
      email.length > MAX_EMAIL_LENGTH ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      setError("Please shorten one or more fields and try again.");
      return;
    }

    const subject = `Portfolio message from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    setEmailDraftUrl(
      `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`portfolio-module portfolio-contact ${SECTION_SHELL_CLASS}`}
    >
      <ArcadeRoomBadge room="06" title="TRANSMISSION SAVE POINT" />
      <Reveal>
        <div className="max-w-2xl">
          <SectionHeading
            id="contact-heading"
            eyebrow="Contact"
            arcadeEyebrow="LEVEL 05 · CONTACT"
            title="Let's talk"
            arcadeTitle="Player 2, join"
          />
          <p className="mt-5 leading-relaxed text-muted-foreground">
            I'm currently open to new opportunities. Whether you have a question or just want to say
            hi, I'll try my best to get back to you. You can also reach me at{" "}
            <a
              href={`mailto:${profile.email}`}
              className="font-medium text-primary underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {profile.email}
            </a>
            .
          </p>

          {emailDraftUrl && (
            <div
              role="status"
              aria-live="polite"
              className="portfolio-contact-draft mt-8 pixel-step-sm border border-primary/50 bg-primary/5 p-5"
            >
              <p className="font-semibold font-pixel text-primary">
                {arcadeEnabled ? "TRANSMISSION BUFFER READY" : "Your email draft is ready."}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Nothing has been sent. Your email app will open the message, and you'll need to
                press Send there.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <PixelButton href={emailDraftUrl}>
                  {arcadeEnabled ? "▶ Dispatch transmission" : "Open email draft"}
                </PixelButton>
                <PixelButton type="button" variant="outline" onClick={() => setEmailDraftUrl(null)}>
                  Edit message
                </PixelButton>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            hidden={Boolean(emailDraftUrl)}
            className={`portfolio-contact-form mt-8 space-y-4 pixel-step border border-border bg-card p-5 shadow-sm sm:p-8 ${
              arcadeEnabled ? "border-primary/50 shadow-[0_0_20px_rgba(185,155,255,0.15)]" : ""
            }`}
          >
            {arcadeEnabled && (
              <div className="flex items-center justify-between border-b border-primary/30 pb-3 font-pixel text-[10px] uppercase text-primary">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
                  <span>TRANSMITTER TERMINAL // SECURE FREQUENCY</span>
                </div>
                <span className="text-muted-foreground">[READY]</span>
              </div>
            )}

            <div>
              <label htmlFor="contact-name" className="mb-1 block text-sm font-medium">
                {arcadeEnabled ? (
                  <span className="font-pixel text-xs text-primary">
                    &gt; ENTER AGENT CALLSIGN [NAME]:
                  </span>
                ) : (
                  "Name"
                )}
              </label>
              <input
                type="text"
                id="contact-name"
                name="name"
                required
                maxLength={MAX_NAME_LENGTH}
                autoComplete="name"
                className={inputClass}
                placeholder={arcadeEnabled ? "> Agent Name" : "Your name"}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1 block text-sm font-medium">
                {arcadeEnabled ? (
                  <span className="font-pixel text-xs text-primary">
                    &gt; ENTER RETURN FREQUENCY [EMAIL]:
                  </span>
                ) : (
                  "Email"
                )}
              </label>
              <input
                type="email"
                id="contact-email"
                name="email"
                required
                pattern=".+@.+[.].{2,63}"
                maxLength={MAX_EMAIL_LENGTH}
                autoComplete="email"
                className={inputClass}
                placeholder={arcadeEnabled ? "> user@network.domain" : "you@example.com"}
                aria-invalid={Boolean(emailError)}
                aria-describedby={
                  emailError
                    ? "contact-email-guidance contact-email-error"
                    : "contact-email-guidance"
                }
                onInvalid={(event) => {
                  event.preventDefault();
                  setEmailError(INVALID_EMAIL_MESSAGE);
                  event.currentTarget.focus();
                }}
                onChange={() => setEmailError("")}
              />
              <p id="contact-email-guidance" className="mt-1 text-xs text-muted-foreground">
                Use a full address, such as you@example.com. This form prepares a draft; nothing is
                sent automatically.
              </p>
              {emailError && (
                <p id="contact-email-error" role="alert" className="mt-1 text-sm text-destructive">
                  {emailError}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1 block text-sm font-medium">
                {arcadeEnabled ? (
                  <span className="font-pixel text-xs text-primary">
                    &gt; ENTER TRANSMISSION DATA [MESSAGE]:
                  </span>
                ) : (
                  "Message"
                )}
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={MAX_MESSAGE_LENGTH}
                rows={5}
                className={`${inputClass} resize-y`}
                placeholder={
                  arcadeEnabled ? "> Type your transmission details here..." : "How can I help?"
                }
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Up to {MAX_MESSAGE_LENGTH} characters.
              </p>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="pt-2">
              <PixelButton type="submit" className="contact-submit">
                <span className="normal-mode-copy">Prepare email draft</span>
                <span className="arcade-mode-copy">▶ TRANSMIT DATA · [PRESS START]</span>
              </PixelButton>
            </div>
          </form>
        </div>
      </Reveal>
    </section>
  );
}
