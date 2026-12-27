export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("testimonials", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            title: {
                type: Sequelize.STRING(255),
                allowNull: false,
                defaultValue: "",
            },
            role: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            rating: {
                type: Sequelize.SMALLINT,
                allowNull: false,
                defaultValue: 5,
            },
            review: {
                type: Sequelize.TEXT,
                allowNull: false,
                defaultValue: "",
            },
            image: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            alt: {
                type: Sequelize.STRING(255),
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
        await queryInterface.addIndex("testimonials", ["status","sort_order","id"], { name: "idx_testimonials_status_sort" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("testimonials");
    },
};
