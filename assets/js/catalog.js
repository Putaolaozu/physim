(function () {
  "use strict";

  // catalog-data.js 负责数据；本文件负责目录分组、页面渲染和交互。
  const CATALOG = window.PHYSIM_CATALOG;
  if (!CATALOG) {
    console.error(
      "Physim catalog data was not loaded. Check that catalog-data.js is loaded before catalog.js.",
    );
    return;
  }

  const { DATA, BOOKS, DOMAINS } = CATALOG;
  const generalId = "general";
  const bookMap = new Map(BOOKS.map((book) => [book.id, book]));
  const chapterMap = new Map();

  BOOKS.forEach((book) => {
    book.chapters.forEach((chapter) => {
      chapterMap.set(chapter.id, {
        ...chapter,
        bookId: book.id,
        bookLabel: book.label,
      });
    });
  });

  const domainMap = new Map(DOMAINS.map((domain) => [domain.id, domain]));
  const els = {
    sidebar: document.getElementById("sidebar"),
    search: document.getElementById("searchInput"),
    clear: document.getElementById("clearSearch"),
    tabs: Array.from(document.querySelectorAll(".view-tab")),
    breadcrumb: document.getElementById("breadcrumb"),
    title: document.getElementById("resultsTitle"),
    subtitle: document.getElementById("resultsSubtitle"),
    count: document.getElementById("resultCount"),
    catalog: document.getElementById("catalogContent"),
    empty: document.getElementById("emptyState"),
    total: document.getElementById("totalPill"),
  };

  const state = {
    view: "textbook",
    query: "",
  };

  let sectionObserver = null;

  function cloneTemplate(id) {
    const template = document.getElementById(id);
    if (!template) throw new Error(`Missing HTML template: #${id}`);
    return template.content.cloneNode(true);
  }

  function role(root, name) {
    const node = root.querySelector(`[data-role="${name}"]`);
    if (!node) throw new Error(`Missing data-role="${name}" in HTML template`);
    return node;
  }

  function setText(root, name, value) {
    role(root, name).textContent = value == null ? "" : String(value);
  }

  function makeAnchorId(prefix, value) {
    return `${prefix}-${encodeURIComponent(String(value))}`;
  }

  function itemAnchorId(item) {
    const key = item.id ?? item.href ?? DATA.indexOf(item);
    return makeAnchorId("experiment", key);
  }

  function textbookTags(item) {
    return Array.isArray(item.textbookTags) ? item.textbookTags : [];
  }

  function chapterLabel(chapterId, compact) {
    const chapter = chapterMap.get(chapterId);
    if (!chapter) return "";
    return compact
      ? `${chapter.number} ${chapter.title}`
      : `${chapter.bookLabel} · ${chapter.number} ${chapter.title}`;
  }

  function matchesSearch(item, rawQuery) {
    const query = rawQuery.trim().toLocaleLowerCase();
    if (!query) return true;

    const chapters = textbookTags(item)
      .map((tag) => chapterLabel(tag.chapterId, false))
      .join(" ");
    const bookNames = textbookTags(item)
      .map((tag) => bookMap.get(tag.bookId)?.label || "")
      .join(" ");
    const domain = domainMap.get(item.domainId)?.title || "";
    const haystack = [
      item.title,
      item.originCategory,
      item.originSubcategory,
      item.domainSub,
      domain,
      chapters,
      bookNames,
      item.href,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return haystack.includes(query);
  }

  function matchingItems() {
    return DATA.filter((item) => matchesSearch(item, state.query));
  }

  // 一个实验可能关联多个章节。主卡片只放在分类顺序中最靠前的章节，
  // 其他章节用“关联实验”文字链接回主卡片，既能按章节查找，也不重复实验记录。
  function primaryTextbookTag(item) {
    const tags = textbookTags(item);
    const instrumentTag = tags.find((tag) => tag.bookId === "instruments");
    if (instrumentTag) return instrumentTag;
    for (const book of BOOKS) {
      for (const chapter of book.chapters) {
        if (
          tags.some(
            (tag) => tag.bookId === book.id && tag.chapterId === chapter.id,
          )
        ) {
          return { bookId: book.id, chapterId: chapter.id };
        }
      }
    }
    return null;
  }

  function buildTextbookGroups(items) {
    const includeEmpty = !state.query.trim();
    const groups = BOOKS.map((book) => {
      const bookItems = items.filter((item) =>
        textbookTags(item).some((tag) => tag.bookId === book.id),
      );
      const chapters = book.chapters.map((chapter) => {
        const relatedItems = bookItems.filter((item) =>
          textbookTags(item).some(
            (tag) => tag.bookId === book.id && tag.chapterId === chapter.id,
          ),
        );
        const primaryItems = relatedItems.filter((item) => {
          const primary = primaryTextbookTag(item);
          return (
            primary &&
            primary.bookId === book.id &&
            primary.chapterId === chapter.id
          );
        });
        const references = relatedItems.filter(
          (item) => !primaryItems.includes(item),
        );

        return {
          id: chapter.id,
          anchor: makeAnchorId("chapter", chapter.id),
          number: chapter.number,
          title: chapter.title,
          count: relatedItems.length,
          cards: primaryItems,
          references,
          visible: includeEmpty || relatedItems.length > 0,
        };
      });

      return {
        id: book.id,
        anchor: makeAnchorId("book", book.id),
        code: book.short.replace("选择性必修 ", "选必 "),
        title: book.label,
        subtitle: book.subtitle,
        count: bookItems.length,
        chapters: chapters.filter((chapter) => chapter.visible),
        visible: includeEmpty || bookItems.length > 0,
      };
    }).filter((group) => group.visible);

    const generalItems = items.filter(
      (item) => textbookTags(item).length === 0,
    );
    const assignedItems = new Set();
    items.forEach((item) => {
      if (primaryTextbookTag(item)) assignedItems.add(item);
    });
    generalItems.forEach((item) => assignedItems.add(item));
    const unassignedItems = items.filter((item) => !assignedItems.has(item));

    if (includeEmpty || generalItems.length) {
      groups.push({
        id: generalId,
        anchor: makeAnchorId("book", generalId),
        code: "通用",
        title: "跨册通用资源",
        subtitle: "通用工具与辅助内容",
        count: generalItems.length,
        chapters: [],
        cards: generalItems,
        visible: true,
      });
    }

    if (unassignedItems.length) {
      groups.push({
        id: "unclassified",
        anchor: makeAnchorId("book", "unclassified"),
        code: "其他",
        title: "其他资源",
        subtitle: "未匹配到现有教材章节的模型",
        count: unassignedItems.length,
        chapters: [],
        cards: unassignedItems,
        visible: true,
      });
    }

    return groups;
  }

  function buildDomainGroups(items) {
    const includeEmpty = !state.query.trim();
    const groups = DOMAINS.map((domain) => {
      const domainItems = items.filter((item) => item.domainId === domain.id);
      const subcategories = domain.subOrder.map((name, index) => {
        const subItems = domainItems.filter((item) => item.domainSub === name);
        return {
          id: name,
          anchor: makeAnchorId("domain-sub", `${domain.id}-${name}`),
          index: String(index + 1).padStart(2, "0"),
          title: name,
          count: subItems.length,
          cards: subItems,
          visible: includeEmpty || subItems.length > 0,
        };
      });
      const knownSubcategories = new Set(domain.subOrder);
      const unclassified = domainItems.filter(
        (item) => !knownSubcategories.has(item.domainSub),
      );
      if (unclassified.length > 0) {
        subcategories.push({
          id: "unclassified",
          anchor: makeAnchorId("domain-sub", `${domain.id}-unclassified`),
          index: "其他",
          title: "未细分",
          count: unclassified.length,
          cards: unclassified,
          visible: true,
        });
      }

      return {
        id: domain.id,
        anchor: makeAnchorId("domain", domain.id),
        code: domain.title.slice(0, 1),
        title: domain.title,
        subtitle: domain.desc,
        count: domainItems.length,
        subcategories: subcategories.filter((sub) => sub.visible),
        visible: includeEmpty || domainItems.length > 0,
      };
    }).filter((group) => group.visible);

    const knownDomainIds = new Set(DOMAINS.map((domain) => domain.id));
    const unclassifiedItems = items.filter(
      (item) => !knownDomainIds.has(item.domainId),
    );
    if (unclassifiedItems.length) {
      groups.push({
        id: "unclassified-domain",
        anchor: makeAnchorId("domain", "unclassified-domain"),
        code: "其他",
        title: "其他领域",
        subtitle: "未匹配到现有物理领域的模型",
        count: unclassifiedItems.length,
        subcategories: [
          {
            id: "unclassified",
            anchor: makeAnchorId("domain-sub", "unclassified-domain"),
            index: "其他",
            title: "未分类模型",
            count: unclassifiedItems.length,
            cards: unclassifiedItems,
            visible: true,
          },
        ],
        visible: true,
      });
    }

    return groups;
  }

  function makeSideChapter(label, count, anchor, indexLabel) {
    const fragment = cloneTemplate("tpl-side-chapter");
    const button = role(fragment, "button");
    button.dataset.scrollTo = anchor;
    if (indexLabel) button.dataset.index = indexLabel;
    role(fragment, "label").textContent = label;
    role(fragment, "count").textContent = String(count);
    return fragment;
  }

  function renderTextbookSidebar(groups) {
    const fragment = cloneTemplate("tpl-sidebar-textbook");
    const bookList = role(fragment, "book-list");

    groups.forEach((book) => {
      const item = cloneTemplate("tpl-side-book");
      const button = role(item, "book-button");
      button.dataset.scrollTo = book.anchor;
      setText(item, "code", book.code);
      setText(item, "label", book.title);
      setText(item, "subtitle", book.subtitle);
      setText(item, "count", book.count);

      const chapters = role(item, "chapters");
      book.chapters.forEach((chapter) => {
        chapters.append(
          makeSideChapter(
            `${chapter.number} ${chapter.title}`,
            chapter.count,
            chapter.anchor,
          ),
        );
      });
      bookList.append(item);
    });

    els.sidebar.replaceChildren(fragment);
  }

  function renderDomainSidebar(groups) {
    const fragment = cloneTemplate("tpl-sidebar-domain");
    const domainList = role(fragment, "domain-list");

    groups.forEach((domain) => {
      const item = cloneTemplate("tpl-side-domain");
      const button = role(item, "domain-button");
      button.dataset.scrollTo = domain.anchor;
      setText(item, "code", domain.code);
      setText(item, "title", domain.title);
      setText(item, "description", domain.subtitle);
      setText(item, "count", domain.count);

      const subcategories = role(item, "subcategories");
      domain.subcategories.forEach((subcategory) => {
        subcategories.append(
          makeSideChapter(
            subcategory.title,
            subcategory.count,
            subcategory.anchor,
            subcategory.index,
          ),
        );
      });
      domainList.append(item);
    });

    els.sidebar.replaceChildren(fragment);
  }

  function renderSidebar(groups) {
    if (state.view === "textbook") renderTextbookSidebar(groups);
    else renderDomainSidebar(groups);
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text != null) element.textContent = String(text);
    return element;
  }

  function makeMajorHeading(group, type, index) {
    const heading = createElement("header", "major-heading");
    heading.id = group.anchor;
    heading.dataset.scrollSection = "";

    const copy = createElement("div", "major-heading-copy");
    const kicker = createElement(
      "div",
      "section-kicker",
      type === "textbook"
        ? `TEXTBOOK ${String(index + 1).padStart(2, "0")}`
        : `PHYSICS FIELD ${String(index + 1).padStart(2, "0")}`,
    );
    const title = createElement("h2", "", group.title);
    const subtitle = createElement("p", "", group.subtitle || "");
    copy.append(kicker, title);
    if (group.subtitle) copy.append(subtitle);

    const count = createElement(
      "span",
      "section-count major-count",
      `${group.count} 项实验`,
    );
    heading.append(copy, count);
    return heading;
  }

  function makeSubHeading(subgroup) {
    const heading = createElement("header", "subsection-heading");
    heading.id = subgroup.anchor;
    heading.dataset.scrollSection = "";

    const index = createElement(
      "span",
      "subsection-index",
      subgroup.number || subgroup.index || "",
    );
    const copy = createElement("div", "subsection-heading-copy");
    copy.append(createElement("h3", "", subgroup.title));
    const count = createElement(
      "span",
      "section-count",
      `${subgroup.count} 项`,
    );
    heading.append(index, copy, count);
    return heading;
  }

  function itemTags(item) {
    let tags = [];
    if (state.view === "textbook") {
      tags = textbookTags(item).map((tag) =>
        chapterLabel(tag.chapterId, false),
      );
    } else {
      if (item.domainSub) tags.push(item.domainSub);
      const chapters = textbookTags(item).map((tag) =>
        chapterLabel(tag.chapterId, false),
      );
      tags = tags.concat(chapters.slice(0, 2));
    }
    return [...new Set(tags)].filter(Boolean).slice(0, 3);
  }

  function makeExperimentCard(item) {
    const fragment = cloneTemplate("tpl-experiment-card");
    const card = fragment.querySelector(".experiment-card");
    // 保留原实验页面的相对 href，不移动或改写实验文件路径。
    card.setAttribute("href", item.href || "#");
    card.id = itemAnchorId(item);
    card.dataset.itemId = item.id == null ? "" : String(item.id);
    setText(fragment, "icon", item.icon || "⚛");
    setText(fragment, "title", item.title || "未命名实验");

    const tags = role(fragment, "tags");
    itemTags(item).forEach((tag, index) => {
      const tagFragment = cloneTemplate("tpl-card-tag");
      const tagNode = tagFragment.querySelector(".card-tag");
      tagNode.textContent = tag;
      if (state.view === "textbook" || index > 0)
        tagNode.classList.add("chapter");
      tags.append(tagFragment);
    });

    return fragment;
  }

  function renderCards(container, items) {
    if (!items.length) return;
    const grid = createElement("div", "cards-grid");
    items.forEach((item) => grid.append(makeExperimentCard(item)));
    container.append(grid);
  }

  function renderRelatedLinks(container, items) {
    if (!items.length) return;
    const wrapper = createElement("div", "related-block");
    wrapper.append(
      createElement(
        "div",
        "related-label",
        "跨章节关联 · 实验已在其他章节收录",
      ),
    );
    const list = createElement("div", "related-list");
    items.forEach((item) => {
      const link = createElement(
        "a",
        "related-link",
        item.title || "未命名实验",
      );
      link.href = `#${itemAnchorId(item)}`;
      link.dataset.relatedTarget = itemAnchorId(item);
      list.append(link);
    });
    wrapper.append(list);
    container.append(wrapper);
  }

  function renderTextbookContent(groups) {
    const fragment = document.createDocumentFragment();

    groups.forEach((book, bookIndex) => {
      const section = createElement("section", "catalog-major");
      section.append(makeMajorHeading(book, "textbook", bookIndex));

      if (book.chapters && book.chapters.length) {
        book.chapters.forEach((chapter) => {
          const subsection = createElement("section", "catalog-subsection");
          subsection.append(makeSubHeading(chapter));
          if (chapter.cards.length) renderCards(subsection, chapter.cards);
          if (chapter.references.length)
            renderRelatedLinks(subsection, chapter.references);
          if (!chapter.cards.length && !chapter.references.length) {
            subsection.append(
              createElement("p", "group-empty", "本章节暂未收录实验模型。"),
            );
          }
          section.append(subsection);
        });
      } else if (book.cards && book.cards.length) {
        renderCards(section, book.cards);
      } else if (book.id === generalId) {
        section.append(createElement("p", "group-empty", "暂无跨册通用资源。"));
      }

      fragment.append(section);
    });

    els.catalog.replaceChildren(fragment);
  }

  function renderDomainContent(groups) {
    const fragment = document.createDocumentFragment();

    groups.forEach((domain, domainIndex) => {
      const section = createElement("section", "catalog-major");
      section.append(makeMajorHeading(domain, "domain", domainIndex));

      domain.subcategories.forEach((subcategory) => {
        const subsection = createElement("section", "catalog-subsection");
        subsection.append(makeSubHeading(subcategory));
        renderCards(subsection, subcategory.cards);
        if (!subcategory.cards.length) {
          subsection.append(
            createElement("p", "group-empty", "本分类暂未收录实验模型。"),
          );
        }
        section.append(subsection);
      });

      fragment.append(section);
    });

    els.catalog.replaceChildren(fragment);
  }

  function renderTabs() {
    els.tabs.forEach((tab) => {
      const active = tab.dataset.view === state.view;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function updateHeader(itemCount) {
    const isTextbook = state.view === "textbook";
    els.breadcrumb.textContent = isTextbook
      ? "TEXTBOOK INDEX"
      : "PHYSICS FIELDS";
    els.title.textContent = isTextbook ? "按教材章节浏览" : "按物理领域浏览";
    els.subtitle.textContent = isTextbook
      ? "按教材与章节顺序连续展示实验；跨章节模型只保留一张主卡片。"
      : "按物理领域与子类顺序连续展示实验；卡片中保留对应教材章节。";
    els.count.textContent = `${itemCount} 项实验`;
  }

  function setActiveNavigation(anchorId) {
    els.sidebar.querySelectorAll("[data-scroll-to]").forEach((button) => {
      const active = button.dataset.scrollTo === anchorId;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "location");
      else button.removeAttribute("aria-current");
    });
  }

  function observeSections() {
    if (sectionObserver) sectionObserver.disconnect();
    if (!("IntersectionObserver" in window)) return;

    sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActiveNavigation(visible[0].target.id);
      },
      {
        root: null,
        rootMargin: "-100px 0px -70px 0px",
        threshold: 0,
      },
    );

    els.catalog.querySelectorAll("[data-scroll-section]").forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  function scrollToSection(anchorId) {
    const target = document.getElementById(anchorId);
    if (!target) return;
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    setActiveNavigation(anchorId);
  }

  function render(options = {}) {
    const previousScrollY = window.scrollY;
    const items = matchingItems();
    const groups =
      state.view === "textbook"
        ? buildTextbookGroups(items)
        : buildDomainGroups(items);

    renderTabs();
    renderSidebar(groups);
    updateHeader(items.length);
    els.clear.hidden = !state.query.trim();
    els.empty.hidden = items.length > 0;
    els.catalog.hidden = items.length === 0;

    if (state.view === "textbook") renderTextbookContent(groups);
    else renderDomainContent(groups);

    observeSections();

    if (options.preserveScroll) {
      window.scrollTo(0, previousScrollY);
    } else if (options.scrollToTop) {
      window.scrollTo(0, 0);
    }
  }

  function setView(view) {
    if (view === state.view) return;
    state.view = view;
    state.query = "";
    els.search.value = "";
    render({ scrollToTop: true });
  }

  els.tabs.forEach((tab) => {
    tab.addEventListener("click", () => setView(tab.dataset.view));
  });

  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    render({ preserveScroll: true });
  });

  els.clear.addEventListener("click", () => {
    state.query = "";
    els.search.value = "";
    render({ preserveScroll: true });
    els.search.focus();
  });

  els.sidebar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-scroll-to]");
    if (!button) return;
    scrollToSection(button.dataset.scrollTo);
  });

  els.catalog.addEventListener("click", (event) => {
    const link = event.target.closest("[data-related-target]");
    if (!link) return;
    event.preventDefault();
    scrollToSection(link.dataset.relatedTarget);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
    ) {
      event.preventDefault();
      els.search.focus();
    }

    if (
      event.key === "Escape" &&
      document.activeElement === els.search &&
      state.query
    ) {
      state.query = "";
      els.search.value = "";
      render({ preserveScroll: true });
    }
  });

  // 完整性检查：分类标签必须能对应到已定义的教材和章节。
  const invalidTag = DATA.flatMap((item) => textbookTags(item)).find(
    (tag) => !bookMap.has(tag.bookId) || !chapterMap.has(tag.chapterId),
  );
  if (invalidTag) console.error("Invalid textbook tag:", invalidTag);
  if (DATA.length !== 294)
    console.warn("Unexpected catalog size:", DATA.length);

  els.total.textContent = `${DATA.length} 个模型`;
  render();
})();
