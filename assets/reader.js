import { about, experience, writing, music, sport } from "./portfolio.js";

// Map the rooms' wall panels to accessible text, even before WebGL starts.
const labels = (values) => values.map((label) => ({ label }));
const chapters = [
  {
    id: "statue",
    slug: "about",
    title: about.title,
    entries: [
      about.who,
      about.portrait,
      about.from,
      about.care,
      about.going,
      about.hi,
    ].map((entry) => entry.panel),
  },
  {
    id: "tower",
    slug: "experience",
    title: experience.title,
    entries: experience.floors.map(({ title, body, items }) => ({
      title,
      body,
      items: labels(items),
    })),
  },
  {
    id: "archive",
    slug: "writing",
    title: writing.title,
    entries: [
      writing.latest,
      writing.essays,
      {
        ...writing.projects,
        items: labels(
          writing.projects.cards.map(([name, copy]) => name + " — " + copy),
        ),
      },
      writing.building,
      writing.notes,
    ],
  },
  {
    id: "music",
    slug: "music",
    title: music.title,
    entries: [
      { ...music.rotation, items: labels(music.artists.slice(0, 2)) },
      { ...music.grewup, items: labels(music.artists.slice(2)) },
      music.booth,
      music.making,
      music.playlist,
    ],
  },
  {
    id: "arena",
    slug: "sport",
    title: sport.title,
    entries: ["court", "pitch", "posters", "arcade"].map(
      (key) => sport.hotspots[key],
    ),
  },
];
const el = (id) => document.getElementById(id);
const element = (name, text) => {
  const node = document.createElement(name);
  node.textContent = text;
  return node;
};
const urlFor = (chapter) => "#read/" + chapter.slug;

function entry({ title, body, items }) {
  const section = document.createElement("section");
  section.append(element("h3", title), element("p", body));
  if (items?.length) {
    const list = document.createElement("ul");
    for (const { label, href } of items) {
      const item = document.createElement("li");
      if (href) {
        const link = element("a", label + " ↗");
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener";
        item.append(link);
      } else item.textContent = label;
      list.append(item);
    }
    section.append(list);
  }
  return section;
}

export function readingView({ onOpen, visit }) {
  const reader = el("reader"),
    article = el("chapter"),
    select = el("chapter-select");
  let current = chapters[0];
  const links = chapters.map((chapter, index) => {
    const link = element("a", chapter.title);
    link.href = urlFor(chapter);
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return;
      event.preventDefault();
      show(chapter);
    });
    el("chapters").append(link);
    select.add(new Option(chapter.title, String(index)));
    return link;
  });
  function show(chapter) {
    onOpen();
    const index = chapters.indexOf(chapter);
    current = chapter;
    links.forEach((link, i) => {
      if (index === i) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    select.selectedIndex = index;
    el("chapter-title").textContent = chapter.title;
    el("entries").replaceChildren(...chapter.entries.map(entry));
    const next = chapters[(index + 1) % chapters.length];
    el("next-chapter").textContent = next.title + " →";
    el("next-chapter").onclick = () => {
      show(next);
      article.focus();
    };
    if (!reader.open) reader.showModal();
    article.scrollTop = 0;
    if (location.hash !== urlFor(chapter))
      history.replaceState(null, "", urlFor(chapter));
  }
  select.onchange = () => show(chapters[select.selectedIndex]);
  const open = (id) => show(chapters.find((c) => c.id === id) || chapters[0]);
  el("read").onclick = () => open(current.id);
  el("visit").onclick = () => {
    reader.close();
    visit(current.id);
  };
  el("reader-close").onclick = () => reader.close();
  reader.addEventListener("click", (event) => {
    if (event.target !== reader) return;
    const bounds = reader.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      reader.close();
  });
  reader.addEventListener("close", () => {
    if (location.hash === urlFor(current))
      history.replaceState(null, "", location.pathname + location.search);
  });
  function followLink() {
    const selected = chapters.find((c) => urlFor(c) === location.hash);
    if (selected && !el("coast").inert) show(selected);
    else if (reader.open) reader.close();
  }
  addEventListener("hashchange", followLink);
  followLink();
  return { open };
}
