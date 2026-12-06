import type {ReportValueFormat} from "./report-value-format";
import {RecordFacts,type RecordFact} from "./record-layout";

/** Descriptive evidence supplied by the owning query; no aggregation or access decisions. */
export type ReportMeasureContext={
 id:string;
 /** Owner-supplied immutable definition revision; optional for simple operational metrics. */
 definitionVersion?:string;
 definition:string;
 unit:ReportValueFormat;
 /** Explicit ISO 4217 source currency for currency/signed-currency measures. */
 currency?:string;
 population:string;
 aggregation:string;
 scope:string;
 period:string;
 timeBasis:string;
 asOf:string;
 source:string;
 verification:string;
 missingValues:string;
 comparison?:string;
 target?:string;
};
/** Compact measure context is safe inside a linked StatCard; no nested interactive controls. */
export function measureContextSummary(context:ReportMeasureContext){
 return context.scope+" · "+context.period+" · As of "+context.asOf;
}
/** Internal renderer shared by chart, geography and document compositions. */
export function ReportMeasureDetails({context}:{context:ReportMeasureContext}){
 const items:RecordFact[]=[
  {label:"Measure ID",value:context.id},{label:"Definition",value:context.definition},
  {label:"Unit",value:context.unit},{label:"Population",value:context.population},
  {label:"Aggregation",value:context.aggregation},{label:"Scope",value:context.scope},
  {label:"Period",value:context.period},{label:"Time basis",value:context.timeBasis},
  {label:"Evidence as of",value:context.asOf},{label:"Source",value:context.source},
  {label:"Verification",value:context.verification},{label:"Missing values",value:context.missingValues}
 ];
 if(context.currency)items.splice(3,0,{label:"Currency",value:context.currency});
 if(context.definitionVersion)items.splice(1,0,{label:"Definition version",value:context.definitionVersion});
 if(context.comparison)items.push({label:"Comparison basis",value:context.comparison});
 if(context.target)items.push({label:"Target basis",value:context.target});
 return <RecordFacts label="Measure context" items={items} columns={2} className="v7-measure-facts"/>;
}

/** Compact screen disclosure, with independently visible print definitions. */
export function ReportMeasureDisclosure({context}:{context:ReportMeasureContext}){
 return <div className="border-t border-border pt-3">
  <details className="print:hidden">
   <summary className="min-h-10 cursor-pointer py-2 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring">Measure definitions and evidence</summary>
   <ReportMeasureDetails context={context}/>
  </details>
  <div className="hidden print:block"><ReportMeasureDetails context={context}/></div>
 </div>;
}
