#!/usr/bin/env node
'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '../..');
const reference = path.join(root, '.agents/skills/enterprise-ui-design/references/visual-examples/toolbar.svg');
const candidate = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'fixtures/toolbar.html');

function evaluateGeometry(boxes) {
  const { search, date, apply, results } = boxes;
  const gap = (left, right) => right.left - left.right;
  const offset = (first, second, edge) => first[edge] - second[edge];
  const aligned = (first, second, edge) => Math.abs(offset(first, second, edge)) <= 0.5;
  const resultsGap = results.top - Math.max(search.bottom, date.bottom, apply.bottom);
  return {
    'search-to-date gap': { value: gap(search, date), pass: gap(search, date) >= 1 },
    'date-to-apply gap': { value: gap(date, apply), pass: gap(date, apply) >= 1 },
    'search/apply top offset': { value: offset(search, apply, 'top'), pass: aligned(search, apply, 'top') },
    'search/apply bottom offset': { value: offset(search, apply, 'bottom'), pass: aligned(search, apply, 'bottom') },
    'date/apply top offset': { value: offset(date, apply, 'top'), pass: aligned(date, apply, 'top') },
    'date/apply bottom offset': { value: offset(date, apply, 'bottom'), pass: aligned(date, apply, 'bottom') },
    'space before results': { value: resultsGap, pass: resultsGap >= 1 },
  };
}

async function referenceBoxes(page, groupIndex) {
  return page.evaluate((index) => {
    const names = ['search', 'date', 'apply', 'results'];
    const groups = [...document.querySelectorAll('g')].filter((group) =>
      names.every((name) => [...group.children].some((child) => child.localName === 'use' && child.getAttribute('href') === `#${name}`)));
    if (groups.length !== 2) throw new Error(`Expected two reference groups, found ${groups.length}`);
    const group = groups[index];
    return Object.fromEntries(names.map((name) => {
      const uses = [...group.children].filter((child) => child.localName === 'use' && child.getAttribute('href') === `#${name}`);
      const surfaces = document.querySelectorAll(`defs > g#${name} > rect`);
      if (uses.length !== 1 || surfaces.length !== 1) throw new Error(`Ambiguous reference surface: ${name}`);
      const use = uses[0];
      const surface = surfaces[0].getBBox();
      const matrix = use.getScreenCTM();
      if (!matrix) throw new Error(`Reference surface is not rendered: ${name}`);
      const x = use.x.baseVal.value + surface.x;
      const y = use.y.baseVal.value + surface.y;
      const points = [new DOMPoint(x, y), new DOMPoint(x + surface.width, y),
        new DOMPoint(x, y + surface.height), new DOMPoint(x + surface.width, y + surface.height)]
        .map((point) => point.matrixTransform(matrix));
      const left = Math.min(...points.map((point) => point.x));
      const right = Math.max(...points.map((point) => point.x));
      const top = Math.min(...points.map((point) => point.y));
      const bottom = Math.max(...points.map((point) => point.y));
      if (!(right > left && bottom > top)) throw new Error(`Empty reference surface: ${name}`);
      return [name, { left, right, top, bottom, height: bottom - top }];
    }));
  }, groupIndex);
}

async function candidateBoxes(page) {
  return page.evaluate(() => Object.fromEntries(['search', 'date', 'apply', 'results'].map((name) => {
    const matches = document.querySelectorAll(`#${name}`);
    if (matches.length !== 1) throw new Error(`Expected one #${name}, found ${matches.length}`);
    const element = matches[0];
    for (let current = element; current; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.display === 'none' || style.visibility !== 'visible' || Number(style.opacity) === 0 || current.hidden) {
        throw new Error(`Hidden surface: #${name}`);
      }
    }
    const rect = element.getBoundingClientRect();
    if (!element.getClientRects().length || rect.width <= 0 || rect.height <= 0 ||
        rect.left < 0 || rect.top < 0 || rect.right > innerWidth || rect.bottom > innerHeight) {
      throw new Error(`Empty or outside viewport: #${name}`);
    }
    return [name, { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, height: rect.height }];
  })));
}

function report(label, boxes, expected) {
  const checks = evaluateGeometry(boxes);
  console.log(`\n${label}:`);
  let valid = true;
  for (const [name, check] of Object.entries(checks)) {
    const classified = check.pass === expected;
    console.log(`  ${classified ? 'OK' : 'FAIL'} ${name}: ${check.value.toFixed(2)}px (${check.pass ? 'pass' : 'fail'}; expected ${expected ? 'pass' : 'fail'})`);
    valid = valid && classified;
  }
  return valid;
}

async function main() {
  if (process.argv.length > 3) throw new Error('Usage: node scripts/tests/toolbar-visual.cjs [candidate.html]');
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch (error) {
    throw new Error(`Playwright is required (install separately or set NODE_PATH): ${error.message}`);
  }
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(reference).href, { waitUntil: 'load' });
    const negative = report('Avoid reference', await referenceBoxes(page, 0), false);
    const positive = report('Prefer reference', await referenceBoxes(page, 1), true);
    if (!negative || !positive) throw new Error('Reference calibration failed; candidate classification is not valid');
    await page.goto(pathToFileURL(candidate).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    if (!report(`Candidate (${candidate})`, await candidateBoxes(page), true)) {
      throw new Error('Candidate failed visual relationships');
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(`Toolbar visual regression: ${error.message}`);
  process.exitCode = 1;
});
