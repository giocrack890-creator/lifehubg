import { promises as fs } from "fs";
import path from "path";
import type { StoredUser } from "@/lib/auth/types";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_DIR = path.join(DATA_DIR, "users");
const INDEX_FILE = path.join(DATA_DIR, "email-index.json");

type EmailIndex = Record<string, string>;

async function ensureDirs() {
  await fs.mkdir(USERS_DIR, { recursive: true });
}

async function readIndex(): Promise<EmailIndex> {
  try {
    const raw = await fs.readFile(INDEX_FILE, "utf8");
    return JSON.parse(raw) as EmailIndex;
  } catch {
    return {};
  }
}

async function writeIndex(index: EmailIndex) {
  await ensureDirs();
  await fs.writeFile(INDEX_FILE, JSON.stringify(index, null, 2), "utf8");
}

function userPath(userId: string) {
  return path.join(USERS_DIR, `${userId}.json`);
}

function appDataPath(userId: string) {
  return path.join(USERS_DIR, `${userId}.appdata.json`);
}

export const fileStorage = {
  async createUser(user: StoredUser): Promise<void> {
    await ensureDirs();
    const index = await readIndex();
    const emailKey = user.email.toLowerCase();
    if (index[emailKey]) {
      throw new Error("EMAIL_EXISTS");
    }
    index[emailKey] = user.id;
    await writeIndex(index);
    await fs.writeFile(userPath(user.id), JSON.stringify(user, null, 2), "utf8");
  },

  async getUserByEmail(email: string): Promise<StoredUser | null> {
    const index = await readIndex();
    const id = index[email.toLowerCase()];
    if (!id) return null;
    return this.getUserById(id);
  },

  async getUserById(id: string): Promise<StoredUser | null> {
    try {
      const raw = await fs.readFile(userPath(id), "utf8");
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  },

  async getUserData(userId: string): Promise<unknown | null> {
    try {
      const raw = await fs.readFile(appDataPath(userId), "utf8");
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async setUserData(userId: string, data: unknown): Promise<void> {
    await ensureDirs();
    await fs.writeFile(appDataPath(userId), JSON.stringify(data, null, 2), "utf8");
  },
};
