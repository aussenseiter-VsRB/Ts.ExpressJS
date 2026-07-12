# Project Structure

Annotated directory tree of the Ts.ExpressJS project.

## Root

```
Ts.ExpressJS/
├── src/                        # Application source
├── dist/                       # Compiled output (tsc)
├── prisma/                     # Prisma schema & migrations
├── tools/                      # Generator scripts & templates
├── docs/                       # Documentation
├── tsconfig.json               # TypeScript config (paths, decorators)
├── package.json                # Dependencies, scripts, runtime imports
└── .env                        # Environment variables
```

## Source

```
src/
├── main.ts                         # Entry point — creates registry, registers AppModule
└── app/
    ├── app.module.ts               # Root module — imports Core, Config, DB, Shared, feature modules
    ├── app.controller.ts           # Root controller — GET / endpoint
    ├── app.service.ts              # Root service
    │
    ├── core/                       # Framework kernel
    │   ├── index.ts                # Barrel export (all core symbols)
    │   ├── core.module.ts          # CoreModule — global guards/interceptors/pipes/filters
    │   ├── decorators/             # All decorators (@Module, @Controller, @Injectable, etc.)
    │   ├── di/                     # DI container + tokens
    │   ├── module/                 # Base Module class + ModuleRegistry
    │   ├── guards/                 # AuthGuard, RolesGuard
    │   ├── interceptors/           # LoggingInterceptor, TransformInterceptor
    │   ├── pipes/                  # ValidationPipe, TransformPipe
    │   ├── filters/                # HttpExceptionFilter
    │   ├── exceptions/             # HttpException + built-in HTTP exceptions
    │   ├── middleware/             # RequestLoggingMiddleware
    │   └── interfaces.ts           # Core interfaces
    │
    ├── config/                     # Configuration & database
    │   ├── index.ts                # Barrel export
    │   ├── config.interface.ts     # ConfigSchema type definition
    │   ├── config.service.ts       # ConfigService — typed env access
    │   ├── config.module.ts        # ConfigModule
    │   ├── database.module.ts      # DatabaseModule
    │   └── prisma.service.ts       # PrismaService — PrismaClient with driver adapter
    │
    ├── shared/                     # Utilities & helpers
    │   ├── index.ts                # Barrel export
    │   ├── shared.module.ts        # SharedModule
    │   ├── constants/              # APP_CONSTANTS, HTTP_STATUS
    │   ├── utils/                  # string, date, validation utilities
    │   ├── decorators/             # @Public, @Roles, @CurrentUser
    │   └── interfaces/             # ApiResponse, PaginatedResponse, ErrorResponse
    │
    └── modules/                    # Feature modules (generated)
        └── <name>/
            ├── <name>.module.ts
            ├── <name>.controller.ts
            ├── <name>.service.ts
            ├── <name>.interface.ts
            └── pages/              # Nested pages (recursive)
                └── <page>/
                    ├── <page>.module.ts
                    ├── <page>.controller.ts
                    ├── <page>.service.ts
                    ├── <page>.interface.ts
                    └── pages/      # Can nest further...
```

## Tools

```
tools/
├── createModule.ts             # npm run module:create
├── createPage.ts               # npm run page:create
├── deleteModule.ts             # npm run module:delete
├── deletePage.ts               # npm run page:delete
├── utils/
│   ├── scaffold.ts             # scaffoldModule() — renders templates to files
│   ├── template.ts             # EJS-like template engine
│   └── file-system.ts          # File I/O helpers (ensureDir, writeFileSafe, etc.)
└── templates/
    ├── module/                 # Templates for top-level modules
    │   ├── module.ts.template
    │   ├── controller.ts.template
    │   ├── service.ts.template
    │   └── interface.ts.template
    └── page/                   # Templates for nested pages
        ├── module.ts.template
        ├── controller.ts.template
        ├── service.ts.template
        └── interface.ts.template
```

## Compiled Output

```
dist/
├── src/
│   ├── main.js                 # Compiled entry point
│   └── app/                    # Compiled app (mirrors src/ structure)
├── tools/                      # Compiled tools (not used at runtime)
└── ...                         # Other compiled files (rootDir = ".")
```

## Key Config Files

| File | Purpose |
|------|---------|
| `tsconfig.json` | TypeScript config — paths, decorators, strict mode |
| `package.json` | Scripts, dependencies, runtime import maps |
| `prisma/schema.prisma` | Database schema |
| `.env` | Environment variables (not committed) |

## Module Registration Flow

```
main.ts
  → createModuleRegistry(expressApp)
  → registry.registerModule(AppModule)
      → reads @Module metadata
      → resolves imports recursively
      → creates DI container
      → registers controllers via ModuleRegistry.createRouteHandler()
      → pipeline: guards → pipes → interceptors → handler → filters
```
