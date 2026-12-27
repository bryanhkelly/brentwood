import {createServer} from "node:http";
import {createReadStream} from "node:fs";
import {readFile,mkdir,stat,writeFile} from "node:fs/promises";
import {resolve,extname,relative,isAbsolute} from "node:path";
import {chromium} from "playwright";
import {chromiumLaunchOptions} from "./browser-launch.mjs";

// Render the actual static Storybook build, not an independently styled fixture.
const root=resolve("storybook-static");
const out=resolve(process.env.BRENTWOOD_CARD_REVIEW==="1"?"artifacts/card-review":"artifacts/foundation-visual-review");
await mkdir(out,{recursive:true});
const index=JSON.parse(await readFile(resolve(root,"index.json"),"utf8"));
// Flagship capture set: one distinct state per case. Interactive Storybook stories remain the
// regression surface for facilitator/week/prepare/niche chart variants removed from this matrix.
const cases=[
 {id:"enrollment-applications",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"applications-visual-review",ready:{role:"main",name:"Admissions and enrollment"}},
 {id:"enrollment-application-review",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"application-review",ready:{role:"dialog",name:"Maya Bennett"}},
 {id:"enrollment-placements",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"placements-visual-review",ready:{role:"main",name:"Admissions and enrollment"}},
 {id:"enrollment-waitlist",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"waitlist-visual-review",ready:{role:"main",name:"Admissions and enrollment"}},
 {id:"enrollment-capacity",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"capacity-visual-review",ready:{role:"main",name:"Admissions and enrollment"}},
 {id:"enrollment-history",productPage:true,file:"enrollment-operations-page.stories.tsx",story:"history-visual-review",ready:{role:"main",name:"Admissions and enrollment"}},
 {id:"registration-adult",productPage:true,file:"class-registration-page.stories.tsx",story:"adult-registration",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"registration-family",productPage:true,file:"class-registration-page.stories.tsx",story:"family-registration",ready:{role:"main",name:"Algebra I"}},
 {id:"registration-waitlist",productPage:true,file:"class-registration-page.stories.tsx",story:"waitlist-registration",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"registration-held-seat",productPage:true,file:"class-registration-page.stories.tsx",story:"held-seat-registration",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"registration-confirmed",productPage:true,file:"class-registration-page.stories.tsx",story:"confirmed-registration",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"site-profile-page",productPage:true,file:"site-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"North Learning Center"}},
 {id:"program-profile-page",productPage:true,file:"program-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Community Digital Skills"}},
 {id:"course-profile-page",productPage:true,file:"course-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Practical Digital Skills"}},
 {id:"staff-class-overview",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"staff-class-roster",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"roster-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"staff-class-attendance",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"attendance-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"staff-class-gradebook",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"gradebook-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"staff-class-submissions",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"submissions-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"staff-daily-attendance",productPage:true,file:"attendance-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Official daily attendance"}},
 {id:"staff-assessment-scoring",productPage:true,file:"assessment-scoring-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Assessment scoring"}},
 {id:"learner-assignments",productPage:true,file:"learner-work-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Assignments"}},
 {id:"learner-released-grades",productPage:true,file:"learner-work-page.stories.tsx",story:"grades-visual-review",ready:{role:"main",name:"Released grades"}},
 {id:"learner-attendance",productPage:true,file:"learner-records-page.stories.tsx",story:"attendance-visual-review",ready:{role:"main",name:"Alex Morgan"}},
 {id:"learner-transcripts",productPage:true,file:"learner-records-page.stories.tsx",story:"transcript-visual-review",ready:{role:"main",name:"Alex Morgan"}},
 {id:"learner-report-cards",productPage:true,file:"learner-records-page.stories.tsx",story:"report-card-visual-review",ready:{role:"main",name:"Alex Morgan"}},
 {id:"learner-credentials",productPage:true,file:"learner-records-page.stories.tsx",story:"credential-visual-review",ready:{role:"main",name:"Alex Morgan"}},
 {id:"event-profile",productPage:true,file:"event-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Community learning open house"}},
 {id:"study-group-profile",productPage:true,file:"study-group-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Digital skills study circle"}},
 {id:"instructor-portfolio",productPage:true,file:"person-profile-page.stories.tsx",story:"instructor-portfolio-visual-review",ready:{role:"main",name:"Jordan Williams"}},
 {id:"organization-record-page",productPage:true,file:"organization-record-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Central Community Learning"}},
 {id:"deployment-record-page",productPage:true,file:"deployment-record-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Winter digital skills"}},
 {id:"class-administration-page",productPage:true,file:"class-administration-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"record-list-rows",file:"record-list.stories.tsx",story:"row-anatomy",ready:{role:"heading",name:"Educators"}},
 {id:"record-list-roster",file:"record-list.stories.tsx",story:"stacked-roster",ready:{role:"table"}},
 {id:"profile-layout",file:"profile-layout.stories.tsx",story:"institution",ready:{role:"main",name:"North Community University"}},
 {id:"person-profile",productPage:true,file:"person-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Jordan Williams"}},
 {id:"professional-profile",productPage:true,file:"professional-profile-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Jordan Williams"}},
 {id:"class-directory",productPage:true,file:"classes-directory.stories.tsx",story:"visual-review",ready:{role:"main",name:"Classes"}},
 {id:"organization-directory",productPage:true,file:"organizations-directory.stories.tsx",story:"visual-review",ready:{role:"main",name:"Organizations"}},
 {id:"deployment-directory",productPage:true,file:"deployments-directory.stories.tsx",story:"visual-review",ready:{role:"main",name:"Deployments"}},
 {id:"my-learning",productPage:true,file:"my-learning-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"My learning"}},
 {id:"learner-class-pilot",productPage:true,file:"learner-class-page.stories.tsx",story:"recorded-visual-review",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"notifications-page",productPage:true,file:"notifications-page.stories.tsx",story:"visual-review",ready:{role:"main",name:"Notifications"}},
 {id:"brentwood-welcome",file:"welcome.stories.tsx",story:"welcome",ready:{role:"heading",name:"Brentwood Design System V1",level:1}},
 // CARD-CLOSURE: explicitly authorized canonical card evidence.
 {id:"canonical-card-matrix",file:"record-layout.stories.tsx",story:"canonical-card-matrix",ready:{role:"heading",name:"vertical sm"}},
 {id:"card-collection-arrangements",file:"record-layout.stories.tsx",story:"collection-arrangements",ready:{role:"region",name:"shelf collection"}},
 {id:"card-narrow-container",file:"record-layout.stories.tsx",story:"card-in-narrow-container",ready:{role:"heading",name:"Learning opportunity"}},
 // Foundation controls
 {id:"typography",file:"typography.stories.tsx",story:"type-roles",ready:{role:"heading",name:"Page title"}},
 {id:"typography-rtl-script",file:"typography.stories.tsx",story:"right-to-left-script",ready:{role:"heading",name:"لوحة المتعلم"}},
 {id:"feedback",file:"feedback.stories.tsx",story:"default-and-empty",ready:{role:"status",name:"Loading…"}},
 {id:"confirmation",file:"action-dialog.stories.tsx",story:"pending-cannot-dismiss",ready:{role:"dialog",name:"Revoke preview"}},
 {id:"button-hierarchy",file:"button.stories.tsx",story:"action-hierarchy-visual-review",ready:{role:"heading",name:"Button hierarchy"}},
 {id:"semantic-colors",file:"feedback.stories.tsx",story:"semantic-color-families",ready:{role:"heading",name:"Semantic color families"}},
 {id:"product-icons",file:"product-icon.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Product iconography"}},
 {id:"frozen-focus",file:"table.stories.tsx",story:"frozen-focus",ready:{role:"heading",name:"Frozen row focus"}},
 {id:"table-density",file:"table.stories.tsx",story:"density-and-row-identity",ready:{role:"heading",name:"Table density"}},
 {id:"contextual-tooltip",file:"tooltip.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Contextual help"}},
 {id:"contextual-help",file:"tooltip.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Contextual help"}},
 {id:"file-management",file:"file-uploader.stories.tsx",story:"visual-review",ready:{role:"heading",name:"File management"}},
 {id:"image-assets",file:"media-assets.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Image asset management"}},
 {id:"media-geometry",file:"media-assets.stories.tsx",story:"image-geometry-and-fallbacks",ready:{role:"img",name:"Fictional institutional mark"}},
 {id:"rich-content",file:"rich-content.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Rich content editor"}},
 {id:"structured-forms",file:"structured-fields.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Structured form"}},
 {id:"entity-relationships",file:"entity-relationships.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Entity and tag selection"}},
 {id:"scheduling-fields",file:"scheduling-fields.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Scheduling availability"}},
 {id:"communications",file:"communication-fields.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Communications workspace"}},
 {id:"collection-operations",file:"collection-operations.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Collection configuration"}},
 {id:"operation-feedback",file:"operation-feedback.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Background operations"}},
 {id:"record-workflow",file:"record-workflow.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Record versions"}},
 {id:"dashboard-actions",file:"dashboard-actions.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Continue your activity"}},
 {id:"external-integrations",file:"external-integration.stories.tsx",story:"visual-review",ready:{role:"heading",name:"External session setup"}},
 {id:"education-records",file:"education-records.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Noncredit class scores"}},
 {id:"operational-records",file:"operational-records.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Commercial record"}},
 {id:"visual-choices",file:"visual-choice-fields.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Visual identity choices"}},
 {id:"workspace-search",file:"workspace-search.stories.tsx",story:"visual-review",ready:{role:"dialog",name:"Search workspace"}},
 {id:"link-sharing",file:"link-sharing.stories.tsx",story:"visual-review",ready:{role:"heading",name:"QR sharing example"}},
 {id:"facilitated-learning",file:"facilitated-learning.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Facilitated learning example"}},
 {id:"text-annotations",file:"text-annotations.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Text annotations"}},
 {id:"import-review",file:"import-review.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Import preview"}},
 {id:"recipient-selection",file:"recipient-selection.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Choose recipients"}},
 {id:"artifact-workflow-preview",file:"artifact-preview.stories.tsx",story:"visual-review",ready:{role:"heading",name:"Marketing artifact preview"}},
 // Page archetypes
 // Exact name: the row action "Edit Jordan Lee" is also a cell whose name contains that string.
 {id:"collection",file:"administrative-collection.stories.tsx",story:"visual-review",ready:{role:"main",name:"People directory"}},
 {id:"record",file:"record-layout.stories.tsx",story:"applicant-record",ready:{role:"heading",level:1}},
 {id:"record-form",file:"record-form.stories.tsx",story:"visual-review",ready:{role:"main",name:"Edit program information"}},
 {id:"dashboard",file:"executive-dashboard.stories.tsx",story:"visual-review",ready:{role:"main",name:"Community learning overview"}},
 {id:"master-detail-queue",file:"master-detail-workspace.stories.tsx",story:"visual-review",ready:{role:"region",name:"Records in queue"}},
 {id:"master-detail-selected",file:"master-detail-workspace.stories.tsx",story:"visual-review",ready:{role:"region",name:"Records in queue"}},
 {id:"guided-configuration",file:"guided-configuration.stories.tsx",story:"visual-review",ready:{role:"main",name:"Configure a learning program"}},
 {id:"schedule",file:"schedule.stories.tsx",story:"visual-review",ready:{role:"main",name:"Schedule"}},
 {id:"instructional",file:"instructional-workspace.stories.tsx",story:"visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"instructional-activity",file:"instructional-workspace.stories.tsx",story:"visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"assessment",file:"assessment.stories.tsx",story:"visual-review",ready:{role:"main",name:"Information evaluation"}},
 {id:"score-matrix",file:"record-matrix.stories.tsx",story:"score-visual-review",ready:{role:"table",name:"Score matrix"}},
 {id:"attendance-matrix",file:"record-matrix.stories.tsx",story:"attendance-visual-review",ready:{role:"table",name:"Attendance matrix"}},
 {id:"analytical-report",file:"analytical-report.stories.tsx",story:"visual-review",ready:{role:"table",name:"Participation by region exact values"}},
 {id:"resource-library",file:"resource-workspace.stories.tsx",story:"visual-review",ready:{role:"table",name:"Learning resources"}},
 {id:"resource-preview",file:"resource-workspace.stories.tsx",story:"visual-review",ready:{role:"table",name:"Learning resources"}},
 {id:"messages-inbox",productPage:true,file:"communications-pages.stories.tsx",story:"inbox-visual-review",ready:{role:"main",name:"Messages"}},
 {id:"messages-conversation",productPage:true,file:"communications-pages.stories.tsx",story:"conversation-visual-review",ready:{role:"main",name:"Messages"}},
 {id:"class-discussions",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"discussions-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"learner-class-discussions",productPage:true,file:"learner-class-page.stories.tsx",story:"discussions-visual-review",ready:{role:"main",name:"AI & Digital Skills"}},
 {id:"study-group-discussion",productPage:true,file:"study-group-profile-page.stories.tsx",story:"discussion-visual-review",ready:{role:"main",name:"Digital skills study circle"}},
 {id:"message-compose",productPage:true,file:"communications-pages.stories.tsx",story:"compose-visual-review",ready:{role:"dialog",name:"New message"}},
 {id:"announcements",productPage:true,file:"site-profile-page.stories.tsx",story:"announcements-visual-review",ready:{role:"main",name:"North Learning Center"}},
 {id:"announcement-compose",productPage:true,file:"site-profile-page.stories.tsx",story:"announcement-compose",ready:{role:"dialog",name:"New announcement"}},
 {id:"discussion-moderation",productPage:true,file:"staff-class-workspace-page.stories.tsx",story:"discussion-detail-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"conversation",file:"conversation.stories.tsx",story:"visual-review",ready:{role:"region",name:"Records in queue"}},
 {id:"editor-studio",file:"editor-studio.stories.tsx",story:"visual-review",ready:{role:"main",name:"Learning content editor"}},
 {id:"assessment-authoring",file:"editor-studio.stories.tsx",story:"assessment-visual-review",ready:{role:"heading",name:"Practice activity"}},
 // Role and capability flagships (one composition each; variants stay in Storybook)
 {id:"product-shell",file:"product-shell.stories.tsx",story:"visual-review",ready:{role:"main",name:"Workspace overview"}},
 {id:"learner-home",file:"learner-home.stories.tsx",story:"visual-review",ready:{role:"main",name:"Good morning, Alex."}},
 {id:"guardian-home",file:"guardian-home.stories.tsx",story:"visual-review",ready:{role:"main",name:"Family overview"}},
 {id:"teacher-command-center",file:"teaching-workspace.stories.tsx",story:"teacher-command-center-visual-review",ready:{role:"main",name:"Teaching command center"}},
 {id:"teacher-session",file:"teaching-workspace.stories.tsx",story:"teacher-visual-review",ready:{role:"main",name:"Teaching workspace"}},
 {id:"registrar-home",file:"registrar-home.stories.tsx",story:"visual-review",ready:{role:"main",name:"Registrar command center"}},
 {id:"site-leader-home",file:"site-leader-home.stories.tsx",story:"visual-review",ready:{role:"main",name:"Site leader command center"}},
 {id:"program-administrator",file:"program-administrator.stories.tsx",story:"visual-review",ready:{role:"main",name:"Program administration"}},
 {id:"recorded-learning",file:"instructional-workspace.stories.tsx",story:"recorded-visual-review",ready:{role:"main",name:"Digital information skills"}},
 {id:"submission-review",file:"submission-review.stories.tsx",story:"visual-review",ready:{role:"main",name:"Review submitted work"}},
 {id:"calendar-product-month",productPage:true,file:"calendar-page.stories.tsx",story:"month",ready:{role:"main",name:"Calendar"}},
 {id:"calendar-product-week",productPage:true,file:"calendar-page.stories.tsx",story:"week",ready:{role:"main",name:"Calendar"}},
 {id:"calendar-product-agenda",productPage:true,file:"calendar-page.stories.tsx",story:"agenda",ready:{role:"main",name:"Calendar"}},
 {id:"event-directory",productPage:true,file:"collaboration-pages.stories.tsx",story:"events",ready:{role:"main",name:"Interest events"}},
 {id:"study-group-directory",productPage:true,file:"collaboration-pages.stories.tsx",story:"study-groups",ready:{role:"main",name:"Study groups"}},
 {id:"conferences-page",productPage:true,file:"collaboration-pages.stories.tsx",story:"conferences",ready:{role:"main",name:"Parent-teacher conferences"}},
 {id:"calendar-month",file:"calendar-views.stories.tsx",story:"month-visual-review",ready:{role:"table",name:"Month calendar"}},
 {id:"appointment-selection",file:"appointment-selection.stories.tsx",story:"visual-review",ready:{role:"main",name:"Choose a conference time"}},
 {id:"launch-overview",file:"launch-studio.stories.tsx",story:"overview",ready:{role:"main",name:"Launch Studio"}},
 {id:"notification-center",file:"notification-center.stories.tsx",story:"visual-review",ready:{role:"main",name:"Notifications"}},
 {id:"assistant-workspace",file:"assistant-workspace.stories.tsx",story:"visual-review",ready:{role:"main",name:"Ask Becomuna"}},
 {id:"geographic-reporting",file:"geographic-reporting.stories.tsx",story:"visual-review",ready:{role:"main",name:"Geographic opportunity intelligence"}},
 {id:"recipient-distribution",file:"recipient-distribution.stories.tsx",story:"visual-review",ready:{role:"main",name:"Distribute a program update"}},
 // Commercial and enrollment flagships — distinct reference compositions
 {id:"marketplace",file:"marketplace-operations.stories.tsx",story:"marketplace-discovery",ready:{role:"heading",name:"Explore learning"}},
 {id:"purchase",file:"commerce-enrollment.stories.tsx",story:"purchase-visual-review",ready:{role:"heading",name:"Purchase learning"}},
 {id:"billing",file:"billing-admissions.stories.tsx",story:"billing-visual-review",ready:{role:"heading",name:"Invoice INV-1042"}},
 {id:"admissions",file:"billing-admissions.stories.tsx",story:"admission-visual-review",ready:{role:"heading",name:"Community learning program"}},
 {id:"registration",file:"commerce-enrollment.stories.tsx",story:"registration-visual-review",ready:{role:"heading",name:"Digital skills workshop"}},
 {id:"subscription",file:"marketplace-operations.stories.tsx",story:"subscription-visual-review",ready:{role:"heading",name:"Subscription and license"}},
 {id:"registrar-enrollment",file:"marketplace-operations.stories.tsx",story:"registrar-enrollment-visual-review",ready:{role:"heading",name:"Class enrollment management"}},
 {id:"funding-operations",file:"funding-operations.stories.tsx",story:"funding-visual-review",ready:{role:"heading",name:"Community digital skills award"}},
 {id:"benefit-allocation",file:"funding-operations.stories.tsx",story:"benefit-visual-review",ready:{role:"heading",name:"Learner benefit allocation"}},
 {id:"transaction-history",file:"funding-operations.stories.tsx",story:"transactions-visual-review",ready:{role:"heading",name:"Transaction history"}},
 // Brentwood operational completeness
 {id:"account-lifecycle",file:"brentwood-operational-experiences.stories.tsx",story:"account-lifecycle-visual-review",ready:{role:"main",name:"Sign in"}},
 {id:"professional-services",file:"brentwood-operational-experiences.stories.tsx",story:"professional-services-visual-review",ready:{role:"main",name:"Professional services"}},
 {id:"platform-administration",file:"brentwood-operational-experiences.stories.tsx",story:"platform-administration-visual-review",ready:{role:"main",name:"Organization administration"}},
 {id:"campaign-operations",file:"brentwood-operational-experiences.stories.tsx",story:"campaign-operations-visual-review",ready:{role:"main",name:"Campaign operations"}},
 {id:"operational-reporting",file:"brentwood-operational-experiences.stories.tsx",story:"operational-reporting-visual-review",ready:{role:"main",name:"Operational reporting"}},
 // Curated analytics recipes (niche chart stories remain interactive-only)
 {id:"metric-presentation",file:"stat-card.stories.tsx",story:"metric-variants",ready:{role:"heading",name:"Metric presentation"}},
 {id:"signature-metrics",file:"stat-card.stories.tsx",story:"signature-metrics",ready:{role:"heading",name:"Signature intelligence metrics"}},
 {id:"grouped-comparison",file:"report-chart.stories.tsx",story:"grouped-comparison",ready:{role:"table",name:"Completion by program exact values"}},
 {id:"normalized-stacked",file:"report-chart.stories.tsx",story:"normalized-stacked",ready:{role:"table",name:"Completion mix by region exact values"}},
 {id:"signed-variance",file:"report-chart.stories.tsx",story:"signed-variance",ready:{role:"table",name:"Funding variance by region exact values"}},
 {id:"comparative-trend",file:"report-chart.stories.tsx",story:"comparative-trend",ready:{role:"table",name:"Monthly participation comparison exact values"}},
 {id:"national-funding",file:"institutional-reporting.stories.tsx",story:"funding-visual-review",ready:{role:"main",name:"National partnerships & funding"}},
 {id:"funding-document",file:"institutional-reporting.stories.tsx",story:"funding-document",ready:{role:"main",name:"National partnerships & funding"}},
 {id:"versioned-report-document",file:"report-document.stories.tsx",story:"print",ready:{role:"region",name:"Institutional evidence snapshot"}},
 {id:"impact-document",file:"institutional-reporting.stories.tsx",story:"impact-document",ready:{role:"main",name:"Community impact report"}},
];
const widths=[[320,640],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[2560,1440]];
const defaultWidths=[320,390,768,1280,1440];
// Foundation and archetype cases are captured at every governance width (430, 1024, 1920, 2560 too);
// the remaining product cases keep the five representative widths to bound CI time.
const allWidthCases=new Set(["typography","typography-rtl-script","semantic-colors","button-hierarchy","table-density","structured-forms","product-shell","learner-home","record","collection","record-form","dashboard","master-detail-queue","schedule"]);
const requestedCases = process.env.BRENTWOOD_REVIEW_CASES?.split(",");
const requestedWidths = process.env.BRENTWOOD_REVIEW_WIDTHS?.split(",").map(Number);
if(requestedCases?.some(id=>!cases.some(item=>item.id===id)))throw Error("Unknown review capture case");
if(requestedWidths?.some(width=>!widths.some(([w])=>w===width)))throw Error("Unknown review capture width");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".woff2":"font/woff2",".woff":"font/woff",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".ico":"image/x-icon"};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const file=resolve(root,"."+pathname);
  const rel=relative(root,file);
  if(rel===".."||rel.startsWith("../")||rel.startsWith("..\\")||isAbsolute(rel)){res.writeHead(403).end();return;}
  if(!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  res.setHeader("Content-Type",mime[extname(file)]??"application/octet-stream");
  createReadStream(file).pipe(res);
 }catch{res.writeHead(404).end();}
});
await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
let browser;
const results=[];
try{
 browser=await chromium.launch(chromiumLaunchOptions());
 const origin="http://127.0.0.1:"+server.address().port;
 for(const item of cases.filter(item=>!requestedCases||requestedCases.includes(item.id))){
  const entry=Object.values(index.entries).find(e=>e.type==="story"&&e.importPath?.endsWith("/"+item.file)&&e.id.endsWith("--"+item.story));
  if(!entry)throw Error("Missing existing Storybook story: "+item.file+" / "+item.story);
  for(const [width,height] of widths.filter(([width])=>(requestedWidths??(allWidthCases.has(item.id)?widths.map(([w])=>w):defaultWidths)).includes(width))){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:"reduce"});
   const errors=[];
   const filename=item.id+"-"+width+".png";
   let metrics;
   page.on("pageerror",error=>errors.push(error.message));
   try{
    await page.goto(origin+"/iframe.html?id="+encodeURIComponent(entry.id)+"&viewMode=story",{waitUntil:"load"});
    const {role,text,...options}=item.ready;
    let target=page.getByRole(role,options);
    if(text)target=target.filter({hasText:text});
    await target.waitFor({state:"visible",timeout:30000});
    if(item.productPage){
      const shell=page.locator("[data-product-shell]");
      if(await shell.count()!==1||await shell.locator("main").count()!==1||await page.locator("main").count()!==1)throw Error("Product page review requires exactly one ProductShell and one main landmark");
    }
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    // A story's play function keeps changing the canvas after the ready target appears.
    // Capture its settled end state, not whichever step the play has reached.
    await page.waitForFunction(()=>["completed","afterEach","finished","errored","aborted"].includes(globalThis.__STORYBOOK_PREVIEW__?.currentRender?.phase),undefined,{timeout:30000});
    const phase=await page.evaluate(()=>globalThis.__STORYBOOK_PREVIEW__.currentRender.phase);
    if(phase==="errored"||phase==="aborted")throw Error("Story play function "+phase);
    // A tooltip closes shortly after its trigger loses focus or hover, so a play that moves on can leave
    // one on its way out. Capture after it has closed; a tooltip still in use stays.
    await page.waitForFunction(()=>[...document.querySelectorAll('[role="tooltip"]:popover-open')].every(tip=>tip.parentElement?.matches(":hover, :focus-within")),undefined,{timeout:5000});
    if(item.id==="image-assets")await page.getByRole("combobox",{name:"Aspect ratio"}).waitFor({state:"visible"});
    if(item.id==="contextual-tooltip"||item.id==="contextual-help"){
      const isTooltip=item.id==="contextual-tooltip";
      if(isTooltip)await page.getByRole("button",{name:"Export report"}).hover();
      else await page.getByRole("button",{name:"Help: Enrollment capacity"}).click();
      const overlay=isTooltip?page.getByRole("tooltip"):page.getByRole("dialog",{name:"Enrollment capacity"});
      await overlay.waitFor({state:"visible"});
      await page.waitForFunction(()=>{const el=document.querySelector("[popover]:popover-open");if(!el)return false;const b=el.getBoundingClientRect();return b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1;});
    }
    if(item.id==="button-hierarchy"){
      const outline=page.getByRole("button",{name:"Export report",exact:true});
      // Wait for the actual CSS state (including a reduced-motion transition),
      // not a synchronous sample taken immediately after the pointer event.
      const waitColors=async(expected,state)=>{
        const element=await outline.elementHandle();
        try{
          await page.waitForFunction(({element,expected})=>{
            const style=getComputedStyle(element);
            return [style.backgroundColor,style.color,style.borderTopColor].every((color,i)=>color===expected[i]);
          },{element,expected},{timeout:3000});
        }catch(error){
          const actual=await outline.evaluate(el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.color,s.borderTopColor,el.matches(":hover"),el.matches(":active"),matchMedia("(hover: hover)").matches];});
          throw Error("Outlined action "+state+" mismatch: "+actual.join("|"),{cause:error});
        }finally{await element?.dispose();}
      };
      await outline.hover();
      await waitColors(["rgb(16, 29, 57)","rgb(255, 255, 255)","rgb(16, 29, 57)"],"hover");
      await page.mouse.down();
      try{
        await waitColors(["rgb(52, 75, 105)","rgb(255, 255, 255)","rgb(52, 75, 105)"],"pressed");
      }finally{await page.mouse.up();}
      await page.mouse.move(0,0);
      await outline.evaluate(el=>el.blur());
      await waitColors(["rgb(255, 255, 255)","rgb(16, 29, 57)","rgb(16, 29, 57)"],"restored");
    }
    if(item.id==="frozen-focus"){
      const region=page.getByRole("region",{name:"Frozen focus matrix"});
      const first=region.getByRole("button",{name:"Score 1",exact:true});
      await first.focus();
      const assertFocus=async i=>{
        try{
          await page.waitForFunction(i=>{
            const el=document.activeElement,region=document.querySelector('[aria-label="Frozen focus matrix"][role="region"]'),identity=region?.querySelector('th[scope="row"]');
            if(!el||!region||!identity||el.textContent!=="Score "+i)return false;
            const e=el.getBoundingClientRect(),r=region.getBoundingClientRect(),h=identity.getBoundingClientRect();
            const left=getComputedStyle(identity).position==="sticky"?Math.max(r.left,h.right):r.left;
            return e.left>=left-1&&e.right<=r.right+1;
          },i,{timeout:3000});
        }catch(error){
          const detail=await region.evaluate(r=>({scrollLeft:r.scrollLeft,active:document.activeElement?.textContent,activeBounds:document.activeElement?.getBoundingClientRect().toJSON(),regionBounds:r.getBoundingClientRect().toJSON(),identity:r.querySelector('th[scope="row"]')?.getBoundingClientRect().toJSON()}));
          throw Error("Focused Score "+i+" is not visible: "+JSON.stringify(detail),{cause:error});
        }
      };
      await assertFocus(1);
      for(let i=2;i<=5;i++){await page.keyboard.press("Tab");await assertFocus(i);}
      if(await region.evaluate(r=>r.scrollLeft)<=0)throw Error("Expected actual horizontal scrolling");
      for(let i=4;i>=1;i--){await page.keyboard.press("Shift+Tab");await assertFocus(i);}
      // Focus movement schedules an animation-frame scroll and the edge cues update on scroll.
      // Wait for both the geometry and rendered cues to settle before capturing the final focus state.
      await region.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
      await page.waitForFunction(()=>{
        const r=document.querySelector('[aria-label="Frozen focus matrix"][role="region"]');
        if(!r)return false;
        const max=r.scrollWidth-r.clientWidth;
        const expected=max<=1?"none":r.scrollLeft<=1?"end":r.scrollLeft>=max-1?"start":"both";
        return r.getAttribute("data-overflow-x")===expected;
      },undefined,{timeout:3000});
      await assertFocus(1);
    }
    if(item.id==="geographic-reporting"){
      // A contained page can still be unusable if flex shrink collapses a field.
      const geography=page.getByRole("combobox",{name:"Delivery geography"});
      const measure=page.getByRole("combobox",{name:"Map measure"});
      const [g,m]=await Promise.all([geography.boundingBox(),measure.boundingBox()]);
      if(!g||!m||g.width<180||m.width<180)throw Error("Geography controls collapsed: "+JSON.stringify({width,g,m}));
      if(width<=390&&m.y<g.y+g.height)throw Error("Geography controls must stack on narrow screens: "+JSON.stringify({width,g,m}));
    }
    if(item.id==="product-shell"){
      const geometry=await page.locator('header[aria-label="Product top bar"]').evaluate(header=>{
        const context=header.querySelector('[data-product-context]');
        const account=header.querySelector('[data-product-account]');
        const c=context?.getBoundingClientRect(),a=account?.getBoundingClientRect();
        // The approved shell wraps by content: the account may share the row only when the workspace
        // context fits untruncated beside it (6b6c4b2a). Check that rule directly at every width.
        const truncated=!!context&&[context,...context.querySelectorAll("*")].some(element=>element.getClientRects().length&&getComputedStyle(element).textOverflow==="ellipsis"&&element.scrollWidth>element.clientWidth+1);
        const sameRow=!!c&&!!a&&a.top<c.bottom;
        const overlap=sameRow&&a.left<c.right&&a.right>c.left;
        return {height:header.getBoundingClientRect().height,contextWidth:c?.width,contextBottom:c?.bottom,accountTop:a?.top,sameRow,overlap,truncated};
      });
      if(geometry.height>180||geometry.contextWidth<120||geometry.truncated||geometry.overlap)throw Error("Cramped product top bar: "+JSON.stringify(geometry));
      await page.getByRole("link",{name:"Skip to content"}).focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(()=>{
        const main=document.querySelector("main"),header=document.querySelector('header[aria-label="Product top bar"]');
        return main&&header&&document.activeElement===main&&main.getBoundingClientRect().top>=header.getBoundingClientRect().bottom-1;
      },undefined,{timeout:3000});
    }
    if(item.id==="master-detail-selected"){
      await target.getByRole("button",{name:/Jordan Ellis/}).click();
      const detail=page.getByRole("region",{name:"Selected record details"});
      await detail.getByRole("heading",{name:"Jordan Ellis",exact:true}).waitFor({state:"visible"});
      if(width<768){
        await detail.getByRole("button",{name:"Back to queue"}).waitFor({state:"visible"});
        if(await target.isVisible())throw Error("Narrow selected record should hide the queue");
      }
    }
    if(item.id==="instructional-activity"){
      await page.getByRole("tab",{name:"Activity",exact:true}).click();
      await page.getByRole("tabpanel",{name:"Activity",exact:true}).getByRole("textbox",{name:"Your reflection"}).waitFor({state:"visible"});
    }
    if(["analytical-report","national-funding","signed-variance","comparative-trend","grouped-comparison","normalized-stacked","dashboard","operational-reporting"].includes(item.id)){
      await page.waitForFunction(()=>{
        const plots=[...document.querySelectorAll("[data-report-chart-plot] .recharts-surface")];
        return plots.length>0&&plots.every(plot=>{const box=plot.getBoundingClientRect();return box.width>0&&box.height>0;})&&!document.body.innerText.includes("Loading chart");
      },undefined,{timeout:30000});
    }
    if(item.id==="resource-preview"){
      await target.getByRole("button",{name:"Preview Source evaluation checklist",exact:true}).click();
      await page.getByRole("dialog",{name:"Source evaluation checklist",exact:true}).waitFor({state:"visible"});
    }
    if(item.id==="discussion-moderation"){
      // The reply editor is lazy-loaded after the detail region becomes ready.
      // The formatted composer is required, so its accessible name is "Message (required)".
      await page.getByRole("textbox",{name:/^Message\b/}).waitFor({state:"visible",timeout:30000});
      await page.waitForFunction(()=>!/\bLoading\b/.test(document.body.innerText),undefined,{timeout:30000});
    }
    if(item.id==="conversation"){
      await target.getByRole("button",{name:/Digital skills class/}).click();
      await page.getByRole("textbox",{name:"Message",exact:true}).waitFor({state:"visible"});
    }
    if(item.id==="teacher-session"||item.id==="facilitator-session"){
      await page.getByRole("button",{name:"Open session",exact:true}).click();
      await page.getByRole("combobox",{name:"Alex Morgan attendance",exact:true}).waitFor({state:"visible"});
      if(!await page.getByRole("combobox",{name:"Alex Morgan attendance",exact:true}).isEnabled())throw Error("Attendance remains disabled after opening session");
    }
    if(item.id==="recorded-learning"||item.id==="learner-class-pilot"){
      await page.getByRole("button",{name:"Open recording",exact:true}).click();
      // The click leaves the pointer on the player, which shows, hides and highlights its controls for a pointer.
      await page.mouse.move(0,0);
      await page.waitForFunction(()=>{const video=document.querySelector("video");return !!video&&video.readyState>=2;},undefined,{timeout:30000});
      // The browser draws the player's spinner and controls, script cannot see their state, and a full-page
      // screenshot resizes the page, which redraws them. Wait until the screenshot itself stops changing.
      const deadline=Date.now()+20000;
      for(let previous,same=0;same<4;await page.waitForTimeout(250)){
        const current=await page.screenshot({fullPage:true,animations:"disabled"});
        same=previous?.equals(current)?same+1:0;
        previous=current;
        if(same<4&&Date.now()>deadline)throw Error("Recording player did not settle");
      }
    }
    if(item.id==="program-administrator"){
      const edit=page.getByRole("button",{name:"Edit December independent learning",exact:true});
      const geometry=await edit.evaluate(el=>{
        const region=el.closest('[role="region"]'),r=region?.getBoundingClientRect(),b=el.getBoundingClientRect();
        return {left:b.left,right:b.right,scrollLeft:region?.scrollLeft,regionLeft:r?.left,regionRight:r?.right};
      });
      if(geometry.regionLeft===undefined||geometry.left<geometry.regionLeft-1||geometry.right>geometry.regionRight+1||geometry.scrollLeft!==0)throw Error("Primary offering action requires horizontal scrolling: "+JSON.stringify(geometry));
    }
    if(item.id==="editor-studio"||item.id==="assessment-authoring"){
      const edit=page.getByRole("region",{name:"Content editor"});
      const save=edit.getByRole("button",{name:"Save draft",exact:true});
      await save.waitFor({state:"visible"});
      const position=await save.evaluate(el=>{
        const preview=document.querySelector('aside[aria-label="Content preview"]');
        return preview&&{before:!!(el.compareDocumentPosition(preview)&Node.DOCUMENT_POSITION_FOLLOWING),saveBottom:el.getBoundingClientRect().bottom,previewTop:preview.getBoundingClientRect().top};
      });
      if(!position?.before||(width<=768&&position.saveBottom>position.previewTop))throw Error("Draft controls are not before the preview: "+JSON.stringify(position));
    }
    if(item.id==="learner-home"){
      const values=await page.locator("[data-progress-value]").evaluateAll(nodes=>nodes.map(el=>({text:el.textContent,height:el.getBoundingClientRect().height,line:parseFloat(getComputedStyle(el).lineHeight),width:el.getBoundingClientRect().width,scrollWidth:el.scrollWidth})));
      if(values.some(v=>v.height>v.line+1||v.scrollWidth>v.width+1))throw Error("Progress value wrapped or clipped: "+JSON.stringify(values));
    }
    if(item.id==="dashboard"){
      await page.waitForFunction(()=>{
        const plots=[...document.querySelectorAll("[data-report-chart-plot] .recharts-surface")];
        return plots.length===4&&plots.every(plot=>plot.getBoundingClientRect().width>0&&plot.getBoundingClientRect().height>0);
      },{},{timeout:30000});
      // Verify actual browser print styles with every exact-value disclosure closed.
      await page.emulateMedia({media:"print"});
      try{
        for(const name of ["Learner participation","Participation by region","Completion versus target","Completion outcomes"]){
          await page.getByRole("table",{name:name+" exact values",exact:true}).waitFor({state:"visible",timeout:3000});
        }
        if(await page.locator("[data-report-chart-plot]:visible").count())throw Error("Interactive plot is visible in print");
        await page.getByText("Completion target:",{exact:false}).filter({visible:true}).waitFor({state:"visible",timeout:3000});
        await page.getByText("Distinct active learners at the monthly snapshot",{exact:true}).filter({visible:true}).waitFor({state:"visible",timeout:3000});
      }finally{await page.emulateMedia({media:"screen"});}
    }
    if(["funding-document","versioned-report-document"].includes(item.id)){
      await page.emulateMedia({media:"print"});
      try{
        const names=item.id==="funding-document"?["Committed funding by region","Disbursed funding by region","Allocated benefits by region","Utilized benefits by region","Partner delivery performance"]:["Learner reach by site"];
        for(const name of names)await page.getByRole("table",{name:name+" exact values",exact:true}).waitFor({state:"visible"});
        if(await page.locator("[data-report-chart-plot]:visible").count())throw Error("Interactive plot is visible in print");
        await page.getByText("example-v1",{exact:true}).filter({visible:true}).first().waitFor({state:"visible"});
        if(item.id==="funding-document"&&await page.getByRole("combobox",{name:"Reporting period"}).isVisible())throw Error("Interactive period filter is visible in print");
        if(width===1280)await page.pdf({path:resolve(out,item.id+"-print.pdf"),format:"A4",printBackground:true});
      }finally{await page.emulateMedia({media:"screen"});}
    }
    if(item.id==="impact-document"){
      await page.emulateMedia({media:"print"});
      try{
        await page.getByRole("table",{name:"Completed engagements by region exact values",exact:true}).waitFor({state:"visible"});
        await page.getByRole("table",{name:"Evidence records",exact:true}).waitFor({state:"visible"});
        await page.getByText("Fictional site completion snapshots",{exact:true}).waitFor({state:"visible"});
        if(await page.getByRole("combobox",{name:"Reporting period"}).isVisible())throw Error("Interactive period filter is visible in print");
        if(width===1280)await page.pdf({path:resolve(out,"community-impact-report-print.pdf"),format:"A4",printBackground:true});
      }finally{await page.emulateMedia({media:"screen"});}
    }
    if(item.id==="confirmation"){
      await page.locator('dialog[data-v7-modal-covered]').waitFor({state:"hidden"});
      const covered=page.locator('dialog[data-v7-modal-covered][open]');
      if(await covered.count()!==1)throw Error("Expected mounted covered parent dialog");
    }

    // Deferred features, such as the formatted text editor, show a loading status until their module arrives.
    // No case is meant to show one, so capture after the last has gone.
    await page.waitForFunction(()=>[...document.querySelectorAll('[role="status"]')].every(status=>!status.getClientRects().length||!/\bLoading\b/.test(status.textContent)),undefined,{timeout:30000});
    metrics=await page.evaluate(()=>({
      viewportWidth:innerWidth,documentWidth:document.documentElement.scrollWidth,
      overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)
    }));
    // Elements marked data-visual-volatile (such as the build revision) differ on every commit by design; mask them.
    await page.screenshot({path:resolve(out,filename),fullPage:true,animations:"disabled",mask:[page.locator("[data-visual-volatile]")]});
    results.push({story:entry.id,filename,width,height,...metrics,errors,status:"captured"});
    console.log(filename,JSON.stringify(metrics));
   }catch(error){
    errors.push(error instanceof Error?error.message:String(error));
    // Preserve the failed view and finish the rest of the matrix.
    let captured=false;
    try{await page.screenshot({path:resolve(out,filename),fullPage:true,animations:"disabled",timeout:5000});captured=true;}catch{/* The failure is already recorded; a screenshot is best effort. */}
    results.push({story:entry.id,filename:captured?filename:null,width,height,...metrics,errors,status:"failed"});
    console.error(item.id,width,errors.join("\n"));
   }finally{await page.close();}
  }
 }
}finally{
 await browser?.close();
 await new Promise(resolve=>server.close(resolve));
 await writeFile(resolve(out,"results.json"),JSON.stringify(results,null,2)+"\n");
}
if(results.some(r=>r.errors.length))throw Error("Capture or runtime errors during visual review; see results.json");
if(results.some(r=>r.overflow>1))throw Error("Document-level horizontal overflow detected; see results.json. Internal table scroll regions are permitted.");
console.log("Captured "+results.length+" review screenshots. Visual approval is manual.");
