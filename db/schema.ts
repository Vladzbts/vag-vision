import {sqliteTable,text} from 'drizzle-orm/sqlite-core'
export const leads=sqliteTable('leads',{id:text('id').primaryKey(),owner:text('owner').notNull(),data:text('data').notNull()})
