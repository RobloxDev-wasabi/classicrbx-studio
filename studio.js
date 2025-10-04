// === Dependencies ===
// Make sure to include Three.js in your HTML:
// <script src="https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js"></script>

document.addEventListener("DOMContentLoaded", () => {
  const importBtn = document.getElementById("importBtn");
  const explorer = document.getElementById("explorer");
  const properties = document.getElementById("properties");
  const canvas = document.getElementById("studioCanvas");

  // === Setup Three.js Scene ===
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  camera.position.z = 5;

  const light = new THREE.AmbientLight(0xffffff);
  scene.add(light);

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();

  // === Import Handler ===
  importBtn.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        renderExplorer(data);
        render3D(data.Workspace?.Parts || []);
      } catch (err) {
        alert("Invalid file format or parsing error.");
      }
    };
    reader.readAsText(file);
  });

  // === Explorer Renderer ===
  function renderExplorer(data) {
    explorer.innerHTML = "<h2>Explorer</h2>";
    Object.entries(data).forEach(([service, contents]) => {
      const serviceNode = document.createElement("div");
      serviceNode.innerHTML = `<strong>${service}</strong>`;
      Object.entries(contents).forEach(([type, items]) => {
        const list = document.createElement("ul");
        items.forEach(item => {
          const node = document.createElement("li");
          node.textContent = item.name || type;
          node.style.cursor = "pointer";
          node.onclick = () => showProperties(item);
          list.appendChild(node);
        });
        serviceNode.appendChild(list);
      });
      explorer.appendChild(serviceNode);
    });
  }

  // === Properties Viewer ===
  function showProperties(item) {
    properties.innerHTML = `<h2>Properties</h2><pre>${JSON.stringify(item, null, 2)}</pre>`;
    if (item.code) {
      properties.innerHTML += `<h3>Script</h3><pre>${item.code}</pre>`;
    }
  }

  // === 3D Renderer ===
  function render3D(parts) {
    scene.clear();
    scene.add(light);
    parts.forEach(part => {
      const geometry = new THREE.BoxGeometry(part.size?.x || 1, part.size?.y || 1, part.size?.z || 1);
      const material = new THREE.MeshStandardMaterial({ color: part.color || 0x00ff00 });
      const cube = new THREE.Mesh(geometry, material);
      cube.position.set(part.position?.x || 0, part.position?.y || 0, part.position?.z || 0);
      scene.add(cube);
    });
  }
});
