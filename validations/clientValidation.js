const { z } = require('zod');

const createClientSchema = z.object({
    clientId: z.string().min(1),
    capacity: z.number().int().positive(),
    refillRate: z.number().positive(),
    plan: z.enum(["free", "premium", "enterprise"]).optional(),
});

module.exports = {
    createClientSchema,
};