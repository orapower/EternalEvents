'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('wedding_users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
      },
      wedding_id: { type: Sequelize.UUID, allowNull: false },
      user_id: { type: Sequelize.UUID, allowNull: false },
      is_owner: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    });

    await queryInterface.addConstraint('wedding_users', {
      fields: ['wedding_id'],
      type: 'foreign key',
      name: 'fk_wedding_users_wedding_id',
      references: { table: 'weddings', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('wedding_users', {
      fields: ['user_id'],
      type: 'foreign key',
      name: 'fk_wedding_users_user_id',
      references: { table: 'users', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('wedding_users', {
      fields: ['wedding_id', 'user_id'],
      type: 'unique',
      name: 'uq_wedding_users_wedding_user',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('wedding_users');
  },
};
