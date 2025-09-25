import { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, Loader2 } from "lucide-react";

export default function AudioRecorder({ onAudioRecorded, taskId, className = "" }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1;
          // Auto-stop after 30 seconds
          if (newTime >= 30) {
            // Stop recording immediately
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              mediaRecorderRef.current.stop();
              setIsRecording(false);
            }
            // Stop all tracks
            if (streamRef.current) {
              streamRef.current.getTracks().forEach(track => track.stop());
            }
            clearInterval(timerRef.current);
            return 30; // Don't go beyond 30
          }
          return newTime;
        });
      }, 1000);

    } catch (error) {
      console.error('Erreur lors de l\'accès au microphone:', error);
      // Afficher une notification d'erreur
      if (window.addGlobalNotification) {
        window.addGlobalNotification('Erreur d\'accès au microphone. Veuillez vérifier les permissions.', 'error');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const playAudio = () => {
    if (audioRef.current && audioUrl) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const uploadAudio = async () => {
    if (!audioBlob) return;

    if (taskId) {
      // Upload to specific task
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.wav');

        const response = await fetch(`/api/tasks/${taskId}/upload-audio`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        });

        if (response.ok) {
          const result = await response.json();
          onAudioRecorded(result.audioUrl);
          // Notification de succès sera gérée par le parent
        } else {
          throw new Error('Erreur lors de l\'upload');
        }
      } catch (error) {
        console.error('Erreur lors de l\'upload:', error);
        if (window.addGlobalNotification) {
          window.addGlobalNotification('Erreur lors de l\'enregistrement de l\'audio', 'error');
        }
      } finally {
        setIsUploading(false);
      }
    } else {
      // Just pass the blob to the callback
      onAudioRecorded(audioBlob);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const clearRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl("");
    setRecordingTime(0);
    setIsPlaying(false);
  };

  return (
    <div className={`bg-slate-700/30 rounded-xl p-4 border border-slate-600/50 ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200 ${
            isRecording
              ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
              : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
          title={isRecording ? "Arrêter l'enregistrement" : "Commencer l'enregistrement"}
        >
          {isRecording ? <Square size={20} /> : <Mic size={20} />}
        </button>

        {isRecording && (
          <div className="flex items-center gap-2 text-red-400">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="font-mono text-lg">{formatTime(recordingTime)}</span>
          </div>
        )}

        {audioUrl && !isRecording && (
          <div className="flex items-center gap-2">
            <button
              onClick={isPlaying ? pauseAudio : playAudio}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 hover:bg-green-600 text-white transition-colors"
              title={isPlaying ? "Pause" : "Lecture"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>

            <button
              onClick={uploadAudio}
              disabled={isUploading}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500 hover:bg-purple-600 text-white transition-colors disabled:opacity-50"
              title="Enregistrer l'audio"
            >
              {isUploading ? <Loader2 size={16} className="animate-spin" /> : "📤"}
            </button>

            <button
              onClick={clearRecording}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-500 hover:bg-gray-600 text-white transition-colors"
              title="Effacer l'enregistrement"
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="text-center text-blue-400 font-medium">
          🎤 Enregistrement en cours... Parlez maintenant
        </div>
      )}

      {audioUrl && !isRecording && (
        <div className="text-center text-green-400 font-medium">
          ✅ Enregistrement terminé - {formatTime(recordingTime)}
        </div>
      )}

      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        className="hidden"
      />
    </div>
  );
}
