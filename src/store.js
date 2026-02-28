const now = new Date();
const plusDays = (days) => {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const db = {
  users: [
    { id: "u1", nickname: "Alice", bio: "城市漫游爱好者" },
    { id: "u2", nickname: "Bob", bio: "背包客" },
    { id: "u3", nickname: "Cathy", bio: "摄影党" }
  ],
  friendships: [
    { userId: "u1", friendId: "u2", status: "accepted" },
    { userId: "u2", friendId: "u1", status: "accepted" }
  ],
  tripPlans: [
    {
      id: "p1",
      creatorId: "u1",
      title: "杭州三日轻松游",
      destinationName: "杭州",
      startDate: plusDays(20),
      endDate: plusDays(22),
      recruitLimit: 4,
      memberIds: ["u1"],
      content: "西湖+灵隐寺+city walk",
      visibility: "public",
      status: "open",
      createdAt: new Date().toISOString()
    }
  ],
  tripApplications: [],
  travelGuides: [
    {
      id: "g1",
      authorId: "u2",
      title: "成都美食攻略",
      destinationName: "成都",
      travelMonth: "2025-10",
      content: "火锅、串串、宽窄巷子避坑",
      visibility: "public",
      tags: ["美食", "城市漫游"],
      likes: ["u1"],
      favorites: [],
      createdAt: new Date().toISOString()
    }
  ]
};

const createId = (prefix) => `${prefix}${Math.random().toString(36).slice(2, 8)}`;

const areFriends = (userId, targetId) =>
  db.friendships.some(
    (f) => f.userId === userId && f.friendId === targetId && f.status === "accepted"
  );

const canViewByVisibility = ({ visibility, ownerId, viewerId }) => {
  if (viewerId === ownerId) return true;
  if (visibility === "public") return true;
  if (visibility === "friends") return areFriends(viewerId, ownerId);
  return false;
};

module.exports = {
  db,
  createId,
  areFriends,
  canViewByVisibility
};
