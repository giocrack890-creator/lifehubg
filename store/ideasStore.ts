import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Idea, IdeaStatus } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface IdeasStore {
  ideas: Idea[];
  addIdea: (text: string, area?: Idea["area"], tags?: string[]) => Idea;
  updateIdea: (id: string, partial: Partial<Idea>) => void;
  deleteIdea: (id: string) => void;
  setIdeas: (ideas: Idea[]) => void;
}

export const useIdeasStore = create<IdeasStore>()(
  persist(
    (set) => ({
      ideas: [],

      addIdea: (text, area = "personal", tags = []) => {
        const idea: Idea = {
          id: generateId(),
          text,
          tags,
          area,
          status: "raw",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ ideas: [idea, ...s.ideas] }));
        return idea;
      },

      updateIdea: (id, partial) =>
        set((s) => ({
          ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...partial } : i)),
        })),

      deleteIdea: (id) =>
        set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) })),

      setIdeas: (ideas) => set({ ideas }),
    }),
    { name: "lifehub-ideas" }
  )
);
