import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export type InvitationStatus = 'newly_added' | 'invited' | 'accepted' | 'declined';

interface InvitationAttributes {
  id: string;
  guestId: string;
  eventId: string;
  status: InvitationStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvitationCreationAttributes
  extends Optional<InvitationAttributes, 'id' | 'status'> {}

export class Invitation
  extends Model<InvitationAttributes, InvitationCreationAttributes>
  implements InvitationAttributes
{
  declare id: string;
  declare guestId: string;
  declare eventId: string;
  declare status: InvitationStatus;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>) {
    Invitation.belongsTo(models.Guest, { foreignKey: 'guestId' });
    Invitation.belongsTo(models.Event, { foreignKey: 'eventId', as: 'event' });
  }
}

export function initInvitation(sequelize: Sequelize) {
  Invitation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      guestId: { type: DataTypes.UUID, allowNull: false },
      eventId: { type: DataTypes.UUID, allowNull: false },
      status: {
        type: DataTypes.ENUM('newly_added', 'invited', 'accepted', 'declined'),
        allowNull: false,
        defaultValue: 'newly_added',
      },
    },
    {
      sequelize,
      modelName: 'Invitation',
      tableName: 'invitations',
      underscored: true,
      indexes: [{ unique: true, fields: ['guest_id', 'event_id'] }],
    }
  );
}
