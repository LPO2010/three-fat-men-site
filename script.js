const data = window.siteData;

const title = document.querySelector("#title");
const intro = document.querySelector("#intro");
const castList = document.querySelector("#castList");
const actorBar = document.querySelector("#actorBar");
const actorCard = document.querySelector("#actorCard");
const prologueList = document.querySelector("#prologueList");
const globalList = document.querySelector("#globalList");
const sceneIndex = document.querySelector("#sceneIndex");
const sceneList = document.querySelector("#sceneList");

function renderList(target, items) {
  target.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    target.appendChild(li);
  });
}

title.textContent = data.title;
intro.textContent = data.intro;
intro.hidden = !data.intro;
renderList(castList, data.cast);
renderList(prologueList, data.prologue);
renderList(globalList, data.global);

function renderActorCard(actor) {
  actorCard.innerHTML = "";

  if (!actor) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = "Выбери актёра выше, и здесь появятся его роли, реквизит, сцены и заметки.";
    actorCard.appendChild(empty);
    return;
  }

  const title = document.createElement("h3");
  title.textContent = actor.name;
  actorCard.appendChild(title);

  const blocks = [
    ["Роли", actor.roles],
    ["Реквизит и костюм", actor.props],
    ["Сцены", actor.scenes],
    ["Заметки", actor.notes],
  ];

  blocks.forEach(([label, items]) => {
    if (!items || !items.length) {
      return;
    }
    const block = document.createElement("div");
    block.className = "actor-block";
    const heading = document.createElement("h4");
    heading.textContent = label;
    block.appendChild(heading);
    const list = document.createElement("ul");
    renderList(list, items);
    block.appendChild(list);
    actorCard.appendChild(block);
  });
}

actorBar.innerHTML = "";
const allButton = document.createElement("button");
allButton.type = "button";
allButton.className = "actor-chip active";
allButton.textContent = "Все";
actorBar.appendChild(allButton);

function setActiveChip(button) {
  actorBar.querySelectorAll(".actor-chip").forEach((chip) => {
    chip.classList.remove("active");
  });
  button.classList.add("active");
}

function renderScenes(sceneRefs = null) {
  sceneIndex.innerHTML = "";
  sceneList.innerHTML = "";

  data.scenes.forEach((scene, index) => {
    if (sceneRefs && !sceneRefs.includes(scene.summary)) {
      return;
    }

    const sceneId = `scene-${index}`;

    const indexItem = document.createElement("li");
    const indexLink = document.createElement("a");
    indexLink.href = `#${sceneId}`;
    indexLink.textContent = scene.summary;
    indexLink.addEventListener("click", (event) => {
      event.preventDefault();
      const details = document.getElementById(sceneId);
      details.open = true;
      details.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    indexItem.appendChild(indexLink);
    sceneIndex.appendChild(indexItem);

    const details = document.createElement("details");
    details.className = "scene";
    details.id = sceneId;

    const summary = document.createElement("summary");
    summary.className = "scene-summary";
    summary.textContent = scene.summary;
    details.appendChild(summary);

    const inner = document.createElement("div");
    inner.className = "scene-inner";

    if (scene.music) {
      const block = document.createElement("div");
      block.className = "scene-block";
      block.innerHTML = "<h4>Музыка</h4>";

      if (scene.music.length) {
        const list = document.createElement("ul");
        scene.music.forEach((item) => {
          const li = document.createElement("li");
          const link = document.createElement("a");
          link.href = item.url;
          link.textContent = item.label;
          link.addEventListener("click", (event) => {
            event.preventDefault();
            window.location.href = item.url;
          });
          li.appendChild(link);
          list.appendChild(li);
        });
        block.appendChild(list);
      } else {
        const empty = document.createElement("p");
        empty.className = "empty-note";
        empty.textContent = "В файле отдельная музыка для этого куска не указана.";
        block.appendChild(empty);
      }

      inner.appendChild(block);
    }

    if (scene.text) {
      const block = document.createElement("div");
      block.className = "scene-block";
      block.innerHTML = "<h4>Текст сцены</h4>";
      const pre = document.createElement("pre");
      pre.className = "scene-text";
      pre.textContent = scene.text;
      block.appendChild(pre);
      inner.appendChild(block);
    }

    if (scene.today && scene.today.length) {
      const block = document.createElement("div");
      block.className = "scene-block";
      block.innerHTML = "<h4>Сегодня уточнили</h4>";
      const list = document.createElement("ul");
      renderList(list, scene.today);
      block.appendChild(list);
      inner.appendChild(block);
    }

    if (scene.questions && scene.questions.length) {
      const block = document.createElement("div");
      block.className = "scene-block question";
      block.innerHTML = "<h4>Вопрос режиссёру</h4>";
      const list = document.createElement("ul");
      renderList(list, scene.questions);
      block.appendChild(list);
      inner.appendChild(block);
    }

    details.appendChild(inner);
    sceneList.appendChild(details);
  });
}

allButton.addEventListener("click", () => {
  setActiveChip(allButton);
  renderActorCard(null);
  renderScenes();
});

data.actors.forEach((actor) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "actor-chip";
  button.textContent = actor.name;
  button.addEventListener("click", () => {
    setActiveChip(button);
    renderActorCard(actor);
    renderScenes(actor.sceneRefs);
  });
  actorBar.appendChild(button);
});

renderActorCard(null);
renderScenes();
