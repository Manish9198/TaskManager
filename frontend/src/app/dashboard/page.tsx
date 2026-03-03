'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import TaskForm from '@/components/TaskForm';
import Pagination from '@/components/Pagination';
import SearchFilter from '@/components/SearchFilter';
import api from '@/lib/axios';
import { Task, TaskStatus, TasksResponse, CreateTaskPayload, UpdateTaskPayload, Pagination as PaginationType } from '@/types/task';

const PAGE_LIMIT = 9;

export default function DashboardPage() {
  useAuth(true);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 0, hasNextPage: false, hasPreviousPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Use a ref to track previous filter values to reset page only when they actually change
  const prevFilters = useRef({ statusFilter, searchQuery });

  // Reset to page 1 only when filters actually change (not on mount)
  useEffect(() => {
    const prev = prevFilters.current;
    if (prev.statusFilter !== statusFilter || prev.searchQuery !== searchQuery) {
      prevFilters.current = { statusFilter, searchQuery };
      setCurrentPage(1);
    }
  }, [statusFilter, searchQuery]);

  const fetchTasks = useCallback(async (page: number, status: TaskStatus | '', search: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: PAGE_LIMIT.toString() });
      if (status) params.set('status', status);
      if (search) params.set('search', search);

      const res = await api.get<{ success: boolean; data: TasksResponse }>(`/tasks?${params}`);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      toast.error(error.response?.data?.message || 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks(currentPage, statusFilter, searchQuery);
  }, [fetchTasks, currentPage, statusFilter, searchQuery]);

  const handleCreateTask = async (data: CreateTaskPayload | UpdateTaskPayload) => {
    setIsFormLoading(true);
    try {
      await api.post('/tasks', data);
      toast.success('Task created!');
      setShowForm(false);
      fetchTasks(currentPage, statusFilter, searchQuery);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      toast.error(error.response?.data?.message || 'Failed to create task');
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleUpdateTask = async (data: CreateTaskPayload | UpdateTaskPayload) => {
    if (!editingTask) return;
    setIsFormLoading(true);
    try {
      await api.patch(`/tasks/${editingTask.id}`, data);
      toast.success('Task updated!');
      setEditingTask(null);
      setShowForm(false);
      fetchTasks(currentPage, statusFilter, searchQuery);
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      toast.error(error.response?.data?.message || 'Failed to update task');
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleToggleTask = async (id: string) => {
    try {
      const res = await api.patch(`/tasks/${id}/toggle`);
      const updatedTask = res.data.data.task as Task;
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
      toast.success(`Task marked as ${updatedTask.status.toLowerCase()}`);
    } catch {
      toast.error('Failed to update task status');
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      fetchTasks(currentPage, statusFilter, searchQuery);
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
            <p className="text-gray-500 mt-1 text-sm">
              {pagination.total} tasks total · {pendingCount} pending · {completedCount} completed
            </p>
          </div>
          <button
            onClick={() => { setEditingTask(null); setShowForm(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors text-sm shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <SearchFilter
            onSearch={setSearchQuery}
            onFilter={setStatusFilter}
            currentStatus={statusFilter}
            currentSearch={searchQuery}
          />
        </div>

        {/* Tasks Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border-2 border-gray-100 p-5 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-gray-200 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                    <div className="h-3 bg-gray-100 rounded w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-700">No tasks found</h3>
            <p className="text-gray-400 mt-1 text-sm">
              {searchQuery || statusFilter
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </p>
            {!searchQuery && !statusFilter && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Task
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>

            <div className="mt-6">
              <Pagination
                pagination={pagination}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </main>

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onClose={handleCloseForm}
          isLoading={isFormLoading}
        />
      )}
    </div>
  );
}
