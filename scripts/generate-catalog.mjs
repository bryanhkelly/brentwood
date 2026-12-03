import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import path from "node:path";
import ts from "typescript";

const cwd=process.cwd();
const entry=path.join(cwd,"src/index.ts");
const configFile=ts.readConfigFile(path.join(cwd,"tsconfig.json"),ts.sys.readFile);
if(configFile.error)throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText,"\n"));
const config=ts.parseJsonConfigFileContent(configFile.config,ts.sys,cwd);
const program=ts.createProgram([entry],config.options);
const checker=program.getTypeChecker();
const source=program.getSourceFile(entry);
const moduleSymbol=source&&checker.getSymbolAtLocation(source);
if(!moduleSymbol)throw new Error("Cannot resolve design system public entry");
// Explicit experimental modules remain discoverable but are not the foundation contract.
const experimentalModules = new Set([
  "workspace/workspace-shell", "workspace/workspace-link-navigation", "workflow/guided-setup-shell",
  "workspace/dashboard-widgets", "workspace/report-chart-marks"
]);
const foundationModules = new Set([
  "ui/button", "ui/input", "ui/textarea", "ui/label", "ui/select", "ui/choice", "ui/field", "ui/tooltip", "ui/modal", "ui/table", "ui/layout", "ui/typography", "ui/product-icon",
  "ui/menu", "ui/combobox", "ui/multiselect", "ui/pagination", "ui/toast", "ui/skeleton", "ui/date-range", "ui/breadcrumbs", "ui/announcement-banner", "ui/form-error-summary", "ui/unsaved-changes",
  "workspace/page-frame", "workspace/notice", "workspace/empty-state", "workspace/query-state", "workspace/directory-bulk-actions", "workspace/filter-bar", "workspace/directory-table", "workspace/create-action", "workspace/page-navigation", "workspace/record-layout", "workspace/workspace-panel", "workspace/action-footer", "workspace/action-dialog", "workspace/context-tray", "workspace/selection-card", "workspace/selection-chip", "workspace/disclosure-section", "workspace/product-shell", "workspace/content-tabs"
]);
// These established flagship widgets retain their existing candidate classification.
const flagshipCandidates=new Set(["DashboardProgress","DashboardTimeline","TimelineEntry","DashboardPreviewList","DashboardPreviewItem","DashboardMediaTile"]);
const exports=checker.getExportsOfModule(moduleSymbol).map(symbol=>{
  const target=symbol.flags & ts.SymbolFlags.Alias?checker.getAliasedSymbol(symbol):symbol;
  const declaration=target.valueDeclaration??target.declarations?.[0];
  if(!declaration)throw new Error("Unresolved public export: "+symbol.name);
  const file=path.relative(cwd,declaration.getSourceFile().fileName).split(path.sep).join("/");
  const value=Boolean(target.flags & ts.SymbolFlags.Value);
  const modulePath=file.replace(/^src\/components\//, "").replace(/\.tsx?$/, "");
   const stability=flagshipCandidates.has(symbol.name)?"candidate":(symbol.name==="DirectoryPage"||experimentalModules.has(modulePath))?"experimental":foundationModules.has(modulePath)?"foundation-candidate":"candidate";
  return {
    name:symbol.name,
    source:file,
    kind:value?"value":"type",
    stability,
    description:ts.displayPartsToString(target.getDocumentationComment(checker))
  };
}).sort((a,b)=>a.name.localeCompare(b.name,"en"));
const pkg=JSON.parse(readFileSync("package.json","utf8"));
const catalog={schemaVersion:1,package:pkg.name,version:pkg.version,status:"candidate",exports};
mkdirSync("dist",{recursive:true});
writeFileSync("dist/catalog.json",JSON.stringify(catalog,null,2)+"\n");
console.log("Generated catalog for "+exports.length+" named public exports.");
