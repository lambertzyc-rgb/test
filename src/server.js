const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const { db, createId, canViewByVisibility } = require("./store");

const port = process.env.PORT || 3000;
const publicDir = path.join(__dirname, "../public");

const sendJson = (res, code, data) => {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

const parseBody = (req) =>
  new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });

const getViewerId = (req) => req.headers["x-user-id"] || "u1";

const serveStatic = (pathname, res) => {
  const filePath = pathname === "/" ? path.join(publicDir, "index.html") : path.join(publicDir, pathname);
  if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath)) return false;

  const ext = path.extname(filePath);
  const map = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8"
  };

  res.writeHead(200, { "Content-Type": map[ext] || "text/plain; charset=utf-8" });
  res.end(fs.readFileSync(filePath));
  return true;
};

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${port}`);

  if (pathname.startsWith("/api/")) {
    const viewerId = getViewerId(req);

    if (req.method === "GET" && pathname === "/api/users") {
      return sendJson(res, 200, db.users);
    }

    if (req.method === "GET" && pathname === "/api/trip-plans") {
      const list = db.tripPlans.filter((plan) =>
        canViewByVisibility({ visibility: plan.visibility, ownerId: plan.creatorId, viewerId })
      );
      return sendJson(res, 200, list);
    }

    if (req.method === "POST" && pathname === "/api/trip-plans") {
      const body = await parseBody(req);
      const { title, destinationName, startDate, endDate, content, visibility, recruitLimit } = body;
      if (!title || !destinationName || !startDate || !endDate || !visibility) {
        return sendJson(res, 400, { message: "缺少必要字段" });
      }
      if (new Date(startDate) <= new Date()) {
        return sendJson(res, 400, { message: "招募计划开始时间必须晚于当前时间" });
      }

      const plan = {
        id: createId("p"),
        creatorId: viewerId,
        title,
        destinationName,
        startDate,
        endDate,
        content: content || "",
        visibility,
        recruitLimit: Number(recruitLimit) || 1,
        memberIds: [viewerId],
        status: "open",
        createdAt: new Date().toISOString()
      };
      db.tripPlans.unshift(plan);
      return sendJson(res, 201, plan);
    }

    if (req.method === "POST" && /^\/api\/trip-plans\/[^/]+\/apply$/.test(pathname)) {
      const planId = pathname.split("/")[3];
      const plan = db.tripPlans.find((p) => p.id === planId);
      if (!plan) return sendJson(res, 404, { message: "计划不存在" });
      if (plan.status !== "open") return sendJson(res, 400, { message: "计划未开放" });
      if (plan.memberIds.length >= plan.recruitLimit) {
        plan.status = "closed";
        return sendJson(res, 400, { message: "人数已满" });
      }
      if (plan.memberIds.includes(viewerId)) return sendJson(res, 400, { message: "你已在该计划中" });

      const body = await parseBody(req);
      const application = {
        id: createId("a"),
        planId: plan.id,
        applicantId: viewerId,
        message: body.message || "希望同行",
        status: "approved",
        createdAt: new Date().toISOString()
      };
      db.tripApplications.push(application);
      plan.memberIds.push(viewerId);
      if (plan.memberIds.length >= plan.recruitLimit) plan.status = "closed";
      return sendJson(res, 201, { application, plan });
    }

    if (req.method === "GET" && pathname === "/api/travel-guides") {
      const list = db.travelGuides.filter((guide) =>
        canViewByVisibility({ visibility: guide.visibility, ownerId: guide.authorId, viewerId })
      );
      return sendJson(res, 200, list);
    }

    if (req.method === "POST" && pathname === "/api/travel-guides") {
      const body = await parseBody(req);
      const { title, destinationName, travelMonth, content, visibility, tags } = body;
      if (!title || !destinationName || !travelMonth || !visibility) {
        return sendJson(res, 400, { message: "缺少必要字段" });
      }
      const guide = {
        id: createId("g"),
        authorId: viewerId,
        title,
        destinationName,
        travelMonth,
        content: content || "",
        visibility,
        tags: Array.isArray(tags) ? tags : [],
        likes: [],
        favorites: [],
        createdAt: new Date().toISOString()
      };
      db.travelGuides.unshift(guide);
      return sendJson(res, 201, guide);
    }

    if (req.method === "POST" && /^\/api\/travel-guides\/[^/]+\/like$/.test(pathname)) {
      const guide = db.travelGuides.find((g) => g.id === pathname.split("/")[3]);
      if (!guide) return sendJson(res, 404, { message: "攻略不存在" });
      if (!guide.likes.includes(viewerId)) guide.likes.push(viewerId);
      return sendJson(res, 200, { likeCount: guide.likes.length });
    }

    if (req.method === "POST" && /^\/api\/travel-guides\/[^/]+\/favorite$/.test(pathname)) {
      const guide = db.travelGuides.find((g) => g.id === pathname.split("/")[3]);
      if (!guide) return sendJson(res, 404, { message: "攻略不存在" });
      if (!guide.favorites.includes(viewerId)) guide.favorites.push(viewerId);
      return sendJson(res, 200, { favoriteCount: guide.favorites.length });
    }

    return sendJson(res, 404, { message: "API Not Found" });
  }

  if (!serveStatic(pathname, res)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  }
});

server.listen(port, () => {
  console.log(`Travel app running at http://localhost:${port}`);
});
