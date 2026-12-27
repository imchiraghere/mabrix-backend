export default (sequelize, DataTypes) => {
  const MediaFiles = sequelize.define(
    "media_files",
    {
      id: {
        type: DataTypes.BIGINT,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      original_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      alt_text: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      folder: {
        type: DataTypes.STRING(150),
        allowNull: false,
        defaultValue: "/mabrix-media",
      },
      category: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "image",
      },
      mime_type: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      ext: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      size: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: 0,
      },
      width: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      height: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      file_key: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      thumbnail_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      storage_provider: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "s3",
      },
      tags: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      created_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
      },
      updated_by: {
        type: DataTypes.BIGINT,
        allowNull: true,
      },
    },
    {
      tableName: "media_files",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  return MediaFiles;
};
