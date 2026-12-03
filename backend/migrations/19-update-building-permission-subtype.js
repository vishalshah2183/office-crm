'use strict';

const permissionTypes = ['New Building Permission', 'Addition & Extension', 'Subdivision', 'Layout'];
const legacyPermissionTypes = ['Building Permission', ...permissionTypes];

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('files', 'permission_type', {
      type: Sequelize.ENUM(...legacyPermissionTypes),
      allowNull: true
    });
    await queryInterface.sequelize.query(
      "UPDATE files SET permission_type = 'New Building Permission' WHERE permission_type = 'Building Permission'"
    );
    await queryInterface.changeColumn('files', 'permission_type', {
      type: Sequelize.ENUM(...permissionTypes),
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('files', 'permission_type', {
      type: Sequelize.ENUM(...legacyPermissionTypes),
      allowNull: true
    });
    await queryInterface.sequelize.query(
      "UPDATE files SET permission_type = 'Building Permission' WHERE permission_type = 'New Building Permission'"
    );
    await queryInterface.changeColumn('files', 'permission_type', {
      type: Sequelize.ENUM('Building Permission', 'Addition & Extension', 'Subdivision', 'Layout'),
      allowNull: true
    });
  }
};
