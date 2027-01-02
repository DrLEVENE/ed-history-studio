const common=[['Duration','Symptoms began'],['Progression','Course','select',['Sudden onset','Gradual onset','Improving','Worsening','Intermittent','Persistent']],['Treatment before arrival and response','Treatment before arrival']];
const configs={
'Asthma':{fields:[...common,['Possible trigger','Possible trigger'],['Reliever: doses and last use','Reliever use'],['Controller and adherence','Usual controller/adherence'],['Previous admissions / ICU / intubation','Previous asthma history'],['Baseline control / night waking','Baseline asthma control']],sym:['Breathlessness','Wheeze','Cough','Chest tightness','Fever','Sputum production','Pleuritic chest pain','Haemoptysis','Night waking']},
'Chest pain':{fields:[...common,['Site','Pain location'],['Character','Pain character','select',['Pressure','Tightness','Heaviness','Sharp','Burning','Tearing']],['Radiation','Radiation'],['Severity /10','Reported pain severity'],['Aggravating / relieving factors','Aggravating/relieving factors'],['Prior episodes / cardiac history','Previous episodes/cardiac history'],['VTE / aortic risk factors','Relevant risk factors']],sym:['Dyspnoea','Diaphoresis','Nausea/vomiting','Palpitations','Syncope','Fever','Haemoptysis','Unilateral leg swelling','Focal neurological symptoms']},
'Syncope':{fields:[...common,['Position and activity','Position/activity at onset'],['Trigger / prodrome','Trigger/prodrome'],['Duration of unconsciousness','Reported duration of unconsciousness'],['Witness account','Witness description'],['Recovery / confusion duration','Recovery'],['Previous episodes / cardiac history','Relevant history'],['Medication changes / volume loss','Medication/volume loss history']],sym:['Chest pain','Palpitations','Dyspnoea','Head strike','Jerking movements','Lateral tongue bite','Incontinence','Post-event confusion']},
'Suspected stroke':{fields:[['Last known well — date and time','Last known well'],['Symptoms discovered — date and time','Symptoms discovered'],...common,['Side and distribution of deficit','Deficit distribution'],['Baseline function / prior deficits','Baseline function'],['Anticoagulant and last dose','Anticoagulant history'],['Recent bleeding / surgery / head injury','Relevant bleeding/procedure history'],['Witness / collateral account','Collateral history']],sym:['Limb weakness','Facial droop','Numbness','Speech disturbance','Visual disturbance','Diplopia','Ataxia/imbalance','Dysphagia','Severe headache','Seizure','Loss of consciousness']},
'Fall from height':{fields:[['Time of injury','Time of injury'],['Height and landing surface','Fall height/surface'],['Landing position / first impact','Landing/impact'],['Circumstances / symptoms before fall','Circumstances before fall'],['Witness account','Witness account'],['Loss of consciousness / amnesia details','Consciousness/amnesia history'],['Pain sites','Reported pain sites'],['Anticoagulant and last dose','Anticoagulant history'],['Treatment before arrival','Pre-arrival treatment']],sym:['Head strike','Vomiting','Neck pain','Back pain','Limb weakness','Numbness/tingling','Chest pain','Dyspnoea','Abdominal pain','Pelvic pain','Haematuria']},
'Motor vehicle / motorbike collision':{fields:[['Time of collision','Time of collision'],['Road user','Patient role','select',['Driver','Passenger','Motorcycle rider','Pillion passenger','Pedestrian']],['Estimated speed / direction of impact','Collision mechanism'],['Restraint / helmet / airbag details','Protective equipment'],['Ejection / rollover / entrapment','High-energy mechanism details'],['Head / chest / dashboard impact','Body impact'],['Symptoms preceding collision','Pre-collision symptoms'],['LOC / amnesia / witness account','Consciousness/collateral history'],['Pain sites','Reported pain sites'],['Anticoagulant / relevant medication','Relevant medication']],sym:['Head strike','Vomiting','Neck pain','Back pain','Weakness','Numbness/tingling','Chest pain','Dyspnoea','Abdominal pain','Pelvic pain','Haematuria']}};

Object.assign(configs,{"Fracture": {"fields": [["Date and time of injury", "Date and time of injury"], ["Occupation", "Occupation"], ["Hand dominance", "Hand dominance", "select", ["Right-hand dominant", "Left-hand dominant", "Ambidextrous"]], ["Injured site and side", "Injured site and side"], ["Mechanism and impact details", "Mechanism and impact details"], ["Pain, swelling and progression", "Pain, swelling and progression"], ["Limb use / weight-bearing immediately and now", "Limb use / weight-bearing immediately and now"], ["Wound, contamination or exposed bone", "Wound, contamination or exposed bone"], ["Previous injury / surgery / implant", "Previous injury / surgery / implant"], ["Osteoporosis / steroids / preceding bone pain", "Osteoporosis / steroids / preceding bone pain"], ["Anticoagulant and last dose", "Anticoagulant and last dose"], ["Treatment / splinting and response", "Treatment / splinting and response"], ["Tetanus status", "Tetanus status"], ["Last meal", "Last meal"]], "sym": ["Deformity", "Open wound", "Bleeding", "Numbness/tingling", "Weakness", "Coldness distally", "Escalating pain", "Pain on passive stretch", "Head strike", "Loss of consciousness", "Other injuries"]}, "Headache": {"fields": [["Duration", "Symptoms began"], ["Exact onset date and time", "Exact onset date and time"], ["Onset", "Onset", "select", ["Sudden", "Gradual"]], ["Time to maximum intensity", "Time to maximum intensity"], ["Site and radiation", "Site and radiation"], ["Character", "Character", "select", ["Throbbing", "Pressure/tightness", "Sharp", "Other"]], ["Severity /10", "Severity /10"], ["Frequency and episode duration", "Frequency and episode duration"], ["Triggers / positional or exertional features", "Triggers / positional or exertional features"], ["Previous headache and change from usual", "Previous headache and change from usual"], ["Treatment, dose and response", "Treatment, dose and response"], ["Analgesic / triptan days per month", "Analgesic / triptan days per month"], ["Pregnancy / postpartum status", "Pregnancy / postpartum status"], ["Cancer / immunosuppression / anticoagulation", "Cancer / immunosuppression / anticoagulation"], ["Recent trauma / lumbar puncture / epidural", "Recent trauma / lumbar puncture / epidural"], ["Exposure / household members with symptoms", "Exposure / household members with symptoms"]], "sym": ["Thunderclap onset", "Fever", "Neck stiffness", "Rash", "Nausea/vomiting", "Photophobia", "Phonophobia", "Visual loss", "Visual aura", "Diplopia", "Weakness/numbness", "Speech disturbance", "Imbalance", "Seizure", "Loss of consciousness", "Confusion", "Painful red eye / haloes", "Jaw claudication", "Scalp tenderness"]}, "PV Bleeding": {"fields": [["Duration", "Symptoms began"], ["Gravidity / parity", "Gravidity / parity"], ["LMP and usual menstrual pattern", "LMP and usual menstrual pattern"], ["Pregnancy context", "Pregnancy context", "select", ["Pregnant", "Pregnancy possible / status unknown", "Postpartum", "Postmenopausal", "Pregnancy test negative"]], ["Pregnancy test result and date", "Pregnancy test result and date"], ["Gestation / scan-confirmed pregnancy location", "Gestation / scan-confirmed pregnancy location"], ["Postpartum delivery date / mode / complications", "Postpartum delivery date / mode / complications"], ["Menopause duration / HRT", "Menopause duration / HRT"], ["Pads per hour/day and degree soaked", "Pads per hour/day and degree soaked"], ["Flooding / clothing or bedding soaked", "Flooding / clothing or bedding soaked"], ["Clots / tissue passed", "Clots / tissue passed"], ["Timing", "Timing", "select", ["Menstrual", "Intermenstrual", "Postcoital", "Continuous", "Intermittent"]], ["Pain site, severity and character", "Pain site, severity and character"], ["Contraception and adherence", "Contraception and adherence"], ["Previous ectopic / miscarriage / PID / tubal surgery", "Previous ectopic / miscarriage / PID / tubal surgery"], ["Fibroids / PCOS / malignancy / prior episodes", "Fibroids / PCOS / malignancy / prior episodes"], ["Anticoagulants / hormones / last dose", "Anticoagulants / hormones / last dose"], ["Bleeding disorder / anaemia / transfusion history", "Bleeding disorder / anaemia / transfusion history"], ["Treatment and response", "Treatment and response"]], "sym": ["Heavy ongoing bleeding", "Clots", "Tissue passed", "Abdominal/pelvic pain", "Shoulder-tip pain", "Dizziness", "Syncope", "Fatigue", "Palpitations", "Dyspnoea", "Chest pain", "Fever", "Offensive discharge", "Contractions", "Fluid loss", "Reduced fetal movements"]}, "PR Bleeding": {"fields": [["Duration", "Symptoms began"], ["Onset and number of episodes", "Onset and number of episodes"], ["Blood / stool appearance", "Blood / stool appearance", "select", ["Bright red blood", "Dark red / maroon blood", "Black tarry stool", "Other"]], ["Relationship to stool", "Relationship to stool", "select", ["On wiping", "Coating stool", "Mixed through stool", "Blood alone", "Other"]], ["Amount / clots", "Amount / clots"], ["Relation to defaecation", "Relation to defaecation"], ["Bleeding course", "Bleeding course", "select", ["Ongoing", "Stopped", "Intermittent", "Recurrent"]], ["Pain site and relation to bleeding", "Pain site and relation to bleeding"], ["Previous episodes / transfusions", "Previous episodes / transfusions"], ["Prior colonoscopy / endoscopy and findings", "Prior colonoscopy / endoscopy and findings"], ["GI history: haemorrhoids / diverticula / IBD / malignancy", "GI history: haemorrhoids / diverticula / IBD / malignancy"], ["Ulcer / liver disease / portal hypertension", "Ulcer / liver disease / portal hypertension"], ["Anticoagulants / antiplatelets and last dose", "Anticoagulants / antiplatelets and last dose"], ["NSAIDs / iron / bismuth / alcohol", "NSAIDs / iron / bismuth / alcohol"], ["Recent procedure / radiotherapy / aortic graft", "Recent procedure / radiotherapy / aortic graft"], ["Travel / antibiotics / infectious exposures", "Travel / antibiotics / infectious exposures"], ["Family colorectal cancer / bleeding disorder", "Family colorectal cancer / bleeding disorder"], ["Treatment and response", "Treatment and response"]], "sym": ["Heavy ongoing bleeding", "Dizziness", "Syncope", "Fatigue", "Palpitations", "Dyspnoea", "Chest pain", "Abdominal pain", "Anal pain", "Anal lump / prolapse", "Constipation / straining", "Diarrhoea", "Mucus", "Tenesmus", "Fever", "Haematemesis / coffee-ground vomit", "Change in bowel habit", "Weight loss", "Reduced appetite"]}});
configs['Motor vehicle / motorbike collision'].sym.push('Seizure-like activity');
Object.assign(configs,{"Haematuria": {"fields": [["Onset and progression", "Onset and progression"], ["Visible blood or urine-test finding", "Visible blood or urine-test finding"], ["Urine colour / clots", "Urine colour / clots"], ["Initial / terminal / throughout stream", "Initial / terminal / throughout stream"], ["Pain site and character", "Pain site and character"], ["Last void / urine output", "Last void / urine output"], ["Previous episodes / urology investigations", "Previous episodes / urology investigations"], ["Stones / UTI / prostate / renal history", "Stones / UTI / prostate / renal history"], ["Anticoagulant and last dose", "Anticoagulant and last dose"], ["Recent trauma / catheter / procedure / exercise", "Recent trauma / catheter / procedure / exercise"], ["Smoking pack-years / occupational exposure", "Smoking pack-years / occupational exposure"], ["Radiotherapy / cyclophosphamide", "Radiotherapy / cyclophosphamide"], ["Sickle cell / bleeding disorder / solitary kidney", "Sickle cell / bleeding disorder / solitary kidney"], ["Pregnancy / menstruation / alternative bleeding source", "Pregnancy / menstruation / alternative bleeding source"], ["Treatment and response", "Treatment and response"]], "sym": ["Dysuria", "Frequency/urgency", "Weak stream / hesitancy", "Incomplete emptying", "Unable to pass urine", "Clots", "Suprapubic pain/distension", "Flank pain", "Fever/rigors", "Nausea/vomiting", "Dizziness/syncope", "Fatigue/dyspnoea", "Weight loss", "Oedema / frothy urine", "Rash / joint symptoms"]}, "Cough / Cold / Flu": {"fields": [["Exact symptom onset", "Exact symptom onset"], ["Course / initial improvement then deterioration", "Course / initial improvement then deterioration"], ["Cough: dry / productive, frequency and timing", "Cough: dry / productive, frequency and timing"], ["Sputum: amount, colour and change", "Sputum: amount, colour and change"], ["Fever: maximum temperature and duration", "Fever: maximum temperature and duration"], ["Oral intake / urine output", "Oral intake / urine output"], ["Treatment, doses and response", "Treatment, doses and response"], ["Respiratory baseline / asthma or COPD", "Respiratory baseline / asthma or COPD"], ["Pregnancy / postpartum / immunosuppression", "Pregnancy / postpartum / immunosuppression"], ["Sick contacts / travel / outbreak", "Sick contacts / travel / outbreak"], ["Influenza / COVID testing and results", "Influenza / COVID testing and results"], ["Vaccination history", "Vaccination history"], ["Smoking / vaping", "Smoking / vaping"], ["Recent admission / antibiotics", "Recent admission / antibiotics"], ["TB contact / prolonged cough risks", "TB contact / prolonged cough risks"]], "sym": ["Fever", "Rigors", "Rhinorrhoea", "Nasal congestion", "Sneezing", "Sore throat", "Hoarseness", "Headache", "Myalgia", "Fatigue", "Loss/change of smell or taste", "Dyspnoea", "Wheeze", "Chest tightness", "Chest pain", "Haemoptysis", "Ear pain", "Facial pain", "Vomiting/diarrhoea", "Reduced urine output", "Confusion", "Neck stiffness", "Rash", "Night sweats / weight loss", "Post-tussive vomiting"]}, "PV Discharge": {"fields": [["Onset / progression / recurrence", "Onset / progression / recurrence"], ["Colour / consistency / amount", "Colour / consistency / amount"], ["Odour", "Odour"], ["Relation to menstruation / intercourse", "Relation to menstruation / intercourse"], ["LMP / gravidity / parity", "LMP / gravidity / parity"], ["Pregnancy possibility / test", "Pregnancy possibility / test"], ["Menopause / breastfeeding / postpartum", "Menopause / breastfeeding / postpartum"], ["Contraception", "Contraception"], ["Last sexual contact / new partners", "Last sexual contact / new partners"], ["Condom use / exposure sites", "Condom use / exposure sites"], ["Partner symptoms / known STI", "Partner symptoms / known STI"], ["Previous STI / PID / partner treatment", "Previous STI / PID / partner treatment"], ["Recent antibiotics / diabetes / immunosuppression", "Recent antibiotics / diabetes / immunosuppression"], ["Douching / soaps / intravaginal products", "Douching / soaps / intravaginal products"], ["Possible retained tampon / foreign body", "Possible retained tampon / foreign body"], ["Recent IUD insertion / procedure", "Recent IUD insertion / procedure"], ["Treatment and response", "Treatment and response"], ["HIV / syphilis testing history", "HIV / syphilis testing history"]], "sym": ["Vulval itching", "Burning / soreness", "Vulval swelling", "Dysuria", "Frequency/urgency", "Pelvic/lower abdominal pain", "Superficial dyspareunia", "Deep dyspareunia", "Postcoital bleeding", "Intermenstrual bleeding", "Fever/rigors", "Nausea/vomiting", "Genital ulcers/blisters", "Groin lumps", "Watery gush / continuous leakage in pregnancy"]}, "Penile Discharge": {"fields": [["Onset / progression / recurrence", "Onset / progression / recurrence"], ["Source: urethra or beneath foreskin", "Source: urethra or beneath foreskin"], ["Colour / consistency / amount / odour", "Colour / consistency / amount / odour"], ["Spontaneous / morning / pressure-related discharge", "Spontaneous / morning / pressure-related discharge"], ["Last sexual contact / timing relative to symptoms", "Last sexual contact / timing relative to symptoms"], ["New partners / number of partners", "New partners / number of partners"], ["Condom use / breakage", "Condom use / breakage"], ["Vaginal / oral / anal exposure; insertive or receptive", "Vaginal / oral / anal exposure; insertive or receptive"], ["Partner symptoms / known STI", "Partner symptoms / known STI"], ["Previous STI / completed treatment / partner treatment", "Previous STI / completed treatment / partner treatment"], ["Sexual contact since treatment", "Sexual contact since treatment"], ["HIV / syphilis testing history", "HIV / syphilis testing history"], ["Recent instrumentation / trauma / irritants", "Recent instrumentation / trauma / irritants"], ["Diabetes / immunosuppression / urological history", "Diabetes / immunosuppression / urological history"], ["Treatment, adherence and response", "Treatment, adherence and response"], ["Drug allergies / follow-up access", "Drug allergies / follow-up access"]], "sym": ["Dysuria", "Urethral itching", "Meatal irritation", "Frequency/urgency", "Haematuria", "Weak stream", "Urinary retention", "Penile pain/swelling", "Genital ulcers/vesicles", "Groin lumps", "Testicular pain", "Testicular swelling", "Sudden severe unilateral testicular pain", "Pelvic/perineal pain", "Flank pain", "Painful ejaculation", "Blood in semen", "Fever/rigors", "Vomiting", "Rectal pain/discharge", "Sore throat", "Eye symptoms", "Joint pain/swelling", "Rash"]}});
Object.assign(configs,{"Leg swelling": {"fields": [["Onset / laterality / distribution", "Onset / laterality / distribution"], ["Course / positional variation", "Course / positional variation"], ["Pain / skin changes / functional effect", "Pain / skin changes / functional effect"], ["Previous DVT / cardiac / renal / liver history", "Previous DVT / cardiac / renal / liver history"], ["Surgery / immobility / travel / cancer / pregnancy risks", "Surgery / immobility / travel / cancer / pregnancy risks"], ["Medication changes / diuretics / adherence", "Medication changes / diuretics / adherence"]], "sym": ["Dyspnoea", "Chest pain", "Haemoptysis", "Syncope", "Fever", "Orthopnoea / PND", "Reduced urine output", "Frothy urine", "Weight gain", "Jaundice / abdominal distension"]}, "Acute abdomen \u2014 atraumatic": {"fields": [["Site / onset / migration", "Site / onset / migration"], ["Character / severity / radiation", "Character / severity / radiation"], ["Course / aggravating and relieving factors", "Course / aggravating and relieving factors"], ["Last meal / last stool / last flatus", "Last meal / last stool / last flatus"], ["Previous abdominal surgery / hernias", "Previous abdominal surgery / hernias"], ["GI / vascular history", "GI / vascular history"], ["LMP / pregnancy possibility", "LMP / pregnancy possibility"], ["Medication / alcohol / exposure history", "Medication / alcohol / exposure history"]], "sym": ["Vomiting", "Bilious vomiting", "Haematemesis", "Diarrhoea", "Constipation / obstipation", "Distension", "PR bleeding / melaena", "Fever", "Jaundice", "Dysuria / haematuria", "PV bleeding / discharge", "Testicular pain", "Chest pain / dyspnoea", "Syncope"]}, "Acute abdomen \u2014 traumatic": {"fields": [["Date / time / mechanism of injury", "Date / time / mechanism of injury"], ["Impact / restraints / penetrating wound details", "Impact / restraints / penetrating wound details"], ["Pain site / severity / progression", "Pain site / severity / progression"], ["Prehospital observations / treatment", "Prehospital observations / treatment"], ["Last meal / last void", "Last meal / last void"], ["Anticoagulants / allergies / tetanus", "Anticoagulants / allergies / tetanus"], ["LMP / pregnancy possibility", "LMP / pregnancy possibility"]], "sym": ["Syncope", "Abdominal distension", "Vomiting", "Haematemesis / PR bleeding", "Haematuria", "Difficulty voiding", "Chest pain / dyspnoea", "Shoulder-tip pain", "PV bleeding", "Back pain / weakness", "LOC / seizure-like activity"]}, "Upper GI bleed": {"fields": [["Onset / episodes / last episode", "Onset / episodes / last episode"], ["Blood appearance / estimated volume / clots", "Blood appearance / estimated volume / clots"], ["Preceding retching / alternative bleeding source", "Preceding retching / alternative bleeding source"], ["Melaena onset / frequency", "Melaena onset / frequency"], ["Prior bleed / OGD / ulcer / varices / liver history", "Prior bleed / OGD / ulcer / varices / liver history"], ["Anticoagulants / antiplatelets / NSAIDs / last doses", "Anticoagulants / antiplatelets / NSAIDs / last doses"], ["Alcohol / recent procedure / aortic graft", "Alcohol / recent procedure / aortic graft"], ["Last meal / treatment and response", "Last meal / treatment and response"]], "sym": ["Haematemesis", "Coffee-ground vomit", "Melaena", "PR blood", "Syncope", "Dizziness", "Chest pain", "Dyspnoea", "Abdominal pain", "Jaundice", "Confusion", "Reduced urine output"]}, "Vomiting & diarrhoea": {"fields": [["Vomiting onset / frequency / appearance", "Vomiting onset / frequency / appearance"], ["Diarrhoea onset / frequency / appearance", "Diarrhoea onset / frequency / appearance"], ["Pain site / onset relative to vomiting", "Pain site / onset relative to vomiting"], ["Oral intake / last urine", "Oral intake / last urine"], ["Food / water / sick contacts / travel", "Food / water / sick contacts / travel"], ["Recent antibiotics / admission / medications", "Recent antibiotics / admission / medications"], ["Comorbidities / surgery / pregnancy possibility", "Comorbidities / surgery / pregnancy possibility"], ["Treatment and response", "Treatment and response"]], "sym": ["Fever", "Abdominal pain", "Distension", "Bilious vomiting", "Haematemesis", "Bloody stool / melaena", "Tenesmus", "Dizziness / syncope", "Reduced urine output", "Thirst", "Headache / neck stiffness"]}, "Decreased responsiveness \u2014 elderly": {"fields": [["Last known baseline / discovery time", "Last known baseline / discovery time"], ["Collateral source / contact / reliability", "Collateral source / contact / reliability"], ["Baseline cognition / communication / mobility / function", "Baseline cognition / communication / mobility / function"], ["Change and progression", "Change and progression"], ["Food / fluid intake / last meal", "Food / fluid intake / last meal"], ["Last urine / catheter / last stool", "Last urine / catheter / last stool"], ["Medication changes / actual administration / missed doses", "Medication changes / actual administration / missed doses"], ["Recent admission / falls / infection", "Recent admission / falls / infection"], ["Treatment / escalation plan", "Treatment / escalation plan"]], "sym": ["Fever", "Cough / dyspnoea", "Urinary symptoms", "Vomiting / diarrhoea", "GI bleeding", "Chest pain / syncope", "New focal weakness / speech change", "Headache / neck stiffness", "Fall / head strike", "Seizure-like activity"]}});
Object.assign(configs,{"Seizure": {"fields": [["Date / time / last known well", "Date / time / last known well"], ["First seizure or known epilepsy / usual events", "First seizure or known epilepsy / usual events"], ["Number of episodes and duration of each", "Number of episodes and duration of each"], ["Activity / posture / aura / prodrome", "Activity / posture / aura / prodrome"], ["Witness description / focal onset / movements / awareness", "Witness description / focal onset / movements / awareness"], ["Head or eye deviation / breathing / colour change", "Head or eye deviation / breathing / colour change"], ["Recovery between episodes", "Recovery between episodes"], ["Post-event confusion / time to baseline", "Post-event confusion / time to baseline"], ["Witness source / contact / video availability", "Witness source / contact / video availability"], ["Antiseizure medication / doses / last dose / adherence", "Antiseizure medication / doses / last dose / adherence"], ["Rescue medications: dose, route, time and response", "Rescue medications: dose, route, time and response"], ["Previous status / ICU / emergency plan", "Previous status / ICU / emergency plan"], ["Fever / infection / trauma / metabolic history", "Fever / infection / trauma / metabolic history"], ["Sleep / food intake / alcohol / drugs / withdrawal", "Sleep / food intake / alcohol / drugs / withdrawal"], ["Pregnancy / postpartum status", "Pregnancy / postpartum status"], ["Child: fever timing / development / prior febrile seizures", "Child: fever timing / development / prior febrile seizures"], ["Family epilepsy / sudden cardiac death", "Family epilepsy / sudden cardiac death"]], "sym": ["Aura", "Loss of awareness", "Stiffening", "Rhythmic jerking", "Head / eye deviation", "Apnoea / cyanosis", "Lateral tongue injury", "Incontinence", "Fall / head strike", "Post-event confusion", "Persistent weakness", "Speech / visual change", "Severe headache", "Fever", "Neck stiffness", "Palpitations / chest pain"]}});
Object.assign(configs,{"Fever": {"fields": [["Onset / duration / progression", "Onset / duration / progression"], ["Measured maximum temperature / method / time", "Measured maximum temperature / method / time"], ["Fever pattern / rigors", "Fever pattern / rigors"], ["Antipyretic: dose, last administration and response", "Antipyretic: dose, last administration and response"], ["Intake / last urine / output", "Intake / last urine / output"], ["Sick contacts / travel / mosquito exposure", "Sick contacts / travel / mosquito exposure"], ["Freshwater / floodwater / animal exposure", "Freshwater / floodwater / animal exposure"], ["Recent admission / surgery / antibiotics / invasive devices", "Recent admission / surgery / antibiotics / invasive devices"], ["Comorbidities / immunosuppression / chemotherapy / neutropenia risk", "Comorbidities / immunosuppression / chemotherapy / neutropenia risk"], ["Medication changes / allergies / vaccination history", "Medication changes / allergies / vaccination history"], ["Pregnancy / postpartum status", "Pregnancy / postpartum status"], ["Child: exact age / measured weight / feeding / wet nappies / behaviour", "Child: exact age / measured weight / feeding / wet nappies / behaviour"], ["Prior infections / investigations / treatment", "Prior infections / investigations / treatment"]], "sym": ["Rigors", "Lethargy / confusion", "Poor feeding / reduced intake", "Reduced urine output", "Cough / sore throat / coryza", "Dyspnoea / chest pain", "Headache", "Neck stiffness", "Photophobia", "Seizure", "Non-blanching rash", "Abdominal pain", "Vomiting / diarrhoea", "Dysuria / frequency", "Flank pain", "PV discharge / pelvic pain", "Skin wound / redness / swelling", "Joint pain / swelling", "Myalgia / retro-orbital pain", "Bleeding / bruising", "Weight loss / night sweats"]}});
Object.assign(configs,{"Rash": {"fields": [["Onset", "Onset", "select", ["Sudden", "Gradual"]], ["Course", "Course", "select", ["Spreading", "Improving", "Unchanged", "Recurrent"]], ["Initial site", "Initial site"], ["Current distribution", "Current distribution", "checks", ["Localised", "Generalised", "Face", "Trunk", "Arms", "Legs", "Palms / soles", "Flexural", "Extensor", "Dermatomal"]], ["Rash sensation", "Rash sensation", "checks", ["Itchy", "Painful", "Burning", "Asymptomatic"]], ["Appearance", "Appearance", "checks", ["Flat spots", "Raised bumps", "Wheals", "Vesicles / blisters", "Pustules", "Scaling", "Crusting", "Non-blanching spots"]], ["Individual lesions", "Individual lesions", "select", ["Transient / migrating", "Fixed"]], ["New exposures", "New exposures", "checks", ["Medication", "Food", "Soap / detergent", "Cream / cosmetic", "Plants", "Insect bite / sting", "Animal contact", "Sun", "Occupational chemical"]], ["Medication names, start dates and previous exposure", "Medication names, start dates and previous exposure"], ["Household itch / sick contacts / travel", "Household itch / sick contacts / travel"], ["Relevant history", "Relevant history", "checks", ["Eczema", "Psoriasis", "Allergy", "Diabetes", "Immunosuppression", "Similar prior episodes"]], ["Treatment and response", "Treatment and response"]], "sym": ["Itching", "Skin pain", "Fever", "Rigors", "Lip/tongue swelling", "Throat tightness", "Dyspnoea/wheeze", "Dizziness/syncope", "Mouth sores", "Eye pain / visual change", "Genital erosions", "Skin peeling", "Rapid spread", "Headache/neck stiffness", "Joint pain/swelling", "Facial swelling", "Reduced urine output"]}, "Constipation": {"fields": [["Onset", "Onset", "select", ["Sudden", "Gradual"]], ["Course", "Course", "select", ["First episode", "Recurrent", "Longstanding", "Progressively worsening"]], ["Last normal bowel movement", "Last normal bowel movement"], ["Last stool of any amount", "Last stool of any amount"], ["Last passed flatus", "Last passed flatus"], ["Usual frequency", "Usual frequency"], ["Current stool form", "Current stool form", "select", ["Hard pellets", "Hard lumpy stool", "Firm formed stool", "Soft formed stool", "Watery leakage / soiling"]], ["Defaecation difficulty", "Defaecation difficulty", "checks", ["Straining", "Painful passage", "Incomplete emptying", "Blockage sensation", "Manual assistance", "Withholding"]], ["Contributing factors", "Contributing factors", "checks", ["Low fluid intake", "Low fibre intake", "Reduced mobility", "Recent illness", "Toileting difficulty", "Pregnancy"]], ["Potential medication contributors", "Potential medication contributors", "checks", ["Opioids", "Iron", "Calcium", "Anticholinergic", "Verapamil", "Other medication"]], ["Relevant history", "Relevant history", "checks", ["Previous impaction", "Previous obstruction", "Abdominal surgery", "Hernia", "Colorectal disease", "Diabetes", "Hypothyroidism", "Neurological disease"]], ["Laxatives/enemas tried, dose and response", "Laxatives/enemas tried, dose and response"], ["Child: onset from birth / meconium timing / growth / toilet training", "Child: onset from birth / meconium timing / growth / toilet training"]], "sym": ["Abdominal pain", "Distension", "Vomiting", "Bilious vomiting", "Unable to pass flatus", "PR bleeding", "Melaena", "Fever", "Weight loss", "Reduced appetite", "Anal pain", "Urinary retention", "Back pain", "Leg weakness", "Saddle numbness", "Overflow soiling"]}, "Toxic ingestion": {"fields": [["Product / active ingredients / strength", "Product / active ingredients / strength"], ["Formulation", "Formulation", "select", ["Immediate release", "Modified release", "Enteric coated", "Liquid", "Chemical / household product", "Unknown"]], ["Reported quantity", "Reported quantity"], ["Maximum possible quantity / evidence", "Maximum possible quantity / evidence"], ["Date and time / earliest-latest possible exposure", "Date and time / earliest-latest possible exposure"], ["Exposure pattern", "Exposure pattern", "select", ["Single", "Staggered", "Repeated excess dosing", "Unknown"]], ["Exposure route", "Exposure route", "checks", ["Swallowed", "Inhaled", "Skin", "Eye", "Injected"]], ["Co-exposures", "Co-exposures", "checks", ["Other medicines", "Alcohol", "Recreational drugs", "Herbal products", "Unknown"]], ["Circumstances", "Circumstances", "select", ["Accidental", "Therapeutic error", "Recreational", "Intentional", "Unclear"]], ["Witness / collateral source and reliability", "Witness / collateral source and reliability"], ["Vomiting after exposure / time", "Vomiting after exposure / time"], ["Pre-arrival treatment: dose, route, time and response", "Pre-arrival treatment: dose, route, time and response"], ["Relevant history", "Relevant history", "checks", ["Renal disease", "Liver disease", "Diabetes", "Epilepsy", "Cardiac disease", "Pregnancy possible"]], ["Intent / ongoing safety concerns / access / supports", "Intent / ongoing safety concerns / access / supports"]], "sym": ["Drowsiness", "Confusion", "Agitation", "Hallucinations", "Collapse", "Seizure", "Tremor/rigidity", "Weakness", "Dyspnoea", "Slow breathing", "Cough/choking", "Chest pain", "Palpitations", "Vomiting", "Abdominal pain", "Diarrhoea", "Drooling", "Painful swallowing", "Oral burns", "Haematemesis", "Sweating", "Excessive secretions", "Dry mouth", "Blurred vision", "Tinnitus", "Urinary retention"]}, "Behavioural change": {"fields": [["Last known baseline / discovery time", "Last known baseline / discovery time"], ["Onset", "Onset", "select", ["Sudden", "Gradual", "Fluctuating"]], ["Reported behaviour", "Reported behaviour", "checks", ["Confusion", "Wandering", "Withdrawal", "Agitation", "Aggression", "Disinhibition", "Suspiciousness", "Talking to unseen people", "Unusual beliefs"]], ["Specific examples / patient account", "Specific examples / patient account"], ["Collateral source / contact / reliability", "Collateral source / contact / reliability"], ["Baseline cognition / function / communication", "Baseline cognition / function / communication"], ["Previous episodes", "Previous episodes", "select", ["First episode", "Similar previous episodes", "Different from previous episodes", "Unknown"]], ["Relevant history", "Relevant history", "checks", ["Psychiatric illness", "Dementia", "Epilepsy", "Stroke", "Diabetes", "Head injury"]], ["Medication / adherence / recent changes", "Medication / adherence / recent changes"], ["Substance exposure", "Substance exposure", "checks", ["Alcohol", "Cannabis", "Stimulants", "Sedatives", "Other substance", "Unknown"]], ["Substance timing / last use / recent cessation", "Substance timing / last use / recent cessation"], ["Sleep / food / fluids / self-care", "Sleep / food / fluids / self-care"], ["Recent stressors / supports / safeguarding", "Recent stressors / supports / safeguarding"], ["Risk assessment: self-harm, harm to others, intent, means, vulnerability", "Risk assessment: self-harm, harm to others, intent, means, vulnerability"], ["Capacity / engagement / supervision needs", "Capacity / engagement / supervision needs"]], "sym": ["Fever", "Cough/dyspnoea", "Urinary symptoms", "Headache", "Neck stiffness", "Seizure", "Focal weakness", "Hallucinations", "Command hallucinations", "Low mood", "Hopelessness", "Elevated/irritable mood", "Reduced need for sleep", "Racing thoughts", "Impulsive/risk-taking behaviour", "Anxiety", "Appetite change", "Self-neglect"]}});
Object.assign(configs,{"DKA": {"fields": [["Diabetes history", "Diabetes history", "select", ["New diagnosis suspected", "Type 1", "Type 2", "Other / uncertain"]], ["Symptom onset / progression", "Symptom onset / progression", "checks", ["Sudden", "Gradual", "Worsening", "Persistent"]], ["Usual insulin regimen and last doses", "Usual insulin regimen and last doses"], ["Insulin adherence / access", "Insulin adherence / access", "checks", ["No missed doses reported", "Missed insulin", "Reduced dose", "Supply problem", "Storage/technique problem", "Intentional omission", "Unknown"]], ["Pump history", "Pump history", "select", ["No pump", "Pump interrupted", "Cannula problem", "Device failure", "Pump functioning reported", "Unknown"]], ["SGLT2 inhibitor / last dose", "SGLT2 inhibitor / last dose"], ["Home glucose / ketone readings and trend", "Home glucose / ketone readings and trend"], ["Intake / last meal / fluids / last void", "Intake / last meal / fluids / last void"], ["Possible precipitant", "Possible precipitant", "checks", ["Infection symptoms", "Missed insulin", "Recent surgery/trauma", "Steroids/new medicine", "Fasting/restricted intake", "Vomiting", "Pregnancy possible", "Alcohol/drugs", "Unknown"]], ["Previous DKA/HHS / ICU / diabetes control", "Previous DKA/HHS / ICU / diabetes control"], ["Renal/cardiac history / fluid overload risk", "Renal/cardiac history / fluid overload risk"], ["Sick-day care / treatment and response", "Sick-day care / treatment and response"], ["Psychosocial / safeguarding context", "Psychosocial / safeguarding context"]], "sym": ["Polyuria", "Polydipsia", "Nocturia/new enuresis", "Weight loss", "Fatigue/weakness", "Nausea/vomiting", "Abdominal pain", "Deep/rapid breathing", "Fever/rigors", "Cough/dyspnoea", "Dysuria/flank pain", "Chest pain/palpitations", "Skin infection/wound", "Headache", "Confusion/drowsiness", "Collapse", "Reduced urine output"]}, "SOB / Shortness of breath": {"fields": [["Onset", "Onset", "select", ["Sudden", "Gradual"]], ["Course", "Course", "select", ["Worsening", "Improving", "Persistent", "Episodic"]], ["Activity at onset", "Activity at onset", "select", ["At rest", "On exertion", "During sleep", "After exposure", "After choking"]], ["Current exercise tolerance versus baseline", "Current exercise tolerance versus baseline"], ["Orthopnoea / number of pillows / PND", "Orthopnoea / number of pillows / PND"], ["Possible triggers", "Possible triggers", "checks", ["Exertion", "Respiratory illness", "Allergen", "Smoke/inhalation", "Choking", "Trauma", "No clear trigger"]], ["Relevant history", "Relevant history", "checks", ["Asthma/COPD", "Heart failure", "IHD/arrhythmia", "Renal disease", "Anaemia", "Previous DVT/PE", "Pneumothorax"]], ["Previous ICU / intubation / NIV / home oxygen", "Previous ICU / intubation / NIV / home oxygen"], ["VTE risks", "VTE risks", "checks", ["Recent surgery", "Immobility", "Long travel", "Cancer", "Previous VTE", "Pregnancy/postpartum", "Oestrogen"]], ["Medication adherence / missed inhalers or diuretics / dialysis", "Medication adherence / missed inhalers or diuretics / dialysis"], ["Smoking/vaping / occupational exposure / sick contacts", "Smoking/vaping / occupational exposure / sick contacts"], ["Treatment tried and response", "Treatment tried and response"]], "sym": ["Cough", "Sputum production", "Fever/rigors", "Wheeze", "Chest tightness", "Pressure-like chest pain", "Pleuritic chest pain", "Haemoptysis", "Palpitations", "Dizziness/syncope", "Unilateral leg swelling/calf pain", "Bilateral leg swelling", "Orthopnoea", "PND", "Weight gain", "Lip/tongue swelling", "Throat tightness", "Urticaria", "Confusion/drowsiness", "Reduced urine output"]}});
const $=id=>document.getElementById(id);
const examCommon=['General appearance / mental state','BP / HR / RR / SpO2 / temperature','Hydration / perfusion'];
const examination={
'Asthma':['Speech / work of breathing','Air entry / wheeze','PEF and % best/predicted'],
'Chest pain':['Heart sounds / JVP','Chest air entry / crackles','Pulses / chest wall / calves'],
'Syncope':['Cardiac examination','Neurological examination','Lying / standing BP when appropriate','Injuries'],
'Suspected stroke':['GCS / pupils / glucose','Gaze / fields / face / speech','Limb power / sensation / coordination / neglect','NIHSS'],
'Fall from height':['Primary survey findings','Head / spine / neurology','Chest / abdomen / pelvis','Limb injuries / distal neurovascular findings'],
'Motor vehicle / motorbike collision':['Primary survey findings','Head / neck / spine / neurology','Chest / abdomen / pelvis / perineum','Limbs / wounds / distal neurovascular status'],
'Fracture':['Site / side / deformity / swelling','Skin / wounds / tenting','Tenderness / adjacent joints','Named pulses / capillary refill / temperature','Named nerve motor / sensory findings','Compartments / passive stretch pain','Repeat neurovascular assessment time / findings'],
'Headache':['GCS / orientation / pupils','Visual acuity / fields / eye movements','Full neurological findings','Fundoscopy','Neck stiffness / rash / temporal arteries'],
'PV Bleeding':['Abdominal findings / uterine size','Speculum findings if indicated','Pelvic examination if appropriate and safe','Fetal assessment if relevant'],
'PR Bleeding':['Abdominal findings','Perianal inspection','DRE / stool appearance','Liver disease signs'],
'Haematuria':['Abdomen / renal angle tenderness','Bladder distension / scan','Genital / meatal findings if indicated'],
'Cough / Cold / Flu':['Respiratory effort / air entry / added sounds','Throat / nose / nodes','Ear / sinus findings if indicated'],
'PV Discharge':['Abdominal findings','External genital findings','Speculum / cervix findings','Cervical motion / uterine / adnexal tenderness if assessed'],
'Penile Discharge':['Meatal / glans / foreskin findings','Testicular / epididymal findings','Nodes / skin / joint findings'],
'Leg swelling':['Side / distribution / pitting','Skin / warmth / wounds / calf circumference','Pulses / distal neurology','JVP / heart / lungs','Abdomen / ascites'],
'Acute abdomen — atraumatic':['Inspection / scars / distension / bowel sounds','Tenderness / guarding / rigidity / masses','Groins / hernias / renal angles','Pelvic / genital / rectal findings if indicated','Heart / lungs'],
'Acute abdomen — traumatic':['Primary survey findings','Wounds / bruising / abdomen / flanks / back','Tenderness / guarding / rigidity','Chest / pelvis / perineum / meatus','Serial abdominal findings'],
'Upper GI bleed':['Airway / perfusion / mental state','Abdominal findings','Liver disease signs','DRE / stool appearance if assessed'],
'Vomiting & diarrhoea':['Weight / hydration / perfusion','Abdominal findings','Neurological / other relevant findings'],
'Decreased responsiveness — elderly':['GCS components / glucose / pupils','Focal neurological findings','Chest / cardiac findings','Abdomen / bladder scan','Skin / wounds / injuries / pressure areas','4AT if appropriate']};
examination['Seizure']=['GCS components / serial glucose','Pupils / gaze / focal neurological findings','Head / tongue / shoulder / other injuries','Fever source / meningism / rash','Cardiac / respiratory findings','Hydration / toxidrome findings','Pregnancy / postpartum BP and assessment'];
examination['Fever']=['Temperature / measurement method / time','Alertness / interaction / GCS if indicated','Perfusion / capillary refill / hydration','Skin / rash / wounds / device sites','ENT / nodes','Respiratory effort / air entry / added sounds','Cardiac findings / murmur','Abdominal / renal angle findings','Meningism / neurological findings','Joint findings','Child: weight / feeding / activity / age-specific observations'];
Object.assign(examination,{"Rash": ["Distribution / extent / symmetry", "Morphology / colour / size / borders", "Blanching / non-blanching", "Warmth / tenderness / swelling", "Mucosal / eye / genital findings if indicated", "Palms / soles / scalp / nails", "Systemic findings / nodes"], "Constipation": ["Abdominal distension / tenderness / masses", "Guarding / rigidity / hernias", "Perianal findings if indicated", "DRE findings if indicated, consent/chaperone", "Neurological / spinal findings if indicated", "Child growth / sacral / neurological findings"], "Toxic ingestion": ["GCS / pupils / serial glucose", "Respiratory effort / secretions / aspiration", "Perfusion / rhythm / temperature", "Skin wet/dry / oral burns / patches / injection sites", "Clonus / reflexes / rigidity / fasciculations", "ECG rhythm / QRS / QTc", "Abdomen / bowel sounds / bladder"], "Behavioural change": ["Appearance / behaviour / engagement", "Speech / mood / affect", "Thought form / content / perception", "Attention / orientation / memory / fluctuation", "Insight / judgement / capacity", "GCS / pupils / neurological findings", "Infection / injury / toxidrome screen", "4AT if appropriate / risk assessment limitations"]});
Object.assign(examination,{"DKA": ["GCS / serial neurological findings", "Measured weight / dehydration / perfusion", "Glucose / blood ketones / measurement times", "Venous pH / bicarbonate", "Sodium / potassium / urea / creatinine", "Respiratory pattern / chest findings", "Heart rhythm / fluid overload signs", "Abdominal findings", "Infection source / feet / injection or pump site", "Child: neurological trend / headache / HR / breathing"], "SOB / Shortness of breath": ["Oxygen device / flow / room-air status", "Speech / mental state / work of breathing", "Airway sounds / trachea / chest symmetry", "Percussion / bilateral air entry / wheeze / crackles", "Heart sounds / rhythm / JVP / perfusion", "Oedema / calf asymmetry or tenderness", "Pallor / rash / angioedema", "PEF if assessed", "Child: recession / grunting / feeding / apnoea"]});
let active='',drafts={},pcRows=[{complaint:'',duration:''}],medOrders=[];
function field(id,label,options){const l=document.createElement('label');l.textContent=label;const e=document.createElement(options?'select':'input');e.id=id;if(options){e.add(new Option('Not entered',''));options.forEach(o=>e.add(new Option(o,o)))}l.append(e);return l}
const complaintExamples={'Acute abdomen — atraumatic':'abdominal pain','Acute abdomen — traumatic':'abdominal pain after a blow to the abdomen','Acute confusional state':'new confusion','Anaphylaxis':'lip swelling and wheeze after eating peanuts','Behavioural change':'a change in behaviour','Breast lump':'a lump in the left breast','Cough / Cold / Flu':'cough and fever','Decreased responsiveness — elderly':'reduced responsiveness','Diabetic foot':'an ulcer on the right foot','DKA':'vomiting and high blood glucose','Fall from height':'a fall from a ladder','Foreign body':'a swallowed coin','Fracture':'a painful swollen wrist after a fall','Hand swelling':'a swollen right hand','Itching':'generalised itching','Leg swelling':'a swollen left leg','Motor vehicle / motorbike collision':'injuries after a motorbike collision','Pain and aches':'generalised body aches','Penile Discharge':'penile discharge','Physical assault':'injuries after an assault','PR Bleeding':'rectal bleeding','PV Bleeding':'vaginal bleeding','PV Discharge':'vaginal discharge','Rash':'a rash','Sexual assault':'a reported sexual assault','SOB / Shortness of breath':'shortness of breath','Surgical site infection':'redness and discharge from a surgical wound','Suspected DVT':'a painful swollen calf','Suspected stroke':'sudden right-sided weakness','Toxic ingestion':'an intentional overdose','Unwitnessed fall':'an unwitnessed fall at home','UTI / Dysuria':'burning on passing urine','Hypoxia':'low oxygen saturation of 86% on room air at triage','Dementia':'increased confusion and agitation over 2 days, from her carer','Foreign body — fish / chicken bone in throat':'fish bone stuck in throat','Chemical injury to the eye':'chemical splash to the right eye','Upper GI bleed':'vomiting blood','Vomiting & diarrhoea':'vomiting and diarrhoea'};
const complaintExample=()=>'e.g. '+(complaintExamples[active]||lowerClinicalStart(active||'chest pain'));
function renderPC(){const box=$('pcs');box.replaceChildren();pcRows.forEach((row,i)=>{const d=document.createElement('div');d.className='pc-row';const a=field('pc'+i,pcRows.length>1?'Complaint '+(i+1):'Complaint'),b=field('dur'+i,'Duration');b.querySelector('input').placeholder='6/24, 3/7, 2/52';a.querySelector('input').placeholder=complaintExample();a.querySelector('input').value=row.complaint;b.querySelector('input').value=row.duration;d.append(a,b);const rem=document.createElement('button');rem.type='button';rem.className='secondary remove';rem.textContent='×';rem.setAttribute('aria-label','Remove complaint '+(i+1));rem.hidden=pcRows.length===1;rem.onclick=()=>{readPC();pcRows.splice(i,1);if(!pcRows.length)pcRows=[{complaint:'',duration:''}];renderPC()};d.append(rem);box.append(d)})}
function readPC(){pcRows=pcRows.map((r,i)=>({complaint:$('pc'+i).value.trim(),duration:$('dur'+i).value.trim()}))}
// Quick controls keep one canonical value so generation, reset and presentation drafts agree.
const quickChoices={
'Asthma':{3:['checks',['Viral illness','Dust','Smoke','Allergen','Exercise','Weather change','Missed controller','Unknown trigger']]},
'Chest pain':{3:['select',['Central / retrosternal','Left chest','Right chest','Epigastric']],5:['checks',['Left arm','Right arm','Jaw','Neck','Back','Abdomen','No radiation']],7:['checks',['Exertion worsens','Inspiration worsens','Movement worsens','Palpation reproduces','Meals worsen','Rest relieves','Position affects pain']]},
'Syncope':{3:['select',['Standing','Sitting','Supine','Just stood up','During exercise','After exercise']],4:['checks',['Pain/emotion','Prolonged standing','Heat','Cough','Urination','Straining','Sweating/warmth','Visual dimming','Nausea','No warning']],7:['select',['Immediate orientation','Brief confusion','Prolonged confusion','Not back to baseline','Unknown']]},
'Suspected stroke':{5:['checks',['Right face','Left face','Right arm','Left arm','Right leg','Left leg','Speech/language','Vision','Balance']]},
'Fall from height':{2:['select',['Head first','Feet first','Buttocks first','Side','Outstretched hand','Unknown']]},
'Motor vehicle / motorbike collision':{3:['checks',['Seat belt worn','Unrestrained','Helmet worn','No helmet','Airbag deployed','No airbag deployment','Unknown']],4:['checks',['Ejection','Rollover','Entrapment','Vehicle intrusion','Run over','Unknown']]},
'Fracture':{4:['checks',['Fall','Direct blow','Twisting','Crush','Road collision','Low-energy injury','High-energy injury']],7:['checks',['Open wound','Bleeding','Contamination','Exposed bone','Closed injury reported']]},
'Headache':{4:['select',['Unilateral','Bilateral','Frontal','Occipital','Retro-orbital','Generalised']],8:['checks',['Exertion','Cough/straining','Sexual activity','Worse upright','Worse lying down','Menstrual association','No clear trigger']]},
'PV Bleeding':{10:['checks',['Small clots','Large clots','Tissue passed','No clots reported']],13:['select',['No contraception','Condom','Combined pill','Progestogen-only pill','Injection','Implant','IUD','Sterilisation']]},
'PR Bleeding':{5:['select',['Before stool','During defaecation','After defaecation','Unrelated to defaecation']],10:['checks',['Haemorrhoids','Fissure','Diverticular disease','IBD','Polyps','Colorectal cancer','No known GI disease']]},
'Haematuria':{1:['select',['Visible haematuria','Urine-test finding only']],2:['checks',['Pink','Bright red','Dark red','Tea-coloured','Clots']],3:['select',['Initial','Terminal','Throughout stream','Uncertain']]},
'Cough / Cold / Flu':{1:['select',['Improving','Worsening','Unchanged','Improved then deteriorated']],2:['checks',['Dry cough','Productive cough','Nocturnal','Paroxysmal','Post-tussive vomiting']]},
'PV Discharge':{1:['checks',['Clear','White','Grey','Yellow','Green','Blood-stained','Thin/watery','Thick/curdy','Frothy']],2:['select',['No unusual odour','Fishy','Offensive']],7:['select',['None','Condom','Pill','Injection','Implant','IUD','Other hormonal contraception']]},
'Penile Discharge':{1:['select',['Urethral opening','Beneath foreskin','Uncertain']],2:['checks',['Clear','White','Yellow','Green','Blood-stained','Watery','Mucoid','Thick/purulent']],3:['checks',['Spontaneous','On waking','Only with pressure','Stains underwear']]},
'Leg swelling':{0:['checks',['Sudden onset','Gradual onset','Right leg','Left leg','Both legs','Ankles/feet','Calf','Thigh','Entire leg']],1:['checks',['Worsening','Improving','Worse standing','Worse evening','Improves with elevation','Persists overnight']]},
'Acute abdomen — atraumatic':{1:['checks',['Colicky','Constant','Sharp','Burning','Radiates to back','Radiates to shoulder','Radiates to groin']],2:['checks',['Worsening','Intermittent','Worse food','Worse movement','Worse cough','Relieved by vomiting','Relieved by stool']]},
'Acute abdomen — traumatic':{0:['checks',['Blunt injury','Penetrating injury','Crush','Blast','Road collision','Fall','Assault']]},
'Upper GI bleed':{1:['checks',['Fresh red blood','Clots','Coffee-ground vomit','Mixed with food','Blood alone']],2:['checks',['Retching before blood','Vomiting before blood','No preceding retching','Possible swallowed blood','Possible haemoptysis']]},
'Vomiting & diarrhoea':{0:['checks',['Food contents','Clear fluid','Bilious','Blood','Coffee-ground','Persistent','Intermittent']],1:['checks',['Watery','Loose','Bloody','Mucoid','Black','Large-volume','Small-volume']]},
'Decreased responsiveness — elderly':{3:['checks',['Sudden onset','Gradual onset','Fluctuating','Drowsy','Confused','Withdrawn','Less verbal','Worsening']]},
'Seizure':{1:['select',['First suspected seizure','Known epilepsy','Previous events without diagnosis','Uncertain']],4:['checks',['Focal onset','Bilateral from onset','Stiffening','Rhythmic jerking','Staring','Automatisms','Impaired awareness','Uncertain']],6:['select',['Full recovery between events','Incomplete recovery','No recovery','Single event','Unknown']]},
'Fever':{0:['checks',['Sudden onset','Gradual onset','Persistent','Intermittent','Improving','Worsening']],5:['checks',['Household illness','Work/school outbreak','Recent travel','Mosquito exposure','No known sick contacts']]}
};
function quickSpec(name,index,t,opts){const label=configs[name].fields[index][0];if(/^(Severity \/10|Reported pain severity)$/.test(label))return ['select',Array.from({length:11},(_,i)=>String(i))];if(label==='Progression')return ['select',['Sudden onset','Gradual onset','Improving','Worsening','Intermittent','Persistent']];if(t==='select'||t==='checks')return [t,opts];return quickChoices[name]?.[index]||null}
function quickField(id,label,spec){if(!spec)return field(id,label);const [mode,opts]=spec,wrap=document.createElement('div');wrap.className='quick-field';const title=document.createElement('label');title.textContent=label;wrap.append(title);const canonical=document.createElement('input');canonical.id=id;canonical.type='hidden';wrap.append(canonical);const custom=document.createElement('input');custom.id=id+'-detail';custom.placeholder='Specify / add details';custom.setAttribute('aria-label',label+' — specify');
if(mode==='checks'){const box=document.createElement('div');box.className='quick-options';opts.forEach((text,j)=>{const l=document.createElement('label'),el=document.createElement('input');el.type='checkbox';el.id=id+'-q'+j;el.setAttribute('aria-label',label+' — '+text);l.append(el,document.createTextNode(text));box.append(l);el.onchange=()=>updateQuick(id,spec)});wrap.append(box,custom);custom.oninput=()=>updateQuick(id,spec)}else{const select=document.createElement('select');select.id=id+'-choice';select.setAttribute('aria-label',label);select.add(new Option('Not entered',''));[...new Set([...opts,'Other / specify'])].forEach(o=>select.add(new Option(o,o)));wrap.append(select,custom);custom.hidden=true;select.onchange=()=>{custom.hidden=select.value!=='Other / specify';if(custom.hidden)custom.value='';updateQuick(id,spec)};custom.oninput=()=>updateQuick(id,spec)}return wrap}
function updateQuick(id,spec){const [mode,opts]=spec,detail=$(id+'-detail').value.trim();if(mode==='checks')$(id).value=[...opts.filter((o,j)=>$(id+'-q'+j).checked),detail].filter(Boolean).join('; ');else $(id).value=$(id+'-choice').value==='Other / specify'?detail:$(id+'-choice').value}
function syncQuick(id,spec){const [mode,opts]=spec,value=$(id).value;if(mode==='checks'){const parts=value.split('; ').filter(Boolean);opts.forEach((o,j)=>$(id+'-q'+j).checked=parts.includes(o));$(id+'-detail').value=parts.filter(p=>!opts.includes(p)).join('; ')}else{const known=opts.includes(value)||value==='';$(id+'-choice').value=known?value:'Other / specify';$(id+'-detail').value=known?'':value;$(id+'-detail').hidden=known}}

