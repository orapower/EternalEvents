import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

interface WeddingUserAttributes {
  id: string;
  weddingId: string;
  userId: string;
  isOwner: boolean;
  createdAt?: Date;
}

interface WeddingUserCreationAttributes
  extends Optional<WeddingUserAttributes, 'id' | 'isOwner'> {}

export class WeddingUser
  extends Model<WeddingUserAttributes, WeddingUserCreationAttributes>
  implements WeddingUserAttributes
{
  declare id: string;
  declare weddingId: string;
  declare userId: string;
  declare isOwner: boolean;
  declare readonly createdAt: Date;

  static associate(models: Record<string, any>) {
    WeddingUser.belongsTo(models.Wedding, { foreignKey: 'weddingId' });
    WeddingUser.belongsTo(models.User, { foreignKey: 'userId' });
  }
}

export function initWeddingUser(sequelize: Sequelize) {
  WeddingUser.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      weddingId: { type: DataTypes.UUID, allowNull: false },
      userId: { type: DataTypes.UUID, allowNull: false },
      isOwner: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    {
      sequelize,
      modelName: 'WeddingUser',
      tableName: 'wedding_users',
      underscored: true,
      timestamps: true,
      updatedAt: false,
    }
  );
}
