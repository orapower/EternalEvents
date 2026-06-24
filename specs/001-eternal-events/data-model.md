# Data Model: Eternal Events

**Phase**: 1 | **Date**: 2026-06-23 | **Plan**: [plan.md](plan.md)

---

## Entity Overview

```
users ──< wedding_users >── weddings ──< events
                               │              │
                               └──< guests ───┘
                                      │
                                 invitations
                                 (guest × event × status)

notes (polymorphic → wedding | event | guest)
```

---

## Entities

### users

Stores registered user accounts.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| name | VARCHAR(255) | NOT NULL | |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Lowercased before storage |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt, cost 12 |
| role | ENUM | NOT NULL, default 'editor' | Values: `editor`, `admin` |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Validation rules**: email must be valid RFC 5322 format; password minimum 8 characters (enforced at API boundary, not DB level); name 1–255 characters.

---

### weddings

Top-level planning container.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| name | VARCHAR(255) | NOT NULL | e.g., "Smith–Jones Wedding" |
| wedding_date | DATE | NOT NULL | |
| description | TEXT | NULL | Optional freeform description of the wedding |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Validation rules**: name 1–255 characters; wedding_date must be a valid date (no constraint on past/future — couples may enter historical weddings); description has no length constraint (TEXT).

---

### wedding_users

Join table granting editor access to a wedding. Replaces a foreign key on `weddings` because a wedding can have multiple owners/editors.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| wedding_id | UUID | NOT NULL, FK → weddings.id ON DELETE CASCADE | |
| user_id | UUID | NOT NULL, FK → users.id ON DELETE CASCADE | |
| is_owner | BOOLEAN | NOT NULL, default false | True for the creator of the wedding |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Unique constraint**: (wedding_id, user_id) — a user can only be granted access once per wedding.

---

### events

An occasion within a wedding (ceremony, reception, etc.).

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| wedding_id | UUID | NOT NULL, FK → weddings.id ON DELETE CASCADE | |
| name | VARCHAR(255) | NOT NULL | |
| event_datetime | TIMESTAMPTZ | NOT NULL | |
| location | VARCHAR(500) | NOT NULL | |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Validation rules**: name 1–255 characters; location 1–500 characters; event_datetime must be a valid datetime.

---

### guests

A person invited to a specific wedding.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| wedding_id | UUID | NOT NULL, FK → weddings.id ON DELETE CASCADE | |
| name | VARCHAR(255) | NOT NULL | |
| contact_email | VARCHAR(255) | NULL | Optional; validated as email format if provided |
| contact_phone | VARCHAR(50) | NULL | Optional; stored as-is (no normalization) |
| invited_by | ENUM | NOT NULL | Values: `bride`, `groom` |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Validation rules**: name 1–255 characters; contact_email valid RFC 5322 if present; invited_by must be `bride` or `groom`.

---

### invitations

The association between a guest and a specific event, with invitation status.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| guest_id | UUID | NOT NULL, FK → guests.id ON DELETE CASCADE | |
| event_id | UUID | NOT NULL, FK → events.id ON DELETE CASCADE | |
| status | ENUM | NOT NULL, default 'newly_added' | See status transitions below |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Unique constraint**: (guest_id, event_id) — enforces FR-014 (no duplicate assignments) at the database level.

**Status values**:
- `newly_added` — default on creation
- `invited` — couple has sent/communicated the invitation
- `accepted` — guest confirmed attendance
- `declined` — guest opted out

**Status transitions**: Any status may transition to any other status at any time (non-sequential per spec). No state machine enforcement required.

**Derived data** (computed at query time, not stored):
- Per-event guest counts by status → used for the wedding dashboard (FR-003)

---

### notes

Polymorphic notes attached to any notable entity.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK, default gen_random_uuid() | |
| notable_type | ENUM | NOT NULL | Values: `wedding`, `event`, `guest` |
| notable_id | UUID | NOT NULL | FK enforced at application layer; no DB-level polymorphic FK |
| user_id | UUID | NOT NULL, FK → users.id ON DELETE SET NULL | Author; SET NULL if user deleted (preserves notes) |
| body | TEXT | NOT NULL | Tiptap JSON serialized as text |
| edited_at | TIMESTAMPTZ | NULL | Set on first edit; NULL means never edited |
| created_at | TIMESTAMPTZ | NOT NULL, default NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL, default NOW() | |

**Index**: (notable_type, notable_id) — supports efficient lookup of all notes for a specific entity.

**Validation rules**: body must be non-empty valid Tiptap JSON; notable_type must be one of the three allowed values; notable_id must reference an existing entity of the declared type (validated at API layer before insert).

---

## Relationships Summary

| Relationship | Cardinality | Notes |
|---|---|---|
| User ↔ Wedding | many-to-many | via `wedding_users`; `is_owner` flag on join record |
| Wedding → Events | one-to-many | cascade delete |
| Wedding → Guests | one-to-many | cascade delete |
| Guest ↔ Event | many-to-many | via `invitations`; unique per pair |
| Note → Wedding/Event/Guest | many-to-one (polymorphic) | notable_type + notable_id |
| Note → User | many-to-one | author; SET NULL on user delete |

