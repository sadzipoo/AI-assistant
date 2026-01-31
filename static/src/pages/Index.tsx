import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Play, Square } from "lucide-react";
import { useRef } from "react";
import { stopRecording, startRecording} from "@/lib/utils"

export function ScreenRecorder() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [transcription, setTranscription] = useState<string>("");

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      setRecording(true);

      recorder.ondataavailable = (event: BlobEvent) => {
        chunksRef.current.push(event.data);
      };

      recorder.start();
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  }

  async function stopRecording() {
    if (!recorderRef.current) return;

    recorderRef.current.stop();
    setRecording(false);

    recorderRef.current.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const fd = new FormData();
      fd.append("audio", blob);

      try {
        console.log("Sending audio to server...");
        const res = await fetch("/transcribe", {
          method: "POST",
          body: fd,
        });

        const text = await res.text();
        setTranscription(text);
      } catch (err) {
        console.error("Error uploading audio:", err);
      }
    };
  }
}



const Index = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [text, setText] = useState("");

  const handleStart = () => {
    setIsRunning(true);
    startRecording();
    
  };

  const handleStop = () => {
    setIsRunning(false);
    stopRecording();
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex gap-4">
          <Button
            onClick={handleStart}
            
            disabled={isRunning}
            className="gap-2"
          >
            <Play className="h-4 w-4" />
            Start
          </Button>
          <Button
            onClick={handleStop}
            disabled={!isRunning}
            variant="destructive"
            className="gap-2"
          >
            <Square className="h-4 w-4" />
            Stop
          </Button>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <div className="min-h-[400px] max-h-[600px] overflow-y-auto">
            <p id="output" className="whitespace-pre-wrap text-card-foreground">
              {text || "Text will appear here..."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
