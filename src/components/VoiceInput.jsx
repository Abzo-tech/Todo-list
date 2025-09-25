import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Loader2, Volume2 } from "lucide-react";
import AudioRecorder from "./AudioRecorder";

export default function VoiceInput({ onResult, onAudioRecorded, onTitleResult, onDescriptionResult, placeholder = "Parlez ici...", className = "" }) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [showAudioRecorder, setShowAudioRecorder] = useState(false);
  const [mode, setMode] = useState("speech"); // "speech" or "audio"
  const [isInitializing, setIsInitializing] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Vérifier si l'API Speech Recognition est supportée
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      setError("La reconnaissance vocale n'est pas supportée dans ce navigateur");
      return;
    }

    // Vérifier les permissions microphone
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' }).then((result) => {
        if (result.state === 'denied') {
          setError("Permission microphone refusée. Veuillez autoriser l'accès au microphone.");
          setIsSupported(false);
        }
      }).catch(() => {
        // Permission API non supportée, continuer
      });
    }

    // Initialiser la reconnaissance vocale
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    try {
      recognitionRef.current = new SpeechRecognition();
    } catch {
      setIsSupported(false);
      setError("Impossible d'initialiser la reconnaissance vocale");
      return;
    }

    const recognition = recognitionRef.current;

    // Configuration
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'fr-FR'; // Langue française

    // Gestionnaires d'événements
    recognition.onstart = () => {
      console.log('Reconnaissance vocale démarrée');
      setIsListening(true);
      setError("");
    };

    recognition.onresult = (event) => {
      console.log('Résultat de reconnaissance:', event);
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

      const currentTranscript = finalTranscript || interimTranscript;
      console.log('Transcript:', currentTranscript);
      setTranscript(currentTranscript);

      if (finalTranscript) {
        console.log('Résultat final:', finalTranscript);
        const processedText = finalTranscript.trim().toLowerCase();

        // Analyser le texte pour détecter les mots-clés
        if (processedText.includes('titre') || processedText.includes('title')) {
          // Extraire le contenu après "titre"
          const titleMatch = processedText.match(/(?:titre|title)\s+(.+)/);
          if (titleMatch && titleMatch[1]) {
            const titleContent = titleMatch[1].trim();
            console.log('Titre détecté:', titleContent);
            if (onTitleResult) {
              onTitleResult(titleContent);
            } else if (onResult) {
              onResult(titleContent);
            }
          }
        } else if (processedText.includes('description') || processedText.includes('desc')) {
          // Extraire le contenu après "description"
          const descMatch = processedText.match(/(?:description|desc|descriptif)\s+(.+)/);
          if (descMatch && descMatch[1]) {
            const descContent = descMatch[1].trim();
            console.log('Description détectée:', descContent);
            if (onDescriptionResult) {
              onDescriptionResult(descContent);
            } else if (onResult) {
              onResult(descContent);
            }
          }
        } else {
          // Texte normal, utiliser le callback par défaut
          if (onResult) {
            onResult(finalTranscript.trim());
          }
        }

        setIsListening(false);
        recognition.stop();
      }
    };

    recognition.onerror = (event) => {
      console.error('Erreur de reconnaissance:', event.error, event);
      let errorMessage = "Erreur de reconnaissance vocale";

      switch (event.error) {
        case 'no-speech':
          errorMessage = "Aucune parole détectée. Essayez de parler plus fort.";
          break;
        case 'audio-capture':
          errorMessage = "Problème d'accès au microphone.";
          break;
        case 'not-allowed':
          errorMessage = "Permission microphone refusée.";
          break;
        case 'network':
          errorMessage = "Erreur réseau lors de la reconnaissance.";
          break;
        case 'service-not-allowed':
          errorMessage = "Service de reconnaissance non autorisé.";
          break;
        default:
          errorMessage = `Erreur: ${event.error}`;
      }

      setError(errorMessage);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('Reconnaissance vocale terminée');
      setIsListening(false);
    };

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [onResult, onTitleResult, onDescriptionResult]);

  const startListening = async () => {
    if (!recognitionRef.current || isListening) return;

    setError("");
    setTranscript("");
    setIsInitializing(true);

    try {
      // Demander l'accès au microphone d'abord
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Arrêter immédiatement le stream, on n'en a pas besoin pour la reconnaissance
      stream.getTracks().forEach(track => track.stop());

      // Démarrer la reconnaissance vocale
      recognitionRef.current.start();
    } catch (err) {
      console.error('Erreur accès microphone:', err);
      setIsInitializing(false);
      if (err.name === 'NotAllowedError') {
        setError("Permission microphone refusée. Cliquez sur l'icône du microphone dans la barre d'adresse pour autoriser.");
      } else if (err.name === 'NotFoundError') {
        setError("Aucun microphone détecté sur cet appareil.");
      } else {
        setError("Erreur d'accès au microphone. Vérifiez vos permissions.");
      }
    } finally {
      setIsInitializing(false);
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
            title={isInitializing ? "Initialisation..." : isListening ? "Arrêter l'écoute" : "Commencer à parler"}
          >
            {isInitializing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : isListening ? (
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
