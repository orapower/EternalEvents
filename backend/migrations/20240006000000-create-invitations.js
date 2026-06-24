'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invitations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
      },
      guest_id: { type: Sequelize.UUID, allowNull: false },
      event_id: { type: Sequelize.UUID, allowNull: false },
      status: {
        type: Sequelize.ENUM('newly_added', 'invited', 'accepted', 'declined'),
        allowNull: false,
        defaultValue: 'newly_added',
      },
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

    await queryInterface.addConstraint('invitations', {
      fields: ['guest_id'],
      type: 'foreign key',
      name: 'fk_invitations_guest_id',
      references: { table: 'guests', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('invitations', {
      fields: ['event_id'],
      type: 'foreign key',
      name: 'fk_invitations_event_id',
      references: { table: 'events', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('invitations', {
      fields: ['guest_id', 'event_id'],
      type: 'unique',
      name: 'uq_invitations_guest_event',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invitations');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_invitations_status";');
  },
};
