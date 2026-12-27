export default (sequelize, DataTypes) => {
    const Products = sequelize.define(
        "products",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            slug_url: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            category: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            badge: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            title: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            title_dark: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            title_light: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            tag_title: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            shortDesc: {
                type: DataTypes.TEXT,
                field: "short_desc",
                allowNull: true,
            },
            desc: {
                type: DataTypes.TEXT,
                field: "description",
                allowNull: true,
            },
            cardImage: {
                type: DataTypes.TEXT,
                field: "card_image",
                allowNull: true,
            },
            capacityRange: {
                type: DataTypes.STRING(150),
                field: "capacity_range",
                allowNull: true,
            },
            warranty: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            card_cta_text: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            card_cta_icon: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: "Published",
            },
            is_featured: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            sort_order: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            data: {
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
            tableName: "products",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Products;
};
