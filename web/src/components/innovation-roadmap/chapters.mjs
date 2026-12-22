// Editorial examples, stored outside the previous team data.
// Set href to the matching, verified public case study when integrating.
export const chapters=[
 {title:'Healthcare technology',short:'Healthcare',project:'Rural Offline Telemedicine',status:'In development',
 summary:'Patients can start in the app or request a clinic slot by SMS. Both routes lead to the same appointment queue.',
 action:'Follow a visit',steps:['A patient enters symptoms for triage in the app, or texts a doctor code to request an appointment.','The doctor reviews the visit. A booking text alone provides no symptom assessment.','If the doctor issues a prescription, the pharmacy can report availability and trigger a patient update.'],
 note:'The illustration uses a sample token. SMS needs network coverage and a connected clinic service.',href:'/portfolio/rural-telemedicine'},
 {title:'Construction intelligence',short:'Construction',project:'Insta360 Site Inspection',status:'In development',
 summary:'Review a 360° site capture, check flagged frames and select the evidence that belongs in an inspection report.',
 action:'See the inspection flow',steps:['A site engineer captures a panoramic view of the work area.','Computer vision highlights frames for a reviewer to inspect.','The reviewer selects useful evidence for the report and dismisses irrelevant frames.'],
 note:'The scan illustrates the review workflow. No live camera is connected.',href:'/portfolio/site-inspection-360'},
 {title:'Architecture & visualization',short:'Architecture',project:'VMAKITEC Archviz',status:'Interactive 3D',
 summary:'Explore a home before construction. Walk through the rooms and compare the relationship between indoor and outdoor spaces.',
 action:'Explore the walkthrough',steps:['Start with the floor plan and dimensions.','Review the exterior, materials and openings in a 3D model.','Move through the space in a browser to discuss design changes before construction.'],
 note:'The miniature is a concept villa. The walkthrough opens in another tab.',href:'https://archviz.vmakitec.tech/'},
 {title:'Environmental technology',short:'Water',project:'Water Management System',status:'Field operations',
 summary:'Bring daily field updates, water sample records and laboratory reports together for technicians and project managers.',
 action:'Trace a sample',steps:['A technician records the collection and daily observations.','The testing record connects readings and supporting laboratory reports.','A manager can review progress and identify missing entries.'],
 note:'This public illustration contains no site records, test values or private dashboard links.',href:'/portfolio/water-management'},
 {title:'Business automation',short:'Business',project:'MultoBill',status:'Retail software',
 summary:'Scan products, review a running total and create a receipt from one mobile checkout flow.',
 action:'Follow a checkout',steps:['The cashier scans a barcode or chooses a product.','The cart updates quantities and the running total.','After checkout, the app generates a receipt for printing.'],
 note:'The receipt shown here is a sample.',href:''},
 {title:'Wearable intelligence',short:'Wearables',project:'MindTwin',status:'In development',
 summary:'Connect a smartwatch to a mobile dashboard and follow how a heart-rate reading moves between devices.',
 action:'Follow a reading',steps:['A paired watch records a heart-rate sample.','The Android companion transfers the reading to the app for syncing.','The phone displays the latest value alongside recent samples.'],
 note:'The watch uses illustrative data. It provides no medical assessment.',href:'/portfolio/mindtwin'}
]
