import { getStore } from "@netlify/blobs";
import type { StoredUser } from "@/lib/auth/types";

const STORE_NAME = "lifehub-users";

function store() {
  return getStore(STORE_NAME);
}

export const netlifyBlobStorage = {
  async createUser(user: StoredUser): Promise<void> {
    const s = store();
    const emailKey = `email:${user.email.toLowerCase()}`;
    const existing = await s.get(emailKey, { type: "text" });
    if (existing) throw new Error("EMAIL_EXISTS");
    await s.set(emailKey, user.id);
    await s.setJSON(`user:${user.id}`, user);
  },

  async getUserByEmail(email: string): Promise<StoredUser | null> {
    const s = store();
    const id = await s.get(`email:${email.toLowerCase()}`, { type: "text" });
    if (!id) return null;
    return this.getUserById(id);
  },

  async getUserById(id: string): Promise<StoredUser | null> {
    const s = store();
    return (await s.get(`user:${id}`, { type: "json" })) as StoredUser | null;
  },

  async getUserData(userId: string): Promise<unknown | null> {
    const s = store();
    return (await s.get(`data:${userId}`, { type: "json" })) ?? null;
  },

  async setUserData(userId: string, data: unknown): Promise<void> {
    const s = store();
    await s.setJSON(`data:${userId}`, data);
  },
};
