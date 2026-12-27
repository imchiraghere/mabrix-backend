export default (sequelize, DataTypes) => {
    const Settings = sequelize.define(
        "settings",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            key: {
                type: DataTypes.STRING(50),
                allowNull: false,
                defaultValue: "global",
            },
            header: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            footer: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            topbar: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            navbar: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            brand_assets: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            socials: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            company: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            seo: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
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
            tableName: "settings",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Settings;
};
