"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const env_utils_1 = require("./utils/env.utils");
const auth_routes_1 = require("./routes/auth.routes");
const user_routes_1 = require("./routes/ministry/user.routes");
const institution_routes_1 = require("./routes/ministry/institution.routes");
const app = (0, express_1.default)();
exports.app = app;
// Middlewares
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cors_1.default)({
    origin: env_utils_1.ENV.CORS_ORIGIN || '*',
    credentials: true
}));
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
// Routes
app.use('/api/auth', auth_routes_1.authRoutes);
app.use('/api/ministry/users', user_routes_1.ministryUserRoutes);
app.use('/api/ministry/institutions', institution_routes_1.institutionRoutes);
// Basic Health Check
app.get('/', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'SGMLD Backend API is running 🚀',
        timestamp: new Date().toISOString()
    });
});
