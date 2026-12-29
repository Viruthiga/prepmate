// Resume form configuration, the empty resume and an example visitors can load.

export const RESUME_TEMPLATES = [
  {
    id: "classic",
    label: "Classic",
    description: "Centred serif headings. A safe choice for any company.",
  },
  { id: "modern", label: "Modern", description: "Royal blue accents and clear section labels." },
  {
    id: "sidebar",
    label: "Sidebar",
    description: "Contact details and skills in a navy side column.",
  },
];

export const PERSONAL_FIELDS = [
  { name: "fullName", label: "Full name", autoComplete: "name" },
  { name: "headline", label: "Headline", placeholder: "Computer science graduate" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    autoComplete: "tel",
    placeholder: "+91 98765 43210",
  },
  { name: "location", label: "City", placeholder: "Chennai, Tamil Nadu" },
  { name: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/yourname" },
  { name: "github", label: "GitHub or portfolio", placeholder: "github.com/yourname" },
  { name: "summary", label: "Career summary", multiline: true, wide: true },
];

/** Sections made of repeated entries. Each field is one input of an entry. */
export const LIST_SECTIONS = [
  {
    key: "education",
    title: "Education",
    singular: "education",
    fields: [
      { name: "degree", label: "Degree or course" },
      { name: "institution", label: "College or school" },
      { name: "period", label: "Years", placeholder: "2023 – 2027" },
      { name: "score", label: "CGPA or percentage", placeholder: "8.4 CGPA" },
    ],
  },
  {
    key: "skills",
    title: "Skills",
    singular: "skill group",
    fields: [
      { name: "group", label: "Group", placeholder: "Languages" },
      { name: "items", label: "Skills, separated by commas", placeholder: "Java, Python, SQL" },
    ],
  },
  {
    key: "projects",
    title: "Projects",
    singular: "project",
    fields: [
      { name: "name", label: "Project name" },
      { name: "technologies", label: "Technologies used" },
      { name: "period", label: "Dates" },
      {
        name: "details",
        label: "What you did, one point on each line",
        multiline: true,
        wide: true,
      },
    ],
  },
  {
    key: "experience",
    title: "Internship and experience",
    singular: "experience",
    fields: [
      { name: "role", label: "Role" },
      { name: "company", label: "Company" },
      { name: "period", label: "Dates" },
      {
        name: "details",
        label: "What you did, one point on each line",
        multiline: true,
        wide: true,
      },
    ],
  },
  {
    key: "certifications",
    title: "Certifications",
    singular: "certification",
    fields: [
      { name: "name", label: "Certificate" },
      { name: "issuer", label: "Issued by" },
      { name: "period", label: "Year" },
    ],
  },
  {
    key: "achievements",
    title: "Achievements",
    singular: "achievement",
    fields: [{ name: "text", label: "Achievement", wide: true }],
  },
  {
    key: "languages",
    title: "Languages",
    singular: "language",
    fields: [
      { name: "name", label: "Language", placeholder: "English" },
      { name: "proficiency", label: "Proficiency", placeholder: "Fluent" },
    ],
  },
];

export function emptyEntry(section) {
  return Object.fromEntries(section.fields.map((field) => [field.name, ""]));
}

export function emptyResume() {
  return {
    template: "modern",
    personal: Object.fromEntries(PERSONAL_FIELDS.map((field) => [field.name, ""])),
    ...Object.fromEntries(LIST_SECTIONS.map((section) => [section.key, []])),
  };
}

export const exampleResume = {
  personal: {
    fullName: "Ananya Rao",
    headline: "Computer science student and web developer",
    email: "ananya.rao@example.com",
    phone: "+91 90000 00000",
    location: "Bengaluru, Karnataka",
    linkedin: "linkedin.com/in/example",
    github: "github.com/example",
    summary:
      "Final-year computer science student who enjoys building practical web applications. Comfortable with React, Node.js and SQL, and looking for a graduate software role.",
  },
  education: [
    {
      degree: "B.Tech, Computer Science",
      institution: "Sample Institute of Technology",
      period: "2023 – 2027",
      score: "8.4 CGPA",
    },
    {
      degree: "Class XII, Science",
      institution: "Example Public School",
      period: "2021 – 2023",
      score: "91%",
    },
  ],
  skills: [
    { group: "Languages", items: "Java, Python, JavaScript, SQL" },
    { group: "Web", items: "React, Node.js, Express, Tailwind CSS" },
    { group: "Tools", items: "Git, Postman, VS Code" },
  ],
  projects: [
    {
      name: "Library management system",
      technologies: "React, Express, MySQL",
      period: "Jan – Apr 2026",
      details:
        "Built the issue and return screens for a department library.\nDesigned the database tables and wrote the search queries.\nAdded reminders for overdue books.",
    },
  ],
  experience: [
    {
      role: "Web development intern",
      company: "Example Software Labs",
      period: "May – Jul 2026",
      details:
        "Fixed accessibility issues in a customer form.\nWrote reusable React components with a senior developer.",
    },
  ],
  certifications: [{ name: "Database fundamentals", issuer: "Example Learning", period: "2025" }],
  achievements: [{ text: "Second place in the college coding contest, 2025" }],
  languages: [
    { name: "English", proficiency: "Fluent" },
    { name: "Tamil", proficiency: "Native" },
  ],
};
