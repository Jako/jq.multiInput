const fs = require('fs');
const path = require('path');
const { minify } = require('terser');
const sass = require('sass');
const postcss = require('postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const defaultPreset = require('cssnano/presets/default');

// Read package information dynamically from package.json
const packageJson = require('./package.json');
const dateStr = new Date().toISOString()
    .split('T')[0];

const banner = `/*! ${packageJson.name} * Version: ${packageJson.version} * Build date: ${dateStr} */\n`;

// Helper: Ensure directory structure exists
function ensureDirExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

// Copy a built file to docs, as GitHub Pages only serves that folder
function copyToDocs(file) {
    ensureDirExists('docs/dist');
    fs.copyFileSync(file, path.join('docs/dist', path.basename(file)));
}

// Helper function to compile scripts
async function compileScripts(files, dest, filename) {
    console.log('Compiling scripts...');
    let combinedCode = files.map(f => fs.readFileSync(f, 'utf8'))
        .join('\n');
    const minified = await minify(combinedCode, {
        mangle: true,
        compress: true,
        format: {
            comments: false,
        },
    });
    const finalCode = banner + minified.code;
    ensureDirExists(dest);
    filename = filename.replace(/(\.\w+)$/i, '.min$1');
    fs.writeFileSync(path.join(dest, filename), finalCode, 'utf8');
    copyToDocs(path.join(dest, filename));
}

// Helper function to compile, autoprefix and minify Sass
async function compileSass(src, dest, filename) {
    console.log('Compiling Sass & processing CSS...');
    const sassResult = sass.compile(src, { style: 'expanded' });
    const postcssResult = await postcss([
        autoprefixer(),
        cssnano({ preset: defaultPreset, options: { discardComments: { removeAll: true } } })
    ])
        .process(sassResult.css, { from: undefined });
    const finalCss = postcssResult.css + '\n' + banner;
    ensureDirExists(dest);
    filename = filename.replace(/(\.\w+)$/i, '.min$1');
    fs.writeFileSync(path.join(dest, filename), finalCss, 'utf8');
    copyToDocs(path.join(dest, filename));
}

async function taskScripts() {
    await compileScripts([
        'src/js/jq.multiinput.js'
    ], 'dist/js/', 'jq.multiinput.js');
}

async function taskSass() {
    await compileSass(
        'src/scss/jq.multiinput.scss',
        'dist/css/',
        'jq.multiinput.css',
    );
}

async function main() {
    const action = process.argv[2];
    if (action === 'scripts') {
        await taskScripts();
    } else if (action === 'sass') {
        await taskSass();
    } else {
        // Default: run both
        await taskScripts();
        await taskSass();
    }
    console.log('Done!');
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
