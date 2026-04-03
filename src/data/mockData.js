
const TODAY = new Date().toISOString().split("T")[0];

export const initialData = {
  currentUser: {
    id: "u1",
    name: "Sarah",
    role: "manager",
    permissions: [
      "appt.read", "appt.move", "appt.create", "appt.update", "appt.delete",
      "staff.read", "staff.manage", "settings.edit", "reports.view"
    ],
  },
  users: [
    {
      id: "u1",
      name: "Sarah",
      role: "manager",
      permissions: [
        "appt.read", "appt.move", "appt.create", "appt.update", "appt.delete",
        "staff.read", "staff.manage", "settings.edit", "reports.view"
      ],
    },
    {
      id: "u2",
      name: "Ravi",
      role: "admin",
      permissions: [
        "appt.read", "appt.move", "appt.create", "appt.update", "appt.delete",
        "staff.read", "staff.manage", "settings.edit", "reports.view"
      ],
    },
    {
      id: "u3",
      name: "John",
      role: "staff",
      permissions: ["appt.read", "staff.read"],
    },
  ],
  config: {
    shopOpenTime: "09:00",
    shopCloseTime: "19:00",
    slotInterval: 30,
  },
  stylists: [
    { id: "s1", name: "John Doe",     color: "#FF5733", specialty: "Hair Color" },
    { id: "s2", name: "Jane Smith",   color: "#33C3FF", specialty: "Cuts & Style" },
    { id: "s3", name: "Priya Sharma", color: "#A855F7", specialty: "Bridal" },
    { id: "s4", name: "Carlos R.",    color: "#F59E0B", specialty: "Beard & Grooming" },
  ],
  appointments: [
    {
      id: "a1",
      stylistId: "s1",
      clientName: "Alice Johnson",
      service: "Hair Color",
      start: `${TODAY}T09:00:00`,
      end:   `${TODAY}T10:30:00`,
      status: "confirmed",
      notes: "Full highlights",
    },
    {
      id: "a2",
      stylistId: "s2",
      clientName: "Bob Williams",
      service: "Haircut",
      start: `${TODAY}T10:30:00`,
      end:   `${TODAY}T11:00:00`,
      status: "pending",
      notes: "",
    },
    {
      id: "a3",
      stylistId: "s3",
      clientName: "Carol Davis",
      service: "Bridal Package",
      start: `${TODAY}T11:00:00`,
      end:   `${TODAY}T13:00:00`,
      status: "confirmed",
      notes: "Wedding on Saturday",
    },
    {
      id: "a4",
      stylistId: "s4",
      clientName: "David Lee",
      service: "Beard Trim",
      start: `${TODAY}T09:30:00`,
      end:   `${TODAY}T10:00:00`,
      status: "confirmed",
      notes: "",
    },
    {
      id: "a5",
      stylistId: "s1",
      clientName: "Emma Wilson",
      service: "Highlights",
      start: `${TODAY}T11:30:00`,
      end:   `${TODAY}T13:00:00`,
      status: "pending",
      notes: "First time client",
    },
    {
      id: "a6",
      stylistId: "s2",
      clientName: "Frank Miller",
      service: "Styling",
      start: `${TODAY}T14:00:00`,
      end:   `${TODAY}T15:00:00`,
      status: "confirmed",
      notes: "",
    },
  ],
};
