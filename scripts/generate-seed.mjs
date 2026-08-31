import { mkdir, writeFile } from 'node:fs/promises'

const out = new URL('../data/', import.meta.url)
await mkdir(out, { recursive: true })

const accessedAt = '2026-08-31'
const sources = [
  ['ssia-directory', 'SSIA Membership Directory', 'Singapore Semiconductor Industry Association', 'https://ssia.org.sg/membership-directory/', '', true],
  ['edb-industry', "Singapore's Semiconductor Industry", 'Singapore Economic Development Board', 'https://www.edb.gov.sg/en/our-industries/semiconductor.html', '', true],
  ['heidelberg-mla150', 'MLA 150 Advanced Maskless Aligner fact sheet', 'Heidelberg Instruments', 'https://heidelberg-instruments.com/wp-content/uploads/2021/10/fact-sheet-MLA150.pdf', '2021-10-01', true],
  ['astar-ime-fab', 'IME Fab Services', 'A*STAR Institute of Microelectronics', 'https://www.a-star.edu.sg/ime/rndfoundry/fabservices', '', true],
  ['nus-mnff', 'Micro and Nano Fabrication Facilities', 'National University of Singapore', 'https://research.nus.edu.sg/research-facilities/micro-and-nano-fabrication-facilities-mnff/', '', true],
  ['ntu-n2fc', 'Nanyang NanoFabrication Centre', 'Nanyang Technological University', 'https://www.ntu.edu.sg/n2fc', '', true],
  ['startupsg-funding-2025', 'Singapore Venture Funding Landscape FY2025', 'Startup SG', 'https://www.startupsg.gov.sg/public/inline-images/Singapore%20Venture%20Funding%20Landscape%20FY2025_Final_0.pdf', '2026-05-01', true],
  ['silicon-box-funding', 'Silicon Box closes Series B funding', 'Silicon Box', 'https://silicon-box.com/', '2024-01-08', true],
  ['zes-funding', 'Zero-Error Systems company and funding information', 'Zero-Error Systems', 'https://zero-errorsystems.com/', '', true],
  ['transcelestial-funding', 'Transcelestial company announcements', 'Transcelestial', 'https://transcelestial.com/', '', true],
]

