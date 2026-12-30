import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Original project data directory
const sourceDataDir = path.resolve(here, "../data");

// Persistent storage directory on Render
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : sourceDataDir;

export async function readData(fileName) {
  const filePath = path.join(dataDir, fileName);

  await fs.mkdir(dataDir, { recursive: true });

  try {
    const content = await fs.readFile(filePath, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      // Copy initial data from the project if available
      if (dataDir !== sourceDataDir) {
        try {
          const initialData = await fs.readFile(
            path.join(sourceDataDir, fileName),
            "utf8",
          );

          await fs.writeFile(filePath, initialData, "utf8");
          return JSON.parse(initialData);
        } catch (seedError) {
          if (seedError.code !== "ENOENT") throw seedError;
        }
      }

      await fs.writeFile(filePath, "[]", "utf8");
      return [];
    }

    throw error;
  }
}

export async function writeData(fileName, data) {
  await fs.mkdir(dataDir, { recursive: true });

  const filePath = path.join(dataDir, fileName);

  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}
