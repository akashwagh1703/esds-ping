# Backend Development Guide
## Building Scalable, Reusable, and Maintainable APIs for WATI Platform

---

## 📋 Table of Contents
1. [Project Initialization](#1-project-initialization)
2. [Database Migrations Strategy](#2-database-migrations-strategy)
3. [Reusable Code Architecture](#3-reusable-code-architecture)
4. [API Development Best Practices](#4-api-development-best-practices)
5. [Error Handling & Logging](#5-error-handling--logging)
6. [Testing Strategy](#6-testing-strategy)
7. [Step-by-Step Implementation](#7-step-by-step-implementation)

---

## 1. Project Initialization

### Step 1.1: Create Project Structure

```bash
# Create project directory
mkdir wati-backend
cd wati-backend

# Initialize Node.js project
npm init -y

# Install core dependencies
npm install express mongoose dotenv cors helmet express-rate-limit
npm install jsonwebtoken bcryptjs joi
npm install socket.io bull redis
npm install axios multer aws-sdk
npm install winston morgan

# Install development dependencies
npm install --save-dev nodemon jest supertest eslint prettier
```

### Step 1.2: Create Folder Structure

```bash
mkdir -p src/{config,controllers,models,routes,middleware,services,utils,constants,queues,migrations,validators,types}
mkdir -p tests/{unit,integration,e2e}
mkdir -p logs
```

### Step 1.3: Setup Configuration Files

#### package.json (Add Scripts)
```json
{
  "name": "wati-backend",
  "version": "1.0.0",
  "description": "WATI Platform Backend API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "migrate:up": "node src/migrations/runner.js up",
    "migrate:down": "node src/migrations/runner.js down",
    "migrate:create": "node src/migrations/create.js",
    "seed": "node src/seeders/index.js",
    "lint": "eslint .",
    "format": "prettier --write ."
  },
  "keywords": ["whatsapp", "api", "backend"],
  "author": "Your Name",
  "license": "MIT"
}
```

#### .env.example
```bash
# Server Configuration
NODE_ENV=development
PORT=5000
API_VERSION=v1
FRONTEND_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/wati-platform
DB_NAME=wati-platform

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-characters
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# WhatsApp Cloud API
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=wati-platform-files

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

#### .gitignore
```
node_modules/
.env
logs/*.log
coverage/
.DS_Store
*.swp
*.swo
dist/
build/
```

---

## 2. Database Migrations Strategy

### Step 2.1: Migration System Architecture

We'll create a custom migration system that works with MongoDB and is easy to manage.

#### src/migrations/migration-template.js
```javascript
/**
 * Migration Template
 * Description: [Brief description of what this migration does]
 * Created: [Date]
 */

module.exports = {
  /**
   * Run the migration
   */
  async up(db) {
    // Migration logic here
    console.log('Running migration: [migration-name]');

    // Example: Create collection with validation
    // await db.createCollection('users', {
    //   validator: {
    //     $jsonSchema: {
    //       bsonType: 'object',
    //       required: ['email', 'password'],
    //       properties: {
    //         email: { bsonType: 'string' },
    //         password: { bsonType: 'string' }
    //       }
    //     }
    //   }
    // });

    // Example: Create indexes
    // await db.collection('users').createIndex({ email: 1 }, { unique: true });
  },

  /**
   * Reverse the migration
   */
  async down(db) {
    // Rollback logic here
    console.log('Rolling back migration: [migration-name]');

    // Example: Drop collection
    // await db.dropCollection('users');
  }
};
```

#### src/migrations/runner.js
```javascript
const mongoose = require('mongoose');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

// Migration tracking model
const migrationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  executedAt: { type: Date, default: Date.now }
});

const Migration = mongoose.model('Migration', migrationSchema);

class MigrationRunner {
  constructor() {
    this.migrationsDir = __dirname;
  }

  /**
   * Connect to database
   */
  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to MongoDB');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      process.exit(1);
    }
  }

  /**
   * Get all migration files
   */
  async getMigrationFiles() {
    const files = await fs.readdir(this.migrationsDir);
    return files
      .filter(file => file.endsWith('.js') && file !== 'runner.js' && file !== 'create.js' && file !== 'migration-template.js')
      .sort();
  }

  /**
   * Get executed migrations from database
   */
  async getExecutedMigrations() {
    const migrations = await Migration.find().sort({ executedAt: 1 });
    return migrations.map(m => m.name);
  }

  /**
   * Run pending migrations
   */
  async runUp() {
    await this.connect();

    const allFiles = await this.getMigrationFiles();
    const executed = await this.getExecutedMigrations();
    const pending = allFiles.filter(file => !executed.includes(file));

    if (pending.length === 0) {
      console.log('✅ No pending migrations');
      await mongoose.disconnect();
      return;
    }

    console.log(`📦 Found ${pending.length} pending migration(s)`);

    for (const file of pending) {
      console.log(`\n⏳ Running: ${file}`);

      try {
        const migration = require(path.join(this.migrationsDir, file));
        await migration.up(mongoose.connection.db);

        // Track migration
        await Migration.create({ name: file });

        console.log(`✅ Completed: ${file}`);
      } catch (error) {
        console.error(`❌ Failed: ${file}`, error);
        await mongoose.disconnect();
        process.exit(1);
      }
    }

    console.log('\n✅ All migrations completed successfully');
    await mongoose.disconnect();
  }

  /**
   * Rollback last migration
   */
  async runDown() {
    await this.connect();

    const executed = await Migration.find().sort({ executedAt: -1 }).limit(1);

    if (executed.length === 0) {
      console.log('✅ No migrations to rollback');
      await mongoose.disconnect();
      return;
    }

    const lastMigration = executed[0];
    console.log(`\n⏳ Rolling back: ${lastMigration.name}`);

    try {
      const migration = require(path.join(this.migrationsDir, lastMigration.name));
      await migration.down(mongoose.connection.db);

      // Remove from tracking
      await Migration.deleteOne({ name: lastMigration.name });

      console.log(`✅ Rolled back: ${lastMigration.name}`);
    } catch (error) {
      console.error(`❌ Rollback failed: ${lastMigration.name}`, error);
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log('\n✅ Rollback completed');
    await mongoose.disconnect();
  }
}

// CLI execution
const command = process.argv[2];
const runner = new MigrationRunner();

if (command === 'up') {
  runner.runUp();
} else if (command === 'down') {
  runner.runDown();
} else {
  console.log('Usage: node runner.js [up|down]');
  process.exit(1);
}
```

#### src/migrations/create.js
```javascript
const fs = require('fs').promises;
const path = require('path');

/**
 * Create a new migration file
 */
async function createMigration() {
  const migrationName = process.argv[2];

  if (!migrationName) {
    console.error('❌ Please provide a migration name');
    console.log('Usage: npm run migrate:create <migration-name>');
    process.exit(1);
  }

  const timestamp = Date.now();
  const fileName = `${timestamp}_${migrationName}.js`;
  const filePath = path.join(__dirname, fileName);

  const template = `/**
 * Migration: ${migrationName}
 * Created: ${new Date().toISOString()}
 */

module.exports = {
  async up(db) {
    console.log('Running migration: ${migrationName}');

    // Add your migration logic here
    // Example:
    // await db.createCollection('collection_name');
    // await db.collection('collection_name').createIndex({ field: 1 }, { unique: true });
  },

  async down(db) {
    console.log('Rolling back migration: ${migrationName}');

    // Add your rollback logic here
    // Example:
    // await db.dropCollection('collection_name');
  }
};
`;

  await fs.writeFile(filePath, template);
  console.log(`✅ Created migration: ${fileName}`);
}

createMigration();
```

### Step 2.2: Example Migrations

#### src/migrations/1704067200000_create_users_collection.js
```javascript
/**
 * Migration: Create Users Collection
 * Created: 2024-01-01
 */

module.exports = {
  async up(db) {
    console.log('Creating users collection...');

    // Create users collection with validation
    await db.createCollection('users', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['name', 'email', 'password', 'role', 'status'],
          properties: {
            name: {
              bsonType: 'string',
              minLength: 2,
              maxLength: 100
            },
            email: {
              bsonType: 'string',
              pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
            },
            password: {
              bsonType: 'string'
            },
            role: {
              enum: ['SUPER_ADMIN', 'MARKETING_ADMIN', 'HR_ADMIN', 'HR_EXECUTIVE', 'VIEWER']
            },
            status: {
              enum: ['active', 'disabled', 'pending']
            }
          }
        }
      }
    });

    // Create indexes
    await db.collection('users').createIndexes([
      { key: { email: 1 }, unique: true },
      { key: { role: 1 } },
      { key: { status: 1 } },
      { key: { createdAt: -1 } }
    ]);

    console.log('✅ Users collection created');
  },

  async down(db) {
    console.log('Dropping users collection...');
    await db.dropCollection('users');
    console.log('✅ Users collection dropped');
  }
};
```

#### src/migrations/1704067300000_create_contacts_collection.js
```javascript
module.exports = {
  async up(db) {
    console.log('Creating contacts collection...');

    await db.createCollection('contacts');

    await db.collection('contacts').createIndexes([
      { key: { phone: 1 }, unique: true },
      { key: { email: 1 }, sparse: true },
      { key: { optInStatus: 1 } },
      { key: { tags: 1 } },
      { key: { createdAt: -1 } }
    ]);

    console.log('✅ Contacts collection created');
  },

  async down(db) {
    console.log('Dropping contacts collection...');
    await db.dropCollection('contacts');
    console.log('✅ Contacts collection dropped');
  }
};
```

#### src/migrations/1704067400000_create_templates_collection.js
```javascript
module.exports = {
  async up(db) {
    console.log('Creating templates collection...');

    await db.createCollection('templates');

    await db.collection('templates').createIndexes([
      { key: { name: 1 }, unique: true },
      { key: { status: 1 } },
      { key: { category: 1 } },
      { key: { createdBy: 1 } },
      { key: { createdAt: -1 } }
    ]);

    console.log('✅ Templates collection created');
  },

  async down(db) {
    await db.dropCollection('templates');
  }
};
```

---

## 3. Reusable Code Architecture

### Step 3.1: Base Controller Pattern

#### src/controllers/base.controller.js
```javascript
/**
 * Base Controller
 * Provides common CRUD operations for all controllers
 */

class BaseController {
  constructor(model) {
    this.model = model;
  }

  /**
   * Get all items with pagination and filtering
   */
  async getAll(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        search = '',
        ...filters
      } = req.query;

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

      // Build search query
      const searchQuery = this.buildSearchQuery(search);
      const filterQuery = this.buildFilterQuery(filters);
      const query = { ...searchQuery, ...filterQuery };

      // Execute query
      const [items, total] = await Promise.all([
        this.model
          .find(query)
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit))
          .populate(this.getPopulateFields()),
        this.model.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: items,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Get single item by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      const item = await this.model
        .findById(id)
        .populate(this.getPopulateFields());

      if (!item) {
        return res.status(404).json({
          success: false,
          error: `${this.model.modelName} not found`
        });
      }

      res.json({
        success: true,
        data: item
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Create new item
   */
  async create(req, res) {
    try {
      const data = {
        ...req.body,
        createdBy: req.user._id
      };

      const item = await this.model.create(data);

      res.status(201).json({
        success: true,
        message: `${this.model.modelName} created successfully`,
        data: item
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Update item by ID
   */
  async update(req, res) {
    try {
      const { id } = req.params;

      const item = await this.model.findByIdAndUpdate(
        id,
        { ...req.body, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!item) {
        return res.status(404).json({
          success: false,
          error: `${this.model.modelName} not found`
        });
      }

      res.json({
        success: true,
        message: `${this.model.modelName} updated successfully`,
        data: item
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Delete item by ID
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      const item = await this.model.findByIdAndDelete(id);

      if (!item) {
        return res.status(404).json({
          success: false,
          error: `${this.model.modelName} not found`
        });
      }

      res.json({
        success: true,
        message: `${this.model.modelName} deleted successfully`
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Build search query (override in child classes)
   */
  buildSearchQuery(search) {
    return {};
  }

  /**
   * Build filter query (override in child classes)
   */
  buildFilterQuery(filters) {
    const cleanFilters = {};
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== '') {
        cleanFilters[key] = filters[key];
      }
    });
    return cleanFilters;
  }

  /**
   * Get fields to populate (override in child classes)
   */
  getPopulateFields() {
    return [];
  }

  /**
   * Handle errors
   */
  handleError(res, error) {
    console.error('Controller Error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: Object.values(error.errors).map(err => err.message)
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid ID format'
      });
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
}

module.exports = BaseController;
```

### Step 3.2: Using Base Controller

#### src/controllers/contact.controller.js
```javascript
const BaseController = require('./base.controller');
const Contact = require('../models/Contact');

class ContactController extends BaseController {
  constructor() {
    super(Contact);
  }

  /**
   * Override search query to search across multiple fields
   */
  buildSearchQuery(search) {
    if (!search) return {};

    return {
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ]
    };
  }

  /**
   * Override populate fields
   */
  getPopulateFields() {
    return ['createdBy', 'assignedTo'];
  }

  /**
   * Custom method: Import contacts from Excel
   */
  async importFromExcel(req, res) {
    try {
      const { contacts } = req.body;

      const results = {
        created: 0,
        updated: 0,
        failed: 0,
        errors: []
      };

      for (const contactData of contacts) {
        try {
          const existing = await Contact.findOne({ phone: contactData.phone });

          if (existing) {
            await Contact.findByIdAndUpdate(existing._id, contactData);
            results.updated++;
          } else {
            await Contact.create({
              ...contactData,
              createdBy: req.user._id,
              source: 'excel'
            });
            results.created++;
          }
        } catch (error) {
          results.failed++;
          results.errors.push({
            phone: contactData.phone,
            error: error.message
          });
        }
      }

      res.json({
        success: true,
        message: 'Import completed',
        data: results
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }

  /**
   * Custom method: Bulk opt-in/opt-out
   */
  async bulkUpdateOptIn(req, res) {
    try {
      const { contactIds, optInStatus } = req.body;

      await Contact.updateMany(
        { _id: { $in: contactIds } },
        {
          optInStatus,
          [optInStatus === 'opted-in' ? 'optInDate' : 'optOutDate']: new Date()
        }
      );

      res.json({
        success: true,
        message: `${contactIds.length} contacts updated`
      });
    } catch (error) {
      this.handleError(res, error);
    }
  }
}

module.exports = new ContactController();
```

### Step 3.3: Base Service Pattern

#### src/services/base.service.js
```javascript
/**
 * Base Service
 * Encapsulates business logic
 */

class BaseService {
  constructor(model) {
    this.model = model;
  }

  /**
   * Find item by ID
   */
  async findById(id, populate = []) {
    let query = this.model.findById(id);

    if (populate.length > 0) {
      populate.forEach(field => {
        query = query.populate(field);
      });
    }

    return await query.exec();
  }

  /**
   * Find items with filters
   */
  async find(filters = {}, options = {}) {
    const {
      page = 1,
      limit = 10,
      sort = { createdAt: -1 },
      populate = []
    } = options;

    const skip = (page - 1) * limit;

    let query = this.model.find(filters).sort(sort).skip(skip).limit(limit);

    if (populate.length > 0) {
      populate.forEach(field => {
        query = query.populate(field);
      });
    }

    const [items, total] = await Promise.all([
      query.exec(),
      this.model.countDocuments(filters)
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Create new item
   */
  async create(data) {
    return await this.model.create(data);
  }

  /**
   * Update item
   */
  async update(id, data) {
    return await this.model.findByIdAndUpdate(
      id,
      { ...data, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete item
   */
  async delete(id) {
    return await this.model.findByIdAndDelete(id);
  }

  /**
   * Count documents
   */
  async count(filters = {}) {
    return await this.model.countDocuments(filters);
  }

  /**
   * Check if item exists
   */
  async exists(filters) {
    const count = await this.model.countDocuments(filters);
    return count > 0;
  }
}

module.exports = BaseService;
```

### Step 3.4: Reusable Middleware

#### src/middleware/async-handler.middleware.js
```javascript
/**
 * Async Handler - Wraps async route handlers to catch errors
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
```

#### src/middleware/pagination.middleware.js
```javascript
/**
 * Pagination Middleware
 * Adds pagination helpers to request
 */
const paginate = (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  req.pagination = {
    page,
    limit,
    skip,
    buildResponse: (items, total) => ({
      data: items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    })
  };

  next();
};

module.exports = paginate;
```

### Step 3.5: Response Formatter

#### src/utils/response.util.js
```javascript
/**
 * Standardized API Response Formatter
 */

class ApiResponse {
  static success(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  static error(res, message = 'Error', statusCode = 500, errors = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
      timestamp: new Date().toISOString()
    });
  }

  static created(res, data, message = 'Created successfully') {
    return this.success(res, data, message, 201);
  }

  static notFound(res, message = 'Resource not found') {
    return this.error(res, message, 404);
  }

  static badRequest(res, message = 'Bad request', errors = null) {
    return this.error(res, message, 400, errors);
  }

  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401);
  }

  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403);
  }

  static paginated(res, items, pagination, message = 'Success') {
    return res.status(200).json({
      success: true,
      message,
      data: items,
      pagination,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = ApiResponse;
```

---

## 4. API Development Best Practices

### Step 4.1: Model Pattern with Plugins

#### src/models/plugins/timestamp.plugin.js
```javascript
/**
 * Timestamp Plugin
 * Automatically adds createdAt and updatedAt fields
 */
module.exports = function timestampPlugin(schema) {
  schema.add({
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  });

  schema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
  });

  schema.pre('findOneAndUpdate', function(next) {
    this.set({ updatedAt: new Date() });
    next();
  });
};
```

#### src/models/plugins/soft-delete.plugin.js
```javascript
/**
 * Soft Delete Plugin
 * Adds soft delete functionality
 */
module.exports = function softDeletePlugin(schema) {
  schema.add({
    deleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    },
    deletedBy: {
      type: schema.obj._id?.type || mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  });

  // Override find methods to exclude deleted items
  schema.pre(/^find/, function(next) {
    if (!this.getOptions().includeDeleted) {
      this.where({ deleted: false });
    }
    next();
  });

  // Add soft delete method
  schema.methods.softDelete = function(userId) {
    this.deleted = true;
    this.deletedAt = new Date();
    this.deletedBy = userId;
    return this.save();
  };

  // Add restore method
  schema.methods.restore = function() {
    this.deleted = false;
    this.deletedAt = null;
    this.deletedBy = null;
    return this.save();
  };
};
```

#### src/models/User.js (Example using plugins)
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const timestampPlugin = require('./plugins/timestamp.plugin');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name must not exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false // Don't include password by default
  },
  role: {
    type: String,
    enum: ['SUPER_ADMIN', 'MARKETING_ADMIN', 'HR_ADMIN', 'HR_EXECUTIVE', 'VIEWER'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'disabled', 'pending'],
    default: 'active'
  },
  phone: String,
  department: String,
  profilePicture: String,
  lastLogin: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Apply plugins
userSchema.plugin(timestampPlugin);

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Instance method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to get public profile
userSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    status: this.status,
    profilePicture: this.profilePicture,
    createdAt: this.createdAt
  };
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

module.exports = mongoose.model('User', userSchema);
```

### Step 4.2: Route Organization

#### src/routes/index.js
```javascript
const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const contactRoutes = require('./contact.routes');
const templateRoutes = require('./template.routes');
const campaignRoutes = require('./campaign.routes');
const messageRoutes = require('./message.routes');
const approvalRoutes = require('./approval.routes');
const reportRoutes = require('./report.routes');
const notificationRoutes = require('./notification.routes');
const profileRoutes = require('./profile.routes');
const webhookRoutes = require('./webhook.routes');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1'
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/contacts', contactRoutes);
router.use('/templates', templateRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/messages', messageRoutes);
router.use('/approvals', approvalRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/profile', profileRoutes);
router.use('/webhooks', webhookRoutes);

module.exports = router;
```

#### src/routes/contact.routes.js (Example)
```javascript
const express = require('express');
const contactController = require('../controllers/contact.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const asyncHandler = require('../middleware/async-handler.middleware');
const paginate = require('../middleware/pagination.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// GET /api/v1/contacts - List all contacts
router.get(
  '/',
  paginate,
  asyncHandler(contactController.getAll.bind(contactController))
);

// GET /api/v1/contacts/:id - Get contact by ID
router.get(
  '/:id',
  asyncHandler(contactController.getById.bind(contactController))
);

// POST /api/v1/contacts - Create contact
router.post(
  '/',
  validate('createContact'),
  asyncHandler(contactController.create.bind(contactController))
);

// PUT /api/v1/contacts/:id - Update contact
router.put(
  '/:id',
  validate('updateContact'),
  asyncHandler(contactController.update.bind(contactController))
);

// DELETE /api/v1/contacts/:id - Delete contact
router.delete(
  '/:id',
  asyncHandler(contactController.delete.bind(contactController))
);

// POST /api/v1/contacts/import - Import from Excel
router.post(
  '/import',
  authorize('contact.import'),
  asyncHandler(contactController.importFromExcel.bind(contactController))
);

// PATCH /api/v1/contacts/bulk/opt-in - Bulk opt-in/out
router.patch(
  '/bulk/opt-in',
  authorize('contact.manage'),
  asyncHandler(contactController.bulkUpdateOptIn.bind(contactController))
);

module.exports = router;
```

---

## 5. Error Handling & Logging

### Step 5.1: Global Error Handler

#### src/middleware/error.middleware.js
```javascript
const logger = require('../utils/logger.util');

/**
 * Error Types
 */
class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?._id
  });

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    error = new ValidationError('Validation failed', errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    error = new ValidationError(`${field} already exists`);
  }

  // Mongoose cast error (invalid ID)
  if (err.name === 'CastError') {
    error = new ValidationError('Invalid ID format');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new UnauthorizedError('Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    error = new UnauthorizedError('Token expired');
  }

  // Send response
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    errors: error.errors,
    timestamp: error.timestamp || new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * 404 Not Found Handler
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError
};
```

### Step 5.2: Logger Utility

#### src/utils/logger.util.js
```javascript
const winston = require('winston');
const path = require('path');

/**
 * Custom log format
 */
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

/**
 * Console format for development
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

/**
 * Create logger instance
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: [
    // Error logs
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Combined logs
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
});

// Console logging in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat
    })
  );
}

module.exports = logger;
```

---

## 6. Testing Strategy

### Step 6.1: Test Setup

#### tests/setup.js
```javascript
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// Connect to in-memory database before tests
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

// Clear database after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

// Close connection after all tests
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});
```

### Step 6.2: Unit Test Example

#### tests/unit/services/contact.service.test.js
```javascript
const ContactService = require('../../../src/services/contact.service');
const Contact = require('../../../src/models/Contact');

describe('ContactService', () => {
  describe('create', () => {
    it('should create a new contact', async () => {
      const contactData = {
        name: 'John Doe',
        phone: '+919876543210',
        email: 'john@example.com',
        optInStatus: 'opted-in'
      };

      const contact = await ContactService.create(contactData);

      expect(contact).toHaveProperty('_id');
      expect(contact.name).toBe('John Doe');
      expect(contact.phone).toBe('+919876543210');
    });

    it('should throw error for duplicate phone', async () => {
      const contactData = {
        name: 'John Doe',
        phone: '+919876543210',
        optInStatus: 'opted-in'
      };

      await ContactService.create(contactData);

      await expect(ContactService.create(contactData)).rejects.toThrow();
    });
  });

  describe('findByPhone', () => {
    it('should find contact by phone number', async () => {
      await Contact.create({
        name: 'Jane Doe',
        phone: '+911234567890',
        optInStatus: 'opted-in'
      });

      const contact = await ContactService.findByPhone('+911234567890');

      expect(contact).toBeTruthy();
      expect(contact.name).toBe('Jane Doe');
    });
  });
});
```

### Step 6.3: Integration Test Example

#### tests/integration/auth.test.js
```javascript
const request = require('supertest');
const app = require('../../server');
const User = require('../../src/models/User');

describe('Auth API', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'Password123',
          role: 'VIEWER'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: await bcrypt.hash('Password123', 10),
        role: 'VIEWER',
        status: 'active'
      });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Password123'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('token');
    });

    it('should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword'
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
```

---

## 7. Step-by-Step Implementation

### Phase 1: Setup (Day 1-2)

```bash
# Step 1: Create project and install dependencies
npm init -y
npm install express mongoose dotenv cors helmet express-rate-limit
npm install jsonwebtoken bcryptjs joi socket.io bull redis axios

# Step 2: Create folder structure
mkdir -p src/{config,controllers,models,routes,middleware,services,utils,migrations}

# Step 3: Setup .env file
cp .env.example .env
# Edit .env with your credentials

# Step 4: Create server.js
# (Copy from examples above)

# Step 5: Test server
npm run dev
```

### Phase 2: Database & Migrations (Day 3-4)

```bash
# Step 1: Create migration system
# Create files: runner.js, create.js, migration-template.js

# Step 2: Create first migration
npm run migrate:create create_users_collection

# Step 3: Define migration
# Edit the created migration file

# Step 4: Run migration
npm run migrate:up

# Step 5: Verify in MongoDB
mongosh
use wati-platform
show collections
```

### Phase 3: Authentication (Day 5-7)

```bash
# Step 1: Create User model
# src/models/User.js

# Step 2: Create auth controller
# src/controllers/auth.controller.js

# Step 3: Create auth middleware
# src/middleware/auth.middleware.js

# Step 4: Create auth routes
# src/routes/auth.routes.js

# Step 5: Test with Postman/Thunder Client
POST http://localhost:5000/api/v1/auth/register
POST http://localhost:5000/api/v1/auth/login
```

### Phase 4: Core Features (Day 8-20)

```bash
# Repeat for each module: Contacts, Templates, Campaigns, Messages

# Step 1: Create migration
npm run migrate:create create_contacts_collection

# Step 2: Create model
# src/models/Contact.js

# Step 3: Create controller (extend BaseController)
# src/controllers/contact.controller.js

# Step 4: Create routes
# src/routes/contact.routes.js

# Step 5: Test endpoints
GET    /api/v1/contacts
POST   /api/v1/contacts
GET    /api/v1/contacts/:id
PUT    /api/v1/contacts/:id
DELETE /api/v1/contacts/:id
```

### Phase 5: WhatsApp Integration (Day 21-25)

```bash
# Step 1: Setup WhatsApp credentials in .env

# Step 2: Create WhatsApp service
# src/services/whatsapp.service.js

# Step 3: Create webhook controller
# src/controllers/webhook.controller.js

# Step 4: Test sending messages
POST /api/v1/messages/send

# Step 5: Configure webhook with Meta
# Use ngrok for local testing
ngrok http 5000
```

### Phase 6: Background Jobs (Day 26-30)

```bash
# Step 1: Setup Redis

# Step 2: Create campaign queue
# src/queues/campaign.queue.js

# Step 3: Test campaign sending
POST /api/v1/campaigns/:id/send

# Step 4: Monitor queue
# Use Bull Board or Redis CLI
```

### Phase 7: Testing & Deployment (Day 31-40)

```bash
# Step 1: Write unit tests
npm run test

# Step 2: Setup CI/CD (GitHub Actions)

# Step 3: Deploy to production
# Using PM2 or Docker

# Step 4: Configure monitoring
# Setup logging, error tracking
```

---

## 📚 Summary

This guide provides:

✅ **Complete migration system** - Track and manage database changes
✅ **Reusable architecture** - Base controllers, services, middleware
✅ **Best practices** - Error handling, logging, validation
✅ **Testing strategy** - Unit and integration tests
✅ **Step-by-step plan** - 40-day implementation timeline

### Quick Start Commands

```bash
# Development
npm run dev

# Migrations
npm run migrate:create <name>
npm run migrate:up
npm run migrate:down

# Testing
npm test
npm run test:watch

# Production
npm start
```

---

**Ready to build?** Start with Phase 1 and follow the step-by-step guide!
