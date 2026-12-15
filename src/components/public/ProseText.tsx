interface ProseTextProps {
  text: string;
  className?: string;
}

/**
 * Renders plain CMS text safely. React escapes the content; paragraphs are
 * separated by blank lines and single newlines are preserved.
 */
export function ProseText({ text, className = "" }: ProseTextProps) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line leading-relaxed">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
