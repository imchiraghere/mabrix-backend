export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("portfolios", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            name: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            portfolio: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            capacity: {
                type: Sequelize.STRING(100),
                allowNull: true,
            },
            location: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            img: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            type: {
                type: Sequelize.STRING(100),
                allowNull: true,
            },
            client: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            year: {
                type: Sequelize.STRING(10),
                allowNull: true,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            status: {
                type: Sequelize.STRING(20),
                allowNull: false,
                defaultValue: "Published",
            },
            is_featured: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            sort_order: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            data: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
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
        await queryInterface.addIndex("portfolios", ["status","sort_order","id"], { name: "idx_portfolios_status_sort" });
        await queryInterface.addIndex("portfolios", ["type"], { name: "idx_portfolios_type" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("portfolios");
    },
};