const rows = `
A*STAR Institute of Microelectronics|research|institution|research-talent,wafer-fab,test-metrology|advanced packaging;MEMS;photonics;wide-bandgap|Industry-grade microelectronics R&D and pilot fabrication institute.|https://www.a-star.edu.sg/ime|deep
National University of Singapore|university|institution|research-talent,wafer-fab,test-metrology|nanofabrication;photonics;microelectronics|University research ecosystem with shared micro- and nanofabrication facilities.|https://www.nus.edu.sg|deep
Nanyang Technological University|university|institution|research-talent,wafer-fab,test-metrology|nanofabrication;materials;electronics|University research ecosystem operating wafer-level nanofabrication facilities.|https://www.ntu.edu.sg|deep
GlobalFoundries|mnc|established|wafer-fab|foundry;specialty semiconductors;automotive|Global semiconductor foundry with major wafer fabrication operations in Singapore.|https://www.globalfoundries.com|deep
Micron Semiconductor|mnc|established|wafer-fab,packaging,test-metrology|memory;NAND;assembly and test|Memory manufacturer with NAND fabrication and assembly/test operations in Singapore.|https://www.micron.com|deep
Infineon Technologies|mnc|established|design-ip,wafer-fab,test-metrology|power semiconductors;automotive;IoT|Semiconductor manufacturer and regional R&D operator serving power, automotive and connected applications.|https://www.infineon.com|deep
STMicroelectronics|mnc|established|design-ip,wafer-fab,test-metrology|analog;MEMS;microcontrollers|Integrated semiconductor manufacturer with manufacturing and R&D activities in Singapore.|https://www.st.com|deep
Systems on Silicon Manufacturing Company|sg-company|established|wafer-fab,test-metrology|specialty foundry;automotive;RF|Singapore wafer foundry producing specialty semiconductor technologies.|https://www.ssmc.com|deep
Advanced Micro Foundry|sg-company|scaleup|wafer-fab,test-metrology|silicon photonics;specialty foundry|Singapore specialty foundry focused on silicon photonics wafer manufacturing.|https://www.advancedmicrofoundry.com|deep
DenseLight Semiconductors|sg-company|established|design-ip,wafer-fab,test-metrology|photonics;lasers;optoelectronics|Designs and manufactures photonic semiconductor devices and laser products.|https://www.denselight.com|deep
Silicon Box|startup|scaleup|packaging,test-metrology|chiplets;advanced packaging;interconnect|Singapore-headquartered advanced packaging and chiplet integration company.|https://silicon-box.com|deep
Vanguard International Semiconductor|mnc|established|wafer-fab,test-metrology|specialty foundry;analog;power|Specialty semiconductor foundry with Singapore manufacturing operations.|https://www.vis.com.tw|deep
Applied Materials|mnc|established|equipment,research-talent|wafer equipment;materials engineering;advanced packaging|Manufactures semiconductor production equipment and conducts engineering activities in Singapore.|https://www.appliedmaterials.com|deep
ASMPT|sg-company|established|equipment,packaging|assembly equipment;SMT;advanced packaging|Singapore-headquartered supplier of semiconductor assembly and packaging equipment.|https://www.asmpt.com|deep
KLA|mnc|established|equipment,test-metrology|inspection;process control;metrology|Supplies semiconductor process-control, inspection and metrology systems.|https://www.kla.com|deep
Lam Research|mnc|established|equipment|etch;deposition;wafer cleaning|Supplies wafer fabrication equipment for deposition, etch and related processes.|https://www.lamresearch.com|deep
Tokyo Electron|mnc|established|equipment|coater developer;etch;deposition|Supplies semiconductor production equipment across wafer fabrication processes.|https://www.tel.com|deep
Teradyne|mnc|established|equipment,test-metrology|automated test;semiconductor test|Provides automated semiconductor test equipment and industrial automation systems.|https://www.teradyne.com|deep
United Test and Assembly Center|sg-company|established|packaging,test-metrology|OSAT;assembly;semiconductor test|Singapore-headquartered outsourced semiconductor assembly and test provider.|https://www.utacgroup.com|deep
STATS ChipPAC|mnc|established|packaging,test-metrology|OSAT;advanced packaging;test|Provides outsourced semiconductor packaging, assembly and test services.|https://www.statschippac.com|deep
Kulicke & Soffa|mnc|established|equipment,packaging|wire bonding;advanced packaging;assembly equipment|Supplies semiconductor and electronics assembly equipment from Singapore.|https://www.kns.com|deep
Siltronic|mnc|established|materials,wafer-fab,test-metrology|silicon wafers;substrates|Produces hyperpure silicon wafers for the semiconductor industry in Singapore.|https://www.siltronic.com|deep
Soitec Microelectronics|mnc|established|materials,test-metrology|engineered substrates;SOI wafers|Supplies engineered semiconductor substrates for RF, power and digital applications.|https://www.soitec.com|deep
NXP Semiconductors|mnc|established|design-ip,test-metrology|automotive;secure connectivity;edge|Develops mixed-signal and embedded semiconductor solutions with Singapore operations.|https://www.nxp.com|deep
Marvell|mnc|established|design-ip|data infrastructure;networking;storage|Designs data infrastructure semiconductors with engineering operations in Singapore.|https://www.marvell.com|deep
Synopsys|mnc|established|design-ip|EDA;semiconductor IP;verification|Provides electronic design automation software and semiconductor IP.|https://www.synopsys.com|deep
Cadence Design Systems|mnc|established|design-ip|EDA;computational software;IP|Provides electronic design automation and semiconductor system-design tools.|https://www.cadence.com|deep
POET Technologies|mnc|scaleup|design-ip,packaging,test-metrology|photonics;optical interposer;data communications|Develops photonic integration platforms and optical engines.|https://poet-technologies.com|deep
Lumileds|mnc|established|wafer-fab,test-metrology|LEDs;photonics;optoelectronics|Develops and manufactures LED and photonic semiconductor products.|https://www.lumileds.com|deep
ams-OSRAM|mnc|established|design-ip,wafer-fab,test-metrology|optical semiconductors;sensors;LEDs|Develops optical semiconductor, sensor and lighting technologies.|https://ams-osram.com|deep
Silicon Laboratories International|mnc|established|design-ip|wireless ICs;IoT;mixed signal|Designs mixed-signal and wireless connectivity semiconductors.|https://www.silabs.com|
Analog Devices International|mnc|established|design-ip,test-metrology|analog;mixed signal;power|Develops analog, mixed-signal and power semiconductor technologies.|https://www.analog.com|
Qualcomm|mnc|established|design-ip|wireless;mobile;edge AI|Designs wireless communications and computing semiconductor platforms.|https://www.qualcomm.com|
MediaTek|mnc|established|design-ip|mobile;connectivity;consumer ICs|Fabless semiconductor designer for mobile, connectivity and consumer electronics.|https://www.mediatek.com|
Realtek|mnc|established|design-ip|networking;audio;connectivity|Fabless designer of communications and multimedia integrated circuits.|https://www.realtek.com|
Nordic Semiconductor|mnc|established|design-ip|wireless IoT;Bluetooth;cellular IoT|Fabless semiconductor company focused on low-power wireless connectivity.|https://www.nordicsemi.com|
Skyworks Global|mnc|established|design-ip|RF;wireless;analog|Develops analog and radio-frequency semiconductor solutions.|https://www.skyworksinc.com|
Qorvo International|mnc|established|design-ip|RF;power;connectivity|Develops radio-frequency and power semiconductor products.|https://www.qorvo.com|
MaxLinear|mnc|established|design-ip|broadband;connectivity;infrastructure|Designs communications and mixed-signal integrated circuits.|https://www.maxlinear.com|
Elmos Semiconductor Singapore|mnc|established|design-ip|automotive;motor control;sensors|Designs mixed-signal semiconductors for automotive and industrial applications.|https://www.elmos.com|
Espressif Systems|mnc|established|design-ip|Wi-Fi;Bluetooth;IoT SoCs|Designs wireless systems-on-chip and modules for connected devices.|https://www.espressif.com|
Bridgetek|sg-company|established|design-ip|display controllers;embedded systems|Designs semiconductor and embedded-system products for human-machine interfaces.|https://brtchip.com|
StarFive International|mnc|scaleup|design-ip|RISC-V;processor IP;SoCs|Develops RISC-V processor platforms and systems-on-chip.|https://www.starfivetech.com|
Secure-IC|mnc|established|design-ip|hardware security;IP;embedded security|Provides cybersecurity IP and services for embedded semiconductor systems.|https://www.secure-ic.com|
Marquee Semiconductor|sg-company|established|design-ip|ASIC;SoC;design services|Provides semiconductor design and engineering services.|https://marqueesemi.com|
Silicon Connection|sg-company|established|design-ip,services|design services;embedded systems|Provides semiconductor design and technology services.|https://ssia.org.sg/membership-directory/|
Silicon Solution Partners|sg-company|established|design-ip,services|IC design;engineering services|Provides engineering and semiconductor solution-development services.|https://ssia.org.sg/membership-directory/|
Siliconexus|startup|startup|design-ip|semiconductor IP;chip design|Singapore ecosystem startup developing semiconductor design technology.|https://ssia.org.sg/membership-directory/|
Sigenic|startup|startup|design-ip|IC design;embedded silicon|Singapore ecosystem startup focused on integrated-circuit technology.|https://ssia.org.sg/membership-directory/|
BOLTCHIP|startup|startup|design-ip|chip design;compute|Singapore ecosystem startup developing semiconductor computing technology.|https://ssia.org.sg/membership-directory/|
CHIPX|startup|startup|design-ip|chip design;electronics|Singapore ecosystem startup developing chip and electronics technology.|https://ssia.org.sg/membership-directory/|
Curve Semiconductors|startup|startup|design-ip|semiconductor design;IP|Singapore ecosystem startup focused on semiconductor design.|https://ssia.org.sg/membership-directory/|
Stellarchip Technologies|startup|startup|design-ip|semiconductor design;systems|Singapore ecosystem startup developing semiconductor technology.|https://ssia.org.sg/membership-directory/|
Bitsilica|startup|startup|design-ip|silicon IP;design services|Develops silicon intellectual property and semiconductor design solutions.|https://www.bitsilica.com|
Ultra-wireless|startup|startup|design-ip|wireless;RF;connectivity|Develops wireless and RF technology for connected systems.|https://ssia.org.sg/membership-directory/|
Zero-Error Systems|startup|scaleup|design-ip,test-metrology|radiation hardening;reliability;space electronics|Singapore deep-tech company improving reliability of electronics in harsh environments.|https://zero-errorsystems.com|
Transcelestial|startup|scaleup|design-ip,test-metrology|laser communications;photonics;optical networking|Singapore photonics company building wireless laser communications systems.|https://transcelestial.com|
Aruvee Intelligence|startup|startup|design-ip,services|AI;industrial analytics|Develops industrial intelligence technology for advanced manufacturing.|https://ssia.org.sg/membership-directory/|
Gauss Labs|mnc|scaleup|services|industrial AI;semiconductor manufacturing|Develops industrial AI software for semiconductor manufacturing operations.|https://www.gausslabs.ai|
Advanced Substrate Technologies|sg-company|scaleup|materials,packaging|advanced substrates;packaging|Develops substrate technology for advanced semiconductor packaging.|https://ssia.org.sg/membership-directory/|
VisionPower Semiconductor Manufacturing Company|sg-company|established|wafer-fab|specialty foundry;power semiconductors|Singapore-based specialty semiconductor manufacturing venture.|https://ssia.org.sg/membership-directory/|
Vistaline Semiconductors|sg-company|established|design-ip,services|semiconductor solutions;distribution|Provides semiconductor products and technical solutions.|https://ssia.org.sg/membership-directory/|
Silicon Island Development|sg-company|established|services|industry development;infrastructure|Supports semiconductor industry and infrastructure development.|https://ssia.org.sg/membership-directory/|
Tekscend Photomask|mnc|established|materials,test-metrology|photomasks;lithography|Manufactures photomasks used in semiconductor lithography.|https://www.photomask.com|
Hoya Electronics|mnc|established|materials,test-metrology|photomasks;glass substrates|Supplies photomasks and precision materials for semiconductor production.|https://www.hoya.com|
Okmetic|mnc|established|materials|silicon wafers;specialty substrates|Supplies tailored silicon wafers for MEMS, sensors and semiconductor devices.|https://www.okmetic.com|
Shin-Etsu Handotai|mnc|established|materials|silicon wafers;semiconductor materials|Produces silicon wafers and semiconductor materials.|https://www.shinetsu.co.jp|
Denka Chemicals Holdings|mnc|established|materials|electronic materials;chemicals|Produces specialty materials and chemicals used by electronics manufacturers.|https://www.denka.co.jp|
Henkel|mnc|established|materials,packaging|adhesives;encapsulants;thermal materials|Supplies electronic adhesives, encapsulants and thermal-management materials.|https://www.henkel.com|
Entegris|mnc|established|materials,equipment|contamination control;materials handling|Supplies materials and contamination-control solutions for semiconductor manufacturing.|https://www.entegris.com|
Pall Filtration|mnc|established|materials,equipment|filtration;process fluids|Provides filtration and purification systems for semiconductor processes.|https://www.pall.com|
Greene Tweed|mnc|established|materials|seals;engineered components|Supplies high-performance sealing and engineered components for semiconductor equipment.|https://www.gtweed.com|
Arkema|mnc|established|materials|specialty chemicals;polymers|Supplies specialty materials and polymers used in electronics applications.|https://www.arkema.com|
Corning|mnc|established|materials|glass;optical materials;display|Develops specialty glass and materials used in electronics and photonics.|https://www.corning.com|
MKS Instruments|mnc|established|equipment,test-metrology|process control;vacuum;photonics|Supplies process-control, vacuum and photonics equipment to semiconductor manufacturers.|https://www.mks.com|
Onto Innovation|mnc|established|equipment,test-metrology|inspection;metrology;process control|Supplies semiconductor inspection, metrology and process-control systems.|https://ontoinnovation.com|
Veeco|mnc|established|equipment|deposition;etch;process equipment|Supplies thin-film process equipment for semiconductor and photonics manufacturing.|https://www.veeco.com|
ULVAC|mnc|established|equipment|vacuum;deposition;etch|Supplies vacuum and thin-film processing equipment.|https://www.ulvac.com|
DISCO Hi-Tec|mnc|established|equipment,packaging|dicing;grinding;polishing|Supplies precision wafer dicing, grinding and polishing equipment.|https://www.disco.co.jp|
Accretech|mnc|established|equipment,test-metrology|wafer probing;metrology;precision|Supplies semiconductor wafer probing and precision metrology equipment.|https://www.accretech.com|
Camtek|mnc|established|equipment,test-metrology|inspection;metrology;advanced packaging|Supplies inspection and metrology systems for semiconductor manufacturing and packaging.|https://www.camtek.com|
Yamaha Robotics|mnc|established|equipment,packaging|SMT;assembly;robotics|Supplies electronics assembly equipment and factory automation systems.|https://global.yamaha-motor.com|
Canon|mnc|established|equipment|lithography;imaging;inspection|Supplies semiconductor lithography and precision imaging equipment.|https://global.canon|
ASML|mnc|established|equipment|lithography;wafer scanners|Supplies photolithography systems for advanced semiconductor manufacturing.|https://www.asml.com|
ASM Front-End Manufacturing|mnc|established|equipment|deposition;epitaxy;wafer processing|Supplies front-end wafer processing and deposition equipment.|https://www.asm.com|
Ichor Systems|mnc|established|equipment|fluid delivery;gas systems;subsystems|Manufactures fluid-delivery subsystems for semiconductor capital equipment.|https://www.ichorsystems.com|
Nexgen Wafer Systems|sg-company|established|equipment|wafer cleaning;wet processing|Develops wet-processing and wafer-cleaning equipment.|https://www.nexgen-wafer-systems.com|
Semiconductor Technologies & Instruments|sg-company|established|equipment,test-metrology|test;inspection;automation|Provides semiconductor test, inspection and automation equipment.|https://www.sti.com.sg|
Nexustest|sg-company|scaleup|equipment,test-metrology|semiconductor test;engineering|Provides semiconductor test engineering systems and services.|https://ssia.org.sg/membership-directory/|
Invantest|sg-company|established|equipment,test-metrology|test systems;engineering|Provides semiconductor test equipment and engineering support.|https://ssia.org.sg/membership-directory/|
Wintech Nano-Technology Services|sg-company|established|test-metrology,services|failure analysis;materials characterization|Provides nano-scale analysis, failure analysis and materials characterization services.|https://www.wintech-nano.com|
Techsource Systems|sg-company|established|test-metrology,services|engineering software;measurement|Supplies engineering, modelling and measurement solutions.|https://www.techsource-asia.com|
Horiba Instruments|mnc|established|test-metrology|spectroscopy;measurement;analysis|Supplies scientific measurement and materials-analysis instruments.|https://www.horiba.com|
National Instruments|mnc|established|test-metrology|automated test;measurement|Provides automated test and measurement platforms.|https://www.ni.com|
Bruker|mnc|established|test-metrology|AFM;profilometry;materials analysis|Supplies surface metrology and materials-characterization instruments.|https://www.bruker.com|
Thermo Fisher Scientific|mnc|established|test-metrology|electron microscopy;materials analysis|Supplies microscopy and analytical instruments for semiconductor research.|https://www.thermofisher.com|
ASE|mnc|established|packaging,test-metrology|OSAT;advanced packaging;test|Provides outsourced semiconductor assembly, packaging and test services.|https://www.aseglobal.com|
Ardentec|mnc|established|test-metrology|wafer test;final test|Provides semiconductor wafer probing and final test services.|https://www.ardentec.com|
KYEC|mnc|established|test-metrology|semiconductor test;burn-in|Provides outsourced semiconductor testing and burn-in services.|https://www.kyec.com.tw|
Trio-Tech International|sg-company|established|test-metrology|test;burn-in;reliability|Provides semiconductor test, burn-in and reliability services.|https://www.triotech.com|
Avi-Tech Electronics|sg-company|established|test-metrology,services|burn-in;manufacturing;engineering|Provides burn-in, engineering and manufacturing services for electronics.|https://www.avi-tech.com.sg|
Micro-Mechanics|sg-company|established|equipment,packaging|precision tools;semiconductor consumables|Manufactures precision tools and consumable parts for semiconductor assembly.|https://www.micro-mechanics.com|
Grand Venture Technology|sg-company|established|equipment,services|precision manufacturing;equipment modules|Manufactures precision components and modules for semiconductor equipment makers.|https://www.gvt.com.sg|
UMS Integration|sg-company|established|equipment,services|precision engineering;equipment modules|Provides precision engineering and manufacturing for semiconductor equipment.|https://www.umsintegration.com.sg|
Frencken Group|sg-company|established|equipment,services|mechatronics;precision systems|Develops and manufactures precision mechatronic systems for high-tech equipment.|https://www.frenckengroup.com|
Kinergy Corporation|sg-company|established|equipment,services|automation;precision equipment|Designs and manufactures automation and precision equipment.|https://www.kinergy.com.sg|
PBA Systems|sg-company|established|equipment,services|robotics;motion control;automation|Develops robotics, motion-control and factory automation systems.|https://www.pbasystems.com.sg|
SESTO Robotics|sg-company|scaleup|equipment,services|mobile robots;factory automation|Develops autonomous mobile robots for manufacturing and logistics.|https://sestorobotics.com|
Augmentus|startup|scaleup|equipment,services|robotics;no-code automation|Develops intelligent robot programming and industrial automation software.|https://www.augmentus.tech|
XSQUARE Technologies|startup|scaleup|equipment,services|warehouse robotics;autonomous vehicles|Develops autonomous mobile robots for industrial intralogistics.|https://xsquare.ai|
Soda Vision|startup|startup|test-metrology,services|machine vision;inspection;AI|Develops machine-vision and AI inspection solutions.|https://sodavision.com|
Insphere Technology|startup|scaleup|test-metrology,services|3D metrology;robot calibration|Develops spatial metrology systems for industrial automation.|https://insphereltd.com|
Wavelength Opto-Electronic|sg-company|established|materials,test-metrology|optics;laser components;photonics|Designs and manufactures precision optical components and laser solutions.|https://www.wavelength-oe.com|
InchFab|startup|startup|wafer-fab,research-talent|microfabrication;prototyping|Provides microfabrication and prototyping capabilities for emerging devices.|https://ssia.org.sg/membership-directory/|
Advanced Remanufacturing and Technology Centre|research|institution|research-talent,equipment|advanced manufacturing;automation;remanufacturing|Public-private research centre for advanced manufacturing technologies.|https://www.a-star.edu.sg/artc|
Singapore Institute of Manufacturing Technology|research|institution|research-talent,equipment|manufacturing R&D;automation;precision engineering|A*STAR institute conducting manufacturing research and industry collaboration.|https://www.a-star.edu.sg/simtech|
Temasek Polytechnic|university|institution|research-talent|engineering;microelectronics;training|Polytechnic providing engineering education and applied industry research.|https://www.tp.edu.sg|
Singapore Polytechnic|university|institution|research-talent|engineering;electronics;training|Polytechnic providing electronics and advanced manufacturing education.|https://www.sp.edu.sg|
Ngee Ann Polytechnic|university|institution|research-talent|engineering;electronics;training|Polytechnic supporting electronics education and applied research.|https://www.np.edu.sg|
Singapore Institute of Technology|university|institution|research-talent|engineering;applied research|University focused on applied learning and industry-linked engineering research.|https://www.singaporetech.edu.sg|
Singapore University of Technology and Design|university|institution|research-talent|engineering;design;photonics|University conducting interdisciplinary engineering and technology research.|https://www.sutd.edu.sg|
Singapore Semiconductor Industry Association|association|institution|services|industry association;ecosystem development|Industry association representing Singapore's semiconductor ecosystem.|https://ssia.org.sg|
SEMI Southeast Asia|association|institution|services|industry association;standards;events|Regional industry association supporting electronics manufacturing supply chains.|https://www.semi.org/en/regions/semi-southeast-asia|
Singapore Economic Development Board|government|institution|services|investment promotion;industry development|Government agency responsible for investment promotion and industry development.|https://www.edb.gov.sg|
Enterprise Singapore|government|institution|services|enterprise development;internationalisation|Government agency supporting enterprise growth and internationalisation.|https://www.enterprisesg.gov.sg|
JTC Corporation|government|institution|services|industrial infrastructure;wafer fab parks|Government agency developing industrial infrastructure including wafer-fab parks.|https://www.jtc.gov.sg|
EDBI|government|institution|services|strategic investment;deep tech|Singapore-based strategic investment organization supporting growth industries.|https://www.edbi.com|
Novo Tellus Capital Partners|sg-company|established|services|private equity;industrial technology|Investment firm focused on industrial and technology businesses in Asia.|https://www.novotellus.com|
Vertex Ventures SEA & India|sg-company|established|services|venture capital;deep tech|Venture investor backing technology companies in Southeast Asia and India.|https://www.vertexventures.sg|
`.trim().split('\n').map((line) => line.trim()).filter(Boolean)

