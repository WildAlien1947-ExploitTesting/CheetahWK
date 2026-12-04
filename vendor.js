// Copies Three.js and loaders into ./vendor so the app works fully offline.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'vendor');
const t = path.join(root, 'node_modules', 'three');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(t, 'build', 'three.min.js'), path.join(out, 'three.min.js'));
for (const n of ['GLTFLoader', 'OBJLoader', 'STLLoader'])
  fs.copyFileSync(path.join(t, 'examples', 'js', 'loaders', n + '.js'), path.join(out, n + '.js'));
console.log('Vendored Three.js into ./vendor');
