import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import "./TodoList.css";

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingTodo, setEditingTodo] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const API_BASE = process.env.REACT_APP_TODO_SERVICE || "http://localhost:8082";

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const response = await axiosInstance.get(`${API_BASE}/todos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTodos(response.data);
    } catch (err) {
      setError("Failed to load todos. Please try again.");
      toast.error("Failed to load todos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this todo?")) return;
    
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.delete(`${API_BASE}/todos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTodos(todos.filter((t) => t.id !== id));
      toast.success("Todo deleted successfully!");
    } catch (err) {
      toast.error("Failed to delete todo. Please try again.");
    }
  };

  const handleEdit = (todo) => {
    setEditingTodo({ ...todo });
    setShowAddForm(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingTodo.title.trim()) {
      toast.warning("Please enter a title for the todo.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axiosInstance.put(
        `${API_BASE}/todos/${editingTodo.id}`,
        editingTodo,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setEditingTodo(null);
      toast.success("Todo updated successfully!");
      fetchTodos();
    } catch (err) {
      toast.error("Failed to update todo. Please try again.");
    }
  };

  const handleCancelEdit = () => {
    setEditingTodo(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toUpperCase()) {
      case "HIGH":
        return "bg-red-100 text-red-800 border-red-200";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "LOW":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Your Todos</h1>
        <p className="text-gray-600">Create, update, and organize your tasks</p>
      </div>

      {/* Add Todo Button */}
      {!showAddForm && !editingTodo && (
        <motion.button
          onClick={() => setShowAddForm(true)}
          className="w-full mb-6 bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-lg shadow-md transition-colors duration-200 flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Todo
        </motion.button>
      )}

      {/* Add Todo Form */}
      <AnimatePresence>
        {showAddForm && !editingTodo && (
          <AddTodoForm
            onSuccess={() => {
              setShowAddForm(false);
              fetchTodos();
            }}
            onCancel={() => setShowAddForm(false)}
          />
        )}
      </AnimatePresence>

      {/* Edit Todo Form */}
      <AnimatePresence>
        {editingTodo && (
          <EditTodoForm
            todo={editingTodo}
            onUpdate={handleUpdate}
            onCancel={handleCancelEdit}
            onChange={(field, value) =>
              setEditingTodo({ ...editingTodo, [field]: value })
            }
          />
        )}
      </AnimatePresence>

      {/* Todo List */}
      <div className="mt-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading todos...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={fetchTodos}
              className="mt-3 text-red-600 hover:text-red-800 underline"
            >
              Try again
            </button>
          </div>
        ) : todos.length === 0 ? (
          <div className="bg-white border border-purple-100 rounded-lg p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">No todos yet</h3>
            <p className="mt-2 text-gray-500">Get started by creating a new todo.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {todos.map((todo, index) => (
              <motion.div
                key={todo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-purple-100 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        {todo.title}
                      </h3>
                      {todo.description && (
                        <p className="text-gray-600 text-sm mb-3">{todo.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(
                          todo.priority
                        )}`}
                      >
                        {todo.priority || "MEDIUM"}
                      </span>
                      <span className="text-sm text-gray-500 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatDate(todo.dueDate)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleEdit(todo)}
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(todo.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Add Todo Form Component
const AddTodoForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    dueDate: "",
  });
  const [loading, setLoading] = useState(false);
  const API_BASE = process.env.REACT_APP_TODO_SERVICE || "http://localhost:8082";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.warning("Please enter a title for the todo.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      await axiosInstance.post(`${API_BASE}/todos`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFormData({
        title: "",
        description: "",
        priority: "MEDIUM",
        dueDate: "",
      });
      toast.success("Todo created successfully!");
      onSuccess();
    } catch (err) {
      toast.error("Failed to create todo. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white border border-purple-100 rounded-lg shadow-md mb-6 overflow-hidden"
    >
      <div className="px-6 pt-6 pb-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Create New Todo</h3>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex flex-col border-t border-gray-200">
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 placeholder-gray-400"
          />

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 placeholder-gray-400 resize-none"
          />

          <div className="flex flex-col sm:flex-row">
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="flex-1 px-4 py-3 bg-white border-b sm:border-b-0 sm:border-r border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="flex-1 px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800"
            />
          </div>
        </div>

        <div className="px-6 pb-6 pt-4 border-t border-gray-200 flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-md transition-colors duration-200 disabled:bg-purple-300 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Todo"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 rounded-md transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
};

// Edit Todo Form Component
const EditTodoForm = ({ todo, onUpdate, onCancel, onChange }) => {
  const handleChange = (e) => {
    onChange(e.target.name, e.target.value);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white border border-purple-100 rounded-lg shadow-md mb-6 overflow-hidden"
    >
      <div className="px-6 pt-6 pb-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Edit Todo</h3>
      </div>

      <form onSubmit={onUpdate}>
        <div className="flex flex-col border-t border-gray-200">
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={todo.title || ""}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 placeholder-gray-400"
          />

          <textarea
            name="description"
            placeholder="Description"
            value={todo.description || ""}
            onChange={handleChange}
            rows="3"
            className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800 placeholder-gray-400 resize-none"
          />

          <div className="flex flex-col sm:flex-row">
            <select
              name="priority"
              value={todo.priority || "MEDIUM"}
              onChange={handleChange}
              className="flex-1 px-4 py-3 bg-white border-b sm:border-b-0 sm:border-r border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <input
              type="date"
              name="dueDate"
              value={todo.dueDate ? todo.dueDate.split("T")[0] : ""}
              onChange={handleChange}
              className="flex-1 px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-800"
            />
          </div>
        </div>

        <div className="px-6 pb-6 pt-4 border-t border-gray-200 flex gap-3">
          <button
            type="submit"
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-md transition-colors duration-200"
          >
            Update Todo
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 rounded-md transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default TodoList;
