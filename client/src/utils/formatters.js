export const formatDate = (date) => {
  if (!date) {
    return "No date";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(date));
};

export const toDateInputValue = (date) => {
  if (!date) {
    return "";
  }

  return new Date(date).toISOString().slice(0, 10);
};

export const dateInputToIso = (date) => {
  if (!date) {
    return "";
  }

  return new Date(`${date}T12:00:00`).toISOString();
};

export const isOverdue = (task) =>
  task?.status !== "DONE" && task?.dueDate && new Date(task.dueDate) < new Date();

export const statusLabel = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done"
};
