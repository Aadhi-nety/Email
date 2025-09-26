"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSwagger = registerSwagger;
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const path_1 = __importDefault(require("path"));
function registerSwagger(app) {
    const options = {
        definition: {
            openapi: '3.0.0',
            info: {
                title: 'Onebox API',
                version: '1.0.0'
            },
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT'
                    }
                }
            },
            security: [{ bearerAuth: [] }]
        },
        apis: [
            path_1.default.join(process.cwd(), 'src/**/*.routes.ts').replace(/\\/g, '/'),
            path_1.default.join(process.cwd(), 'dist/**/*.routes.js').replace(/\\/g, '/')
        ]
    };
    const spec = (0, swagger_jsdoc_1.default)(options);
    app.use('/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(spec));
}
//# sourceMappingURL=swagger.js.map