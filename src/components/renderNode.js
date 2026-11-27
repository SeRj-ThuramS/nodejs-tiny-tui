export function renderNode(node, width, height) {
    if (typeof node === 'string') return node.split('\n');
    if (node && typeof node.render === 'function') {
        const out = node.render(width, height);
        return Array.isArray(out) ? out : String(out).split('\n');
    }
    return [''];
}
