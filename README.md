# College ERP

A college management (ERP) web application built with **Next.js 16** (App Router),
**TypeScript**, and **Tailwind CSS v4**.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Scripts

| Command         | Description                        |
| --------------- | ---------------------------------- |
| `npm run dev`   | Start the development server       |
| `npm run build` | Create a production build          |
| `npm start`     | Serve the production build         |
| `npm run lint`  | Run ESLint                         |

## Project structure

```
src/
└── app/
    ├── layout.tsx    # Root layout (fonts, metadata)
    ├── page.tsx      # Landing page listing ERP modules
    └── globals.css   # Tailwind import + theme tokens
```

## Roadmap

- [ ] Authentication (students / faculty / admin roles)
- [ ] Students & admissions
- [ ] Faculty & departments
- [ ] Courses & subjects
- [ ] Attendance tracking
- [ ] Exams & results
- [ ] Fees & payments
