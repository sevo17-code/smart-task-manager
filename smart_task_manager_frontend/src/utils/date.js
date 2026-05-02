export function formatDate(value) {
  if (!value) {
    return "No due date";
  }
  try {
    const date = new Date(value);
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  } catch (error) {
    return "Invalid date";
  }
}