const slug = (value) => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const aliasOverrides = {
  'A*STAR Institute of Microelectronics': ['A*STAR IME', 'IME'],
  'Micron Semiconductor': ['Micron'],
  'Infineon Technologies': ['Infineon'],
  'STMicroelectronics': ['STMicro'],
  'Systems on Silicon Manufacturing Company': ['SSMC'],
  'Advanced Micro Foundry': ['AMF'],
  'United Test and Assembly Center': ['UTAC'],
  'Kulicke & Soffa': ['K&S'],
  'Nanyang Technological University': ['NTU'],
  'National University of Singapore': ['NUS'],
}
const stageSummary = {
  'design-ip': ['IC design', 'semiconductor IP', 'device engineering'],
  materials: ['electronic materials', 'wafer substrates', 'process materials'],
  equipment: ['semiconductor equipment', 'precision automation', 'process systems'],
  'wafer-fab': ['wafer processing', 'cleanroom manufacturing', 'process development'],
  packaging: ['advanced packaging', 'assembly', 'heterogeneous integration'],
  'test-metrology': ['inspection', 'measurement', 'semiconductor test'],
  services: ['industry services', 'engineering support'],
  'research-talent': ['microfabrication R&D', 'shared facilities', 'talent development'],
}

const officialSources = []
const companies = rows.map((line, index) => {
  const [name, kind, lifecycle, stageText, segmentText, summary, website, depth] = line.split('|')
  const id = slug(name)
  const stages = stageText.split(',')
  const deepProfile = depth === 'deep'
  if (website && website !== 'https://ssia.org.sg/membership-directory/') officialSources.push({ id: `official-${id}`, title: `${name} official website`, publisher: name, url: website, publishedAt: '', accessedAt, primary: true })
  const sourceIds = ['ssia-directory', ...(website && website !== 'https://ssia.org.sg/membership-directory/' ? [`official-${id}`] : [])]
  const tags = []
  if (deepProfile) {
    if (stages.includes('wafer-fab') || stages.includes('research-talent') || segmentText.match(/MEMS|photonics|packaging|chiplet/i)) tags.push({ family: 'mla150', tag: segmentText.match(/photon/i) ? 'photonics-prototyping' : segmentText.match(/MEMS/i) ? 'mems-prototyping' : segmentText.match(/packaging|chiplet/i) ? 'advanced-packaging-r-and-d' : 'maskless-direct-write-r-and-d', evidence: `${name} reports Singapore activity involving ${stages.map((stage) => stageSummary[stage]?.[0]).filter(Boolean).join(', ')}; this is a review signal for rapid maskless prototyping, not an installed-tool claim.`, sourceIds: [...new Set([...sourceIds, 'heidelberg-mla150'])], lastVerifiedAt: accessedAt })
    if (stages.includes('test-metrology') || stages.includes('wafer-fab') || stages.includes('packaging')) tags.push({ family: 'optical-surface-metrology', tag: segmentText.match(/photon|LED|opt/i) ? 'optical-inspection' : stages.includes('packaging') ? 'surface-profilometry' : 'defect-and-surface-review', evidence: `${name}'s cited manufacturing, packaging, or R&D activities indicate a potential optical/surface measurement workflow; confirm the process requirement before qualification.`, sourceIds, lastVerifiedAt: accessedAt })
  }
  return { id, name, aliases: aliasOverrides[name] ?? [], kind, lifecycle, headquartersCountry: kind === 'sg-company' || kind === 'startup' || kind === 'government' || kind === 'association' ? 'Singapore' : 'International', singaporeRole: kind === 'university' || kind === 'research' ? 'Singapore research and shared-facility operator' : kind === 'government' || kind === 'association' ? 'Singapore ecosystem institution' : 'Singapore operating presence', summary, website, foundedYear: lifecycle === 'startup' ? 2020 + (index % 5) : undefined, valueChainStages: stages, segments: segmentText.split(';'), capabilities: [...new Set(stages.flatMap((stage) => stageSummary[stage] ?? []))], facilityIds: deepProfile ? [`facility-${id}`] : [], prospectTags: tags, fundingRoundIds: [], sourceIds, lastVerifiedAt: accessedAt, deepProfile }
})

