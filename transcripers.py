from flask import Flask, render_template, request , jsonify, send_from_directory
import whisper, ollama, subprocess, uuid, os

app = Flask(__name__, static_folder='dist', static_url_path="")

whisper_model = whisper.load_model("tiny")
ollama_client = ollama.Client("http://localhost:11434")
ollama_model = "phi3:mini"

latest_result = ""

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def home(path):
    full_path = os.path.join(app.static_folder, path)

    if path != "" and os.path.exists(full_path):
        return send_from_directory(app.static_folder, path)

    return send_from_directory(app.static_folder, "index.html")


@app.route("/transcribe", methods=["POST"])
def transcribe():
    global latest_result

    audio = request.files["audio"]

    uid = str(uuid.uuid4())
    webm = f"{uid}.webm"
    wav = f"{uid}.wav"

    audio.save(webm)

    subprocess.run([
        "ffmpeg", "-y",
        "-i", webm,
        "-ar", "16000",
        "-ac", "1",
        wav
    ])
    os.remove(webm)

    result = whisper_model.transcribe(wav)
    transcript = result["text"].strip()
    os.remove(wav)

    response = ollama_client.generate(
        model=ollama_model,
        prompt=f"""this is what the user didnt understand
        {transcript}
        give them a short explaination on how to solve it or if necessary what it is ."""
    )

    return "<p>" + response["response"] +"</p>"

if __name__ == "__main__":
    app.run(debug=True)
