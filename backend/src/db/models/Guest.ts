import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export type InvitedBy = 'bride' | 'groom';

interface GuestAttributes {
  id: string;
  weddingId: string;
  name: string;
  contactEmail: string | null;
  contactPhone: string | null;
  invitedBy: InvitedBy;
  createdAt?: Date;
  updatedAt?: Date;
}

interface GuestCreationAttributes
  extends Optional<GuestAttributes, 'id' | 'contactEmail' | 'contactPhone'> {}

export class Guest
  extends Model<GuestAttributes, GuestCreationAttributes>
  implements GuestAttributes
{
  declare id: string;
  declare weddingId: string;
  declare name: string;
  declare contactEmail: string | null;
  declare contactPhone: string | null;
  declare invitedBy: InvitedBy;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>) {
    Guest.belongsTo(models.Wedding, { foreignKey: 'weddingId' });
    Guest.hasMany(models.Invitation, {
      foreignKey: 'guestId',
      as: 'invitations',
      onDelete: 'CASCADE',
    });
  }
}

export function initGuest(sequelize: Sequelize) {
  Guest.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      weddingId: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.STRING(255), allowNull: false },
      contactEmail: { type: DataTypes.STRING(255), allowNull: true },
      contactPhone: { type: DataTypes.STRING(50), allowNull: true },
      invitedBy: {
        type: DataTypes.ENUM('bride', 'groom'),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Guest',
      tableName: 'guests',
      underscored: true,
    }
  );
}
