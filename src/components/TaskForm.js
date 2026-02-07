import { useState } from "react";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import DatePickerField from "@/components/DatePickerField";
import { Plus } from "lucide-react";

const today = format(new Date(), "yyyy-MM-dd");

export default function TaskForm({ onTaskCreated }) {
  const [form, setForm] = useState({
    title: "",
    taskDate: today,
    deadline: "",
    description: "",
    paymentAmount: "",
    paymentReceived: false,
  });
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.createTask({
        ...form,
        paymentAmount: parseFloat(form.paymentAmount) || 0,
      });
      onTaskCreated(res.data);
      setForm({
        title: "",
        taskDate: today,
        deadline: "",
        description: "",
        paymentAmount: "",
        paymentReceived: false,
      });
      setExpanded(false);
      toast.success("Task created");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="task-form" className="space-y-4">
      {/* Compact row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            data-testid="task-title-input"
            placeholder="What needs to be done?"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="h-10 text-sm"
          />
        </div>
        <DatePickerField
          data-testid="task-date-picker"
          value={form.taskDate}
          onChange={(val) => setForm({ ...form, taskDate: val })}
          placeholder="Task date"
        />
        <DatePickerField
          data-testid="task-deadline-picker"
          value={form.deadline}
          onChange={(val) => setForm({ ...form, deadline: val })}
          placeholder="Deadline"
        />
        <div className="w-full sm:w-32">
          <Input
            data-testid="task-payment-input"
            type="number"
            placeholder="Amount"
            value={form.paymentAmount}
            onChange={(e) => setForm({ ...form, paymentAmount: e.target.value })}
            className="h-10 text-sm"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      {/* Expand for more fields */}
      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
          data-testid="expand-form-button"
        >
          + Add description & more options
        </button>
      )}

      {expanded && (
        <div className="space-y-3 pt-1">
          <div>
            <Label className="text-sm font-medium text-slate-600 mb-1.5 block">
              Description
            </Label>
            <Textarea
              data-testid="task-description-input"
              placeholder="Add task details..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="text-sm resize-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="paymentReceivedCreate"
              data-testid="task-payment-received-checkbox"
              checked={form.paymentReceived}
              onCheckedChange={(checked) =>
                setForm({ ...form, paymentReceived: !!checked })
              }
            />
            <Label htmlFor="paymentReceivedCreate" className="text-sm text-slate-600 cursor-pointer">
              Payment received
            </Label>
          </div>
        </div>
      )}

      <Button
        type="submit"
        data-testid="task-submit-button"
        disabled={loading}
        className="h-9 px-5 bg-[#171717] text-white hover:bg-[#262626] rounded-md text-sm font-medium gap-1.5"
      >
        <Plus className="h-4 w-4" strokeWidth={1.5} />
        {loading ? "Adding..." : "Add Task"}
      </Button>
    </form>
  );
}
