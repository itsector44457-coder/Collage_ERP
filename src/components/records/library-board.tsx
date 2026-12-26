"use client";

import { useMemo, useState } from "react";
import { Badge, SectionCard, StatCard, cn } from "@/components/ui";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import { STUDENTS } from "@/lib/data";
import { inr, number, prettyDate } from "@/lib/format";
import { fineFor, useLibrary, type Book } from "@/lib/library";
import { useProgrammes } from "@/lib/programmes";
import { mergeList, useRecords } from "@/lib/records";
import type { Student } from "@/lib/types";

interface BookForm {
  id?: string;
  title: string;
  author: string;
  isbn: string;
  programme: string;
  copies: string;
  shelf: string;
}

interface IssueForm {
  bookId: string;
  studentId: string;
  memberName: string;
  roll: string;
  days: string;
}

export function LibraryBoard() {
  const library = useLibrary();
  const { programmes } = useProgrammes();
  const records = useRecords();
  const students = useMemo(
    () => mergeList<Student>(STUDENTS, records.students).filter((student) => student.status !== "Passed out"),
    [records.students],
  );

  const [query, setQuery] = useState("");
  const [programme, setProgramme] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [bookForm, setBookForm] = useState<BookForm | null>(null);
  const [issueForm, setIssueForm] = useState<IssueForm | null>(null);
  const [error, setError] = useState("");

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return library.books
      .filter((book) => {
        if (programme && book.programme !== programme) return false;
        if (onlyAvailable && library.issuedFor(book.id).length >= book.copies) return false;
        if (!q) return true;
        return `${book.title} ${book.author} ${book.isbn} ${book.shelf}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [library, query, programme, onlyAvailable]);

  const openIssues = library.issues.filter((row) => !row.returnedOn);
  const history = library.issues.filter((row) => row.returnedOn).slice(0, 25);

  function openAddBook() {
    setError("");
    setBookForm({ title: "", author: "", isbn: "", programme: programmes[0]?.code ?? "Common", copies: "5", shelf: "" });
  }

  function openEditBook(book: Book) {
    setError("");
    setBookForm({
      id: book.id,
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      programme: book.programme,
      copies: String(book.copies),
      shelf: book.shelf,
    });
  }

  function saveBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookForm) return;
    if (!bookForm.title.trim() || !bookForm.author.trim()) {
      setError("Title and author are required.");
      return;
    }
    const record = {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      isbn: bookForm.isbn.trim(),
      programme: bookForm.programme,
      copies: Math.max(1, Number(bookForm.copies) || 1),
      shelf: bookForm.shelf.trim() || "—",
    };
    if (bookForm.id) library.updateBook({ ...record, id: bookForm.id });
    else library.addBook(record);
    setBookForm(null);
  }

  function openIssue(book: Book) {
    setError("");
    const first = students[0];
    setIssueForm({
      bookId: book.id,
      studentId: first?.id ?? "",
      memberName: first?.name ?? "",
      roll: first?.roll ?? "",
      days: "14",
    });
  }

  function saveIssue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!issueForm) return;
    if (!issueForm.memberName.trim() || !issueForm.roll.trim()) {
      setError("Member name and roll number are required.");
      return;
    }
    const record = library.issueBook({
      bookId: issueForm.bookId,
      memberName: issueForm.memberName,
      roll: issueForm.roll,
      studentId: issueForm.studentId || undefined,
      days: Math.max(1, Number(issueForm.days) || 14),
    });
    if (!record) {
      setError("All copies of this title are already issued.");
      return;
    }
    setIssueForm(null);
  }

  const selectedBook = issueForm ? library.books.find((book) => book.id === issueForm.bookId) : null;

  return (
    <>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Titles" value={number(library.counts.titles)} hint={`${number(library.counts.copies)} copies in the reading room`} />
        <StatCard label="Issued" value={number(library.counts.issued)} hint="Currently with students" accent="saffron" />
        <StatCard label="Overdue" value={number(library.counts.overdue)} hint="Past the due date" accent={library.counts.overdue > 0 ? "danger" : "green"} />
        <StatCard label="Fine due" value={inr(library.counts.fine)} hint="₹2 per late day" accent="navy" />
      </div>

      <SectionCard
        title={`Book catalogue (${number(filteredBooks.length)})`}
        description="Add, edit or remove titles and issue a copy to a student — the register keeps every issue and return."
        bodyClassName="px-0 py-0"
        action={
          <button type="button" className={PRIMARY_BUTTON} onClick={openAddBook}>
            + Add book
          </button>
        }
      >
        <div className="grid gap-2 border-b border-line px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, author, ISBN or shelf"
          />
          <SelectInput value={programme} onChange={(event) => setProgramme(event.target.value)}>
            <option value="">All programmes</option>
            {programmes.map((dept) => (
              <option key={dept.id} value={dept.code}>
                {dept.code}
              </option>
            ))}
            <option value="Common">Common</option>
          </SelectInput>
          <label className="flex items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) => setOnlyAvailable(event.target.checked)}
            />
            Only titles with a free copy
          </label>
          <p className="self-center text-right text-xs text-muted">
            {number(library.counts.issued)} copies out
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-3 py-2 font-semibold">Title</th>
                <th className="px-3 py-2 font-semibold">Author</th>
                <th className="px-3 py-2 font-semibold">Programme</th>
                <th className="px-3 py-2 font-semibold">Shelf</th>
                <th className="px-3 py-2 font-semibold">Copies</th>
                <th className="px-3 py-2 font-semibold">Available</th>
                <th className="px-3 py-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredBooks.map((book) => {
                const out = library.issuedFor(book.id).length;
                const available = book.copies - out;
                return (
                  <tr key={book.id}>
                    <td className="px-3 py-2">
                      <p className="font-medium text-ink">{book.title}</p>
                      <p className="font-mono text-[11px] text-muted">{book.isbn}</p>
                    </td>
                    <td className="px-3 py-2 text-muted">{book.author}</td>
                    <td className="px-3 py-2 text-ink">{book.programme}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-muted">{book.shelf}</td>
                    <td className="px-3 py-2 text-muted">{book.copies}</td>
                    <td className="px-3 py-2">
                      <Badge tone={available > 0 ? "success" : "danger"}>
                        {available > 0 ? `${available} free` : "All issued"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page disabled:opacity-50"
                          disabled={available <= 0}
                          onClick={() => openIssue(book)}
                        >
                          Issue
                        </button>
                        <button
                          type="button"
                          className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink hover:bg-page"
                          onClick={() => openEditBook(book)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Remove “${book.title}”? Open issue records for this title are removed too.`,
                              )
                            ) {
                              library.removeBook(book.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        title={`Issued register (${number(openIssues.length)})`}
        description="Overdue rows show the fine calculated at ₹2 per late day. Returning a copy writes it to the history below."
        bodyClassName="px-0 py-0"
      >
        {openIssues.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">
            No copy is out at the moment. Use <strong className="text-ink">Issue</strong> on a title above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Book</th>
                  <th className="px-3 py-2 font-semibold">Member</th>
                  <th className="px-3 py-2 font-semibold">Issued</th>
                  <th className="px-3 py-2 font-semibold">Due</th>
                  <th className="px-3 py-2 font-semibold">Fine</th>
                  <th className="px-3 py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {openIssues.map((row) => {
                  const fine = fineFor(row);
                  return (
                    <tr key={row.id} className={cn(fine > 0 && "bg-rose-50/40")}>
                      <td className="px-3 py-2 text-ink">{row.bookTitle}</td>
                      <td className="px-3 py-2">
                        <p className="text-ink">{row.memberName}</p>
                        <p className="font-mono text-[11px] text-muted">{row.roll}</p>
                      </td>
                      <td className="px-3 py-2 text-muted">{prettyDate(row.issuedOn)}</td>
                      <td className="px-3 py-2 text-muted">{prettyDate(row.dueOn)}</td>
                      <td className="px-3 py-2">
                        {fine > 0 ? (
                          <span className="font-semibold text-rose-700">{inr(fine)}</span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                          onClick={() => library.returnBook(row.id)}
                        >
                          Return
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {history.length > 0 ? (
          <div className="border-t border-line">
            <p className="px-4 py-2 text-[11px] font-semibold tracking-wide text-muted uppercase">
              Returned — last 25
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-line">
                  {history.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-1.5 text-ink">{row.bookTitle}</td>
                      <td className="px-3 py-1.5 text-muted">
                        {row.memberName} · {row.roll}
                      </td>
                      <td className="px-3 py-1.5 text-muted">due {prettyDate(row.dueOn)}</td>
                      <td className="px-3 py-1.5 text-muted">returned {prettyDate(row.returnedOn ?? "")}</td>
                      <td className="px-3 py-1.5 text-right text-muted">
                        {fineFor(row) > 0 ? `fine ${inr(fineFor(row))}` : "no fine"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </SectionCard>

      {bookForm ? (
        <Modal
          title={bookForm.id ? "Edit book" : "Add book"}
          description="Catalogue entries appear in the issue desk immediately."
          onClose={() => setBookForm(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setBookForm(null)}>
                Cancel
              </button>
              <button type="submit" form="book-form" className={PRIMARY_BUTTON}>
                Save book
              </button>
            </>
          }
        >
          <form id="book-form" onSubmit={saveBook} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Title *">
                <TextInput
                  value={bookForm.title}
                  onChange={(event) => setBookForm({ ...bookForm, title: event.target.value })}
                  placeholder="Data Structures Using C"
                />
              </Field>
            </div>
            <Field label="Author *">
              <TextInput
                value={bookForm.author}
                onChange={(event) => setBookForm({ ...bookForm, author: event.target.value })}
              />
            </Field>
            <Field label="ISBN">
              <TextInput
                value={bookForm.isbn}
                onChange={(event) => setBookForm({ ...bookForm, isbn: event.target.value })}
              />
            </Field>
            <Field label="Programme">
              <SelectInput
                value={bookForm.programme}
                onChange={(event) => setBookForm({ ...bookForm, programme: event.target.value })}
              >
                {programmes.map((dept) => (
                  <option key={dept.id} value={dept.code}>
                    {dept.code}
                  </option>
                ))}
                <option value="Common">Common</option>
              </SelectInput>
            </Field>
            <Field label="Copies">
              <TextInput
                type="number"
                min={1}
                value={bookForm.copies}
                onChange={(event) => setBookForm({ ...bookForm, copies: event.target.value })}
              />
            </Field>
            <Field label="Shelf">
              <TextInput
                value={bookForm.shelf}
                onChange={(event) => setBookForm({ ...bookForm, shelf: event.target.value })}
                placeholder="A-1"
              />
            </Field>
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}
          </form>
        </Modal>
      ) : null}

      {issueForm && selectedBook ? (
        <Modal
          title="Issue book"
          description={`${selectedBook.title} · ${library.issuedFor(selectedBook.id).length}/${selectedBook.copies} copies out`}
          onClose={() => setIssueForm(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setIssueForm(null)}>
                Cancel
              </button>
              <button type="submit" form="issue-form" className={PRIMARY_BUTTON}>
                Issue copy
              </button>
            </>
          }
        >
          <form id="issue-form" onSubmit={saveIssue} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Student" hint="Pick from the student register">
                <SelectInput
                  value={issueForm.studentId}
                  onChange={(event) => {
                    const student = students.find((item) => item.id === event.target.value);
                    setIssueForm({
                      ...issueForm,
                      studentId: event.target.value,
                      memberName: student?.name ?? issueForm.memberName,
                      roll: student?.roll ?? issueForm.roll,
                    });
                  }}
                >
                  <option value="">Other member</option>
                  {students.slice(0, 200).map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} · {student.roll} · {student.deptCode}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <Field label="Member name *">
              <TextInput
                value={issueForm.memberName}
                onChange={(event) => setIssueForm({ ...issueForm, memberName: event.target.value })}
              />
            </Field>
            <Field label="Roll / staff id *">
              <TextInput
                value={issueForm.roll}
                onChange={(event) => setIssueForm({ ...issueForm, roll: event.target.value })}
              />
            </Field>
            <Field label="Loan period (days)">
              <SelectInput
                value={issueForm.days}
                onChange={(event) => setIssueForm({ ...issueForm, days: event.target.value })}
              >
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="21">21 days</option>
                <option value="30">30 days</option>
              </SelectInput>
            </Field>
            {error ? (
              <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 sm:col-span-2">
                {error}
              </p>
            ) : null}
            <p className="rounded border border-line bg-page px-3 py-2 text-[11.5px] text-muted sm:col-span-2">
              Due date is calculated from today. Fine of ₹2 per late day applies after the due date.
            </p>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
