import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

interface EventAttributes {
  id: string;
  weddingId: string;
  name: string;
  eventDatetime: Date;
  location: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface EventCreationAttributes extends Optional<EventAttributes, 'id'> {}

export class Event
  extends Model<EventAttributes, EventCreationAttributes>
  implements EventAttributes
{
  declare id: string;
  declare weddingId: string;
  declare name: string;
  declare eventDatetime: Date;
  declare location: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>) {
    Event.belongsTo(models.Wedding, { foreignKey: 'weddingId' });
    Event.hasMany(models.Invitation, {
      foreignKey: 'eventId',
      as: 'invitations',
      onDelete: 'CASCADE',
    });
  }
}

export function initEvent(sequelize: Sequelize) {
  Event.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      weddingId: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.STRING(255), allowNull: false },
      eventDatetime: { type: DataTypes.DATE, allowNull: false },
      location: { type: DataTypes.STRING(500), allowNull: false },
    },
    {
      sequelize,
      modelName: 'Event',
      tableName: 'events',
      underscored: true,
    }
  );
}
