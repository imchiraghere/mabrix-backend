export async function up(queryInterface, Sequelize) {
  const tables = await queryInterface.showAllTables();
  if (tables.includes("media_files")) return;

  await queryInterface.createTable("media_files", {
    id: {
      type: Sequelize.BIGINT,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    original_name: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    alt_text: {
      type: Sequelize.STRING(255),
      allowNull: true,
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    folder: {
      type: Sequelize.STRING(150),
      allowNull: false,
      defaultValue: "/mabrix-media",
    },
    category: {
      type: Sequelize.STRING(30),
      allowNull: false,
      defaultValue: "image",
    },
    mime_type: {
      type: Sequelize.STRING(150),
      allowNull: true,
    },
    ext: {
      type: Sequelize.STRING(20),
      allowNull: true,
    },
    size: {
      type: Sequelize.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    width: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    height: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    file_key: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    url: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    thumbnail_url: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    storage_provider: {
      type: Sequelize.STRING(30),
      allowNull: false,
      defaultValue: "s3",
    },
    tags: {
      type: Sequelize.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    created_by: {
      type: Sequelize.BIGINT,
      allowNull: true,
    },
    updated_by: {
      type: Sequelize.BIGINT,
      allowNull: true,
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    deleted_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
  });

  await queryInterface.addIndex("media_files", ["category"]);
  await queryInterface.addIndex("media_files", ["folder"]);
  await queryInterface.addIndex("media_files", ["created_at"]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable("media_files");
}
