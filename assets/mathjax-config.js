window.MathJax = {
  tex: {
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
      Gain: "\\operatorname{Gain}"
    }
  },
  svg: {
    fontCache: "global"
  },
  options: {
    skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"]
  }
};
