module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE,
  paypalClientId: process.env.PAYPAL_CLIENT_ID,
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET,
  r2AccountId: process.env.CLOUDFLARE_R2_ACCOUNT_ID,
  r2AccessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
  r2SecretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
  r2BucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME,
  r2PublicUrl: process.env.CLOUDFLARE_R2_PUBLIC_URL,

  // Platform commission: Coursio's cut of every course sale (default 3%).
  // Instructor receives the remaining (1 - platformFeeRate).
  platformFeeRate: process.env.PLATFORM_FEE_RATE
    ? Number(process.env.PLATFORM_FEE_RATE)
    : 0.03,
};