const examinationChoices={
'Speech / work of breathing':['Full sentences','Phrases only','Words only','Accessory muscle use','Recession','Exhausted'],
'Air entry / wheeze':['Equal air entry','Reduced bilateral air entry','Reduced right air entry','Reduced left air entry','Wheeze','Silent chest'],
'Heart sounds / JVP':['Regular rhythm','Irregular rhythm','Murmur','Rub','JVP not elevated','JVP elevated'],
'Chest air entry / crackles':['Equal air entry','Reduced right air entry','Reduced left air entry','Crackles','Wheeze','Clear on auscultation'],
'Pulses / chest wall / calves':['Peripheral pulses palpable','Pulse asymmetry','Chest wall tenderness','Calf swelling','Calf tenderness'],
'Cardiac examination':['Regular rhythm','Irregular rhythm','Murmur','JVP elevated','Peripheral oedema'],
'Neurological examination':['Alert and orientated','No focal deficit identified','Focal weakness','Sensory deficit','Speech disturbance','Ataxia'],
'Injuries':['Head injury','Tongue injury','Limb injury','No injury identified'],
'Gaze / fields / face / speech':['Gaze deviation','Visual field deficit','Facial asymmetry','Dysarthria','Aphasia'],
'Limb power / sensation / coordination / neglect':['Right arm weakness','Left arm weakness','Right leg weakness','Left leg weakness','Sensory deficit','Ataxia','Neglect'],
'Primary survey findings':['Airway patent','Respiratory distress','Reduced air entry','External bleeding','Poor perfusion','Reduced consciousness'],
'Site / side / deformity / swelling':['Right side','Left side','Swelling','Deformity','Bruising'],
'Skin / wounds / tenting':['Skin intact','Open wound','Skin tenting','Contamination','Exposed bone'],
'Tenderness / adjacent joints':['Local tenderness','Adjacent joint tenderness','Restricted movement'],
'Named pulses / capillary refill / temperature':['Pulse palpable','Pulse reduced','Pulse absent','Warm distally','Cold distally','Delayed capillary refill'],
'Named nerve motor / sensory findings':['Motor function intact in tested nerves','Sensory function intact in tested nerves','Motor deficit','Sensory deficit'],
'Compartments / passive stretch pain':['Compartments soft','Compartments tense','Pain on passive stretch','No pain on passive stretch'],
'Visual acuity / fields / eye movements':['Visual acuity reduced','Visual field deficit','Restricted eye movement','Diplopia','Eye movements full'],
'Full neurological findings':['Alert and orientated','No focal deficit identified','Focal weakness','Sensory deficit','Ataxia','Speech disturbance'],
'Fundoscopy':['Disc margins clearly seen','Papilloedema suspected','Fundus not adequately visualised'],
'Neck stiffness / rash / temporal arteries':['Neck stiffness','No neck stiffness','Rash','Temporal artery tenderness'],
'Abdominal findings':['Soft','Non-distended','Distended','Tenderness','Guarding','Rigidity','Palpable mass'],
'Abdominal findings / uterine size':['Soft','Distended','Lower abdominal tenderness','Guarding','Palpable uterus'],
'Speculum findings if indicated':['Active bleeding','Clots','Tissue at os','Discharge','Cervical lesion'],
'Pelvic examination if appropriate and safe':['Cervical motion tenderness','Uterine tenderness','Adnexal tenderness','Adnexal mass'],
'Perianal inspection':['Fissure','External haemorrhoid','Prolapse','Bleeding','Perianal lesion'],
'DRE / stool appearance':['Brown stool','Fresh blood','Dark red blood','Melaena','Rectal mass','Tenderness','Impacted stool'],
'Liver disease signs':['Jaundice','Ascites','Spider naevi','Palmar erythema','Asterixis'],
'Abdomen / renal angle tenderness':['Soft abdomen','Suprapubic tenderness','Right renal angle tenderness','Left renal angle tenderness','Guarding'],
'Bladder distension / scan':['Bladder palpable','Suprapubic fullness','Suprapubic tenderness'],
'Genital / meatal findings if indicated':['Meatal blood','Discharge','Lesion','Swelling'],
'Respiratory effort / air entry / added sounds':['No increased work of breathing','Increased work of breathing','Equal air entry','Reduced air entry','Wheeze','Crackles','Stridor'],
'Throat / nose / nodes':['Pharyngeal erythema','Tonsillar enlargement','Exudate','Rhinorrhoea','Cervical lymphadenopathy'],
'Ear / sinus findings if indicated':['Tympanic membrane erythema','Bulging tympanic membrane','Ear discharge','Sinus tenderness'],
'External genital findings':['Erythema','Excoriation','Ulcer','Vesicles','Swelling','Discharge'],
'Speculum / cervix findings':['Vaginal discharge','Cervical mucopus','Cervical friability','Contact bleeding','Foreign body','Visible lesion'],
'Cervical motion / uterine / adnexal tenderness if assessed':['Cervical motion tenderness','Uterine tenderness','Right adnexal tenderness','Left adnexal tenderness','No tenderness on assessed components'],
'Meatal / glans / foreskin findings':['Urethral discharge','Meatal erythema','Balanitis','Ulcer','Vesicles','Foreskin swelling'],
'Testicular / epididymal findings':['Right tenderness','Left tenderness','Scrotal swelling','High-riding testis','Epididymal tenderness'],
'Nodes / skin / joint findings':['Inguinal lymphadenopathy','Rash','Joint swelling','Joint tenderness'],
'Side / distribution / pitting':['Right leg','Left leg','Bilateral','Pitting','Non-pitting','Ankle/foot','Calf','Entire leg'],
'Skin / warmth / wounds / calf circumference':['Erythema','Warmth','Ulcer','Varicosities','Pigmentation','Calf asymmetry'],
'Pulses / distal neurology':['Distal pulses palpable','Reduced pulses','Absent pulse','Motor deficit','Sensory deficit'],
'JVP / heart / lungs':['JVP elevated','Murmur','Irregular rhythm','Crackles','Wheeze'],
'Abdomen / ascites':['Distended','Ascites','Palpable mass','Tenderness'],
'Inspection / scars / distension / bowel sounds':['Surgical scar','Distension','Visible hernia','Bowel sounds present','Bowel sounds absent'],
'Tenderness / guarding / rigidity / masses':['Localised tenderness','Generalised tenderness','Guarding','Rigidity','Palpable mass'],
'Groins / hernias / renal angles':['Groin hernia','Tender hernia','Right renal angle tenderness','Left renal angle tenderness'],
'Heart / lungs':['Regular rhythm','Irregular rhythm','Murmur','Clear lungs','Crackles','Wheeze'],
'Wounds / bruising / abdomen / flanks / back':['Penetrating wound','Bruising','Seat-belt mark','Distension','Flank tenderness','Back tenderness'],
'Tenderness / guarding / rigidity':['Tenderness','Guarding','Rigidity'],
'Chest / pelvis / perineum / meatus':['Chest tenderness','Pelvic tenderness','Perineal bruising','Blood at meatus'],
'Airway / perfusion / mental state':['Airway patent','Active haematemesis','Pallor','Poor perfusion','Drowsy','Confused'],
'DRE / stool appearance if assessed':['Brown stool','Fresh blood','Melaena','Rectal mass','Tenderness'],
'Weight / hydration / perfusion':['Dry mucosa','Sunken eyes','Reduced skin turgor','Delayed capillary refill','Cool peripheries'],
'Focal neurological findings':['Right-sided weakness','Left-sided weakness','Speech disturbance','Gaze deviation','Sensory deficit'],
'Chest / cardiac findings':['Clear lungs','Crackles','Wheeze','Reduced air entry','Murmur','Irregular rhythm'],
'Abdomen / bladder scan':['Abdominal tenderness','Bladder distension','Palpable mass'],
'Skin / wounds / injuries / pressure areas':['Wound','Pressure injury','Bruising','Cellulitis','Rash','Injection site'],
'Pupils / gaze / focal neurological findings':['Pupils equal and reactive','Unequal pupils','Gaze deviation','Focal weakness','Speech disturbance'],
'Head / tongue / shoulder / other injuries':['Head injury','Lateral tongue injury','Tip of tongue injury','Shoulder injury','Other limb injury'],
'Fever source / meningism / rash':['Neck stiffness','Rash','Respiratory findings','Urinary findings','Skin infection'],
'Cardiac / respiratory findings':['Regular rhythm','Irregular rhythm','Murmur','Clear lungs','Wheeze','Crackles','Reduced air entry'],
'Hydration / toxidrome findings':['Dry mucosa','Sweating','Dry skin','Excessive secretions','Tremor','Clonus'],
'Alertness / interaction / GCS if indicated':['Alert','Interacting normally for age','Irritable','Lethargic','Drowsy','Confused','Unresponsive'],
'Perfusion / capillary refill / hydration':['Warm peripheries','Cool peripheries','Delayed capillary refill','Dry mucosa','Reduced skin turgor'],
'Skin / rash / wounds / device sites':['Rash','Non-blanching rash','Wound infection','Device-site inflammation','Pressure injury'],
'ENT / nodes':['Pharyngeal erythema','Exudate','Otoscopic abnormality','Cervical lymphadenopathy'],
'Cardiac findings / murmur':['Regular rhythm','Irregular rhythm','Murmur','JVP elevated'],
'Abdominal / renal angle findings':['Abdominal tenderness','Guarding','Right renal angle tenderness','Left renal angle tenderness'],
'Meningism / neurological findings':['Neck stiffness','Photophobia','Focal deficit','Altered consciousness'],
'Joint findings':['Swelling','Warmth','Tenderness','Restricted movement'],
'Distribution / extent / symmetry':['Localised','Generalised','Symmetrical','Asymmetrical','Dermatomal','Palms involved','Soles involved'],
'Morphology / colour / size / borders':['Macules','Papules','Plaques','Wheals','Vesicles','Bullae','Pustules','Petechiae','Purpura','Scaling','Crusting'],
'Blanching / non-blanching':['Blanching','Non-blanching'],
'Warmth / tenderness / swelling':['Warmth','Tenderness','Swelling','Fluctuance','Necrosis','Crepitus'],
'Mucosal / eye / genital findings if indicated':['Oral erosion','Eye redness','Genital erosion','No lesions on assessed mucosal sites'],
'Palms / soles / scalp / nails':['Palm lesions','Sole lesions','Scalp involvement','Nail changes'],
'Systemic findings / nodes':['Lymphadenopathy','Facial swelling','Jaundice','Joint swelling'],
'Abdominal distension / tenderness / masses':['Distension','Tenderness','Palpable stool','Palpable mass'],
'Guarding / rigidity / hernias':['Guarding','Rigidity','Hernia'],
'Perianal findings if indicated':['Fissure','Haemorrhoid','Soiling','Bleeding'],
'DRE findings if indicated, consent/chaperone':['Impacted stool','Empty rectum','Blood','Mass','Tenderness'],
'Neurological / spinal findings if indicated':['Limb weakness','Sensory deficit','Saddle sensory change','Abnormal reflexes'],
'Respiratory effort / secretions / aspiration':['Respiratory depression','Increased work of breathing','Excessive secretions','Wheeze','Crackles'],
'Perfusion / rhythm / temperature':['Poor perfusion','Tachycardia','Bradycardia','Irregular rhythm','Hyperthermia'],
'Skin wet/dry / oral burns / patches / injection sites':['Sweating','Dry skin','Oral burns','Medication patch','Injection marks'],
'Clonus / reflexes / rigidity / fasciculations':['Clonus','Hyperreflexia','Rigidity','Fasciculations','Tremor'],
'Abdomen / bowel sounds / bladder':['Tenderness','Bowel sounds increased','Bowel sounds reduced','Bladder distension'],
'Appearance / behaviour / engagement':['Calm','Cooperative','Agitated','Withdrawn','Disinhibited','Poor self-care','Limited engagement'],
'Speech / mood / affect':['Pressured speech','Slow speech','Low mood','Elevated mood','Irritable','Anxious','Labile affect'],
'Thought form / content / perception':['Disorganised thought','Paranoid content','Delusional content','Reports hallucinations','Responding to unseen stimuli'],
'Attention / orientation / memory / fluctuation':['Orientated','Disorientated','Inattention','Memory impairment','Fluctuating alertness'],
'Insight / judgement / capacity':['Insight limited','Judgement impaired','Decision-specific capacity assessment required'],
'Infection / injury / toxidrome screen':['Injury identified','Infection signs','Intoxication signs','Withdrawal signs'],
'Measured weight / dehydration / perfusion':['Dry mucosa','Reduced skin turgor','Cool peripheries','Delayed capillary refill'],
'Respiratory pattern / chest findings':['Deep rapid breathing','Kussmaul pattern','Wheeze','Crackles','Reduced air entry'],
'Heart rhythm / fluid overload signs':['Regular rhythm','Irregular rhythm','JVP elevated','Oedema','Crackles'],
'Infection source / feet / injection or pump site':['Skin infection','Foot wound','Injection-site inflammation','Pump-site abnormality'],
'Speech / mental state / work of breathing':['Full sentences','Phrases only','Words only','Accessory muscle use','Drowsy','Confused','Exhausted'],
'Airway sounds / trachea / chest symmetry':['Stridor','Wheeze audible','Trachea central','Tracheal deviation','Asymmetrical expansion'],
'Percussion / bilateral air entry / wheeze / crackles':['Equal air entry','Reduced right air entry','Reduced left air entry','Wheeze','Crackles','Dullness','Hyper-resonance'],
'Heart sounds / rhythm / JVP / perfusion':['Regular rhythm','Irregular rhythm','Murmur','JVP elevated','Poor perfusion'],
'Oedema / calf asymmetry or tenderness':['Bilateral oedema','Unilateral swelling','Calf asymmetry','Calf tenderness'],
'Pallor / rash / angioedema':['Pallor','Urticaria','Angioedema','Other rash'],
'Child: recession / grunting / feeding / apnoea':['Recession','Grunting','Nasal flaring','Head bobbing','Apnoea','Poor feeding']
};
const examinationOpposites=[['Regular rhythm','Irregular rhythm'],['Equal air entry','Reduced right air entry','Reduced left air entry','Reduced bilateral air entry','Silent chest'],['Skin intact','Open wound','Exposed bone'],['Pulse palpable','Pulse reduced','Pulse absent'],['Compartments soft','Compartments tense'],['Pain on passive stretch','No pain on passive stretch'],['Blanching','Non-blanching'],['Bowel sounds present','Bowel sounds absent'],['Orientated','Disorientated'],['Pupils equal and reactive','Unequal pupils'],['No increased work of breathing','Increased work of breathing']];
function examQuickField(id,label){const box=document.createElement('div');box.className='exam-quick';const title=document.createElement('label');title.textContent=label;box.append(title);const value=document.createElement('input');value.type='hidden';value.id=id;box.append(value);const status=document.createElement('select');status.id=id+'-state';status.setAttribute('aria-label',label+' — assessment');[['','Not entered'],['normal','Normal on assessed components'],['findings','Findings selected / specified'],['not-assessed','Not assessed'],['deferred','Deferred'],['declined','Declined']].forEach(([v,t])=>status.add(new Option(t,v)));box.append(status);const options=examinationChoices[label]||[];if(options.length){const choices=document.createElement('div');choices.className='quick-options';options.forEach((t,j)=>{const l=document.createElement('label'),check=document.createElement('input');check.id=id+'-x'+j;check.type='checkbox';check.setAttribute('aria-label',label+' — '+t);check.onchange=()=>{if(check.checked){const groups=examinationOpposites.filter(g=>g.includes(t));options.forEach((o,k)=>{if(k!==j&&groups.some(g=>g.includes(o)))$(id+'-x'+k).checked=false})}status.value='findings';updateExam(id,label)};l.append(check,document.createTextNode(t));choices.append(l)});box.append(choices)}const detail=document.createElement('input');detail.id=id+'-notes';detail.placeholder='Site, side, measurements or other findings';detail.setAttribute('aria-label',label+' — details');detail.oninput=()=>{if(detail.value.trim())status.value='findings';updateExam(id,label)};box.append(detail);status.onchange=()=>{if(status.value!=='findings'){options.forEach((o,j)=>$(id+'-x'+j).checked=false);detail.value=''}updateExam(id,label)};return box}
function updateExam(id,label){const state=$(id+'-state').value,options=examinationChoices[label]||[],selected=options.filter((o,j)=>$(id+'-x'+j).checked),notes=$(id+'-notes').value.trim();if(state==='normal')$(id).value='Normal on assessed components';else if(state==='not-assessed')$(id).value='Not assessed';else if(state==='deferred')$(id).value='Deferred';else if(state==='declined')$(id).value='Declined';else $(id).value=[...selected,notes].filter(Boolean).join('; ')}
function examMeasurements(id,label){const box=document.createElement('div');box.className='exam-quick wide';const title=document.createElement('label');title.textContent=label;box.append(title);const canonical=document.createElement('input');canonical.type='hidden';canonical.id=id;box.append(canonical);const grid=document.createElement('div');grid.className='vitals-grid';[['sbp','SBP','mmHg',1,400],['dbp','DBP','mmHg',1,300],['hr','HR','/min',1,400],['rr','RR','/min',1,150],['spo2','SpO₂','%',1,100],['temp','Temperature','°C',20,45]].forEach(([key,n,u,min,max])=>{const l=field(id+'-v-'+key,n+' ('+u+')'),e=l.lastElementChild;e.type='number';e.min=min;e.max=max;e.step='any';e.oninput=()=>updateVitals(id);grid.append(l)});const oxygen=field(id+'-v-oxygen','Oxygen status',['Room air','Nasal cannula','Face mask','Non-rebreather mask','NIV','Invasive ventilation','Other']);oxygen.lastElementChild.onchange=()=>{
const onAir=oxygen.lastElementChild.value==='Room air';
const input=$(id+'-v-flow');if(onAir)input.value='';input.disabled=onAir;updateVitals(id)
};grid.append(oxygen);const flow=field(id+'-v-flow','Oxygen flow / FiO₂ / details');flow.lastElementChild.oninput=()=>updateVitals(id);grid.append(flow);box.append(grid);const map=document.createElement('p');map.className='hint map-hint';map.id=id+'-v-map';map.setAttribute('role','status');map.hidden=true;const tl=document.createElement('label');tl.className='score-autotoggle';tl.hidden=true;const tick=document.createElement('input');tick.type='checkbox';tick.id=id+'-v-maptarget';tick.onchange=()=>updateVitals(id);tl.append(tick,' Add the first-hour MAP target to the note');box.append(map,tl);return box}
// Mean arterial pressure, and the first-hour MAP target when the BP is severely raised (JNC 7; ACC/AHA 2017).
function mapTarget(sbp,dbp){if(!(sbp>0&&dbp>0&&sbp>dbp))return null;const map=Math.round((sbp+2*dbp)/3),severe=sbp>=180||dbp>=120;return {map,severe,target:Math.round(map*0.75),sbpTarget:Math.round(sbp*0.75)}}
function mapAdvice(m){return m.severe?'MAP '+m.map+' mmHg. Severe hypertension (180/120 or higher). If this is a hypertensive emergency (new or worsening organ damage), lower the MAP by no more than 25% in the first hour: to about '+m.target+' mmHg, not lower (systolic about '+m.sbpTarget+'). Then, if stable, towards 160/100–110 over the next 2 to 6 hours, and to normal over 24 to 48 hours. Different targets apply in aortic dissection (systolic under 120 within the first hour), severe pre-eclampsia, eclampsia or phaeochromocytoma crisis (systolic under 140 in the first hour), and acute stroke or intracerebral haemorrhage. Without organ damage (hypertensive urgency), rapid lowering is not advised. Sources: JNC 7 (2003); ACC/AHA hypertension guideline (2017).':'MAP '+m.map+' mmHg.'}
function updateVitals(id){const get=k=>$(id+'-v-'+k).value.trim(),parts=[];const a=get('sbp'),b=get('dbp');const m=mapTarget(Number(a),Number(b)),hint=$(id+'-v-map'),tick=$(id+'-v-maptarget');if(hint){hint.hidden=!m;hint.textContent=m?mapAdvice(m):'';tick.parentElement.hidden=!(m&&m.severe);if(!(m&&m.severe))tick.checked=false}if(a||b)parts.push('BP '+(a||'—')+'/'+(b||'—')+' mmHg'+(m?' (MAP '+m.map+' mmHg)':''));if(m&&m.severe&&tick&&tick.checked)parts.push('first-hour target MAP about '+m.target+' mmHg (a fall of no more than 25%)');[['hr','HR','/min'],['rr','RR','/min'],['spo2','SpO₂','%'],['temp','Temperature','°C']].forEach(([k,n,u])=>{if(get(k))parts.push(n+' '+get(k)+' '+u)});if(get('oxygen'))parts.push(get('oxygen'));if(get('oxygen')!=='Room air'&&get('flow'))parts.push('Oxygen details: '+get('flow'));$(id).value=parts.join('; ')}
function renderExam(){const labels=[...examCommon,...(examination[$('condition').value]||[])];$('exam').replaceChildren();
const habitus=document.createElement('div');habitus.className='fields wide';
habitus.append(field('exam-seenin','Seen in',['Resus','Majors','Minors','Triage','Paediatric area','Ambulance bay','Corridor','Observation ward','Other / specify']),field('exam-seenin-details','Seen in — other area'),field('exam-position','Position when examined',['Lying on trolley','Sitting up on trolley','Sitting in chair','In wheelchair','Standing / ambulant']),field('exam-chaperone','Chaperone',['Present','Offered and declined','Not required']),field('exam-chaperone-name','Chaperone name and role'),field('exam-habitus','Body habitus',['Average','Slim','Large','Muscular','Cachectic','Other / specify']),field('exam-habitus-details','Body habitus / appearance details'));
$('exam').append(habitus);labels.forEach((n,i)=>{if(i===1){$('exam').append(examMeasurements('e'+i,n));return}if(i===0){$('exam').append(quickField('e'+i,n,['select',['Alert and comfortable','Alert but distressed','Drowsy','Confused','Unresponsive']]));return}if(i===2){$('exam').append(quickField('e'+i,n,['checks',['Moist mucosa','Dry mucosa','Warm peripheries','Cool peripheries','Capillary refill <2 seconds','Delayed capillary refill']]));return}if(active==='Sexual assault'&&!examinationChoices[n]){$('exam').append(field('e'+i,n));return}if(/Ulcer site \/ length|Foot classification|Calf circumference|DVT Wells|Groin relation|PEF|NIHSS|4AT|ECG rhythm|pH|bicarbonate|Sodium|potassium|Glucose|glucose|time \/ findings|assessment time|Lying \/ standing BP|Temperature \/ measurement|Fetal assessment|Measured weight|Child: weight|Child: neurological|GCS|Serial abdominal|Pregnancy \/ postpartum BP/.test(n)){$('exam').append(field('e'+i,n));return}$('exam').append(examQuickField('e'+i,n))})}
function syncExam(){const labels=[...examCommon,...(examination[active]||[])];labels.forEach((n,i)=>{if(i===0)syncQuick('e'+i,['select',['Alert and comfortable','Alert but distressed','Drowsy','Confused','Unresponsive']]);if(i===2)syncQuick('e'+i,['checks',['Moist mucosa','Dry mucosa','Warm peripheries','Cool peripheries','Capillary refill <2 seconds','Delayed capillary refill']])})}

