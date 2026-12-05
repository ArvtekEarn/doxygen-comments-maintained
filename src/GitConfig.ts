import { execFile } from "child_process";
import { workspace } from "vscode";

/** Reads user.name / user.email from git once, without extra dependencies. */
export default class GitConfig {
    private values: { [key: string]: string } = {};

    public constructor() {
        this.load();
        workspace.onDidGrantWorkspaceTrust?.(() => this.load());
    }

    private load() {
        if (workspace.isTrusted === false) {
            return; // Restricted Mode: never run git in an untrusted folder
        }
        const cwd = workspace.workspaceFolders?.[0]?.uri.fsPath;
        for (const key of ["user.name", "user.email"]) {
            try {
                execFile("git", ["config", "--get", key], { cwd, timeout: 3000 }, (err, stdout) => {
                    if (!err) {
                        this.values[key] = stdout.trim();
                    }
                });
            } catch {
                // git not installed: leave empty
            }
        }
    }

    /** git config --get user.name */
    get UserName(): string {
        return this.values["user.name"] ?? "";
    }

    /** git config --get user.email */
    get UserEmail(): string {
        return this.values["user.email"] ?? "";
    }
}
