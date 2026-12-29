const defaults = {
  table: 'table, [role="table"], [role="grid"], [role="treegrid"]',
  collection: "[data-ui-collection]",
  toolbar: "[data-ui-toolbar]",
  navigation: "[data-ui-pages]",
  size: "[data-ui-size]",
  header: 'thead, [role="columnheader"]',
};

export async function auditUi(
  page,
  {
    state,
    expectedTables = [],
    selectors = {},
    pageSizeLabel = "Rows per page",
    maxEndInset,
    singlePageTables = [],
    exceptions = [],
  },
) {
  if (!state?.trim()) throw new Error("Name the UI state being checked");
  for (const { table, reason } of exceptions) {
    if (!table?.trim() || !reason?.trim()) {
      throw new Error(
        `${state}: ${table || "unnamed table"} needs an exception reason`,
      );
    }
  }
  const result = await page.evaluate(
    async ({
      selectors,
      pageSizeLabel,
      maxEndInset,
      singlePageTables,
      exceptions,
    }) => {
      await document.fonts.ready;
      const errors = [];
      const tables = [];
      const skipped = [];
      const width = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > width + 1) {
        errors.push(
          `horizontal page overflow (${document.documentElement.scrollWidth}px > ${width}px)`,
        );
      }
      const visible = (element) =>
        element &&
        element.checkVisibility({
          checkVisibilityCSS: true,
          checkOpacity: true,
        }) &&
        element.getBoundingClientRect().width > 0 &&
        element.getBoundingClientRect().height > 0;
      const before = (first, second) =>
        Boolean(
          first.compareDocumentPosition(second) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
      const text = (element) =>
        element?.textContent.trim().replace(/\s+/g, " ");
      const labelledBy = (element) =>
        (element.getAttribute("aria-labelledby") || "")
          .split(/\s+/)
          .filter(Boolean)
          .map((id) => text(document.getElementById(id)))
          .join(" ");
      const collections = new Set();
      for (const table of document.querySelectorAll(selectors.table)) {
        if (!visible(table)) continue;
        const name =
          table.getAttribute("aria-label")?.trim() ||
          labelledBy(table) ||
          text(table.caption);
        if (!name) {
          errors.push("visible table has no accessible name");
          continue;
        }
        tables.push(name);
        const exception = exceptions.find((entry) => entry.table === name);
        if (exception) {
          skipped.push(exception);
          continue;
        }
        const root = table.closest(selectors.collection);
        if (!root || collections.has(root)) {
          errors.push(`${name}: missing or shared collection wrapper`);
          continue;
        }
        collections.add(root);
        const owned = (parent, selector) =>
          [...(parent?.querySelectorAll(selector) ?? [])].filter(
            (element) =>
              element.closest(selectors.collection) === root &&
              visible(element),
          );
        const toolbars = owned(root, selectors.toolbar);
        const [toolbar] = toolbars;
        const sizes = owned(toolbar, selectors.size);
        const navigation = owned(toolbar, selectors.navigation);
        const [size] = sizes;
        const [pages] = navigation;
        const [header] = owned(table, selectors.header);
        if (toolbars.length !== 1 || sizes.length !== 1 || !header) {
          errors.push(
            `${name}: expected one visible pagination toolbar with ${pageSizeLabel} selector and column headers`,
          );
          continue;
        }
        const label = owned(toolbar, "label, span, [id]").find((element) => {
          if (!element.contains(size)) return text(element) === pageSizeLabel;
          if (element.tagName !== "LABEL") return false;
          const copy = element.cloneNode(true);
          copy.querySelector("select, button, input")?.remove();
          return text(copy) === pageSizeLabel;
        });
        if (
          !label ||
          !(
            label.control === size ||
            size.getAttribute("aria-label") === pageSizeLabel ||
            labelledBy(size).includes(pageSizeLabel)
          )
        ) {
          errors.push(
            `${name}: missing visible or accessible ${pageSizeLabel} label`,
          );
          continue;
        }
        if (size.tagName === "SELECT" && size.options.length < 2) {
          errors.push(`${name}: ${pageSizeLabel} needs multiple choices`);
        }
        if (
          navigation.length > 1 ||
          (!pages && !singlePageTables.includes(name))
        ) {
          errors.push(`${name}: expected one visible page navigation`);
        }
        if (
          size.tabIndex < 0 ||
          size.matches(':disabled, [aria-disabled="true"]') ||
          size.closest('[inert], [aria-hidden="true"]')
        ) {
          errors.push(`${name}: ${pageSizeLabel} is not keyboard reachable`);
        }
        const nav = pages?.getBoundingClientRect();
        const field = size.getBoundingClientRect();
        const caption = label.getBoundingClientRect();
        const firstHeader = header.getBoundingClientRect();
        const boxes = [field, caption];
        if (nav) boxes.push(nav);
        if (
          !before(size, header) ||
          !before(label, header) ||
          (nav &&
            (!before(pages, size) ||
              (nav.right > field.left + 1 && nav.bottom > field.top + 1))) ||
          boxes.some((box) => box.bottom > firstHeader.top + 1)
        ) {
          errors.push(
            `${name}: expected navigation then ${pageSizeLabel} above the headers`,
          );
        }
        if (boxes.some((box) => box.left < -1 || box.right > width + 1)) {
          errors.push(`${name}: pagination extends outside the viewport`);
        }
        if (
          maxEndInset !== undefined &&
          root.getBoundingClientRect().right - field.right > maxEndInset + 1
        ) {
          errors.push(
            `${name}: ${pageSizeLabel} is not aligned to the right (maximum inset ${maxEndInset}px)`,
          );
        }
      }
      return { errors, tables, skipped, width };
    },
    {
      selectors: { ...defaults, ...selectors },
      pageSizeLabel,
      maxEndInset,
      singlePageTables,
      exceptions,
    },
  );
  if (!result.tables.length) result.errors.push("no visible tables found");
  const unmatched = [...result.tables];
  for (const name of expectedTables) {
    const index = unmatched.indexOf(name);
    if (index === -1) result.errors.push(`${name}: expected table not found`);
    else unmatched.splice(index, 1);
  }
  for (const table of [
    ...singlePageTables,
    ...exceptions.map((entry) => entry.table),
  ]) {
    if (result.tables.filter((name) => name === table).length !== 1) {
      result.errors.push(
        `${table}: exception must match exactly one visible table`,
      );
    }
  }
  if (result.errors.length) {
    throw new Error(
      `${state} (${result.width}px): ${result.errors.join("; ")}`,
    );
  }
  return { state, tables: result.tables, skipped: result.skipped };
}
