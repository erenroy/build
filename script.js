/* ------------------------------------------------------------------
   YOUR DOCUMENTS. Each block below is one row of the table, newest first.
   For a new video, copy a block, paste it at the top and change the text.
   Leave "file" empty ("") to show the row as "Coming soon".
   Leave out "video" for a guide that has no video. It shows the small
   piece of code in "cover" where the video picture would be.
   ------------------------------------------------------------------ */
const DOCUMENTS = [
  {
    title: "Build an AI agent for your app",
    text: "An agent that searches a shop, compares products and fills the cart.",
    file: "agent-tutorial.html",
    covers: ["Claude", "Django", "OpenAI"],
    video: {
      title: "I Built an AI Agent With Claude — And Sold It for $3,000",
      url: "https://www.youtube.com/watch?v=Ga6C_y2FSvo",
      length: "6:29",
      date: "28 December 2026",
    },
  },
  {
    title: "Free alternative to ElevenLabs",
    text: "Make voiceovers in your own voice, on your own computer.",
    file: "free-elevenlabs-alternative.html",
    cover: "python main.py\nDone!\nnarration.wav",
    covers: ["Python", "Chatterbox"],
  },
  {
    title: "Your first AI agent",
    text: "A small shop helper in about 30 lines, step by step.",
    file: "docs.html#agent",
    cover: "tools: [\n  checkStock,\n]",
    covers: ["Claude", "Node.js"],
  },
  {
    title: "Your first page",
    text: "One folder, three files and a live result.",
    file: "docs.html#page",
    cover: "<h1>\n  Hello\n</h1>",
    covers: ["HTML", "CSS", "JavaScript"],
  },
  {
    title: "Before you share it",
    text: "Keep your key private and your bill small.",
    file: "docs.html#safe",
    cover: "# .env\nAPI_KEY=\n••••••••",
    covers: ["API keys", "Spending"],
  },
];

/* Your links. Change them here and every button on both pages follows. */
const LINKS = {
  youtube: "https://www.youtube.com/@buildnodeai",
  instagram: "https://www.instagram.com/buildnodeai",
};

