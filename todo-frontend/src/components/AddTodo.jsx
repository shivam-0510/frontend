import React, { useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { motion } from "framer-motion";

const AddTodo = ({ refreshTodos }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    dueDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_BASE = process.env.REACT_APP_TODO_SERVICE || "http://localhost:8082";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      setLoading(true);
      setError("");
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
      refreshTodos();
    } catch (err) {
      console.error("Error creating todo:", err);
      setError("Failed to create todo. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleAdd}
      className="bg-white shadow-md rounded-lg mb-6 border border-gray-200 overflow-hidden"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="px-6 pt-6 pb-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Create New Todo</h3>

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-2 mb-4 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="flex flex-col border-t border-gray-200">
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-0 text-gray-800 placeholder-gray-400 rounded-t-lg"
        />

        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          className="w-full px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-0 text-gray-800 placeholder-gray-400 resize-none"
        />

        <div className="flex flex-col sm:flex-row">
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="flex-1 px-4 py-3 bg-white border-b sm:border-b-0 sm:border-r border-gray-200 focus:outline-none focus:ring-0 text-gray-800"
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
            className="flex-1 px-4 py-3 bg-white border-b border-gray-200 focus:outline-none focus:ring-0 text-gray-800 rounded-b-lg sm:rounded-b-none sm:rounded-r-lg"
          />
        </div>

      </div>

      <div className="px-6 pb-6 pt-4 border-t border-gray-200">
        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white font-medium py-3 rounded-md transition-colors duration-200 ${
            loading
              ? "bg-purple-300 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700"
          }`}
        >
          {loading ? "Creating..." : "Create Todo"}
        </button>
      </div>
    </motion.form>
  );
};

export default AddTodo;
