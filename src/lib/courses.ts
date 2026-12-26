/**
 * Public-facing course catalogue.
 *
 * The ERP only needs codes, years and subjects; the website also needs the
 * eligibility, fee and career copy that counsellors quote. Both are kept in one
 * place so the site and the portal can never drift apart.
 */

export interface PublicCourse {
  /** Matches `Department.id` in `data.ts`. */
  deptId: string;
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  duration: string;
  eligibility: string;
  fees: string;
  seats: number;
  highlights: string[];
  subjects: string[];
  careers: string[];
  /** One-line "who is this for" note used on the cards. */
  forWhom: string;
}

export const PUBLIC_COURSES: PublicCourse[] = [
  {
    deptId: "bca",
    slug: "bca",
    code: "BCA",
    name: "Bachelor of Computer Applications",
    subtitle: "Degree programme · affiliated to MCU Bhopal",
    duration: "3 Years (6 Semesters)",
    eligibility: "10+2 with minimum 50% marks",
    fees: "₹15,000",
    seats: 120,
    forWhom: "After 12th, any stream — build a full software career.",
    highlights: [
      "Industry-relevant curriculum set by the university",
      "Hands-on programming labs — one student per computer",
      "Internship opportunities with local software and accounting firms",
      "Project-based learning in the final semester",
      "Placement and interview assistance from the placement cell",
    ],
    subjects: [
      "Programming in C, C++, Java and Python",
      "Data Structures & Algorithms",
      "Database Management Systems",
      "Web Development (HTML, CSS, JavaScript, PHP)",
      "Software Engineering",
      "Operating Systems & Computer Networks",
      "Major Project & Seminar",
    ],
    careers: [
      "Software Developer",
      "Web Developer",
      "Database Administrator",
      "System Analyst",
      "IT Consultant",
      "Mobile App Developer",
    ],
  },
  {
    deptId: "pgd",
    slug: "pgdca",
    code: "PGDCA",
    name: "Post Graduate Diploma in Computer Applications",
    subtitle: "Postgraduate diploma · fast-track IT career",
    duration: "1 Year (2 Semesters)",
    eligibility: "Graduate in any discipline",
    fees: "₹15,000",
    seats: 60,
    forWhom: "Graduates from any stream who want an IT career in one year.",
    highlights: [
      "Fast-track career programme for graduates",
      "Industry expert faculty and visiting developers",
      "Live project training on a real client brief",
      "100% placement support — interviews arranged on campus",
      "Certificate from a recognised university",
    ],
    subjects: [
      "Advanced Programming (Python, Java)",
      "Data Science & Analytics",
      "Cloud Computing Fundamentals",
      "AI & Machine Learning",
      "Web Technologies (React, Node.js)",
      "Database Management (Oracle / MySQL)",
      "Live Project & Viva",
    ],
    careers: [
      "Data Analyst",
      "Full Stack Developer",
      "AI / ML Engineer",
      "Cloud Solutions Architect",
      "DevOps Engineer",
      "Business Intelligence Analyst",
    ],
  },
  {
    deptId: "dca",
    slug: "dca",
    code: "DCA",
    name: "Diploma in Computer Applications",
    subtitle: "Short diploma · office and computer skills",
    duration: "6 Months (1 Semester)",
    eligibility: "10th Pass or equivalent",
    fees: "₹15,000",
    seats: 60,
    forWhom: "After 10th or 12th — start with computer and office skills.",
    highlights: [
      "Beginner-friendly course, no prior computer knowledge needed",
      "Practical training focus — daily lab periods",
      "Flexible timings — 7:30 AM, 11:00 AM and 4:00 PM batches",
      "Affordable, all-inclusive fee with instalment option",
      "Job-ready skills for office and accounting work",
    ],
    subjects: [
      "Computer Fundamentals",
      "MS Office (Word, Excel, PowerPoint)",
      "Internet & Email",
      "HTML & CSS Basics",
      "Tally ERP with GST",
      "Typing Practice & Practical Lab",
    ],
    careers: [
      "Data Entry Operator",
      "Office Assistant",
      "Accounts Assistant",
      "Computer Operator",
      "Digital Marketing Assistant",
      "Junior Web Designer",
    ],
  },
];

export function courseForDept(deptId: string): PublicCourse | undefined {
  return PUBLIC_COURSES.find((course) => course.deptId === deptId);
}

export function courseBySlug(slug: string): PublicCourse | undefined {
  return PUBLIC_COURSES.find((course) => course.slug === slug);
}
