// Proposed studio rates in INR. Edit here, then run node build.mjs.
// Each plan is [starting price, scope line, five inclusions, revision or care limit].
// Extras are [label, price per unit, maximum selectable quantity].
export const tiers=['Launch','Growth','Signature']
export const catalog=[
 {id:'web',label:'Websites',title:'Website design & development',intro:'Choose a starting point for your website. Adjust the pages and features before you request a quote.',
 plans:[
 [25000,'Up to 5 pages','Custom homepage design','Mobile and desktop layouts','Contact form and WhatsApp link','Page titles, sitemap and metadata','Launch and editor handover','1 revision round'],
 [55000,'Up to 10 pages','Custom design for 4 page types','Editable blog or project gallery','Enquiry form and WhatsApp link','Search setup and analytics events','Page speed and mobile checks','2 revision rounds'],
 [110000,'Up to 16 pages','Custom design for 7 page types','Two editable content collections','One CRM connection','One interactive scroll sequence','Analytics and conversion tracking','3 revision rounds']],
 unit:['Extra standard page',3500,15],extras:[['Additional language layout',12000],['Copywriting for up to 5 pages',9000],['Booking calendar embed',5500]],note:'You supply the logo, photos and final text unless copywriting is added. Domain, hosting and paid plugins are separate.'},
 {id:'store',label:'E-commerce',title:'E-commerce stores',intro:'Start with your product catalogue, then choose the checkout and fulfilment tools you need.',
 plans:[
 [45000,'Up to 20 products','Theme styling for one storefront','Mobile product pages','Cart and checkout setup','One payment gateway setup','One shipping zone and order emails','1 revision round'],
 [90000,'Up to 75 products','Custom home and product layouts','Collections and product filters','One payment gateway setup','One courier integration','Coupon setup and sales tracking','2 revision rounds'],
 [180000,'Up to 200 products','Custom storefront theme','Product filters and variants','Two payment methods','Courier and inventory integration','Abandoned checkout email setup','3 revision rounds']],
 unit:['Batch of 10 additional products',2500,15],extras:[['Customer review integration',6000],['Wishlist setup',8000],['Product comparison view',12000]],note:'Provide product data in the agreed template. Platform subscriptions, apps, shipping and transaction fees are separate.'},
 {id:'mobile',label:'Mobile apps',title:'Mobile app development',intro:'Compare a focused Android release with a cross-platform app for customers and staff.',
 plans:[
 [85000,'Android app · up to 5 screens','One user role and core flow','Email sign-in','One existing API connection','Android device testing','Signed Android build','1 design revision round'],
 [175000,'Android and iOS · up to 10 screens','Two user roles','Basic backend and database','Push notifications','One third-party integration','Store submission assistance','2 design revision rounds'],
 [350000,'Android and iOS · up to 18 screens','Up to 3 user roles','Custom backend and database','Admin portal with 3 views','Two third-party integrations','Device testing and store submission','3 design revision rounds']],
 unit:['Extra standard app screen',8500,12],extras:[['Second language layout',18000],['Usage analytics setup',12000],['Biometric sign-in option',15000]],note:'Developer accounts, cloud usage and paid APIs are separate. Store review and approval are controlled by the platforms.'},
 {id:'software',label:'Web apps',title:'Portals & custom software',intro:'Choose the number of workflows and people who need access to your web application.',
 plans:[
 [75000,'One workflow · up to 5 screens','Responsive browser interface','One user role and sign-in','Database for one record type','Create, edit and search records','CSV download','1 design revision round'],
 [165000,'Three workflows · up to 10 screens','Up to 3 permission levels','Database and application API','Admin dashboard','One external integration','CSV reports and email alerts','2 design revision rounds'],
 [325000,'Five workflows · up to 18 screens','Up to 5 permission levels','Custom API and database','Admin and manager dashboards','Two external integrations','Audit history and exports','3 design revision rounds']],
 unit:['Additional standard view',8500,10],extras:[['Single sign-on integration',25000],['One CSV data import',12000],['Branded PDF report',9500]],note:'A workflow is one defined task, such as approving a request. Legacy migration and large ERP projects need individual scoping.'},
 {id:'ai',label:'AI solutions',title:'AI solutions & prototypes',intro:'Test one use case first, or build an assistant that can work with your approved business data.',
 plans:[
 [35000,'One proof of concept','One defined business task','One supplied sample dataset','Existing model or API','Private demo interface','Review of 20 example inputs','1 feedback round'],
 [85000,'One website assistant','Up to 50 supplied text documents','Embedded chat interface','Human handoff by email','Conversation feedback controls','Review of 50 example inputs','2 feedback rounds'],
 [185000,'Tailored assistant for 2 workflows','Two approved data sources','Two tool or API connections','Review step for sensitive actions','Admin dashboard and usage log','Review of 100 example inputs','3 feedback rounds']],
 unit:['Extra batch of 20 test cases',5500,8],extras:[['Additional language evaluation',14000],['Team training workshop',8000],['Monthly usage report setup',9000]],note:'Model inference, messaging and cloud charges are separate. Computer vision pilots, custom training and regulated use cases need a custom scope.'},
 {id:'automation',label:'Automation',title:'Business automation',intro:'Connect existing tools and reduce manual work across enquiries, approvals and reporting.',
 plans:[
 [25000,'One workflow · up to 3 steps','Two existing tools','One trigger and action sequence','Standard field mapping','Email failure alert','Handover checklist','1 feedback round'],
 [65000,'Up to 3 workflows','Three existing tools','One approval branch','CRM or spreadsheet updates','Run history and failure alerts','Recorded handover','2 feedback rounds'],
 [135000,'Up to 6 workflows','Five existing tools','Two approval branches','One custom API connector','Retry handling and run dashboard','Team handover session','3 feedback rounds']],
 unit:['Additional standard action',3500,10],extras:[['WhatsApp template setup',9500],['Historical data cleanup session',8500],['Extra approval branch',7500]],note:'Software subscriptions, provider approvals and message charges are separate. Your team provides access to the connected systems.'},
 {id:'data',label:'Data analytics',title:'Data analytics & dashboards',intro:'Turn spreadsheets and connected business data into reports your team can explore.',
 plans:[
 [25000,'One dashboard page','One structured spreadsheet','Up to 5 business metrics','Date and category filters','Manual refresh setup','Source file and walkthrough','1 revision round'],
 [55000,'Up to 3 dashboard pages','Two structured data sources','Up to 12 business metrics','Drill-down and comparison views','Scheduled refresh setup','Metric glossary and training','2 revision rounds'],
 [125000,'Up to 6 dashboard pages','Four structured data sources','Up to 25 business metrics','Role-based report views','Scheduled refresh and data checks','Documentation and training','3 revision rounds']],
 unit:['Extra report page',8500,8],extras:[['Additional structured source',12000],['Data cleanup up to 2 hours',4500],['Branded PDF summary',6500]],note:'The estimate assumes access to prepared data. BI licences, gateways and cloud storage are separate.'},
 {id:'ux',label:'UI/UX design',title:'UI/UX & product design',intro:'Plan the user journey and approve a clickable prototype before development starts.',
 plans:[
 [15000,'Up to 5 unique screens','One platform size','One user flow','Wireframes and visual direction','Clickable Figma prototype','Editable design files','1 revision round'],
 [35000,'Up to 12 unique screens','Two core user flows','Wireframes and visual layouts','Clickable Figma prototype','Reusable component set','Developer export and handover','2 revision rounds'],
 [75000,'Up to 24 unique screens','Four user flows','Responsive variants for 6 screens','Interactive Figma prototype','Component library and design tokens','Developer handover workshop','3 revision rounds']],
 unit:['Extra screen design',2800,15],extras:[['Five responsive variants',7000],['Usability testing with 3 supplied users',11500],['Custom set of 10 icons',8000]],note:'These packages cover design. Development, participant recruitment and participant incentives are separate.'},
 {id:'3d',label:'3D & Archviz',title:'3D visualization & walkthroughs',intro:'Compare still images, a guided walkthrough and a browser experience visitors can explore.',
 plans:[
 [15000,'One room or exterior view','Model from supplied plans','Standard material selection','One lighting setup','One draft preview','One final 2K still','1 revision round'],
 [50000,'One residential floor up to 1,200 sq ft','Model from supplied plans','Standard furniture and materials','Three final 2K views','One 30-second guided walkthrough','1080p video export','2 revision rounds'],
 [115000,'One home up to 2,000 sq ft','Optimized interactive 3D model','Browser walkthrough','Up to 5 information hotspots','Touch and desktop controls','Basic website embed','3 revision rounds']],
 unit:['Additional still from the same model',5000,10],extras:[['Second lighting scenario',9000],['One 360° panorama',9500],['Material comparison board',6500]],note:'Supply dimensioned drawings and material references. Site surveys, custom furniture modelling, hosting and editable source files require separate agreement.'},
 {id:'brand',label:'Branding',title:'Brand identity & graphics',intro:'Start with a logo or build a visual identity that works across your website and launch materials.',
 plans:[
 [12000,'Logo identity for one brand','Two initial directions','One final logo','Colour and monochrome variants','Basic colour palette','SVG, PNG and PDF exports','1 revision round'],
 [28000,'Visual identity for one brand','Three initial logo directions','Primary and secondary logo','Colour and typography system','Four social media templates','Mini brand guide and final files','2 revision rounds'],
 [60000,'Brand system and launch kit','Brand positioning workshop','Three initial logo directions','Logo suite and visual guidelines','Eight social media templates','Stationery and pitch deck cover','3 revision rounds']],
 unit:['Extra social post template',1500,12],extras:[['Five-slide presentation template',8500],['One packaging label design',12000],['Animated logo reveal',9500]],note:'Printing, licensed fonts, stock images, naming and trademark work are separate.'},
 {id:'care',label:'Maintenance',title:'Website care & maintenance',monthly:true,intro:'Choose a monthly time allowance for one existing website. Each plan covers scheduled work during business hours.',
 plans:[
 [4500,'Up to 2 hours per month','One website','Monthly update review','Basic availability checks','Backup status review','Minor text or image edits','Monthly activity summary'],
 [9500,'Up to 5 hours per month','One website','Twice-monthly update reviews','Availability and form checks','Backup status review','Content edits and small fixes','Monthly performance summary'],
 [19500,'Up to 10 hours per month','One website','Weekly update reviews','Availability and form checks','Backup and restore test','Small feature improvements','Monthly consultation and report']],
 unit:['Extra support hour per month',2200,10],extras:[['Monthly analytics review',2500],['Monthly accessibility spot check',3500],['Monthly product catalogue edits',4000]],note:'Monthly fees cover the selected time allowance. Hosting, major redesigns, emergency recovery and 24/7 support are outside this scope.'}
]
