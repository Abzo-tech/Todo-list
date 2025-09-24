import { useContext } from "react";
import { TodoContext } from "../context/TodoContext";

export default function TodoFilter() {
  const { filter, setFilter } = useContext(TodoContext);

  const btnClass = (value) =>
    `px-3 py-1 rounded-lg ${
      filter === value
        ? "bg-indigo-500 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
    }`;

  return (
    <div className="flex justify-center gap-2 mb-4">
      <button className={btnClass("all")} onClick={() => setFilter("all")}>
        Toutes
      </button>
      <button
        className={btnClass("active")}
        onClick={() => setFilter("active")}
      >
        Actives
      </button>
      <button
        className={btnClass("completed")}
        onClick={() => setFilter("completed")}
      >
        Terminées
      </button>
    </div>
  );
}