function renderForm(){$('obs-slot')?.replaceChildren();const c=configs[$('condition').value];$('details-title').textContent=$('condition').value+' history';$('fields').replaceChildren();c.fields.forEach(([n,p,t,opts],i)=>$('fields').append(quickField('f'+i,n,quickSpec($('condition').value,i,t,opts))));renderSymptoms(c.sym);addHistoryShortcuts();
// Each typed history box shows the sentence it will become, so answers can be phrased to fit.
c.fields.forEach(([label],i)=>{const el=$('f'+i);if(!el||el.tagName!=='INPUT'||['hidden','checkbox'].includes(el.type))return;let t=narrativeTemplates[$('condition').value]?.[i];if(label==='Duration')t='Symptoms have been present for {v} (used only if the complaint has no duration)';else if(!t&&label.startsWith('Treatment before arrival'))t='Pre-arrival treatment and response were {v}';if($('condition').value==='Fracture'&&i===1)t='Occupation: {v}';if(t){el.placeholder='Note reads: '+t.replace('{v}','…');el.title=el.placeholder}});
document.querySelectorAll('#pcs input[id^="pc"]').forEach(e=>e.placeholder=complaintExample());renderExam();renderNormalExam();enhanceSystemExam();sectionExamination();streamline();addQuickNormal();moveObservations();if(matchMedia('(max-width:850px)').matches)document.querySelectorAll('#normal-exam > details').forEach((d,k)=>d.open=k===0);if(bedsideGuidance[active]){const hint=document.createElement('p');hint.className='hint wide';hint.textContent=bedsideGuidance[active];$('exam').prepend(hint)}$('extra').value='';$('examother').value='';$('output').value=''}
function formSnapshot(){const d={};document.querySelectorAll('#fields input,#fields select,#symptoms input,#symptoms select,#exam input,#exam select,#extra,#examother').forEach(e=>{if(e.id&&!/-q\d+$|-detail$|-choice$/.test(e.id))d[e.id]=e.type==='checkbox'?e.checked:e.value});return d}
$('condition').onchange=()=>{if(keepManualEdits()){$('condition').value=active;return}noteEdited=false;rememberObservations();if(active)drafts[active]=formSnapshot();active=$('condition').value;renderForm();Object.entries(drafts[active]||{}).forEach(([k,v])=>{if($(k)){if($(k).type==='checkbox')$(k).checked=v;else $(k).value=v}});configs[active].fields.forEach(([n,p,t,opts],i)=>{const spec=quickSpec(active,i,t,opts);if(spec)syncQuick('f'+i,spec)});moveObservations();syncExam();$('e1-v-flow').disabled=$('e1-v-oxygen').value==='Room air';refreshSymptoms();document.querySelectorAll('#fields select,#symptoms select').forEach(s=>s.syncButtons?.());$('status').textContent='Loaded '+active+' history and examination fields.'};
// Deterministic wording only. No external service, diagnosis, or inferred clinical facts.
// Pertinent positives and negatives in plain clinical prose. Uses only what was selected:
// a pronoun only when sex was entered, and attribution whenever someone else gave the history.
function joinOr(items){const a=items.map(String).map(x=>x.trim()).filter(Boolean);return a.length<2?(a[0]||''):a.length===2?a.join(a.some(x=>/ or /.test(x))?' and ':' or '):a.slice(0,-1).join(', ')+(a.some(x=>/ or /.test(x))?' and ':' or ')+a[a.length-1]}
function symptomSentences(groups){
  const source=$('source').value, sex=$('sex').value, out=[];
  const subject=sex==='Female'?'She':sex==='Male'?'He':'The patient';
  const other=source!=='Patient'?'the '+source.toLowerCase():'';
  if(groups.Present.length) out.push(sentenceClinical((other?'According to '+other+', associated':'Associated')+' symptoms include '+joinClinical(groups.Present)));
  if(groups.Absent.length) out.push(sentenceClinical(other?other.charAt(0).toUpperCase()+other.slice(1)+' reports no '+joinOr(groups.Absent):subject+' denies '+joinOr(groups.Absent)));
  if(groups.Uncertain.length) out.push(sentenceClinical('It is unclear whether there is '+joinOr(groups.Uncertain)));
  if(groups.Declined.length) out.push(sentenceClinical((subject==='The patient'?'The patient':subject)+' declined to discuss '+joinClinical(groups.Declined)));
  return out;
}
function joinClinical(items){const a=items.map(String).map(x=>x.trim()).filter(Boolean);return a.length<2?(a[0]||''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1]}
// A history question answered N becomes a natural negative: "No VTE or aortic risk factors.", "Not pregnant."
function ynNegative(label){
  let head=label.split(':')[0].trim(), detail=label.includes(':')?label.slice(label.indexOf(':')+1).trim():'';
  head=head.replace(/\s*\([^)]*\)/g,'').replace(/\s*—.*$/,'').replace(/\s+if\s+(?:volunteered|discussed|known|relevant)$/i,'').replace(/\s+and findings$/i,'').trim();
  // drop trailing parts that only make sense when answered yes ("and response", "dose and timing")
  head=head.replace(/\s*(?:,|\band\b|\/)\s*(?:(?:the\s+)?(?:response|responses|dose|doses|last dose|timing|adherence|change|changes|progression|details?|results?|how it was identified|when)\b[\s,\/a-z]*)$/i,'').trim();
  const special=[
    [/^smoking(?:\s*\/\s*vaping)?$/i,()=>/vap/i.test(head)?'Does not smoke or vape':'Non-smoker'],
    [/^pregnan/i,()=>/postpartum/i.test(label)?'Not pregnant or postpartum':'Not pregnant'],
    [/^witness/i,()=>'Unwitnessed'],
    [/^(?:possible\s+)?triggers?\b/i,()=>'No trigger identified'],
    [/^risk assessment/i,()=>'No risks identified'+(detail?' ('+detail+')':'')],
    [/^travel/i,()=>'No recent travel'],
    [/^change from baseline/i,()=>'No change from baseline'],
    [/^alcohol/i,()=>'No alcohol use'],
    [/^allerg/i,()=>'No known allergies']
  ];
  for(const [re,fn] of special) if(re.test(head)) return fn();
  const parts=head.split(/\s*\/\s*/).filter(Boolean);
  let phrase=parts.length>1?parts.slice(0,-1).join(', ')+' or '+parts[parts.length-1]:head;
  phrase=lowerClinicalStart(phrase);
  phrase=phrase.replace(/,?\s*(?:or\s+)?(?:last doses?|auto-injector carried)$/i,'').replace(/^previous anaphylaxis, known allergies$/i,'previous anaphylaxis or known allergies');
  phrase=phrase.replace(/, ([^,]+)$/,(m,x)=>/ or /.test(phrase)?m:' or '+x);
  const det=detail?' ('+detail.split(/\s*\/\s*/).join(', ').replace(/, ([^,]+)$/,' or $1')+')':'';
  return 'No '+phrase+(/^(cofactors?|exposures?)$/i.test(head)?det:'');
}
// Slashes between option words read as "or" in prose ("nausea/vomiting" → "nausea or vomiting"); units and scores keep them.
function proseSlashes(text){return String(text).replace(/\band\/or\b/gi,'and or').replace(/\b([A-Za-z][a-z]{2,})\s*\/\s*([A-Za-z][a-z]{2,}|[A-Z]{2,})\b/g,'$1 or $2').replace(/\band or\b/g,'and/or')}
// Final smoothing of the HPC: slashes from chip and symptom names, and "first episode" phrasings.
function polishHPC(t){
  return proseSlashes(t)
    .replace(/[^.]*\b(?:is|are) (?:described|reported) as first (suspected )?(episode|seizure)\b[^.]*\./gi,(m,susp,what)=>'This is the first '+(susp||'')+what+'.')
    // "Medication history: X." reads as a form; turn the common colon headings into sentences.
    .replace(/(^|\.\s+)([A-Z][^.:]{2,60}?\bhistory): ([^.]+)\./g,(m,pre,head,v)=>pre+head+' includes '+lowerClinicalStart(v)+'.')
    .replace(/(^|\.\s+)([A-Z][^.:]{2,60}?\bstatus): ([^.]+)\./g,(m,pre,head,v)=>pre+head+' is '+lowerClinicalStart(v)+'.')
    .replace(/\s{2,}/g,' ');
}
function lowerClinicalStart(value){return /^[A-Z][a-z]/.test(value)&&!/^(Alzheimer|Lewy|Parkinson|Huntington|Wernicke|Korsakoff|Creutzfeldt|Down|Bell|Baker|Crohn|Graves|Addison|Cushing)\b/.test(value)?value.charAt(0).toLowerCase()+value.slice(1):value}
function cleanClinical(value){return String(value||'').trim().replace(/[.!?]+$/,'')}
function sentenceClinical(value){const v=cleanClinical(value);return v?v+'.':''}
function clinicalList(value){return joinClinical(cleanClinical(value).split(/;\s*/))}
function durationWords(raw){const v=cleanClinical(raw).replace(/^x\s*/i,'');const m=v.match(/^(\d+(?:\.\d+)?)\s*\/\s*(24|7|52|12)$/);if(m)return m[1]+' '+({24:'hour',7:'day',52:'week',12:'month'}[m[2]])+(Number(m[1])===1?'':'s');return v}
function ageWords(raw,unit){if(!raw)return '';const u=unit.replace(/s$/,'');return raw+'-'+u+'-old'}
const narrativeTemplates={
'Asthma':{2:'Pre-arrival treatment and response were {v}',3:'Possible triggers include {v}',4:'Reliever use is reported as {v}',5:'Usual controller use and adherence are reported as {v}',6:'Previous asthma admissions or intensive care are reported as {v}',7:'Baseline asthma control is described as {v}'},
'Chest pain':{7:'Aggravating and relieving factors include {v}',8:'Previous episodes and cardiac history are reported as {v}',9:'Relevant thromboembolic or aortic risk factors are reported as {v}'},
'Syncope':{3:'At the time of the episode, posture and activity were described as {v}',4:'Before the episode, the patient describes {v}',5:'Loss of consciousness reportedly lasted {v}',6:'The witness describes {v}',7:'Recovery is described as {v}',8:'Previous episodes and cardiac history are reported as {v}',9:'Medication changes or fluid losses are reported as {v}'},
'Suspected stroke':{0:'The patient was last known well at {v}',1:'Symptoms were first noticed at {v}',5:'The deficit involves {v}',6:'Baseline function and previous deficits are described as {v}',7:'Anticoagulant use and the last dose are reported as {v}',8:'Recent bleeding, surgery or head injury is reported as {v}',9:'Collateral history describes {v}'},
'Fall from height':{0:'The injury occurred at {v}',1:'The fall height and landing surface are described as {v}',2:'The patient reportedly landed {v}',3:'The circumstances preceding the fall are described as {v}',4:'The witness describes {v}',5:'Loss of consciousness or amnesia is reported as {v}',6:'Pain is reported at {v}',7:'Anticoagulant use and the last dose are reported as {v}',8:'Before arrival, the patient received {v}'},
'Motor vehicle / motorbike collision':{0:'The collision occurred at {v}',1:'The patient was the {v}',2:'The estimated speed and direction of impact are described as {v}',3:'Protective equipment use is reported as {v}',4:'Additional collision details include {v}',5:'The reported body impact involved {v}',6:'Symptoms preceding the collision are reported as {v}',7:'Loss of consciousness, amnesia and witness observations are reported as {v}',8:'Pain is reported at {v}',9:'Relevant medication use is reported as {v}'},
'Fracture':{0:'The injury occurred on {v}',3:'The affected site is {v}',4:'The mechanism is described as {v}',5:'Pain, swelling and their progression are described as {v}',6:'Limb use and weight-bearing since injury are described as {v}',7:'The reported wound features include {v}',8:'Previous injury, surgery or implants at this site are reported as {v}',9:'Relevant bone health history is reported as {v}',10:'Anticoagulant use and the last dose are reported as {v}',11:'Treatment or splinting and the response are reported as {v}',12:'Tetanus status is reported as {v}',13:'The last meal was {v}'},
'Headache':{1:'The headache began at {v}',2:'The onset was {v}',3:'It reached maximum intensity over {v}',4:'Its location and radiation are described as {v}',7:'Episode frequency and duration are reported as {v}',8:'Triggers or positional features include {v}',9:'Compared with previous headaches, the patient reports {v}',10:'Treatment, dose and response are reported as {v}',11:'Analgesic or triptan use is reported as {v}',12:'Pregnancy or postpartum status is reported as {v}',13:'Relevant cancer, immune or anticoagulation history is reported as {v}',14:'Recent trauma or spinal procedures are reported as {v}',15:'Relevant exposures or similar household symptoms are reported as {v}'},
'PV Bleeding':{1:'The obstetric history is {v}',2:'The last menstrual period and usual cycle are reported as {v}',3:'Pregnancy status is reported as {v}',4:'Pregnancy testing is reported as {v}',5:'Gestation and pregnancy location are reported as {v}',6:'Recent delivery details are reported as {v}',7:'Menopausal status and HRT use are reported as {v}',8:'Pad use and saturation are described as {v}',9:'Flooding or soaking of clothing and bedding is reported as {v}',10:'Clot or tissue passage is described as {v}',11:'The bleeding occurs {v}',12:'Associated pain is described as {v}',13:'Contraceptive use and adherence are reported as {v}',14:'Previous ectopic pregnancy, miscarriage, PID or tubal surgery is reported as {v}',15:'Relevant gynaecological history includes {v}',16:'Anticoagulant or hormonal medication use is reported as {v}',17:'Bleeding, anaemia or transfusion history is reported as {v}',18:'Treatment and response are reported as {v}'},
'PR Bleeding':{1:'The onset and number of episodes are reported as {v}',2:'The blood or stool is described as {v}',3:'Blood is noted {v}',4:'The amount and clot passage are described as {v}',5:'Bleeding occurs {v}',6:'The bleeding has been {v}',7:'Pain and its relationship to bleeding are described as {v}',8:'Previous bleeding or transfusions are reported as {v}',9:'Previous endoscopy and its findings are reported as {v}',10:'Relevant gastrointestinal history includes {v}',11:'Ulcer, liver disease or portal hypertension history is reported as {v}',12:'Anticoagulant or antiplatelet use and last doses are reported as {v}',13:'NSAID, iron, bismuth or alcohol use is reported as {v}',14:'Recent procedures, radiotherapy or aortic graft history are reported as {v}',15:'Relevant travel, antibiotic use or infectious exposure is reported as {v}',16:'Relevant family history includes {v}',17:'Treatment and response are reported as {v}'},
'Haematuria':{0:'Onset and progression are described as {v}',1:'The haematuria was identified as {v}',2:'The urine and any clots are described as {v}',3:'Bleeding occurs {v}',4:'Associated pain is described as {v}',5:'The last void and urine output are reported as {v}',6:'Previous episodes or urological investigations are reported as {v}',7:'Relevant urinary tract history includes {v}',8:'Anticoagulant use and the last dose are reported as {v}',9:'Recent trauma, instrumentation or exercise is reported as {v}',10:'Smoking and occupational exposure are reported as {v}',11:'Radiotherapy or cyclophosphamide exposure is reported as {v}',12:'Other relevant renal or bleeding history includes {v}',13:'Pregnancy, menstruation or another bleeding source is reported as {v}',14:'Treatment and response are reported as {v}'},
'Cough / Cold / Flu':{0:'Symptoms began at {v}',1:'The illness has been {v}',2:'The cough is described as {v}',3:'Sputum is described as {v}',4:'The reported fever history is {v}',5:'Oral intake and urine output are reported as {v}',6:'Treatment, doses and response are reported as {v}',7:'Baseline respiratory health is described as {v}',8:'Pregnancy or immune status is reported as {v}',9:'Relevant contacts or travel include {v}',10:'Respiratory testing is reported as {v}',11:'Vaccination history is reported as {v}',12:'Smoking or vaping is reported as {v}',13:'Recent admission or antibiotic use is reported as {v}',14:'TB exposure or prolonged cough risks are reported as {v}'},
'PV Discharge':{0:'Onset, progression and recurrence are described as {v}',1:'The discharge is described as {v}',2:'Its odour is described as {v}',3:'Its relationship to menstruation or intercourse is described as {v}',4:'Menstrual and obstetric history is reported as {v}',5:'Pregnancy possibility or testing is reported as {v}',6:'Menopausal, breastfeeding or postpartum status is reported as {v}',7:'Contraception is reported as {v}',8:'Recent sexual contacts are described as {v}',9:'Condom use and exposure sites are reported as {v}',10:'Partner symptoms or STI exposure are reported as {v}',11:'Previous STI or PID and partner treatment are reported as {v}',12:'Relevant antibiotic use or medical history includes {v}',13:'Vaginal hygiene or product exposure includes {v}',14:'Possible foreign-body exposure is reported as {v}',15:'Recent IUD insertion or procedures are reported as {v}',16:'Treatment and response are reported as {v}',17:'HIV and syphilis testing history is reported as {v}'},
'Penile Discharge':{0:'Onset, progression and recurrence are described as {v}',1:'The discharge is reported to originate from {v}',2:'The discharge is described as {v}',3:'It is noticed {v}',4:'The last sexual contact and its timing relative to symptoms are reported as {v}',5:'Recent partners are described as {v}',6:'Condom use is reported as {v}',7:'Sexual exposure is described as {v}',8:'Partner symptoms or STI exposure are reported as {v}',9:'Previous STI and treatment history is reported as {v}',10:'Sexual contact since treatment is reported as {v}',11:'HIV and syphilis testing history is reported as {v}',12:'Recent instrumentation, trauma or irritants are reported as {v}',13:'Relevant medical history includes {v}',14:'Treatment, adherence and response are reported as {v}',15:'Drug allergies or follow-up concerns are reported as {v}'},
'Leg swelling':{0:'The onset and distribution of swelling are described as {v}',1:'Its course and positional variation are described as {v}',2:'Pain, skin changes and functional effects are described as {v}',3:'Relevant vascular, cardiac, renal or liver history includes {v}',4:'Potential risk factors include {v}',5:'Medication changes and adherence are reported as {v}'},
'Acute abdomen — atraumatic':{0:'The pain location, onset and migration are described as {v}',1:'Its character, severity and radiation are described as {v}',2:'Its course and aggravating or relieving factors are described as {v}',3:'The last meal, stool and flatus are reported as {v}',4:'Previous abdominal surgery or hernias are reported as {v}',5:'Relevant gastrointestinal or vascular history includes {v}',6:'Menstrual history and pregnancy possibility are reported as {v}',7:'Medication, alcohol or exposure history includes {v}'},
'Acute abdomen — traumatic':{0:'The injury timing and mechanism are described as {v}',1:'Impact and injury details include {v}',2:'The pain is described as {v}',3:'Prehospital observations and treatment are reported as {v}',4:'The last meal and void are reported as {v}',5:'Anticoagulant, allergy and tetanus history is reported as {v}',6:'Menstrual history and pregnancy possibility are reported as {v}'},
'Upper GI bleed':{0:'The timing and number of bleeding episodes are reported as {v}',1:'The vomited blood is described as {v}',2:'The circumstances preceding the bleeding are described as {v}',3:'Melaena is reported as {v}',4:'Previous bleeding, endoscopy and relevant gastrointestinal history are reported as {v}',5:'Relevant medications and their last doses are reported as {v}',6:'Alcohol use and relevant procedural history are reported as {v}',7:'The last meal and treatment response are reported as {v}'},
'Vomiting & diarrhoea':{0:'Vomiting is described as {v}',1:'Diarrhoea is described as {v}',2:'Pain and its timing relative to vomiting are described as {v}',3:'Oral intake and the last urine output are reported as {v}',4:'Potential food, water, contact or travel exposures include {v}',5:'Recent antibiotics, admission or medication changes are reported as {v}',6:'Relevant medical, surgical or pregnancy history includes {v}',7:'Treatment and response are reported as {v}'},
'Decreased responsiveness — elderly':{0:'The last known baseline and discovery time are reported as {v}',1:'Collateral history is provided as follows: {v}',2:'Baseline cognition and function are described as {v}',3:'The change from baseline is described as {v}',4:'Recent intake and the last meal are reported as {v}',5:'Urine, catheter and bowel history are reported as {v}',6:'Medication administration and recent changes are reported as {v}',7:'Recent admission, falls or infection are reported as {v}',8:'Treatment and escalation plans are reported as {v}'},
'Seizure':{0:'The event timing and last known well are reported as {v}',1:'The previous seizure history is described as {v}',2:'The number and duration of episodes are reported as {v}',3:'Activity and warning symptoms before the event are described as {v}',4:'The witness describes {v}',5:'Eye or head position, breathing and colour are described as {v}',6:'Between episodes, recovery is described as {v}',7:'The post-event state and return to baseline are described as {v}',8:'Collateral information is reported as {v}',9:'Antiseizure medication use and adherence are reported as {v}',10:'Rescue medication and response are reported as {v}',11:'Previous status, intensive care or emergency plans are reported as {v}',12:'Possible acute precipitants include {v}',13:'Recent sleep, intake and substance history includes {v}',14:'Pregnancy or postpartum status is reported as {v}',15:'Relevant childhood seizure and developmental history is reported as {v}',16:'Relevant family history includes {v}'},
'Fever':{0:'The onset and progression of fever are described as {v}',1:'The maximum temperature and measurement details are reported as {v}',2:'The fever pattern is described as {v}',3:'Antipyretic use and response are reported as {v}',4:'Intake and urine output are reported as {v}',5:'Relevant contacts, travel or mosquito exposure include {v}',6:'Freshwater, floodwater or animal exposure is reported as {v}',7:'Recent admissions, procedures, antibiotics or devices are reported as {v}',8:'Relevant medical and immune history includes {v}',9:'Medication, allergy and vaccination history is reported as {v}',10:'Pregnancy or postpartum status is reported as {v}',11:'Paediatric intake, behaviour and growth details are reported as {v}',12:'Previous infections and treatment are reported as {v}'},
'Rash':{0:'The onset was {v}',1:'The rash has been {v}',2:'It first appeared on {v}',3:'It currently involves {v}',4:'It is described as {v}',5:'The lesions are described as {v}',6:'Individual lesions are described as {v}',7:'Recent exposures include {v}',8:'Recent medication use and its timing are reported as {v}',9:'Household symptoms, contacts or travel are reported as {v}',10:'Relevant history includes {v}',11:'Treatment and response are reported as {v}'},
'Constipation':{0:'The onset was {v}',1:'The bowel pattern is described as {v}',2:'The last normal bowel movement was {v}',3:'The last passage of any stool was {v}',4:'Flatus was last passed {v}',5:'The usual bowel frequency is {v}',6:'Current stools are described as {v}',7:'Defaecation is associated with {v}',8:'Potential contributing factors include {v}',9:'Potential medication contributors include {v}',10:'Relevant history includes {v}',11:'Laxatives or enemas and their response are reported as {v}',12:'Early bowel and developmental history is reported as {v}'},
'Toxic ingestion':{0:'The reported product and strength are {v}',1:'The formulation is described as {v}',2:'The reported quantity is {v}',3:'The maximum possible exposure and supporting evidence are reported as {v}',4:'The exposure timing is reported as {v}',5:'The exposure pattern is described as {v}',6:'The exposure route is described as {v}',7:'Possible co-exposures include {v}',8:'The circumstances are described as {v}',9:'Collateral information is reported as {v}',10:'Vomiting after exposure is reported as {v}',11:'Pre-arrival treatment and response are reported as {v}',12:'Relevant history includes {v}',13:'Intent, ongoing safety concerns and supports are reported as {v}'},
'Behavioural change':{0:'The last known baseline and discovery time are reported as {v}',1:'The onset was {v}',2:'The reported behavioural changes include {v}',3:'The specific account is {v}',4:'Collateral information is reported as {v}',5:'Baseline cognition and function are described as {v}',6:'Previous episodes are described as {v}',7:'Relevant history includes {v}',8:'Medication use, adherence and recent changes are reported as {v}',9:'Substance exposure is reported as {v}',10:'Substance timing or cessation is reported as {v}',11:'Recent sleep, intake and self-care are described as {v}',12:'Recent stressors, supports and safeguarding concerns are reported as {v}',13:'The risk assessment identified the following account: {v}',14:'Capacity, engagement and supervision needs are documented as {v}'},
'DKA':{0:'The diabetes history is described as {v}',1:'The onset and progression are described as {v}',2:'The usual insulin regimen and last doses are reported as {v}',3:'Insulin adherence and access are described as {v}',4:'Pump use is described as {v}',5:'SGLT2 inhibitor use and the last dose are reported as {v}',6:'Home glucose and ketone readings are reported as {v}',7:'Recent intake and the last void are reported as {v}',8:'Possible precipitants include {v}',9:'Previous hyperglycaemic crises and diabetes control are reported as {v}',10:'Renal, cardiac and fluid-overload history is reported as {v}',11:'Sick-day care and treatment response are reported as {v}',12:'Psychosocial and safeguarding context is reported as {v}'},
'SOB / Shortness of breath':{0:'The onset was {v}',1:'The breathlessness has been {v}',2:'Symptoms began {v}',3:'Exercise tolerance compared with baseline is described as {v}',4:'Orthopnoea and nocturnal symptoms are described as {v}',5:'Possible triggers include {v}',6:'Relevant history includes {v}',7:'Previous respiratory support and oxygen use are reported as {v}',8:'Thromboembolic risk factors include {v}',9:'Medication adherence and recent dialysis are reported as {v}',10:'Smoking, inhalational exposures or sick contacts are reported as {v}',11:'Treatment and response are reported as {v}'}
};
function fluentHistory(name,values,hasPCDuration){const out=[],used=new Set();const sentence=(i,t)=>{if(!cleanClinical(values[i]))return;used.add(i);const f=configs[name].fields[i],spec=quickSpec(name,i,f[2],f[3]);const val=spec?cleanClinical(values[i]).split(/;\s*/).map(v=>spec[1].includes(v)?lowerClinicalStart(v):v).join('; '):values[i];out.push(sentenceClinical(t.replace('{v}',clinicalList(val))))};
// Combine pain descriptors into one sentence without assuming missing features.
const pain=name==='Chest pain'?{site:3,char:4,rad:5,sev:6}:name==='Headache'?{char:5,sev:6}:null;
if(pain){const phrases=[];if(pain.site!==undefined&&values[pain.site]){phrases.push('located in '+lowerClinicalStart(clinicalList(values[pain.site])).replace(/^central \/ retrosternal$/i,'the central/retrosternal chest'));used.add(pain.site)}if(values[pain.char]){phrases.push('described as '+lowerClinicalStart(clinicalList(values[pain.char])));used.add(pain.char)}if(values[pain.sev]){const v=cleanClinical(values[pain.sev]);phrases.push('rated '+v+(/^\d+(?:\.\d+)?$/.test(v)?'/10':''));used.add(pain.sev)}if(phrases.length)out.push(sentenceClinical('The pain is '+joinClinical(phrases)));if(pain.rad!==undefined&&values[pain.rad]){const v=cleanClinical(values[pain.rad]);used.add(pain.rad);out.push(sentenceClinical(/^no radiation$/i.test(v)?'There is no reported radiation':'Radiation is described as '+clinicalList(v).replace(/\b([A-Z])([a-z]+)\b/g,(m,x,y)=>x.toLowerCase()+y)))}}
configs[name].fields.forEach(([label],i)=>{const yn=$('f'+i+'-yn');if(yn&&yn.value==='N'&&!used.has(i)&&!cleanClinical(values[i])){used.add(i);out.push(sentenceClinical(ynNegative(label)));return}if(used.has(i)||!cleanClinical(values[i])||(name==='Fracture'&&[1,2].includes(i)))return;if(label==='Duration'){if(!hasPCDuration){used.add(i);out.push(sentenceClinical('Symptoms have been present for '+durationWords(values[i])));}return}if(label==='Progression'){const v=cleanClinical(values[i]),known={Improving:'Symptoms have been improving',Worsening:'Symptoms have been worsening',Intermittent:'Symptoms are intermittent',Persistent:'Symptoms are persistent','Sudden onset':'Symptoms began suddenly','Gradual onset':'Symptoms began gradually'};used.add(i);out.push(sentenceClinical(known[v]||'The course is described as '+clinicalList(v)));return}if(label.startsWith('Aggravating')){const plain={'Exertion worsens':'worse on exertion','Inspiration worsens':'worse on inspiration','Movement worsens':'worse on movement','Palpation reproduces':'reproduced by palpation','Meals worsen':'worse after meals','Rest relieves':'relieved by rest','Position affects pain':'affected by position'};const parts=cleanClinical(values[i]).split(/\s*[,;]\s*(?:and\s+)?|\s+and\s+/).filter(Boolean);if(parts.length&&parts.every(x=>plain[x])){used.add(i);out.push(sentenceClinical('The pain is '+joinClinical(parts.map(x=>plain[x]))));return}}const template=narrativeTemplates[name]?.[i]||(label.startsWith('Treatment before arrival')?'Pre-arrival treatment and response were {v}':null);if(!template)throw Error('Missing narrative template for '+name+' / '+label);sentence(i,template)});return out}

