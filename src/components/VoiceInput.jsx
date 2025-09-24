import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Loader2, Volume2 } from "lucide-react";
import AudioRecorder from "./AudioRecorder";

export default function VoiceInput({ onResult, onAudioRecorded, placeholder = "Parlez ici...", className = "" }) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [showAudioRecorder, setShowAudioRecorder] = useState(false);
  const [mode, setMode] = useState("speech"); // "speech" or "audio"
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Vérifier si l'API Speech Recognition est supportée
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      setError("La reconnaissance vocale n'est pas supportée dans ce navigateur");
      return;
    }

    // Initialiser la reconnaissance vocale
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();

    const recognition = recognitionRef.current;

    // Configuration
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'fr-FR'; // Langue française

    // Gestionnaires d'événements
    recognition.onstart = () => {
      setIsListening(true);
      setError("");
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);

      if (finalTranscript) {
        onResult(finalTranscript);
        setIsListening(false);
        recognition.stop();
      }
    };

    recognition.onerror = (event) => {
      setError(`Erreur de reconnaissance: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [onResult]);

  const startListening = () => {
    if (!recognitionRef.current || isListening) return;

    setError("");
    setTranscript("");
    try {
      recognitionRef.current.start();
    } catch {
      setError("Erreur lors du démarrage de la reconnaissance");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const clearTranscript = () => {
    setTranscript("");
    setError("");
  };

  const toggleMode = () => {
    setMode(mode === "speech" ? "audio" : "speech");
    setShowAudioRecorder(!showAudioRecorder);
  };

  const handleAudioRecorded = (audioUrl) => {
    if (onAudioRecorded) {
      onAudioRecorded(audioUrl);
    }
    setShowAudioRecorder(false);
    setMode("speech");
  };

  if (!isSupported) {
    return (
      <div className={`flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded ${className}`}>
        <MicOff size={16} className="text-red-500" />
        <span className="text-sm text-red-700">Reconnaissance vocale non supportée</span>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Mode Toggle */}
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={toggleMode}
          className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            mode === "speech"
              ? "bg-blue-500 text-white"
              : "bg-gray-600 text-gray-300 hover:bg-gray-500"
          }`}
          title="Basculer entre reconnaissance vocale et enregistrement audio"
        >
          <Mic size={14} />
          Texte
        </button>
        <button
          type="button"
          onClick={toggleMode}
          className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
            mode === "audio"
              ? "bg-purple-500 text-white"
              : "bg-gray-600 text-gray-300 hover:bg-gray-500"
          }`}
          title="Basculer entre reconnaissance vocale et enregistrement audio"
        >
          <Volume2 size={14} />
          Audio
        </button>
      </div>

      {/* Speech Recognition Mode */}
      {mode === "speech" && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            disabled={!isSupported}
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 ${
              isListening
                ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={isListening ? "Arrêter l'écoute" : "Commencer à parler"}
          >
            {isListening ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Mic size={18} />
            )}
          </button>

          <div className="flex-1">
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={isListening ? "Écoute en cours..." : placeholder}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              readOnly={isListening}
            />
          </div>

          {transcript && !isListening && (
            <button
              type="button"
              onClick={clearTranscript}
              className="text-gray-400 hover:text-gray-600 p-1"
              title="Effacer"
            >
              <MicOff size={16} />
            </button>
          )}
        </div>
      )}

      {/* Audio Recording Mode */}
      {mode === "audio" && (
        <AudioRecorder onAudioRecorded={handleAudioRecorded} />
      )}

      {error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}

      {isListening && (
        <div className="mt-2 text-sm text-blue-600 font-medium">
          🎤 Écoutez... Dites votre tâche à voix haute
        </div>
      )}
    </div>
  );
}
