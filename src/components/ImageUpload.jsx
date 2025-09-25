import { useState, useContext } from "react";
import { TodoContext } from "../context/TodoProvider";
import { Upload, X, Image as ImageIcon } from "lucide-react";

export default function ImageUpload({ taskId, currentImageUrl, onClose }) {
  const { uploadImage } = useContext(TodoContext);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        if (window.addGlobalNotification) {
          window.addGlobalNotification('Veuillez sélectionner un fichier image valide', 'error');
        }
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        if (window.addGlobalNotification) {
          window.addGlobalNotification('La taille du fichier ne doit pas dépasser 5MB', 'error');
        }
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
      setIsExpanded(true);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    try {
      const result = await uploadImage(taskId, selectedFile);

      if (result.success) {
        if (window.addGlobalNotification) {
          window.addGlobalNotification("Image uploadée avec succès !", 'success');
        }
        onClose();
        setIsExpanded(false);
      } else {
        console.error('Upload error:', result.error);
        if (window.addGlobalNotification) {
          window.addGlobalNotification(`Erreur : ${result.error || 'Erreur inconnue'}`, 'error');
        }
      }
    } catch (error) {
      console.error('Upload exception:', error);
      if (window.addGlobalNotification) {
        window.addGlobalNotification(`Erreur lors de l'upload: ${error.message || 'Erreur de connexion'}`, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreview(null);
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setPreview(currentImageUrl || null);
    setIsExpanded(false);
  };

  return (
    <div className="mt-3 border-t border-slate-600/50 pt-3">
      {!isExpanded ? (
        <div className="flex items-center justify-center">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id={`image-upload-${taskId}`}
          />
          <label
            htmlFor={`image-upload-${taskId}`}
            className="flex items-center gap-2 px-3 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white rounded-lg transition-all duration-200 cursor-pointer text-sm"
          >
            <Upload size={16} />
            {currentImageUrl ? "Changer l'image" : "Ajouter une image"}
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Aperçu de l'image */}
          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Aperçu"
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Sélecteur de fichier */}
          {!selectedFile && (
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id={`image-upload-expanded-${taskId}`}
              />
              <label
                htmlFor={`image-upload-expanded-${taskId}`}
                className="flex flex-col items-center justify-center cursor-pointer"
              >
                <Upload size={24} className="text-slate-400 mb-1" />
                <span className="text-xs text-slate-400">
                  Sélectionner une image
                </span>
              </label>
            </div>
          )}

          {/* Boutons d'action */}
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="flex-1 px-3 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition-colors text-sm"
            >
              Annuler
            </button>
            {selectedFile && (
              <button
                onClick={handleUpload}
                disabled={loading}
                className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
              >
                {loading ? (
                  <>
                    <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
                    Upload...
                  </>
                ) : (
                  <>
                    <ImageIcon size={14} />
                    Uploader
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
