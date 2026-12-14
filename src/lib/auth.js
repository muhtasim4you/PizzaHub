import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.DATABASE_URI);
const db = client.db(process.env.MONGODB_DATABASE || "pizzahub");

export const auth = betterAuth({
    plugins: [jwt()],
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "customer",
                input: true,
            },
        },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => ({
                    data: {
                        ...user,
                        role: user.role === "vendor" ? "vendor" : "customer",
                    },
                }),
            },
        },
    },
    emailAndPassword: {
        enabled: true,
    },
    session: {
        cookieCache: {
            enabled: true,
            strategy: "jwt",
            maxAge: 7 * 24 * 60 * 60,
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),
});