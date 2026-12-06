import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveDocsRoot() {
  const candidates = [
    path.resolve(__dirname, '../docs'), // local monorepo: frontend/../docs
    path.resolve(__dirname, 'docs'), // docker build copies docs into frontend workdir
    path.resolve(__dirname, 'docs-src'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

function contentTypeFor(filePath) {
  if (filePath.endsWith('.json')) return 'application/json; charset=utf-8';
  return 'text/markdown; charset=utf-8';
}

function resolveDocsFile(docsRoot, urlPath) {
  const rel = decodeURIComponent(String(urlPath || '').split('?')[0]).replace(/^\/+/, '');
  if (!rel || rel.includes('..')) return null;
  const file = path.normalize(path.join(docsRoot, rel));
  if (!file.startsWith(docsRoot)) return null;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return file;
}

/**
 * Serves repo docs/ at /doc-files/* in dev and copies into dist/doc-files on build.
 */
export function hirehubDocsPlugin() {
  const docsRoot = resolveDocsRoot();

  return {
    name: 'hirehub-docs-static',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/doc-files/')) return next();
        if (!docsRoot) {
          res.statusCode = 500;
          res.end('Docs folder not found');
          return;
        }
        const file = resolveDocsFile(docsRoot, req.url.slice('/doc-files/'.length));
        if (!file) {
          res.statusCode = 404;
          res.end('Document not found');
          return;
        }
        res.setHeader('Content-Type', contentTypeFor(file));
        fs.createReadStream(file).pipe(res);
      });
    },
    closeBundle() {
      if (!docsRoot) return;
      const outDir = path.resolve(__dirname, 'dist/doc-files');
      fs.mkdirSync(outDir, { recursive: true });
      fs.cpSync(docsRoot, outDir, { recursive: true });
    },
  };
}
