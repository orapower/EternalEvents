import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

interface WeddingAttributes {
  id: string;
  name: string;
  weddingDate: string;
  description: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface WeddingCreationAttributes
  extends Optional<WeddingAttributes, 'id' | 'description'> {}

export class Wedding
  extends Model<WeddingAttributes, WeddingCreationAttributes>
  implements WeddingAttributes
{
  declare id: string;
  declare name: string;
  declare weddingDate: string;
  declare description: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>) {
    Wedding.hasMany(models.WeddingUser, { foreignKey: 'weddingId' });
    Wedding.hasMany(models.Event, {
      foreignKey: 'weddingId',
      as: 'events',
      onDelete: 'CASCADE',
    });
    Wedding.hasMany(models.Guest, {
      foreignKey: 'weddingId',
      as: 'guests',
      onDelete: 'CASCADE',
    });
    Wedding.belongsToMany(models.User, {
      through: models.WeddingUser,
      foreignKey: 'weddingId',
      as: 'editors',
    });
  }
}

export function initWedding(sequelize: Sequelize) {
  Wedding.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(255), allowNull: false },
      weddingDate: { type: DataTypes.DATEONLY, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      sequelize,
      modelName: 'Wedding',
      tableName: 'weddings',
      underscored: true,
    }
  );
}
