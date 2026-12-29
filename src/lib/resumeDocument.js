import { LIST_SECTIONS } from "@/data/resume";

const join = (parts, separator) => parts.filter(Boolean).join(separator);
const lines = (text) =>
  text
    .split("\n")
    .map((line) => line.trim().replace(/^[-•*]\s*/, ""))
    .filter(Boolean);

// How each kind of entry becomes a heading, a second line, dates and bullet points.
const toItem = {
  education: (entry) => ({
    heading: entry.degree,
    detail: join([entry.institution, entry.score], ", "),
    period: entry.period,
  }),
  skills: (entry) => ({ label: entry.group, text: entry.items }),
  projects: (entry) => ({
    heading: entry.name,
    detail: entry.technologies,
    period: entry.period,
    bullets: lines(entry.details),
  }),
  experience: (entry) => ({
    heading: entry.role,
    detail: entry.company,
    period: entry.period,
    bullets: lines(entry.details),
  }),
  certifications: (entry) => ({ heading: entry.name, detail: entry.issuer, period: entry.period }),
  achievements: (entry) => ({ text: entry.text }),
  languages: (entry) => ({ label: entry.name, text: entry.proficiency }),
};

/**
 * Turns form values into the content shared by the on-screen preview and the PDF.
 * Entries with nothing filled in and sections without entries are left out.
 */
export function buildResumeDocument(resume) {
  const { personal } = resume;
  const trimmed = (entry) =>
    Object.fromEntries(Object.entries(entry).map(([key, value]) => [key, value.trim()]));

  return {
    name: personal.fullName.trim(),
    headline: personal.headline.trim(),
    contact: [personal.email, personal.phone, personal.location, personal.linkedin, personal.github]
      .map((value) => value.trim())
      .filter(Boolean),
    summary: personal.summary.trim(),
    sections: LIST_SECTIONS.map((section) => ({
      key: section.key,
      title: section.title,
      items: (resume[section.key] ?? [])
        .map(trimmed)
        .filter((entry) => Object.values(entry).some(Boolean))
        .map(toItem[section.key]),
    })).filter((section) => section.items.length > 0),
  };
}

/** The sidebar template keeps these beside the main column. */
export const SIDE_SECTIONS = ["skills", "certifications", "achievements", "languages"];

export function resumeFileName(name) {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "my"}-resume.pdf`;
}
