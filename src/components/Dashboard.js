import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import TaskForm from "@/components/TaskForm";
import TaskTable from "@/components/TaskTable";
import EditTaskDialog from "@/components/EditTaskDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogOut, Download, Search, ListFilter } from "lucide-react";

export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterIncomplete, setFilterIncomplete] = useState(false);
  const [filterUnpaid, setFilterUnpaid] = useState(false);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  const fetchTasks = useCallback(async () => {
    try {
      const res = await api.getTasks();
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      }
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggle = async (taskId, field, value) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, [field]: value } : t))
    );
    try {
      await api.toggleTask(taskId, field, value);
    } catch {
      toast.error("Failed to update");
      fetchTasks();
    }
  };

  const handleDelete = async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await api.deleteTask(taskId);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete");
      fetchTasks();
    }
  };

  const handleEdit = (task) => setEditingTask(task);

  const handleEditSave = async (taskId, data) => {
    try {
      const res = await api.updateTask(taskId, data);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data : t)));
      setEditingTask(null);
      toast.success("Task updated");
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  // Filter and sort
  const filteredTasks = tasks
    .filter((t) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !(t.description || "").toLowerCase().includes(q)
        )
          return false;
      }
      if (filterIncomplete && t.taskCompleted) return false;
      if (filterUnpaid && t.paymentReceived) return false;
      return true;
    })
    .sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === "paymentAmount") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      }
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const exportCSV = () => {
    const headers = [
      "Title",
      "Task Date",
      "Deadline",
      "Description",
      "Payment Amount",
      "Payment Received",
      "Task Completed",
    ];
    const rows = filteredTasks.map((t) => [
      `"${(t.title || "").replace(/"/g, '""')}"`,
      t.taskDate,
      t.deadline || "",
      `"${(t.description || "").replace(/"/g, '""')}"`,
      t.paymentAmount,
      t.paymentReceived ? "Yes" : "No",
      t.taskCompleted ? "Yes" : "No",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taskflow-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported CSV");
  };

  return (
    <div className="min-h-screen bg-white" data-testid="dashboard">
      {/* Header */}
      <header className="border-b border-[#E5E7EB] bg-white sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 md:px-12 flex items-center justify-between h-14">
          <h1 className="text-xl font-bold tracking-tight" data-testid="app-logo">
            TaskFlow
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 hidden sm:block" data-testid="user-name">
              {user?.name}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              data-testid="logout-button"
              className="text-slate-500 hover:text-slate-900"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-12 py-10">
        {/* Task Form Section */}
        <section className="mb-10">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mb-6">
            New Task
          </h2>
          <TaskForm onTaskCreated={handleTaskCreated} />
        </section>

        {/* Toolbar */}
        <section className="mb-6">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" strokeWidth={1.5} />
                <Input
                  data-testid="search-input"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 w-56 text-sm"
                />
              </div>
              <Button
                variant={filterIncomplete ? "default" : "outline"}
                size="sm"
                data-testid="filter-incomplete-button"
                onClick={() => setFilterIncomplete(!filterIncomplete)}
                className="h-9 text-sm gap-1.5"
              >
                <ListFilter className="h-3.5 w-3.5" strokeWidth={1.5} />
                Incomplete
              </Button>
              <Button
                variant={filterUnpaid ? "default" : "outline"}
                size="sm"
                data-testid="filter-unpaid-button"
                onClick={() => setFilterUnpaid(!filterUnpaid)}
                className="h-9 text-sm gap-1.5"
              >
                <ListFilter className="h-3.5 w-3.5" strokeWidth={1.5} />
                Unpaid
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={exportCSV}
              data-testid="export-csv-button"
              className="h-9 text-sm gap-1.5"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              Export CSV
            </Button>
          </div>
        </section>

        {/* Task Table */}
        <section>
          <TaskTable
            tasks={filteredTasks}
            loading={loading}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
            sortField={sortField}
            sortDir={sortDir}
            onSort={handleSort}
          />
          {!loading && filteredTasks.length === 0 && (
            <div className="text-center py-16" data-testid="empty-state">
              <p className="text-slate-400 text-sm">
                {tasks.length === 0
                  ? "No tasks yet. Create your first task above."
                  : "No tasks match your filters."}
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Edit Dialog */}
      <EditTaskDialog
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
        onSave={handleEditSave}
      />
    </div>
  );
}
