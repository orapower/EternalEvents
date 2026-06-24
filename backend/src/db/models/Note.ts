import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export type NotableType = 'wedding' | 'event' | 'guest';

interface NoteAttributes {
  id: string;
  notableType: NotableType;
  notableId: string;
  userId: string | null;
  body: string;
  editedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface NoteCreationAttributes
  extends Optional<NoteAttributes, 'id' | 'editedAt'> {}

export class Note
  extends Model<NoteAttributes, NoteCreationAttributes>
  implements NoteAttributes
{
  declare id: string;
  declare notableType: NotableType;
  declare notableId: string;
  declare userId: string | null;
  declare body: string;
  declare editedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>) {
    Note.belongsTo(models.User, { foreignKey: 'userId', as: 'author' });
  }
}

export function initNote(sequelize: Sequelize) {
  Note.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      notableType: {
        type: DataTypes.ENUM('wedding', 'event', 'guest'),
        allowNull: false,
      },
      notableId: { type: DataTypes.UUID, allowNull: false },
      userId: { type: DataTypes.UUID, allowNull: true },
      body: { type: DataTypes.TEXT, allowNull: false },
      editedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: 'Note',
      tableName: 'notes',
      underscored: true,
      indexes: [{ fields: ['notable_type', 'notable_id'] }],
    }
  );
}
