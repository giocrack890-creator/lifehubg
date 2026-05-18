import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Note, NoteFolder } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface NotasStore {
  notes: Note[];
  folders: NoteFolder[];
  addNote: (n: Omit<Note, "id" | "createdAt" | "updatedAt">) => Note;
  updateNote: (id: string, partial: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  addFolder: (name: string) => void;
  deleteFolder: (id: string) => void;
  setNotes: (notes: Note[]) => void;
  setFolders: (folders: NoteFolder[]) => void;
}

export const useNotasStore = create<NotasStore>()(
  persist(
    (set) => ({
      notes: [],
      folders: [],

      addNote: (data) => {
        const now = new Date().toISOString();
        const note: Note = {
          ...data,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return note;
      },

      updateNote: (id, partial) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, ...partial, updatedAt: new Date().toISOString() }
              : n
          ),
        })),

      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      addFolder: (name) => {
        const folder: NoteFolder = { id: generateId(), name };
        set((s) => ({ folders: [...s.folders, folder] }));
      },

      deleteFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          notes: s.notes.map((n) =>
            n.folderId === id ? { ...n, folderId: undefined } : n
          ),
        })),

      setNotes: (notes) => set({ notes }),
      setFolders: (folders) => set({ folders }),
    }),
    { name: "lifehub-notas" }
  )
);