let noteStale=false;
// Entries changed after generation make the note stale; copying is blocked until it is regenerated.
function markStale(){if(!$('output').value.trim())return;noteStale=true;$('status').textContent=noteEdited?'Entries changed after you edited this note. Update note rebuilds it from your entries.':'Updating note…'}
function ageProblem(){const raw=$('age').value.trim();if(raw==='')return '';const n=Number(raw),limit={years:130,months:1560,weeks:6780,days:47500}[$('ageunit').value];if(!Number.isFinite(n)||n<0)return 'Enter a non-negative age.';if(n>limit)return 'Please check the entered age and unit.';return ''}
let noteEdited=false,encounterDirty=false;
// Vital signs outside the limits set on each field are refused, never written into the note.
function vitalsProblem(focus){for(const e of document.querySelectorAll('input[type=number][id*="-v-"]')){const raw=e.value.trim();if(raw==='')continue;const n=Number(raw),name=e.parentElement.firstChild.textContent;if(!Number.isFinite(n)||n<Number(e.min)||n>Number(e.max)){if(focus){e.closest('details')?.setAttribute('open','');e.focus()}return 'Check '+name+': '+raw+' is outside '+e.min+'–'+e.max+'.'}}return ''}
function keepManualEdits(){return noteEdited&&$('output').value.trim()&&!confirm('This replaces the edits you typed into the note. Continue?')}
function generate(auto){if(window.edRecord?.locked()){if(auto!==true)$('status').textContent='This note is finalised. Changes go in an addendum (below the note), or Clear starts a new encounter.';return}if(auto!==true&&keepManualEdits())return;const vitalsIssue=vitalsProblem(auto!==true);if(vitalsIssue){$('status').textContent=vitalsIssue;return}noteEdited=false;const missingConsent=[...document.querySelectorAll('#normal-exam input[data-finding]:checked')].find(e=>intimateNormalSystems.includes(e.dataset.system)&&!$('nx-consent-'+e.dataset.group).checked);const missingExtraConsent=[...document.querySelectorAll('#normal-exam input[data-extra-system]')].find(e=>e.value.trim()&&intimateNormalSystems.includes(e.dataset.extraSystem)&&!$('nx-consent-'+e.dataset.group).checked);if(missingExtraConsent){$('output').value='';$('status').textContent='Record specific consent before including '+missingExtraConsent.dataset.extraSystem+' findings.';return}if(missingConsent){$('output').value='';$('status').textContent='Record specific consent before including '+missingConsent.dataset.system+' findings.';return}if(active==='Sexual assault'&&['e8','e9','e10'].some(id=>$(id).value.trim())&&$('f4').value!=='Consented'){$('output').value='';$('status').textContent='Before documenting intimate findings, select Consented under Intimate examination consent and record the agreed scope. Remove intimate findings if that examination was declined or deferred.';return}const ageIssue=ageProblem();if(ageIssue){$('output').value='';$('status').textContent=ageIssue;return}readPC();const c=configs[active],lines=[];const enteredPCs=pcRows.filter(r=>r.complaint),pcs=enteredPCs.map(r=>{const c=r.complaint.replace(/^(a|an|the)\s+/i,'');return c.charAt(0).toUpperCase()+c.slice(1)+(r.duration?' x'+r.duration:'')});lines.push(...openingHistory(enteredPCs));const values=c.fields.map((f,i)=>$('f'+i).value);try{lines.push(...fluentHistory(active,values,enteredPCs.some(r=>r.duration)))}catch(e){$('status').textContent=e.message;return}if($('extra').value.trim())lines.push(sentenceClinical($('extra').value));const groups={Present:[],Absent:[],Declined:[],Uncertain:[]};c.sym.forEach((n,i)=>{const group={present:'Present',absent:'Absent',declined:'Declined',uncertain:'Uncertain'}[$('s'+i).value];if(group)groups[group].push(lowerClinicalStart(n))});lines.push(...symptomSentences(groups));if(lines.length)lines.push(({Female:'She',Male:'He'}[$('sex').value]||'The patient')+' attends the ED for further assessment and management.');let exams=withExamOpener(selectedNormalExam());if($('examother').value.trim())exams.push($('examother').value.trim());const scoreLines=window.edScoreLines?window.edScoreLines():[];const parts=[];if($('timeseen').value)parts.push(($('dateseen').value?'DATE / TIME SEEN: '+window.edRecord.longDate($('dateseen').value)+', ':'TIME SEEN: ')+$('timeseen').value);if(pcs.length)parts.push('PC:\n'+pcs.join('\n'));if(lines.length)parts.push('HPC:\n'+polishHPC(lines.join(' ')));if(exams.length)parts.push('EXAMINATION:\n'+exams.join('\n\n'));const labLines=[...(window.edLabLines?window.edLabLines():[]),...(window.edEcgLines?window.edEcgLines():[]),...(window.edXrayLines?window.edXrayLines():[])];if(labLines.length)parts.push('INVESTIGATIONS:\n'+labLines.join('\n'));if(scoreLines.length)parts.push('SCORES:\n'+scoreLines.join('\n'));const impression=window.edImpression?window.edImpression():[];if(impression.length)parts.push('IMPRESSION:\n'+impression.join('\n'));const plan=$('plan').value.trim();const rxLines=window.edRxLines?window.edRxLines():[];if(plan||medOrders.length||rxLines.length)parts.push('PLAN:\n'+[plan,...medOrders,...(window.edWeight?.estimated()&&(medOrders.length||rxLines.length)?['Weight '+$('rx-weight').value+' kg, estimated from age; child not weighed.']:[]),...(rxLines.length?['Medications:',...rxLines.map(l=>'- '+l)]:[])].filter(Boolean).join('\n'));const signoff=window.edRecord?window.edRecord.lines():[];if(signoff.length&&parts.length)parts.push(signoff.join('\n'));$('output').value=parts.join('\n\n');noteStale=false;$('status').textContent=parts.length?'Note up to date. Review findings, wording and orders before signing.'+(window.edRecord?window.edRecord.advice($('output').value):''):'Nothing entered yet.'}
// The note rebuilds itself after each entry. Hand edits pause this so they are never overwritten silently.
function liveUpdate(){if(noteEdited||!encounterDirty||window.edRecord?.locked())return;generate(true);if(!/^(Note up to date|Nothing entered)/.test($('status').textContent)&&$('output').value.trim())noteStale=true}
$('generate').onclick=generate;const copyNames={PC:'PC',HPC:'HPC',EXAMINATION:'Examination',PLAN:'Plan'};
function noteSection(text,part){const m=text.match(new RegExp('(?:^|\\n\\n)'+part+':\\n([\\s\\S]*?)(?=\\n\\n[A-Z][A-Z ]+:(?:\\n| )|$)'));return m?{body:m[1].trim(),start:m.index+m[0].indexOf(m[1]),end:m.index+m[0].indexOf(m[1])+m[1].length}:null}
async function copyNote(part){if(window.edRecord?.locked())noteStale=false;if(noteStale&&!noteEdited)liveUpdate();if(!$('output').value.trim())return;if(noteStale){if(noteEdited)$('status').textContent='Entries changed after you edited this note. Update note rebuilds it from your entries; then copy.';return}const sec=part?noteSection($('output').value,part):null;if(part&&!sec){$('status').textContent='There is no '+copyNames[part]+' section in the note yet.';return}const text=sec?sec.body:$('output').value;try{await navigator.clipboard.writeText(text);$('status').textContent=(part?copyNames[part]+' copied':'Copied')+'. Paste into Symone and review.'}catch(e){$('output').focus();if(sec)$('output').setSelectionRange(sec.start,sec.end);else $('output').select();$('status').textContent='Copy the selected text manually.'}}
$('copy').onclick=()=>copyNote();document.querySelectorAll('.copyparts button').forEach(b=>b.onclick=()=>copyNote(b.dataset.part));
$('timenow').onclick=()=>{const d=new Date();$('dateseen').value=window.edRecord.isoDate(d);$('timeseen').value=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');$('timeseen').dispatchEvent(new Event('input',{bubbles:true}))};
$('addpc').onclick=()=>{readPC();pcRows.push({complaint:'',duration:''});renderPC()};
$('reset').onclick=()=>{if(!confirm('Clear this encounter, all presentation drafts and medication orders?'))return;drafts={};window.edScoresClear?.();window.edYNClear?.();window.edLabsClear?.();window.edDxClear?.();window.edRxClear?.();window.edRecordClear?.();window.edXrayClear?.();window.edXrReadClear?.();window.edEcgClear?.();obsValues={};$('timeseen').value='';$('dateseen').value=window.edRecord?window.edRecord.isoDate(new Date()):'';pcRows=[{complaint:'',duration:''}];medOrders=[];document.querySelectorAll('#how input').forEach(e=>e.checked=false);document.querySelectorAll('#intro input:not([type=checkbox]),#intro select,#plan,#weight,#medname,#route,#dose,#maxdose,#strengthmg,#strengthml,#frequency,#reference').forEach(e=>e.value='');$('ageunit').value='years';$('source').value='Patient';$('medlist').textContent='';$('doseout').textContent='';$('paeds').checked=false;$('no-comorb').checked=false;$('comorb').disabled=false;$('verified').checked=false;$('medpanel').hidden=true;noteStale=false;noteEdited=false;encounterDirty=false;renderPC();renderForm();$('status').textContent='Encounter cleared.'};
$('paeds').onchange=()=>{$('medpanel').hidden=!$('paeds').checked};
// "No known chronic illness" and a typed history cannot both be true.
$('no-comorb').addEventListener('change',()=>{const on=$('no-comorb').checked;if(on)$('comorb').value='';$('comorb').disabled=on;$('comorb').placeholder=on?'No known chronic illness':'e.g. HTN, DM, asthma'});
// One patient, one weight: the drug list and the paediatric calculator share it.
['weight','rx-weight'].forEach((id,i,ids)=>$(id).addEventListener('input',()=>{const o=$(ids[1-i]);if(o.value!==$(id).value){o.value=$(id).value;o.dispatchEvent(new Event('input',{bubbles:true}))}}));
// Arithmetic only: dosing rules are entered by clinician, not supplied by this application.
function calculateDose(){const w=Number($('weight').value),d=Number($('dose').value),cap=Number($('maxdose').value);if(!Number.isFinite(w)||w<=0||!Number.isFinite(d)||d<=0||!Number.isFinite(cap)||cap<=0)throw Error('Enter positive weight, prescribed mg/kg/dose and maximum mg per dose.');const raw=w*d,mg=Math.min(raw,cap);const sm=$('strengthmg').value,sv=$('strengthml').value;let ml=null;if(sm||sv){if(!(Number(sm)>0&&Number(sv)>0))throw Error('Enter both concentration values as positive numbers.');ml=mg/Number(sm)*Number(sv)}return {raw,mg,ml,capped:raw>cap}}
$('calc').onclick=()=>{try{const r=calculateDose();$('doseout').textContent='Calculated: '+r.mg.toFixed(3).replace(/\.?0+$/,'')+' mg per dose'+(r.ml===null?'':' = '+r.ml.toFixed(3)+' mL per dose (unrounded)')+(r.capped?' — maximum dose applied.':'')+(Number($('weight').value)>150?' Entered weight exceeds 150 kg — check the weight.':'')+' Check practical rounding, age, indication, route and renal/hepatic adjustments.'}catch(e){$('doseout').textContent=e.message}};
$('addorder').onclick=()=>{try{if(!$('verified').checked)throw Error('Confirm the prescription and reference have been independently checked.');if(!['medname','route','frequency','reference'].every(id=>$(id).value.trim()))throw Error('Enter medicine, route, frequency and exact dosing reference.');const r=calculateDose();const order=$('medname').value.trim()+' '+r.mg.toFixed(3).replace(/\.?0+$/,'')+' mg'+(r.ml===null?'':' ('+r.ml.toFixed(3)+' mL, concentration '+$('strengthmg').value+' mg/'+$('strengthml').value+' mL; unrounded)')+' '+$('route').value.trim()+' '+$('frequency').value.trim()+'; weight '+$('weight').value+' kg'+(window.edWeight?.estimated()?' (estimated from age)':'')+'; clinician-entered '+$('dose').value+' mg/kg/dose; maximum '+$('maxdose').value+' mg/dose; reference: '+$('reference').value.trim();medOrders.push(order);$('medlist').textContent=medOrders.join('\n');$('verified').checked=false;$('status').textContent='Order added to plan draft. Generate again to include it.'}catch(e){$('doseout').textContent=e.message}};


const bedsideGuidance={
'Diabetic foot':'Bedside reminder: examine both feet. Record ulcer dimensions in cm, infection extent, perfusion and tested sensory sites. Sepsis, gangrene, ischaemia or suspected deep infection require urgent escalation. A hot swollen foot may represent Charcot arthropathy even with little pain. Reference: NICE NG19.',
'Hernia':'Bedside reminder: document consent and chaperone for groin/genital assessment. Severe pain, a newly irreducible lump, skin discolouration, vomiting or obstipation warrant urgent surgical assessment. Do not force reduction when strangulation is suspected. Reference: NIDDK Inguinal Hernia.',
'Suspected DVT':'Bedside reminder: record both calf measurements in cm, taken 10 cm below the tibial tuberosity. Document adult two-level Wells assessment separately; this form does not calculate or diagnose DVT. Symptoms suggesting PE or a threatened limb require urgent assessment. Do not use Homan sign to exclude DVT. Adult Wells pathways are not validated for children or pregnancy. Reference: NICE NG158.'
};
// Additional bedside checklists: explicit findings only; no diagnostic inference.
Object.assign(configs,{"Diabetic foot": {"fields": [["Affected foot / site", "Affected foot / site", "checks", ["Right foot", "Left foot", "Both feet", "Toe", "Plantar surface", "Heel", "Dorsum"]], ["Onset / duration / progression", "Onset / duration / progression"], ["Initial lesion / precipitant", "Initial lesion / precipitant", "checks", ["Blister", "Callus breakdown", "Puncture", "Trauma", "Burn", "New footwear", "Spontaneous ulcer", "Unknown precipitant"]], ["Wound / discharge / odour / colour change", "Wound / discharge / odour / colour change", "checks", ["Increasing wound size", "Purulent discharge", "Malodour", "Black tissue", "Spreading redness", "Swelling"]], ["Pain / severity / rest pain / claudication", "Pain / severity / rest pain / claudication"], ["Sensation / numbness / previous neuropathy", "Sensation / numbness / previous neuropathy"], ["Diabetes type / duration / recent glucose / HbA1c", "Diabetes type / duration / recent glucose / HbA1c"], ["Diabetes medication / insulin / last doses / adherence", "Diabetes medication / insulin / last doses / adherence"], ["Previous ulcer / amputation / osteomyelitis / Charcot foot", "Previous ulcer / amputation / osteomyelitis / Charcot foot"], ["PAD / revascularisation / renal disease / smoking", "PAD / revascularisation / renal disease / smoking"], ["Footwear / offloading / mobility / home support", "Footwear / offloading / mobility / home support"], ["Dressings / antibiotics / last doses / response", "Dressings / antibiotics / last doses / response"], ["Allergies / tetanus if wound-related", "Allergies / tetanus if wound-related"]], "sym": ["Foot pain", "Redness", "Swelling", "Discharge", "Numbness", "Rest pain", "Fever", "Rigors", "Vomiting", "Reduced oral intake", "Confusion", "Polyuria / polydipsia"]}, "Hernia": {"fields": [["Lump site / side", "Lump site / side", "checks", ["Right groin", "Left groin", "Umbilicus", "Previous incision", "Epigastrium", "Scrotum"]], ["Onset / duration / size change", "Onset / duration / size change"], ["Pain onset / severity / progression", "Pain onset / severity / progression"], ["Reported reducibility / change from baseline", "Reported reducibility / change from baseline", "select", ["Reduces spontaneously when supine", "Usually manually reducible", "Previously reducible, now irreducible", "Never reducible", "Uncertain"]], ["Effect of cough / standing / lifting / lying down", "Effect of cough / standing / lifting / lying down", "checks", ["Worse coughing", "Worse straining", "Worse lifting", "Worse standing", "Improves lying down"]], ["Vomiting onset / frequency / appearance", "Vomiting onset / frequency / appearance"], ["Last stool / last flatus / distension", "Last stool / last flatus / distension"], ["Previous hernia / repair / mesh / abdominal surgery", "Previous hernia / repair / mesh / abdominal surgery"], ["Occupation / heavy lifting / cough / constipation / LUTS", "Occupation / heavy lifting / cough / constipation / LUTS"], ["Treatment / attempted reduction / response", "Treatment / attempted reduction / response"], ["Last meal / anticoagulants / allergies", "Last meal / anticoagulants / allergies"]], "sym": ["Groin / abdominal pain", "Sudden severe pain", "Vomiting", "Bilious vomiting", "Abdominal distension", "Inability to pass stool", "Inability to pass flatus", "Fever", "Overlying redness / darkening", "Testicular pain", "Urinary symptoms"]}, "Suspected DVT": {"fields": [["Affected leg / extent", "Affected leg / extent", "checks", ["Right leg", "Left leg", "Both legs", "Calf", "Thigh", "Entire leg"]], ["Onset / duration / progression", "Onset / duration / progression"], ["Pain / swelling / functional effect", "Pain / swelling / functional effect"], ["Previous confirmed DVT / PE / thrombophilia / family history", "Previous confirmed DVT / PE / thrombophilia / family history"], ["Recent surgery / admission / bed rest / cast / travel", "Recent surgery / admission / bed rest / cast / travel", "checks", ["Bedridden at least 3 days", "Major surgery within 12 weeks", "Lower-limb plaster immobilisation", "Paralysis / paresis", "Recent hospital admission", "Long-distance travel"]], ["Cancer history / current treatment / timing", "Cancer history / current treatment / timing"], ["Pregnancy / postpartum / oestrogen exposure", "Pregnancy / postpartum / oestrogen exposure"], ["Trauma / infection / alternative cause", "Trauma / infection / alternative cause", "checks", ["Recent leg injury", "Skin infection", "Chronic venous swelling", "Known lymphoedema", "Possible Baker cyst", "No alternative identified yet"]], ["Anticoagulants / indication / last dose / adherence", "Anticoagulants / indication / last dose / adherence"], ["Bleeding history / renal disease / allergies", "Bleeding history / renal disease / allergies"], ["Treatment / prior investigations / response", "Treatment / prior investigations / response"]], "sym": ["Leg pain", "Leg swelling", "Redness", "Warmth", "Fever", "Dyspnoea", "Pleuritic chest pain", "Haemoptysis", "Syncope", "Palpitations"]}});
Object.assign(examination,{"Diabetic foot": ["Both feet / skin / deformity / footwear", "Ulcer site / length x width x depth / base / edges", "Local infection / extent of erythema", "Necrosis / gangrene / crepitus / deep structures", "Foot circulation / DP and PT pulses / capillary refill", "Foot sensation / 10 g monofilament / tested sites", "Glucose / ketones / measurement times", "Foot classification / SINBAD components if assessed"], "Hernia": ["Hernia site / side / size / position", "Hernia tenderness / temperature / skin", "Hernia reducibility / cough impulse if appropriate", "Abdominal distension / tenderness / peritonism", "Groin relation to pubic tubercle / opposite side", "Scrotal / testicular examination if indicated, consent/chaperone"], "Suspected DVT": ["Leg swelling / pitting / distribution", "Calf circumference / both sides / 10 cm below tibial tuberosity", "Deep venous tenderness / superficial veins", "Leg skin / temperature / limb perfusion", "Cardiorespiratory examination / possible PE findings", "DVT Wells assessment / score / alternative diagnosis (adult pathway)"]});
Object.assign(examinationChoices,{"Both feet / skin / deformity / footwear": ["Ulcer", "Callus", "Fissure", "Deformity", "Previous amputation", "Hot swollen foot", "Footwear pressure point"], "Ulcer site / length x width x depth / base / edges": [], "Local infection / extent of erythema": ["Erythema", "Warmth", "Tenderness", "Purulence", "Malodour", "Fluctuance", "Lymphangitis"], "Necrosis / gangrene / crepitus / deep structures": ["Necrosis", "Gangrene", "Crepitus", "Exposed tendon", "Exposed bone", "Probe-to-bone positive if performed", "Probe-to-bone negative if performed"], "Foot circulation / DP and PT pulses / capillary refill": ["DP palpable", "DP reduced", "DP absent", "PT palpable", "PT reduced", "PT absent", "Warm foot", "Cool foot", "Delayed capillary refill"], "Foot sensation / 10 g monofilament / tested sites": ["Protective sensation intact at tested sites", "Protective sensation reduced at tested sites", "Protective sensation absent at tested sites"], "Glucose / ketones / measurement times": [], "Foot classification / SINBAD components if assessed": [], "Hernia site / side / size / position": ["Right groin", "Left groin", "Umbilical", "Incisional", "Epigastric", "Scrotal extension"], "Hernia tenderness / temperature / skin": ["Non-tender", "Tender", "Warm", "Erythema", "Dusky skin", "Skin ulceration"], "Hernia reducibility / cough impulse if appropriate": ["Spontaneously reduces supine", "Reducible on assessment", "Irreducible on assessment", "Cough impulse present", "Cough impulse absent", "Reduction not attempted"], "Abdominal distension / tenderness / peritonism": ["Abdomen soft", "Distension", "Tenderness", "Guarding", "Rigidity", "Rebound tenderness"], "Groin relation to pubic tubercle / opposite side": [], "Scrotal / testicular examination if indicated, consent/chaperone": ["Testis separately palpable", "Testicular tenderness", "Scrotal swelling"], "Leg swelling / pitting / distribution": ["Entire leg swollen", "Pitting oedema confined to symptomatic leg", "Bilateral oedema", "Calf swelling", "Thigh swelling"], "Calf circumference / both sides / 10 cm below tibial tuberosity": [], "Deep venous tenderness / superficial veins": ["Deep venous distribution tenderness", "Non-varicose collateral superficial veins", "Superficial cord tenderness"], "Leg skin / temperature / limb perfusion": ["Erythema", "Warmth", "Cyanosis", "Cool limb", "Distal pulses palpable", "Distal pulse deficit", "Skin wound"], "Cardiorespiratory examination / possible PE findings": ["Increased work of breathing", "Clear on auscultation", "Crackles", "Regular rhythm", "Irregular rhythm"], "DVT Wells assessment / score / alternative diagnosis (adult pathway)": []});
Object.assign(narrativeTemplates,{"Diabetic foot": {"0": "The affected site is {v}", "1": "The foot problem began and progressed as follows: {v}", "2": "The initial lesion or precipitant is described as {v}", "3": "Wound changes are described as {v}", "4": "Pain and vascular symptoms are described as {v}", "5": "Sensory symptoms and neuropathy history are reported as {v}", "6": "The diabetes history and recent control are reported as {v}", "7": "Diabetes treatment and adherence are reported as {v}", "8": "Previous foot complications are reported as {v}", "9": "Vascular and renal risk factors are reported as {v}", "10": "Foot care, mobility and home support are described as {v}", "11": "Treatment to date and response are reported as {v}", "12": "Relevant allergy and tetanus history is reported as {v}"}, "Hernia": {"0": "The lump is located at {v}", "1": "The lump history and progression are described as {v}", "2": "The pain is described as {v}", "3": "Reported reducibility is described as {v}", "4": "Positional and exertional effects are described as {v}", "5": "Vomiting is described as {v}", "6": "Bowel function and abdominal distension are reported as {v}", "7": "Previous hernia and surgical history are reported as {v}", "8": "Occupation and straining risk factors are reported as {v}", "9": "Treatment or reduction attempts and response are reported as {v}", "10": "Last intake and relevant medication or allergy history are reported as {v}"}, "Suspected DVT": {"0": "Symptoms affect {v}", "1": "The onset and progression are described as {v}", "2": "Pain, swelling and functional effects are described as {v}", "3": "Personal and family thrombotic history is reported as {v}", "4": "Recent immobility and procedural risks are reported as {v}", "5": "Cancer history and treatment timing are reported as {v}", "6": "Pregnancy, postpartum and hormonal exposure are reported as {v}", "7": "Potential alternative causes are reported as {v}", "8": "Anticoagulant use and adherence are reported as {v}", "9": "Relevant bleeding, renal and allergy history is reported as {v}", "10": "Treatment and prior investigation results are reported as {v}"}});
examinationOpposites.push(['Probe-to-bone positive if performed','Probe-to-bone negative if performed'],['Warm foot','Cool foot'],['DP palpable','DP reduced','DP absent'],['PT palpable','PT reduced','PT absent'],['Protective sensation intact at tested sites','Protective sensation reduced at tested sites','Protective sensation absent at tested sites'],['Non-tender','Tender'],['Cough impulse present','Cough impulse absent'],['Reducible on assessment','Irreducible on assessment']);

// Sexual assault: explicit symptom states; no automatic denials or forensic conclusions.
Object.assign(configs,{"Sexual assault": {"fields": [["History discussion / permission", "History discussion / permission", "select", ["Consented", "Declined", "Deferred", "Not discussed", "Unable to consent at present — document assessment"]], ["Account in patient’s own words / source", "Account in patient’s own words / source"], ["Date / time of event / most recent exposure / uncertainty", "Date / time of event / most recent exposure / uncertainty"], ["General examination consent", "General examination consent", "select", ["Consented", "Declined", "Deferred", "Not discussed", "Unable to consent at present — document assessment"]], ["Intimate examination consent / agreed scope", "Intimate examination consent / agreed scope", "select", ["Consented", "Declined", "Deferred", "Not discussed", "Unable to consent at present — document assessment"]], ["Forensic evidence collection consent", "Forensic evidence collection consent", "select", ["Consented", "Declined", "Deferred", "Not discussed", "Unable to consent at present — document assessment"]], ["Chaperone / support person / interpreter / preferences", "Chaperone / support person / interpreter / preferences"], ["Contact reported — ask only what is needed for care", "Contact reported — ask only what is needed for care", "checks", ["Vaginal contact", "Anal contact", "Oral contact", "External genital contact", "Other contact", "Uncertain / incomplete recall", "Declined to discuss"]], ["Penetration / object / condom / ejaculation — if discussed", "Penetration / object / condom / ejaculation — if discussed"], ["Physical assault / restraint / neck compression — if discussed", "Physical assault / restraint / neck compression — if discussed", "checks", ["Physical assault", "Restraint", "Neck compression / strangulation", "Head injury", "Weapon involvement", "Threats", "Declined to discuss"]], ["Memory gaps / loss of consciousness / possible drug facilitation", "Memory gaps / loss of consciousness / possible drug facilitation"], ["Pain / bleeding / injury sites / severity", "Pain / bleeding / injury sites / severity"], ["Since event: washing / clothing / oral intake / voiding — if relevant", "Since event: washing / clothing / oral intake / voiding — if relevant"], ["LMP / pregnancy possibility / contraception / prior EC if relevant", "LMP / pregnancy possibility / contraception / prior EC if relevant"], ["HIV / PrEP / hepatitis B vaccination / STI history if relevant", "HIV / PrEP / hepatitis B vaccination / STI history if relevant"], ["Medication / allergies / tetanus / care already received", "Medication / allergies / tetanus / care already received"], ["Immediate safety / ongoing access by alleged assailant / dependants", "Immediate safety / ongoing access by alleged assailant / dependants"], ["Psychological needs / self-harm or suicide risk assessment", "Psychological needs / self-harm or suicide risk assessment"], ["Child / vulnerable person: guardian / safeguarding team / referral", "Child / vulnerable person: guardian / safeguarding team / referral"], ["Care decisions / tests / prophylaxis / referrals / follow-up agreed", "Care decisions / tests / prophylaxis / referrals / follow-up agreed"]], "sym": ["Genital pain", "Genital bleeding", "Anal pain", "Rectal bleeding", "Dysuria", "Abdominal / pelvic pain", "Neck pain", "Voice change", "Difficulty swallowing", "Difficulty breathing", "Headache", "Loss of consciousness", "Vomiting", "Dizziness"]}});
Object.assign(examination,{"Sexual assault": ["Consent scope / chaperone / examiner / examination time", "General injuries / body sites / dimensions", "Head / mouth / neck findings", "Chest / abdomen / limb findings", "Neurological findings / consciousness", "External genital findings — only within consented scope", "Anal / perianal findings — only within consented scope", "Other intimate examination — indication / specific consent / findings", "Specimens / photographs — specific consent / collector / time / chain of custody", "Examination limitations / deferred or declined components"]});
Object.assign(examinationChoices,{"General injuries / body sites / dimensions": ["Bruising", "Abrasion", "Laceration", "Swelling", "Tenderness", "Bleeding"], "Head / mouth / neck findings": ["Head tenderness", "Oral injury", "Neck tenderness", "Neck swelling", "Petechiae", "Voice change", "Stridor"], "Chest / abdomen / limb findings": ["Chest wall tenderness", "Abdominal tenderness", "Guarding", "Limb injury"], "Neurological findings / consciousness": ["Alert", "Drowsy", "Disorientated", "Focal neurological deficit"]});
Object.assign(narrativeTemplates,{"Sexual assault": {"0": "Permission for the history discussion is documented as {v}", "1": "The account is documented as follows: {v}", "2": "The reported timing and any uncertainty are {v}", "3": "Consent for general examination is documented as {v}", "4": "Consent and agreed scope for intimate examination are documented as {v}", "5": "Consent for forensic evidence collection is documented as {v}", "6": "Support, chaperone and communication arrangements are documented as {v}", "7": "Reported contact relevant to care is described as {v}", "8": "Exposure details, where discussed, are reported as {v}", "9": "Associated physical violence is reported as {v}", "10": "Recall and possible drug-facilitated exposure are described as {v}", "11": "Reported pain, bleeding and injuries are described as {v}", "12": "Post-event activities relevant to evidence collection are reported as {v}", "13": "Pregnancy risk and contraception history are reported as {v}", "14": "Relevant HIV, PrEP, hepatitis B vaccination and STI history is reported as {v}", "15": "Relevant medication, allergy, immunisation and prior care details are reported as {v}", "16": "Immediate safety and safeguarding concerns are documented as {v}", "17": "Psychological needs and the documented risk assessment are {v}", "18": "Age-appropriate support and safeguarding arrangements are documented as {v}", "19": "Care decisions and agreed follow-up are documented as {v}"}});
bedsideGuidance['Sexual assault']='Offer privacy, a support person and an appropriate chaperone. Obtain separate, ongoing consent for history, examination, intimate components, specimens, photographs and information sharing; the person may pause or decline any component. Use neutral, non-leading questions and the patient’s own words. Absence of injury neither excludes assault nor establishes consent. Do not perform virginity testing. Urgent care takes priority over evidence collection. Assess neck compression, head injury, bleeding, immediate safety and psychological risk. Assess HIV PEP urgently (ideally within 24 h, no later than 72 h when indicated), emergency contraception as soon as possible within 120 h when relevant, STI care and hepatitis B protection. Use local Jamaican clinical, forensic and safeguarding pathways, with specialist child assessment for minors; do not use this general form as a forensic report. References: WHO survivor-centred clinical care; CDC nPEP 2025 and STI guidance.';

function openingHistory(complaints) {
  const age=$('age').value.trim(), unit=$('ageunit').value, sex=$('sex').value;
  const adult=age && unit==='years' && Number(age)>=18;
  const noun=adult && sex==='Male'?'man':adult && sex==='Female'?'woman':sex?sex.toLowerCase()+' patient':'patient';
  // Opens with the demographics: "64-year-old man presents with…".
  let subject=age?ageWords(age,unit)+' '+noun:sex?noun.charAt(0).toUpperCase()+noun.slice(1):'The patient';
  const noHistory=$('no-comorb').checked, history=noHistory?'':cleanClinical($('comorb').value);
  if(history) subject+=' with a history of '+lowerClinicalStart(history);
  else if(noHistory) subject+=' with no known chronic illness';
  const medications=cleanClinical($('regular-meds').value);
  if(medications) subject+=', maintained on '+medications+',';
  const reasons=complaints.map(row=>lowerClinicalStart(cleanClinical(row.complaint))+(row.duration?' for '+durationWords(row.duration):''));
  const sentences=[];
  if(age||sex||history||noHistory||medications||reasons.length) sentences.push(sentenceClinical(subject+(reasons.length?' presents with '+joinClinical(reasons):' presents for assessment')));
  const adherence={'compliant with medications':'Medication adherence is reported as consistent','not compliant with medications':'The prescribed medications are reportedly not being taken','partially compliant with medications':'Medication adherence is reported as inconsistent','compliance uncertain':'Medication adherence is uncertain','not on regular medication':'The patient takes no regular medication'}[$('compliance').value];
  if(adherence) sentences.push(sentenceClinical(adherence));
  // States who gave the history and how, only from what was selected.
  const source=$('source').value, how=[...document.querySelectorAll('#how input:checked')].map(e=>e.value);
  const modes=how.filter(v=>['In person','By telephone','Via an interpreter'].includes(v)).map(v=>v.toLowerCase());
  const extras=how.filter(v=>v.startsWith('From ')).map(v=>'the '+v.slice(5).toLowerCase());
  if(source!=='Patient'||modes.length||extras.length) sentences.push(sentenceClinical('History was obtained from '+(source==='Patient'?'the patient':'the '+source.toLowerCase())+(modes.length?' '+joinClinical(modes):'')+(extras.length?', supplemented by '+joinClinical(extras):'')));
  if(how.includes('Limited by the patient’s condition')) sentences.push('The history is limited by the patient’s condition.');
  if(active==='Fracture') {
    if($('f1').value.trim()) sentences.push(sentenceClinical('Occupation: '+cleanClinical($('f1').value)));
    if($('f2').value) sentences.push(sentenceClinical('Hand dominance: '+$('f2').value));
  }
  return sentences;
}

function refreshSymptoms(){
  const panel=$('symptoms');
  for(const row of panel.querySelectorAll('.rapid-row')){
    const value=row.querySelector('input').value;
    for(const button of row.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.value===value));
    const select=row.querySelector('select');
    if(select) select.value=['uncertain','declined'].includes(value)?value:'';
  }
}
function renderSymptoms(names){
  const panel=$('symptoms');panel.replaceChildren();
  panel.previousElementSibling.textContent='Y if present, N if denied, N/A if not relevant. Tap again to clear. Only Y and N go into the note.';
  const sensitive=['Sexual assault','Physical assault'].includes(active);
  names.forEach((name,i)=>{
    const row=document.createElement('div');row.className='rapid-row';
    const label=document.createElement('span');label.textContent=name;
    const state=document.createElement('input');state.type='hidden';state.id='s'+i;
    row.append(label,state);
    for(const [value,symbol] of [['present','Y'],['absent','N'],['na','N/A']]){
      const button=document.createElement('button');button.type='button';button.dataset.value=value;
      button.textContent=symbol;button.setAttribute('aria-label',name+' — '+(value==='absent'?'denied':value==='na'?'not applicable':'present'));
      button.onclick=()=>{state.value=state.value===value?'':value;refreshSymptoms()};row.append(button);
    }
    if(sensitive || ['Dizziness','Difficulty swallowing','Breast lump','Acute confusional state'].includes(active)){
      const select=document.createElement('select');select.setAttribute('aria-label',name+' — other response');
      for(const [t,v] of [['Other…',''],['Uncertain','uncertain'],['Declined','declined']])select.add(new Option(t,v));
      select.onchange=()=>{state.value=select.value;refreshSymptoms()};row.append(select);
    }
    panel.append(row);
  });
  if(!sensitive){
    const denied=document.createElement('button');denied.type='button';denied.className='secondary wide';
    denied.textContent='Mark the rest N (asked and denied)';
    denied.onclick=()=>{const blank=[...panel.querySelectorAll('.rapid-row:not([hidden]) input')].filter(field=>!field.value);if(!blank.length)return;if(!confirm('Record '+blank.length+' remaining symptom'+(blank.length===1?'':'s')+' as asked and denied? Confirm only if each one was asked.'))return;for(const field of blank)field.value='absent';refreshSymptoms();markStale()};
    panel.append(denied);
  }
  refreshSymptoms();
}
const normalExamSystems={"General": ["Patient in no distress", "Mucous membranes pink", "Mucous membranes moist", "Anicteric", "Acyanotic"], "Respiratory": ["Trachea central", "Chest expansion symmetrical", "Tactile vocal fremitus normal in assessed areas", "Vocal resonance normal in assessed areas", "Percussion resonant in assessed areas", "Vesicular breath sounds over peripheral lung fields", "No crackles", "No wheeze", "No increased work of breathing", "Air entry equal bilaterally"], "Cardiovascular": ["Pulse regular", "Pulse volume normal", "S1 and S2 heard", "No added heart sounds", "No murmur", "JVP not elevated", "Peripheral pulses palpable"], "Abdomen": ["Abdomen not distended", "Abdomen soft", "Abdomen non-tender", "No guarding", "No rigidity", "No palpable masses", "No hepatomegaly", "No splenomegaly", "No clinically apparent ascites", "Bowel sounds heard", "No renal angle tenderness"], "Neurological": ["Alert", "Orientated to person, place and time", "Speech clear and coherent", "Cranial nerves intact on testing", "Tone normal in tested limbs", "Power 5/5 in tested muscle groups", "Reflexes normal in tested limbs", "Sensation intact in tested distributions", "Coordination normal on testing", "Gait normal on assessment", "No neck stiffness"], "Musculoskeletal": ["No swelling at examined site", "No skin changes at examined site", "No deformity at examined site", "No tenderness at examined site", "No crepitus at examined site", "Range of motion preserved in tested joints", "No instability in tested joints", "No muscle wasting in examined areas", "No joint effusion in examined joints"], "Distal neurovascular": ["Distal pulses palpable in examined limb", "Distal capillary refill less than 2 seconds", "Distal sensation intact in tested distributions", "Distal motor function intact on testing", "Compartments soft on palpation", "No pain on passive stretch"], "Mental status": ["Appropriately dressed", "Well groomed", "Cooperative during assessment", "No psychomotor agitation observed", "No psychomotor slowing observed", "Speech spontaneous, clear and coherent", "Speech rate, tone and volume normal", "Affect euthymic", "Thought form coherent", "No delusional content elicited", "No hallucinations reported during assessment", "No suicidal ideation elicited on direct questioning", "No homicidal ideation elicited on direct questioning", "Attention intact on testing", "Recent memory intact on testing", "Remote memory intact on assessment", "Insight intact on assessment", "Judgement intact on assessment"], "Male genitourinary": ["No penile lesions seen", "Urethral meatus appears normal", "No urethral discharge seen", "No scrotal skin lesions", "No scrotal erythema", "No scrotal swelling", "Testes normal in size on examination", "No testicular mass palpable", "No testicular tenderness", "No epididymal tenderness or swelling"], "External female genital": ["No external genital erythema", "No external genital lesions seen", "No external genital discharge seen"], "Speculum": ["No discharge seen in vaginal vault", "No vaginal bleeding seen", "No cervical lesion seen", "Cervical os appears closed"], "Bimanual pelvic": ["Uterus normal in size on examination", "Uterus non-tender", "No cervical motion tenderness", "No adnexal tenderness", "No adnexal mass palpable"], "Legs / skin": ["No pitting oedema in examined legs", "No calf asymmetry observed", "No calf tenderness", "Skin intact in examined areas", "No rash in examined areas", "No erythema in examined areas"], "ENT": ["Oropharynx without erythema or exudate", "No tonsillar enlargement", "No cervical lymphadenopathy on palpation", "Tympanic membranes normal on otoscopy"], "Groins": ["No groin swelling seen or palpable on assessment", "No groin tenderness"], "Foot": ["Skin intact over examined foot", "No ulcer seen on examined foot", "No erythema in examined foot", "No swelling in examined foot", "Dorsalis pedis pulse palpable", "Posterior tibial pulse palpable", "Protective sensation intact at documented tested sites"]};
const normalExamMap={"Asthma": ["Respiratory"], "Chest pain": ["Cardiovascular", "Respiratory", "Legs / skin"], "Syncope": ["Cardiovascular", "Neurological"], "Suspected stroke": ["Neurological", "Cardiovascular"], "Fall from height": ["Respiratory", "Cardiovascular", "Abdomen", "Neurological", "Musculoskeletal", "Distal neurovascular"], "Motor vehicle / motorbike collision": ["Respiratory", "Cardiovascular", "Abdomen", "Neurological", "Musculoskeletal", "Distal neurovascular"], "Fracture": ["Musculoskeletal", "Distal neurovascular"], "Headache": ["Neurological", "ENT"], "PV Bleeding": ["Abdomen", "External female genital", "Speculum", "Bimanual pelvic"], "PR Bleeding": ["Abdomen"], "Haematuria": ["Abdomen", "Male genitourinary"], "Cough / Cold / Flu": ["Respiratory", "ENT"], "PV Discharge": ["Abdomen", "External female genital", "Speculum", "Bimanual pelvic"], "Penile Discharge": ["Male genitourinary", "Legs / skin"], "Leg swelling": ["Legs / skin", "Cardiovascular", "Respiratory", "Abdomen", "Distal neurovascular"], "Acute abdomen — atraumatic": ["Abdomen", "Groins", "Cardiovascular", "Respiratory"], "Acute abdomen — traumatic": ["Abdomen", "Respiratory", "Cardiovascular", "Musculoskeletal", "Distal neurovascular"], "Upper GI bleed": ["Abdomen", "Cardiovascular"], "Vomiting & diarrhoea": ["Abdomen", "Neurological"], "Decreased responsiveness — elderly": ["Neurological", "Respiratory", "Cardiovascular", "Abdomen", "Legs / skin"], "Seizure": ["Neurological", "Cardiovascular", "Respiratory", "Musculoskeletal"], "Fever": ["ENT", "Respiratory", "Cardiovascular", "Abdomen", "Neurological", "Legs / skin"], "Rash": ["Legs / skin"], "Constipation": ["Abdomen", "Neurological"], "Toxic ingestion": ["Neurological", "Respiratory", "Cardiovascular", "Abdomen"], "Behavioural change": ["Mental status", "Neurological"], "DKA": ["Neurological", "Respiratory", "Cardiovascular", "Abdomen", "Foot"], "SOB / Shortness of breath": ["Respiratory", "Cardiovascular", "Legs / skin"], "Diabetic foot": ["Foot", "Distal neurovascular"], "Hernia": ["Abdomen", "Groins"], "Suspected DVT": ["Legs / skin", "Distal neurovascular", "Respiratory", "Cardiovascular"], "Sexual assault": ["Neurological", "Respiratory", "Cardiovascular", "Abdomen", "Musculoskeletal"]};
const intimateNormalSystems=['Male genitourinary','External female genital','Speculum','Bimanual pelvic'];
const otherExamSystems={"General": ["Distressed", "Pale mucous membranes", "Dry mucous membranes", "Jaundice", "Central cyanosis", "Diaphoretic", "Drowsy", "Agitated"], "Respiratory": ["Tracheal deviation", "Asymmetrical chest expansion", "Reduced air entry — right", "Reduced air entry — left", "Reduced bilateral air entry", "Wheeze", "Crackles", "Stridor", "Dull percussion", "Hyperresonant percussion", "Accessory muscle use", "Intercostal recession", "Silent chest"], "Cardiovascular": ["Irregular pulse", "Low-volume pulse", "Tachycardia", "Bradycardia", "Murmur", "Added heart sound", "Elevated JVP", "Peripheral pulse deficit", "Delayed capillary refill", "Cool peripheries"], "Abdomen": ["Distension", "Tenderness", "Guarding", "Rigidity", "Rebound tenderness", "Palpable mass", "Hepatomegaly", "Splenomegaly", "Ascites", "Absent bowel sounds", "High-pitched bowel sounds", "Renal angle tenderness", "Suprapubic fullness"], "Neurological": ["Disorientated", "Dysarthria", "Aphasia", "Facial asymmetry", "Unequal pupils", "Abnormal pupillary reaction", "Limb weakness", "Sensory deficit", "Abnormal tone", "Abnormal reflexes", "Ataxia", "Abnormal gait", "Neck stiffness", "Neglect", "Seizure activity observed"], "Musculoskeletal": ["Swelling", "Bruising", "Erythema", "Deformity", "Tenderness", "Crepitus", "Restricted range of motion", "Joint instability", "Muscle wasting", "Joint effusion", "Open wound", "Exposed bone"], "Distal neurovascular": ["Reduced distal pulse", "Absent distal pulse", "Delayed distal capillary refill", "Cool distal limb", "Distal sensory deficit", "Distal motor deficit", "Tense compartments", "Pain on passive stretch"], "Mental status": ["Dishevelled appearance", "Uncooperative during assessment", "Psychomotor agitation", "Psychomotor slowing", "Pressured speech", "Reduced speech", "Incoherent speech", "Low mood reported", "Elevated mood reported", "Labile affect", "Flat affect", "Disorganised thought form", "Delusional content elicited", "Hallucinations reported", "Suicidal ideation elicited", "Homicidal ideation elicited", "Impaired attention", "Impaired recent memory", "Impaired insight", "Impaired judgement"], "Male genitourinary": ["Penile lesion", "Urethral discharge", "Scrotal erythema", "Scrotal swelling", "Testicular tenderness", "Testicular mass", "Epididymal tenderness", "Abnormal testicular lie"], "External female genital": ["External erythema", "External lesion", "External discharge", "External swelling", "External bleeding", "External tenderness"], "Speculum": ["Blood in vaginal vault", "Vaginal discharge", "Cervical discharge", "Cervical lesion", "Cervical bleeding", "Open cervical os", "Visible tissue"], "Bimanual pelvic": ["Uterine enlargement", "Uterine tenderness", "Cervical motion tenderness", "Adnexal tenderness", "Adnexal mass"], "Legs / skin": ["Pitting oedema", "Non-pitting oedema", "Calf asymmetry", "Calf tenderness", "Erythema", "Warmth", "Wound", "Ulcer", "Rash", "Petechiae", "Purpura", "Blistering", "Skin necrosis"], "ENT": ["Pharyngeal erythema", "Tonsillar enlargement", "Tonsillar exudate", "Uvula deviation", "Trismus", "Cervical lymphadenopathy", "Bulging tympanic membrane", "Ear discharge", "Sinus tenderness"], "Groins": ["Groin swelling", "Groin tenderness", "Reducible lump", "Irreducible lump", "Overlying erythema", "Overlying skin discolouration"], "Foot": ["Ulcer", "Callus", "Erythema", "Warmth", "Swelling", "Purulent discharge", "Malodour", "Necrosis", "Gangrene", "Crepitus", "Foot deformity", "Reduced dorsalis pedis pulse", "Absent dorsalis pedis pulse", "Reduced posterior tibial pulse", "Absent posterior tibial pulse", "Reduced protective sensation"]};
// Dr Levene's quick normal examination: one tap ticks these normal findings. Applied only when tapped.
const quickNormal={
  'General':['Patient in no distress','Mucous membranes pink','Mucous membranes moist','Anicteric','Acyanotic'],
  'Abdomen':['Abdomen not distended','Abdomen soft','Abdomen non-tender','No guarding','No rigidity','No palpable masses','No hepatomegaly','No splenomegaly','Bowel sounds heard'],
  'Respiratory':['Chest expansion symmetrical','No crackles','No wheeze','No increased work of breathing','Air entry equal bilaterally'],
  'Cardiovascular':['Pulse regular','Pulse volume normal','S1 and S2 heard','No added heart sounds','No murmur']};
