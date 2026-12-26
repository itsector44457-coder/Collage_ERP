export interface GalleryItem {
  id: string;
  title: string;
  programme: string;
  year: number;
  medium: string;
  image: string;
  width: number;
  height: number;
  blurb: string;
}

/** Campus photographs shown on the public gallery and the homepage strip. */
export const GALLERY: GalleryItem[] = [
  {
    id: "campus-entrance",
    title: "Campus entrance, Patrakar Colony",
    programme: "Campus",
    year: 1,
    medium: "Campus",
    image: "/images/campus-front.jpg",
    width: 1200,
    height: 800,
    blurb:
      "The institute building on Bajrang Garh Bypass Road — labs on the first floor, classrooms and the office on the ground floor.",
  },
  {
    id: "computer-lab",
    title: "Practical class in the computer lab",
    programme: "Labs",
    year: 2,
    medium: "Labs",
    image: "/images/lab-computers.jpg",
    width: 1200,
    height: 800,
    blurb:
      "Each student works on a separate machine. BCA second-year batch running a DBMS practical with faculty support.",
  },
  {
    id: "project-lab",
    title: "Final-semester project lab",
    programme: "Academics",
    year: 3,
    medium: "Labs",
    image: "/images/project-work.jpg",
    width: 1200,
    height: 800,
    blurb:
      "Project work in the final semester — billing software, school management portals and Python data dashboards, guided by a mentor.",
  },
  {
    id: "classroom",
    title: "Theory lecture with projector",
    programme: "Academics",
    year: 1,
    medium: "Academics",
    image: "/images/classroom.jpg",
    width: 1200,
    height: 800,
    blurb:
      "Theory papers are taught in projector classrooms, with revision classes before the university examination.",
  },
  {
    id: "library",
    title: "Library and reading room",
    programme: "Campus",
    year: 1,
    medium: "Campus",
    image: "/images/library.jpg",
    width: 1200,
    height: 800,
    blurb:
      "Computer science, mathematics and competitive-exam titles, with a quiet reading room open through the day.",
  },
  {
    id: "certificate-day",
    title: "Certificate distribution ceremony",
    programme: "Events",
    year: 1,
    medium: "Events",
    image: "/images/certificate-day.jpg",
    width: 1200,
    height: 800,
    blurb:
      "DCA and PGDCA certificates handed over at the annual ceremony, along with prizes for the best projects of the year.",
  },
  {
    id: "admission-counselling",
    title: "Admission counselling desk",
    programme: "Admissions",
    year: 1,
    medium: "Events",
    image: "/images/admission-office.jpg",
    width: 1200,
    height: 800,
    blurb:
      "Course, batch timing and fee instalments are discussed at the counselling desk before documents are verified.",
  },
];

export const GALLERY_MEDIA = ["All", ...Array.from(new Set(GALLERY.map((item) => item.medium)))];
