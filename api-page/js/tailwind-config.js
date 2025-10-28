'use strict';

window.tailwind = window.tailwind || {};
window.tailwind.config = Object.assign({}, window.tailwind.config, {
  theme: {
    extend: {
      fontFamily: {
        mono: [
          'ui-monospace',
          'SF Mono',
          'Cascadia Code',
          'Roboto Mono',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace'
        ]
      }
    }
  }
});
