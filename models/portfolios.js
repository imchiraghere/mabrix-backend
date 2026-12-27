export default (sequelize, DataTypes) => {
    const Portfolios = sequelize.define(
        "portfolios",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            name: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            portfolio: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            capacity: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            location: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            img: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            type: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },
            client: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            year: {
                type: DataTypes.STRING(10),
                allowNull: true,
            },
            desc: {
                type: DataTypes.TEXT,
                field: "description",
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
            tableName: "portfolios",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Portfolios;
};