const quickNormalSystems=Object.keys(quickNormal);
// A normal finding and the abnormal findings in the same system that contradict it.
const normalClashes={
  'General':{'Patient in no distress':['Distressed','Agitated'],'Mucous membranes pink':['Pale mucous membranes','Central cyanosis'],'Mucous membranes moist':['Dry mucous membranes'],'Anicteric':['Jaundice'],'Acyanotic':['Central cyanosis']},
  'Abdomen':{'Abdomen not distended':['Distension'],'Abdomen soft':['Rigidity','Guarding'],'Abdomen non-tender':['Tenderness','Rebound tenderness'],'No guarding':['Guarding'],'No rigidity':['Rigidity'],'No palpable masses':['Palpable mass'],'No hepatomegaly':['Hepatomegaly'],'No splenomegaly':['Splenomegaly'],'No clinically apparent ascites':['Ascites'],'Bowel sounds heard':['Absent bowel sounds'],'No renal angle tenderness':['Renal angle tenderness']},
  'Respiratory':{'Trachea central':['Tracheal deviation'],'Chest expansion symmetrical':['Asymmetrical chest expansion'],'No crackles':['Crackles'],'No wheeze':['Wheeze','Silent chest'],'No increased work of breathing':['Accessory muscle use','Intercostal recession','Stridor'],'Air entry equal bilaterally':['Reduced air entry — right','Reduced air entry — left','Reduced bilateral air entry','Silent chest']},
  'Cardiovascular':{'Pulse regular':['Irregular pulse'],'Pulse volume normal':['Low-volume pulse'],'No added heart sounds':['Added heart sound'],'No murmur':['Murmur'],'JVP not elevated':['Elevated JVP'],'Peripheral pulses palpable':['Peripheral pulse deficit']}};
const findingBox=(system,finding)=>document.querySelector('#normal-exam input[data-system="'+system+'"][data-finding="'+CSS.escape(finding)+'"]');
const clashesOf=(system,finding)=>{const map=normalClashes[system]||{};if(map[finding])return map[finding];return Object.keys(map).filter(n=>map[n].includes(finding))};
function quickNormalBoxes(){return quickNormalSystems.flatMap(system=>quickNormal[system].map(f=>findingBox(system,f)).filter(Boolean))}
function syncQuickNormal(){const b=$('quicknormal');if(!b)return;const boxes=quickNormalBoxes(),on=boxes.length>0&&boxes.every(e=>e.checked);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Remove my quick normal exam':'My quick normal exam'}
function toggleQuickNormal(){
  const boxes=quickNormalBoxes();
  if(boxes.length&&boxes.every(e=>e.checked)){boxes.forEach(e=>{e.checked=false});}
  else{const skipped=[];
    for(const system of quickNormalSystems)for(const f of quickNormal[system]){const box=findingBox(system,f);if(!box||box.checked)continue;
      const clash=clashesOf(system,f).map(a=>findingBox(system,a)).find(e=>e&&e.checked);
      if(clash){skipped.push(f+' (because '+clash.dataset.finding+' is ticked)');continue}
      box.checked=true}
    quickNormalSkipped=skipped}
  boxes[0]?.dispatchEvent(new Event('change',{bubbles:true}));syncQuickNormal()}
let quickNormalSkipped=[];
function addQuickNormal(){const panel=$('normal-exam');if(!panel||$('quicknormal'))return;const row=document.createElement('div');row.className='quicknormal';const b=document.createElement('button');b.type='button';b.id='quicknormal';b.className='secondary';b.onclick=toggleQuickNormal;const note=document.createElement('span');note.className='hint';note.id='quicknormal-note';note.textContent='General, abdomen, chest and heart, as you usually record them. Untick anything you did not examine.';const check=document.createElement('ul');check.id='quicknormal-check';check.className='quickcheck';check.hidden=true;check.setAttribute('aria-live','polite');row.append(b,note,check);const first=panel.querySelector('details');panel.insertBefore(row,first);
  // Ticking an abnormal finding clears the normal findings it contradicts, and the reverse.
  panel.addEventListener('change',e=>{const t=e.target;if(t.type==='checkbox'&&t.dataset.finding&&t.checked)for(const other of clashesOf(t.dataset.system,t.dataset.finding)){const box=findingBox(t.dataset.system,other);if(box&&box!==t&&box.checked)box.checked=false}syncQuickNormal();
    const n=$('quicknormal-note');if(n)n.textContent=quickNormalSkipped.length?'Skipped: '+quickNormalSkipped.join('; ')+'.':'General, abdomen, chest and heart, as you usually record them. Untick anything you did not examine.';quickNormalSkipped=[]});
  syncQuickNormal()}
// Observations sit at the top and belong to the patient, not the presentation, so they survive switching.
let obsValues={};
function moveObservations(){const slot=$('obs-slot'),box=$('e1')?.closest('.exam-quick');if(!slot||!box)return;slot.replaceChildren(box);
  let restored=null;box.querySelectorAll('input,select').forEach(e=>{if(e.id&&e.id in obsValues){if(e.type==='checkbox'){e.checked=obsValues[e.id]===true;return}e.value=obsValues[e.id];if(obsValues[e.id]&&e.type!=='hidden')restored=e}});if(restored)restored.dispatchEvent(new Event('input',{bubbles:true}));
  if($('e1-v-flow')&&$('e1-v-oxygen'))$('e1-v-flow').disabled=$('e1-v-oxygen').value==='Room air'}
function rememberObservations(){const els=[...document.querySelectorAll('#obs-slot input,#obs-slot select')];if(!els.length)return;obsValues={};els.forEach(e=>{if(e.id&&e.type!=='hidden')obsValues[e.id]=e.type==='checkbox'?e.checked:e.value})}

// Keyboard: each chip group and the symptom list is one Tab stop; arrow keys move within it.
function roveGroups(){const groups=[...document.querySelectorAll('.quick-options')].map(g=>[g,[...g.querySelectorAll(':scope > button, :scope > label > input')]]);
  const sym=$('symptoms');if(sym)groups.push([sym,[...sym.querySelectorAll('.rapid-row:not([hidden]) button')]]);return groups}
function rove(){for(const [g,members] of roveGroups()){const live=members.filter(m=>!m.hidden&&!m.closest('[hidden]'));if(!live.length)continue;
  let current=live.find(m=>m===document.activeElement)||live.find(m=>m.dataset.roveCurrent)||live.find(m=>m.getAttribute('aria-pressed')==='true'||m.checked)||live[0];
  members.forEach(m=>{m.tabIndex=m===current?0:-1;delete m.dataset.roveCurrent});current.dataset.roveCurrent='1'}}
document.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  for(const [g,members] of roveGroups()){const live=members.filter(m=>!m.hidden&&!m.closest('[hidden]'));const i=live.indexOf(e.target);if(i<0)continue;
    const step=g.id==='symptoms'?{ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}:{ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};
    const next=e.key==='Home'?0:e.key==='End'?live.length-1:Math.max(0,Math.min(live.length-1,i+step[e.key]));
    e.preventDefault();live.forEach(m=>{m.tabIndex=-1;delete m.dataset.roveCurrent});live[next].tabIndex=0;live[next].dataset.roveCurrent='1';live[next].focus();return}});
