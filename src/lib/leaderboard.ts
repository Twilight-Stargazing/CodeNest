import type { LeaderboardResponse, LeaderboardUser } from '../types/database';

// Dữ liệu dự phòng khi chưa có dữ liệu server
export const FALLBACK_LEADERBOARD: LeaderboardUser[] = [
  { rank: 1, display_name: 'MinhTrí_Coder', xp: 42, is_me: false },
  { rank: 2, display_name: 'ThanhHang_Dev', xp: 35, is_me: false },
  { rank: 3, display_name: 'BaoNam99', xp: 28, is_me: false },
  { rank: 4, display_name: 'HoangLong_IT', xp: 22, is_me: false },
  { rank: 5, display_name: 'PhuongAnh_Cpp', xp: 18, is_me: false },
];

// Ghép người dùng hiện tại vào danh sách dự phòng rồi xếp hạng lại đồng nhất
export function buildLeaderboardFallback(
  displayName: string,
  xp: number
): LeaderboardResponse {
  const users: LeaderboardUser[] = [
    ...FALLBACK_LEADERBOARD.map((u) => ({ ...u, is_me: false })),
    { rank: 0, display_name: displayName, xp, is_me: true },
  ].sort((a, b) => b.xp - a.xp);

  const top50 = users.map((u, i) => ({ ...u, rank: i + 1 }));
  const me = top50.find((u) => u.is_me);

  return {
    top50,
    my_rank: me?.rank || 0,
    my_xp: xp,
    my_display_name: displayName,
  };
}