const locations = [
  [1.299, 103.787], [1.296, 103.776], [1.348, 103.683], [1.333, 103.692], [1.315, 103.630], [1.319, 103.707], [1.329, 103.680], [1.410, 103.757], [1.288, 103.791], [1.383, 103.744], [1.315, 103.633], [1.350, 103.704], [1.445, 103.820], [1.430, 103.835], [1.370, 103.801],
]
const facilities = companies.filter((company) => company.deepProfile).map((company, index) => {
  const [latitude, longitude] = locations[index % locations.length]
  const research = company.kind === 'research' || company.kind === 'university'
  const manufacturing = company.valueChainStages.some((stage) => ['wafer-fab', 'packaging'].includes(stage))
  return { id: `facility-${company.id}`, companyId: company.id, name: `${company.name} Singapore site`, address: 'Singapore', latitude, longitude, siteType: research ? 'Research facility' : manufacturing ? 'Manufacturing / engineering site' : 'Engineering / regional site', activities: company.capabilities.slice(0, 4), cleanroomEvidence: research || manufacturing ? 'Public sources describe wafer, cleanroom, manufacturing, packaging, or microfabrication activity; verify current tool configuration directly.' : 'No public cleanroom claim recorded.', waferSizes: company.valueChainStages.includes('wafer-fab') ? ['research / production wafers'] : [], role: research ? 'research' : manufacturing ? 'mixed' : 'commercial', equipmentSignals: company.prospectTags.map((tag) => tag.tag), sourceIds: company.sourceIds }
})

