export const STATS = ['attack','defence','balance','stamina','topSpeed','acceleration','response','agility','dribbleAcc','dribbleSpeed','shortPassAcc','shortPassSpeed','longPassAcc','longPassSpeed','shotAcc','shotPower','shotTechnique','freeKick','curling','heading','jump','teamwork','technique','aggression','mentality','goalkeeping']
export const POS = { GK: 0, CB: 3, SB: 4, DMF: 5, WB: 6, CMF: 7, SMF: 8, AMF: 9, WF: 10, SS: 11, CF: 12 }
export const POSBIT = { GK: 54, CB: 56, SB: 57, DMF: 58, WB: 59, CMF: 60, SMF: 61, AMF: 62, WF: 63, SS: 64, CF: 65 }
const L = 'AUT BEL BGR HRV CZE DNK ENG FIN FRA DEU GRC HUN IRL ISR ITA NLD NIR NOR POL PRT ROU RUS SCO SRB SVK SVN ESP SWE CHE TUR UKR WAL DZA CMR CIV EGY GHA NGA ZAF ZMB CRI HND MEX USA ARG BRA CHL COL ECU PRY PER URY AUS CHN JPN PRK SAU KOR ARE NZL KOS BEN BFA BDI CPV CAF COM COG COD GNQ GAB GMB GNB KEN LBR LBY MDG MUS MOZ NER RWA SLE SSD TGO ZWE ATG ABW BRB CUW GRD GLP GTM HTI JAM MTQ ANT TTO BHR PHL SYR NCL FRE SOL MYT ALB AND ARM AZE BLR BIH CYP EST FRO GEO ISL KAZ LVA LIE LTU LUX MKD MLT MDA MNE SMR AGO GIN MLI MAR SEN TUN CAN PAN BOL VEN IRN IRQ JOR KWT LBN OMN QAT THA UZB'.split(' ')
export const NAT = Object.fromEntries(L.map((c, i) => [c, i]))
Object.assign(NAT, { SUR: NAT.NLD, IDN: NAT.NLD, DOM: NAT.ESP, CUB: NAT.ESP, GUF: NAT.FRA, REU: NAT.FRA })
// oyundakı ad: 15 simvol, A-Z rəqəmsiz
export const nameOk = (s) => /^[A-Z][A-Z .'-]{0,14}$/.test(s)
export const Z = (a, k = 0) => a[k]
