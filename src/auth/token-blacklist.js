// Blacklist ini berlaku selama proses server hidup. Untuk produksi, gunakan penyimpanan persisten.
export const revokedTokens = new Set();
