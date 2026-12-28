const origin = "https://builtnotconsumed.com";
module.exports = function (config) {
  config.addPassthroughCopy("src/css");
  config.addPassthroughCopy("src/assets");
  config.addGlobalData("origin", origin);
  config.addGlobalData("production", process.env.CONTEXT === "production");
  config.addFilter("date", (value) =>
    new Date(value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }),
  );
  config.addCollection("lessons", (api) =>
    api
      .getAll()
      .filter((p) => p.data.lesson || /src\/lessons\/.*\.md$/.test(p.inputPath))
      .sort((a, b) => b.date - a.date),
  );
  config.addFilter("schema", (title, url, description, lesson) =>
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": lesson ? "Article" : url === "/about/" ? "AboutPage" : "WebPage",
      name: title,
      headline: title,
      url: origin + url,
      description,
      author: {
        "@type": "Person",
        name: "Ryan Jolley",
        url: origin + "/about/",
      },
      publisher: {
        "@type": "Organization",
        name: "Built Not Consumed",
        url: origin + "/",
      },
    }).replaceAll("<", "\\u003c"),
  );
  return { dir: { input: "src", output: "_site", includes: "_includes" } };
};
