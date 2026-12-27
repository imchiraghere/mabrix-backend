export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("blogs", {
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
            tag_title: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            category: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            published_on: {
                type: Sequelize.STRING(50),
                allowNull: true,
            },
            author: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            author_role: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            read_time: {
                type: Sequelize.STRING(50),
                allowNull: true,
            },
            reads_count: {
                type: Sequelize.STRING(50),
                allowNull: true,
            },
            bg_img: {
                type: Sequelize.TEXT,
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
        await queryInterface.sequelize.query(
            "CREATE UNIQUE INDEX uq_blogs_slug_url ON blogs (LOWER(slug_url)) WHERE deleted_at IS NULL",
        );
        await queryInterface.addIndex("blogs", ["status","sort_order","id"], { name: "idx_blogs_status_sort" });
        await queryInterface.addIndex("blogs", ["category"], { name: "idx_blogs_category" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("blogs");
    },
};
