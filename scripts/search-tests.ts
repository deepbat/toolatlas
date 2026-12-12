// Catalogue search regression: every tool is reachable by name, by a keyword and
// by its collection, and the catalogue stays the size the site claims.
import assert from 'node:assert/strict';
import { TOOLS, TOOL_MAP, CATEGORIES, relatedTools } from '../src/lib/catalog';
import { toolContent } from '../src/lib/tool-content';

assert.equal(TOOLS.length, 32, 'the catalogue holds the 32 shipped tools');
assert.equal(new Set(TOOLS.map((t) => t.id)).size, TOOLS.length, 'tool ids are unique');

for (const tool of TOOLS) {
  assert.ok(TOOL_MAP[tool.id], `${tool.id} is in the lookup map`);
  assert.ok(tool.name.trim().length > 0, `${tool.id} has a name`);
  assert.ok(tool.description.trim().length > 20, `${tool.id} has a real description`);
  assert.ok(tool.keywords.length >= 3, `${tool.id} has search keywords`);
  assert.ok(CATEGORIES.some((c) => c.id === tool.category), `${tool.id} has a known collection`);
  const related = relatedTools(tool);
  assert.equal(related.length, 3, `${tool.id} offers three related tools`);
  for (const item of related) assert.notEqual(item.id, tool.id, `${tool.id} does not relate to itself`);
}

// A word in a tool's name finds it, the way a person would search.
const find = (query: string) => TOOLS.filter((t) => (t.name + ' ' + t.description + ' ' + t.keywords.join(' ')).toLowerCase().includes(query.toLowerCase()));
assert.ok(find('merge').some((t) => t.id === 'pdf-merge'), 'merge finds Merge PDF');
assert.ok(find('compress').some((t) => t.id === 'pdf-compress'), 'compress finds Compress PDF');
assert.ok(find('sign').some((t) => t.id === 'pdf-sign'), 'sign finds Sign PDF');
assert.ok(find('word').some((t) => t.id === 'pdf-to-word'), 'word finds the Word converters');
assert.ok(find('pvc').some((t) => t.id === 'pvc-card-maker'), 'pvc finds the card maker');

// Every tool has page copy, and every collection has at least one tool.
for (const tool of TOOLS) {
  const copy = toolContent(tool);
  assert.ok(copy.bullets.length >= 3, `${tool.id} has bullets`);
  assert.ok(copy.features.length >= 2, `${tool.id} has feature blocks`);
  assert.ok(copy.notes.length >= 2, `${tool.id} has notes`);
  assert.ok(copy.faqs.length >= 2, `${tool.id} has FAQs`);
}
for (const category of CATEGORIES) {
  assert.ok(TOOLS.some((t) => t.category === category.id), `${category.id} has tools`);
}

console.log(`PASS catalogue of ${TOOLS.length} tools in ${CATEGORIES.length} collections, with related-tool and page-copy coverage`);
