// Tests for what the maintained fork adds on top of doxdocgen 1.4.0.
import * as assert from "assert";
import * as vscode from "vscode";
import { Config } from "../../Config";
import DoxygenCompletionItemProvider from "../../DoxygenCompletionItemProvider";
import { inComment } from "../../util";
import MockDocument from "../tools/MockDocument";
import MockEditor from "../tools/MockEditor";
import MockLine from "../tools/MockLine";
import MockPosition from "../tools/MockPosition";
import MockSelection from "../tools/MockSelection";
import TestSetup from "./TestSetup";

suite("Maintained fork additions", () => {
    const t = new TestSetup("void foo();");
    const DECL = "void f(const int* a, int* b, int& c, const std::string& d, int e, char const* const f, "
        + "int (*cb)(int), int g[], std::string&& h, int* const i, const int g2[]);";

    setup(() => { t.cfg = new Config(); });

    test("paramDirection marks [in] and [in,out] from constness", () => {
        t.cfg.Generic.paramDirection = true;
        const r = t.SetLine(DECL).GetResult();
        const want = ["[in] a", "[in,out] b", "[in,out] c", "[in] d", "[in] e", "[in] f", "[in] cb",
            "[in,out] g", "[in] h", "[in,out] i", "[in] g2"];
        for (const w of want) {
            assert.ok(r.includes(" * @param" + w + " \n"), w + " missing in\n" + r);
        }
    });

    test("mutableParamDirection [out]", () => {
        t.cfg.Generic.paramDirection = true;
        t.cfg.Generic.mutableParamDirection = "[out]";
        const r = t.SetLine("int read(uint8_t* buf, size_t len);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param[out] buf \n * @param[in] len \n * @return int \n */");
    });

    test("paramDirection off by default: output unchanged", () => {
        const r = t.SetLine("void f(int* b);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param b \n */");
    });

    test("{type} and {direction} placeholders in paramTemplate", () => {
        t.cfg.Generic.paramTemplate = "@param {direction} {param} ({type}) ";
        t.cfg.Generic.paramDirection = true;
        const r = t.SetLine("void f(const char* s, int& n);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param [in] s (const char*) \n * @param [in,out] n (int&) \n */");
    });

    test("useRetvalForBool writes @retval true/false", () => {
        t.cfg.Generic.useRetvalForBool = true;
        const r = t.SetLine("bool isReady(int id);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param id \n * @retval true \n * @retval false \n */");
    });

    test("useRetvalForBool leaves bool* returns as @return", () => {
        t.cfg.Generic.useRetvalForBool = true;
        const r = t.SetLine("bool* flag();").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @return bool* \n */");
    });

    test("commandPrefix backslash", () => {
        t.cfg.Generic.commandPrefix = "\\";
        t.cfg.Generic.paramDirection = true;
        t.cfg.Generic.authorEmail = "me@example.com";
        t.cfg.Generic.order = ["brief", "param", "return", "author"];
        const r = t.SetLine("int add(int a);").GetResult();
        assert.strictEqual(r, "/**\n * \\brief \n * \\param[in] a \n * \\return int \n * \\author your name (me@example.com)\n */");
    });

    test("commentStyle tripleSlash", () => {
        t.cfg.C.commentStyle = "tripleSlash";
        t.cfg.applyCommentStyle();
        assert.strictEqual(t.cfg.C.triggerSequence, "///");
        const r = t.SetLine("int add(int a);").GetResult();
        assert.strictEqual(r, "/// @brief \n/// \n/// @param a \n/// @return int ");
    });

    test("commentStyle exclamation and qt", () => {
        t.cfg.C.commentStyle = "exclamation";
        t.cfg.applyCommentStyle();
        assert.strictEqual(t.SetLine("void f();").GetResult(), "//! @brief \n//! ");
        t.cfg = new Config();
        t.cfg.C.commentStyle = "qt";
        t.cfg.applyCommentStyle();
        assert.strictEqual(t.SetLine("void f();").GetResult(), "/*!\n * @brief \n * \n */");
    });

    test("commentStyle custom keeps user values", () => {
        t.cfg.C.firstLine = "/********";
        t.cfg.applyCommentStyle();
        assert.strictEqual(t.cfg.C.firstLine, "/********");
    });

    test("GCC __attribute__ on a parameter is not taken as its name", () => {
        const r = t.SetLine("void foo(int a __attribute__((unused)), int b);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param a \n * @param b \n */");
    });

    test("GCC __attribute__ before and after a function", () => {
        const r = t.SetLine("__attribute__((weak)) int foo(int a) __attribute__((nonnull));").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param a \n * @return int \n */");
    });

    test("MSVC __declspec", () => {
        const r = t.SetLine("__declspec(dllexport) int bar(int x);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @param x \n * @return int \n */");
    });

    test("C: void parameter list", () => {
        const r = t.SetLine("uint32_t hal_tick(void);").GetResult();
        assert.strictEqual(r, "/**\n * @brief \n * \n * @return uint32_t \n */");
    });

    test("//! counts as a comment line", () => {
        const doc = new MockDocument([new MockLine("//! text"), new MockLine("")]);
        const ed = new MockEditor(new MockSelection(new MockPosition(1, 0)), doc);
        assert.strictEqual(inComment(ed, 1), true);
    });

    test("group commands are suggested", () => {
        const names = DoxygenCompletionItemProvider.commands.map((c) => c[0]);
        for (const n of ["defgroup", "ingroup", "addtogroup", "weakgroup", "class", "fn", "file"]) {
            assert.ok(names.includes(n), n);
        }
        assert.strictEqual(new Set(names).size, names.length, "duplicate command");
    });

    test("completion works in a C document (not only C++)", () => {
        const p = new DoxygenCompletionItemProvider();
        const doc = new MockDocument([new MockLine(" * @"), new MockLine("")]);
        (doc as any).languageId = "c";
        const items = p.provideCompletionItems(doc, new vscode.Position(0, 4) as any, undefined as any,
            { triggerCharacter: "@" } as any) as vscode.CompletionItem[];
        assert.ok(items.length > 100);
    });
});
