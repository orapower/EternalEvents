# Data Model: Auth Session Management, Dashboard Navigation & Wedding Summary

**Date**: 2026-06-24 | **Plan**: [plan.md](plan.md)

---

## Schema Changes

**None.** This feature requires no database migrations and no changes to any existing model.

All four user stories operate on existing data:
- Session management is frontend state + existing JWT/refresh infrastructure
- Wedding summary is a read aggregation over existing tables
- Dashboard navigation is a frontend link
- Form alignment is a CSS change

---

## Relevant Existing Entities (reference)

### Note (existing)

The summary endpoint uses notes polymorphically. Relevant attributes:

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | PK |
| notable_type | ENUM | `wedding \| event \| guest` |
| notable_id | UUID | ID of the associated wedding, event, or guest |
| body | TEXT | Rich text content (Tiptap JSON) |
| user_id | UUID | Author |
| created_at | TIMESTAMP | |

The summary endpoint queries notes for three notable types: `wedding` (for wedding-level notes), `event` (for per-event notes), and `guest` (for per-guest notes).

### Invitation (existing)

The summary endpoint includes invitation data per guest:

| Column | Description |
|--------|-------------|
| id | Invitation ID |
| guest_id | FK → guests |
| event_id | FK → events |
| status | `newly_added \| invited \| accepted \| declined` |

---

## Summary Endpoint Data Shape (derived, not stored)

The `GET /api/weddings/:weddingId/summary` endpoint assembles this shape from existing tables with no new persistence:

```
WeddingSummary (derived)
├── events[]
│   ├── id, name, eventDatetime, location
│   ├── counts: { total, newlyAdded, invited, accepted, declined }
│   └── notes[]
├── guests[]
│   ├── id, name, invitedBy, contactEmail
│   ├── invitations[]: { invitationId, eventId, eventName, status }
│   └── notes[]
└── weddingNotes[]
```
