import { useEffect, useRef, useState } from "react";
import { buildResumeDocument, SIDE_SECTIONS } from "@/lib/resumeDocument";
import { cn } from "@/lib/utils";

const SHEET_WIDTH = 794; // A4 at 96 dots per inch

function Item({ item, narrow }) {
  if (item.text !== undefined) {
    return (
      <p>
        {item.label && (
          <strong className={narrow ? "block" : "mr-1.5"}>
            {item.label}
            {narrow ? "" : ":"}
          </strong>
        )}
        {item.text}
      </p>
    );
  }
  return (
    <div className="break-inside-avoid">
      <div className={cn(!narrow && "flex items-baseline justify-between gap-4")}>
        <strong>{item.heading}</strong>
        {item.period && (
          <span className="block shrink-0 text-[13px] opacity-75">{item.period}</span>
        )}
      </div>
      {item.detail && <p className="opacity-80">{item.detail}</p>}
      {item.bullets?.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {item.bullets.map((bullet, index) => (
            <li key={index}>{bullet}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Section({ title, titleClass, children }) {
  return (
    <section className="mt-6">
      <h3 className={cn("mb-2.5 text-[16px] font-bold", titleClass)}>{title}</h3>
      <div className="space-y-2.5">{children}</div>
    </section>
  );
}

const renderSections = (sections, titleClass, narrow) =>
  sections.map((section) => (
    <Section key={section.key} title={section.title} titleClass={titleClass}>
      {section.items.map((item, index) => (
        <Item key={index} item={item} narrow={narrow} />
      ))}
    </Section>
  ));

function SingleColumn({ content, centered }) {
  const titleClass = centered
    ? "border-b border-foreground pb-1 text-center font-serif"
    : "border-b pb-1 font-sans text-primary";
  return (
    <div className={cn("p-16", centered && "font-serif")}>
      <header className={cn(centered && "text-center")}>
        <h2
          className={cn(
            "text-[32px] font-bold leading-tight",
            centered ? "font-serif" : "font-sans text-primary",
          )}
        >
          {content.name || "Your name"}
        </h2>
        {content.headline && <p className="text-[16px]">{content.headline}</p>}
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          {content.contact.length > 0
            ? content.contact.join("  |  ")
            : "Email, phone and links appear here"}
        </p>
      </header>
      {content.summary && (
        <Section title="Summary" titleClass={titleClass}>
          <p>{content.summary}</p>
        </Section>
      )}
      {renderSections(content.sections, titleClass)}
    </div>
  );
}

function SidebarLayout({ content }) {
  const isSide = (section) => SIDE_SECTIONS.includes(section.key);
  return (
    <div className="grid min-h-[inherit] grid-cols-[250px_minmax(0,1fr)]">
      <aside className="bg-navy px-8 py-10 text-navy-foreground">
        <Section title="Contact" titleClass="font-sans">
          {content.contact.map((line) => (
            <p key={line} className="wrap-anywhere text-[13px]">
              {line}
            </p>
          ))}
        </Section>
        {renderSections(content.sections.filter(isSide), "font-sans", true)}
      </aside>
      <div className="px-10 py-14">
        <h2 className="font-sans text-[32px] font-bold leading-tight">
          {content.name || "Your name"}
        </h2>
        {content.headline && <p className="text-[16px]">{content.headline}</p>}
        {content.summary && <p className="mt-3">{content.summary}</p>}
        {renderSections(
          content.sections.filter((section) => !isSide(section)),
          "border-b pb-1 font-sans text-primary",
        )}
      </div>
    </div>
  );
}

/** An A4 page drawn at full size and scaled to the space it has. */
export function ResumeSheet({ resume }) {
  const frame = useRef(null);
  const sheet = useRef(null);
  const [size, setSize] = useState({ scale: 1, height: 1123 });
  const content = buildResumeDocument(resume);

  useEffect(() => {
    const measure = () =>
      setSize({
        scale: Math.min(1, frame.current.clientWidth / SHEET_WIDTH),
        height: sheet.current.offsetHeight,
      });
    const observer = new ResizeObserver(measure);
    observer.observe(frame.current);
    observer.observe(sheet.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      className="w-full overflow-hidden"
      style={{ height: size.height * size.scale }}
    >
      <div
        ref={sheet}
        className="resume-sheet min-h-[1123px] origin-top-left border bg-card text-[14px] leading-normal text-card-foreground"
        style={{ width: SHEET_WIDTH, scale: String(size.scale) }}
      >
        {resume.template === "sidebar" ? (
          <SidebarLayout content={content} />
        ) : (
          <SingleColumn content={content} centered={resume.template === "classic"} />
        )}
      </div>
    </div>
  );
}
