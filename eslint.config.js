module.exports = [
	{
		ignores: ['node_modules/**', 'api-page/**', 'assets/**']
	},
	{
		files: ['**/*.js'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'commonjs',
			globals: {
				console: 'readonly',
				process: 'readonly',
				require: 'readonly',
				module: 'readonly',
				__dirname: 'readonly',
				setInterval: 'readonly',
				setTimeout: 'readonly',
				clearInterval: 'readonly',
				clearTimeout: 'readonly',
				Buffer: 'readonly',
				apikey: 'writable',
				totalreq: 'writable',
				getBuffer: 'readonly',
				fetchJson: 'readonly',
				runtime: 'readonly'
			}
		},
		rules: {
			'no-unused-vars': 'warn',
			'no-console': 'off',
			'no-undef': 'error',
			'semi': ['warn', 'always'],
			'quotes': ['warn', 'single', { avoidEscape: true }],
			'no-trailing-spaces': 'warn',
			'eol-last': ['warn', 'always']
		}
	}
];