document.addEventListener('focusin',e=>{for(const [g,members] of roveGroups())if(members.includes(e.target)){members.forEach(m=>{m.tabIndex=m===e.target?0:-1;delete m.dataset.roveCurrent});e.target.dataset.roveCurrent='1';return}});

// After the quick normal exam: a non-blocking prompt when observations or symptoms sit oddly with what it recorded.
function quickNormalCheck(){const out=$('quicknormal-check');if(!out)return;const on=f=>quickNormalSystems.some(s=>findingBox(s,f)?.checked);
  const num=id=>{const v=$(id)?.value?.trim();return v===''||v==null?null:Number(v)};const hr=num('e1-v-hr'),rr=num('e1-v-rr'),sat=num('e1-v-spo2'),sbp=num('e1-v-sbp'),t=num('e1-v-temp');
  const notes=[];
  if(hr!=null&&(hr>=100||hr<=50)&&(on('Pulse regular')||on('Pulse volume normal')||on('Patient in no distress')))notes.push('Heart rate '+hr+' /min is recorded with a normal pulse'+(on('Patient in no distress')?' and “Patient in no distress”':'')+'.');
  if(sbp!=null&&sbp<90&&on('Patient in no distress'))notes.push('Systolic BP '+sbp+' mmHg is recorded with “Patient in no distress”.');
  if(rr!=null&&rr>=22&&on('No increased work of breathing'))notes.push('Respiratory rate '+rr+' /min is recorded with “No increased work of breathing”.');
  if(sat!=null&&sat<94&&on('No increased work of breathing'))notes.push('SpO₂ '+sat+' % is recorded with “No increased work of breathing”.');
  if(t!=null&&t>=38&&quickNormalBoxes().some(b=>b.checked))notes.push('Temperature '+t+' °C: the quick normal exam does not look for a source of fever.');
  const breathless=[...document.querySelectorAll('#symptoms .rapid-row[data-state=present] span')].some(s=>/dyspnoea|breathless|shortness of breath/i.test(s.textContent));
  if(breathless&&on('No increased work of breathing'))notes.push('Breathlessness is reported with “No increased work of breathing”.');
  out.replaceChildren(...notes.map(n=>{const li=document.createElement('li');li.textContent=n;return li}));out.hidden=!notes.length}

function renderNormalExam(){const panel=document.createElement('div');panel.className='wide';panel.id='normal-exam';const h=document.createElement('h2');h.textContent='Examination presets — select assessed findings';panel.append(h);const hint=document.createElement('p');hint.className='hint';hint.textContent='Each system becomes a paragraph. Add side, site, severity and measurements in the text boxes. Avoid selecting a normal finding that conflicts with an abnormal one. Normal genital findings do not exclude sexual assault.';panel.append(hint);[...new Set(['General',...(normalExamMap[active]||[]),...quickNormalSystems])].forEach((system,k)=>{const details=document.createElement('details');details.open=k<2;details.className='exam-quick';const title=document.createElement('summary');title.textContent=system;details.append(title);if(intimateNormalSystems.includes(system)){const l=document.createElement('label');l.className='symptom-check';const consent=document.createElement('input');consent.type='checkbox';consent.id='nx-consent-'+k;l.append(consent,document.createTextNode('Consent obtained for this specific component; document scope and chaperone below'));details.append(l)}const opts=document.createElement('div');opts.className='quick-options';[...normalExamSystems[system],...otherExamSystems[system]].forEach((finding,j)=>{const l=document.createElement('label'),e=document.createElement('input');e.type='checkbox';e.id='nx-'+k+'-'+j;e.dataset.finding=finding;e.dataset.system=system;e.dataset.group=k;if(j>=normalExamSystems[system].length)l.classList.add('abnormal');e.setAttribute('aria-label',system+' — '+finding);l.append(e,document.createTextNode(finding));opts.append(l)});details.append(opts);const extra=field('nx-extra-'+k,system+' — other findings / side / site / severity / measurements');extra.lastElementChild.dataset.extraSystem=system;extra.lastElementChild.dataset.group=k;details.append(extra);panel.append(details)});$('exam').prepend(panel)}
function examinationParagraph(findings) {
  const remaining = [...new Set(findings.map(cleanClinical).filter(Boolean))];
  const combinations = [
    [['Abdomen flat','Abdomen soft','Abdomen non-tender'],'Abdomen flat, soft and non-tender'],
    [['Abdomen soft','Abdomen non-tender'],'Abdomen soft and non-tender'],
    [['Mucous membranes pink','Mucous membranes moist'],'Mucous membranes pink and moist'],
    [['Anicteric','Acyanotic'],'Anicteric and acyanotic'],
    [['No hepatomegaly','No splenomegaly'],'No palpable hepatomegaly or splenomegaly'],
    [['No guarding','No rigidity'],'No guarding or rigidity'],
    [['No crackles','No wheeze'],'No crackles or wheeze'],
    [['Pulse regular','Pulse volume normal'],'Pulse regular with normal volume'],
    [['No added heart sounds','No murmur'],'No murmurs or added heart sounds'],
    [['Tone normal in tested limbs','Reflexes normal in tested limbs'],'Normal tone and reflexes in the tested limbs'],
    [['Appropriately dressed','Well groomed'],'Appropriately dressed and well groomed']
  ];
  for (const [components, phrase] of combinations) {
    if (!components.every(item => remaining.includes(item))) continue;
    const position = Math.min(...components.map(item => remaining.indexOf(item)));
    for (const item of components) remaining.splice(remaining.indexOf(item),1);
    remaining.splice(position,0,phrase);
  }
  return remaining.map(sentenceClinical).join(' ');
}
function generalExaminationDescription(){
  const habitus=$('exam-habitus').value;
  const details=cleanClinical($('exam-habitus-details').value);
  const oxygen=$('e1-v-oxygen').value;
  const flow=cleanClinical($('e1-v-flow').value);
  const saturation=$('e1-v-spo2').value;
  if(!habitus&&!details&&!oxygen)return '';
  const sex=$('sex').value;
  const age=$('age').value;
  const adult=age!==''&&$('ageunit').value==='years'&&Number(age)>=18;
  const subject={Male:'He',Female:'She'}[sex]||'The patient';
  const statements=[];
  if(habitus&&habitus!=='Other / specify')statements.push(sentenceClinical(subject+' has '+habitus.toLowerCase()+' body habitus'));
  if(details)statements.push(sentenceClinical(details));
  const devices={'Nasal cannula':'receiving supplemental oxygen via nasal cannula','Face mask':'receiving supplemental oxygen via face mask','Non-rebreather mask':'receiving supplemental oxygen via a non-rebreather mask','NIV':'receiving non-invasive ventilation','Invasive ventilation':'receiving invasive ventilation','Other':'receiving respiratory support'};
  // The observations line already gives SpO₂ and oxygen; only an oxygen device without recorded SpO₂ adds anything here.
  if(oxygen&&oxygen!=='Room air'&&!saturation){
    let status=devices[oxygen];
    if(oxygen!=='Room air'&&flow) status+=' ('+flow+')';
    statements.push(sentenceClinical(subject+' is '+status+(saturation?', with SpO₂ '+saturation+'%':'')));
  }
  return statements.join(' ');
}

// Opening line of the examination: age band, sex, where and how the patient was examined, chaperone.
function ageBand(){
  const raw=$('age').value.trim();if(raw===''||ageProblem())return '';
  const n=Number(raw),unit=$('ageunit').value,days={years:365.25,months:30.44,weeks:7,days:1}[unit]*n,years=days/365.25;
  return days<28?'neonate':years<1?'infant':years<13?'child':years<18?'adolescent':years<40?'young':years<65?'middle-aged':'elderly';
}
// The examination opens with who was examined, where and how, joined to their general state:
// "Middle-aged male seen in Majors, lying on trolley, in no distress. Chaperone present: …"
function examOpenerParts(){
  const sex=$('sex').value.toLowerCase(),band=ageBand();
  const kids={neonate:'neonate',infant:'infant',child:'child',adolescent:'adolescent'};
  let who='';
  if(kids[band])who=sex?sex+' '+kids[band]:kids[band];
  else if(band)who=band+' '+(sex||'adult');
  else if(sex)who=sex+' patient';
  const seenSel=$('exam-seenin').value,seen=seenSel==='Other / specify'?cleanClinical($('exam-seenin-details').value):seenSel;
  const pos=$('exam-position').value.toLowerCase().replace('standing / ambulant','standing and ambulant'),chap=$('exam-chaperone').value,chapName=cleanClinical($('exam-chaperone-name').value);
  if(!who&&!seen&&!pos&&!chap)return null;
  let lead=(who||'patient')+(seen?' seen in '+seen:'')+(pos?', '+pos:'');
  lead=lead.charAt(0).toUpperCase()+lead.slice(1);
  const chapLine=chap==='Present'?'Chaperone present'+(chapName?': '+chapName:'')+'.':chap==='Offered and declined'?'Chaperone offered and declined.':chap==='Not required'?'Chaperone not required for this examination.':'';
  return {lead,joiner:seen||pos?', ':' ',chapLine,any:!!(seen||pos||chap)};
}
function examOpener(){const o=examOpenerParts();return o?o.lead+'.'+(o.chapLine?' '+o.chapLine:''):''}
const GENERAL_STATE=/(?:^|\s)(Patient in no distress|Alert and comfortable|Alert but distressed|Distressed|Agitated|Drowsy|Confused|Unresponsive)\.(?=\s|$)/;
function withExamOpener(exams){
  const o=examOpenerParts();if(!o)return exams;
  const title=(examSystemTitles.General||'General')+'\n';
  const i=exams.findIndex(e=>e.startsWith(title));
  if(i<0&&!exams.length&&!o.any)return exams;
  let body=i>=0?exams[i].slice(title.length):'',first=o.lead+'.';
  const m=GENERAL_STATE.exec(body);
  if(m){
    const state=m[1]==='Patient in no distress'?'in no distress':m[1].toLowerCase();
    first=o.lead+(state==='in no distress'?o.joiner:', ')+state+'.';
    body=(body.slice(0,m.index)+' '+body.slice(m.index+m[0].length)).trim();
  }
  const text=title+[first,o.chapLine,body].filter(Boolean).join(' ');
  return i>=0?exams.map((e,k)=>k===i?text:e):[text,...exams];
}

function selectedNormalExam(){
  const groups={};
  document.querySelectorAll('#normal-exam input[data-finding]:checked').forEach(e=>{
    (groups[e.dataset.system]||=[]).push(e.dataset.finding);
  });
  document.querySelectorAll('#normal-exam input[data-extra-system]').forEach(e=>{
    if(e.value.trim()) (groups[e.dataset.extraSystem]||=[]).push(e.value.trim());
  });
  const description=generalExaminationDescription();
  if(description) groups.General=[description,...(groups.General||[])];
  [...examCommon,...examination[active]].forEach((label,i)=>{
    const value=$('e'+i).value.trim();
    if(value&&value!=='Not assessed'){
      const system=examinationSystem(i);
      const parts=value.split(/;\s*/).map(cleanClinical).filter(Boolean), side=$('e'+i+'-side')?.value||'';
      const choices=examinationChoices[label]||[], tappedOnly=/^BP \/ HR/.test(label)||parts.every(v=>choices.includes(v));
      const text=examinationParagraph(parts);
      (groups[system]||=[]).push(tappedOnly?(side?(side==='Bilateral'?'Bilateral: ':side+' side: ')+parts.map(lowerClinicalStart).join('; '):text):label+(side?' ('+side.toLowerCase()+')':'')+' — '+text);
    }
  });
  const order=['General',...(normalExamMap[active]||[]),...complaintExamSystems[active],...quickNormalSystems];
  return [...new Set(order)].filter(system=>groups[system]?.length).map(system=>
    (examSystemTitles[system]||system)+'\n'+examinationParagraph(groups[system]));
}


// Physical assault: document reported history separately from observed injuries.
Object.assign(configs,{"Physical assault": {"fields": [["Date / time / location / delay to presentation", "Date / time / location / delay to presentation"], ["Account in patient’s own words / historian / limitations", "Account in patient’s own words / historian / limitations"], ["Mechanism", "Mechanism", "checks", ["Punches", "Kicks", "Blunt object", "Sharp object", "Bite", "Burn", "Push / fall", "Neck compression / strangulation", "Other mechanism"]], ["Number of blows / object / body sites / side", "Number of blows / object / body sites / side"], ["Head strike / LOC / amnesia / seizure details", "Head strike / LOC / amnesia / seizure details"], ["Neck compression / duration / voice / swallowing / breathing", "Neck compression / duration / voice / swallowing / breathing"], ["Pain severity / progression / functional limitation", "Pain severity / progression / functional limitation"], ["Bleeding / wounds / contamination / bite details", "Bleeding / wounds / contamination / bite details"], ["Weapons / ongoing threats / relationship if volunteered", "Weapons / ongoing threats / relationship if volunteered"], ["Pregnancy possibility / gestation if relevant", "Pregnancy possibility / gestation if relevant"], ["Anticoagulants / antiplatelets / bleeding disorder", "Anticoagulants / antiplatelets / bleeding disorder"], ["Medication / allergies / tetanus / comorbidities", "Medication / allergies / tetanus / comorbidities"], ["Alcohol / substances / possible intoxication", "Alcohol / substances / possible intoxication"], ["Treatment / analgesia / prehospital care / response", "Treatment / analgesia / prehospital care / response"], ["Consent / chaperone / photographs / information sharing", "Consent / chaperone / photographs / information sharing"], ["Immediate safety / safe discharge / children or dependants", "Immediate safety / safe discharge / children or dependants"], ["Psychological distress / self-harm risk / support needs", "Psychological distress / self-harm risk / support needs"], ["Referral / reporting discussion / follow-up agreed", "Referral / reporting discussion / follow-up agreed"]], "sym": ["Headache", "Vomiting", "Loss of consciousness", "Amnesia", "Seizure-like activity", "Confusion", "Visual change", "Weakness / numbness", "Neck pain", "Voice change", "Difficulty swallowing", "Difficulty breathing", "Chest pain", "Abdominal pain", "Haematuria", "Limb pain / reduced function"]}});
Object.assign(examination,{"Physical assault": ["Primary survey / immediate threats", "Assault injuries / site / side / dimensions", "Head / face / eyes / mouth", "Neck / voice / airway / compression signs", "Chest / abdomen / back findings", "Limb injuries / distal neurovascular findings", "GCS components / pupils / focal neurological findings", "Injury description / body map / examination time", "Examination consent / limitations / chaperone"]});
Object.assign(examinationChoices,{"Primary survey / immediate threats": ["Airway patent", "Stridor", "Increased work of breathing", "Active external bleeding", "Poor peripheral perfusion"], "Assault injuries / site / side / dimensions": ["Bruise", "Abrasion", "Laceration", "Puncture wound", "Bite mark", "Burn", "Swelling", "Tenderness", "Deformity"], "Head / face / eyes / mouth": ["Scalp wound", "Facial tenderness", "Periorbital bruising", "Dental injury", "Oral injury", "Visual abnormality"], "Neck / voice / airway / compression signs": ["Neck tenderness", "Neck swelling", "Ligature mark", "Petechiae", "Hoarse voice", "Stridor"], "Chest / abdomen / back findings": ["Chest wall tenderness", "Reduced air entry", "Abdominal tenderness", "Guarding", "Back tenderness"], "Limb injuries / distal neurovascular findings": ["Wound", "Swelling", "Deformity", "Restricted movement", "Distal pulse deficit", "Sensory deficit", "Motor deficit"], "GCS components / pupils / focal neurological findings": [], "Injury description / body map / examination time": [], "Examination consent / limitations / chaperone": []});
Object.assign(narrativeTemplates,{"Physical assault": {"0": "The reported event timing, location and delay are {v}", "1": "The account and its source are documented as {v}", "2": "The reported mechanism involved {v}", "3": "The reported impacts, objects and affected sites are {v}", "4": "Head injury and altered consciousness are reported as {v}", "5": "Neck compression and related symptoms are described as {v}", "6": "Pain and functional limitation are described as {v}", "7": "Wounds and contamination are described as {v}", "8": "Reported threats and relevant context are {v}", "9": "Relevant pregnancy history is {v}", "10": "Relevant bleeding risks are reported as {v}", "11": "Relevant medical, medication, allergy and tetanus history is {v}", "12": "Relevant substance exposure is reported as {v}", "13": "Treatment before assessment and response are {v}", "14": "Consent and documentation arrangements are {v}", "15": "Safety and safeguarding arrangements are {v}", "16": "Psychological risk and support needs are documented as {v}", "17": "Agreed referrals, reporting discussion and follow-up are {v}"}});
Object.assign(normalExamMap,{"Physical assault": ["Respiratory", "Cardiovascular", "Abdomen", "Neurological", "Musculoskeletal", "Distal neurovascular"]});
bedsideGuidance['Physical assault']='Assess and treat immediate threats first. Record the patient’s account separately from observed injuries; document site, side, dimensions and examination time. Obtain consent for examination, photographs and information sharing. Ask privately about safety, ongoing threats and dependants, using local Jamaican safeguarding pathways. Neck compression can cause serious injury without visible marks; breathing difficulty, voice change, swallowing difficulty or neurological symptoms require urgent assessment. Apply the appropriate head-injury pathway when indicated. No automatic imaging or treatment recommendation is generated. References: NICE NG232; NHS non-fatal strangulation guidance.';
// Each history prompt travels with the sentence used to present its answer.
function addBedsideChecklist(name, history, symptoms, exam, systems, guidance) {
  configs[name] = {
    fields: history.map(([label, , options, multiple]) =>
      options ? [label, label, multiple ? 'checks' : 'select', options] : [label, label]),
    sym: symptoms
  };
  narrativeTemplates[name] = history.map(row => row[1]);
  examination[name] = Object.keys(exam);
  Object.assign(examinationChoices, exam);
  normalExamMap[name] = systems;
  bedsideGuidance[name] = guidance;
}

addBedsideChecklist('Dizziness', [
  ['Onset / last known well', 'The reported onset and last known well are {v}'],
  ['Sensation', 'The patient describes {v}', ['Spinning', 'Near-fainting', 'Imbalance', 'Light-headedness']],
  ['Pattern', 'The dizziness is {v}', ['Continuous', 'Episodic with full recovery', 'Episodic with residual symptoms']],
  ['Spell duration / frequency', 'The reported spell duration and frequency are {v}'],
  ['Triggers', 'Episodes are triggered by {v}', ['Rolling in bed', 'Looking up', 'Standing up', 'Exertion'], true],
  ['Effect of movement between spells', 'The patient reports {v}', ['Movement worsens existing symptoms', 'No symptoms between spells', 'Spells occur without a clear trigger']],
  ['Prior episodes / baseline gait / medication changes', 'Relevant background includes {v}']
], ['Vomiting','Tinnitus','New hearing loss','Diplopia','Dysarthria','Dysphagia','Unilateral weakness or numbness','New gait difficulty','Headache','Neck pain','Syncope','Chest pain','Palpitations','Dyspnoea'], {
  'Lying / standing BP and HR / symptoms': [],
  'Bedside glucose / time': [],
  'Nystagmus / hearing': ['No spontaneous nystagmus','Spontaneous nystagmus','Direction-changing gaze-evoked nystagmus','Vertical nystagmus','Hearing symmetric','Hearing reduced on right','Hearing reduced on left'],
  'Sitting / gait compared with baseline': ['Sits unsupported','Requires sitting support','Gait at baseline','Unsteady gait','Requires walking assistance','Unable to walk','Unsafe to test gait'],
  'Vestibular testing / side / component findings': ['Dix–Hallpike performed','HINTS performed — record each component']
}, ['Neurological','Cardiovascular','ENT'], 'Adult acute dizziness: ascertain timing, triggers and last known well. Activate the local stroke pathway for suspected posterior circulation stroke. Dix–Hallpike is for brief position-triggered spells. Reserve HINTS for trained examiners in ongoing acute vestibular syndrome with nystagmus. Document head impulse, nystagmus, skew and hearing. Central or equivocal findings require urgent stroke evaluation. Source: SAEM GRACE-3.');

addBedsideChecklist('Difficulty swallowing', [
  ['Onset / progression', 'The swallowing difficulty began {v}'],
  ['Affected consistencies', 'The patient has difficulty swallowing {v}', ['Solids only','Liquids only','Both solids and liquids','Initially solids, now also liquids']],
  ['Phase', 'The patient describes {v}', ['Difficulty initiating a swallow','Food sticking after swallowing','Both difficulty initiating and food sticking']],
  ['Handling secretions', 'The patient reports {v}', ['Being able to swallow saliva','Difficulty swallowing saliva','Being unable to swallow saliva']],
  ['Last tolerated intake / possible bolus or foreign body', 'The patient describes {v}'],
  ['Prior episodes / reflux / neurological disease / surgery or radiotherapy', 'Relevant background includes {v}']
], ['Painful swallowing','Drooling','Coughing or choking with meals','Wet voice after swallowing','Regurgitation','Weight loss','Fever','Dyspnoea','New focal weakness'], {
  'Airway / voice / secretions': ['Speaking clearly','Wet voice','Muffled voice','Drooling','Pooling secretions','Stridor','Increased work of breathing'],
  'Oral cavity / pharynx / neck': ['Oral lesions','Trismus','Pharyngeal asymmetry','Neck swelling','Neck tenderness'],
  'Swallow assessment / examiner / result': ['Oral intake withheld pending assessment','Trained swallow assessment completed — record result']
}, ['ENT','Neurological','Respiratory'], 'Assess airway and secretion handling first. Stridor, respiratory distress or inability to swallow saliva warrants immediate assessment. Consider stroke with sudden dysphagia or focal deficits. Avoid oral trials when airway protection is uncertain.');

addBedsideChecklist('Breast lump', [
  ['Side', 'The lump is {v}', ['Right-sided','Left-sided','Bilateral']],
  ['Site / number of lumps', 'The patient localises the finding to {v}'],
  ['Change since first noticed', 'The patient reports {v}', ['An increase in size','No change in size','A decrease in size','Fluctuation with the menstrual cycle']],
  ['Discharge character / side / spontaneous or expressed', 'Nipple discharge is described as {v}'],
  ['LMP / menopause / pregnancy / lactation / weaning', 'Relevant reproductive history includes {v}'],
  ['Prior imaging / biopsy / trauma / hormones / family history and age at diagnosis', 'Relevant breast and family history includes {v}']
], ['Breast pain','Redness','Fever','Nipple discharge','New nipple inversion','Skin dimpling','Axillary lump','Unintentional weight loss'], {
  'Breast examination consent / chaperone / scope': ['Consent obtained','Examination declined','Examination deferred','Chaperone present','Chaperone offered and declined'],
  'Breast inspection / site': ['Skin intact','Erythema','Dimpling','Peau d’orange','Ulceration','Nipple retraction','Visible discharge'],
  'Palpation / side / clock position / cm from nipple / dimensions': ['Discrete lump','Diffuse thickening','Smooth margins','Irregular margins','Firm','Hard','Mobile','Fixed','Tender','Fluctuant','No discrete lump felt'],
  'Axillary / supraclavicular nodes': ['No palpable nodes','Palpable axillary node','Palpable supraclavicular node']
}, [], 'Obtain consent and document chaperone and scope before breast examination. Record each lump separately with side, clock position, distance from nipple and dimensions. Assess suspected abscess or systemic infection promptly. Arrange breast assessment for an unexplained or suspicious lump.');

addBedsideChecklist('Acute confusional state', [
  ['Informant / reliability / last known well', 'The history source and last known well are documented as {v}'],
  ['Baseline cognition / communication / function', 'At baseline, the patient is described as {v}'],
  ['Onset / course', 'The change is described as {v}', ['Abrupt','Gradual','Fluctuating','Persistent']],
  ['Change from baseline / observed behaviour', 'The reported change from baseline includes {v}'],
  ['Possible precipitants', 'Relevant recent history includes {v}', ['Medication change','Missed medication','Alcohol cessation','Poor intake','Fall or head injury','Pain','Sleep disruption','Recent illness'], true],
  ['Prior episodes / dementia / recent admission', 'Relevant background includes {v}']
], ['Inattention','Hallucinations','Drowsiness','Agitation','Fever','Dyspnoea','Dysuria','Urinary retention','Constipation','Headache','Seizure-like activity','New focal weakness'], {
  'Bedside glucose / time': [],
  'Attention / arousal compared with baseline': ['Attentive','Inattentive','Fluctuating alertness','Hyperalert','Drowsy','Difficult to rouse'],
  '4AT components / score / time': [],
  'Potential precipitants on examination': ['Dry mucosa','Bladder distension','Suprapubic tenderness','Evidence of trauma','Focal neurological deficit']
}, ['Neurological','Mental status','Respiratory','Abdomen'], 'Assess ABCs, oxygenation, glucose and focal neurological signs promptly. Establish baseline and timing with collateral. Document the informant and use 4AT where appropriate. Record only explicitly reported negatives when history is limited.');

// Keep native selects as the source of truth for draft restoration and note generation.
let chipGroups=[];
// A dropdown with a short list becomes a row of chips: one tap to choose, tap again to clear.
// The dropdown stays in the page as the stored value, so note generation is unchanged.
function chipify(select, labels, only) {
  if (!select || select.classList.contains('chipped')) return null;
  const options = [...select.options].filter(o => o.value && (!only || only.includes(o.value)));
  if (!options.length || options.length > 13) return null;
  const canClear = [...select.options].some(o => o.value === '');
  const group = document.createElement('div');
  group.className = 'quick-options shortcuts';
  if (options.every(o => /^\d+$/.test(o.value) || o.value === 'Other / specify')) group.classList.add('scale');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', select.getAttribute('aria-label') || select.parentElement.firstChild.textContent || 'Choices');
  const buttons = [];
  for (const option of options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = (labels && labels[option.value]) || (option.value === 'Other / specify' ? 'Other' : option.text);
    if (option.value === 'Other / specify') b.classList.add('more');
    b.onclick = () => {
      select.value = select.value === option.value && canClear ? '' : option.value;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    };
    buttons.push([b, option.value]);
    group.append(b);
  }
  select.before(group);
  select.classList.add('chipped');
  select.syncButtons = refreshUI;
  chipGroups.push({select, buttons});
  return group;
}
function addHistoryShortcuts() {
  document.querySelectorAll('#fields select').forEach(select => chipify(select));
}
// Runs after each form render: swaps remaining dropdowns for chips and tucks optional detail boxes away.
const sidedExam = /\b(side|limbs?|hips?|ears?|nose|eyes?|wound|calf|calves|air entry|legs?|arms?|hands?|foot|feet|joints?|wrist|shoulder|knee|ankle|testicular|breast|pupils?|scalp)\b/i;
function streamline() {
  ['exam-habitus','exam-seenin','exam-position','exam-chaperone'].forEach(id=>chipify($(id)));
  document.querySelectorAll('#normal-exam .quick-field > select').forEach(select => chipify(select));
  document.querySelectorAll('#normal-exam select[id$="-state"]').forEach(select => {
    const box = select.parentElement, title = box.querySelector(':scope > label');
    const group = chipify(select, {normal:'Normal', deferred:'Deferred', declined:'Declined'}, ['normal','deferred','declined']);
    if (!group || !title) return;
    const head = document.createElement('div'); head.className = 'exam-head';
    title.before(head); head.append(title, group);
  });
  [...examCommon, ...examination[active]].forEach((label, i) => {
    const state = $('e' + i + '-state');
    if (!state || $('e' + i + '-side') || !sidedExam.test(label)) return;
    const side = document.createElement('select');
    side.id = 'e' + i + '-side';
    side.setAttribute('aria-label', label + ' — side');
    for (const [v, t] of [['', 'Side not entered'], ['Right', 'Right'], ['Left', 'Left'], ['Bilateral', 'Bilateral']]) side.add(new Option(t, v));
    state.after(side);
    const group = chipify(side);
    if (group) group.classList.add('side');
  });
  document.querySelectorAll('#fields .quick-field, #normal-exam div.exam-quick, #normal-exam .quick-field').forEach(box => {
    const options = box.querySelector(':scope > .quick-options:not(.shortcuts)');
    const input = box.querySelector(':scope > input[id$="-detail"], :scope > input[id$="-notes"]');
    if (!options || !input || input.classList.contains('tuck')) return;
    input.classList.add('tuck'); input.hidden = !input.value;
    const more = document.createElement('button'); more.type = 'button'; more.className = 'more'; more.textContent = 'Add detail';
    more.hidden = !input.hidden;
    more.onclick = () => { input.hidden = false; more.hidden = true; input.focus(); };
    input.tuckButton = more; options.append(more);
  });
  refreshUI();
}
// Keeps chips, symptom rows and section counts in step with the stored values.
function refreshUI() {
  rememberObservations?.();rove?.();quickNormalCheck?.();
  chipGroups = chipGroups.filter(g => g.select.isConnected);
  for (const {select, buttons} of chipGroups) for (const [b, v] of buttons) b.setAttribute('aria-pressed', String(select.value === v));
  for (const row of document.querySelectorAll('#symptoms .rapid-row')) row.dataset.state = row.querySelector('input').value;
  for (const input of document.querySelectorAll('input.tuck')) if (input.value && input.hidden) { input.hidden = false; input.tuckButton.hidden = true; }
  for (const details of document.querySelectorAll('#normal-exam > details')) {
    const ticked = details.querySelectorAll('input[type=checkbox]:checked:not([id^="nx-consent-"])').length;
    const typed = [...details.querySelectorAll('input:not([type=hidden]):not([type=checkbox])')].filter(e => e.value.trim()).length;
    const states = [...details.querySelectorAll('select[id$="-state"]')].filter(e => ['normal','deferred','declined'].includes(e.value)).length;
    const n = ticked + typed + states, summary = details.querySelector('summary');
    if (n) summary.dataset.count = n + ' recorded'; else delete summary.dataset.count;
  }
}

