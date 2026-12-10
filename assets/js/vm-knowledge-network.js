(function () {
  "use strict";

  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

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
    let pointerNode = null;
    let focusedNode = null;

    edges.forEach((edge) => {
      const from = neighbors.get(edge.dataset.from);
      const to = neighbors.get(edge.dataset.to);
      if (!from || !to) throw new Error("Knowledge network edge references an unknown node");
      from.add(edge.dataset.to);
      to.add(edge.dataset.from);
    });

    function render() {
      const active = pointerNode || focusedNode;
      graph.classList.toggle("has-active-node", Boolean(active));
      nodes.forEach((node, key) => {
        node.classList.toggle("is-active", key === active);
        node.classList.toggle("is-related", Boolean(active && neighbors.get(active).has(key)));
      });
      edges.forEach((edge) => {
        edge.classList.toggle("is-connected", Boolean(active && (edge.dataset.from === active || edge.dataset.to === active)));
      });
    }

    function clearPointer() {
      pointerNode = null;
      render();
    }

    nodes.forEach((node, key) => {
      node.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch" || !hoverQuery.matches) return;
        pointerNode = key;
        render();
      });
      node.addEventListener("pointerleave", () => {
        if (pointerNode === key) clearPointer();
      });
    });

    graph.addEventListener("pointerleave", clearPointer);
    graph.addEventListener("pointercancel", clearPointer);
    graph.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") clearPointer();
    });

    function keyForLink(target) {
      const link = target.closest(".vm-work-capability");
      if (!link || !card.contains(link)) return null;
      return repositories.get(new URL(link.href).pathname.split("/").pop()) || null;
    }

    card.addEventListener("focusin", (event) => {
      pointerNode = null;
      focusedNode = keyForLink(event.target);
      render();
    });
    card.addEventListener("focusout", (event) => {
      focusedNode = event.relatedTarget instanceof Element ? keyForLink(event.relatedTarget) : null;
      render();
    });

    hoverQuery.addEventListener("change", clearPointer);
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearPointer();
    });
  });
})();
