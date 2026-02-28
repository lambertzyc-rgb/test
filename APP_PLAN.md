# 旅行计划与攻略社交 App 方案（MVP）

## 1. 产品定位
这是一个围绕“结伴旅行”与“游玩攻略沉淀”的社交应用：
- 用户可创建**带地点和时间的旅行计划**。
- 发布时可选择可见范围：**公开招募 / 仅好友 / 私密**。
- 用户可发布“已游玩攻略”，同样支持可见范围控制。
- 公开内容会进入平台内容流，供其他用户浏览、点赞、收藏与互动。

---

## 2. 核心功能

### 2.1 旅行计划（Trip Plan）
- 创建计划字段：
  - 标题
  - 目的地（支持地图选点）
  - 出发地（可选）
  - 时间范围（开始-结束）
  - 行程天数（自动计算）
  - 预算区间（可选）
  - 人数需求（目标人数、已报名人数）
  - 计划详情（行程安排、偏好、注意事项）
  - 招募要求（年龄、性别、语言、兴趣标签，可选）
  - 可见性（public / friends / private）

- 可见性逻辑：
  - **公开招募**：发布到广场，可被符合条件用户查看与申请同行。
  - **仅好友**：仅双方互关（好友）可见。
  - **私密**：仅本人可见，不进入任何推荐流。

### 2.2 招募与同行
- 公开或好友可见计划支持：
  - 申请同行（附简短自我介绍）
  - 发起者审核通过/拒绝
  - 成员列表与人数上限控制
  - 行前群聊（MVP 可先做站内会话）

### 2.3 游玩攻略（Travel Guide）
- 发布攻略字段：
  - 标题、封面图、目的地
  - 游玩时间（年月）
  - 正文（景点、交通、住宿、美食、预算）
  - 图片/短视频（MVP 可先图片）
  - 标签（亲子、徒步、城市漫游等）
  - 可见性（public / friends / private）

- 互动能力：
  - 公开攻略支持浏览、点赞、收藏、评论
  - 好友可见攻略仅好友可互动
  - 私密攻略仅作者可见

---

## 3. 角色与权限
- **游客（未登录）**：仅浏览部分公开内容（可选）
- **注册用户**：创建计划、发布攻略、申请同行、点赞收藏
- **发起者**：管理其计划的招募审批
- **管理员（后台）**：内容审核、举报处理、账号处罚

---

## 4. 关键业务规则
1. 计划时间必须晚于当前时间（创建“招募计划”时）。
2. 攻略默认可填写“已完成旅行时间”，不限制过去时间。
3. 私密内容不参与搜索、不参与推荐。
4. 公开计划需支持“已满员”自动停止招募。
5. 用户可随时修改可见范围；从公开改私密后应从公开流下架。
6. 申请同行前需完成基础资料（头像、昵称、自我介绍）。

---

## 5. 数据模型（简化）

### users
- id
- nickname
- avatar_url
- bio
- visibility_settings
- created_at

### friendships
- id
- user_id
- friend_id
- status (pending/accepted/blocked)

### trip_plans
- id
- creator_id
- title
- destination_name
- destination_lat
- destination_lng
- start_date
- end_date
- budget_min / budget_max
- recruit_limit
- recruit_requirements_json
- content
- visibility (public/friends/private)
- status (open/closed/cancelled)
- created_at

### trip_applications
- id
- plan_id
- applicant_id
- message
- status (pending/approved/rejected)
- created_at

### travel_guides
- id
- author_id
- title
- destination_name
- travel_month
- content
- media_urls_json
- tags_json
- visibility (public/friends/private)
- like_count
- favorite_count
- created_at

### guide_likes / guide_favorites / comments
- 常规互动关系表

---

## 6. 推荐与发现（MVP）
- 公开内容流按“发布时间 + 热度”排序。
- 简单个性化：优先展示同城、同兴趣标签、同目的地内容。
- 搜索维度：目的地、时间、标签、预算区间。

---

## 7. 页面结构（MVP）
1. 首页（公开计划 + 公开攻略混合流）
2. 计划广场（可筛选时间/地点/标签）
3. 攻略广场（可筛选目的地/标签）
4. 发布页（发布计划 / 发布攻略）
5. 消息页（申请通知、评论点赞通知、私信）
6. 我的页面（我的计划、我的攻略、收藏、好友）

---

## 8. 技术方案建议
- 客户端：
  - 跨平台优先：Flutter 或 React Native
- 服务端：
  - Node.js (NestJS) / Java (Spring Boot) / Go（三选一）
- 数据库：
  - MySQL/PostgreSQL（结构化数据）
  - Redis（缓存、计数）
  - 对象存储（图片）
- 地图能力：
  - 高德/Google Maps SDK（按地区选择）
- 审核能力：
  - 图片与文本内容审核接口（防违规）

---

## 9. 里程碑（建议）

### Phase 1（4~6 周）
- 账号体系
- 发布计划/攻略
- 可见范围控制（公开/好友/私密）
- 公开流浏览
- 点赞、收藏

### Phase 2（3~4 周）
- 同行申请与审批
- 好友关系
- 评论与消息通知

### Phase 3（2~4 周）
- 推荐排序优化
- 举报与内容审核后台
- 数据看板（DAU、发布量、转化率）

---

## 10. MVP 成功指标
- D7 留存率
- 人均发布计划数
- 公开计划申请率（申请人数 / 公开计划数）
- 攻略互动率（点赞收藏评论 / 浏览）
- 申请通过后的成行率

---

## 11. 风险与治理
- 安全风险：陌生人结伴需安全提示与举报机制。
- 真实性风险：可引入实名认证（后续阶段）。
- 内容风险：敏感内容与广告刷屏需风控与审核。
- 隐私风险：地理位置与出行时间属于敏感信息，需明确授权。

