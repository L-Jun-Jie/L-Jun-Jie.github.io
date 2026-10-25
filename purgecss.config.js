module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
  // Bootstrap constructs tooltip placement classes at runtime.
  safelist: [/^bs-tooltip-/],
  // The playground updates these attributes through the dataset API.
  dynamicAttributes: ["data-satisfies", "data-solver-state"],
};
