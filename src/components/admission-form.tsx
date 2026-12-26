"use client";

import Link from "next/link";
import { useState } from "react";
import { addEnquiry, type Enquiry, type EnquiryDocument } from "@/lib/enquiries";

export interface ProgrammeOption {
  id: string;
  code: string;
  name: string;
}

const ENTRY_YEARS = ["2027", "2026"];

const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const MAX_FILES = 2;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];

function prettySize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdmissionForm({ programmes }: { programmes: ProgrammeOption[] }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [programme, setProgramme] = useState(programmes[0]?.id ?? "gd");
  const [entryYear, setEntryYear] = useState(ENTRY_YEARS[0]);
  const [message, setMessage] = useState("");
  const [documents, setDocuments] = useState<EnquiryDocument[]>([]);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Enquiry | null>(null);

  const input =
    "h-11 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none";
  const label = "text-[11px] font-semibold uppercase tracking-wide text-muted";

  async function pickFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError("");
    const incoming = Array.from(fileList);

    if (documents.length + incoming.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files (portfolio PDF or marksheet images).`);
      return;
    }

    for (const file of incoming) {
      if (!ALLOWED.includes(file.type)) {
        setError(`${file.name}: only PDF, JPG or PNG files are accepted.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`${file.name} is ${prettySize(file.size)} — please keep each file under 1.5 MB.`);
        return;
      }
    }

    const read = await Promise.all(
      incoming.map(
        (file) =>
          new Promise<EnquiryDocument>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                name: file.name,
                type: file.type,
                size: file.size,
                dataUrl: String(reader.result ?? ""),
              });
            reader.onerror = () => reject(new Error("read failed"));
            reader.readAsDataURL(file);
          }),
      ),
    ).catch(() => []);

    if (read.length === 0) {
      setError("Could not read that file — please try another one.");
      return;
    }
    setDocuments((current) => [...current, ...read]);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 3) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a 10-digit mobile number.");
      return;
    }

    const enquiry = addEnquiry({
      name,
      email,
      phone,
      programme: programmes.find((item) => item.id === programme)?.name ?? programme,
      entryYear,
      message,
      documents,
    });
    setSubmitted(enquiry);
  }

  if (submitted) {
    return (
      <div className="rounded-sm border border-emerald-200 bg-emerald-50 p-5 shadow-sm sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Enquiry received
        </p>
        <h3 className="mt-2 font-serif text-xl text-emerald-900">
          Thank you, {submitted.name.split(" ")[0]}.
        </h3>
        <p className="mt-2 text-[13px] leading-6 text-emerald-900/80">
          Your enquiry reference is{" "}
          <span className="font-mono font-semibold">{submitted.reference}</span>. The admissions
          office will call you on {submitted.phone} within two working days. Please carry this
          reference number in any correspondence.
        </p>
        <dl className="mt-4 grid gap-2 rounded border border-emerald-200 bg-white p-3 text-[12.5px] sm:grid-cols-2">
          <div>
            <dt className="text-muted">Programme</dt>
            <dd className="font-medium text-ink">{submitted.programme}</dd>
          </div>
          <div>
            <dt className="text-muted">Entry year</dt>
            <dd className="font-medium text-ink">{submitted.entryYear}</dd>
          </div>
          <div>
            <dt className="text-muted">Email</dt>
            <dd className="break-all font-medium text-ink">{submitted.email}</dd>
          </div>
          <div>
            <dt className="text-muted">Saved</dt>
            <dd className="font-medium text-ink">In this browser (demo)</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setName("");
              setEmail("");
              setPhone("");
              setMessage("");
              setDocuments([]);
            }}
            className="rounded-sm bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Submit another enquiry
          </button>
          <Link
            href="/#programmes"
            className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            Back to programmes
          </Link>
        </div>
        {submitted.documents.length > 0 ? (
          <p className="mt-3 rounded border border-emerald-200 bg-white px-3 py-2 text-[11px] text-emerald-800">
            {submitted.documents.length} document
            {submitted.documents.length > 1 ? "s" : ""} attached:{" "}
            {submitted.documents.map((document) => document.name).join(", ")}
          </p>
        ) : null}
        <p className="mt-3 text-[11px] text-emerald-800/70">
          office can see this enquiry under Administration → Admission enquiries.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-3 rounded-sm border border-line bg-white p-5 shadow-lg shadow-brand/5 sm:grid-cols-2 sm:p-6"
    >
      <div className="sm:col-span-2">
        <h2 className="font-serif text-xl text-brand">Admission enquiry</h2>
        <p className="mt-1 text-[12.5px] text-muted">
          Fill this form and the admissions office will call you back. Fields marked * are required.
        </p>
      </div>

      {error ? (
        <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 sm:col-span-2">
          {error}
        </p>
      ) : null}

      <label className="flex flex-col gap-1 sm:col-span-2">
        <span className={label}>Full name *</span>
        <input
          className={input}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Ananya Sharma"
          required
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className={label}>Email *</span>
        <input
          type="email"
          className={input}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className={label}>Mobile *</span>
        <input
          className={input}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+91 98765 43210"
          required
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className={label}>Programme</span>
        <select
          className={input}
          value={programme}
          onChange={(event) => setProgramme(event.target.value)}
        >
          {programmes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code} — {item.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className={label}>Entry year</span>
        <select
          className={input}
          value={entryYear}
          onChange={(event) => setEntryYear(event.target.value)}
        >
          {ENTRY_YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 sm:col-span-2">
        <span className={label}>Message</span>
        <textarea
          className="min-h-24 w-full rounded-sm border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:ring-1 focus:ring-brand focus:outline-none"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Portfolio, eligibility or campus visit questions"
        />
      </label>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <span className={label}>Portfolio / documents (optional)</span>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-brand/30 bg-page/60 px-3 py-2 text-xs font-semibold text-brand hover:border-brand/60">
            Attach files
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              className="sr-only"
              onChange={(event) => {
                void pickFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </label>
          <span className="text-[11px] text-muted">
            Up to {MAX_FILES} files · PDF, JPG or PNG · max 1.5 MB each
          </span>
        </div>
        {documents.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {documents.map((document) => (
              <li
                key={`${document.name}-${document.size}`}
                className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] text-ink"
              >
                <span className="max-w-40 truncate font-medium">{document.name}</span>
                <span className="text-muted">{prettySize(document.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${document.name}`}
                  onClick={() =>
                    setDocuments((current) => current.filter((item) => item.name !== document.name))
                  }
                  className="text-rose-600 hover:text-rose-800"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button
          type="submit"
          className="rounded-sm bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark"
        >
          Submit enquiry
        </button>
        <p className="text-[11px] text-muted">
          Saved in this browser for the demo · no data leaves the device.
        </p>
      </div>
    </form>
  );
}
