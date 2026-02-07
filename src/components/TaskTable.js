import { format, parseISO, isPast, isToday } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-40" strokeWidth={1.5} />;
  return sortDir === "asc" ? (
    <ArrowUp className="h-3 w-3 ml-1" strokeWidth={1.5} />
  ) : (
    <ArrowDown className="h-3 w-3 ml-1" strokeWidth={1.5} />
  );
}

function formatDate(val) {
  if (!val) return "—";
  try {
    return format(parseISO(val), "MMM d, yyyy");
  } catch {
    return val;
  }
}

function DeadlineBadge({ deadline }) {
  if (!deadline) return <span className="text-slate-300">—</span>;
  try {
    const d = parseISO(deadline);
    const overdue = isPast(d) && !isToday(d);
    return (
      <span
        className={
          overdue
            ? "text-xs font-medium px-2 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C]"
            : "text-sm text-slate-700"
        }
      >
        {format(d, "MMM d, yyyy")}
      </span>
    );
  } catch {
    return <span className="text-sm text-slate-700">{deadline}</span>;
  }
}

export default function TaskTable({
  tasks,
  loading,
  onToggle,
  onEdit,
  onDelete,
  sortField,
  sortDir,
  onSort,
}) {
  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-400" data-testid="loading-state">
        Loading tasks...
      </div>
    );
  }

  if (tasks.length === 0) return null;

  return (
    <div className="task-table-wrapper border border-[#E5E7EB] rounded-md" data-testid="task-table">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-10" />
            <TableHead>
              <button
                onClick={() => onSort("title")}
                className="flex items-center text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
                data-testid="sort-title"
              >
                Title
                <SortIcon field="title" sortField={sortField} sortDir={sortDir} />
              </button>
            </TableHead>
            <TableHead className="hidden md:table-cell">
              <button
                onClick={() => onSort("taskDate")}
                className="flex items-center text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
                data-testid="sort-task-date"
              >
                Date
                <SortIcon field="taskDate" sortField={sortField} sortDir={sortDir} />
              </button>
            </TableHead>
            <TableHead>
              <button
                onClick={() => onSort("deadline")}
                className="flex items-center text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors"
                data-testid="sort-deadline"
              >
                Deadline
                <SortIcon field="deadline" sortField={sortField} sortDir={sortDir} />
              </button>
            </TableHead>
            <TableHead className="text-right">
              <button
                onClick={() => onSort("paymentAmount")}
                className="flex items-center justify-end text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-slate-600 transition-colors ml-auto"
                data-testid="sort-payment"
              >
                Amount
                <SortIcon field="paymentAmount" sortField={sortField} sortDir={sortDir} />
              </button>
            </TableHead>
            <TableHead className="text-center">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Paid
              </span>
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => (
            <TableRow
              key={task.id}
              data-testid={`task-row-${task.id}`}
              className={task.taskCompleted ? "opacity-50" : ""}
            >
              <TableCell>
                <Checkbox
                  data-testid={`task-completed-${task.id}`}
                  checked={task.taskCompleted}
                  onCheckedChange={(checked) =>
                    onToggle(task.id, "taskCompleted", !!checked)
                  }
                />
              </TableCell>
              <TableCell>
                <div>
                  <span
                    className={`text-sm font-medium ${
                      task.taskCompleted ? "line-through text-slate-400" : "text-slate-900"
                    }`}
                  >
                    {task.title}
                  </span>
                  {task.description && (
                    <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">
                      {task.description}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell text-sm text-slate-500">
                {formatDate(task.taskDate)}
              </TableCell>
              <TableCell>
                <DeadlineBadge deadline={task.deadline} />
              </TableCell>
              <TableCell className="text-right text-sm font-medium tabular-nums text-slate-700">
                {task.paymentAmount > 0
                  ? `$${Number(task.paymentAmount).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}`
                  : "—"}
              </TableCell>
              <TableCell className="text-center">
                {task.paymentAmount > 0 ? (
                  <Checkbox
                    data-testid={`task-paid-${task.id}`}
                    checked={task.paymentReceived}
                    onCheckedChange={(checked) =>
                      onToggle(task.id, "paymentReceived", !!checked)
                    }
                  />
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      data-testid={`task-actions-${task.id}`}
                    >
                      <MoreHorizontal className="h-4 w-4" strokeWidth={1.5} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-36">
                    <DropdownMenuItem
                      onClick={() => onEdit(task)}
                      data-testid={`task-edit-${task.id}`}
                      className="text-sm cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 mr-2" strokeWidth={1.5} />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(task.id)}
                      data-testid={`task-delete-${task.id}`}
                      className="text-sm text-red-600 cursor-pointer focus:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-2" strokeWidth={1.5} />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
