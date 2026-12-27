export default (sequelize, DataTypes) => {
    const Testimonials = sequelize.define(
        "testimonials",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            title: {
                type: DataTypes.STRING(255),
                allowNull: false,
                defaultValue: "",
            },
            role: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            rating: {
                type: DataTypes.SMALLINT,
                allowNull: false,
                defaultValue: 5,
            },
            review: {
                type: DataTypes.TEXT,
                allowNull: false,
                defaultValue: "",
            },
            image: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            alt: {
                type: DataTypes.STRING(255),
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
            tableName: "testimonials",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Testimonials;
};
