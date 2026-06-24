'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('notes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
      },
      notable_type: {
        type: Sequelize.ENUM('wedding', 'event', 'guest'),
        allowNull: false,
      },
      notable_id: { type: Sequelize.UUID, allowNull: false },
      user_id: { type: Sequelize.UUID, allowNull: true },
      body: { type: Sequelize.TEXT, allowNull: false },
      edited_at: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    });

    await queryInterface.addConstraint('notes', {
      fields: ['user_id'],
      type: 'foreign key',
      name: 'fk_notes_user_id',
      references: { table: 'users', field: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addIndex('notes', ['notable_type', 'notable_id'], {
      name: 'idx_notes_notable',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('notes');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_notes_notable_type";');
  },
};
