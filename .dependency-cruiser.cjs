const { readdirSync } = require("node:fs");
const modules = readdirSync("modules", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
module.exports = {
  forbidden: [
    { name: "cycles", severity: "error", from: {}, to: { circular: true } },
    {
      name: "unresolved",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
    ...modules.map((name) => {
      if (!/^[a-z0-9-]+$/.test(name)) throw Error("Invalid module name");
      const prefix = "^modules/" + name + "/";
      return {
        name: "private-" + name,
        severity: "error",
        from: { pathNot: prefix },
        to: {
          path: prefix,
          pathNot: prefix + "(src|dist)/(public|contracts)\\.(ts|js)$",
        },
      };
    }),
    {
      name: "domain-isolation",
      severity: "error",
      from: { path: "/src/domain/" },
      to: { path: "/adapters/|/apps/|^apps/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "node", "default"],
    },
  },
};
