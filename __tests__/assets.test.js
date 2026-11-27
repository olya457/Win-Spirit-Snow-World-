const fs = require('fs');
const path = require('path');

test('every packaged image is referenced and has a project-specific filename', () => {
  const source = fs.readFileSync(
    path.join(__dirname, '../src/data/catalog.ts'),
    'utf8',
  );
  const references = [
    ...source.matchAll(/require\('\.\.\/assets\/([^']+)'\)/g),
  ].map(match => match[1]);
  const files = fs.readdirSync(path.join(__dirname, '../src/assets'));
  expect(new Set(references)).toEqual(new Set(files));
  for (const name of files) {
    expect(name).toMatch(/^[a-z]+(?:-[a-z]+)*\.png$/);
    expect(name).not.toMatch(/casino|image|group/i);
  }
  const manifest = require('../package.json');
  expect(manifest.dependencies['@react-native/new-app-screen']).toBeUndefined();
});
