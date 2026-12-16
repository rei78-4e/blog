import { visit, SKIP } from "unist-util-visit";

// Wraps each <img> in <span class="img-cap"> and adds the alt text (minus
// `#flag` suffixes) as a caption that CSS reveals on hover.
// A <span> is used instead of <figure> because Markdown puts images inside
// <p>, where block elements are invalid.

const SIZE_FLAGS = ["auto", "small", "medium", "middle", "upper"];
// Containers whose CSS depends on <img> being a direct flex child.
const SKIP_CONTAINERS = ["image-row"];
// Flags marking images that should stay plain (link decorations, etc.).
const PLAIN_FLAGS = ["no-deco", "download", "no-caption"];

const hasClass = (node, name) => {
  // Directive output uses a string `class`; other plugins use `className`.
  const c = node.properties?.className ?? node.properties?.class;
  const list = Array.isArray(c) ? c : String(c ?? "").split(/\s+/);
  return list.includes(name);
};

export default function rehypeImgCaption() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (SKIP_CONTAINERS.some((name) => hasClass(node, name))) return SKIP;
      if (node.tagName !== "img" || !parent || index == null) return;

      const alt = String(node.properties?.alt ?? "");
      const flags = [...alt.matchAll(/#([a-z-]+)/g)].map((m) => m[1]);
      if (flags.some((f) => PLAIN_FLAGS.includes(f))) return;

      const caption = alt.replace(/#[a-z-]+/g, "").replace(/\s+/g, " ").trim();
      if (!caption) return;

      const size = flags.find((f) => SIZE_FLAGS.includes(f));
      parent.children[index] = {
        type: "element",
        tagName: "span",
        properties: {
          className: ["img-cap", ...(size ? [`img-cap--${size}`] : [])],
        },
        children: [
          node,
          {
            type: "element",
            tagName: "span",
            properties: { className: ["img-cap__text"], ariaHidden: "true" },
            children: [{ type: "text", value: caption }],
          },
        ],
      };
      return SKIP;
    });
  };
}
