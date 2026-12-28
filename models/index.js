import mongoose from "mongoose";
import { connectMongo, disconnectMongo } from "../config/db.js";
import blogs from "./blogs.js";
import capturing_moments from "./capturing_moments.js";
import media_files from "./media_files.js";
import pages from "./pages.js";
import popups from "./popups.js";
import portfolios from "./portfolios.js";
import products from "./products.js";
import schemes from "./schemes.js";
import settings from "./settings.js";
import testimonials from "./testimonials.js";
import users from "./users.js";

const db = {
    mongoose,
    connect: connectMongo,
    disconnect: disconnectMongo,
    blogs,
    capturing_moments,
    media_files,
    pages,
    popups,
    portfolios,
    products,
    schemes,
    settings,
    testimonials,
    users,
};

export default db;
