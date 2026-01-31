import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useRef } from "react";
import { useState } from "react";



export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

let recorder;
let chunks = [];

export async function startRecording() {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      recorder = new MediaRecorder(stream);
      recorder.start();
      chunks = [];

      recorder.ondataavailable = e => chunks.push(e.data);
    }

export async function stopRecording() {
      recorder.stop();

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const fd = new FormData();
        fd.append("audio", blob);

        console.log("Sending audio to server...");
        const res = await fetch("/transcribe", {
          method: "POST",
          body: fd
        });

        const text = await res.text();
        document.getElementById("output").innerHTML = text;

      };
    }