# Travel Social App MVP

根据产品计划实现的可运行 Demo。

## 已拆分功能页面

- 首页：`/`
- 计划广场：`/pages/plans.html`
- 发布计划：`/pages/publish-plan.html`
- 攻略广场：`/pages/guides.html`
- 发布攻略：`/pages/publish-guide.html`

## 功能覆盖

- 旅行计划发布：地点 + 时间 + 可见性（公开/好友/私密）
- 公开/好友计划可申请同行（人数满员自动关闭）
- 游玩攻略发布：可见性控制 + 标签
- 攻略点赞、收藏

## Run

```bash
npm start
```

打开 <http://localhost:3000>

## 从 0 到 1 的演示流程脚本（10 分钟）

> 目标：完整演示「发计划 -> 招募同行 -> 发攻略 -> 点赞收藏 -> 权限可见性」

### Step 0：启动应用

```bash
npm start
```

### Step 1：打开首页并确认页面拆分

浏览器打开 `http://localhost:3000`，确认能看到以下入口：

- 计划广场
- 发布计划
- 攻略广场
- 发布攻略

### Step 2：用户 u1 发布一个公开招募计划

进入 `/pages/publish-plan.html` 填写并提交：

- 标题：上海周末 CityWalk
- 目的地：上海
- 开始日期：选择未来日期
- 结束日期：开始日期 +1 天
- 人数上限：3
- 可见性：公开招募
- 详情：外滩+武康路+美术馆

提交后下方「我当前可见的计划」应出现新计划。

### Step 3：模拟 u2 申请同行（接口演示）

打开终端执行（保持服务在运行）：

```bash
# 1) 查到最新计划 ID
curl -s http://localhost:3000/api/trip-plans | sed 's/},{/},\n{/g'

# 2) 用 u2 申请同行（将 {PLAN_ID} 替换为上一步 id）
curl -s -X POST "http://localhost:3000/api/trip-plans/{PLAN_ID}/apply" \
  -H 'Content-Type: application/json' \
  -H 'x-user-id: u2' \
  -d '{"message":"我也想一起去"}'
```

返回成功后，刷新 `/pages/plans.html`，成员数会增加。

### Step 4：用户 u1 发布一篇公开攻略

进入 `/pages/publish-guide.html` 填写并提交：

- 标题：苏州两日慢游攻略
- 目的地：苏州
- 游玩月份：任意历史月份
- 可见性：公开发布
- 标签：园林,美食,citywalk
- 正文：交通、住宿、路线和预算建议

提交后下方列表出现新攻略。

### Step 5：在攻略广场点赞 + 收藏

进入 `/pages/guides.html`，对任意攻略点击：

- 点赞
- 收藏

对应计数会即时更新。

### Step 6：验证“仅好友可见”逻辑（接口演示）

先用 u1 发一篇 friends 攻略：

```bash
curl -s -X POST "http://localhost:3000/api/travel-guides" \
  -H 'Content-Type: application/json' \
  -H 'x-user-id: u1' \
  -d '{"title":"仅好友可见攻略","destinationName":"厦门","travelMonth":"2025-08","visibility":"friends","tags":["海边"],"content":"test"}'
```

分别用 u2 / u3 拉取攻略列表：

```bash
# u2 是 u1 好友，应可见
curl -s http://localhost:3000/api/travel-guides -H 'x-user-id: u2'

# u3 不是 u1 好友，不应看到这条 friends 攻略
curl -s http://localhost:3000/api/travel-guides -H 'x-user-id: u3'
```

### Step 7：演示结束检查点

- 有至少 1 条公开计划
- 至少 1 次同行申请成功
- 有至少 1 条公开攻略
- 点赞收藏计数发生变化
- friends 可见性对好友/非好友表现不同

## API（示例）

- `GET /api/trip-plans`
- `POST /api/trip-plans`
- `POST /api/trip-plans/:id/apply`
- `GET /api/travel-guides`
- `POST /api/travel-guides`
- `POST /api/travel-guides/:id/like`
- `POST /api/travel-guides/:id/favorite`

通过请求头 `x-user-id` 切换当前用户（默认 `u1`）。
