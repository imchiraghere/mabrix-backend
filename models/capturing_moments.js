export default (sequelize, DataTypes) => {
    const CapturingMoments = sequelize.define(
        "capturing_moments",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            media_type: {
                type: DataTypes.STRING(10),
                allowNull: false,
                defaultValue: "photo",
            },
            title: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            tag: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            img: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            video: {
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
            tableName: "capturing_moments",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return CapturingMoments;
};
