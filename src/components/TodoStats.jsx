  import { useContext } from "react";
import { TodoContext } from "../context/TodoProvider";
import { Archive } from "lucide-react";

export default function TodoStats() {
  const { todos } = useContext(TodoContext);
  const activeCount = todos.filter((t) => !t.completed && !t.archived).length;
  const completedCount = todos.filter((t) => t.completed && !t.archived).length;
  const archivedCount = todos.filter((t) => t.archived).length;

  return (
    <div className="bg-white/10 rounded-xl p-4 mb-4">
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="text-white">
          <div className="text-2xl font-bold text-blue-300">{activeCount}</div>
          <div className="text-sm text-white/80">Actives</div>
        </div>
        <div className="text-white">
          <div className="text-2xl font-bold text-green-300">{completedCount}</div>
          <div className="text-sm text-white/80">Terminées</div>
        </div>
        <div className="text-white">
          <div className="text-2xl font-bold text-yellow-300 flex items-center justify-center gap-1">
            <Archive size={16} />
            {archivedCount}
          </div>
          <div className="text-sm text-white/80">Archivées</div>
        </div>
      </div>
      <div className="text-center text-white/80 mt-2">
        {activeCount} tâche{activeCount > 1 ? "s" : ""} restante
        {activeCount > 1 ? "s" : ""}
      </div>
    </div>
  );
}
