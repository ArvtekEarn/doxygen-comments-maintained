const assert = require("assert");
const vscode = require("vscode");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function typeTriggerAbove(languageId, code, settings = {}) {
    const cfg = vscode.workspace.getConfiguration("doxdocgen.generic");
    for (const [k, v] of Object.entries(settings)) {
        await cfg.update(k, v, vscode.ConfigurationTarget.Global);
    }
    const doc = await vscode.workspace.openTextDocument({ language: languageId, content: "\n" + code + "\n" });
    const ed = await vscode.window.showTextDocument(doc);
    ed.selection = new vscode.Selection(0, 0, 0, 0);
    await vscode.commands.executeCommand("type", { text: "/**" });
    await vscode.commands.executeCommand("type", { text: "\n" });
    for (let i = 0; i < 40 && !doc.getText().includes("@brief"); i++) { await sleep(100); }
    await sleep(300);
    const text = doc.getText();
    await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
    for (const k of Object.keys(settings)) {
        await cfg.update(k, undefined, vscode.ConfigurationTarget.Global);
    }
    return text;
}

exports.run = async function () {
    const ext = vscode.extensions.getExtension("arvtekearn.doxygen-comments-maintained");
    assert.ok(ext, "extension not found");
    const results = [];
    const check = async (name, fn) => {
        try { await fn(); results.push("PASS " + name); } catch (e) { results.push("FAIL " + name + ": " + e.message); }
    };
    await check("C++ function", async () => {
        const t = await typeTriggerAbove("cpp", "int add(int a, int b);");
        assert.strictEqual(t, "/**\n * @brief \n * \n * @param a \n * @param b \n * @return int \n */\nint add(int a, int b);\n");
    });
    await check("C file with directions", async () => {
        const t = await typeTriggerAbove("c", "size_t uart_read(uint8_t *buf, const size_t len);", { paramDirection: true });
        assert.strictEqual(t, "/**\n * @brief \n * \n * @param[in,out] buf \n * @param[in] len \n * @return size_t \n */\nsize_t uart_read(uint8_t *buf, const size_t len);\n");
    });
    console.log(results.join("\n"));
    if (results.some((r) => r.startsWith("FAIL"))) { throw new Error(results.join("\n")); }
};
