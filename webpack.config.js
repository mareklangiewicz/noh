var path = require('path');

var distpath = path.resolve(__dirname, 'dist');

var rules = [
    {
        test: /.*\.css$/,
        use: [ 'style-loader', 'css-loader' ]
    }
];

var nohConfig = {
    mode: 'production',
    entry: './src/noh.js',
    output: { path: distpath, filename: 'noh.js', library: "noh.js", libraryTarget: "umd" },
    module: { rules: rules }
};

var nohDocConfig = {
    mode: 'development',
    entry: './src/noh_doc.js',
    output: { path: distpath, filename: 'noh_doc.js' },
    module: { rules: rules }
};

var nohExampleConfig = {
    mode: 'development',
    entry: './src/noh_example.js',
    output: { path: distpath, filename: 'noh_example.js' },
    module: { rules: rules }
};

var nohTestsConfig = {
    mode: 'production',
    entry: './src/noh_tests.js',
    output: { path: distpath, filename: 'noh_tests.js' },
    module: { rules: rules }
};

var nohTestsDevConfig = {
    mode: 'development',
    entry: './src/noh_tests.js',
    output: { path: distpath, filename: 'noh_tests_dev.js' },
    module: { rules: rules }
};

const verifyJQuery = {
    apply(compiler) {
        compiler.hooks.compilation.tap('VerifyJQuery', compilation => {
            compilation.hooks.finishModules.tap('VerifyJQuery', modules => {
                const jquery = [...modules].filter(module =>
                    /[\\/]node_modules[\\/]jquery[\\/](dist|dist-module)[\\/]jquery(?:\.module)?\.js$/.test(module.resource)
                );
                if (jquery.length !== 1) {
                    compilation.errors.push(new Error(`Expected one jQuery module in ${compiler.options.output.filename}, found ${jquery.length}`));
                }
            });
        });
    }
};

module.exports = (env = {}) => {
    if (!env.WEBPACK_SERVE) {
        const builds = [nohConfig, nohDocConfig, nohExampleConfig, nohTestsConfig, nohTestsDevConfig];
        return env.verifyBundles ? builds.map(build => ({ ...build, plugins: [verifyJQuery] })) : builds;
    }

    return {
        ...nohTestsDevConfig,
        output: { ...nohTestsDevConfig.output, filename: 'noh_tests.js', publicPath: '/dist/' },
        devServer: {
            host: '127.0.0.1',
            open: ['/noh_tests.html'],
            static: { directory: __dirname, serveIndex: false }
        }
    };
};
