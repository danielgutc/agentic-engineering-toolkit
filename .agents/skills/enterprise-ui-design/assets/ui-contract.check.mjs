import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { auditUi } from "./ui-contract.mjs";

let browser;
let page;
before(async () => {
  browser = await chromium.launch({
    channel: process.env.UI_BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : undefined),
    headless: true,
  });
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
});
after(async () => {
  await browser?.close();
});

const size =
  "<label>Rows per page <select data-ui-size><option>10</option><option>25</option></select></label>";
const pages = '<nav data-ui-pages aria-label="Pages"><button>1</button></nav>';
const toolbar = (contents = pages + size) =>
  `<div data-ui-toolbar>${contents}</div>`;
const table = (name, controls = toolbar(), rows = "") =>
  `<section data-ui-collection>${controls}<table aria-label="${name}"><thead><tr><th>Item</th></tr></thead><tbody>${rows}</tbody></table></section>`;

async function audit(html, options = {}) {
  await page.setContent(html);
  return auditUi(page, { state: "fixture-state", ...options });
}
async function rejectsAudit(html, options = {}, tableName) {
  await assert.rejects(
    () => audit(html, options),
    (error) => {
      assert.match(error.message, /fixture-state/);
      if (tableName)
        assert.ok(error.message.includes(tableName), error.message);
      return true;
    },
  );
}

test("empty and single-row collections pass", async () => {
  for (const rows of ["", "<tr><td>One</td></tr>"]) {
    const result = await audit(table("Orders", toolbar(), rows), {
      expectedTables: ["Orders"],
    });
    assert.deepEqual(result.tables, ["Orders"]);
  }
});
test("an expected table must be present", async () => {
  await rejectsAudit(
    table("Orders"),
    { expectedTables: ["Missing"] },
    "Missing",
  );
});
test("an unlisted table cannot borrow another collection's toolbar", async () => {
  await rejectsAudit(
    table("Orders") + table("Returns", ""),
    { expectedTables: ["Orders"] },
    "Returns",
  );
});
test("a hidden page-size selector fails", async () => {
  await rejectsAudit(
    table(
      "Orders",
      toolbar(
        pages +
          "<label>Rows per page <select data-ui-size hidden><option>10</option></select></label>",
      ),
    ),
    {},
    "Orders",
  );
});
test("pagination controls in a footer fail", async () => {
  await rejectsAudit(
    `<section data-ui-collection><table aria-label="Orders"><thead><tr><th>Item</th></tr></thead><tbody></tbody></table>${toolbar()}</section>`,
    {},
    "Orders",
  );
});
test("reversed pagination and page-size controls fail", async () => {
  await rejectsAudit(table("Orders", toolbar(size + pages)), {}, "Orders");
});
test("page-level horizontal overflow fails", async () => {
  await rejectsAudit(
    `${table("Orders")}<div style="width: 2000px">Overflow</div>`,
  );
});
test("a reasoned exception applies only to its named table", async () => {
  const exceptions = [{ table: "Orders", reason: "Static example" }];
  const result = await audit(table("Orders", ""), {
    expectedTables: ["Orders"],
    exceptions,
  });
  assert.ok(result.tables.includes("Orders"));
  assert.deepEqual(result.skipped, exceptions);
  await rejectsAudit(
    table("Orders", ""),
    { expectedTables: ["Missing"], exceptions },
    "Missing",
  );
  await rejectsAudit(
    table("Orders", "") + table("Returns", ""),
    { exceptions },
    "Returns",
  );
});
test("an exception requires a reason", async () => {
  await rejectsAudit(
    table("Orders", ""),
    { exceptions: [{ table: "Orders", reason: "" }] },
    "Orders",
  );
});
test("an exception cannot ambiguously match duplicate names", async () => {
  await rejectsAudit(
    table("Orders", "") + table("Orders", ""),
    {
      exceptions: [{ table: "Orders", reason: "Static example" }],
    },
    "Orders",
  );
});
test("a stale exception fails", async () => {
  await rejectsAudit(
    table("Orders"),
    {
      exceptions: [{ table: "Missing", reason: "Static example" }],
    },
    "Missing",
  );
});

test("an explicitly single-page collection may omit buttons but not the size", async () => {
  const options = { singlePageTables: ["Orders"] };
  await audit(table("Orders", toolbar(size)), options);
  await rejectsAudit(table("Orders", toolbar(size)), {}, "Orders");
  await rejectsAudit(table("Orders", toolbar(pages)), options, "Orders");
});

test("an inert, mislabeled or fixed-size control cannot stand in for a selector", async () => {
  for (const broken of [
    size.replace("data-ui-size", "data-ui-size disabled"),
    size.replace("<label>", "<label for='unrelated'>"),
    size.replace("<option>10</option>", ""),
  ])
    await rejectsAudit(table("Orders", toolbar(pages + broken)), {}, "Orders");
});

test("checks the configured alignment and ignores tables in hidden tabs", async () => {
  const options = { maxEndInset: 12, expectedTables: ["Orders"] };
  await rejectsAudit(table("Orders"), options, "Orders");
  await audit(
    `<style>[data-ui-toolbar] {text-align: right}</style>${table("Orders")}<div hidden>${table("Hidden", "")}</div>`,
    options,
  );
});

test("honors a localized kit adapter and verifies duplicate expected names", async () => {
  const local = table("Orders")
    .replace("Rows per page", "Filas por pagina")
    .replace("data-ui-size", "class='size'");
  const options = {
    selectors: { size: ".size" },
    pageSizeLabel: "Filas por pagina",
    expectedTables: ["Orders", "Orders"],
  };
  await audit(local + local, options);
  await rejectsAudit(local, options, "Orders");
});
