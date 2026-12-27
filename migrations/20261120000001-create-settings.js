export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("settings", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            key: {
                type: Sequelize.STRING(50),
                allowNull: false,
                defaultValue: "global",
            },
            header: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            footer: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            topbar: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            navbar: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            brand_assets: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            socials: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            company: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            seo: {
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
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX uq_settings_key ON settings (key) WHERE deleted_at IS NULL",
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("settings");
    },
};
