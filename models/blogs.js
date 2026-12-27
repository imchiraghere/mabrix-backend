export default (sequelize, DataTypes) => {
    const Blogs = sequelize.define(
        "blogs",
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
            },
            slug_url: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            title: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            title_dark: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            title_light: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            tag_title: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            category: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            date: {
                type: DataTypes.STRING(50),
                field: "published_on",
                allowNull: true,
            },
            author: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            author_role: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            read_time: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            reads_count: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            bg_img: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            desc: {
                type: DataTypes.TEXT,
                field: "description",
                allowNull: true,
            },
            status: {
                type: DataTypes.STRING(20),
                allowNull: false,
                defaultValue: "Published",
            },
            is_featured: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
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
            tableName: "blogs",
            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
            paranoid: true,
        },
    );

    return Blogs;
};
