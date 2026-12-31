import { copyFile, access } from "node:fs/promises";
import { constants } from "node:fs";

const seed = new URL("../api/db.seed.json", import.meta.url);
const database = new URL("../api/db.json", import.meta.url);
await access(seed, constants.R_OK);
await copyFile(seed, database);
process.stdout.write("Робочу базу api/db.json відновлено з api/db.seed.json.\n");
