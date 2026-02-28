const guidesEl = document.getElementById("guides");
const guideForm = document.getElementById("guideForm");

const renderGuides = async () => {
  const guides = await window.api.request("/api/travel-guides");
  guidesEl.innerHTML = guides
    .map(
      (g) => `<li>
      <strong>${g.title}</strong>（${g.visibility}）<br/>
      ${g.destinationName} | ${g.travelMonth}<br/>
      <span class="tags">${(g.tags || []).join(" / ")}</span><br/>
      👍 ${g.likes.length} | ⭐ ${g.favorites.length}
      <div class="row">
        <button onclick="likeGuide('${g.id}')">点赞</button>
        <button onclick="favGuide('${g.id}')">收藏</button>
      </div>
    </li>`
    )
    .join("");
};

window.likeGuide = async (id) => {
  await window.api.request(`/api/travel-guides/${id}/like`, { method: "POST" });
  await renderGuides();
};

window.favGuide = async (id) => {
  await window.api.request(`/api/travel-guides/${id}/favorite`, { method: "POST" });
  await renderGuides();
};

if (guideForm) {
  guideForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    payload.tags = payload.tags ? payload.tags.split(",").map((x) => x.trim()) : [];
    try {
      await window.api.request("/api/travel-guides", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      e.target.reset();
      await renderGuides();
    } catch (error) {
      alert(error.message);
    }
  });
}

renderGuides();