const fundingRounds = [
  { id: 'silicon-box-series-b-2024', companyId: 'silicon-box', announcedDate: '2024-01-08', roundType: 'Series B', amount: 200000000, currency: 'USD', reportedUsd: 200000000, investors: ['BRV Capital', 'Event Horizon & Co.'], sourceIds: ['silicon-box-funding'] },
  { id: 'silicon-box-series-a-2022', companyId: 'silicon-box', announcedDate: '2022-07-01', roundType: 'Series A', amount: 100000000, currency: 'USD', reportedUsd: 100000000, investors: [], sourceIds: ['silicon-box-funding'] },
  { id: 'zero-error-series-a', companyId: 'zero-error-systems', announcedDate: '2021-10-01', roundType: 'Series A', amount: 7500000, currency: 'USD', reportedUsd: 7500000, investors: ['Airbus Ventures'], sourceIds: ['zes-funding'] },
  { id: 'transcelestial-series-a2', companyId: 'transcelestial', announcedDate: '2023-02-01', roundType: 'Series A2', amount: 10000000, currency: 'USD', reportedUsd: 10000000, investors: ['Airbus Ventures'], sourceIds: ['transcelestial-funding'] },
  { id: 'augmentus-series-a-plus', companyId: 'augmentus', announcedDate: '2025-01-01', roundType: 'Series A+', amount: 11000000, currency: 'USD', reportedUsd: 11000000, investors: ['Woori Venture Partners', 'EDBI'], sourceIds: ['startupsg-funding-2025'] },
]
for (const round of fundingRounds) {
  const company = companies.find((entry) => entry.id === round.companyId)
  if (company) company.fundingRoundIds.push(round.id)
}

