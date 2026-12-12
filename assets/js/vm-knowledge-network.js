(function () {
  "use strict";

  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const svgNamespace = "http://www.w3.org/2000/svg";

  document.querySelectorAll("[data-vm-network]").forEach((graph) => {
    const nodes = new Map(
      [...graph.querySelectorAll("[data-vm-network-node]")].map((node) => [node.dataset.vmNetworkNode, node]),
    );
    const edges = [...graph.querySelectorAll(".vm-network-edge")];
    const neighbors = new Map([...nodes.keys()].map((key) => [key, new Set()]));
    const repositories = new Map(
      [...nodes.entries()].filter(([, node]) => node.dataset.repository).map(([key, node]) => [node.dataset.repository, key]),
    );
    const card = graph.closest(".vm-work-skills");
    const nodeLayer = graph.querySelector(".vm-network-nodes");
    if (!card || !nodeLayer) throw new Error("Knowledge network requires its card and node layer");

    // 能力列表和网络节点共用仓库名称，切换语言时仍能找到对应项。
    const links = new Map();
    card.querySelectorAll(".vm-work-capability").forEach((link) => {
      const key = repositories.get(link.pathname.split("/").pop());
      if (key) links.set(link, key);
    });

    const traceLayer = document.createElementNS(svgNamespace, "g");
    traceLayer.setAttribute("class", "vm-network-traces");
    traceLayer.setAttribute("aria-hidden", "true");
    nodeLayer.before(traceLayer);

    const traces = new Map();
    let pointerNode = null;
    let focusedNode = null;
    let lastActive = null;

    edges.forEach((edge) => {
      const from = neighbors.get(edge.dataset.from);
      const to = neighbors.get(edge.dataset.to);
      if (!from || !to) throw new Error("Knowledge network edge references an unknown node");
      from.add(edge.dataset.to);
      to.add(edge.dataset.from);

      const trace = document.createElementNS(svgNamespace, "path");
      trace.setAttribute("class", "vm-network-trace");
      trace.setAttribute("d", edge.getAttribute("d"));
      trace.style.setProperty("--vm-trace-length", String(Math.ceil(edge.getTotalLength()) + 2));
      traceLayer.append(trace);
      traces.set(edge, trace);
    });

    nodes.forEach((node) => {
      const disc = node.querySelector(".vm-network-disc");
      if (!disc) throw new Error("Knowledge network node requires a visible disc");
      const ripple = document.createElementNS(svgNamespace, "circle");
      ripple.setAttribute("class", "vm-network-ripple");
      ripple.setAttribute("r", disc.getAttribute("r"));
      ripple.setAttribute("aria-hidden", "true");
      disc.before(ripple);
    });

    function render() {
      const active = pointerNode || focusedNode;
      graph.classList.toggle("has-active-node", Boolean(active));
      links.forEach((key, link) => link.classList.toggle("is-network-active", key === active));

      const connectedEdges = edges.filter(
        (edge) => active && (edge.dataset.from === active || edge.dataset.to === active),
      );
      const relatedNodes = active ? neighbors.get(active) : new Set();

      nodes.forEach((node, key) => {
        const isActive = key === active;
        const isRelated = relatedNodes.has(key);
        node.classList.toggle("is-active", isActive);
        node.classList.toggle("is-related", isRelated);
        if (isRelated) {
          node.style.setProperty("--vm-node-delay", `${160 + [...relatedNodes].indexOf(key) * 45}ms`);
        } else {
          node.style.removeProperty("--vm-node-delay");
        }
      });

      edges.forEach((edge) => {
        const connected = Boolean(active && (edge.dataset.from === active || edge.dataset.to === active));
        edge.classList.toggle("is-connected", connected);
        const trace = traces.get(edge);
        if (!connected) {
          trace.classList.remove("is-tracing");
          return;
        }

        const delayIndex = connectedEdges.indexOf(edge);
        const length = trace.style.getPropertyValue("--vm-trace-length");
        trace.style.setProperty("--vm-trace-start", edge.dataset.from === active ? length : `-${length}`);
        trace.style.setProperty("--vm-trace-delay", `${delayIndex * 45}ms`);
        if (lastActive !== active) {
          trace.classList.remove("is-tracing");
        }
      });

      if (lastActive !== active && active) {
        // 在切换节点时重新播放仍然相连的路径。
        traceLayer.getBoundingClientRect();
      }
      connectedEdges.forEach((edge) => traces.get(edge).classList.add("is-tracing"));
      lastActive = active;
    }

    function clearPointer() {
      pointerNode = null;
      render();
    }

    function trackPointer(element, key) {
      element.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch" || !hoverQuery.matches) return;
        pointerNode = key;
        render();
      });
      element.addEventListener("pointerleave", () => {
        if (pointerNode === key) clearPointer();
      });
    }

    nodes.forEach(trackPointer);
    links.forEach((key, link) => trackPointer(link, key));

    graph.addEventListener("pointerleave", clearPointer);
    graph.addEventListener("pointercancel", clearPointer);
    graph.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") clearPointer();
    });

    card.addEventListener("focusin", (event) => {
      pointerNode = null;
      focusedNode = links.get(event.target) || null;
      render();
    });

    card.addEventListener("focusout", (event) => {
      focusedNode = links.get(event.relatedTarget) || null;
      render();
    });

    hoverQuery.addEventListener("change", clearPointer);
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearPointer();
    });
  });
})();