---

## Sequelize Model Definitions (abbreviated)

All models use `underscored: true` (camelCase TS attributes → snake_case DB columns) and UUID primary keys. Models are typed using Sequelize's generic `Model<TAttributes, TCreationAttributes>` pattern.

```ts
// backend/src/db/models/User.ts
import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export type UserRole = 'editor' | 'admin';

interface UserAttributes {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}
interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role'> {}

export class User extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes {
  declare id: string;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare role: UserRole;

  static associate(models: Record<string, any>) {
    User.hasMany(models.WeddingUser, { foreignKey: 'userId' });
    User.hasMany(models.Note, { foreignKey: 'userId', as: 'notes' });
  }
}

export function initUser(sequelize: Sequelize) {
  User.init({
    id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name:         { type: DataTypes.STRING(255), allowNull: false },
    email:        { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role:         { type: DataTypes.ENUM('editor', 'admin'), allowNull: false, defaultValue: 'editor' },
  }, { sequelize, modelName: 'User', tableName: 'users', underscored: true });
}

// backend/src/db/models/Wedding.ts
interface WeddingAttributes {
  id: string; name: string; weddingDate: string; description: string | null;
}
interface WeddingCreationAttributes extends Optional<WeddingAttributes, 'id' | 'description'> {}

export class Wedding extends Model<WeddingAttributes, WeddingCreationAttributes>
  implements WeddingAttributes {
  declare id: string; declare name: string;
  declare weddingDate: string; declare description: string | null;

  static associate(models: Record<string, any>) {
    Wedding.hasMany(models.WeddingUser, { foreignKey: 'weddingId' });
    Wedding.hasMany(models.Event,       { foreignKey: 'weddingId', onDelete: 'CASCADE' });
    Wedding.hasMany(models.Guest,       { foreignKey: 'weddingId', onDelete: 'CASCADE' });
    Wedding.belongsToMany(models.User,  { through: models.WeddingUser, foreignKey: 'weddingId' });
  }
}
// init: id UUID, name STRING(255), weddingDate DATEONLY, description TEXT nullable

// backend/src/db/models/Guest.ts
export type InvitedBy = 'bride' | 'groom';

interface GuestAttributes {
  id: string; weddingId: string; name: string;
  contactEmail: string | null; contactPhone: string | null; invitedBy: InvitedBy;
}
interface GuestCreationAttributes extends Optional<GuestAttributes, 'id' | 'contactEmail' | 'contactPhone'> {}

export class Guest extends Model<GuestAttributes, GuestCreationAttributes>
  implements GuestAttributes {
  declare id: string; declare weddingId: string; declare name: string;
  declare contactEmail: string | null; declare contactPhone: string | null;
  declare invitedBy: InvitedBy;

  static associate(models: Record<string, any>) {
    Guest.belongsTo(models.Wedding, { foreignKey: 'weddingId' });
    Guest.hasMany(models.Invitation, { foreignKey: 'guestId', onDelete: 'CASCADE' });
  }
}
// init: id UUID, weddingId UUID, name STRING(255), contactEmail STRING(255) nullable,
//       contactPhone STRING(50) nullable, invitedBy ENUM('bride','groom')

// backend/src/db/models/Invitation.ts
export type InvitationStatus = 'newly_added' | 'invited' | 'accepted' | 'declined';

interface InvitationAttributes {
  id: string; guestId: string; eventId: string; status: InvitationStatus;
}
interface InvitationCreationAttributes extends Optional<InvitationAttributes, 'id' | 'status'> {}

export class Invitation extends Model<InvitationAttributes, InvitationCreationAttributes>
  implements InvitationAttributes {
  declare id: string; declare guestId: string;
  declare eventId: string; declare status: InvitationStatus;

  static associate(models: Record<string, any>) {
    Invitation.belongsTo(models.Guest, { foreignKey: 'guestId' });
    Invitation.belongsTo(models.Event, { foreignKey: 'eventId' });
  }
}
// indexes: unique(guest_id, event_id)

// backend/src/db/models/Note.ts
export type NotableType = 'wedding' | 'event' | 'guest';

interface NoteAttributes {
  id: string; notableType: NotableType; notableId: string;
  userId: string | null; body: string; editedAt: Date | null;
}
// ... follows same pattern; index on (notable_type, notable_id)
```

### Migration convention

Migrations in `backend/migrations/` are plain `.js` files generated by `sequelize-cli` (the CLI does not support TypeScript natively). Each migration uses `queryInterface.createTable()` with column definitions matching the model fields above, and `queryInterface.addConstraint()` for `ON DELETE CASCADE` foreign keys.

```bash
npx sequelize-cli db:migrate          # apply pending
npx sequelize-cli db:migrate:undo     # roll back last
npx sequelize-cli db:migrate:undo:all # roll back all
```
