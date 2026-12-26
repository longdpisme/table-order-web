// Copies the API types: npm run contract [branch or commit], default main.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const repo = "longdpisme/table-order-api";
const ref = process.argv[2] ?? "main";

function commitOf(name: string): string {
	if (/^[0-9a-f]{40}$/.test(name)) return name;
	const line = execFileSync("git", [
		"ls-remote",
		`https://github.com/${repo}`,
		`refs/heads/${name}`,
	]);
	const commit = String(line).split("\t")[0];
	if (!commit) throw new Error(`No branch ${name} in ${repo}`);
	return commit;
}

const commit = commitOf(ref);
const url = `https://raw.githubusercontent.com/${repo}/${commit}/src/contract.ts`;
const response = await fetch(url);
if (!response.ok) throw new Error(`${url} answered ${response.status}`);
const note = `// Copied from ${repo} at ${commit}.\n// Do not edit: run npm run contract.\n\n`;
writeFileSync("src/contract.ts", note + (await response.text()));
console.log(`src/contract.ts is now from ${commit}`);
