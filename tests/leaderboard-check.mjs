import assert from 'node:assert';
import { buildLeaderboardFallback } from '../src/lib/leaderboard.ts';

console.log('Running leaderboard fallback checks...');

// Người dùng có XP cao nhất -> hạng 1
const top = buildLeaderboardFallback('Tôi', 100);
assert.strictEqual(top.my_rank, 1, 'XP cao nhất phải đứng hạng 1');
assert.strictEqual(top.top50[0].is_me, true, 'Người dùng phải đứng đầu danh sách');
assert.strictEqual(top.top50[0].rank, 1, 'Hạng đầu phải là 1');

// Người dùng XP thấp nhất -> hạng cuối
const bottom = buildLeaderboardFallback('Tôi', 0);
assert.strictEqual(bottom.my_rank, bottom.top50.length, 'XP thấp nhất phải đứng cuối');

// Hạng liên tục 1..n, giảm dần theo XP, và my_rank khớp vị trí thực
const mid = buildLeaderboardFallback('Tôi', 30);
mid.top50.forEach((u, i) => {
  assert.strictEqual(u.rank, i + 1, 'Hạng phải liên tục từ 1..n');
  if (i > 0) assert.ok(mid.top50[i - 1].xp >= u.xp, 'Danh sách phải giảm dần theo XP');
});
assert.strictEqual(mid.top50.filter((u) => u.is_me).length, 1, 'Chỉ có một người dùng hiện tại');
assert.strictEqual(mid.my_rank, mid.top50.find((u) => u.is_me).rank, 'my_rank phải khớp vị trí người dùng');

console.log('✅ Leaderboard fallback checks passed!');
