export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("users", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            name: {
                type: Sequelize.STRING(150),
                allowNull: false,
            },
            email: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            password: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            role: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: "viewer",
            },
            permissions: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'[]'::jsonb"),
            },
            avatar: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            phone: {
                type: Sequelize.STRING(30),
                allowNull: true,
            },
            designation: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            status: {
                type: Sequelize.STRING(20),
                allowNull: false,
                defaultValue: "active",
            },
            last_login_at: {
                type: Sequelize.DATE,
                allowNull: true,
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
                defaultValue: Sequelize.fn("NOW"),
                allowNull: false,
            },
            updated_at: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.fn("NOW"),
                allowNull: false,
            },
            deleted_at: {
                type: Sequelize.DATE,
                allowNull: true,
            },
        });
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX uq_users_email ON users (LOWER(email)) WHERE deleted_at IS NULL",
        );
        await queryInterface.addIndex("users", ["role"], { name: "idx_users_role" });
        await queryInterface.addIndex("users", ["status"], { name: "idx_users_status" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("users");
    },
};
