-- ===========================================================
-- Token Bucket Rate Limiter (Atomic)
--
-- KEYS[1] = bucket:<clientId>
--
-- ARGV[1] = capacity
-- ARGV[2] = refillRate (tokens/sec)
-- ARGV[3] = currentTime (milliseconds)
-- ARGV[4] = bucketTTL (seconds)
-- ===========================================================

local capacity = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local bucketTTL = tonumber(ARGV[4])

-------------------------------------------------------------
-- Read bucket
-------------------------------------------------------------
local bucket = redis.call(
    "HMGET",
    KEYS[1],
    "tokens",
    "lastRefill"
)

local tokens
local lastRefill

-------------------------------------------------------------
-- Initialize bucket if it doesn't exist
-------------------------------------------------------------
if bucket[1] == false or bucket[1] == nil then
    tokens = capacity
    lastRefill = now
else
    tokens = tonumber(bucket[1])
    lastRefill = tonumber(bucket[2])
end

-------------------------------------------------------------
-- Refill tokens
-------------------------------------------------------------
local elapsedSeconds = math.max(0, now - lastRefill) / 1000

local tokensToAdd = elapsedSeconds * refillRate

tokens = math.min(
    capacity,
    tokens + tokensToAdd
)

lastRefill = now

-------------------------------------------------------------
-- Consume one token if available
-------------------------------------------------------------
local allowed = 0

if tokens >= 1 then
    tokens = tokens - 1
    allowed = 1
end

-------------------------------------------------------------
-- Persist updated bucket
-------------------------------------------------------------
redis.call(
    "HSET",
    KEYS[1],
    "tokens",
    tokens,
    "lastRefill",
    lastRefill
)

redis.call(
    "EXPIRE",
    KEYS[1],
    bucketTTL
)

-------------------------------------------------------------
-- Return result
-------------------------------------------------------------
return {
    allowed,
    tokens,
    capacity
}