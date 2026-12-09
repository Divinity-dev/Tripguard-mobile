export const getSafetyStatus = (booking) => {
  const contact = booking?.safetyContact || {};
  const notifications = booking?.safetyNotifications || {};
  const hasContact = Boolean(contact.email || contact.phone);

  if (!hasContact) return "attention";
  if (["completed", "checked-out"].includes(booking?.bookingStatus) && notifications.checkOutNotificationSent) return "completed";
  if (booking?.bookingStatus === "checked-in" && !notifications.checkInNotificationSent) return "issue";
  if (booking?.bookingStatus === "checked-out" && !notifications.checkOutNotificationSent) return "issue";
  if (booking?.bookingStatus === "checked-in" && notifications.checkInNotificationSent) return "active";
  if (booking?.bookingStatus === "confirmed" && notifications.checkInNotificationSent) return "protected";
  if (booking?.bookingStatus === "confirmed" || booking?.bookingStatus === "pending") return "protected";
  return "attention";
};

export const getSafetyStatusLabel = (status) => ({
  protected: "Protected",
  active: "Active",
  attention: "Needs attention",
  issue: "Notification issue",
  completed: "Completed",
}[status] || "Not protected");

export const getSafetyNotificationLabel = (booking) => {
  const notifications = booking?.safetyNotifications || {};
  if (notifications.checkOutNotificationSent) return "Check-out notification delivered";
  if (notifications.checkInNotificationSent) return "Check-in notification delivered";
  if (booking?.bookingStatus === "checked-in" || booking?.bookingStatus === "checked-out") return "Notification requires attention";
  return "Awaiting check-in";
};

export const getNigeriaDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));