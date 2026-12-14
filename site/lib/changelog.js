import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });

export function parseChangelog(markdown) {
  const releases = [];
  let release = null;
  let section = null;
  let item = null;

  const finishItem = () => {
    if (item && section) {
      const text = item.lines.join(' ').replace(/\s+/g, ' ').trim();
      section.items.push(md.renderInline(text));
    }
    item = null;
  };

  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^## \[([^\]]+)\]\s*-\s*(\d{4}-\d{2}-\d{2})\s*$/);
    if (heading) {
      finishItem();
      release = { version: heading[1], date: heading[2], sections: [] };
      releases.push(release);
      section = null;
      continue;
    }
    if (!release) continue;
    const sub = line.match(/^### (.+?)\s*$/);
    if (sub) {
      finishItem();
      section = { title: sub[1], items: [] };
      release.sections.push(section);
      continue;
    }
    const bullet = line.match(/^- (.+)$/);
    if (bullet) {
      finishItem();
      if (!section) {
        section = { title: '', items: [] };
        release.sections.push(section);
      }
      item = { lines: [bullet[1]] };
      continue;
    }
    if (item && /^\s{2,}\S/.test(line)) {
      item.lines.push(line.trim());
      continue;
    }
    if (!line.trim()) finishItem();
  }
  finishItem();
  return releases;
}
