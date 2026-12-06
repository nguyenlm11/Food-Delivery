const fs = require("fs")
const path = require("path")

const root = path.join(__dirname, "..", "src", "app")

const files = []
const nonTsx = []
const missingDefault = []
const intraAppImports = []

;(function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)

        if (entry.isDirectory()) {
            walk(full)
            continue
        }

        files.push(path.relative(root, full))

        if (!entry.name.endsWith(".tsx")) {
            nonTsx.push(path.relative(root, full))
            continue
        }

        const source = fs.readFileSync(full, "utf8")

        if (!source.includes("export default")) {
            missingDefault.push(path.relative(root, full))
        }

        if (/from\s+["']@\/app\//.test(source)) {
            intraAppImports.push(path.relative(root, full))
        }
    }
})(root)

console.log(`route files: ${files.length}`)
console.log(nonTsx.length ? `NON-TSX: ${nonTsx.join(", ")}` : "all route files are .tsx")
console.log(missingDefault.length ? `MISSING DEFAULT: ${missingDefault.join(", ")}` : "all route files export default")
console.log(intraAppImports.length ? `INTRA-APP IMPORTS: ${intraAppImports.join(", ")}` : "no intra-app imports")
