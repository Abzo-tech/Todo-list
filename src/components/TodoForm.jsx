import { useState, useContext, useEffect } from "react";
import { TodoContext } from "../context/TodoProvider";
import { PlusCircle, Save } from "lucide-react";

export default function TodoForm() {
  const { addTodo, editingTodo, setEditingTodo, updateTodo } = useContext(TodoContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingTodo) {
      setTitle(editingTodo.title);
      setDescription(editingTodo.description);
    } else {
      setTitle("");
      setDescription("");
    }
  }, [editingTodo]);

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (editingTodo) {
        // CORRECTION : Utiliser la description actuelle au lieu de editingTodo.completed
        await updateTodo(editingTodo.id, capitalize(title), capitalize(description));
        setEditingTodo(null);
      } else {
        // Créer une nouvelle tâche
        await addTodo(capitalize(title), capitalize(description || ""));
      }

      setTitle("");
      setDescription("");
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titre de la tâche"
        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary font-semibold text-gray-800"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optionnel)"
        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-secondary text-gray-600"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg text-white font-semibold transition ${
          editingTodo
            ? "bg-accent hover:bg-green-600"
            : "bg-primary hover:bg-indigo-600"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : editingTodo ? (
          <Save size={20} />
        ) : (
          <PlusCircle size={20} />
        )}
        {isSubmitting
          ? "Sauvegarde..."
          : editingTodo
            ? "Sauvegarder"
            : "Ajouter"}
      </button>
    </form>
  );
}
