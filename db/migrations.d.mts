import type { NeonQueryFunction } from "@neondatabase/serverless";
export declare const migrations: { id: string; statements: string[] }[];
export declare function runMigrations(sql: NeonQueryFunction<false, false>): Promise<string[]>;
