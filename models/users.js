export default (sequelize, DataTypes) => {
    const Users = sequelize.define(
        "users",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            name: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            password: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            role: {
                type: DataTypes.STRING(50),
                allowNull: false,
                defaultValue: "viewer",
            },
            permissions: {
                type: DataTypes.JSONB,
                allowNull: false,
                defaultValue: [],
            },
            avatar: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            phone: {
                type: DataTypes.STRING(30),
                allowNull: true,
            },
            designation: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: "active",
            },
            last_login_at: {
                type: DataTypes.DATE,
                allowNull: true,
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
            tableName: "users",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Users;
};
