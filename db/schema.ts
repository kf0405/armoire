import {
    pgTable,
    serial,
    varchar,
    text,
    timestamp,
    pgEnum,
    primaryKey,
} from 'drizzle-orm/pg-core';

import { relations } from 'drizzle-orm';

// ENUM for clothing types for data consistency
export const clothingTypeEnum = pgEnum('clothing_type', [
    'shirt',
    't-shirt',
    'pants',
    'jeans',
    'shorts',
    'jacket',
    'sweater',
    'dress',
    'skirt',
    'shoes',
    'accessory',
]);

// 1. Users Table: Stores user authentication and profile data
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }),
    email: varchar('email', { length: 256 }).notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Wardrobes Table: Each user can have multiple wardrobes (e.g., "Summer," "Work")
export const wardrobes = pgTable('wardrobes', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }).notNull(),
    userId: serial('user_id')
        .references(() => users.id, { onDelete: 'cascade' }) // If a user is deleted, their wardrobes are deleted
        .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. Clothing Pieces Table: The core items in a wardrobe
export const clothingPieces = pgTable('clothing_pieces', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }).notNull(),
    brand: varchar('brand', { length: 256 }),
    type: clothingTypeEnum('type').notNull(),
    imageUrl: text('image_url'), // URL to the image stored in a service like S3 or Cloudinary
    wardrobeId: serial('wardrobe_id')
        .references(() => wardrobes.id, { onDelete: 'cascade' }) // If a wardrobe is deleted, its clothes are deleted
        .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Looks Table: A user-defined collection of clothing pieces
export const looks = pgTable('looks', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }).notNull(),
    userId: serial('user_id')
        .references(() => users.id, { onDelete: 'cascade' }) // If a user is deleted, their looks are deleted
        .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. Looks to Clothing Pieces (Join Table): Handles the many-to-many relationship
// A look can have many clothing pieces, and a piece can be in many looks.
export const looksToClothingPieces = pgTable(
    'looks_to_clothing_pieces',
    {
        lookId: serial('look_id')
            .references(() => looks.id, { onDelete: 'cascade' })
            .notNull(),
        clothingPieceId: serial('clothing_piece_id')
            .references(() => clothingPieces.id, { onDelete: 'cascade' })
            .notNull(),
    },
    (table) => {
        // Restriction so a piece can only be used once in a look
        return {
            pk: primaryKey({ columns: [table.lookId, table.clothingPieceId] }),
        };
    }
);