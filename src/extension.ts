"use strict";
import * as vscode from "vscode";
import CodeParserController from "./CodeParserController";
import { Config } from "./Config";
import DoxygenCompletionItemProvider from "./DoxygenCompletionItemProvider";

export const LANGUAGES = ["c", "cpp", "cuda-cpp", "cuda"];
const ORIGINAL_ID = "cschlosser.doxdocgen";
const CPPTOOLS_ID = "ms-vscode.cpptools";
const ASKED_CPPTOOLS = "doxygenMaintained.askedCpptools";
const ASKED_ORIGINAL = "doxygenMaintained.askedOriginal";

export function activate(context: vscode.ExtensionContext) {
    const parser = new CodeParserController();
    context.subscriptions.push(parser);

    if (vscode.workspace.getConfiguration("doxdocgen.generic").get<boolean>("commandSuggestion", true)) {
        const selector = LANGUAGES.map((language) => ({ language, scheme: "file" }));
        context.subscriptions.push(vscode.languages.registerCompletionItemProvider(
            selector, new DoxygenCompletionItemProvider(), "@", "\\"));
    }

    // A completion provider cannot be re-registered on the fly: ask for a reload instead.
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("doxdocgen.generic.commandSuggestion")) {
            vscode.window.showWarningMessage("Reload the window to apply the Doxygen command suggestion setting.",
                "Reload").then((choice) => {
                    if (choice === "Reload") {
                        vscode.commands.executeCommand("workbench.action.reloadWindow");
                    }
                });
        }
    }));

    checkConflicts(context);
}

export function deactivate() {
    // nothing to clean up beyond context.subscriptions
}

/** Two generators on the same trigger write two comments: offer to switch the other one off, once. */
async function checkConflicts(context: vscode.ExtensionContext) {
    if (vscode.extensions.getExtension(ORIGINAL_ID) !== undefined && !context.globalState.get(ASKED_ORIGINAL)) {
        await context.globalState.update(ASKED_ORIGINAL, true);
        const choice = await vscode.window.showWarningMessage(
            "The original Doxygen Documentation Generator (cschlosser) is also enabled. Disable it so comments are not generated twice.",
            "Show it");
        if (choice === "Show it") {
            vscode.commands.executeCommand("workbench.extensions.search", ORIGINAL_ID);
        }
    }

    const trigger = Config.ImportFromSettings().C.triggerSequence;
    const cpp = vscode.workspace.getConfiguration("C_Cpp");
    if (vscode.extensions.getExtension(CPPTOOLS_ID) !== undefined
        && trigger === cpp.get<string>("doxygen.generatedStyle", "/**")
        && cpp.get<boolean>("doxygen.generateOnType", true)
        && !context.globalState.get(ASKED_CPPTOOLS)) {
        await context.globalState.update(ASKED_CPPTOOLS, true);
        const choice = await vscode.window.showInformationMessage(
            "The C/C++ extension also writes a Doxygen comment when you type " + trigger +
            " and Enter, which can leave a doubled or broken comment. Turn its generator off and use this one?",
            "Turn it off", "Keep both");
        if (choice === "Turn it off") {
            await cpp.update("doxygen.generateOnType", false, vscode.ConfigurationTarget.Global);
        }
    }
}
