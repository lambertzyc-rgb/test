const plansEl = document.getElementById("plans");
const planForm = document.getElementById("planForm");

const renderPlans = async () => {
  const plans = await window.api.request("/api/trip-plans");
  plansEl.innerHTML = plans
    .map(
      (p) => `<li>
      <strong>${p.title}</strong>（${p.visibility}）<br/>
      ${p.destinationName} | ${p.startDate} ~ ${p.endDate}<br/>
      成员 ${p.memberIds.length}/${p.recruitLimit} | 状态 ${p.status}
      <div class="row"><button onclick="applyPlan('${p.id}')">申请同行</button></div>
    </li>`
    )
    .join("");
};

window.applyPlan = async (id) => {
  try {
    await window.api.request(`/api/trip-plans/${id}/apply`, {
      method: "POST",
      body: JSON.stringify({ message: "我也想一起去" })
    });
    await renderPlans();
  } catch (error) {
    alert(error.message);
  }
};

if (planForm) {
  planForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      await window.api.request("/api/trip-plans", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      e.target.reset();
      await renderPlans();
    } catch (error) {
      alert(error.message);
    }
  });
}

renderPlans();
