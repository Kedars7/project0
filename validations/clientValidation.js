const { z } = require('zod');

const createClientSchema = z.object({
    clientId: z.string().min(1).trim(),
    capacity: z.coerce.number().int().positive(),
    refillRate: z.coerce.number().positive(),
    plan: z.enum(["free", "premium", "enterprise"]).optional(),
});

module.exports = {
    createClientSchema,
};