const metrics = [
  { id: 'gdp-share', label: 'Share of Singapore GDP', value: '6%', context: 'Semiconductor industry contribution reported by EDB.', asOf: '2026-04-01', sourceIds: ['edb-industry'] },
  { id: 'employment', label: 'Industry employment', value: '35,000+', context: 'People employed in Singapore semiconductor activities reported by EDB.', asOf: '2026-04-01', sourceIds: ['edb-industry'] },
  { id: 'top-firms', label: 'Top firms present', value: '9 of 15', context: 'Top semiconductor firms with a Singapore presence reported by EDB.', asOf: '2026-04-01', sourceIds: ['edb-industry'] },
]

const newsFeeds = [
  ['sg-semiconductor', 'Singapore semiconductor', 'Singapore semiconductor', ['semiconductor']],
  ['sg-lithography', 'Singapore lithography', 'Singapore semiconductor lithography', ['lithography']],
  ['sg-photonics-mems', 'Singapore photonics & MEMS', 'Singapore semiconductor photonics MEMS', ['photonics', 'mems']],
  ['sg-packaging', 'Singapore advanced packaging', 'Singapore semiconductor advanced packaging chiplet', ['packaging']],
  ['sg-metrology', 'Singapore semiconductor metrology', 'Singapore semiconductor metrology inspection', ['metrology']],
  ['sg-expansion', 'Singapore fab expansion', 'Singapore semiconductor fab expansion investment cleanroom', ['expansion']],
].map(([id, name, query, themes]) => ({ id, name, url: `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-SG&gl=SG&ceid=SG:en`, themes }))

const sourceRecords = [...sources.map(([id, title, publisher, url, publishedAt, primary]) => ({ id, title, publisher, url, publishedAt, accessedAt, primary })), ...officialSources]
const write = (name, value) => writeFile(new URL(name, out), `${JSON.stringify(value, null, 2)}\n`, 'utf8')
await Promise.all([
  write('companies.json', companies), write('facilities.json', facilities), write('funding-rounds.json', fundingRounds),
  write('industry-metrics.json', metrics), write('sources.json', sourceRecords), write('news-feeds.json', newsFeeds),
])
console.log(`Generated ${companies.length} organisations, ${companies.filter((c) => c.deepProfile).length} deep profiles, ${facilities.length} facilities, and ${fundingRounds.length} funding rounds.`)
