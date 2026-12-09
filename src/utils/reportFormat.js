export const formatDay = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

export const formatMonth = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// [[date, tasks], ...] in date order; tasks arrive already sorted.
export const groupByDay = (tasks) => {
  const days = new Map();
  tasks.forEach((task) => {
    if (!days.has(task.date)) days.set(task.date, []);
    days.get(task.date).push(task);
  });
  return [...days.entries()];
};
