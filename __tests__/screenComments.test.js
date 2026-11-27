const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');

function screenFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory()
      ? screenFiles(file)
      : /\.[jt]sx?$/.test(file)
      ? [file]
      : [];
  });
}

test('screen source files contain no code or JSX comments', () => {
  const files = screenFiles(path.join(__dirname, '../src/screens'));
  expect(files.length).toBeGreaterThan(0);
  const comments = files.flatMap(file =>
    parse(fs.readFileSync(file, 'utf8'), {
      sourceType: 'module',
      plugins: ['typescript', 'jsx'],
    }).comments.map(
      comment => `${path.basename(file)}:${comment.loc.start.line}`,
    ),
  );
  expect(comments).toEqual([]);
});
