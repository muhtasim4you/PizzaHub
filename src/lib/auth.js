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
                input: false,
            },
            signupRole: {
                type: "string",
                required: false,
                input: true,
            },
        },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const { signupRole, ...userData } = user;
                    return {
                        data: {
                            ...userData,
                            role: signupRole === "vendor" ? "vendor" : "customer",
                        },
                    };
                },
            },
            update: {
                before: async (user) => {
                    const { role, signupRole, ...userData } = user;
                    return { data: userData };
                },
            },
        },
    },
    emailAndPassword: {
        enabled: true,
    },
    session: {
        cookieCache: {
            enabled: false,
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),
});