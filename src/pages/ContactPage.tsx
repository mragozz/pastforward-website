import { useState } from "react";
import { motion } from "motion/react";
import { AnimatedVHS } from "../components/media";
import { FadeIn } from "../components/ui";

type Form = {
  name: string;
  email: string;
  phone: string;
  city: string;
  cityOther: string;
  contactMethod: string; // "text" | "email" | "other"
  contactMethodOther: string;
  referral: string;
  referralOther: string;
  notes: string;
};

const initialForm: Form = {
  name: "",
  email: "",
  phone: "",
  city: "",
  cityOther: "",
  contactMethod: "",
  contactMethodOther: "",
  referral: "",
  referralOther: "",
  notes: "",
};

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwWAafHUL8xiSdebl3WIceF3DBUCfpoxSvfXNTTBAgOGcYSLN-Zj8MpNX4wWFync1Iy/exec";

const FORMATS = ["VHS", "VHS-C", "8mm", "Hi8", "Digital8", "MiniDV", "DVD"];

// Formats where the customer must supply the original playback device
const DEVICE_REQUIRED = ["Hi8", "Digital8", "VHS-C"];
const DEVICE_LABELS: Record<string, string> = {
  "Hi8": "the original Hi8 camcorder",
  "Digital8": "the original Digital8 camcorder",
  "VHS-C": "the original camcorder or a VHS-C adapter (the cassette adapter that lets a VCR play VHS-C tapes)",
};

