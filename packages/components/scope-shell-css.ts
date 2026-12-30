import type { Plugin } from 'postcss';

/** Reuse the static source while keeping the package's layout styles inside its hosts. */
export function scopeShellCss(): Plugin {
  const scope = ':where(mai-app-shell, mai-toolbar, [data-mai-toolbar-overlay])';
  return {
    postcssPlugin: 'moreai-scope-shell',
    Once(root) {
      if (!root.source?.input.file?.replaceAll('\\', '/').endsWith('/css/shell.css')) return;
      root.walkRules(rule => {
        if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
        if (rule.nodes.every(node => node.type === 'rule' || node.type === 'comment')) return;
        rule.selectors = rule.selectors.map(selector => {
          if (/\.sidebar-(?:flyout|project-dialog)(?![\w-])/.test(selector)) {
            return selector.replace(/\.sidebar-(?:flyout|project-dialog)(?![\w-])/g, '$&[data-mai-toolbar-overlay]');
          }
          const ancestor = selector.match(/^((?:html|body)(?:(?:\([^)]*\)|\[[^\]]*\]|[^\s(])*)|:is\([^)]*\)|&)\s+/);
          return ancestor ? `${ancestor[0]}${scope} ${selector.slice(ancestor[0].length)}` : `${scope} ${selector}`;
        });
      });
    },
  };
}