{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $$("[data-link]").forEach((a) => {
    a.href = LINKS[a.dataset.link];
    a.target = "_blank";
    a.rel = "noopener";
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Navbar ---------- */
  const bar = $("#bar");
  const menu = $("#menu");
  const burger = $("#burger");
  const setMenu = (open) => {
    bar.classList.toggle("open", open);
    document.body.classList.toggle("locked", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => setMenu(!bar.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (e.target.closest("#menu a") || !bar.contains(e.target)) setMenu(false);
  });
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  matchMedia("(min-width: 901px)").addEventListener("change", () => setMenu(false));

  // The line under the menu follows the pointer, then rests on the current part
  const mark = $(".mark");
  const links = $$("#menu > a, .drop > a");
  let pointed = null;
  const moveMark = () => {
    const a = pointed || links.find((l) => l.matches(".on, [aria-current]"));
    mark.style.opacity = a ? 1 : 0;
    if (!a) return;
    mark.style.width = a.offsetWidth + "px";
    mark.style.transform = `translateX(${a.getBoundingClientRect().left - menu.getBoundingClientRect().left}px)`;
  };
  links.forEach((l) => l.addEventListener("pointerenter", () => { pointed = l; moveMark(); }));
  $(".sheet").addEventListener("pointerenter", () => { pointed = links[0]; moveMark(); });
  menu.addEventListener("pointerleave", () => { pointed = null; moveMark(); });

  // The list under "Documents"
  const drop = $(".drop");
  let closing;
  const setDrop = (open) => { clearTimeout(closing); drop.classList.toggle("show", open); };
  drop.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && setDrop(true));
  drop.addEventListener("pointerleave", () => { closing = setTimeout(setDrop, 160, false); });
  drop.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && setDrop(true));
  drop.addEventListener("focusout", (e) => drop.contains(e.relatedTarget) || setDrop(false));
  drop.addEventListener("click", (e) => e.target.closest("a") && setDrop(false));
  addEventListener("keydown", (e) => e.key === "Escape" && setDrop(false));

  // Mark the part of the page you are in
  const spots = [...links.filter((l) => l.getAttribute("href")[0] === "#"), ...$$("#toc a")].map((a) => [a, $(a.hash)]);
  const onScroll = () => {
    bar.classList.toggle("solid", scrollY > 10);
    spots.forEach(([a, part]) => {
      const r = part.getBoundingClientRect();
      a.classList.toggle("on", r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.4);
    });
    moveMark();
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
  document.fonts.ready.then(moveMark);

  /* ---------- Documents table ---------- */
  const make = (tag, name, text) => {
    const e = document.createElement(tag);
    if (name) e.className = name;
    if (text) e.textContent = text;
    return e;
  };
  const videoId = (url) => (url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/) || [])[1];

  const icon = (name) => {
    const box = make("span", "ic");
    box.innerHTML = `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
    return box.firstChild;
  };

  // The picture of a document: its video, or a few lines of its code
  const cover = (doc) => {
    const box = make("span", "cover");
    box.setAttribute("aria-hidden", "true");
    if (doc.video) {
      const img = new Image(320, 180);
      img.alt = "";
      img.onerror = () => img.remove();
      img.src = `https://i.ytimg.com/vi/${videoId(doc.video.url)}/mqdefault.jpg`;
      box.append(img, make("i", "", doc.video.length));
    } else {
      box.append(make("code", "", doc.cover || doc.title));
    }
    return box;
  };

  const documentRow = (doc, slim) => {
    const tr = make("tr", doc.file ? "" : "soon");

    const name = make("td", "doc");
    const text = make("div");
    const title = make(doc.file ? "a" : "b", "", doc.title);
    if (doc.file) title.href = doc.file;
    text.append(title, make("p", "", doc.text));
    name.append(cover(doc), text);

    const video = make("td", "video");
    if (doc.video) {
      const a = make("a");
      a.href = doc.video.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = doc.video.title;
      video.append(a, make("small", "", doc.video.date));
    } else {
      video.append(make("span", "none", "No video, guide only"));
    }

    const covers = make("td", "covers", doc.covers.join(", "));

    const open = make("td", "open");
    open.append(make("span", "read", doc.file ? "Read" : "Coming soon"));
    tr.append(name, video, ...(slim ? [] : [covers]), open);
    return tr;
  };
  $$("[data-documents]").forEach((body) => {
    const slim = body.dataset.documents === "projects";
    body.append(...DOCUMENTS.filter((d) => !slim || !d.file.startsWith("docs.html")).map((d) => documentRow(d, slim)));
  });
  $$("[data-total]").forEach((e) => (e.textContent = DOCUMENTS.length));
  $$("[data-sheet]").forEach((sheet) => {
    sheet.append(...DOCUMENTS.filter((d) => d.file).slice(0, 5).map((d) => {
      const a = make("a");
      const words = make("span", "words");
      words.append(make("b", "", d.title), make("span", "", d.text));
      a.href = d.file;
      a.append(cover(d), words);
      return a;
    }));
    const all = make("a", "all", "See all docs");
    all.href = "docs.html";
    all.append(icon("right"));
    sheet.append(all);
  });

  /* ---------- Video picture: use the normal size if there is no large one ---------- */
  const thumb = $("#thumb");
  if (thumb) {
    const swap = () => {
      if (thumb.src === thumb.dataset.backup) thumb.remove();
      else thumb.src = thumb.dataset.backup;
    };
    thumb.addEventListener("error", swap);
    if (thumb.complete && !thumb.naturalWidth) swap();
  }

  /* ------------------------------------------------------------------
     The agent example. Each question uses different tools.
     A step is [who, text] or [tool, stock item to point at, "stock"].
     ------------------------------------------------------------------ */
  const trace = $("#trace");
  if (trace) {
    const stock = [["Blue mug", 14], ["Notebook", 0], ["Desk lamp", 3]];
    const runs = [
      [
        ["You", "What do we need to reorder?"],
        ["Claude", "I need to see what is left first."],
        ["check_stock", "Notebook", "stock"],
        ["save_note", "Order notebooks"],
        ["Answer", "Notebooks are sold out, so I added them to your to-do list. Desk lamps are getting low too, with 3 left."],
      ],
      [
        ["You", "How many desk lamps are left?"],
        ["Claude", "The stock list will tell me."],
        ["check_stock", "Desk lamp", "stock"],
        ["Answer", "There are 3 desk lamps left. Nothing to save, so I only used one tool."],
      ],
      [
        ["You", "Remind me to order blue mugs"],
        ["Claude", "This is a reminder, so I don't need the stock list."],
        ["save_note", "Order blue mugs"],
        ["Answer", "Done. Blue mugs are on your to-do list."],
      ],
    ];
    const waits = { You: 700, Claude: 1300, check_stock: 1500, save_note: 1200 };
    const el = (tag, text, name) => {
      const e = document.createElement(tag);
      if (text !== undefined) e.textContent = text;
      if (name) e.className = name;
      return e;
    };
    const row = ([who, text, kind]) => {
      const li = el("li", undefined, who === "Answer" ? "answer" : who.includes("_") ? "tool" : "");
      const body = el("div", kind ? undefined : text, kind && "tiles");
      if (kind) {
        stock.forEach(([name, left]) => {
          const p = el("p", name, name === text ? "hot" : "");
          p.append(el("b", left));
          body.append(p);
        });
      }
      li.append(el("span", who), body);
      return li;
    };

    const asks = $$("#asks button");
    const state = $("#state");
    let timer;
    const play = (index) => {
      clearTimeout(timer);
      asks.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
      trace.replaceChildren();
      const steps = [...runs[index]];
      const next = () => {
        const step = steps.shift();
        trace.append(row(step));
        const busy = steps.length > 0;
        state.textContent = busy ? "Working" : "Done";
        state.classList.toggle("busy", busy);
        if (busy) calm ? next() : (timer = setTimeout(next, waits[step[0]]));
      };
      next();
    };
    // Keep room for the longest answer so the page does not jump
    const hold = () => {
      const probe = trace.cloneNode(false);
      probe.removeAttribute("id");
      probe.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${trace.offsetWidth}px`;
      probe.append(...runs[0].map(row));
      trace.parentNode.append(probe);
      trace.style.minHeight = `${probe.offsetHeight}px`;
      probe.remove();
    };
    hold();
    document.fonts.ready.then(hold);
    addEventListener("resize", hold);

    asks.forEach((b, i) => b.addEventListener("click", () => play(i)));
    const start = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      start.disconnect();
      play(0);
    }, { threshold: 0.35 });
    start.observe(trace);
  }

  /* ---------- Docs: code blocks, copy buttons and the starter files ---------- */
  const files = {
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My first page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Hello</h1>
  <button>Click me</button>
  <script src="script.js"></script>
</body>
</html>`,
    css: `body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  background: #e9f7ea;
  font-family: system-ui, sans-serif;
}

button {
  padding: 12px 24px;
  border: 0;
  border-radius: 99px;
  background: #5fee6c;
  font-size: 16px;
}`,
    js: `const title = document.querySelector("h1");
const button = document.querySelector("button");
let clicks = 0;

button.addEventListener("click", () => {
  clicks += 1;
  title.textContent = "Clicked " + clicks;
});`,
  };
  const colours = {
    html: /(?<s>"[^"]*")|(?<k><\/?[a-z]+\d?|<!DOCTYPE|>)|(?<n>\b[a-z]+(?==))/g,
    css: /(?<s>#\w{6}|\b\d+(?:px|vh)?\b)|(?<k>^[a-z]+(?= \{))|(?<n>[a-z-]+(?=:))/g,
    js: /(?<s>"[^"]*"|\b\d+\b)|(?<k>\b(?:const|let|import|from|async|await|for|of|if|return)\b|=>)|(?<n>\b[\w$]+(?=\())/g,
    py: /(?<c>#.*)|(?<s>f?"[^"]*")|(?<k>\b(?:import|from|as|def|return|if|else|elif|for|in|not|is|and|or|with|try|except|lambda|None|True|False)\b)|(?<n>\b\w+(?=\())/g,
    sh: /(?<k>^(?:npm|node|pip|python3?(?:\.11)?|py|winget|brew|mkdir|cd|source)\b)|(?<n>^[A-Z_]+(?==))|(?<s>"[^"]*")/g,
  };
  const paint = (line, rule, i) => {
    const row = document.createElement("span");
    row.className = "l";
    let end = 0;
    for (const m of line.matchAll(rule)) {
      const part = document.createElement("span");
      part.className = Object.keys(m.groups).find((g) => m.groups[g]);
      part.textContent = m[0];
      row.append(line.slice(end, m.index), part);
      end = m.index + m[0].length;
    }
    row.append(line.slice(end));
    return row;
  };
  const plain = /(?!)/g;
  const show = (code, text, lang) => {
    let inside = false; // between the """ of a Python description
    code.replaceChildren(...text.split("\n").map((line, i) => {
      const marks = line.split('"""').length - 1;
      const words = lang === "py" && (inside || marks > 0);
      if (marks === 1) inside = !inside;
      const row = paint(line, words ? plain : colours[lang] || plain, i);
      if (words) row.classList.add("s");
      return row;
    }));
  };

  $$(".code").forEach((box) => {
    const code = box.querySelector("code");
    show(code, code.textContent, box.dataset.lang);
  });
  $$(".copy").forEach((button) => {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      const code = button.closest(".code, .editor").querySelector("code");
      const text = [...code.children].map((l) => l.textContent).join("\n");
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Older way, for browsers that block the line above
        getSelection().selectAllChildren(code);
        if (!document.execCommand("copy")) return (button.textContent = "Press Ctrl+C");
        getSelection().removeAllRanges();
      }
      button.textContent = "Copied";
      setTimeout(() => (button.textContent = label), 1800);
    });
  });

  const tabs = $$(".steps button");
  const openFile = (name) => {
    const tab = $(`#t-${name}`);
    tabs.forEach((b) => {
      b.setAttribute("aria-selected", b === tab);
      b.tabIndex = b === tab ? 0 : -1;
    });
    $("#file-name").textContent = tab.querySelector("b").textContent;
    $("#code").setAttribute("aria-labelledby", tab.id);
    $("#code").scrollTop = 0;
    show($("#code code"), files[name], name);
    // The preview runs the same code, adding one file at a time
    $("#result").srcdoc = files.html
      .replace('<link rel="stylesheet" href="style.css">', name === "html" ? "" : `<style>${files.css}</style>`)
      .replace('<script src="script.js"></script>', name === "js" ? `<script>${files.js}</script>` : "");
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => openFile(b.dataset.file));
    b.addEventListener("keydown", (e) => {
      const go = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!go) return;
      e.preventDefault();
      const next = tabs[(i + go + tabs.length) % tabs.length];
      openFile(next.dataset.file);
      next.focus();
    });
  });
  if (tabs.length) openFile("html");
}