const CITIES = ["Indianapolis", "Carmel", "Fishers", "Westfield", "Zionsville", "Noblesville", "Avon", "Greenwood", "Other"];
const REFERRAL_SOURCES = ["Facebook", "Friend or Family", "Google Search", "Advertisement", "Nextdoor", "Other"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({
  label, required, children,
}: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-lg font-semibold text-foreground mb-2">
        {label} {required && <span className="text-accent">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full bg-input-background border border-border rounded-xl px-5 py-4 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all";

export default function ContactPage() {
  const [form, setForm] = useState<Form>(initialForm);
  const [formats, setFormats] = useState<Record<string, number>>({});
  const [devices, setDevices] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [formatError, setFormatError] = useState("");

  function set(key: keyof Form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setForm((f) => ({ ...f, email: value }));
    if (emailError) setEmailError("");
  }

  function handleCityChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    setForm((f) => ({
      ...f,
      city: value,
      cityOther: value === "Other" ? f.cityOther : "",
    }));
  }

  function handleReferralChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    setForm((f) => ({
      ...f,
      referral: value,
      referralOther: value === "Other" ? f.referralOther : "",
    }));
  }

  function toggleFormat(fmt: string) {
    if (formatError) setFormatError("");
    setFormats((prev) => {
      if (fmt in prev) {
        const next = { ...prev };
        delete next[fmt];
        return next;
      }
      return { ...prev, [fmt]: 1 };
    });
    // Clear any device answer when a format is unchecked
    setDevices((prev) => {
      if (!(fmt in prev)) return prev;
      const next = { ...prev };
      delete next[fmt];
      return next;
    });
  }

  function changeQty(fmt: string, delta: number) {
    setFormats((prev) => {
      const current = prev[fmt] ?? 1;
      const next = Math.min(999, Math.max(1, current + delta));
      return { ...prev, [fmt]: next };
    });
  }

  function setDevice(fmt: string, value: string) {
    setDevices((prev) => ({ ...prev, [fmt]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!EMAIL_REGEX.test(form.email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    const selected = FORMATS.filter((f) => f in formats);
    if (selected.length === 0) {
      setFormatError("Please select at least one format.");
      return;
    }

    const items = selected.map((f) => ({
      type: f,
      quantity: formats[f],
      hasOriginalDevice: DEVICE_REQUIRED.includes(f) ? devices[f] || "" : "n/a",
    }));

    const payload = { ...form, items };

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    }
  }

  const selectedFormats = FORMATS.filter((f) => f in formats);
  const selectedDeviceFormats = selectedFormats.filter((f) => DEVICE_REQUIRED.includes(f));
  const totalItems = selectedFormats.reduce((sum, f) => sum + formats[f], 0);

  return (
    <>
      {/* Hero */}
      <section
        className="pt-40 pb-20 relative overflow-hidden"
        style={{ background: "linear-gradient(150deg, #113627 0%, #0A2A1F 55%, #071F16 100%)" }}
      >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(201,163,78,0.14) 0%, transparent 65%)", transform: "translate(30%,-30%)" }} />
        <div className="max-w-6xl mx-auto px-6 relative z-10 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <FadeIn>
              <span className="inline-block bg-accent/12 text-accent font-bold text-sm px-5 py-2.5 rounded-full mb-7 tracking-widest uppercase">
                Get Started
              </span>
            </FadeIn>
            <div className="overflow-hidden mb-2">
              <motion.h1
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="font-display font-bold text-foreground leading-[1.08]"
                style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.4rem)" }}
              >
                Ready to preserve
              </motion.h1>
            </div>
            <div className="overflow-hidden mb-8">
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="font-display font-bold leading-[1.08]"
                style={{ fontSize: "clamp(2.6rem, 5.5vw, 4.4rem)" }}
              >
                <em className="not-italic text-accent">your memories?</em>
              </motion.div>
            </div>
            <FadeIn delay={0.45}>
              <p className="text-xl text-foreground/60 leading-relaxed mb-8 max-w-lg">
                Fill out the form and I'll get back to you within 24 hours to
                schedule your free pickup anywhere in the Indianapolis, Carmel, Fishers, Westfield, Zionsville, Noblesville, Avon and Greenwood areas.
              </p>
            </FadeIn>
            <FadeIn delay={0.6}>
              <div className="flex flex-col gap-4 text-base text-foreground/55">
                <div className="flex items-center gap-3"><span className="text-accent font-bold text-lg">✓</span> Free pickup anywhere in the Indianapolis, Carmel, Fishers, Westfield, Zionsville, Noblesville, Avon and Greenwood areas</div>
                <div className="flex items-center gap-3"><span className="text-accent font-bold text-lg">✓</span> Response within 24 hours</div>
                <div className="flex items-center gap-3"><span className="text-accent font-bold text-lg">✓</span> 100% originals returned</div>
              </div>
            </FadeIn>
          </div>

          <FadeIn direction="right" delay={0.2}>
            <motion.div
              animate={{ y: [0, -16, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <AnimatedVHS width={400} />
            </motion.div>
          </FadeIn>
        </div>
      </section>

      {/* Form */}
      <section className="py-24 bg-background">
        <div className="max-w-3xl mx-auto px-6">
          {submitted ? (
            <FadeIn>
              <div className="bg-primary/6 border border-primary/20 rounded-3xl p-16 text-center">
                <h2 className="font-display text-4xl font-bold mb-4">Your order has been received!</h2>
                <p className="text-xl text-foreground/60 mb-8 leading-relaxed">
                  If you didn't get an email confirmation, email me directly at{" "}
                  <a href="mailto:indypastforward@gmail.com"
                    className="text-primary font-bold underline underline-offset-2 hover:text-accent transition-colors">
                    indypastforward@gmail.com
                  </a>
                </p>
                <button
                  onClick={() => {
                    setForm(initialForm);
                    setFormats({});
                    setDevices({});
                    setSubmitted(false);
                    setEmailError("");
                    setFormatError("");
                  }}
                  className="bg-primary text-primary-foreground font-bold px-10 py-4 rounded-2xl hover:bg-[#D9B564] transition-colors text-lg"
                >
                  Submit Another Request
                </button>
              </div>
            </FadeIn>
          ) : (
            <FadeIn>
              <form onSubmit={handleSubmit} className="bg-card rounded-3xl p-8 md:p-12 border border-border shadow-sm space-y-7">
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Your Name" required>
                    <input required type="text" placeholder="Jane Smith" value={form.name} onChange={set("name")} className={inputClass} />
                  </Field>
                  <Field label="Email Address" required>
                    <input
                      required
                      type="email"
                      placeholder="example@email.com"
                      value={form.email}
                      onChange={handleEmailChange}
                      onBlur={() => {
                        if (form.email && !EMAIL_REGEX.test(form.email)) {
                          setEmailError("Please enter a valid email address.");
                        }
                      }}
                      className={inputClass}
                    />
                    {emailError && (
                      <p className="text-accent text-sm mt-2 font-medium">{emailError}</p>
                    )}
                  </Field>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Phone Number">
                    <input type="tel" placeholder="(317) 000-0000" value={form.phone} onChange={set("phone")} className={inputClass} />
                  </Field>
                  <Field label="City" required>
                    <select
                      required
                      value={form.city}
                      onChange={handleCityChange}
                      className={inputClass}
                    >
                      <option value="" disabled>Select your city</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    {form.city === "Other" && (
                      <input
                        required
                        type="text"
                        placeholder="Please specify your city"
                        value={form.cityOther}
                        onChange={set("cityOther")}
                        className={`${inputClass} mt-3`}
                      />
                    )}
                  </Field>
                </div>

                {/* Formats */}
                <Field label="Tape / DVD Formats (select all that apply)" required>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {FORMATS.map((fmt) => {
                      const checked = fmt in formats;
                      return (
                        <label
                          key={fmt}
                          className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer text-lg font-semibold transition-all ${
                            checked
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border bg-input-background text-foreground/80 hover:border-primary/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFormat(fmt)}
                            className="w-5 h-5 shrink-0 cursor-pointer"
                            style={{ accentColor: "#C9A34E" }}
                          />
                          {fmt}
                        </label>
                      );
                    })}
                  </div>
                  {formatError && (
                    <p className="text-accent text-sm mt-2 font-medium">{formatError}</p>
                  )}
                </Field>

                {/* Quantities */}
                {selectedFormats.length > 0 && (
                  <Field label="How many of each?" required>
                    <div className="space-y-3">
                      {selectedFormats.map((fmt) => (
                        <div
                          key={fmt}
                          className="flex items-center justify-between gap-4 bg-input-background border border-border rounded-xl px-5 py-3"
                        >
                          <span className="text-lg font-semibold text-foreground">{fmt}</span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={`Decrease ${fmt} quantity`}
                              onClick={() => changeQty(fmt, -1)}
                              disabled={formats[fmt] <= 1}
                              className="w-11 h-11 rounded-full border border-border text-2xl font-bold text-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer leading-none"
                            >
                              −
                            </button>
                            <span className="w-12 text-center text-xl font-bold text-foreground">
                              {formats[fmt]}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${fmt} quantity`}
                              onClick={() => changeQty(fmt, 1)}
                              className="w-11 h-11 rounded-full border border-border text-2xl font-bold text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer leading-none"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                      <p className="text-right text-foreground/60 text-base pt-1">
                        Total items: <span className="font-bold text-foreground">{totalItems}</span>
                      </p>
                    </div>
                  </Field>
                )}

                {/* Original device disclaimer */}
                {selectedDeviceFormats.length > 0 && (
                  <div className="sticky-note relative p-5">
                    <div className="font-hand text-2xl font-bold text-[#2B1B0E] mb-2 leading-tight">
                      Original device required
                    </div>
                    <div className="text-[#2B1B0E]/75 text-base mb-4">
                      I am not able to transfer {selectedDeviceFormats.join(", ")} without the original playback device,
                      so you would need to provide it at pickup. Do you still have it?
                    </div>
                    <div className="space-y-4">
                      {selectedDeviceFormats.map((fmt) => (
                        <div key={fmt}>
                          <div className="text-[#2B1B0E] font-semibold mb-2">
                            {fmt}: do you have {DEVICE_LABELS[fmt]}?
                          </div>
                          <div className="flex gap-6">
                            <label className="flex items-center gap-2 text-[#2B1B0E] font-semibold cursor-pointer">
                              <input
                                required
                                type="radio"
                                name={`device-${fmt}`}
                                value="yes"
                                checked={devices[fmt] === "yes"}
                                onChange={() => setDevice(fmt, "yes")}
                              />
                              Yes
                            </label>
                            <label className="flex items-center gap-2 text-[#2B1B0E] font-semibold cursor-pointer">
                              <input
                                required
                                type="radio"
                                name={`device-${fmt}`}
                                value="no"
                                checked={devices[fmt] === "no"}
                                onChange={() => setDevice(fmt, "no")}
                              />
                              No
                            </label>
                          </div>
                          {devices[fmt] === "no" && (
                            <p className="text-[#8A2B1F] text-base font-semibold mt-2">
                              Without the original device it is unlikely I will be able to transfer your {fmt} tapes.
                              You are still welcome to submit your request and mention it in the notes below, and I can see if there is anything I can figure out.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Field label="Preferred Method of Communication" required>
                  <select
                    required
                    value={form.contactMethod}
                    onChange={set("contactMethod")}
                    className={inputClass}
                  >
                    <option value="" disabled>Select an option</option>
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="other">Other</option>
                  </select>
                  {form.contactMethod === "other" && (
                    <input
                      type="text"
                      placeholder="Please specify..."
                      value={form.contactMethodOther}
                      onChange={set("contactMethodOther")}
                      className={`${inputClass} mt-3`}
                    />
                  )}
                </Field>

                <Field label="How Did You Hear About Us?" required>
                  <select
                    required
                    value={form.referral}
                    onChange={handleReferralChange}
                    className={inputClass}
                  >
                    <option value="" disabled>Select an option</option>
                    {REFERRAL_SOURCES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  {form.referral === "Other" && (
                    <input
                      required
                      type="text"
                      placeholder="Please specify..."
                      value={form.referralOther}
                      onChange={set("referralOther")}
                      className={`${inputClass} mt-3`}
                    />
                  )}
                </Field>

                <Field label="Additional Notes">
                  <textarea
                    rows={4}
                    placeholder="Special requests? Questions about your tapes? Anything else I should know..."
                    value={form.notes}
                    onChange={set("notes")}
                    className={`${inputClass} resize-none`}
                  />
                </Field>

                {/* Editing note */}
                <div className="sticky-note relative flex items-start gap-4 p-5">
                  <span className="text-2xl shrink-0 text-[#C9A34E] font-bold">+</span>
                  <div>
                    <div className="font-hand text-2xl font-bold text-[#2B1B0E] mb-1 leading-tight">Need some editing done?</div>
                    <div className="text-[#2B1B0E]/75 text-base">
                      Combining multiple tapes into one video, or splitting one into separate clips $20/hr. Just mention what you'd like in your notes above.
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-accent text-accent-foreground text-xl font-bold py-5 rounded-2xl hover:bg-[#F0DA96] transition-colors shadow-xl shadow-accent/20 cursor-pointer"
                  >
                    Send My Order Request →
                  </motion.button>
                  <p className="text-center text-muted-foreground mt-5 text-lg">
                    Not ready to start your order yet? Feel free to reach out with any questions at{" "}
                    <a href="mailto:indypastforward@gmail.com"
                      className="text-primary font-semibold hover:underline underline-offset-2">
                      indypastforward@gmail.com
                    </a>
                  </p>
                </div>
              </form>
            </FadeIn>
          )}
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-16 bg-secondary">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { title: "100% Private", body: "Your videos are never shared or stored after delivery." },
              { title: "Fast Response", body: "I respond to every inquiry within 24 hours, usually much sooner." },
              { title: "Personal Service", body: "A real person handles your memories from start to finish." },
            ].map((t, i) => (
              <FadeIn key={i} delay={i * 0.12}>
                <div className="bg-card rounded-2xl p-7 border border-border text-center">
                  <h3 className="font-display text-xl font-bold mb-2">{t.title}</h3>
                  <p className="text-foreground/60 leading-relaxed">{t.body}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
