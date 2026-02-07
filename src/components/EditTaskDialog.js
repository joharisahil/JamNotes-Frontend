import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import DatePickerField from "@/components/DatePickerField";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function EditTaskDialog({ task, open, onOpenChange, onSave }) {
  const [form, setForm] = useState({
    title: "",
    taskDate: "",
    deadline: "",
    description: "",
    paymentAmount: "",
    paymentReceived: false,
    taskCompleted: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        taskDate: task.taskDate || "",
        deadline: task.deadline || "",
        description: task.description || "",
        paymentAmount: task.paymentAmount || "",
        paymentReceived: task.paymentReceived || false,
        taskCompleted: task.taskCompleted || false,
      });
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    await onSave(task.id, {
      ...form,
      paymentAmount: parseFloat(form.paymentAmount) || 0,
    });
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="edit-task-dialog">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Edit Task</DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Update the task details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Title</Label>
            <Input
              data-testid="edit-title-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Task Date</Label>
              <DatePickerField
                data-testid="edit-task-date-picker"
                value={form.taskDate}
                onChange={(val) => setForm({ ...form, taskDate: val })}
                placeholder="Task date"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Deadline</Label>
              <DatePickerField
                data-testid="edit-deadline-picker"
                value={form.deadline}
                onChange={(val) => setForm({ ...form, deadline: val })}
                placeholder="Deadline"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Payment Amount</Label>
            <Input
              data-testid="edit-payment-input"
              type="number"
              value={form.paymentAmount}
              onChange={(e) => setForm({ ...form, paymentAmount: e.target.value })}
              className="h-10 text-sm"
              min="0"
              step="0.01"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Description</Label>
            <Textarea
              data-testid="edit-description-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="text-sm resize-none"
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="editPaymentReceived"
                data-testid="edit-payment-received-checkbox"
                checked={form.paymentReceived}
                onCheckedChange={(checked) =>
                  setForm({ ...form, paymentReceived: !!checked })
                }
              />
              <Label htmlFor="editPaymentReceived" className="text-sm text-slate-600 cursor-pointer">
                Payment received
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="editTaskCompleted"
                data-testid="edit-task-completed-checkbox"
                checked={form.taskCompleted}
                onCheckedChange={(checked) =>
                  setForm({ ...form, taskCompleted: !!checked })
                }
              />
              <Label htmlFor="editTaskCompleted" className="text-sm text-slate-600 cursor-pointer">
                Task completed
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 text-sm"
              data-testid="edit-cancel-button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-9 bg-[#171717] text-white hover:bg-[#262626] text-sm"
              data-testid="edit-save-button"
            >
              {loading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