const additionalFindings = {
  General:[['Peripheries warm','Capillary refill under 2 seconds'],['Sunken eyes','Reduced skin turgor']],
  Respiratory:[['Air entry equal bilaterally','No finger clubbing'],['Bronchial breathing','Pleural rub','Finger clubbing','Reduced basal expansion']],
  Cardiovascular:[['Apex beat in expected position','No parasternal heave','No palpable thrill'],['Displaced apex beat','Parasternal heave','Palpable thrill','Systolic murmur','Diastolic murmur','Sacral oedema']],
  Abdomen:[['No visible abdominal scars','No shifting dullness on testing'],['Surgical scar','Visible abdominal wall hernia','Shifting dullness','Dilated abdominal wall veins']],
  Neurological:[['Visual fields full to confrontation','Eye movements full','No pronator drift','Finger–nose testing accurate'],['Visual field defect','Diplopia on testing','Pronator drift','Dysmetria','Extensor plantar response','Clonus']],
  Musculoskeletal:[['Active movement preserved','Passive movement preserved'],['Active movement limited','Passive movement limited','Joint line tenderness','Pain with weight bearing']],
  Foot:[['Interdigital skin intact','Vibration sense preserved at tested sites'],['Interdigital fissuring','Pressure-point callus','Loss of vibration sense','Loss of monofilament sensation at documented sites']],
  'Legs / skin':[[],['Blanching rash','Non-blanching lesions','Mucosal involvement','Scale','Vesicles','Skin breakdown']],
  Groins:[['No expansile cough impulse'],['Expansile cough impulse','Lump extends into scrotum']],
  ENT:[['Palate elevates symmetrically'],['Asymmetric palatal movement','Swelling of floor of mouth']],
  'Distal neurovascular':[['Distal limb warm'],['Pallor of distal limb','Asymmetric pulse volume']]
};
for (const [system,[normal,abnormal]] of Object.entries(additionalFindings)) {
  normalExamSystems[system].push(...normal);
  otherExamSystems[system].push(...abnormal);
}

normalExamSystems.Abdomen.push('Abdomen flat');

function enhanceSystemExam() {
  const panel = $('normal-exam');
  const cards = [...panel.querySelectorAll('details')];
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = 'Find a system or finding, e.g. wheeze';
  search.setAttribute('aria-label','Find a system examination finding');
  const empty = document.createElement('p');
  empty.className = 'hint'; empty.hidden = true;
  empty.textContent = 'No matching system findings. Try another term or add a finding below.';
  panel.querySelector('.hint').after(search, empty);
  const groups = cards.map(card => {
    const system = card.querySelector('summary').textContent;
    const opts = card.querySelector('.quick-options');
    const items = [...opts.children];
    const bands = ['Normal findings','Abnormal findings'].map((name,index) => {
      const block = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = name;
      const list = document.createElement('div'); list.className='quick-options';
      const labels = items.filter((_,i) => (i < normalExamSystems[system].length) === (index === 0));
      list.append(...labels); block.append(heading,list); opts.before(block);
      return {block,labels};
    });
    opts.remove();
    return {card,system,bands};
  });
  let beforeSearch;
  search.oninput = () => {
    const q = search.value.toLowerCase().trim();
    if (q && !beforeSearch) beforeSearch = cards.map(c => c.open);
    groups.forEach(({card,system,bands},i) => {
      for (const {block,labels} of bands) {
        for (const l of labels) l.hidden = !(system+' '+l.textContent).toLowerCase().includes(q);
        block.hidden = labels.every(l => l.hidden);
      }
      card.hidden = bands.every(b => b.block.hidden);
      if (q) card.open = !card.hidden;
      else if (beforeSearch) card.open = beforeSearch[i];
    });
    empty.hidden = !cards.every(c => c.hidden);
    if (!q) beforeSearch = null;
  };
}

addBedsideChecklist('Hand swelling', [
  ['Side', 'The swelling affects {v}', ['The right hand','The left hand','Both hands']],
  ['Occupation / dominant hand', 'The occupational history and hand dominance are {v}'],
  ['Onset / date of injury / progression', 'The swelling began {v}'],
  ['Site / affected digits or joints', 'It involves {v}', ['a finger','Multiple fingers','a joint','The palm','The dorsum','The wrist','The whole hand'], true],
  ['Pain / severity / rest or movement', 'Pain is described as {v}'],
  ['Mechanism / exposure', 'The reported mechanism or exposure includes {v}', ['a fall','a crush injury','a punch','a twisting injury','Repetitive use','a sting','a tight ring or bandage','No recalled injury'], true],
  ['Skin breach / bite / tooth contact / foreign body', 'The wound and exposure history includes {v}', ['a cut','a puncture','a splinter','An injection','a recent manicure','a human bite','An animal bite','Knuckle contact with teeth','No reported skin breach'], true],
  ['Function / baseline / progression', 'Hand function is described as {v}'],
  ['Previous episodes / gout / arthritis / surgery / implants', 'Relevant hand and joint history includes {v}'],
  ['Diabetes / immune status / anticoagulants / allergies', 'Relevant medical and medication history includes {v}'],
  ['Treatment / response / tetanus history', 'Pre-arrival treatment, response and tetanus history are {v}']
], ['Redness','Warmth','Fever','Rigors','Malaise','Wound discharge','Spreading redness','Numbness','Tingling','Weakness','Pale or blue fingers','Cold fingers','Reduced movement','Reduced grip','Itching','Rash','Swelling elsewhere','Morning stiffness','Other painful or swollen joints'], {
  'Hand inspection / side / site / extent': ['Localised swelling','Diffuse swelling','Erythema','Bruising','Puncture wound','Knuckle wound','Nail-fold swelling','Discharge','Deformity','Constricting ring or bandage'],
  'Hand palpation / site / dimensions': ['Warmth','Focal bony tenderness','Joint tenderness','Fluctuance','Crepitus','Tense swelling'],
  'Hand movement / tendon function': ['Active movement preserved','Active movement restricted','Passive movement preserved','Pain on passive movement','Flexor tendon function intact on testing','Extensor tendon function intact on testing','Tendon deficit on testing','Grip reduced'],
  'Kanavel signs / affected digit': ['Fusiform digit swelling','Digit held in flexion','Tenderness along flexor sheath','Pain on passive finger extension'],
  'Hand circulation / sensation / motor': ['Digits warm','Digital capillary refill under 2 seconds','Delayed digital capillary refill','Pale digits','Cyanotic digits','Cold digits','Radial pulse palpable','Ulnar pulse palpable','Sensation intact in tested distributions','Sensory deficit','Motor function intact on testing','Motor deficit'],
  'Hand swelling / proximal extension': ['Wrist involvement','Forearm involvement','Lymphangitic streaking','Regional lymphadenopathy']
}, ['Musculoskeletal','Distal neurovascular'],
'Compare both hands and record side, site and affected digits. Ask about tooth contact with knuckle wounds. Record individual Kanavel signs when assessed; suspected flexor sheath infection requires urgent surgical assessment. Escalate impaired perfusion, new neurological deficit, tense swelling, disproportionate pain or rapidly progressive infection. Unselected examination findings are omitted.');

addBedsideChecklist('Foreign body', [
  ['Site', 'The foreign body is reported in {v}', ['The ear','The nose','The throat','The airway (inhaled)','The oesophagus or stomach (swallowed)','The eye','Skin or soft tissue','The rectum','The vagina','The urethra'], true],
  ['Side', 'It is on {v}', ['The right side','The left side','Both sides']],
  ['Object / material / size / number', 'The object is described as {v}'],
  ['Object type', 'The object is reported to be {v}', ['a button battery','a single magnet','Multiple magnets','a magnet with another metal object','a sharp object','a long object','a coin','a food bolus','a fish or chicken bone','Organic matter such as a seed, bean or wood','an insect','a bead or toy part','Glass','Metal','a drug packet','Unknown'], true],
  ['Time of event / how identified', 'Timing and how it was identified: {v}'],
  ['Circumstances', 'The circumstances are described as {v}', ['Accidental','Inserted by the patient','Inserted by another person','Occupational — grinding, hammering or drilling','While eating','Unwitnessed and suspected','Uncertain']],
  ['Choking episode at onset', 'Regarding choking at onset, {v}', ['a choking or coughing episode was witnessed','No choking episode was reported','It is uncertain whether a choking episode occurred']],
  ['Removal attempts / by whom / method / result', 'Removal attempts before arrival: {v}'],
  ['Last oral intake / time', 'The last oral intake was {v}'],
  ['Previous episodes / oesophageal or bowel disease / surgery / contact lens wear', 'Relevant background includes {v}'],
  ['Tetanus status / allergies / anticoagulants', 'Tetanus status, allergies and anticoagulants: {v}'],
  ['Child or vulnerable adult: supervision / safeguarding concerns', 'Supervision and safeguarding: {v}']
], ['Pain','Bleeding','Discharge','Offensive odour','Fever','Choking or gagging','Cough','Wheeze','Noisy breathing','Dyspnoea','Voice change','Drooling','Difficulty swallowing','Inability to swallow saliva','Sensation of something stuck in the throat','Chest pain','Vomiting','Haematemesis','Abdominal pain','Black or bloody stool','Hearing loss','Nasal blockage','Epistaxis','Eye redness','Eye watering','Photophobia','Reduced vision','Numbness or tingling','Reduced movement','Urinary symptoms'], {
  'Airway / breathing / voice / secretions': ['Speaking clearly','Stridor','Wheeze','Increased work of breathing','Reduced air entry — right','Reduced air entry — left','Hoarse voice','Drooling','Unable to swallow saliva'],
  'Foreign body site / side / visibility / description': ['Foreign body visible','Foreign body not visible','Foreign body palpable','Foreign body protruding'],
  'Ear / nose findings / side': ['Ear canal swelling','Ear canal bleeding','Ear canal discharge','Tympanic membrane intact','Tympanic membrane perforated','Tympanic membrane not visualised','Unilateral nasal discharge','Offensive nasal discharge','Nasal mucosal bleeding','Nasal septal injury'],
  'Oropharynx / neck findings': ['Foreign body seen in oropharynx','Pharyngeal abrasion','Neck swelling','Neck tenderness','Subcutaneous emphysema'],
  'Eye findings / visual acuity each eye / fluorescein': ['Conjunctival injection','Corneal foreign body','Subtarsal foreign body on lid eversion','Fluorescein uptake','Rust ring','Irregular pupil','Hyphaema','Seidel test positive','Seidel test negative'],
  'Wound / soft tissue / distal neurovascular findings': ['Puncture wound','Laceration','Swelling','Erythema','Wound discharge','Tenderness','Distal sensation intact','Distal sensation reduced','Distal pulse palpable','Distal pulse not palpable','Tendon function intact on testing','Tendon deficit on testing'],
  'Abdominal findings for swallowed or rectal objects': ['Abdominal tenderness','Guarding','Rigidity','Distension'],
  'Anogenital examination if indicated, consent/chaperone': [],
  'Metal detector / imaging result if performed': []
}, ['ENT','Respiratory','Abdomen','Distal neurovascular'],
'Assess airway and breathing first: stridor, respiratory distress, drooling or inability to swallow saliva needs immediate senior and airway assessment. Treat a button battery in the ear, nose or oesophagus, and multiple magnets or a magnet with another metal object, as time-critical even without symptoms. A normal X-ray does not exclude an inhaled or radiolucent object such as plastic, wood, glass, bone or food. Avoid irrigation for button batteries, organic matter or a possible tympanic membrane perforation. After a high-velocity mechanism suspect a penetrating eye injury and avoid pressure on the globe. Consider safeguarding in children and vulnerable adults, and obtain consent and a chaperone for intimate examination. Follow local guidelines.');
examinationOpposites.push(['Foreign body visible','Foreign body not visible'],['Tympanic membrane intact','Tympanic membrane perforated','Tympanic membrane not visualised'],['Seidel test positive','Seidel test negative'],['Distal sensation intact','Distal sensation reduced'],['Distal pulse palpable','Distal pulse not palpable']);

addBedsideChecklist('Anaphylaxis', [
  ['Suspected trigger', 'The suspected trigger is {v}', ['Food','a medication','an insect sting','Latex','Contrast medium','Exercise','Unknown'], true],
  ['Trigger details / dose / route', 'Trigger details: {v}'],
  ['Time of exposure / time of first symptom', 'The timing of exposure and first symptoms was {v}'],
  ['Speed of progression', 'Symptoms progressed {v}', ['Within minutes','Over about an hour','Over several hours']],
  ['Adrenaline before arrival: dose / route / time / number of doses', 'Adrenaline before arrival: {v}'],
  ['Other treatment before arrival and response', 'Other treatment before arrival and response: {v}'],
  ['Previous anaphylaxis / known allergies / auto-injector carried', 'Allergy history: {v}'],
  ['Asthma / cardiac disease / mastocytosis', 'Relevant medical history includes {v}'],
  ['Beta-blocker / ACE inhibitor use', 'Beta-blocker or ACE inhibitor use: {v}'],
  ['Cofactors: alcohol / exercise / NSAID / intercurrent illness', 'Possible cofactors include {v}'],
  ['Pregnancy status', 'Pregnancy status: {v}']
], ['Generalised itching','Hives','Flushing','Lip or tongue swelling','Facial swelling','Throat tightness','Hoarse voice','Difficulty swallowing','Dyspnoea','Wheeze','Cough','Chest tightness','Dizziness','Syncope','Palpitations','Abdominal pain','Vomiting','Diarrhoea','Sense of impending doom','Incontinence'], {
  'Airway / lips / tongue / voice': ['Airway patent','Stridor','Hoarse voice','Lip swelling','Tongue swelling','Uvular swelling','Drooling'],
  'Breathing / air entry / wheeze': ['Speaking full sentences','Unable to complete sentences','Increased work of breathing','Wheeze','Reduced air entry','Cyanosis'],
  'Circulation / perfusion / capillary refill': ['Peripheries warm','Cool peripheries','Delayed capillary refill','Weak pulse','Flushed'],
  'Conscious level': ['Alert','Confused','Drowsy','Unresponsive'],
  'Skin and mucosa / extent': ['Urticaria','Angioedema','Generalised erythema','No skin changes seen'],
  'Adrenaline in department: dose / route / site / times / response': [],
  'Serial observations / reassessment times': [],
  'Mast cell tryptase sample times if taken': []
}, ['Respiratory','Cardiovascular','ENT','Legs / skin','Abdomen'],
'Do not delay treatment to complete this history. Anaphylaxis is a clinical diagnosis: sudden airway, breathing or circulation problems, usually with skin or mucosal changes, but skin signs can be absent. Record the time of onset and the time, dose, route and response for every adrenaline dose. Keep a patient with circulatory compromise lying flat; sitting or standing up suddenly can precipitate collapse. Symptoms can recur after apparent recovery, so document the observation period and the discharge advice given. Follow local guidelines.');

addBedsideChecklist('Itching', [
  ['Distribution', 'The itching is {v}', ['Generalised','Localised']],
  ['Sites affected', 'It affects {v}'],
  ['Onset / duration / course', 'Onset and course: {v}'],
  ['Timing', 'It is {v}', ['Worse at night','Worse after bathing','Worse with heat or sweating','Constant','Intermittent'], true],
  ['Rash in relation to scratching', 'Regarding rash, {v}', ['a rash appeared before the itching','a rash appeared only after scratching','No rash has been noticed']],
  ['Household or close contacts', 'Regarding contacts, {v}', ['Contacts are also itching','No contacts are itching','It is not known whether contacts are itching']],
  ['New exposures', 'Recent exposures include {v}', ['a new medication','a new soap or detergent','a new cosmetic','a new food','Plants','Animals','Insect bites','Recent travel','an occupational exposure'], true],
  ['Medication history including opioids and recent changes', 'Medication history: {v}'],
  ['Skin disease / atopy / allergies', 'Relevant skin and allergy history includes {v}'],
  ['Liver / kidney / thyroid / diabetes / blood disorder / HIV', 'Relevant medical history includes {v}'],
  ['Pregnancy status / gestation', 'Pregnancy status: {v}'],
  ['Treatment tried and response', 'Treatment tried and response: {v}'],
  ['Effect on sleep and daily activity', 'Effect on sleep and daily activity: {v}']
], ['Rash','Hives','Lip or tongue swelling','Dyspnoea','Wheeze','Dry skin','Itching between the fingers','Genital itching','Anal itching','Scalp itching','Itching of the palms and soles','Skin pain or blistering','Jaundice','Dark urine','Pale stools','Fever','Night sweats','Weight loss','Fatigue','Excessive thirst or urination'], {
  'Skin distribution / primary lesions': ['No primary rash seen','Urticaria','Eczematous patches','Papules','Vesicles','Scaling','Dry skin','Dermographism'],
  'Scratch marks / secondary skin changes': ['Excoriations','Lichenification','Crusting','Signs of secondary infection'],
  'Finger webs / wrists / other sites examined': ['Burrows','Nodules','Lice or nits seen'],
  'Sclerae / lips / tongue': ['Jaundice','Pallor','Lip swelling','Tongue swelling'],
  'Lymph nodes / liver / spleen': ['Lymphadenopathy','Hepatomegaly','Splenomegaly'],
  'Genital skin if examined, consent/chaperone': [],
  'Other relevant findings in itching': []
}, ['Legs / skin','Abdomen','ENT'],
'Check first for lip or tongue swelling, wheeze or hypotension: itching with these features may be anaphylaxis. Itching that is worse at night or shared by household contacts suggests an infestation such as scabies; examine the finger webs and wrists. Generalised itching without a primary rash can reflect liver, kidney, thyroid or blood disease, a medication, or pregnancy. Itching of the palms and soles in pregnancy needs obstetric review. Follow local guidelines.');

addBedsideChecklist('Pain and aches', [
  ['Distribution', 'The pain is {v}', ['Generalised','Localised to one region','In several separate regions']],
  ['Sites affected', 'It affects {v}'],
  ['Type of pain', 'It is described as {v}', ['Muscle pain','Joint pain','Bone pain','Back pain','Burning or shooting pain'], true],
  ['Onset / duration / course', 'Onset and course: {v}'],
  ['Severity /10', 'Pain severity out of 10: {v}'],
  ['Pattern', 'The pattern is {v}', ['Worse in the morning','Morning stiffness lasting over 30 minutes','Worse with activity','Worse at rest','Worse at night','Constant','Intermittent'], true],
  ['Preceding illness / sick contacts / mosquito exposure / travel', 'Recent illness and exposures include {v}'],
  ['Recent exertion / injury / new exercise', 'Recent exertion or injury: {v}'],
  ['Medication: statins / new drugs / steroids', 'Medication history: {v}'],
  ['Sickle cell disease: usual crisis pattern / usual analgesia', 'Sickle cell history: {v}'],
  ['Joint / thyroid / diabetes / cancer / HIV history', 'Relevant medical history includes {v}'],
  ['Analgesia taken: drug / dose / time / response', 'Analgesia taken and response: {v}'],
  ['Effect on walking / work / sleep', 'Effect on walking, work and sleep: {v}'],
  ['Mood / stressors', 'Mood and stressors: {v}']
], ['Fever','Rigors','Headache','Pain behind the eyes','Rash','Sore throat','Cough','Joint swelling','Joint stiffness','Muscle weakness','Muscle tenderness','Dark urine','Reduced urine output','Numbness or tingling','Bladder or bowel disturbance','Chest pain','Dyspnoea','Bleeding or bruising','Weight loss','Night sweats','Fatigue','Low mood','Jaw pain on chewing','Scalp tenderness','Visual disturbance'], {
  'Painful regions / tenderness / swelling': ['Muscle tenderness','Joint tenderness','Joint swelling','Joint warmth','Bony tenderness','Spinal tenderness','No focal tenderness found'],
  'Joints examined / range of movement': ['Full range of movement','Restricted range of movement','Joint effusion','Joint erythema'],
  'Muscle power / reflexes / sensation': ['Power normal in tested groups','Proximal weakness','Distal weakness','Reduced sensation','Reflexes reduced'],
  'Skin / rash / bruising / petechiae': ['Rash','Petechiae','Bruising','Pallor','Jaundice'],
  'Hydration / urine colour': ['Dry mucous membranes','Dark urine observed'],
  'Lymph nodes / abdomen in body pain': ['Lymphadenopathy','Hepatomegaly','Splenomegaly','Abdominal tenderness'],
  'Pain score / time / reassessment after analgesia': []
}, ['Musculoskeletal','Neurological','Legs / skin','Abdomen'],
'Look for causes that need urgent treatment: fever with rash, bleeding or pain behind the eyes; dark urine or marked muscle tenderness after exertion or a new medicine; a hot swollen joint; new weakness, numbness or bladder or bowel disturbance; and, in older adults, new headache, jaw pain on chewing or visual symptoms. In sickle cell disease, compare with the usual crisis and look for chest signs, fever and neurological change. Record a pain score and reassess after analgesia. Follow local guidelines.');
examinationOpposites.push(['Speaking full sentences','Unable to complete sentences'],['Peripheries warm','Cool peripheries'],['Full range of movement','Restricted range of movement']);

addBedsideChecklist('Unwitnessed fall', [
  ['Found by / time found / last seen well', 'The patient was found {v}'],
  ['Where found / position', 'Where found and position: {v}'],
  ['Estimated time on the floor', 'The estimated time on the floor is {v}', ['Less than 1 hour','1 to 4 hours','More than 4 hours','Unknown']],
  ['Getting up after the fall', 'After the fall, the patient {v}', ['Got up unaided','Needed help to get up','Was unable to get up']],
  ['Patient recall', 'The patient {v}', ['Recalls the fall clearly','Has partial recall of the fall','Has no recall of the fall']],
  ['What the patient remembers before the fall', 'Before the fall, the patient reports {v}'],
  ['Suspected mechanism', 'The suspected mechanism is {v}', ['a trip or slip','Legs giving way','Dizziness on standing','a blackout','a possible seizure','Unknown'], true],
  ['Collateral source / contact', 'Collateral history was obtained from {v}'],
  ['Baseline mobility / aids / cognition / function', 'Baseline mobility, cognition and function: {v}'],
  ['Previous falls in the last 12 months', 'Previous falls in the last 12 months: {v}'],
  ['Anticoagulant / antiplatelet and last dose', 'Anticoagulant or antiplatelet and last dose: {v}'],
  ['Medication: sedatives / antihypertensives / diabetic drugs / recent changes', 'Medication history: {v}'],
  ['Alcohol / substance use', 'Alcohol or substance use: {v}'],
  ['Recent illness / food and fluid intake', 'Recent illness and intake: {v}'],
  ['Lives with / carers / home safety / safeguarding concerns', 'Home circumstances and safeguarding: {v}']
], ['Head strike','Loss of consciousness','Amnesia for the event','Headache','Vomiting','Neck pain','Back pain','Hip or groin pain','Chest pain','Palpitations','Dyspnoea','Dizziness before the fall','Limb weakness','Numbness or tingling','Speech disturbance','Visual disturbance','Confusion','Jerking movements','Tongue biting','Incontinence','Fever','Urinary symptoms','Abdominal pain','Inability to weight-bear'], {
  'Conscious level / orientation': ['Alert','Orientated','Confused','Drowsy','Unresponsive'],
  'GCS components / pupils / capillary glucose': [],
  'Head / face / scalp findings': ['No external head injury seen','Scalp haematoma','Scalp laceration','Facial bruising','Periorbital bruising','Bruising behind the ear','Blood or fluid from ear or nose'],
  'Neck / spine findings after fall': ['No midline cervical tenderness','Midline cervical tenderness','Thoracic spine tenderness','Lumbar spine tenderness','Neck movement not tested'],
  'Chest wall / abdomen / pelvis / bladder': ['Chest wall tenderness','Abdominal tenderness','Pelvic tenderness','Palpable bladder','Bruising'],
  'Hips / limbs / weight-bearing': ['Leg shortened and externally rotated','Hip tenderness','Pain on hip movement','Wrist tenderness or deformity','Shoulder tenderness','Able to weight-bear','Unable to weight-bear'],
  'Neurological findings after fall': ['Limb power symmetrical','Focal limb weakness','Facial asymmetry','Speech disturbance','Sensation intact in tested areas'],
  'Pulse rhythm / heart sounds after fall': ['Pulse regular','Pulse irregular','Murmur heard'],
  'Postural BP if safe': [],
  'Skin / pressure areas / warmth': ['Pressure area redness','Skin tears','Bruises of different ages','Cold to touch'],
  'ECG / other bedside tests': [],
  'Gait / mobility if safe to assess': ['Walks unaided','Walks with usual aid','Unsteady gait','Not safe to mobilise']
}, ['Neurological','Cardiovascular','Respiratory','Abdomen','Musculoskeletal'],
'Treat an unwitnessed fall as a possible head injury and a possible collapse until shown otherwise. The patient\'s account may be unreliable, so seek a collateral history and compare with baseline cognition and mobility. Ask about anticoagulants early and examine the whole patient, including neck, spine, hips, pelvis and skin. More than an hour on the floor raises the risk of hypothermia, dehydration, pressure injury, pneumonia and muscle breakdown. Consider why the patient fell, not only what was injured: cardiac, neurological, infective, metabolic, medication and alcohol causes. Consider safeguarding where the account, injuries or home circumstances raise concern. Follow local guidelines.');

addBedsideChecklist('Surgical site infection', [
  ['Operation / date / hospital', 'The operation was {v}'],
  ['Time since operation', 'It is now {v} since the operation'],
  ['Urgency', 'It was an {v} procedure', ['Elective','Emergency']],
  ['Implant / drain / stoma', 'The procedure involved {v}', ['a prosthetic joint','Mesh','Metalwork','a vascular graft','a drain','a stoma','No implant or drain'], true],
  ['Wound closure', 'The wound closure is recorded as {v}', ['Sutures','Staples','Glue','Left open','a negative-pressure dressing']],
  ['Onset of wound symptoms / progression', 'Wound symptoms began {v}'],
  ['Discharge reported', 'Wound discharge is described as {v}', ['Serous','Bloodstained','Purulent','Offensive','Faeculent or bile-stained'], true],
  ['Wound pain: change / severity', 'Wound pain: {v}'],
  ['Post-operative course / complications / discharge date', 'Post-operative course: {v}'],
  ['Antibiotics since surgery: drug / duration / adherence', 'Antibiotics since surgery: {v}'],
  ['Wound care / dressings / who changes them', 'Wound care: {v}'],
  ['Previous wound infection / resistant organisms', 'Previous wound infection or resistant organisms: {v}'],
  ['Diabetes / steroids / immunosuppression / smoking', 'Risk factors for poor healing include {v}'],
  ['Anticoagulants / allergies', 'Anticoagulants and allergies: {v}'],
  ['Surgical follow-up / contact with operating team', 'Surgical follow-up: {v}'],
  ['Last oral intake / time', 'The last oral intake was {v}']
], ['Fever','Rigors','Increasing wound pain','Spreading redness','Wound swelling','Wound discharge','Offensive odour','Wound opening','Bleeding from the wound','Malaise','Nausea or vomiting','Abdominal pain','Abdominal distension','Not passing stool or flatus','Diarrhoea','Dysuria','Cough','Dyspnoea','Chest pain','Calf pain or swelling','Reduced oral intake','Confusion'], {
  'Wound site / length / appearance': ['Clean and dry','Erythema','Swelling','Warmth','Induration','Wound edges gaping','Skin necrosis','Blistering','Sutures or staples in place'],
  'Extent of redness / margin marked / measurements': [],
  'Wound discharge on examination': ['No discharge seen','Serous discharge','Bloodstained discharge','Purulent discharge','Offensive odour','Faeculent discharge'],
  'Wound palpation': ['Tenderness','Fluctuance','Crepitus','Pain out of proportion to appearance'],
  'Wound depth / dehiscence': ['Superficial separation','Deep dehiscence','Fascia visible','Bowel or implant visible'],
  'Regional lymph nodes / lymphangitis': ['Tender regional lymph nodes','Lymphangitis'],
  'Abdomen after surgery': ['Soft','Tenderness away from the wound','Guarding','Distension','Bowel sounds present','Bowel sounds absent'],
  'Limb beyond the wound / joint movement': ['Distal pulses palpable','Distal sensation intact','Joint effusion','Painful joint movement'],
  'Drain / stoma / device findings': [],
  'Calves / chest after surgery': ['Calf swelling','Calf tenderness','Reduced air entry','Crackles'],
  'Swab / margin marking / photograph': ['Wound swab taken','Margin marked','Photograph taken with consent']
}, ['Abdomen','Respiratory','Cardiovascular','Legs / skin','Distal neurovascular'],
'Look first for sepsis: fever, fast heart rate, low blood pressure, confusion or a rising respiratory rate. Pain out of proportion, rapidly spreading redness, skin necrosis, blistering or crepitus suggest a deep or necrotising infection and need immediate senior surgical review. Bowel content in the discharge, a deep gaping wound or a visible implant also need urgent surgical review. Mark and measure the margin of redness and record the time. Discuss infection around an implant, graft or prosthetic joint with the operating team. Remember other causes of fever after surgery: chest, urine, line sites and the calves. Follow local guidelines.');
examinationOpposites.push(['Able to weight-bear','Unable to weight-bear'],['Pulse regular','Pulse irregular'],['No midline cervical tenderness','Midline cervical tenderness'],['Bowel sounds present','Bowel sounds absent']);

addBedsideChecklist('UTI / Dysuria', [
  ['Onset / duration / course', 'Onset and course: {v}'],
  ['Relevant factors', 'Relevant factors include {v}', ['Pregnant','Possibly pregnant','Urinary catheter in place','Recurrent UTI','Known urinary tract abnormality','Kidney stones','Diabetes','Immunosuppressed','Recent urinary procedure or catheter change','Lives in a care home'], true],
  ['Catheter: type / reason / date of last change', 'Catheter details: {v}'],
  ['LMP / pregnancy test', 'LMP and pregnancy test: {v}'],
  ['Sexual history / new partner / partner symptoms', 'Sexual history: {v}'],
  ['Previous UTIs / previous urine culture results / resistant organisms', 'Previous UTIs and culture results: {v}'],
  ['Antibiotics in the last 3 months / current antibiotic', 'Recent or current antibiotics: {v}'],
  ['Treatment tried and response', 'Treatment tried and response: {v}'],
  ['Fluid intake / urine output', 'Fluid intake and urine output: {v}'],
  ['Older adult: baseline cognition and function', 'Baseline cognition and function: {v}'],
  ['Child: feeding / wet nappies / bowel habit / previous UTI', 'Child: feeding, wet nappies, bowel habit and previous UTI: {v}'],
  ['Allergies / kidney function', 'Allergies and kidney function: {v}']
], ['Dysuria','Frequency','Urgency','New nocturia','Suprapubic pain','Cloudy urine','Offensive urine','Visible blood in urine','New or worse incontinence','Difficulty passing urine','Unable to pass urine','Fever','Rigors','Loin pain','Nausea','Vomiting','Unable to keep fluids down','New confusion','Vaginal discharge','Penile discharge','Genital itching or soreness','Genital ulcers','Testicular pain or swelling','Perineal or rectal pain','Pain on ejaculation','Back pain'], {
  'Urine dipstick / pregnancy test / samples sent': ['Leucocytes positive','Nitrites positive','Blood positive','Protein positive','Glucose positive','Ketones positive','Pregnancy test positive','Pregnancy test negative','Midstream urine sent for culture','Catheter urine sent for culture'],
  'Suprapubic / lower abdominal findings': ['Soft abdomen','Suprapubic tenderness','Palpable bladder','Lower abdominal tenderness','Guarding'],
  'Renal angles': ['No renal angle tenderness','Right renal angle tenderness','Left renal angle tenderness'],
  'Bladder scan / post-void residual': [],
  'Catheter findings': ['Catheter draining','Catheter not draining','Cloudy urine in bag','Blood in bag','Meatal redness or discharge'],
  'Mental state / 4AT if older adult': [],
  'Genital or prostate examination if indicated, consent/chaperone': []
}, ['Abdomen','Respiratory','Cardiovascular','Mental status'],
'Look first for sepsis and for upper urinary tract infection: fever, rigors, loin pain, vomiting or new confusion. Treat as higher risk in pregnancy, in men, in children, and in people with a catheter, a urinary tract abnormality or immunosuppression, and send a urine culture before antibiotics in these groups. A child under 3 months with a possible UTI needs urgent paediatric review. Dysuria with vaginal or penile discharge, genital ulcers or a new sexual partner suggests a sexually transmitted infection. In adults over 65, do not rely on a urine dipstick, and look for other causes of new confusion. Retention, visible blood in the urine and recurrent infection need follow-up. Follow local guidelines.');
examinationOpposites.push(['No renal angle tenderness','Right renal angle tenderness'],['No renal angle tenderness','Left renal angle tenderness'],['Catheter draining','Catheter not draining'],['Pregnancy test positive','Pregnancy test negative']);

