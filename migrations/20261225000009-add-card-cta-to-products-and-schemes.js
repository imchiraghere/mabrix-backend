export async function up(queryInterface, Sequelize) {
  for (const table of ["products", "schemes"]) {
    const desc = await queryInterface.describeTable(table);
    if (!desc.card_cta_text) {
      await queryInterface.addColumn(table, "card_cta_text", {
        type: Sequelize.STRING(150),
        allowNull: true,
      });
    }
    if (!desc.card_cta_icon) {
      await queryInterface.addColumn(table, "card_cta_icon", {
        type: Sequelize.STRING(150),
        allowNull: true,
      });
    }
  }
}

export async function down(queryInterface) {
  for (const table of ["products", "schemes"]) {
    const desc = await queryInterface.describeTable(table);
    if (desc.card_cta_text) {
      await queryInterface.removeColumn(table, "card_cta_text");
    }
    if (desc.card_cta_icon) {
      await queryInterface.removeColumn(table, "card_cta_icon");
    }
  }
}
