export const tools = [
  {
    slug: "orbit-dashboard", mode: "dashboard",
    title: "Satellite & Space Debris Dashboard",
    description: "Explore Earth orbit by object type and altitude using OrbitGuard's catalog dashboard and educational 3D visualization.",
    sections: [
      ["Read the catalog, not a collision forecast", "Filter payloads, rocket bodies and debris, then compare altitude bands. The displayed source date describes the catalog snapshot; it is not a claim that every object's position is live. Cataloged objects are not the total population of debris, and a payload is not necessarily an operational satellite."],
      ["Try a comparison", "Start with all objects, select debris, and compare the busiest altitude bands. Record the filters and source date with your result. Return to all objects before comparing another band so that the populations are consistent."],
      ["What does the 3D view mean?", "The scene helps explain orbital geometry and relative crowding. Illustrative paths, marker sizes and risk scores are not operational tracking, conjunction screening or a probability of collision. Use the catalog table for counts rather than counting visible markers."]
    ], guide: "orbital-debris-risk"
  },
  {
    slug: "mission-design-studio", mode: "studio",
    title: "Satellite Mission Design Studio",
    description: "Compare satellite mission templates, adjust priorities, preview orbital designs and export an educational sustainability report.",
    sections: [
      ["Design around a requirement", "Choose a mission objective and target region, then adjust coverage, sustainability and cost priorities. Compare the generated alternatives before selecting a design. These templates support tradeoff exploration, not flight-ready mission optimization."],
      ["Try changing one priority", "Keep the objective and region fixed. Record the recommended option, increase sustainability importance, and compare the ranking again. A useful report explains both the improvement and what coverage or cost tradeoff accompanied it."],
      ["Are coverage and disposal guaranteed?", "No. Coverage and cost are relative model scores, not service availability or a price quotation. A disposal-plan flag records an assumption; it does not demonstrate a successful deorbit or certify compliance. A real mission needs coverage analysis, propulsion margins and a verified disposal assessment."]
    ], guide: "satellite-mission-design"
  },
  {
    slug: "launch-impact-simulator", mode: "simulator",
    title: "Launch Impact Simulator",
    description: "Test how satellite count, altitude and disposal assumptions affect an educational orbital congestion and sustainability assessment.",
    sections: [
      ["Separate the animation from the assessment", "Configure a launch scenario and compare its effect on an altitude band. The launch sequence illustrates mission phases; it is not a validated trajectory or vehicle performance model. The impact assessment uses mission assumptions and catalog context."],
      ["Run a controlled experiment", "Start with a small constellation and a disposal plan. Keep altitude, inclination and lifetime fixed while increasing satellite count, then compare the reports. Next restore the original count and change only the disposal assumption. This separates population effects from end-of-life choices."],
      ["Can this predict a collision?", "No. The score is an educational comparison, not a collision probability or launch approval. Actual conjunction assessment needs time-specific orbital predictions, uncertainty information and expert review. Save the assumptions alongside the result so another reader can reproduce your comparison."]
    ], guide: "launch-impact-simulation"
  }
];

const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function renderToolPage(template, tool) {
  const url = "https://orbitguard.space/" + tool.slug;
  const title = tool.title + " | OrbitGuard";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: tool.title, url, description: tool.description,
        applicationCategory: "EducationalApplication", operatingSystem: "Web browser",
        isAccessibleForFree: true, browserRequirements: "JavaScript and WebGL for interactive visualization",
        isPartOf: { "@id": "https://orbitguard.space/#website" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "OrbitGuard", item: "https://orbitguard.space/" },
        { "@type": "ListItem", position: 2, name: tool.title, item: url }
      ] }
    ]
  };
  let page = template
    .replace(/<title>.*?<\/title>/, "<title>" + escape(title) + "</title>")
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/, "$1" + escape(tool.description))
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g, "$1" + escape(title))
    .replace(/(<meta (?:name|property)="(?:og:description|twitter:description)" content=")[^"]*/g, "$1" + escape(tool.description))
    .replace(/(<link rel="canonical" href=")[^"]*/, "$1" + url)
    .replace(/(<meta property="og:url" content=")[^"]*/, "$1" + url)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '<script type="application/ld+json">' + JSON.stringify(schema) + "</script>")
    .replace('<body class="home-active">', '<body data-entry-mode="' + tool.mode + '">')
    .replace('class="mode-panel active home-mode"', 'class="mode-panel home-mode"')
    .replace('class="mode-panel" id="' + tool.mode + 'Mode"', 'class="mode-panel active" id="' + tool.mode + 'Mode"')
    .replace(/href="#/g, 'href="/#')
    .replace("</main>", '<article class="tool-context tool-reading">' + tool.sections.map(([heading, paragraph]) => "<h2>" + heading + "</h2><p>" + paragraph + "</p>").join("") + '<a href="/guides/' + tool.guide + '.html">Read the detailed guide</a> &middot; <a href="/guides/">All guides</a></article></main>');
  if (tool.mode === "dashboard") {
    page = page.replace("<main>", '<main><header class="tool-context tool-heading"><h1>' + escape(tool.title) + "</h1><p>" + escape(tool.description) + "</p></header>");
  } else {
    const heading = tool.mode === "studio" ? "Mission Design Studio" : "Launch Impact Simulator";
    const tag = tool.mode === "studio" ? "h1" : "h2";
    page = page.replace("<" + tag + ">" + heading + "</" + tag + ">", "<h1>" + escape(tool.title) + "</h1>");
  }
  return page;
}
