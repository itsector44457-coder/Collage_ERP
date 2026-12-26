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

/** Student work shown on the public gallery and the degree-show section. */
export const GALLERY: GalleryItem[] = [
  {
    id: "geometric-poster",
    title: "Geometric poster series",
    programme: "Graphic Design",
    year: 3,
    medium: "Poster",
    image: "/images/work-1.webp",
    width: 832,
    height: 1248,
    blurb:
      "A three-poster set built on a modular grid, exploring overlap and scale for a campus film festival.",
  },
  {
    id: "form-bau",
    title: "FORM / BAU exhibition identity",
    programme: "Graphic Design",
    year: 4,
    medium: "Poster",
    image: "/images/gallery-poster.webp",
    width: 832,
    height: 1248,
    blurb:
      "Exhibition poster for a typography show — heavy grotesque letterforms with a single amber accent and print registration marks.",
  },
  {
    id: "chocolate-packaging",
    title: "Bean & Bloom chocolate packaging",
    programme: "Graphic Design",
    year: 3,
    medium: "Packaging",
    image: "/images/gallery-packaging.webp",
    width: 1024,
    height: 1024,
    blurb:
      "Structural packaging study with foil-stamped geometry on matte stock, photographed for the portfolio.",
  },
  {
    id: "magazine-spread",
    title: "Quarterly magazine spread",
    programme: "Graphic Design",
    year: 2,
    medium: "Editorial",
    image: "/images/gallery-editorial.webp",
    width: 1200,
    height: 800,
    blurb:
      "Editorial layout exercise — asymmetric grid, duotone photography and a strict typographic hierarchy.",
  },
  {
    id: "studio-mascot",
    title: "Roku, the studio mascot",
    programme: "Animation & VFX",
    year: 3,
    medium: "3D",
    image: "/images/gallery-character.webp",
    width: 1024,
    height: 1024,
    blurb:
      "Character design and look-dev for a friendly robot mascot, modelled and lit in Blender for the animation jury.",
  },
  {
    id: "music-ident",
    title: "Motion ident for a music app",
    programme: "Animation & VFX",
    year: 4,
    medium: "Motion",
    image: "/images/work-2.webp",
    width: 1000,
    height: 1000,
    blurb:
      "A six-second logo ident built from extruded ribbons, rendered with procedural materials and sound design.",
  },
  {
    id: "fintech-ui",
    title: "Fintech app design system",
    programme: "UI/UX Design",
    year: 3,
    medium: "UI/UX",
    image: "/images/gallery-ui.webp",
    width: 1200,
    height: 675,
    blurb:
      "Component library, colour tokens and three core flows for a savings app, tested with twelve users.",
  },
  {
    id: "booking-app",
    title: "Booking app interface",
    programme: "UI/UX Design",
    year: 3,
    medium: "UI/UX",
    image: "/images/work-3.webp",
    width: 1000,
    height: 667,
    blurb:
      "High-fidelity screens for a travel booking flow, presented as a design-system case study.",
  },
  {
    id: "monsoon-nights",
    title: "Monsoon Nights — short film still",
    programme: "Multimedia Production",
    year: 4,
    medium: "Film",
    image: "/images/gallery-film.webp",
    width: 1200,
    height: 514,
    blurb:
      "Graded still from a diploma short film shot on location in old Bhopal — available light, practicals and rain rigs.",
  },
];

export const GALLERY_MEDIA = ["All", ...Array.from(new Set(GALLERY.map((item) => item.medium)))];
