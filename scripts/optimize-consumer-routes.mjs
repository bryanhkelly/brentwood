import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
const root=resolve(process.argv[2]);
const app=resolve(root,"apps/web/src/app.tsx");
const calendar=resolve(root,"apps/web/src/pages/calendar-page.tsx");
let source=readFileSync(app,"utf8"),calendarSource=readFileSync(calendar,"utf8");
const start=calendarSource.indexOf("export function calendarSources(");
const end=calendarSource.indexOf("\nfunction usePersonalCalendar",start);
if(start<0||end<0)throw Error("Calendar source contract changed");
const helper=calendarSource.slice(start,end).trim();
const calendarLib=resolve(root,"apps/web/src/lib/calendar-sources.ts");
writeFileSync(calendarLib,"import type { PersonalCalendarSource } from '@becomuna/sdk';\n\n"+helper+"\n");
calendarSource=calendarSource.slice(0,start)+ "export { calendarSources } from '../lib/calendar-sources.js';\n\n"+calendarSource.slice(end+1);
calendarSource=calendarSource.replace("import { MeetingLaunchButton }", "import { calendarSources } from '../lib/calendar-sources.js';\nimport { MeetingLaunchButton }");
source=source.replace(/import \{\s*CalendarPage,\s*CalendarEventPage,\s*calendarSources,\s*\} from '\.\/pages\/calendar-page\.js';/, "import { calendarSources } from './lib/calendar-sources.js';");
const pages=[["CalendarPage","calendar-page"],["CalendarEventPage","calendar-page"],["DashboardPage","dashboard-page"],["ClassroomDisplayPage","classroom-display-page"],["GoLinkPage","go-link-page"],["PublicWebsitePage","public-website-page"],["AuthCallbackPage","auth-callback-page"]];
for(const [name,module] of pages){
 source=source.replace(new RegExp("import \\{ "+name+" \\} from '\\\./pages/"+module+"\\.js';\\n","g"),"");
}
const marker="const IntelligencePage = lazy(";
if(!source.includes(marker))throw Error("Route marker changed");
const lazy=pages.map(([name,module])=>"const "+name+" = lazy(() =>\n  import('./pages/"+module+".js').then((module) => ({\n    default: module."+name+",\n  })),\n);").join("\n");
source=source.replace(marker,lazy+"\n\n"+marker);
for(const [name,module] of pages)if(new RegExp("import \\{[^}]*\\b"+name+"\\b[^}]*\\} from '\\\./pages/").test(source))throw Error("Eager import retained: "+name);
writeFileSync(app,source);
writeFileSync(calendar,calendarSource);
