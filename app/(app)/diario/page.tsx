"use client";

import { useState, useEffect } from "react";
import { BookHeart, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDiarioStore } from "@/store/diarioStore";
import { useSettingsStore } from "@/store/settingsStore";
import { JOURNAL_PROMPTS, EMOTION_TAGS } from "@/lib/constants";
import { dateKey } from "@/lib/dateHelpers";
import dynamic from "next/dynamic";

const NoteEditor = dynamic(
  () =>
    import("@/components/features/notas/NoteEditor").then((m) => ({
      default: m.NoteEditor,
    })),
  { ssr: false }
);
import { cn } from "@/lib/utils";

export default function DiarioPage() {
  const entries = useDiarioStore((s) => s.entries);
  const addEntry = useDiarioStore((s) => s.addEntry);
  const updateEntry = useDiarioStore((s) => s.updateEntry);
  const getEntryByDate = useDiarioStore((s) => s.getEntryByDate);
  const { settings, updateSettings } = useSettingsStore();
  const [unlocked, setUnlocked] = useState(!settings.journalPin);
  const [pinInput, setPinInput] = useState("");
  const [pinSetup, setPinSetup] = useState("");
  const today = dateKey(new Date());
  const todayEntry = getEntryByDate(today);
  const [content, setContent] = useState(todayEntry?.content ?? "");
  const [rating, setRating] = useState(todayEntry?.rating ?? 3);
  const [emotions, setEmotions] = useState<string[]>(todayEntry?.emotions ?? []);
  const [prompt] = useState(() => JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)]);

  useEffect(() => {
    if (todayEntry) {
      setContent(todayEntry.content);
      setRating(todayEntry.rating);
      setEmotions(todayEntry.emotions);
    }
  }, [todayEntry]);

  const save = () => {
    if (todayEntry) {
      updateEntry(todayEntry.id, { content, rating, emotions, prompt });
    } else {
      addEntry({ date: today, content, rating, emotions, prompt });
    }
  };

  if (!unlocked && settings.journalPin) {
    return (
      <Card className="max-w-sm mx-auto mt-12">
        <CardHeader><CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5" /> Diario privado</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input type="password" placeholder="PIN" value={pinInput} onChange={(e) => setPinInput(e.target.value)} />
          <Button className="w-full" onClick={() => pinInput === settings.journalPin && setUnlocked(true)}>Desbloquear</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2"><BookHeart className="h-6 w-6" /> Diario</h2>
        <Button variant="outline" size="sm" onClick={save}>Guardar entrada</Button>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 italic text-sm">&ldquo;{prompt}&rdquo;</CardContent>
      </Card>

      <div>
        <Label>¿Cómo fue tu día?</Label>
        <div className="flex gap-2 mt-2">
          {[1,2,3,4,5].map((r) => (
            <button key={r} type="button" onClick={() => setRating(r)} className={cn("text-2xl", rating >= r ? "opacity-100" : "opacity-30")}>⭐</button>
          ))}
        </div>
      </div>

      <div>
        <Label>Estado emocional</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {EMOTION_TAGS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmotions((prev) => prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e])}
              className={cn("rounded-full px-3 py-1 text-sm border capitalize", emotions.includes(e) && "bg-primary text-primary-foreground")}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <NoteEditor content={content} onChange={setContent} />

      <Card>
        <CardHeader><CardTitle className="text-base">Proteger con PIN</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Input type="password" placeholder="Nuevo PIN" value={pinSetup} onChange={(e) => setPinSetup(e.target.value)} maxLength={6} />
          <Button variant="outline" onClick={() => { updateSettings({ journalPin: pinSetup }); setPinSetup(""); }}>Guardar PIN</Button>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-medium mb-2">Entradas anteriores</h3>
        {entries.filter((e) => e.date !== today).slice(0, 10).map((e) => (
          <Card key={e.id} className="mb-2">
            <CardContent className="p-3 text-sm">
              <span className="text-muted-foreground">{e.date}</span> — {"⭐".repeat(e.rating)}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
