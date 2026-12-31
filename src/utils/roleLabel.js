// "marketing_employee" -> "Marketing Employee", "hr" -> "HR".
export const getRoleLabel = (role = "") =>
  role === "hr"
    ? "HR"
    : role
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