addBedsideChecklist('Hypoxia', [
  ['How the low SpO₂ was found / first reading / on what oxygen', 'The low oxygen saturation was first noted as follows: {v}'],
  ['Onset', 'The onset was {v}', ['Sudden','Over hours','Over days','Gradual over weeks','Unknown']],
  ['Usual SpO₂ / documented target range', 'The usual oxygen saturation or documented target range is {v}'],
  ['Oxygen or ventilation at home', 'At home, the patient uses {v}', ['No home oxygen','Long-term oxygen','Ambulatory oxygen','CPAP','Home NIV'], true],
  ['Oxygen or treatment before arrival / response', 'Oxygen or treatment before arrival and response: {v}'],
  ['Known lung or heart disease', 'Known conditions include {v}', ['COPD','Asthma','Interstitial lung disease','Bronchiectasis','Heart failure','Pulmonary hypertension','Obstructive sleep apnoea','Obesity hypoventilation','Neuromuscular disease','Sickle cell disease','None known'], true],
  ['Previous CO₂ retention / NIV / ICU admission', 'Previous CO₂ retention, NIV or ICU admission: {v}'],
  ['VTE risk factors', 'Risk factors for venous thromboembolism include {v}', ['Recent surgery','Immobility','Long-haul travel','Active cancer','Previous DVT or PE','Pregnant or postpartum','Oestrogen therapy','None identified'], true],
  ['Possible exposures', 'Possible exposures include {v}', ['Sick contacts','Smoke or fire','Fuel-burning heater, stove or generator indoors','Aspiration event','Opioids or sedatives','Recent air travel'], true],
  ['Smoking / vaping', 'Smoking and vaping history: {v}'],
  ['Baseline exercise tolerance / function', 'Baseline exercise tolerance and function: {v}'],
  ['Advance care plan / ceiling of treatment', 'Advance care plan or ceiling of treatment: {v}']
], ['Dyspnoea','Breathless at rest','Orthopnoea','Paroxysmal nocturnal dyspnoea','Cough','Sputum production','Haemoptysis','Wheeze','Fever','Rigors','Pleuritic chest pain','Central chest pain','Palpitations','Syncope','Unilateral leg swelling','Bilateral ankle swelling','New confusion','Drowsiness','Morning headache','Blue lips reported','Fatigue'], {
  'SpO₂ confirmed: probe site / waveform / on air and on oxygen': ['Good oximeter waveform','Poor or absent oximeter waveform','Probe on a warm finger','Probe on a cold finger','SpO₂ repeated on another site'],
  'Work of breathing': ['Speaking full sentences','Unable to complete sentences','Accessory muscle use','Tripod positioning','Paradoxical breathing'],
  'Colour and perfusion': ['Central cyanosis','Peripheral cyanosis','Pallor','Peripheries warm','Cool peripheries','Finger clubbing'],
  'Signs of CO₂ retention': ['Drowsy','Confused','Flapping tremor','Bounding pulse','Warm peripheries with vasodilatation'],
  'Heart failure and VTE signs': ['Raised JVP','Peripheral oedema','Unilateral calf swelling','Calf tenderness'],
  'Blood gas / ECG / chest X-ray / bedside results': []
}, ['Respiratory','Cardiovascular','Neurological'],
'Confirm the reading first: check the probe site, waveform and perfusion, and repeat on a warm finger. Pulse oximetry can overestimate saturation in people with darker skin and reads falsely normal in carbon monoxide poisoning (ask about fuel-burning heaters, stoves or generators used indoors); get a blood gas if in doubt. Usual target is SpO₂ 94–98%. Use 88–92%, or the patient\'s documented target, if they are at risk of CO₂ retention (COPD, obesity hypoventilation, neuromuscular or chest wall disease, cystic fibrosis), and check a blood gas. Look for causes that need treatment now: tension pneumothorax, PE, pulmonary oedema, pneumonia or sepsis, severe bronchospasm, aspiration, and opioid or sedative toxicity. Sources: BTS guideline for oxygen use in healthcare and emergency settings (2017); FDA safety communication on pulse oximeter accuracy (2021).');
examinationOpposites.push(['Good oximeter waveform','Poor or absent oximeter waveform'],['Probe on a warm finger','Probe on a cold finger'],['Peripheries warm','Cool peripheries']);

addBedsideChecklist('Dementia', [
  ['Who is giving the history / relationship / how well they know the patient', 'Collateral history is from {v}'],
  ['Known diagnosis', 'The dementia is described as {v}', ['Alzheimer disease','Vascular dementia','Mixed dementia','Lewy body dementia','Frontotemporal dementia','Parkinson disease dementia','Type not known','No formal diagnosis'], true],
  ['Usual baseline (memory, speech, mobility, self-care)', 'At baseline, the patient {v}'],
  ['What has changed and since when', 'The change from baseline is {v}'],
  ['Onset of the change', 'The onset was {v}', ['Over hours','Over a day or two','Over days to weeks','Gradual over months','Not clear']],
  ['Course', 'The course is {v}', ['Fluctuating through the day','Worse in the evening or at night','Steadily worse','Stable but carers cannot cope']],
  ['Behaviour reported', 'Behaviour reported includes {v}', ['Agitation','Aggression','Wandering','Calling out','Sleep disturbance','Hallucinations','Suspiciousness','Withdrawn or apathetic','Refusing care','Refusing food or fluids','None reported'], true],
  ['Function compared with usual', 'Changes in function from usual include {v}', ['Mobility worse','New falls','New incontinence','Eating or drinking less','Needs more help with self-care','No change'], true],
  ['Recent medicine changes', 'Recent medicine changes include {v}', ['New sedative or sleeping tablet','New antipsychotic','New opioid','Anticholinergic medicine','Antibiotic','Steroid','Stopped a regular medicine','None known'], true],
  ['Last bowel opening / urine output', 'The last bowel opening and urine output are reported as {v}'],
  ['Living situation and care', 'The patient lives {v}', ['Alone','With a spouse or partner','With family','In a care home','In a nursing home','With home carers'], true],
  ['Carer coping / safety concerns at home', 'Carer coping and safety at home are described as {v}'],
  ['Concerns about neglect or harm', 'Concerns about neglect or harm include {v}'],
  ['Capacity, advance care plan, power of attorney, ceiling of treatment', 'Regarding capacity and advance care planning, {v}']
], ['Fever','Cough','Breathlessness','Dysuria or new urinary smell','Urinary retention','Constipation','Vomiting','Diarrhoea','Pain','Head strike','Fall','New weakness or speech change','Seizure-like activity','Drowsiness','Reduced eating or drinking','Weight loss','Low mood','Visual hallucinations','Tremor or stiffness'], {
  '4AT / attention / orientation': ['Alert','Drowsy','Agitated','Disorientated','Orientated to person, place and time'],
  'Hydration and nutrition': ['Dry mucous membranes','Appears well nourished','Appears underweight','Unkempt or poor hygiene'],
  'Signs of an acute cause': ['Palpable bladder','Faecal loading on examination','Chest crackles','Suprapubic tenderness','Pain on movement'],
  'Injuries, skin and pressure areas': ['Bruising of differing ages','Bruises in unusual places','Scalp haematoma','Pressure area redness','Pressure ulcer','No injuries seen'],
  'Neurology': ['Inattentive','Focal weakness','New speech disturbance','Parkinsonism','Myoclonus'],
  'Bloods / urine / ECG / imaging': []
}, ['General','Neurological','Abdomen'],
'A sudden or fluctuating change from baseline is delirium until proven otherwise: screen with the 4AT and look for infection, urinary retention, constipation, pain, dehydration, new medicines (anticholinergics, sedatives, opioids), hypoglycaemia, hyponatraemia and hypercalcaemia. A fall or head strike, especially on anticoagulants, can cause a subdural haematoma with gradual confusion. Lewy body dementia is very sensitive to antipsychotics. Ask the carer what is different from usual, how they are coping, and whether there are any concerns about neglect or harm. Record capacity for the decisions being made and any advance care plan or power of attorney. Sources: NICE NG97 Dementia (2018); NICE CG103 Delirium (updated 2023); the 4AT (the4at.com).');
examinationOpposites.push(['Appears well nourished','Appears underweight']);

addBedsideChecklist('Foreign body — fish / chicken bone in throat', [
  ['What was swallowed', 'The patient reports swallowing {v}', ['A fish bone','A chicken bone','Another bone','Not sure what it was'], true],
  ['What they were eating / how it happened', 'It happened while {v}'],
  ['Time since swallowing', 'It was swallowed {v}', ['Under 6 hours ago','6 to 24 hours ago','1 to 3 days ago','More than 3 days ago']],
  ['Where the sharp feeling is', 'The foreign body sensation is felt {v}', ['High in the throat on one side','High in the throat in the middle','Low in the neck','Behind the breastbone','Cannot say where'], true],
  ['Can point to it with one finger', 'The patient {v}', ['Can point to one spot with one finger','Cannot point to one spot']],
  ['Swallowing now', 'Swallowing now: {v}', ['Eating and drinking normally','Painful swallowing','Can swallow liquids only','Unable to swallow saliva','Drooling'], true],
  ['Tried before arrival', 'Before arrival, the patient tried {v}', ['Swallowing bread, rice, ground provision or banana','Drinking water','Coughing or gagging','Making themselves vomit','Fingers in the mouth','Nothing'], true],
  ['Previous episodes / swallowing or oesophageal problems', 'Relevant history includes {v}', ['Previous bone or food stuck','Swallowing difficulty before this','Oesophageal stricture','Eosinophilic oesophagitis','Previous oesophageal or stomach surgery','Wears dentures','None known'], true],
  ['Blood thinners', 'Anticoagulant or antiplatelet use: {v}', ['Warfarin','DOAC (apixaban, rivaroxaban, dabigatran)','Aspirin','Clopidogrel','None'], true],
  ['Last ate and drank (for any procedure)', 'The patient last ate and drank at {v}']
], ['Foreign body sensation','Sharp pain on swallowing','Pain on swallowing','Difficulty swallowing','Unable to swallow saliva','Drooling','Blood in saliva','Vomiting blood','Coughing','Choking at the time','Voice change','Noisy breathing','Dyspnoea','Neck swelling','Neck pain','Chest pain','Pain between the shoulder blades','Fever','Crackling under the skin of the neck'], {
  'Airway, voice and breathing': ['Speaking in full sentences','Voice normal','Muffled or hot-potato voice','Hoarse voice','Stridor','Drooling','Pooling of saliva','Increased work of breathing'],
  'Oropharynx with good light and a tongue depressor (tonsils, base of tongue)': ['Bone seen in the tonsil','Bone seen at the base of the tongue','Bone seen on the posterior pharyngeal wall','No foreign body seen','Mucosal scratch or abrasion seen','Blood in the oropharynx','Bone removed with forceps'],
  'Neck': ['Neck soft and non-tender','Tender on one side of the neck','Pain on moving the larynx side to side','Neck swelling','Neck erythema','Subcutaneous emphysema in the neck','Cervical lymphadenopathy'],
  'Chest and abdomen (perforation signs)': ['Chest clear','Subcutaneous emphysema of the chest','Epigastric tenderness','Abdomen soft and non-tender'],
  'Indirect laryngoscopy / flexible nasendoscopy (vallecula, piriform fossae)': ['Bone seen in the vallecula','Bone seen in a piriform fossa','Pooling of saliva in a piriform fossa','No foreign body seen','Not done'],
  'Lateral soft-tissue neck X-ray / chest X-ray / CT neck and chest': []
}, ['ENT','Respiratory','Abdomen'],
'Most fish bones lodge where they can be seen or reached: the tonsils, base of the tongue, vallecula and piriform fossae. Look with a good light and a tongue depressor, then indirect laryngoscopy or flexible nasendoscopy (ENT) if nothing is seen. A scratch can leave a foreign body sensation for hours after the bone has passed, so a feeling that improves, normal swallowing and a normal examination are reassuring; one-finger localisation above the cricoid makes a retained bone more likely. Many fish bones do not show on a plain X-ray, and a negative lateral neck film does not exclude one; CT is the most sensitive test and is advised when perforation or another complication is suspected. Do not request a barium swallow. Red flags: drooling or inability to swallow saliva, stridor or voice change, neck swelling, subcutaneous emphysema, fever, chest or back pain, or blood (perforation, deep neck abscess, mediastinitis). ESGE advises emergency endoscopy (ideally within 2 hours, at most 6) for a sharp object in the oesophagus or complete obstruction. Sources: ESGE guideline on removal of upper GI foreign bodies in adults (Birk et al., Endoscopy 2016); Becq et al., Foreign body ingestion: dos and don\'ts (Frontline Gastroenterology 2021).');
examinationOpposites.push(['Voice normal','Muffled or hot-potato voice'],['Neck soft and non-tender','Tender on one side of the neck'],['Bone seen in the tonsil','No foreign body seen'],['Bone seen at the base of the tongue','No foreign body seen'],['Bone seen in the vallecula','No foreign body seen'],['Chest clear','Subcutaneous emphysema of the chest']);

addBedsideChecklist('Chemical injury to the eye', [
  ['Chemical involved', 'The chemical involved was {v}', ['Alkali (bleach, lye, cement, lime, oven or drain cleaner, ammonia)','Acid (battery acid, toilet bowl cleaner, vinegar)','Solvent, fuel or alcohol','Detergent or soap','Pepper spray or tear gas','Unknown'], true],
  ['Product name / container brought', 'The product was {v}'],
  ['Eye(s) affected', 'It affected the {v}', ['Right eye','Left eye','Both eyes']],
  ['How it happened', 'It happened {v}', ['At work','At home','From an accidental splash','From a spray','During an assault'], true],
  ['Time since exposure', 'The exposure was {v}', ['Under 1 hour ago','1 to 6 hours ago','6 to 24 hours ago','More than 24 hours ago']],
  ['First aid before arrival', 'First aid before arrival: {v}', ['Irrigated with tap water for 15 minutes or more','Irrigated with tap water for under 15 minutes','Rinsed with bottled water or saline','No irrigation'], true],
  ['Contact lenses', 'Contact lenses: {v}', ['Wearing contact lenses, removed','Wearing contact lenses, still in','No contact lenses']],
  ['Other exposure', 'Other exposure: {v}', ['Skin burns to the face','Inhaled the chemical','Swallowed the chemical','None'], true],
  ['Previous eye problems', 'Eye history: {v}', ['Wears glasses','Previous eye surgery','Glaucoma','None known'], true]
], ['Eye pain','Burning','Watering','Redness','Blurred vision','Reduced vision','Light sensitivity','Foreign body sensation','Unable to open the eye','Eyelid swelling','Facial burns','Cough','Breathing difficulty','Headache','Nausea'], {
  'pH of each eye (before and after irrigation)': ['pH 7.0 to 7.5 in both eyes','pH abnormal before irrigation','pH neutral 5 minutes after irrigation','pH rechecked 30 minutes later and stable','pH still abnormal; irrigation continued'],
  'Irrigation in the ED': ['Topical anaesthetic drops given','Irrigated with normal saline 1 litre','Irrigated with normal saline 2 litres or more','Lids everted and fornices swept','Particles removed'],
  'Visual acuity, each eye': ['Visual acuity recorded each eye','Visual acuity reduced','Counting fingers or worse'],
  'Lids, conjunctiva and limbus': ['Lid burns','Conjunctival injection','Chemosis','Limbal ischaemia (white limbus)','No limbal ischaemia','White, quiet eye despite the history'],
  'Cornea with fluorescein': ['Cornea clear','No fluorescein uptake','Punctate staining','Corneal epithelial defect','Total corneal epithelial loss','Corneal haze','Iris details not visible'],
  'Pupils and anterior chamber': ['Pupils equal and reactive','Irregular pupil','Anterior chamber quiet','Anterior chamber cells or flare'],
  'Ophthalmology review / referral': []
}, ['General'],
'Irrigate first, before the full history and examination, unless an open globe is suspected: topical anaesthetic, then normal saline (Hartmann\'s or tap water if that is all there is) through a giving set, at least 1 to 2 litres over 20 minutes, with the lids everted and the fornices swept for particles such as lime or cement. Check the pH 5 minutes after stopping and carry on until it is about 7.0 to 7.5 or matches the other eye; recheck 20 to 30 minutes later. Alkalis penetrate deeper than acids. A white, quiet eye after a chemical splash can mean severe limbal ischaemia. Record visual acuity, fluorescein staining of the cornea and conjunctiva, and limbal ischaemia (Roper-Hall or Dua grading). Keep a low threshold for ophthalmology referral, as the severity is easy to underestimate; refer urgently for limbal ischaemia, an epithelial defect, corneal haze, reduced acuity or an alkali injury. Sources: Royal College of Ophthalmologists FOCUS (April 2018); NHS Highland chemical injury guideline (2023); EyeWiki, Chemical injury of the conjunctiva and cornea.');
examinationOpposites.push(['Cornea clear','Corneal haze'],['No fluorescein uptake','Corneal epithelial defect'],['No limbal ischaemia','Limbal ischaemia (white limbus)'],['pH 7.0 to 7.5 in both eyes','pH still abnormal; irrigation continued'],['Anterior chamber quiet','Anterior chamber cells or flare']);

// Explicit system assignment preserves mixed examination prompts and their context.
const complaintExamSystems = {
'Asthma':['Respiratory','Respiratory','Respiratory'],
'Chest pain':['Cardiovascular','Respiratory','Cardiovascular / chest wall / legs'],
'Syncope':['Cardiovascular','Neurological','Cardiovascular','Injuries'],
'Suspected stroke':['Neurological','Neurological','Neurological','Neurological'],
'Fall from height':['Primary survey','Head / spine / neurology','Chest / abdomen / pelvis','Musculoskeletal'],
'Motor vehicle / motorbike collision':['Primary survey','Head / spine / neurology','Chest / abdomen / pelvis','Musculoskeletal'],
'Fracture':['Musculoskeletal','Musculoskeletal','Musculoskeletal','Distal neurovascular','Distal neurovascular','Distal neurovascular','Distal neurovascular'],
'Headache':['Neurological','Eyes','Neurological','Eyes','Neurological / skin / temporal arteries'],
'PV Bleeding':['Abdomen','Speculum','Bimanual pelvic','Obstetric assessment'],
'PR Bleeding':['Abdomen','Anorectal','Anorectal','Abdomen'],
'Haematuria':['Urinary system','Urinary system','Male genitourinary'],
'Cough / Cold / Flu':['Respiratory','ENT','ENT'],
'PV Discharge':['Abdomen','External female genital','Speculum','Bimanual pelvic'],
'Penile Discharge':['Male genitourinary','Male genitourinary','Skin / lymph nodes / joints'],
'Leg swelling':['Legs / skin','Legs / skin','Distal neurovascular','Cardiorespiratory','Abdomen'],
'Acute abdomen — atraumatic':['Abdomen','Abdomen','Abdomen','Pelvic / genital / rectal assessment','Cardiorespiratory'],
'Acute abdomen — traumatic':['Primary survey','Abdomen','Abdomen','Chest / pelvis / perineum','Abdomen'],
'Upper GI bleed':['Primary survey','Abdomen','Abdomen','Anorectal'],
'Vomiting & diarrhoea':['General','Abdomen','Neurological'],
'Decreased responsiveness — elderly':['Neurological','Neurological','Cardiorespiratory','Abdomen','Legs / skin','Mental status'],
'Seizure':['Neurological','Neurological','Injuries','Infection assessment','Cardiorespiratory','General','Obstetric assessment'],
'Fever':['General','Neurological','General','Legs / skin','ENT','Respiratory','Cardiovascular','Abdomen','Neurological','Musculoskeletal','Paediatric assessment'],
'Rash':['Legs / skin','Legs / skin','Legs / skin','Legs / skin','Mucosal examination','Legs / skin','General'],
'Constipation':['Abdomen','Abdomen','Anorectal','Anorectal','Neurological','Paediatric assessment'],
'Toxic ingestion':['Neurological','Respiratory','Cardiovascular','Legs / skin','Neurological','Investigations','Abdomen'],
'Behavioural change':['Mental status','Mental status','Mental status','Mental status','Mental status','Neurological','General','Mental status'],
'DKA':['Neurological','General','Investigations','Investigations','Investigations','Respiratory','Cardiovascular','Abdomen','Infection assessment','Paediatric assessment'],
'SOB / Shortness of breath':['Respiratory','Respiratory','Respiratory','Respiratory','Cardiovascular','Legs / skin','Legs / skin','Respiratory','Paediatric assessment'],
'Diabetic foot':['Foot','Foot','Foot','Foot','Distal neurovascular','Distal neurovascular','Investigations','Foot'],
'Hernia':['Groins','Groins','Groins','Abdomen','Groins','Male genitourinary'],
'Suspected DVT':['Legs / skin','Legs / skin','Legs / skin','Legs / skin','Cardiorespiratory','Clinical assessment'],
'Sexual assault':['Consent / examination record','Injuries','Head / mouth / neck','Chest / abdomen / limbs','Neurological','Consented intimate examination','Consented intimate examination','Consented intimate examination','Consent / examination record','Consent / examination record'],
'Physical assault':['Primary survey','Injuries','Head / face / eyes / mouth','Neck / airway','Chest / abdomen / back','Musculoskeletal','Neurological','Injuries','Consent / examination record'],
'Dizziness':['Cardiovascular','Investigations','Neurological','Neurological','Neurological'],
'Difficulty swallowing':['ENT','ENT','Swallowing assessment'],
'Breast lump':['Breast examination','Breast examination','Breast examination','Breast examination'],
'Acute confusional state':['Investigations','Mental status','Mental status','General'],
'Hand swelling':['Musculoskeletal','Musculoskeletal','Musculoskeletal','Musculoskeletal','Distal neurovascular','Musculoskeletal'],
'Foreign body':['Primary survey','Foreign body','ENT','ENT','Eyes','Wound / soft tissue','Abdomen','Anogenital assessment','Investigations'],
'Anaphylaxis':['Primary survey','Primary survey','Primary survey','Neurological','Legs / skin','Treatment record','Treatment record','Investigations'],
'Itching':['Legs / skin','Legs / skin','Legs / skin','General','Abdomen','Genital skin','General'],
'Pain and aches':['Musculoskeletal','Musculoskeletal','Neurological','Legs / skin','General','Abdomen','General'],
'Unwitnessed fall':['Neurological','Neurological','Head / neck / spine','Head / neck / spine','Chest / abdomen / pelvis','Musculoskeletal','Neurological','Cardiovascular','Cardiovascular','Legs / skin','Investigations','Musculoskeletal'],
'Surgical site infection':['Wound','Wound','Wound','Wound','Wound','Wound','Abdomen','Distal neurovascular','Wound','Respiratory','Investigations'],
'UTI / Dysuria':['Investigations','Abdomen','Urinary system','Investigations','Urinary system','Neurological','Genital skin'],
'Hypoxia':['Respiratory','Respiratory','General','Neurological','Cardiovascular','Investigations'],
'Dementia':['Neurological','General','General','General','Neurological','Investigations'],
'Foreign body — fish / chicken bone in throat':['Primary survey','ENT','ENT','Respiratory','ENT','Investigations'],
'Chemical injury to the eye':['Eyes','Eyes','Eyes','Eyes','Eyes','Eyes','Investigations']
};
const examSystemTitles={
General:'General appearance and observations',Respiratory:'Respiratory system',Cardiovascular:'Cardiovascular system',
Abdomen:'Abdominal examination',Neurological:'Neurological examination',Musculoskeletal:'Musculoskeletal examination',
'Distal neurovascular':'Peripheral neurovascular examination','Mental status':'Mental state examination',
'Legs / skin':'Skin and peripheral limbs',Foot:'Foot examination',ENT:'ENT examination',Groins:'Groin examination',
'External female genital':'External genital examination','Speculum':'Speculum examination','Bimanual pelvic':'Bimanual pelvic examination',
'Male genitourinary':'Male genitourinary examination'
};
function examinationSystem(index){
  return index<3?'General':complaintExamSystems[active][index-3];
}
function sectionExamination(){
  const panel=$('normal-exam');
  const sections=new Map();
  for(const details of panel.querySelectorAll(':scope > details')){
    const summary=details.querySelector('summary');
    const system=summary.textContent;
    summary.textContent=examSystemTitles[system]||system;
    sections.set(system,details);
  }
  const getSection=system=>{
    if(!sections.has(system)){
      const details=document.createElement('details');details.className='exam-quick';details.open=true;
      const summary=document.createElement('summary');summary.textContent=examSystemTitles[system]||system;
      details.append(summary);panel.append(details);sections.set(system,details);
    }
    return sections.get(system);
  };
  const habitus=$('exam-habitus').parentElement.parentElement;
  getSection('General').append(habitus);
  [...examCommon,...examination[active]].forEach((label,i)=>{
    let control=$('e'+i);
    // Measurements and quick fields have a hidden canonical input directly inside their card.
    getSection(examinationSystem(i)).append(control.parentElement);
  });
  const sysHead=panel.querySelector('h2');sysHead.textContent='Findings by system';sysHead.className='sub';
}

Object.keys(configs).sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})).forEach(k=>$('condition').add(new Option(k,k)));active=$('condition').value;renderForm();renderPC();

(()=>{const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches,glide='auto';const entry=document.querySelector('.layout > section');entry.addEventListener('input',markStale);entry.addEventListener('change',markStale);entry.addEventListener('click',e=>{if(e.target.closest('button'))markStale()});
$('output').addEventListener('input',()=>{noteEdited=true;$('status').textContent='You edited the note, so automatic updates are paused. Update note rebuilds it from your entries.'});
let liveTimer=0,uiTick=false;const schedule=()=>{clearTimeout(liveTimer);liveTimer=setTimeout(liveUpdate,300)};
entry.addEventListener('input',schedule);entry.addEventListener('change',schedule);entry.addEventListener('click',e=>{if(e.target.closest('button'))schedule()});$('condition').addEventListener('change',schedule);
for(const type of ['input','change','click'])document.addEventListener(type,()=>{if(!uiTick){uiTick=true;requestAnimationFrame(()=>{uiTick=false;refreshUI()})}});
chipify($('sex'));chipify($('ageunit'));chipify($('source'));chipify($('compliance'),{'compliant with medications':'Compliant','not compliant with medications':'Not compliant','partially compliant with medications':'Partly compliant','compliance uncertain':'Uncertain','not on regular medication':'No regular medication'});refreshUI();
document.querySelector('main').addEventListener('input',()=>{encounterDirty=true});document.querySelector('main').addEventListener('change',e=>{if(e.target.id!=='condition')encounterDirty=true});
window.addEventListener('beforeunload',e=>{if(encounterDirty){e.preventDefault();e.returnValue=''}});
const jump=$('jump');const fillJump=()=>{const heads=[...document.querySelectorAll('main h2')];jump.replaceChildren(new Option('Jump to section…',''));heads.forEach((h,i)=>jump.add(new Option(h.textContent,String(i))))};
jump.addEventListener('pointerdown',fillJump);jump.addEventListener('focus',fillJump);jump.onchange=()=>{const h=document.querySelectorAll('main h2')[Number(jump.value)];if(jump.value!==''&&h)h.scrollIntoView({behavior:glide,block:'start'});jump.value=''};fillJump();
$('quickgen').onclick=()=>{clearTimeout(liveTimer);liveUpdate();document.querySelector('.output').scrollIntoView({behavior:glide,block:'start'})};
// Section pills and scroll position bar. Purely presentational.
const sections=[['Patient','sec-patient'],['Obs','sec-obs'],['History','details-title'],['Symptoms','sec-symptoms'],['Examination','sec-exam'],['Labs','sec-labs'],['Scores','sec-scores'],['Diagnosis','sec-ai'],['Plan','sec-plan']];
const headFor=id=>$(id);
sections.forEach(([name,re])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{const h=headFor(re);if(h)h.scrollIntoView({behavior:glide,block:'start'})};$('secnav').append(b)});
let ticking=false;const onScroll=()=>{ticking=false;const doc=document.documentElement,max=doc.scrollHeight-innerHeight;$('progress').style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';const bar=document.querySelector('.appbar'),barH=bar.getBoundingClientRect().height;doc.style.setProperty('--barh',Math.round(barH)+'px');bar.classList.toggle('stuck',bar.getBoundingClientRect().top<=0&&scrollY>0);let current=0;sections.forEach(([,re],i)=>{const h=headFor(re);if(h&&h.getBoundingClientRect().top<=barH+60)current=i});if(max>0&&scrollY>=max-2)current=sections.length-1;[...$('secnav').children].forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});addEventListener('resize',onScroll);onScroll();
// Version 51: the card fade-in on scroll was removed; jumps are instant (used many times per encounter).
})();

// Offline support: the service worker keeps a copy of the page files only, never anything entered.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Version 50: form safety and accessibility. No change to how the page looks.
(function(){
  // Stop the browser keeping form history of patient details and offering them on the next patient.
  // Number fields get the decimal keypad on phones.
  const harden=()=>document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea').forEach(e=>{
    if(e.getAttribute('autocomplete')!=='off')e.setAttribute('autocomplete','off');
    if(e.type==='number'&&!e.getAttribute('inputmode'))e.setAttribute('inputmode','decimal');
  });
  // "Add detail" buttons say which question they belong to.
  const nameMore=()=>document.querySelectorAll('button.more:not([aria-label])').forEach(b=>{
    const box=b.closest('.quick-field, .exam-quick');const t=box?.querySelector(':scope > label, :scope > .lbl, :scope > span, :scope > .exam-head > label')?.firstChild?.textContent?.trim();
    if(t)b.setAttribute('aria-label','Add detail: '+t);
  });
  // Out-of-range age or observation: say so beside the field, not only under the note.
  const problem=e=>{const raw=e.value.trim();if(raw==='')return '';const n=Number(raw);
    if(e.id==='age'){const msg=ageProblem();return msg?msg+' Note paused until fixed.':''}
    if(!Number.isFinite(n)||n<Number(e.min)||n>Number(e.max))return 'Outside '+e.min+'–'+e.max+'. Note paused until fixed.';return ''};
  const check=e=>{if(!e||!(e.id==='age'||/-v-/.test(e.id))||e.type!=='number')return;const msg=problem(e);let err=document.getElementById(e.id+'-err');
    if(msg){if(!err){err=document.createElement('span');err.id=e.id+'-err';err.className='fielderr';err.setAttribute('role','alert');e.after(err)}
      if(err.textContent!==msg)err.textContent=msg;e.setAttribute('aria-invalid','true');e.setAttribute('aria-describedby',err.id)}
    else{err?.remove();e.removeAttribute('aria-invalid');if(e.getAttribute('aria-describedby')===e.id+'-err')e.removeAttribute('aria-describedby')}};
  document.addEventListener('input',ev=>check(ev.target),true);
  document.addEventListener('change',ev=>{if(ev.target.id==='ageunit')check(document.getElementById('age'))},true);
  let queued=false;const tidy=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;harden();nameMore();
    document.querySelectorAll('#age, input[type=number][id*="-v-"]').forEach(check)})};
  document.addEventListener('click',ev=>{if(ev.target.id==='reset')setTimeout(tidy,0)});
  new MutationObserver(tidy).observe(document.body,{childList:true,subtree:true});tidy();
})();
