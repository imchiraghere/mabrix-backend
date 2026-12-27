export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("pages", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            page_key: {
                type: Sequelize.STRING(50),
                allowNull: false,
            },
            slug_url: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },
            title: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            seo: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            sections: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            section_status: {
                type: Sequelize.JSONB,
                allowNull: false,
                defaultValue: Sequelize.literal("'{}'::jsonb"),
            },
            status: {
                type: Sequelize.STRING(20),
                allowNull: false,
                defaultValue: "Published",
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
            "CREATE UNIQUE INDEX uq_pages_page_key ON pages (page_key) WHERE deleted_at IS NULL",
        );
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX uq_pages_slug_url ON pages (LOWER(slug_url)) WHERE deleted_at IS NULL",
        );
        await queryInterface.sequelize.query(
            "CREATE INDEX idx_pages_sections_gin ON pages USING GIN (sections jsonb_path_ops)",
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable("pages");
    },
};
