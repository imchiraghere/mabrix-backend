export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("schemes", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            slug_url: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            category: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            badge: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            tag_title: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            title: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            title_dark: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            title_light: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            short_desc: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            card_image: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            subsidy_highlight: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            target_audience: {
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
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX uq_schemes_slug_url ON schemes (LOWER(slug_url)) WHERE deleted_at IS NULL",
        );
        await queryInterface.addIndex("schemes", ["status","sort_order","id"], { name: "idx_schemes_status_sort" });
        await queryInterface.addIndex("schemes", ["category"], { name: "idx_schemes_category" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("schemes");
    },
};
