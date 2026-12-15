// Jest chạy mã dưới dạng CommonJS nên không có `import.meta` (chỉ Vite mới có).
// Chỉ khi chạy test: thay `import.meta` bằng `{ env: {} }` để các file dùng import.meta.env (Login, api...) chạy được.
const viteMetaForJest = ({ types: t }) => ({
  name: 'vite-import-meta-for-jest',
  visitor: {
    MetaProperty(path) {
      const { meta, property } = path.node;
      if (meta.name === 'import' && property.name === 'meta') {
        path.replaceWith(t.objectExpression([t.objectProperty(t.identifier('env'), t.objectExpression([]))]));
      }
    },
  },
});

module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: {
          node: 'current'
        }
      }
    ],
    [
      '@babel/preset-react',
      {
        runtime: 'automatic'
      }
    ]
  ],
  plugins: [
    ...(process.env.NODE_ENV === 'test' ? [viteMetaForJest] : []),
    [
      '@babel/plugin-transform-runtime',
      {
        regenerator: true
      }
    ]
  ]
};
