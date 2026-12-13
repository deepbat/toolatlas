// File names for the print view. The old rule stripped everything after the last
// dot, which turned "U.S. markets close" into "U" and left long headlines cut
// mid-word. These checks fail on that old rule.
import assert from 'node:assert/strict';
import { MAX_PRINT_NAME, printFileName } from '../src/tools/pdfsuite/printName';

let passed = 0;
const check = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log('PASS ' + name); } catch (e) { console.error('FAIL ' + name + ': ' + (e as Error).message); process.exitCode = 1; }
};

check('a headline keeps its full stops', () => {
  assert.equal(printFileName('U.S. markets close higher'), 'U.S. markets close higher');
});

check('a real file extension is dropped', () => {
  assert.equal(printFileName('Report.pdf'), 'Report');
  assert.equal(printFileName('notes.txt'), 'notes');
  assert.equal(printFileName('sheet.xlsx'), 'sheet');
});

check('a dot that is not an extension is kept', () => {
  assert.equal(printFileName('Q3 results.final'), 'Q3 results.final');
  assert.equal(printFileName('Rupee ends at 88.50'), 'Rupee ends at 88.50');
});

check('a long news headline is kept whole when it fits', () => {
  const headline = 'Oil prices face further pressure as supply surplus outweighs risks';
  assert.equal(printFileName(headline), headline);
  assert.ok(headline.length <= MAX_PRINT_NAME);
});

check('a very long headline is cut on a word, not mid-word', () => {
  const headline = 'Oil prices face further pressure as global supply surplus outweighs geopolitical risks: Analysts say the market may stay weak for longer than expected';
  const name = printFileName(headline);
  assert.ok(name.length <= MAX_PRINT_NAME, 'stays within the cap: ' + name.length);
  assert.ok(headline.startsWith(name), 'keeps the start of the headline');
  assert.ok(!name.endsWith(' '), 'no trailing space');
  const next = headline.slice(name.length, name.length + 1);
  assert.ok(!/[A-Za-z0-9]/.test(next), 'the cut does not land mid-word, next character was ' + JSON.stringify(next));
});

check('characters a file system refuses are replaced', () => {
  assert.equal(printFileName('a/b:c*d?"e"<f>|g'), 'a b c d e f g');
});

check('an empty title still gives a file name', () => {
  assert.equal(printFileName(''), 'document');
  assert.equal(printFileName('   '), 'document');
  assert.equal(printFileName('...'), 'document');
});

console.log(`${passed} passed`);
