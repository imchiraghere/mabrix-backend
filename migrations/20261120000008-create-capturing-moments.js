export default {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("capturing_moments", {
            id: {
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
                type: Sequelize.BIGINT,
            },
            media_type: {
                type: Sequelize.STRING(10),
                allowNull: false,
                defaultValue: "photo",
            },
            title: {
                type: Sequelize.STRING(255),
                allowNull: true,
            },
            tag: {
                type: Sequelize.STRING(150),
                allowNull: true,
            },
            img: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            video: {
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
        await queryInterface.addIndex("capturing_moments", ["media_type","status","sort_order","id"], { name: "idx_capturing_moments_type_sort" });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("capturing_moments");
    },
};
