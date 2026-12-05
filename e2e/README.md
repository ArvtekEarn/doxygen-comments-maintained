# End-to-end tests

- `run.js` + `suite.js`: desktop VS Code via @vscode/test-electron (CI runs it under xvfb): `npm run e2e`.
- `web.py`: same check through the VS Code web server build + Playwright, for machines without GTK:
  1. download `https://update.code.visualstudio.com/latest/server-linux-x64-web/stable`, untar
  2. `code-server --extensions-dir ext --server-data-dir data --install-extension doxygen-comments-maintained.vsix`
  3. `code-server --host 127.0.0.1 --port 8123 --without-connection-token --accept-server-license-terms --extensions-dir ext --server-data-dir data`
  4. put `a.cpp`, `b.c`, empty `c.h` in `$WS`, then `WS=... python3 e2e/web.py a.cpp b.c c.h`
- Result 5 Dec 2026 (VS Code web server, latest stable): C++ function, C with `paramDirection` from workspace settings, and a header file comment with date all generated as expected.
