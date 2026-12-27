export default (sequelize, DataTypes) => {
    const Pages = sequelize.define(
        "pages",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            page_key: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            slug_url: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            title: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            seo: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            sections: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            section_status: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: {},
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: "Published",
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
            tableName: "pages",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Pages;
};
