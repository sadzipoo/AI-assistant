let recorder;
let chunks = [];

    async function startRecording() {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      recorder = new MediaRecorder(stream);
      recorder.start();
      chunks = [];

      recorder.ondataavailable = e => chunks.push(e.data);
    }

    async function stopRecording() {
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