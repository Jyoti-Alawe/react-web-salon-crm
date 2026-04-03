# Salon CR — Salon Appointment Scheduler

A full-featured salon appointment management system built with **React**, **Redux Toolkit**, and **React DnD**. Supports role-based access control, drag-and-drop scheduling, overlap validation, and persistent localStorage storage.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [Roles & Permissions](#roles--permissions)
5. [Features](#features)
6. [Component Guide](#component-guide)
7. [State Management](#state-management)
8. [Overlap Validation](#overlap-validation)
9. [How to Run](#how-to-run)
10. [Known Constraints](#known-constraints)

---

## Project Overview

Salon CRM is a single-page React application designed for salon front desks. It lets admins and managers create, edit, delete, and drag-and-drop appointments on a visual day-view scheduler. Staff (stylists) can only view their schedule — they cannot modify anything.

---

## Tech Stack

| Layer          | Technology                          |
|----------------|--------------------------------------|
| UI Framework   | React 18                            |
| State          | Redux Toolkit (`@reduxjs/toolkit`)  |
| Drag & Drop    | React DnD (`react-dnd`) + HTML5 backend |
| Routing        | None — tab-based SPA                |
| Persistence    | `localStorage` (auto-save on change)|
| Unique IDs     | `uuid` (`v4`)                       |
| Styling        | Plain CSS (`App.css`) — custom dark theme |

---

## Folder Structure

```
salon-cr/
├── public/
│   └── index.html
├── src/
│   ├── App.js                  ← Root component, tab routing
│   ├── App.css                 ← Global dark theme styles
│   ├── index.js                ← ReactDOM entry point
│   │
│   ├── data/
│   │   └── mockData.js         ← Seed data: users, stylists, appointments, config
│   │
│   ├── store/
│   │   ├── index.js            ← configureStore
│   │   └── slices/
│   │       ├── authSlice.js        ← Current user, user list, switchUser
│   │       ├── appointmentsSlice.js← CRUD + moveAppointment + localStorage sync
│   │       └── stylistsSlice.js    ← Stylist CRUD + localStorage sync
│   │
│   ├── hooks/
│   │   ├── usePermission.js    ← usePermission(perm) hook + useAnyPermission
│   │   └── useScheduler.js     ← Time slot generation, slot↔ISO conversion utils
│   │
│   └── components/
│       ├── Layout/
│       │   └── Navbar.jsx          ← Top nav, tab switcher, user switcher dropdown
│       ├── PermissionGate/
│       │   └── PermissionGate.jsx  ← Renders children only if user has permission
│       ├── Scheduler/
│       │   ├── Scheduler.jsx       ← DndProvider wrapper, time header, row list
│       │   ├── StylistRow.jsx      ← Drop zone per stylist, renders appointment cards
│       │   ├── DraggableAppointment.jsx ← Drag source wrapper around AppointmentCard
│       │   ├── AppointmentsList.jsx     ← Table view: filter, search, edit, delete
│       │   └── StaffView.jsx            ← Staff management grid
│       ├── AppointmentCard/
│       │   └── AppointmentCard.jsx ← Compound card: Header, Details, Actions sub-components
│       └── Modals/
│           ├── AppointmentModal.jsx← Create / Edit form with full overlap validation
│           ├── ConfirmModal.jsx    ← Generic confirm/delete dialog
│           └── StylistModal.jsx    ← Add / Edit stylist form
```

---

## Roles & Permissions

The app has **3 roles**. Each role has a fixed set of permissions stored in `mockData.js`.

### Role Summary

| Role                    | Icon | Who They Are           |
|-------------------------|------|------------------------|
| **Manager** `manager`   | 👑   | Salon owner / manager  |
| **Admin** `admin`       | 📋   | Receptionist at front desk |
| **Staff** `staff`       | ✂️   | Stylist working in salon |

### Permission Matrix

| Permission      | Manager 👑 | Admin 📋 | Staff ✂️ |
|-----------------|:----------:|:--------:|:--------:|
| `appt.read`     | ✅          | ✅        | ✅        |
| `appt.create`   | ✅          | ✅        | ❌        |
| `appt.update`   | ✅          | ✅        | ❌        |
| `appt.delete`   | ✅          | ✅        | ❌        |
| `appt.move`     | ✅          | ✅        | ❌        |
| `staff.read`    | ✅          | ✅        | ✅        |
| `staff.manage`  | ✅          | ❌        | ❌        |
| `settings.edit` | ✅          | ❌        | ❌        |
| `reports.view`  | ✅          | ❌        | ❌        |

### What Each Role Can Do

**Manager 👑**
- Full access to everything
- Can create, edit, delete, move any appointment
- Can add, edit, remove stylists
- Access to settings and reports

**Admin 📋 (Receptionist)**
- Can create, edit, delete, move appointments
- Can read staff list
- Cannot manage stylists or access settings

**Staff ✂️ (Stylist)**
- Can only view appointments (read-only)
- Cannot drag, edit, create, or delete appointments
- No edit/delete buttons shown in UI
- Cards are not draggable

### Switching Users

Click your avatar in the top-right navbar → "Switch User" dropdown → choose any user to demo different roles.

---

## Features

### 1. Visual Day-View Scheduler (`/scheduler` tab)
- Horizontal timeline from 9 AM to 7 PM in 30-minute slots
- One row per stylist
- Appointments shown as color-coded cards positioned by time and scaled by duration
- **Drag and Drop** (admin/manager only): drag any card to a new time or stylist row
- Overlap prevention on drop — shows red toast error if time is already booked
- "New Appointment" button (admin/manager only)

### 2. Appointments List (`/appointments` tab)
- Full sortable table of all appointments
- Filter by: status (confirmed/pending/cancelled), stylist, client name search
- Stats row: total, confirmed, pending, cancelled counts
- Edit and delete actions (admin/manager only, hidden from staff)

### 3. Staff Management (`/staff` tab)
- Grid of stylist cards with avatar, specialty, total appointments, today's count
- Add / edit / remove stylists (manager only)
- Color picker for stylist color coding

### 4. Overlap Validation
- Checked in **two places**:
  - **AppointmentModal** (create + edit): shows a detailed red banner inside the form explaining exactly which client is already booked and at what time
  - **Drag & Drop (StylistRow)**: shows a red toast notification at the bottom of the screen
- Edit mode skips checking the appointment against itself

### 5. Role-Based UI
- `PermissionGate` component wraps any UI element and hides it based on permissions
- No edit/delete buttons shown to staff anywhere in the app
- Staff cannot drag appointments in the scheduler
- "New Appointment" and "Add Stylist" buttons hidden from staff

### 6. Persistence
- All appointments and stylists are auto-saved to `localStorage`
- Page refresh restores the last state
- Current user selection also persisted

---

## Component Guide

### `AppointmentModal`
The central form used for both creating and editing appointments.

**Props:**
| Prop | Type | Description |
|------|------|-------------|
| `isOpen` | boolean | Controls visibility |
| `onClose` | function | Called on cancel or backdrop click |
| `onSave` | function | Called with the final appointment object |
| `appointment` | object \| null | If provided, opens in edit mode |
| `defaultStylistId` | string | Pre-selects a stylist |
| `defaultDate` | string | Pre-fills the date field (`YYYY-MM-DD`) |

**Overlap logic inside this component:**
- Reads all appointments from Redux on every render
- On submit, compares new start/end against every existing appointment for the same stylist on the same date
- If any overlap found → shows error banner with conflicting client's name and time
- Appointment is NOT saved until conflict is resolved

---

### `StylistRow`
Renders one row of the scheduler grid for a specific stylist.

- Acts as a `react-dnd` drop zone
- Filters appointments for its own stylist from the full Redux list
- On drop: recalculates start time from pixel offset, preserves duration, checks overlap
- Shows `OverlapToast` on conflict
- Wraps cards in `PermissionGate permission="appt.move"` — staff see non-draggable read-only cards

---

### `DraggableAppointment`
Wraps `AppointmentCard` with `useDrag`. The drag item payload includes `id`, `start`, `end`, `stylistId`.

---

### `AppointmentCard`
Compound component pattern. Sub-components (`Header`, `Details`, `Actions`) use React Context to access appointment data without prop drilling.

```jsx
<AppointmentCard id={appt.id}>
  <AppointmentCard.Header />
  <AppointmentCard.Details />
  <AppointmentCard.Actions onEdit={...} onDelete={...} />
</AppointmentCard>
```

---

### `PermissionGate`
```jsx
<PermissionGate permission="appt.update" fallback={<ReadOnlyCard />}>
  <EditableCard />
</PermissionGate>
```
Reads current user's permissions from Redux and renders `children` or `fallback`.

---

### `useScheduler` Hook
Returns utility functions used by the scheduler grid:

| Function | Description |
|----------|-------------|
| `timeSlots` | Array of slot objects `{ minutes, label, hour, minute }` |
| `getSlotIndex(iso)` | ISO string → slot column index |
| `getDurationSlots(startIso, endIso)` | Duration in number of 30-min slots |
| `slotToIso(slotIndex, dateStr)` | Slot index + date → ISO string |
| `addMinutesToIso(iso, durationMs)` | Add duration to ISO time string |
| `getDateStr(iso)` | Extract `YYYY-MM-DD` from ISO |

> **Important:** All time math is done with pure string parsing (`"09:30:00".split(":")`), never `new Date().toISOString()`, to avoid UTC timezone offset bugs.

---

## State Management

Three Redux slices:

### `authSlice`
```
state.auth.currentUser   → logged-in user object
state.auth.users         → all demo users for switching
```
Actions: `switchUser(userId)`

### `appointmentsSlice`
```
state.appointments.items → array of appointment objects
```
Actions: `addAppointment`, `updateAppointment`, `deleteAppointment`, `moveAppointment`
Auto-saves to `localStorage` on every mutation.

### `stylistsSlice`
```
state.stylists.items → array of stylist objects
```
Actions: `addStylist`, `updateStylist`, `deleteStylist`
Auto-saves to `localStorage` on every mutation.

---

## Overlap Validation

Overlap is defined as: two appointments on the **same stylist** on the **same date** where their time ranges intersect.

```
Overlap = newStart < existingEnd  AND  newEnd > existingStart
```

This catches all cases:
- New appointment starts inside an existing one
- New appointment completely wraps an existing one
- New appointment ends inside an existing one
- Exact same time slot

**In AppointmentModal:**
```
User fills form → clicks "Create/Save" → validate() runs →
  if overlap found → show banner with conflicting client name + time → block save
  if no overlap → dispatch addAppointment / updateAppointment → close modal
```

**In StylistRow (drag & drop):**
```
User drops card → calculate newStart + newEnd from pixel position →
  if same slot as before → no-op (silent)
  if overlap found → show OverlapToast for 3.5s → card snaps back
  if no overlap → dispatch moveAppointment
```

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start

# App opens at http://localhost:3000
```

**Build for production:**
```bash
npm run build
```

---

## Known Constraints

- **Single day view only** — the scheduler is fixed to Jan 15, 2025 (demo date). Date navigation would require connecting the date picker in the toolbar to a Redux state and filtering appointments by selected date.
- **No backend** — all data is stored in `localStorage`. Refreshing resets nothing, but opening in a different browser or clearing storage resets to seed data.
- **No real auth** — user switching is a demo dropdown, not a real login system.
- **30-minute slot grid only** — appointment times snap to 30-minute boundaries when dragging. The form accepts any minute value.

---

## Appointment Object Shape

```js
{
  id:         "a1",               // UUID string
  stylistId:  "s1",              // References stylists[].id
  clientName: "Alice Johnson",
  service:    "Hair Color",
  start:      "2025-01-15T09:00:00",  // Local time ISO (no Z suffix)
  end:        "2025-01-15T10:30:00",
  status:     "confirmed",        // "confirmed" | "pending" | "cancelled"
  notes:      "Full highlights",
}
```

## Stylist Object Shape

```js
{
  id:        "s1",
  name:      "John Doe",
  color:     "#FF5733",   // Hex color for card borders and avatars
  specialty: "Hair Color",
}
```

## User Object Shape

```js
{
  id:          "u1",
  name:        "Sarah",
  role:        "manager",   // "manager" | "admin" | "staff"
  permissions: ["appt.read", "appt.create", "appt.update", ...],
}
```
