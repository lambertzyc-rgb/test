const headers = { "Content-Type": "application/json", "x-user-id": "u1" };

window.api = {
  async request(url, options = {}) {
    const res = await fetch(url, { headers, ...options });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "请求失败");
    return data;
  }
};
