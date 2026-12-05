// Minimal stand-in for the "vscode" module so the parser/generator tests run in plain Node.
"use strict";
const Module = require("module");

class Position {
    constructor(line, character) { this.line = line; this.character = character; }
    isBefore(o) { return this.line < o.line || (this.line === o.line && this.character < o.character); }
    translate(dl = 0, dc = 0) { return new Position(this.line + dl, this.character + dc); }
}
class Range {
    constructor(a, b, c, d) {
        if (typeof a === "number") { this.start = new Position(a, b); this.end = new Position(c, d); }
        else { this.start = a; this.end = b; }
    }
}
class Selection extends Range {
    constructor(anchor, active) { super(anchor, active); this.anchor = anchor; this.active = active; }
}
class SnippetString { constructor(v = "") { this.value = v; } }
class MarkdownString { constructor(v = "") { this.value = v; } }
class CompletionItem { constructor(label, kind) { this.label = label; this.kind = kind; } }
class Disposable {
    constructor(fn) { this.fn = fn; }
    static from(...d) { return new Disposable(() => d.forEach((x) => x.dispose())); }
    dispose() { if (this.fn) { this.fn(); } }
}

// Settings overrides for tests: stub.settings["doxdocgen.generic"] = { key: value }
const settings = {};
const vscode = {
    Position, Range, Selection, SnippetString, MarkdownString, CompletionItem, Disposable,
    CompletionItemKind: { Snippet: 27, Keyword: 13 },
    EndOfLine: { LF: 1, CRLF: 2 },
    workspace: {
        workspaceFolders: undefined,
        getConfiguration(section) {
            const s = settings[section] || {};
            return { get: (k, d) => (k in s ? s[k] : d) };
        },
        onDidChangeTextDocument() { return new Disposable(); },
        onDidChangeConfiguration() { return new Disposable(); },
        onDidGrantWorkspaceTrust() { return new Disposable(); },
        isTrusted: true,
    },
    window: { activeTextEditor: undefined, showWarningMessage() {} },
    languages: { registerCompletionItemProvider() { return new Disposable(); } },
    __settings: settings,
};

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
    if (request === "vscode") { return "vscode"; }
    return origResolve.call(this, request, ...rest);
};
require.cache.vscode = { id: "vscode", filename: "vscode", loaded: true, exports: vscode };
