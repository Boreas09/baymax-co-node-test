import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const priorityColors = {
  high: "bg-red-100 hover:bg-red-300",
  medium: "bg-yellow-100 hover:bg-yellow-300",
  low: "bg-green-100 hover:bg-green-300",
};

const SortableItem = ({ id, task }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`p-4 rounded-lg shadow-md transition-all duration-200 cursor-pointer hover:scale-105 hover:shadow-xl ${
        priorityColors[task.priority] || "bg-gray-200"
      }`}
    >
      <p className="font-semibold">{task.title}</p>
      <p className="text-sm text-gray-700">{task.description}</p>{" "}
      <p className="text-xs text-gray-600">
        Priority:{" "}
        <span className={`font-semibold ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </p>
      {/* Description instead of priority */}
      <p className="text-xs text-gray-600">
        Deadline:{" "}
        {new Date(task.dueDate).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>
    </div>
  );
};

export default SortableItem;
