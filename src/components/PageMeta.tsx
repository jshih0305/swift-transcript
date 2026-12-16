import { useEffect } from "react";

type MetaTag = { name: string; content: string } | { property: string; content: string };

interface PageMetaProps {
  title: string;
  meta?: MetaTag[];
}

// Client-side replacement for per-route <head> metadata: sets the document title and
// upserts <meta> tags so each page keeps its own title, description and social tags.
export function PageMeta({ title, meta = [] }: PageMetaProps) {
  useEffect(() => {
    document.title = title;
    for (const tag of meta) {
      const [attr, key] = "name" in tag ? ["name", tag.name] : ["property", tag.property];
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", tag.content);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, JSON.stringify(meta)]);

  return null;
}
