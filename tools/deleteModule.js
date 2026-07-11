import fs from "fs"
import path from "path"

const name = process.argv[2]
if (!name) {
  console.error("Usage: npm run delete <name>")
  process.exit(1)
}

const featureDir = path.join(process.cwd(), "src", "features", name)
if (fs.existsSync(featureDir)) {
  fs.rmSync(featureDir, { recursive: true, force: true })
  console.log(`Deleted: src/features/${name}`)
} else {
  console.log(`Feature "${name}" not found.`)
}
