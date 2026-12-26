window.MathJax = {
  loader: {
    load: ["[tex]/bbox", "[tex]/cancel"]
  },
  tex: {
    packages: { "[+]": ["bbox", "cancel"] },
    inlineMath: [["$", "$"], ["\\(", "\\)"]],
    displayMath: [["$$", "$$"], ["\\[", "\\]"]],
    processEscapes: true,
    macros: {
      R: "\\mathbb{R}",
      E: "\\mathbb{E}",
      P: "\\mathbb{P}",
      Var: "\\operatorname{Var}",
      Cov: "\\operatorname{Cov}",
      Corr: "\\operatorname{Corr}",
      argmax: "\\operatorname*{arg\\,max}",
      argmin: "\\operatorname*{arg\\,min}",
      prox: "\\operatorname{prox}",
      sign: "\\operatorname{sign}",
      softmax: "\\operatorname{softmax}",
      Ent: "\\operatorname{Ent}",
      Gini: "\\operatorname{Gini}",
      Gain: "\\operatorname{Gain}",
      hlpink: ["\\bbox[3px, pink]{#1}", 1],
      hlgreen: ["\\bbox[3px, palegreen]{#1}", 1],
      hlyellow: ["\\bbox[3px, palegoldenrod]{#1}", 1],
      hlblue: ["\\bbox[3px, paleturquoise]{#1}", 1]
    }
  },
  svg: {
    fontCache: "global"
  },
  options: {
    skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"]
  }
};
