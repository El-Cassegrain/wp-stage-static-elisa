/*
 * copy-vendor.mjs — copie les fichiers de node_modules dont le site statique a
 * besoin tels quels (pas de bundler) :
 *  - le JS de Bootstrap (bundle avec Popper) → assets/vendor/bootstrap/
 *  - les polices Bootstrap Icons → assets/fonts/ (le CSS des icônes est compilé
 *    dans assets/css/main.css et pointe vers ce dossier).
 * Lancé automatiquement après `npm install` (postinstall) et par `npm run build`.
 */
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** [source dans node_modules, destination dans le projet] */
const files = [
  ['bootstrap/dist/js/bootstrap.bundle.min.js', 'assets/vendor/bootstrap/bootstrap.bundle.min.js'],
  ['bootstrap/dist/js/bootstrap.bundle.min.js.map', 'assets/vendor/bootstrap/bootstrap.bundle.min.js.map'],
  ['bootstrap-icons/font/fonts/bootstrap-icons.woff2', 'assets/fonts/bootstrap-icons.woff2'],
  ['bootstrap-icons/font/fonts/bootstrap-icons.woff', 'assets/fonts/bootstrap-icons.woff'],
];

for (const [from, to] of files) {
  const dest = resolve(root, to);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(resolve(root, 'node_modules', from), dest);
  console.log(`vendor: ${to}`);
}
