# Data Model: Invitation Delete

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Schema Changes

**None.** This feature requires no database migrations and no changes to any existing model.

The relevant entities and their current state are documented below for reference.

---

## Invitation (existing)

Represents the assignment of one Guest to one Event within a Wedding.

| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, default UUIDV4 |
| guest_id | UUID | FK → guests.id, NOT NULL |
| event_id | UUID | FK → events.id, NOT NULL |
| status | ENUM | `newly_added \| invited \| accepted \| declined`, NOT NULL, default `newly_added` |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

**Unique constraint**: `(guest_id, event_id)` — a guest can be assigned to an event only once.

**Deletion behaviour**: `invitation.destroy()` removes only the invitation row. The referenced `Guest` and `Event` rows are unaffected.

---

## Note (existing, unchanged)

Notes use a polymorphic `(notable_type, notable_id)` pair. The `notable_type` ENUM is `wedding | event | guest` — **invitation is not a valid type**. No notes are ever attached to invitations, so deletion of an invitation never produces orphaned notes.

---

## Relationships

```
Wedding ──< Event ──< Invitation >── Guest
```

Deleting an Invitation severs the Guest ↔ Event link while leaving both the Guest and the Event intact.

Bulk delete by guest removes all Invitations where `guest_id = :guestId AND guestId IN (SELECT id FROM guests WHERE wedding_id = :weddingId)`.

Bulk delete by event removes all Invitations where `event_id = :eventId AND eventId IN (SELECT id FROM events WHERE wedding_id = :weddingId)`.
