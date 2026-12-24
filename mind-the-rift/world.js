// Mind the Rift engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
const radioBank=[[1, 0, "Capacitors full. Phase locked for Glacier Four.", 0.08, 2.10140589569161, 0, 1764, 46336], [1, 0, "We have resonance. Ready for Glacier Four.", 2.36140589569161, 1.8575963718820863, 0, 52069, 40960], [8, 0, "We have resonance. Ready for Glacier Four. Copy.", 4.399002267573696, 2.4729251700680273, 0, 96998, 54528], [1, 0, "Capacitors full. Phase locked for Myco Seven.", 7.051927437641723, 2.2291156462585033, 0, 155495, 49152], [1, 0, "We have resonance. Ready for Myco Seven.", 9.461043083900227, 1.9504761904761905, 0, 208616, 43008], [8, 0, "We have resonance. Ready for Myco Seven. Copy.", 11.591519274376417, 2.6122448979591835, 0, 255593, 57600], [1, 0, "Capacitors full. Phase locked for Brass Twelve.", 14.383764172335601, 2.159455782312925, 0, 317162, 47616], [1, 0, "We have resonance. Ready for Brass Twelve.", 16.723219954648528, 1.822766439909297, 0, 368747, 40192], [8, 0, "We have resonance. Ready for Brass Twelve. Copy.", 18.72598639455782, 2.6586848072562357, 0, 412908, 58624], [1, 0, "Capacitors full. Phase locked for Dune Nine.", 21.564671201814058, 2.0317460317460316, 0, 475501, 44800], [1, 0, "We have resonance. Ready for Dune Nine.", 23.77641723356009, 1.8343764172335602, 0, 524270, 40448], [8, 0, "We have resonance. Ready for Dune Nine. Copy.", 25.79079365079365, 2.461315192743764, 0, 568687, 54272], [1, 0, "Capacitors full. Phase locked for Void Zero.", 28.432108843537414, 2.078185941043084, 0, 626928, 45824], [1, 0, "We have resonance. Ready for Void Zero.", 30.690294784580498, 1.8692063492063493, 0, 676721, 41216], [8, 0, "We have resonance. Ready for Void Zero. Copy.", 32.739501133786845, 2.6122448979591835, 0, 721906, 57600], [1, 0, "Capacitors full. Phase locked for Shuttle Eight.", 35.53174603174603, 2.182675736961451, 0, 783475, 48128], [1, 0, "We have resonance. Ready for Shuttle Eight.", 37.89442176870748, 1.8575963718820863, 0, 835572, 40960], [8, 0, "We have resonance. Ready for Shuttle Eight. Copy.", 39.93201814058957, 2.4380952380952383, 0, 880501, 53760], [1, 0, "Capacitors full. Phase locked for Unknown visitor.", 42.550113378684806, 2.1130158730158732, 0, 938230, 46592], [1, 0, "We have resonance. Ready for Unknown visitor.", 44.84312925170068, 1.9156462585034013, 0, 988791, 42240], [8, 0, "We have resonance. Ready for Unknown visitor. Copy.", 46.93877551020408, 2.6354648526077096, 0, 1035000, 58112], [0, 0, "Probe Three, scout ahead of Glacier Four.", 49.75424036281179, 2.136235827664399, 0, 1097081, 47104], [0, 0, "Check the threshold for Glacier Four.", 52.07047619047619, 1.5905668934240362, 0, 1148154, 35072], [4, 0, "Check the threshold for Glacier Four. Copy.", 53.841043083900225, 1.9504761904761905, 0, 1187195, 43008], [0, 0, "Probe Three, scout ahead of Myco Seven.", 55.97151927437642, 1.7531065759637188, 0, 1234172, 38656], [0, 0, "Check the threshold for Myco Seven.", 57.90462585034014, 1.497687074829932, 0, 1276797, 33024], [4, 0, "Check the threshold for Myco Seven. Copy.", 59.582312925170065, 2.0549659863945577, 0, 1313790, 45312], [0, 0, "Probe Three, scout ahead of Brass Twelve.", 61.81727891156463, 1.9620861678004535, 0, 1363071, 43264], [0, 0, "Check the threshold for Brass Twelve.", 63.95936507936508, 1.5905668934240362, 0, 1410304, 35072], [4, 0, "Check the threshold for Brass Twelve. Copy.", 65.72993197278912, 1.9388662131519274, 0, 1449345, 42752], [0, 0, "Probe Three, scout ahead of Dune Nine.", 67.84879818594105, 1.7066666666666668, 0, 1496066, 37632], [0, 0, "Check the threshold for Dune Nine.", 69.7354648526077, 1.3351473922902495, 0, 1537667, 29440], [4, 0, "Check the threshold for Dune Nine. Copy.", 0.08, 1.811156462585034, 1, 1764, 39936], [0, 0, "Probe Three, scout ahead of Void Zero.", 2.071156462585034, 1.8343764172335602, 1, 45669, 40448], [0, 0, "Check the threshold for Void Zero.", 4.085532879818594, 1.5441269841269842, 1, 90086, 34048], [4, 0, "Check the threshold for Void Zero. Copy.", 5.809659863945578, 2.0085260770975055, 1, 128103, 44288], [0, 0, "Probe Three, scout ahead of Shuttle Eight.", 7.998185941043084, 1.8459863945578232, 1, 176360, 40704], [0, 0, "Check the threshold for Shuttle Eight.", 10.024172335600907, 1.3351473922902495, 1, 221033, 29440], [4, 0, "Check the threshold for Shuttle Eight. Copy.", 11.539319727891156, 1.822766439909297, 1, 254442, 40192], [0, 0, "Probe Three, scout ahead of Unknown visitor.", 13.542086167800454, 1.9504761904761905, 1, 298603, 43008], [0, 0, "Check the threshold for Unknown visitor.", 15.672562358276643, 1.5789569160997732, 1, 345580, 34816], [4, 0, "Check the threshold for Unknown visitor. Copy.", 17.431519274376416, 2.020136054421769, 1, 384365, 44544], [1, 0, "Probe is green. Opening for Glacier Four.", 19.631655328798185, 1.9156462585034013, 1, 432878, 42240], [1, 0, "Clear aperture. Bring in Glacier Four.", 21.727301587301586, 1.7298866213151927, 1, 479087, 38144], [8, 0, "Clear aperture. Bring in Glacier Four. Copy.", 23.63718820861678, 2.6238548752834467, 1, 521200, 57856], [1, 0, "Probe is green. Opening for Myco Seven.", 26.441043083900226, 1.9969160997732427, 1, 583025, 44032], [1, 0, "Clear aperture. Bring in Myco Seven.", 28.61795918367347, 1.7182766439909296, 1, 631026, 37888], [8, 0, "Clear aperture. Bring in Myco Seven. Copy.", 30.5162358276644, 2.5541950113378684, 1, 672883, 56320], [1, 0, "Probe is green. Opening for Brass Twelve.", 33.25043083900227, 1.8343764172335602, 1, 733172, 40448], [1, 0, "Clear aperture. Bring in Brass Twelve.", 35.26480725623583, 1.6486167800453515, 1, 777589, 36352], [8, 0, "Clear aperture. Bring in Brass Twelve. Copy.", 37.09342403628118, 2.5193650793650795, 1, 817910, 55552], [1, 0, "Probe is green. Opening for Dune Nine.", 39.79278911564626, 1.799546485260771, 1, 877431, 39680], [1, 0, "Clear aperture. Bring in Dune Nine.", 41.77233560090703, 1.5673469387755101, 1, 921080, 34560], [8, 0, "Clear aperture. Bring in Dune Nine. Copy.", 43.51968253968254, 2.426485260770975, 1, 959609, 53504], [1, 0, "Probe is green. Opening for Void Zero.", 46.126167800453516, 1.8808163265306121, 1, 1017082, 41472], [1, 0, "Clear aperture. Bring in Void Zero.", 48.18698412698413, 1.822766439909297, 1, 1062523, 40192], [8, 0, "Clear aperture. Bring in Void Zero. Copy.", 50.18975056689342, 2.5425850340136056, 1, 1106684, 56064], [1, 0, "Probe is green. Opening for Shuttle Eight.", 52.91233560090703, 1.9272562358276644, 1, 1166717, 42496], [1, 0, "Clear aperture. Bring in Shuttle Eight.", 55.01959183673469, 1.6950566893424037, 1, 1213182, 37376], [8, 0, "Clear aperture. Bring in Shuttle Eight. Copy.", 56.8946485260771, 2.449705215419501, 1, 1254527, 54016], [1, 0, "Probe is green. Opening for Unknown visitor.", 59.5243537414966, 1.9736961451247166, 1, 1312512, 43520], [1, 0, "Clear aperture. Bring in Unknown visitor.", 61.67804988662132, 1.7531065759637188, 1, 1360001, 38656], [8, 0, "Clear aperture. Bring in Unknown visitor. Copy.", 63.611156462585036, 2.6238548752834467, 1, 1402626, 57856], [3, 0, "Glacier Four crossing the threshold.", 66.41501133786848, 1.5209070294784581, 1, 1464451, 33536], [3, 0, "Good to see daylight. Glacier Four inbound.", 0.08, 1.9156462585034013, 2, 1764, 42240], [10, 0, "Good to see daylight. Glacier Four inbound. Copy.", 2.1756462585034013, 2.48453514739229, 2, 47973, 54784], [3, 0, "Myco Seven crossing the threshold.", 4.840181405895692, 1.5325170068027212, 2, 106726, 33792], [3, 0, "Good to see daylight. Myco Seven inbound.", 6.552698412698413, 1.8808163265306121, 2, 144487, 41472], [10, 0, "Good to see daylight. Myco Seven inbound. Copy.", 8.613514739229025, 2.5774149659863945, 2, 189928, 56832], [3, 0, "Brass Twelve crossing the threshold.", 11.370929705215419, 1.474467120181406, 2, 250729, 32512], [3, 0, "Good to see daylight. Brass Twelve inbound.", 13.025396825396825, 1.8692063492063493, 2, 287210, 41216], [10, 0, "Good to see daylight. Brass Twelve inbound. Copy.", 15.074603174603174, 2.461315192743764, 2, 332395, 54272], [3, 0, "Dune Nine crossing the threshold.", 17.715918367346937, 1.3467573696145125, 2, 390636, 29696], [3, 0, "Good to see daylight. Dune Nine inbound.", 19.242675736961452, 1.8459863945578232, 2, 424301, 40704], [10, 0, "Good to see daylight. Dune Nine inbound. Copy.", 21.268662131519275, 2.1942857142857144, 2, 468974, 48384], [3, 0, "Void Zero crossing the threshold.", 23.64294784580499, 1.497687074829932, 2, 521327, 33024], [3, 0, "Good to see daylight. Void Zero inbound.", 25.32063492063492, 1.8924263038548752, 2, 558320, 41728], [10, 0, "Good to see daylight. Void Zero inbound. Copy.", 27.393061224489795, 2.6122448979591835, 2, 604017, 57600], [3, 0, "Shuttle Eight crossing the threshold.", 30.185306122448978, 1.3235374149659864, 2, 665586, 29184], [3, 0, "Good to see daylight. Shuttle Eight inbound.", 31.688843537414964, 1.7763265306122449, 2, 698739, 39168], [10, 0, "Good to see daylight. Shuttle Eight inbound. Copy.", 33.64517006802721, 2.36843537414966, 2, 741876, 52224], [3, 0, "Unknown visitor crossing the threshold.", 36.19360544217687, 1.6602267573696146, 2, 798069, 36608], [3, 0, "Good to see daylight. Unknown visitor inbound.", 38.03383219954649, 1.9736961451247166, 2, 838646, 43520], [10, 0, "Good to see daylight. Unknown visitor inbound. Copy.", 40.1875283446712, 2.8328344671201813, 2, 886135, 62464], [0, 0, "Glacier Four clear of the seal. Close iris.", 43.200362811791386, 2.1130158730158732, 2, 952568, 46592], [0, 0, "Seal it up behind Glacier Four.", 45.493378684807254, 1.4048072562358276, 2, 1003129, 30976], [4, 0, "Seal it up behind Glacier Four. Copy.", 47.07818594104308, 1.9272562358276644, 2, 1038074, 42496], [0, 0, "Myco Seven clear of the seal. Close iris.", 49.18544217687075, 2.2407256235827666, 2, 1084539, 49408], [0, 0, "Seal it up behind Myco Seven.", 51.60616780045351, 1.2887074829931973, 2, 1137916, 28416], [4, 0, "Seal it up behind Myco Seven. Copy.", 53.074875283446715, 2.0317460317460316, 2, 1170301, 44800], [0, 0, "Brass Twelve clear of the seal. Close iris.", 55.28662131519275, 2.136235827664399, 2, 1219070, 47104], [0, 0, "Seal it up behind Brass Twelve.", 57.60285714285714, 1.5209070294784581, 2, 1270143, 33536], [4, 0, "Seal it up behind Brass Twelve. Copy.", 59.3037641723356, 1.8692063492063493, 2, 1307648, 41216], [0, 0, "Dune Nine clear of the seal. Close iris.", 61.35297052154195, 2.020136054421769, 2, 1352833, 44544], [0, 0, "Seal it up behind Dune Nine.", 63.55310657596372, 1.2770975056689342, 2, 1401346, 28160], [4, 0, "Seal it up behind Dune Nine. Copy.", 65.01020408163265, 1.9272562358276644, 2, 1433475, 42496], [0, 0, "Void Zero clear of the seal. Close iris.", 0.08, 2.136235827664399, 3, 1764, 47104], [0, 0, "Seal it up behind Void Zero.", 2.396235827664399, 1.3467573696145125, 3, 52837, 29696], [4, 0, "Seal it up behind Void Zero. Copy.", 3.9229931972789114, 1.9156462585034013, 3, 86502, 42240], [0, 0, "Shuttle Eight clear of the seal. Close iris.", 6.018639455782313, 2.0317460317460316, 3, 132711, 44800], [0, 0, "Seal it up behind Shuttle Eight.", 8.230385487528345, 1.3351473922902495, 3, 181480, 29440], [4, 0, "Seal it up behind Shuttle Eight. Copy.", 9.745532879818594, 1.8924263038548752, 3, 214889, 41728], [0, 0, "Unknown visitor clear of the seal. Close iris.", 11.81795918367347, 2.2523356009070294, 3, 260586, 49664], [0, 0, "Seal it up behind Unknown visitor.", 14.250294784580499, 1.486077097505669, 3, 314219, 32768], [4, 0, "Seal it up behind Unknown visitor. Copy.", 15.916371882086167, 2.089795918367347, 3, 350956, 46080], [0, 1, "Shunter, couple up to Glacier Four.", 18.186167800453514, 1.4628571428571429, 3, 401005, 32256], [0, 1, "Bring Glacier Four to the wash shed.", 19.829024943310657, 1.486077097505669, 3, 437230, 32768], [4, 1, "Bring Glacier Four to the wash shed. Copy.", 21.495102040816327, 2.0085260770975055, 3, 473967, 44288], [0, 1, "Shunter, couple up to Myco Seven.", 23.683628117913834, 1.5441269841269842, 3, 522224, 34048], [0, 1, "Bring Myco Seven to the wash shed.", 25.407755102040817, 1.6602267573696146, 3, 560241, 36608], [4, 1, "Bring Myco Seven to the wash shed. Copy.", 27.24798185941043, 2.0085260770975055, 3, 600818, 44288], [0, 1, "Shunter, couple up to Brass Twelve.", 29.436507936507937, 1.474467120181406, 3, 649075, 32512], [0, 1, "Bring Brass Twelve to the wash shed.", 31.09097505668934, 1.509297052154195, 3, 685556, 33280], [4, 1, "Bring Brass Twelve to the wash shed. Copy.", 32.78027210884354, 1.9736961451247166, 3, 722805, 43520], [0, 1, "Shunter, couple up to Dune Nine.", 34.93396825396825, 1.3583673469387756, 3, 770294, 29952], [0, 1, "Bring Dune Nine to the wash shed.", 36.47233560090703, 1.3235374149659864, 3, 804215, 29184], [4, 1, "Bring Dune Nine to the wash shed. Copy.", 37.97587301587301, 1.9040362811791383, 3, 837368, 41984], [0, 1, "Shunter, couple up to Void Zero.", 40.05990929705215, 1.5441269841269842, 3, 883321, 34048], [0, 1, "Bring Void Zero to the wash shed.", 41.78403628117914, 1.5441269841269842, 3, 921338, 34048], [4, 1, "Bring Void Zero to the wash shed. Copy.", 43.50816326530612, 2.10140589569161, 3, 959355, 46336], [0, 1, "Shunter, couple up to Shuttle Eight.", 45.78956916099773, 1.3351473922902495, 3, 1009660, 29440], [0, 1, "Bring Shuttle Eight to the wash shed.", 47.30471655328798, 1.4164172335600906, 3, 1043069, 31232], [4, 1, "Bring Shuttle Eight to the wash shed. Copy.", 48.90113378684807, 1.9040362811791383, 3, 1078270, 41984], [0, 1, "Shunter, couple up to Unknown visitor.", 50.98517006802721, 1.8343764172335602, 3, 1124223, 40448], [0, 1, "Bring Unknown visitor to the wash shed.", 52.99954648526077, 1.6370068027210884, 3, 1168640, 36096], [4, 1, "Bring Unknown visitor to the wash shed. Copy.", 54.81655328798186, 2.1942857142857144, 3, 1208705, 48384], [2, 1, "Mist pressure good. Washing Glacier Four.", 57.19083900226757, 1.8924263038548752, 3, 1261058, 41728], [2, 1, "Foam on. Scrub the hull of Glacier Four.", 59.26326530612245, 1.799546485260771, 3, 1306755, 39680], [9, 1, "Foam on. Scrub the hull of Glacier Four. Copy.", 0.08, 2.391655328798186, 4, 1764, 52736], [2, 1, "Mist pressure good. Washing Myco Seven.", 2.651655328798186, 1.8575963718820863, 4, 58469, 40960], [2, 1, "Foam on. Scrub the hull of Myco Seven.", 4.6892517006802725, 1.6602267573696146, 4, 103398, 36608], [9, 1, "Foam on. Scrub the hull of Myco Seven. Copy.", 6.529478458049887, 2.380045351473923, 4, 143975, 52480], [2, 1, "Mist pressure good. Washing Brass Twelve.", 9.08952380952381, 1.9272562358276644, 4, 200424, 42496], [2, 1, "Foam on. Scrub the hull of Brass Twelve.", 11.196780045351474, 1.822766439909297, 4, 246889, 40192], [9, 1, "Foam on. Scrub the hull of Brass Twelve. Copy.", 13.199546485260772, 2.426485260770975, 4, 291050, 53504], [2, 1, "Mist pressure good. Washing Dune Nine.", 15.806031746031746, 1.7531065759637188, 4, 348523, 38656], [2, 1, "Foam on. Scrub the hull of Dune Nine.", 17.739138321995465, 1.6370068027210884, 4, 391148, 36096], [9, 1, "Foam on. Scrub the hull of Dune Nine. Copy.", 19.556145124716554, 2.2291156462585033, 4, 431213, 49152], [2, 1, "Mist pressure good. Washing Void Zero.", 21.965260770975057, 1.787936507936508, 4, 484334, 39424], [2, 1, "Foam on. Scrub the hull of Void Zero.", 23.933197278911564, 1.7531065759637188, 4, 527727, 38656], [9, 1, "Foam on. Scrub the hull of Void Zero. Copy.", 25.866303854875284, 2.2639455782312927, 4, 570352, 49920], [2, 1, "Mist pressure good. Washing Shuttle Eight.", 28.310249433106577, 1.6370068027210884, 4, 624241, 36096], [2, 1, "Foam on. Scrub the hull of Shuttle Eight.", 30.127256235827666, 1.5789569160997732, 4, 664306, 34816], [9, 1, "Foam on. Scrub the hull of Shuttle Eight. Copy.", 31.88621315192744, 2.2871655328798184, 4, 703091, 50432], [2, 1, "Mist pressure good. Washing Unknown visitor.", 34.353378684807254, 1.9388662131519274, 4, 757492, 42752], [2, 1, "Foam on. Scrub the hull of Unknown visitor.", 36.472244897959186, 1.8575963718820863, 4, 804213, 40960], [9, 1, "Foam on. Scrub the hull of Unknown visitor. Copy.", 38.50984126984127, 2.4729251700680273, 4, 849142, 54528], [2, 1, "Glacier Four hold for inspection.", 41.1627664399093, 1.4396371882086167, 4, 907639, 31744], [2, 1, "Checking Glacier Four for traces.", 42.78240362811791, 1.4280272108843537, 4, 943352, 31488], [9, 1, "Checking Glacier Four for traces. Copy.", 44.39043083900227, 2.124625850340136, 4, 978809, 46848], [2, 1, "Myco Seven hold for inspection.", 46.6950566893424, 1.4396371882086167, 4, 1029626, 31744], [2, 1, "Checking Myco Seven for traces.", 48.31469387755102, 1.5789569160997732, 4, 1065339, 34816], [9, 1, "Checking Myco Seven for traces. Copy.", 50.07365079365079, 2.124625850340136, 4, 1104124, 46848], [2, 1, "Brass Twelve hold for inspection.", 52.37827664399093, 1.3119274376417234, 4, 1154941, 28928], [2, 1, "Checking Brass Twelve for traces.", 53.87020408163265, 1.4396371882086167, 4, 1187838, 31744], [9, 1, "Checking Brass Twelve for traces. Copy.", 55.48984126984127, 2.0317460317460316, 4, 1223551, 44800], [2, 1, "Dune Nine hold for inspection.", 57.7015873015873, 1.207437641723356, 4, 1272320, 26624], [2, 1, "Checking Dune Nine for traces.", 59.089024943310655, 1.3467573696145125, 4, 1302913, 29696], [9, 1, "Checking Dune Nine for traces. Copy.", 60.61578231292517, 1.8575963718820863, 4, 1336578, 40960], [2, 1, "Void Zero hold for inspection.", 62.65337868480726, 1.4164172335600906, 4, 1381507, 31232], [2, 1, "Checking Void Zero for traces.", 0.08, 1.474467120181406, 5, 1764, 32512], [9, 1, "Checking Void Zero for traces. Copy.", 1.734467120181406, 2.043356009070295, 5, 38245, 45056], [2, 1, "Shuttle Eight hold for inspection.", 3.9578231292517008, 1.2770975056689342, 5, 87270, 28160], [2, 1, "Checking Shuttle Eight for traces.", 5.414920634920635, 1.3931972789115645, 5, 119399, 30720], [9, 1, "Checking Shuttle Eight for traces. Copy.", 6.988117913832199, 2.020136054421769, 5, 154088, 44544], [2, 1, "Unknown visitor hold for inspection.", 9.188253968253969, 1.474467120181406, 5, 202601, 32512], [2, 1, "Checking Unknown visitor for traces.", 10.842721088435374, 1.6021768707482993, 5, 239082, 35328], [9, 1, "Checking Unknown visitor for traces. Copy.", 12.624897959183674, 2.124625850340136, 5, 278379, 46848], [2, 2, "Glacier Four clean. Releasing to customs.", 14.92952380952381, 2.0085260770975055, 5, 329196, 44288], [2, 2, "Scans negative. Clear Glacier Four.", 17.118049886621314, 1.6834467120181407, 5, 377453, 37120], [9, 2, "Scans negative. Clear Glacier Four. Copy.", 18.981496598639456, 2.2871655328798184, 5, 418542, 50432], [2, 2, "Myco Seven clean. Releasing to customs.", 21.448662131519274, 2.043356009070295, 5, 472943, 45056], [2, 2, "Scans negative. Clear Myco Seven.", 23.672018140589568, 1.6718367346938776, 5, 521968, 36864], [9, 2, "Scans negative. Clear Myco Seven. Copy.", 25.523854875283448, 2.2871655328798184, 5, 562801, 50432], [2, 2, "Brass Twelve clean. Releasing to customs.", 27.991020408163266, 2.078185941043084, 5, 617202, 45824], [2, 2, "Scans negative. Clear Brass Twelve.", 30.24920634920635, 1.799546485260771, 5, 666995, 39680], [9, 2, "Scans negative. Clear Brass Twelve. Copy.", 32.22875283446712, 2.380045351473923, 5, 710644, 52480], [2, 2, "Dune Nine clean. Releasing to customs.", 34.78879818594104, 1.9272562358276644, 5, 767093, 42496], [2, 2, "Scans negative. Clear Dune Nine.", 36.89605442176871, 1.555736961451247, 5, 813558, 34304], [9, 2, "Scans negative. Clear Dune Nine. Copy.", 38.631791383219955, 2.2871655328798184, 5, 851831, 50432], [2, 2, "Void Zero clean. Releasing to customs.", 41.09895691609977, 2.020136054421769, 5, 906232, 44544], [2, 2, "Scans negative. Clear Void Zero.", 43.29909297052154, 1.6718367346938776, 5, 954745, 36864], [9, 2, "Scans negative. Clear Void Zero. Copy.", 45.15092970521542, 2.36843537414966, 5, 995578, 52224], [2, 2, "Shuttle Eight clean. Releasing to customs.", 47.69936507936508, 1.8575963718820863, 5, 1051771, 40960], [2, 2, "Scans negative. Clear Shuttle Eight.", 49.73696145124717, 1.6253968253968254, 5, 1096700, 35840], [9, 2, "Scans negative. Clear Shuttle Eight. Copy.", 51.54235827664399, 2.124625850340136, 5, 1136509, 46848], [2, 2, "Unknown visitor clean. Releasing to customs.", 53.846984126984125, 2.0549659863945577, 5, 1187326, 45312], [2, 2, "Scans negative. Clear Unknown visitor.", 56.08195011337868, 1.822766439909297, 5, 1236607, 40192], [9, 2, "Scans negative. Clear Unknown visitor. Copy.", 58.08471655328798, 2.5309750566893423, 5, 1280768, 55808], [0, 2, "Crane Five, load Glacier Four.", 60.795691609977325, 1.5673469387755101, 5, 1340545, 34560], [0, 2, "Seal the freight for Glacier Four.", 62.54303854875283, 1.4512471655328798, 5, 1379074, 32000], [4, 2, "Seal the freight for Glacier Four. Copy.", 64.17428571428572, 1.9388662131519274, 5, 1415043, 42752], [0, 2, "Crane Five, load Myco Seven.", 0.08, 1.497687074829932, 6, 1764, 33024], [0, 2, "Seal the freight for Myco Seven.", 1.757687074829932, 1.3699773242630386, 6, 38757, 30208], [4, 2, "Seal the freight for Myco Seven. Copy.", 3.3076643990929706, 1.9388662131519274, 6, 72934, 42752], [0, 2, "Crane Five, load Brass Twelve.", 5.426530612244898, 1.6370068027210884, 6, 119655, 36096], [0, 2, "Seal the freight for Brass Twelve.", 7.243537414965987, 1.4164172335600906, 6, 159720, 31232], [4, 2, "Seal the freight for Brass Twelve. Copy.", 8.839954648526078, 1.9504761904761905, 6, 194921, 43008], [0, 2, "Crane Five, load Dune Nine.", 10.970430839002267, 1.3003174603174603, 6, 241898, 28672], [0, 2, "Seal the freight for Dune Nine.", 12.450748299319727, 1.195827664399093, 6, 274539, 26368], [4, 2, "Seal the freight for Dune Nine. Copy.", 13.82657596371882, 1.7647165532879818, 6, 304876, 38912], [0, 2, "Crane Five, load Void Zero.", 15.771292517006803, 1.8692063492063493, 6, 347757, 41216], [0, 2, "Seal the freight for Void Zero.", 17.820498866213153, 1.3815873015873017, 6, 392942, 30464], [4, 2, "Seal the freight for Void Zero. Copy.", 19.382086167800452, 1.8575963718820863, 6, 427375, 40960], [0, 2, "Crane Five, load Shuttle Eight.", 21.41968253968254, 1.3583673469387756, 6, 472304, 29952], [0, 2, "Seal the freight for Shuttle Eight.", 22.958049886621314, 1.2770975056689342, 6, 506225, 28160], [4, 2, "Seal the freight for Shuttle Eight. Copy.", 24.41514739229025, 1.6718367346938776, 6, 538354, 36864], [0, 2, "Crane Five, load Unknown visitor.", 26.266984126984127, 1.9969160997732427, 6, 579187, 44032], [0, 2, "Seal the freight for Unknown visitor.", 28.44390022675737, 1.3931972789115645, 6, 627188, 30720], [4, 2, "Seal the freight for Unknown visitor. Copy.", 30.017097505668936, 2.089795918367347, 6, 661877, 46080], [1, 3, "Recharging bank for Glacier Four.", 32.28689342403628, 1.474467120181406, 6, 711926, 32512], [1, 3, "Cooling fins clear. Power up for Glacier Four.", 33.94136054421769, 2.124625850340136, 6, 748407, 46848], [8, 3, "Cooling fins clear. Power up for Glacier Four. Copy.", 36.245986394557825, 2.8792743764172335, 6, 799224, 63488], [1, 3, "Recharging bank for Myco Seven.", 39.30526077097505, 1.509297052154195, 6, 866681, 33280], [1, 3, "Cooling fins clear. Power up for Myco Seven.", 40.99455782312925, 2.124625850340136, 6, 903930, 46848], [8, 3, "Cooling fins clear. Power up for Myco Seven. Copy.", 43.299183673469386, 2.9605442176870747, 6, 954747, 65280], [1, 3, "Recharging bank for Brass Twelve.", 46.439727891156465, 1.4396371882086167, 6, 1023996, 31744], [1, 3, "Cooling fins clear. Power up for Brass Twelve.", 48.05936507936508, 2.147845804988662, 6, 1059709, 47360], [8, 3, "Cooling fins clear. Power up for Brass Twelve. Copy.", 50.38721088435374, 2.8908843537414968, 6, 1111038, 63744], [1, 3, "Recharging bank for Dune Nine.", 53.45809523809524, 1.4048072562358276, 6, 1178751, 30976], [1, 3, "Cooling fins clear. Power up for Dune Nine.", 55.04290249433107, 1.9156462585034013, 6, 1213696, 42240], [8, 3, "Cooling fins clear. Power up for Dune Nine. Copy.", 57.13854875283447, 2.716734693877551, 6, 1259905, 59904], [1, 3, "Recharging bank for Void Zero.", 60.035283446712015, 1.4628571428571429, 6, 1323778, 32256], [1, 3, "Cooling fins clear. Power up for Void Zero.", 61.67814058956916, 2.124625850340136, 6, 1360003, 46848], [8, 3, "Cooling fins clear. Power up for Void Zero. Copy.", 0.08, 2.8560544217687074, 7, 1764, 62976], [1, 3, "Recharging bank for Shuttle Eight.", 3.1160544217687076, 1.474467120181406, 7, 68709, 32512], [1, 3, "Cooling fins clear. Power up for Shuttle Eight.", 4.770521541950114, 1.9388662131519274, 7, 105190, 42752], [8, 3, "Cooling fins clear. Power up for Shuttle Eight. Copy.", 6.889387755102041, 2.8676643990929707, 7, 151911, 63232], [1, 3, "Recharging bank for Unknown visitor.", 9.937052154195012, 1.497687074829932, 7, 219112, 33024], [1, 3, "Cooling fins clear. Power up for Unknown visitor.", 11.614739229024943, 2.147845804988662, 7, 256105, 47360], [8, 3, "Cooling fins clear. Power up for Unknown visitor. Copy.", 13.942585034013605, 3.0998639455782313, 7, 307434, 68352], [0, 0, "Outbound path locked for Glacier Four.", 17.222448979591835, 1.7066666666666668, 7, 379755, 37632], [0, 0, "Spin up the ring for Glacier Four.", 19.109115646258502, 1.4164172335600906, 7, 421356, 31232], [4, 0, "Spin up the ring for Glacier Four. Copy.", 20.705532879818595, 2.020136054421769, 7, 456557, 44544], [0, 0, "Outbound path locked for Myco Seven.", 22.905668934240364, 1.811156462585034, 7, 505070, 39936], [0, 0, "Spin up the ring for Myco Seven.", 24.896825396825395, 1.5325170068027212, 7, 548975, 33792], [4, 0, "Spin up the ring for Myco Seven. Copy.", 26.60934240362812, 2.0549659863945577, 7, 586736, 45312], [0, 0, "Outbound path locked for Brass Twelve.", 28.844308390022675, 1.7298866213151927, 7, 636017, 38144], [0, 0, "Spin up the ring for Brass Twelve.", 30.754195011337867, 1.474467120181406, 7, 678130, 32512], [4, 0, "Spin up the ring for Brass Twelve. Copy.", 32.40866213151927, 2.043356009070295, 7, 714611, 45056], [0, 0, "Outbound path locked for Dune Nine.", 34.63201814058957, 1.6486167800453515, 7, 763636, 36352], [0, 0, "Spin up the ring for Dune Nine.", 36.460634920634924, 1.253877551020408, 7, 803957, 27648], [4, 0, "Spin up the ring for Dune Nine. Copy.", 37.89451247165533, 1.8459863945578232, 7, 835574, 40704], [0, 0, "Outbound path locked for Void Zero.", 39.92049886621315, 1.7182766439909296, 7, 880247, 37888], [0, 0, "Spin up the ring for Void Zero.", 41.818775510204084, 1.4396371882086167, 7, 922104, 31744], [4, 0, "Spin up the ring for Void Zero. Copy.", 43.4384126984127, 2.0549659863945577, 7, 957817, 45312], [0, 0, "Outbound path locked for Shuttle Eight.", 45.673378684807254, 1.6253968253968254, 7, 1007098, 35840], [0, 0, "Spin up the ring for Shuttle Eight.", 47.47877551020408, 1.4396371882086167, 7, 1046907, 31744], [4, 0, "Spin up the ring for Shuttle Eight. Copy.", 49.0984126984127, 1.9156462585034013, 7, 1082620, 42240], [0, 0, "Outbound path locked for Unknown visitor.", 51.1940589569161, 1.8924263038548752, 7, 1128829, 41728], [0, 0, "Spin up the ring for Unknown visitor.", 53.26648526077098, 1.5325170068027212, 7, 1174526, 33792], [4, 0, "Spin up the ring for Unknown visitor. Copy.", 54.9790022675737, 2.089795918367347, 7, 1212287, 46080], [3, 0, "Glacier Four departing. See you next shift.", 57.24879818594104, 1.8459863945578232, 7, 1262336, 40704], [3, 0, "Glacier Four leaving your reality.", 59.27478458049887, 1.486077097505669, 7, 1307009, 32768], [10, 0, "Glacier Four leaving your reality. Copy.", 60.94086167800454, 1.9969160997732427, 7, 1343746, 44032], [3, 0, "Myco Seven departing. See you next shift.", 63.117777777777775, 1.8459863945578232, 7, 1391747, 40704], [3, 0, "Myco Seven leaving your reality.", 0.08, 1.474467120181406, 8, 1764, 32512], [10, 0, "Myco Seven leaving your reality. Copy.", 1.734467120181406, 2.0317460317460316, 8, 38245, 44800], [3, 0, "Brass Twelve departing. See you next shift.", 3.9462131519274375, 1.8692063492063493, 8, 87014, 41216], [3, 0, "Brass Twelve leaving your reality.", 5.995419501133787, 1.3119274376417234, 8, 132199, 28928], [10, 0, "Brass Twelve leaving your reality. Copy.", 7.48734693877551, 1.9388662131519274, 8, 165096, 42752], [3, 0, "Dune Nine departing. See you next shift.", 9.606213151927438, 1.7066666666666668, 8, 211817, 37632], [3, 0, "Dune Nine leaving your reality.", 11.492879818594105, 1.2654875283446712, 8, 253418, 27904], [10, 0, "Dune Nine leaving your reality. Copy.", 12.938367346938776, 1.8692063492063493, 8, 285291, 41216], [3, 0, "Void Zero departing. See you next shift.", 14.987573696145125, 1.8924263038548752, 8, 330476, 41728], [3, 0, "Void Zero leaving your reality.", 17.06, 1.3931972789115645, 8, 376173, 30720], [10, 0, "Void Zero leaving your reality. Copy.", 18.633197278911563, 1.9969160997732427, 8, 410862, 44032], [3, 0, "Shuttle Eight departing. See you next shift.", 20.810113378684807, 1.7182766439909296, 8, 458863, 37888], [3, 0, "Shuttle Eight leaving your reality.", 22.708390022675736, 1.3003174603174603, 8, 500720, 28672], [10, 0, "Shuttle Eight leaving your reality. Copy.", 24.1887074829932, 1.811156462585034, 8, 533361, 39936], [3, 0, "Unknown visitor departing. See you next shift.", 26.17986394557823, 1.9388662131519274, 8, 577266, 42752], [3, 0, "Unknown visitor leaving your reality.", 28.29873015873016, 1.509297052154195, 8, 623987, 33280], [10, 0, "Unknown visitor leaving your reality. Copy.", 29.988027210884354, 2.1130158730158732, 8, 661236, 46592], [1, 0, "Glacier Four has crossed. Powering down.", 32.28104308390023, 1.9853061224489796, 8, 711797, 43776], [1, 0, "Signal lost on Glacier Four. Closing up.", 34.446349206349204, 2.043356009070295, 8, 759542, 45056], [8, 0, "Signal lost on Glacier Four. Closing up. Copy.", 36.6697052154195, 2.9605442176870747, 8, 808567, 65280], [1, 0, "Myco Seven has crossed. Powering down.", 39.81024943310658, 2.043356009070295, 8, 877816, 45056], [1, 0, "Signal lost on Myco Seven. Closing up.", 42.03360544217687, 2.043356009070295, 8, 926841, 45056], [8, 0, "Signal lost on Myco Seven. Closing up. Copy.", 44.256961451247165, 2.7747845804988662, 8, 975866, 61184], [1, 0, "Brass Twelve has crossed. Powering down.", 47.21174603174603, 1.822766439909297, 8, 1041019, 40192], [1, 0, "Signal lost on Brass Twelve. Closing up.", 49.214512471655325, 1.9853061224489796, 8, 1085180, 43776], [8, 0, "Signal lost on Brass Twelve. Closing up. Copy.", 51.37981859410431, 2.972154195011338, 8, 1132925, 65536], [1, 0, "Dune Nine has crossed. Powering down.", 54.53197278911565, 1.7066666666666668, 8, 1202430, 37632], [1, 0, "Signal lost on Dune Nine. Closing up.", 56.41863945578231, 1.9272562358276644, 8, 1244031, 42496], [8, 0, "Signal lost on Dune Nine. Closing up. Copy.", 58.525895691609975, 2.7980045351473923, 8, 1290496, 61696], [1, 0, "Void Zero has crossed. Powering down.", 61.50390022675737, 1.811156462585034, 8, 1356161, 39936], [1, 0, "Signal lost on Void Zero. Closing up.", 63.495056689342405, 1.9504761904761905, 8, 1400066, 43008], [8, 0, "Signal lost on Void Zero. Closing up. Copy.", 65.62553287981859, 2.8328344671201813, 8, 1447043, 62464], [1, 0, "Shuttle Eight has crossed. Powering down.", 0.08, 1.799546485260771, 9, 1764, 39680], [1, 0, "Signal lost on Shuttle Eight. Closing up.", 2.0595464852607708, 1.9736961451247166, 9, 45413, 43520], [8, 0, "Signal lost on Shuttle Eight. Closing up. Copy.", 4.213242630385488, 2.8792743764172335, 9, 92902, 63488], [1, 0, "Unknown visitor has crossed. Powering down.", 7.272517006802721, 2.020136054421769, 9, 160359, 44544], [1, 0, "Signal lost on Unknown visitor. Closing up.", 9.47265306122449, 2.0549659863945577, 9, 208872, 45312], [8, 0, "Signal lost on Unknown visitor. Closing up. Copy.", 11.707619047619048, 2.9605442176870747, 9, 258153, 65280], [2, 1, "Sweep the rails behind Glacier Four.", 14.848163265306123, 1.5905668934240362, 9, 327402, 35072], [2, 1, "Haz Two, clear the route of Glacier Four.", 16.61873015873016, 1.811156462585034, 9, 366443, 39936], [9, 1, "Haz Two, clear the route of Glacier Four. Copy.", 18.609886621315194, 2.3568253968253967, 9, 410348, 51968], [2, 1, "Sweep the rails behind Myco Seven.", 21.14671201814059, 1.4628571428571429, 9, 466285, 32256], [2, 1, "Haz Two, clear the route of Myco Seven.", 22.789569160997733, 1.9040362811791383, 9, 502510, 41984], [9, 1, "Haz Two, clear the route of Myco Seven. Copy.", 24.87360544217687, 2.391655328798186, 9, 548463, 52736], [2, 1, "Sweep the rails behind Brass Twelve.", 27.445260770975057, 1.5673469387755101, 9, 605168, 34560], [2, 1, "Haz Two, clear the route of Brass Twelve.", 29.19260770975057, 2.0549659863945577, 9, 643697, 45312], [9, 1, "Haz Two, clear the route of Brass Twelve. Copy.", 31.427573696145124, 2.403265306122449, 9, 692978, 52992], [2, 1, "Sweep the rails behind Dune Nine.", 34.01083900226757, 1.3583673469387756, 9, 749939, 29952], [2, 1, "Haz Two, clear the route of Dune Nine.", 35.54920634920635, 1.5209070294784581, 9, 783860, 33536], [9, 1, "Haz Two, clear the route of Dune Nine. Copy.", 37.25011337868481, 2.1130158730158732, 9, 821365, 46592], [2, 1, "Sweep the rails behind Void Zero.", 39.543129251700684, 1.509297052154195, 9, 871926, 33280], [2, 1, "Haz Two, clear the route of Void Zero.", 41.23242630385487, 1.7182766439909296, 9, 909175, 37888], [9, 1, "Haz Two, clear the route of Void Zero. Copy.", 43.130702947845805, 2.2058956916099772, 9, 951032, 48640], [2, 1, "Sweep the rails behind Shuttle Eight.", 45.51659863945578, 1.3815873015873017, 9, 1003641, 30464], [2, 1, "Haz Two, clear the route of Shuttle Eight.", 47.07818594104308, 1.811156462585034, 9, 1038074, 39936], [9, 1, "Haz Two, clear the route of Shuttle Eight. Copy.", 49.06934240362812, 2.2407256235827666, 9, 1081979, 49408], [2, 1, "Sweep the rails behind Unknown visitor.", 51.49006802721088, 1.6718367346938776, 9, 1135356, 36864], [2, 1, "Haz Two, clear the route of Unknown visitor.", 53.341904761904765, 1.9388662131519274, 9, 1176189, 42752], [9, 1, "Haz Two, clear the route of Unknown visitor. Copy.", 55.46077097505669, 2.48453514739229, 9, 1222910, 54784], [1, 3, "Phase change pending after Glacier Four.", 58.12530612244898, 1.7763265306122449, 9, 1281663, 39168], [1, 3, "Tracking a shift beyond Glacier Four.", 60.08163265306123, 1.5673469387755101, 9, 1324800, 34560], [8, 3, "Tracking a shift beyond Glacier Four. Copy.", 61.828979591836735, 2.414875283446712, 9, 1363329, 53248], [1, 3, "Phase change pending after Myco Seven.", 64.42385487528345, 1.7182766439909296, 9, 1420546, 37888], [1, 3, "Tracking a shift beyond Myco Seven.", 66.32213151927438, 1.5673469387755101, 9, 1462403, 34560], [8, 3, "Tracking a shift beyond Myco Seven. Copy.", 0.08, 2.2871655328798184, 10, 1764, 50432], [1, 3, "Phase change pending after Brass Twelve.", 2.5471655328798186, 1.7182766439909296, 10, 56165, 37888], [1, 3, "Tracking a shift beyond Brass Twelve.", 4.445442176870748, 1.5325170068027212, 10, 98022, 33792], [8, 3, "Tracking a shift beyond Brass Twelve. Copy.", 6.157959183673469, 2.414875283446712, 10, 135783, 53248], [1, 3, "Phase change pending after Dune Nine.", 8.75283446712018, 1.7182766439909296, 10, 193000, 37888], [1, 3, "Tracking a shift beyond Dune Nine.", 10.651111111111112, 1.474467120181406, 10, 234857, 32512], [8, 3, "Tracking a shift beyond Dune Nine. Copy.", 12.305578231292516, 2.182675736961451, 10, 271338, 48128], [1, 3, "Phase change pending after Void Zero.", 14.668253968253968, 2.2175056689342405, 10, 323435, 48896], [1, 3, "Tracking a shift beyond Void Zero.", 17.065759637188208, 1.5209070294784581, 10, 376300, 33536], [8, 3, "Tracking a shift beyond Void Zero. Copy.", 18.766666666666666, 2.403265306122449, 10, 413805, 52992], [1, 3, "Phase change pending after Shuttle Eight.", 21.349931972789115, 1.7066666666666668, 10, 470766, 37632], [1, 3, "Tracking a shift beyond Shuttle Eight.", 23.23659863945578, 1.486077097505669, 10, 512367, 32768], [8, 3, "Tracking a shift beyond Shuttle Eight. Copy.", 24.902675736961452, 2.1942857142857144, 10, 549104, 48384], [1, 3, "Phase change pending after Unknown visitor.", 27.276961451247164, 1.811156462585034, 10, 601457, 39936], [1, 3, "Tracking a shift beyond Unknown visitor.", 29.2681179138322, 1.6137868480725623, 10, 645362, 35584], [8, 3, "Tracking a shift beyond Unknown visitor. Copy.", 31.061904761904763, 2.589024943310658, 10, 684915, 57088], [0, 0, "Interlock active. Glacier Four stand by.", 33.83092970521542, 2.2058956916099772, 10, 745972, 48640], [0, 0, "Hold Glacier Four at the signal.", 36.2168253968254, 1.3583673469387756, 10, 798581, 29952], [4, 0, "Hold Glacier Four at the signal. Copy.", 37.75519274376417, 1.8343764172335602, 10, 832502, 40448], [0, 0, "Interlock active. Myco Seven stand by.", 39.76956916099773, 2.3219954648526078, 10, 876919, 51200], [0, 0, "Hold Myco Seven at the signal.", 42.27156462585034, 1.4512471655328798, 10, 932088, 32000], [4, 0, "Hold Myco Seven at the signal. Copy.", 43.90281179138322, 1.9388662131519274, 10, 968057, 42752], [0, 0, "Interlock active. Brass Twelve stand by.", 46.02167800453515, 2.0317460317460316, 10, 1014778, 44800], [0, 0, "Hold Brass Twelve at the signal.", 48.23342403628118, 1.4628571428571429, 10, 1063547, 32256], [4, 0, "Hold Brass Twelve at the signal. Copy.", 49.876281179138324, 1.9156462585034013, 10, 1099772, 42240], [0, 0, "Interlock active. Dune Nine stand by.", 51.971927437641725, 2.020136054421769, 10, 1145981, 44544], [0, 0, "Hold Dune Nine at the signal.", 54.172063492063494, 1.1609977324263039, 10, 1194494, 25600], [4, 0, "Hold Dune Nine at the signal. Copy.", 55.513061224489796, 1.7066666666666668, 10, 1224063, 37632], [0, 0, "Interlock active. Void Zero stand by.", 57.39972789115646, 2.124625850340136, 10, 1265664, 46848], [0, 0, "Hold Void Zero at the signal.", 59.7043537414966, 1.4280272108843537, 10, 1316481, 31488], [4, 0, "Hold Void Zero at the signal. Copy.", 61.312380952380956, 1.822766439909297, 10, 1351938, 40192], [0, 0, "Interlock active. Shuttle Eight stand by.", 63.31514739229025, 2.0085260770975055, 10, 1396099, 44288], [0, 0, "Hold Shuttle Eight at the signal.", 0.08, 1.5441269841269842, 11, 1764, 34048], [4, 0, "Hold Shuttle Eight at the signal. Copy.", 1.804126984126984, 1.7647165532879818, 11, 39781, 38912], [0, 0, "Interlock active. Unknown visitor stand by.", 3.748843537414966, 2.1942857142857144, 11, 82662, 48384], [0, 0, "Hold Unknown visitor at the signal.", 6.12312925170068, 1.497687074829932, 11, 135015, 33024], [4, 0, "Hold Unknown visitor at the signal. Copy.", 7.8008163265306125, 2.0317460317460316, 11, 172008, 44800], [3, 2, "Glacier Four doors secured.", 10.012562358276645, 1.230657596371882, 11, 220777, 27136], [3, 2, "Glacier Four ready to roll.", 11.423219954648527, 1.18421768707483, 11, 251882, 26112], [10, 2, "Glacier Four ready to roll. Copy.", 12.787437641723356, 1.799546485260771, 11, 281963, 39680], [3, 2, "Myco Seven doors secured.", 14.766984126984127, 1.4164172335600906, 11, 325612, 31232], [3, 2, "Myco Seven ready to roll.", 16.363401360544216, 1.242267573696145, 11, 360813, 27392], [10, 2, "Myco Seven ready to roll. Copy.", 17.785668934240363, 1.8575963718820863, 11, 392174, 40960], [3, 2, "Brass Twelve doors secured.", 19.823265306122448, 1.2770975056689342, 11, 437103, 28160], [3, 2, "Brass Twelve ready to roll.", 21.280362811791385, 1.18421768707483, 11, 469232, 26112], [10, 2, "Brass Twelve ready to roll. Copy.", 22.644580498866212, 1.787936507936508, 11, 499313, 39424], [3, 2, "Dune Nine doors secured.", 24.612517006802722, 1.1029478458049886, 11, 542706, 24320], [3, 2, "Dune Nine ready to roll.", 25.89546485260771, 1.0797278911564625, 11, 570995, 23808], [10, 2, "Dune Nine ready to roll. Copy.", 27.15519274376417, 1.6021768707482993, 11, 598772, 35328], [3, 2, "Void Zero doors secured.", 28.937369614512473, 1.2770975056689342, 11, 638069, 28160], [3, 2, "Void Zero ready to roll.", 30.394467120181407, 1.2770975056689342, 11, 670198, 28160], [10, 2, "Void Zero ready to roll. Copy.", 31.85156462585034, 1.7414965986394557, 11, 702327, 38400], [3, 2, "Shuttle Eight doors secured.", 33.773061224489794, 1.1493877551020408, 11, 744696, 25344], [3, 2, "Shuttle Eight ready to roll.", 35.102448979591834, 1.1029478458049886, 11, 774009, 24320], [10, 2, "Shuttle Eight ready to roll. Copy.", 36.385396825396825, 1.6486167800453515, 11, 802298, 36352], [3, 2, "Unknown visitor doors secured.", 38.214013605442176, 1.3815873015873017, 11, 842619, 30464], [3, 2, "Unknown visitor ready to roll.", 39.77560090702948, 1.3931972789115645, 11, 877052, 30720], [10, 2, "Unknown visitor ready to roll. Copy.", 41.34879818594104, 1.9388662131519274, 11, 911741, 42752], [1, 3, "Monitoring flux around Glacier Four.", 43.46766439909297, 1.6486167800453515, 11, 958462, 36352], [1, 3, "Field looks stable for Glacier Four.", 45.29628117913832, 1.555736961451247, 11, 998783, 34304], [8, 3, "Field looks stable for Glacier Four. Copy.", 47.03201814058957, 2.2058956916099772, 11, 1037056, 48640], [1, 3, "Monitoring flux around Myco Seven.", 49.417913832199545, 1.6602267573696146, 11, 1089665, 36608], [1, 3, "Field looks stable for Myco Seven.", 51.25814058956916, 1.5905668934240362, 11, 1130242, 35072], [8, 3, "Field looks stable for Myco Seven. Copy.", 53.0287074829932, 2.2987755102040817, 11, 1169283, 50688], [1, 3, "Monitoring flux around Brass Twelve.", 0.08, 1.5789569160997732, 12, 1764, 34816], [1, 3, "Field looks stable for Brass Twelve.", 1.8389569160997732, 1.474467120181406, 12, 40549, 32512], [8, 3, "Field looks stable for Brass Twelve. Copy.", 3.493424036281179, 2.2755555555555556, 12, 77030, 50176], [1, 3, "Monitoring flux around Dune Nine.", 5.948979591836735, 1.5441269841269842, 12, 131175, 34048], [1, 3, "Field looks stable for Dune Nine.", 7.673106575963719, 1.4048072562358276, 12, 169192, 30976], [8, 3, "Field looks stable for Dune Nine. Copy.", 9.257913832199547, 2.066575963718821, 12, 204137, 45568], [1, 3, "Monitoring flux around Void Zero.", 11.504489795918367, 1.6602267573696146, 12, 253674, 36608], [1, 3, "Field looks stable for Void Zero.", 13.344716553287983, 1.555736961451247, 12, 294251, 34304], [8, 3, "Field looks stable for Void Zero. Copy.", 15.08045351473923, 2.2523356009070294, 12, 332524, 49664], [1, 3, "Monitoring flux around Shuttle Eight.", 17.512789115646257, 1.6370068027210884, 12, 386157, 36096], [1, 3, "Field looks stable for Shuttle Eight.", 19.329795918367346, 1.3467573696145125, 12, 426222, 29696], [8, 3, "Field looks stable for Shuttle Eight. Copy.", 20.85655328798186, 2.10140589569161, 12, 459887, 46336], [1, 3, "Monitoring flux around Unknown visitor.", 23.13795918367347, 1.6370068027210884, 12, 510192, 36096], [1, 3, "Field looks stable for Unknown visitor.", 24.95496598639456, 1.5789569160997732, 12, 550257, 34816], [8, 3, "Field looks stable for Unknown visitor. Copy.", 26.713922902494332, 2.3336054421768706, 12, 589042, 51456], [0, 2, "Customs, prepare for Glacier Four.", 29.227528344671203, 1.5905668934240362, 12, 644467, 35072], [0, 2, "Open the gates for Glacier Four.", 30.99809523809524, 1.3467573696145125, 12, 683508, 29696], [4, 2, "Open the gates for Glacier Four. Copy.", 32.524852607709754, 1.8459863945578232, 12, 717173, 40704], [0, 2, "Customs, prepare for Myco Seven.", 34.55083900226757, 1.6370068027210884, 12, 761846, 36096], [0, 2, "Open the gates for Myco Seven.", 36.36784580498866, 1.4164172335600906, 12, 801911, 31232], [4, 2, "Open the gates for Myco Seven. Copy.", 37.96426303854875, 1.9272562358276644, 12, 837112, 42496], [0, 2, "Customs, prepare for Brass Twelve.", 40.07151927437642, 1.6253968253968254, 12, 883577, 35840], [0, 2, "Open the gates for Brass Twelve.", 41.87691609977324, 1.4164172335600906, 12, 923386, 31232], [4, 2, "Open the gates for Brass Twelve. Copy.", 43.473333333333336, 1.8575963718820863, 12, 958587, 40960], [0, 2, "Customs, prepare for Dune Nine.", 45.51092970521542, 1.3931972789115645, 12, 1003516, 30720], [0, 2, "Open the gates for Dune Nine.", 47.08412698412698, 1.18421768707483, 12, 1038205, 26112], [4, 2, "Open the gates for Dune Nine. Copy.", 48.448344671201816, 1.7531065759637188, 12, 1068286, 38656], [0, 2, "Customs, prepare for Void Zero.", 50.381451247165536, 1.6253968253968254, 12, 1110911, 35840], [0, 2, "Open the gates for Void Zero.", 52.186848072562356, 1.3119274376417234, 12, 1150720, 28928], [4, 2, "Open the gates for Void Zero. Copy.", 53.67877551020408, 1.799546485260771, 12, 1183617, 39680], [0, 2, "Customs, prepare for Shuttle Eight.", 55.65832199546485, 1.474467120181406, 12, 1227266, 32512], [0, 2, "Open the gates for Shuttle Eight.", 57.31278911564626, 1.3119274376417234, 12, 1263747, 28928], [4, 2, "Open the gates for Shuttle Eight. Copy.", 0.08, 1.7531065759637188, 13, 1764, 38656], [0, 2, "Customs, prepare for Unknown visitor.", 2.013106575963719, 1.7531065759637188, 13, 44389, 38656], [0, 2, "Open the gates for Unknown visitor.", 3.9462131519274375, 1.509297052154195, 13, 87014, 33280], [4, 2, "Open the gates for Unknown visitor. Copy.", 5.6355102040816325, 2.0317460317460316, 13, 124263, 44800], [1, 3, "Surge on the bus. Shut the iris.", 7.847256235827665, 1.7763265306122449, 13, 173032, 39168], [1, 3, "Surge on the bus. Shut the iris. Acknowledge.", 9.80358276643991, 2.507755102040816, 13, 216169, 55296], [1, 3, "Surge on the bus. Shut the iris. Report when clear.", 12.491337868480725, 2.6006349206349206, 13, 275434, 57344], [1, 3, "Surge on the bus. Shut the iris. Keep this channel open.", 15.271972789115646, 2.8444444444444446, 13, 336747, 62720], [2, 3, "Weather breach. Masks on.", 18.296417233560092, 1.3699773242630386, 13, 403436, 30208], [2, 3, "Weather breach. Masks on. Acknowledge.", 19.84639455782313, 2.10140589569161, 13, 437613, 46336], [2, 3, "Weather breach. Masks on. Report when clear.", 22.127800453514737, 2.2058956916099772, 13, 487918, 48640], [2, 3, "Weather breach. Masks on. Keep this channel open.", 24.513696145124715, 2.380045351473923, 13, 540527, 52480], [2, 1, "Quarantine in effect. Call medical.", 27.07374149659864, 1.5325170068027212, 13, 596976, 33792], [2, 1, "Quarantine in effect. Call medical. Acknowledge.", 28.78625850340136, 2.3103854875283445, 13, 634737, 50944], [2, 1, "Quarantine in effect. Call medical. Report when clear.", 31.276643990929706, 2.461315192743764, 13, 689650, 54272], [2, 1, "Quarantine in effect. Call medical. Keep this channel open.", 33.91795918367347, 2.4380952380952383, 13, 747891, 53760], [0, 0, "Hold the ring. Cat on the line.", 36.53605442176871, 1.3931972789115645, 13, 805620, 30720], [0, 0, "Hold the ring. Cat on the line. Acknowledge.", 38.109251700680275, 2.1942857142857144, 13, 840309, 48384], [0, 0, "Hold the ring. Cat on the line. Report when clear.", 40.48353741496599, 2.36843537414966, 13, 892662, 52224], [0, 0, "Hold the ring. Cat on the line. Keep this channel open.", 43.03197278911565, 2.2523356009070294, 13, 948855, 49664], [1, 3, "High temperature. Send coolant.", 45.46430839002267, 1.6137868480725623, 13, 1002488, 35584], [1, 3, "High temperature. Send coolant. Acknowledge.", 47.25809523809524, 2.345215419501134, 13, 1042041, 51712], [1, 3, "High temperature. Send coolant. Report when clear.", 49.783310657596374, 2.4729251700680273, 13, 1097722, 54528], [1, 3, "High temperature. Send coolant. Keep this channel open.", 52.4362358276644, 2.5541950113378684, 13, 1156219, 56320], [0, 1, "Tanker convoy at the checkpoint.", 55.170430839002265, 1.4628571428571429, 13, 1216508, 32256], [0, 1, "Tanker convoy at the checkpoint. Acknowledge.", 56.81328798185941, 2.4729251700680273, 13, 1252733, 54528], [0, 1, "Tanker convoy at the checkpoint. Report when clear.", 59.46621315192744, 2.2523356009070294, 13, 1311230, 49664], [0, 1, "Tanker convoy at the checkpoint. Keep this channel open.", 61.898548752834465, 2.7747845804988662, 13, 1364863, 61184], [0, 2, "Gallery open. Stay behind the glass.", 64.85333333333334, 1.9620861678004535, 13, 1430016, 43264], [0, 2, "Gallery open. Stay behind the glass. Acknowledge.", 66.99541950113378, 2.6122448979591835, 13, 1477249, 57600], [0, 2, "Gallery open. Stay behind the glass. Report when clear.", 69.78766439909298, 2.7399546485260773, 13, 1538818, 60416], [0, 2, "Gallery open. Stay behind the glass. Keep this channel open.", 72.70761904761905, 2.8444444444444446, 13, 1603203, 62720], [1, 0, "Unknown signature on approach.", 0.08, 1.3351473922902495, 14, 1764, 29440], [1, 0, "Unknown signature on approach. Acknowledge.", 1.5951473922902495, 2.10140589569161, 14, 35173, 46336], [1, 0, "Unknown signature on approach. Report when clear.", 3.8765532879818596, 2.1710657596371883, 14, 85478, 47872], [1, 0, "Unknown signature on approach. Keep this channel open.", 6.227619047619048, 2.36843537414966, 14, 137319, 52224], [0, 0, "Emergency seal drill. Hold traffic.", 8.776054421768707, 1.8924263038548752, 14, 193512, 41728], [0, 0, "Emergency seal drill. Hold traffic. Acknowledge.", 10.848480725623583, 2.6354648526077096, 14, 239209, 58112], [0, 0, "Emergency seal drill. Hold traffic. Report when clear.", 13.663945578231292, 2.786394557823129, 14, 301290, 61440], [0, 0, "Emergency seal drill. Hold traffic. Keep this channel open.", 16.63034013605442, 2.9837641723356008, 14, 366699, 65792], [1, 3, "Static storm. Ground all equipment.", 19.794104308390022, 1.799546485260771, 14, 436460, 39680], [1, 3, "Static storm. Ground all equipment. Acknowledge.", 21.773650793650795, 2.507755102040816, 14, 480109, 55296], [1, 3, "Static storm. Ground all equipment. Report when clear.", 24.46140589569161, 2.647074829931973, 14, 539374, 58368], [1, 3, "Static storm. Ground all equipment. Keep this channel open.", 27.288480725623582, 2.8444444444444446, 14, 601711, 62720], [2, 1, "Full track sweep. Stand clear.", 30.312925170068027, 1.6253968253968254, 14, 668400, 35840], [2, 1, "Full track sweep. Stand clear. Acknowledge.", 32.118321995464854, 2.2755555555555556, 14, 708209, 50176], [2, 1, "Full track sweep. Stand clear. Report when clear.", 34.57387755102041, 2.2987755102040817, 14, 762354, 50688], [2, 1, "Full track sweep. Stand clear. Keep this channel open.", 37.05265306122449, 2.380045351473923, 14, 817011, 52480], [3, 2, "Wait for one more passenger.", 39.612698412698414, 1.253877551020408, 14, 873460, 27648], [3, 2, "Wait for one more passenger. Acknowledge.", 41.04657596371882, 1.8808163265306121, 14, 905077, 41472], [3, 2, "Wait for one more passenger. Report when clear.", 43.107392290249436, 2.159455782312925, 14, 950518, 47616], [3, 2, "Wait for one more passenger. Keep this channel open.", 45.44684807256236, 2.089795918367347, 14, 1002103, 46080], [8, 0, "Glacier four, protect the crossing.", 47.716643990929704, 1.7414965986394557, 14, 1052152, 38400], [8, 0, "Myco seven, protect the crossing.", 49.63814058956916, 1.7647165532879818, 14, 1094521, 38912], [8, 0, "Brass twelve, protect the crossing.", 51.582857142857144, 1.7298866213151927, 14, 1137402, 38144], [8, 0, "Dune nine, protect the crossing.", 53.49274376417234, 1.5673469387755101, 14, 1179515, 34560], [8, 0, "Void zero, protect the crossing.", 55.240090702947846, 1.7414965986394557, 14, 1218044, 38400], [8, 0, "Shuttle eight, protect the crossing.", 57.1615873015873, 1.6137868480725623, 14, 1260413, 35584], [8, 0, "Aurum, protect the crossing.", 58.95537414965986, 1.486077097505669, 14, 1299966, 32768], [9, 0, "Glacier four, track secured.", 60.62145124716553, 1.3699773242630386, 14, 1336703, 30208], [9, 0, "Myco seven, track secured.", 62.17142857142857, 1.4396371882086167, 14, 1370880, 31744], [9, 0, "Brass twelve, track secured.", 63.791065759637185, 1.4048072562358276, 14, 1406593, 30976], [9, 0, "Dune nine, track secured.", 65.37587301587301, 1.195827664399093, 14, 1441538, 26368], [9, 0, "Void zero, track secured.", 66.75170068027211, 1.3467573696145125, 14, 1471875, 29696], [9, 0, "Shuttle eight, track secured.", 0.08, 1.2887074829931973, 15, 1764, 28416], [9, 0, "Aurum, track secured.", 1.5487074829931973, 1.1377777777777778, 15, 34149, 25088], [10, 0, "Glacier four, we have the line.", 2.866485260770975, 1.474467120181406, 15, 63206, 32512], [10, 0, "Myco seven, we have the line.", 4.520952380952381, 1.6370068027210884, 15, 99687, 36096], [10, 0, "Brass twelve, we have the line.", 6.337959183673469, 1.4628571428571429, 15, 139752, 32256], [10, 0, "Dune nine, we have the line.", 7.980816326530612, 1.1609977324263039, 15, 175977, 25600], [10, 0, "Void zero, we have the line.", 9.321814058956916, 1.4048072562358276, 15, 205546, 30976], [10, 0, "Shuttle eight, we have the line.", 10.906621315192744, 1.1377777777777778, 15, 240491, 25088], [10, 0, "Aurum, we have the line.", 12.224399092970522, 1.0448979591836736, 15, 269548, 23040], [9, 1, "Glacier four, stay upwind.", 13.449297052154195, 1.4396371882086167, 15, 296557, 31744], [9, 1, "Myco seven, stay upwind.", 15.068934240362811, 1.4164172335600906, 15, 332270, 31232], [9, 1, "Brass twelve, stay upwind.", 16.665351473922904, 1.3931972789115645, 15, 367471, 30720], [9, 1, "Dune nine, stay upwind.", 18.23854875283447, 1.1145578231292517, 15, 402160, 24576], [9, 1, "Void zero, stay upwind.", 19.533106575963718, 1.3467573696145125, 15, 430705, 29696], [9, 1, "Shuttle eight, stay upwind.", 21.059863945578233, 1.2654875283446712, 15, 464370, 27904], [9, 1, "Aurum, stay upwind.", 22.505351473922904, 1.1261678004535147, 15, 496243, 24832], [10, 1, "Glacier four, closing the path.", 23.811519274376415, 1.497687074829932, 15, 525044, 33024], [10, 1, "Myco seven, closing the path.", 25.48920634920635, 1.5789569160997732, 15, 562037, 34816], [10, 1, "Brass twelve, closing the path.", 27.248163265306122, 1.6602267573696146, 15, 600822, 36608], [10, 1, "Dune nine, closing the path.", 29.088390022675735, 1.2770975056689342, 15, 641399, 28160], [10, 1, "Void zero, closing the path.", 30.545487528344673, 1.486077097505669, 15, 673528, 32768], [10, 1, "Shuttle eight, closing the path.", 32.21156462585034, 1.4512471655328798, 15, 710265, 32000], [10, 1, "Aurum, closing the path.", 33.84281179138322, 1.3003174603174603, 15, 746234, 28672], [11, 1, "Glacier four, air team responding.", 35.32312925170068, 1.6834467120181407, 15, 778875, 37120], [11, 1, "Myco seven, air team responding.", 37.18657596371882, 1.7182766439909296, 15, 819964, 37888], [11, 1, "Brass twelve, air team responding.", 39.08485260770975, 1.6834467120181407, 15, 861821, 37120], [11, 1, "Dune nine, air team responding.", 40.948299319727894, 1.3931972789115645, 15, 902910, 30720], [11, 1, "Void zero, air team responding.", 42.52149659863946, 1.6602267573696146, 15, 937599, 36608], [11, 1, "Shuttle eight, air team responding.", 44.36172335600907, 1.4280272108843537, 15, 978176, 31488], [11, 1, "Aurum, air team responding.", 45.969750566893424, 1.4164172335600906, 15, 1013633, 31232], [10, 1, "Glacier four, bring medical.", 47.56616780045351, 1.2887074829931973, 15, 1048834, 28416], [10, 1, "Myco seven, bring medical.", 49.03487528344671, 1.4048072562358276, 15, 1081219, 30976], [10, 1, "Brass twelve, bring medical.", 0.08, 1.3235374149659864, 16, 1764, 29184], [10, 1, "Dune nine, bring medical.", 1.5835374149659864, 1.1261678004535147, 16, 34917, 24832], [10, 1, "Void zero, bring medical.", 2.889705215419501, 1.4512471655328798, 16, 63718, 32000], [10, 1, "Shuttle eight, bring medical.", 4.520952380952381, 1.0448979591836736, 16, 99687, 23040], [10, 1, "Aurum, bring medical.", 5.745850340136054, 0.9636281179138322, 16, 126696, 21248], [11, 1, "Glacier four, cordon in place.", 6.8894784580498865, 1.7066666666666668, 16, 151913, 37632], [11, 1, "Myco seven, cordon in place.", 8.776145124716553, 1.6602267573696146, 16, 193514, 36608], [11, 1, "Brass twelve, cordon in place.", 10.616371882086169, 1.509297052154195, 16, 234091, 33280], [11, 1, "Dune nine, cordon in place.", 12.305668934240362, 1.3351473922902495, 16, 271340, 29440], [11, 1, "Void zero, cordon in place.", 13.820816326530613, 1.486077097505669, 16, 304749, 32768], [11, 1, "Shuttle eight, cordon in place.", 15.486893424036282, 1.4512471655328798, 16, 341486, 32000], [11, 1, "Aurum, cordon in place.", 17.118140589569162, 1.3351473922902495, 16, 377455, 29440], [12, 1, "Glacier four, collecting samples.", 18.63328798185941, 1.3815873015873017, 16, 410864, 30464], [12, 1, "Myco seven, collecting samples.", 20.194875283446713, 1.555736961451247, 16, 445297, 34304], [12, 1, "Brass twelve, collecting samples.", 21.930612244897958, 1.486077097505669, 16, 483570, 32768], [12, 1, "Dune nine, collecting samples.", 23.59668934240363, 1.2770975056689342, 16, 520307, 28160], [12, 1, "Void zero, collecting samples.", 25.053786848072562, 1.3815873015873017, 16, 552436, 30464], [12, 1, "Shuttle eight, collecting samples.", 26.615374149659864, 1.2654875283446712, 16, 586869, 27904], [12, 1, "Aurum, collecting samples.", 28.060861678004535, 1.230657596371882, 16, 618742, 27136], [11, 0, "Glacier four, mind the cat.", 29.471519274376416, 1.253877551020408, 16, 649847, 27648], [11, 0, "Myco seven, mind the cat.", 30.905396825396824, 1.5789569160997732, 16, 681464, 34816], [11, 0, "Brass twelve, mind the cat.", 32.6643537414966, 1.2190476190476192, 16, 720249, 26880], [11, 0, "Dune nine, mind the cat.", 34.06340136054422, 1.0681179138321995, 16, 751098, 23552], [11, 0, "Void zero, mind the cat.", 35.311519274376415, 1.2654875283446712, 16, 778619, 27904], [11, 0, "Shuttle eight, mind the cat.", 36.75700680272109, 1.0913378684807256, 16, 810492, 24064], [11, 0, "Aurum, mind the cat.", 38.028344671201815, 0.9868480725623583, 16, 838525, 21760], [12, 0, "Glacier four, i see him.", 39.195192743764174, 1.0681179138321995, 16, 864254, 23552], [12, 0, "Myco seven, i see him.", 40.44331065759637, 1.1609977324263039, 16, 891775, 25600], [12, 0, "Brass twelve, i see him.", 41.78430839002267, 0.9520181405895691, 16, 921344, 20992], [12, 0, "Dune nine, i see him.", 42.916326530612245, 0.8243083900226758, 16, 946305, 18176], [12, 0, "Void zero, i see him.", 43.92063492063492, 1.0913378684807256, 16, 968450, 24064], [12, 0, "Shuttle eight, i see him.", 45.191972789115646, 0.8591383219954648, 16, 996483, 18944], [12, 0, "Aurum, i see him.", 0.08, 0.8591383219954648, 17, 1764, 18944], [13, 0, "Glacier four, bringing food.", 1.119138321995465, 1.172607709750567, 17, 24677, 25856], [13, 0, "Myco seven, bringing food.", 2.4717460317460316, 1.3003174603174603, 17, 54502, 28672], [13, 0, "Brass twelve, bringing food.", 3.952063492063492, 1.1493877551020408, 17, 87143, 25344], [13, 0, "Dune nine, bringing food.", 5.281451247165533, 1.1029478458049886, 17, 116456, 24320], [13, 0, "Void zero, bringing food.", 6.564399092970522, 1.242267573696145, 17, 144745, 27392], [13, 0, "Shuttle eight, bringing food.", 7.986666666666666, 1.0681179138321995, 17, 176106, 23552], [13, 0, "Aurum, bringing food.", 9.234784580498866, 0.9752380952380952, 17, 203627, 21504], [12, 3, "Glacier four, call the tanker.", 10.390022675736962, 1.3699773242630386, 17, 229100, 30208], [12, 3, "Myco seven, call the tanker.", 11.94, 1.6253968253968254, 17, 263277, 35840], [12, 3, "Brass twelve, call the tanker.", 13.745396825396826, 1.3467573696145125, 17, 303086, 29696], [12, 3, "Dune nine, call the tanker.", 15.272154195011337, 1.0216780045351475, 17, 336751, 22528], [12, 3, "Void zero, call the tanker.", 16.473832199546486, 1.3583673469387756, 17, 363248, 29952], [12, 3, "Shuttle eight, call the tanker.", 18.01219954648526, 1.230657596371882, 17, 397169, 27136], [12, 3, "Aurum, call the tanker.", 19.422857142857143, 1.0797278911564625, 17, 428274, 23808], [13, 3, "Glacier four, pump disconnected.", 20.682585034013606, 1.5673469387755101, 17, 456051, 34560], [13, 3, "Myco seven, pump disconnected.", 22.429931972789117, 1.6253968253968254, 17, 494580, 35840], [13, 3, "Brass twelve, pump disconnected.", 24.23532879818594, 1.5209070294784581, 17, 534389, 33536], [13, 3, "Dune nine, pump disconnected.", 25.936235827664397, 1.3467573696145125, 17, 571894, 29696], [13, 3, "Void zero, pump disconnected.", 27.462993197278912, 1.474467120181406, 17, 605559, 32512], [13, 3, "Shuttle eight, pump disconnected.", 29.117460317460317, 1.4164172335600906, 17, 642040, 31232], [13, 3, "Aurum, pump disconnected.", 30.71387755102041, 1.3235374149659864, 17, 677241, 29184], [14, 3, "Glacier four, coolant on its way.", 32.21741496598639, 1.4396371882086167, 17, 710394, 31744], [14, 3, "Myco seven, coolant on its way.", 33.837052154195014, 1.7182766439909296, 17, 746107, 37888], [14, 3, "Brass twelve, coolant on its way.", 35.73532879818594, 1.5441269841269842, 17, 787964, 34048], [14, 3, "Dune nine, coolant on its way.", 37.45945578231292, 1.4512471655328798, 17, 825981, 32000], [14, 3, "Void zero, coolant on its way.", 39.090702947845806, 1.6253968253968254, 17, 861950, 35840], [14, 3, "Shuttle eight, coolant on its way.", 40.89609977324263, 1.4396371882086167, 17, 901759, 31744], [14, 3, "Aurum, coolant on its way.", 42.515736961451246, 1.3119274376417234, 17, 937472, 28928], [13, 1, "Glacier four, check the seal.", 44.007664399092974, 1.3699773242630386, 17, 970369, 30208], [13, 1, "Myco seven, check the seal.", 45.55764172335601, 1.3699773242630386, 17, 1004546, 30208], [13, 1, "Brass twelve, check the seal.", 47.107619047619046, 1.2887074829931973, 17, 1038723, 28416], [13, 1, "Dune nine, check the seal.", 0.08, 1.0681179138321995, 18, 1764, 23552], [13, 1, "Void zero, check the seal.", 1.3281179138321995, 1.242267573696145, 18, 29285, 27392], [13, 1, "Shuttle eight, check the seal.", 2.750385487528345, 1.207437641723356, 18, 60646, 26624], [13, 1, "Aurum, check the seal.", 4.137823129251701, 1.0565079365079366, 18, 91239, 23296], [14, 1, "Glacier four, gauge is steady.", 5.3743310657596375, 1.5441269841269842, 18, 118504, 34048], [14, 1, "Myco seven, gauge is steady.", 7.098458049886621, 1.3583673469387756, 18, 156521, 29952], [14, 1, "Brass twelve, gauge is steady.", 8.636825396825397, 1.3235374149659864, 18, 190442, 29184], [14, 1, "Dune nine, gauge is steady.", 10.140362811791384, 1.1261678004535147, 18, 223595, 24832], [14, 1, "Void zero, gauge is steady.", 11.446530612244898, 1.3235374149659864, 18, 252396, 29184], [14, 1, "Shuttle eight, gauge is steady.", 12.950068027210884, 1.2887074829931973, 18, 285549, 28416], [14, 1, "Aurum, gauge is steady.", 14.418775510204082, 0.9868480725623583, 18, 317934, 21760], [15, 1, "Glacier four, transfer complete.", 15.58562358276644, 1.509297052154195, 18, 343663, 33280], [15, 1, "Myco seven, transfer complete.", 17.274920634920633, 1.6370068027210884, 18, 380912, 36096], [15, 1, "Brass twelve, transfer complete.", 19.091927437641722, 1.4396371882086167, 18, 420977, 31744], [15, 1, "Dune nine, transfer complete.", 20.71156462585034, 1.242267573696145, 18, 456690, 27392], [15, 1, "Void zero, transfer complete.", 22.133832199546486, 1.5325170068027212, 18, 488051, 33792], [15, 1, "Shuttle eight, transfer complete.", 23.846349206349206, 1.5441269841269842, 18, 525812, 34048], [15, 1, "Aurum, transfer complete.", 25.57047619047619, 1.2887074829931973, 18, 563829, 28416], [14, 2, "Glacier four, open the gallery.", 27.03918367346939, 1.4512471655328798, 18, 596214, 32000], [14, 2, "Myco seven, open the gallery.", 28.670430839002268, 1.5209070294784581, 18, 632183, 33536], [14, 2, "Brass twelve, open the gallery.", 30.371337868480726, 1.6602267573696146, 18, 669688, 36608], [14, 2, "Dune nine, open the gallery.", 32.21156462585034, 1.2770975056689342, 18, 710265, 28160], [14, 2, "Void zero, open the gallery.", 33.66866213151928, 1.3583673469387756, 18, 742394, 29952], [14, 2, "Shuttle eight, open the gallery.", 35.20702947845805, 1.4512471655328798, 18, 776315, 32000], [14, 2, "Aurum, open the gallery.", 36.83827664399093, 1.172607709750567, 18, 812284, 25856], [15, 2, "Glacier four, sending a second bus.", 38.190884353741495, 2.159455782312925, 18, 842109, 47616], [15, 2, "Myco seven, sending a second bus.", 40.53034013605442, 2.0549659863945577, 18, 893694, 45312], [15, 2, "Brass twelve, sending a second bus.", 42.765306122448976, 1.8924263038548752, 18, 942975, 41728], [15, 2, "Dune nine, sending a second bus.", 44.83773242630385, 1.5789569160997732, 18, 988672, 34816], [15, 2, "Void zero, sending a second bus.", 46.59668934240363, 1.9388662131519274, 18, 1027457, 42752], [15, 2, "Shuttle eight, sending a second bus.", 48.715555555555554, 1.509297052154195, 18, 1074178, 33280], [15, 2, "Aurum, sending a second bus.", 50.40485260770975, 1.7182766439909296, 18, 1111427, 37888], [8, 2, "Glacier four, last seats taken.", 0.08, 1.6950566893424037, 19, 1764, 37376], [8, 2, "Myco seven, last seats taken.", 1.9550566893424037, 1.8924263038548752, 19, 43109, 41728], [8, 2, "Brass twelve, last seats taken.", 4.027482993197279, 1.6602267573696146, 19, 88806, 36608], [8, 2, "Dune nine, last seats taken.", 5.867709750566894, 1.4396371882086167, 19, 129383, 31744], [8, 2, "Void zero, last seats taken.", 7.48734693877551, 1.7647165532879818, 19, 165096, 38912], [8, 2, "Shuttle eight, last seats taken.", 9.432063492063492, 1.6021768707482993, 19, 207977, 35328], [8, 2, "Aurum, last seats taken.", 11.214240362811791, 1.253877551020408, 19, 247274, 27648], [15, 0, "Glacier four, clear the through line.", 12.6481179138322, 1.509297052154195, 19, 278891, 33280], [15, 0, "Myco seven, clear the through line.", 14.337414965986394, 1.5325170068027212, 19, 316140, 33792], [15, 0, "Brass twelve, clear the through line.", 16.049931972789114, 1.5325170068027212, 19, 353901, 33792], [15, 0, "Dune nine, clear the through line.", 17.762448979591838, 1.2887074829931973, 19, 391662, 28416], [15, 0, "Void zero, clear the through line.", 19.231156462585034, 1.4280272108843537, 19, 424047, 31488], [15, 0, "Shuttle eight, clear the through line.", 20.83918367346939, 1.3235374149659864, 19, 459504, 29184], [15, 0, "Aurum, clear the through line.", 22.342721088435376, 1.207437641723356, 19, 492657, 26624], [8, 0, "Glacier four, no origin code.", 23.73015873015873, 1.7763265306122449, 19, 523250, 39168], [8, 0, "Myco seven, no origin code.", 25.686485260770976, 1.8459863945578232, 19, 566387, 40704], [8, 0, "Brass twelve, no origin code.", 27.712471655328798, 1.7531065759637188, 19, 611060, 38656], [8, 0, "Dune nine, no origin code.", 29.645578231292518, 1.5673469387755101, 19, 653685, 34560], [8, 0, "Void zero, no origin code.", 31.39292517006803, 1.7531065759637188, 19, 692214, 38656], [8, 0, "Shuttle eight, no origin code.", 33.326031746031745, 1.6253968253968254, 19, 734839, 35840], [8, 0, "Aurum, no origin code.", 35.13142857142857, 1.3699773242630386, 19, 774648, 30208], [9, 0, "Glacier four, checking axle count.", 36.68140589569161, 1.7414965986394557, 19, 808825, 38400], [9, 0, "Myco seven, checking axle count.", 38.60290249433107, 1.7763265306122449, 19, 851194, 39168], [9, 0, "Brass twelve, checking axle count.", 40.55922902494331, 1.7298866213151927, 19, 894331, 38144], [9, 0, "Dune nine, checking axle count.", 42.4691156462585, 1.4628571428571429, 19, 936444, 32256], [9, 0, "Void zero, checking axle count.", 44.11197278911565, 1.5905668934240362, 19, 972669, 35072], [9, 0, "Shuttle eight, checking axle count.", 45.88253968253968, 1.497687074829932, 19, 1011710, 33024], [9, 0, "Aurum, checking axle count.", 47.56022675736961, 1.4512471655328798, 19, 1048703, 32000], [8, 0, "Glacier four, clear the threshold.", 49.191473922902496, 1.6021768707482993, 19, 1084672, 35328], [8, 0, "Myco seven, clear the threshold.", 50.97365079365079, 1.6021768707482993, 19, 1123969, 35328], [8, 0, "Brass twelve, clear the threshold.", 52.75582766439909, 1.4512471655328798, 19, 1163266, 32000], [8, 0, "Dune nine, clear the threshold.", 54.387074829931976, 1.4164172335600906, 19, 1199235, 31232], [8, 0, "Void zero, clear the threshold.", 0.08, 1.5441269841269842, 20, 1764, 34048], [8, 0, "Shuttle eight, clear the threshold.", 1.804126984126984, 1.6253968253968254, 20, 39781, 35840], [8, 0, "Aurum, clear the threshold.", 3.6095238095238096, 1.2770975056689342, 20, 79590, 28160], [9, 0, "Glacier four, testing the blades.", 5.0666213151927435, 1.6486167800453515, 20, 111719, 36352], [9, 0, "Myco seven, testing the blades.", 6.895238095238096, 1.6486167800453515, 20, 152040, 36352], [9, 0, "Brass twelve, testing the blades.", 8.723854875283447, 1.486077097505669, 20, 192361, 32768], [9, 0, "Dune nine, testing the blades.", 10.389931972789116, 1.4164172335600906, 20, 229098, 31232], [9, 0, "Void zero, testing the blades.", 11.986349206349207, 1.509297052154195, 20, 264299, 33280], [9, 0, "Shuttle eight, testing the blades.", 13.675646258503402, 1.3351473922902495, 20, 301548, 29440], [9, 0, "Aurum, testing the blades.", 15.190793650793651, 1.2654875283446712, 20, 334957, 27904], [10, 0, "Glacier four, seal verified.", 16.636281179138322, 1.5905668934240362, 20, 366830, 35072], [10, 0, "Myco seven, seal verified.", 18.406848072562358, 1.822766439909297, 20, 405871, 40192], [10, 0, "Brass twelve, seal verified.", 20.409614512471656, 1.6021768707482993, 20, 450032, 35328], [10, 0, "Dune nine, seal verified.", 22.191791383219954, 1.5789569160997732, 20, 489329, 34816], [10, 0, "Void zero, seal verified.", 23.950748299319727, 1.555736961451247, 20, 528114, 34304], [10, 0, "Shuttle eight, seal verified.", 25.686485260770976, 1.5441269841269842, 20, 566387, 34048], [10, 0, "Aurum, seal verified.", 27.41061224489796, 1.242267573696145, 20, 604404, 27392], [9, 3, "Glacier four, use hand signals.", 28.832879818594105, 1.5209070294784581, 20, 635765, 33536], [9, 3, "Myco seven, use hand signals.", 30.533786848072562, 1.7066666666666668, 20, 673270, 37632], [9, 3, "Brass twelve, use hand signals.", 32.42045351473923, 1.6021768707482993, 20, 714871, 35328], [9, 3, "Dune nine, use hand signals.", 34.20263038548753, 1.509297052154195, 20, 754168, 33280], [9, 3, "Void zero, use hand signals.", 35.891927437641726, 1.6370068027210884, 20, 791417, 36096], [9, 3, "Shuttle eight, use hand signals.", 37.708934240362815, 1.3235374149659864, 20, 831482, 29184], [9, 3, "Aurum, use hand signals.", 39.2124716553288, 1.3235374149659864, 20, 864635, 29184], [10, 3, "Glacier four, crane is grounded.", 40.71600907029478, 1.6137868480725623, 20, 897788, 35584], [10, 3, "Myco seven, crane is grounded.", 42.509795918367345, 1.7531065759637188, 20, 937341, 38656], [10, 3, "Brass twelve, crane is grounded.", 44.442902494331065, 1.5905668934240362, 20, 979966, 35072], [10, 3, "Dune nine, crane is grounded.", 46.213469387755104, 1.3119274376417234, 20, 1019007, 28928], [10, 3, "Void zero, crane is grounded.", 47.705396825396825, 1.6718367346938776, 20, 1051904, 36864], [10, 3, "Shuttle eight, crane is grounded.", 49.5572335600907, 1.3583673469387756, 20, 1092737, 29952], [10, 3, "Aurum, crane is grounded.", 51.09560090702948, 1.2190476190476192, 20, 1126658, 26880], [11, 3, "Glacier four, optical check only.", 52.4946485260771, 1.6370068027210884, 20, 1157507, 36096], [11, 3, "Myco seven, optical check only.", 0.08, 1.811156462585034, 21, 1764, 39936], [11, 3, "Brass twelve, optical check only.", 2.071156462585034, 1.799546485260771, 21, 45669, 39680], [11, 3, "Dune nine, optical check only.", 4.050702947845805, 1.4164172335600906, 21, 89318, 31232], [11, 3, "Void zero, optical check only.", 5.647120181405896, 1.6718367346938776, 21, 124519, 36864], [11, 3, "Shuttle eight, optical check only.", 7.4989569160997736, 1.6718367346938776, 21, 165352, 36864], [11, 3, "Aurum, optical check only.", 9.350793650793651, 1.3931972789115645, 21, 206185, 30720], [10, 1, "Glacier four, close the crossing.", 10.923990929705216, 1.7298866213151927, 21, 240874, 38144], [10, 1, "Myco seven, close the crossing.", 12.833877551020407, 1.8924263038548752, 21, 282987, 41728], [10, 1, "Brass twelve, close the crossing.", 14.906303854875283, 1.6602267573696146, 21, 328684, 36608], [10, 1, "Dune nine, close the crossing.", 16.746530612244896, 1.3699773242630386, 21, 369261, 30208], [10, 1, "Void zero, close the crossing.", 18.296507936507936, 1.6950566893424037, 21, 403438, 37376], [10, 1, "Shuttle eight, close the crossing.", 20.17156462585034, 1.5209070294784581, 21, 444783, 33536], [10, 1, "Aurum, close the crossing.", 21.8724716553288, 1.3815873015873017, 21, 482288, 30464], [11, 1, "Glacier four, sweep team ready.", 23.4340589569161, 1.4280272108843537, 21, 516721, 31488], [11, 1, "Myco seven, sweep team ready.", 25.042086167800452, 1.5209070294784581, 21, 552178, 33536], [11, 1, "Brass twelve, sweep team ready.", 26.74299319727891, 1.6486167800453515, 21, 589683, 36352], [11, 1, "Dune nine, sweep team ready.", 28.571609977324265, 1.3235374149659864, 21, 630004, 29184], [11, 1, "Void zero, sweep team ready.", 30.075147392290248, 1.4280272108843537, 21, 663157, 31488], [11, 1, "Shuttle eight, sweep team ready.", 31.683174603174603, 1.2770975056689342, 21, 698614, 28160], [11, 1, "Aurum, sweep team ready.", 33.14027210884354, 1.18421768707483, 21, 730743, 26112], [12, 1, "Glacier four, inspect the points.", 34.50448979591837, 1.3815873015873017, 21, 760824, 30464], [12, 1, "Myco seven, inspect the points.", 36.06607709750567, 1.555736961451247, 21, 795257, 34304], [12, 1, "Brass twelve, inspect the points.", 37.801814058956914, 1.3351473922902495, 21, 833530, 29440], [12, 1, "Dune nine, inspect the points.", 39.31696145124717, 1.207437641723356, 21, 866939, 26624], [12, 1, "Void zero, inspect the points.", 40.70439909297052, 1.3931972789115645, 21, 897532, 30720], [12, 1, "Shuttle eight, inspect the points.", 42.27759637188208, 1.18421768707483, 21, 932221, 26112], [12, 1, "Aurum, inspect the points.", 43.64181405895692, 1.1029478458049886, 21, 962302, 24320], [11, 2, "Glacier four, hold for a passenger.", 44.92476190476191, 1.6021768707482993, 21, 990591, 35328], [11, 2, "Myco seven, hold for a passenger.", 46.7069387755102, 1.6602267573696146, 21, 1029888, 36608], [11, 2, "Brass twelve, hold for a passenger.", 48.547165532879816, 1.6950566893424037, 21, 1070465, 37376], [11, 2, "Dune nine, hold for a passenger.", 50.422222222222224, 1.497687074829932, 21, 1111810, 33024], [11, 2, "Void zero, hold for a passenger.", 52.09990929705216, 1.6950566893424037, 21, 1148803, 37376], [11, 2, "Shuttle eight, hold for a passenger.", 0.08, 1.5209070294784581, 22, 1764, 33536], [11, 2, "Aurum, hold for a passenger.", 1.7809070294784581, 1.4512471655328798, 22, 39269, 32000], [12, 2, "Glacier four, checking the gate.", 3.412154195011338, 1.253877551020408, 22, 75238, 27648], [12, 2, "Myco seven, checking the gate.", 4.846031746031746, 1.509297052154195, 22, 106855, 33280], [12, 2, "Brass twelve, checking the gate.", 6.535328798185941, 1.3119274376417234, 22, 144104, 28928], [12, 2, "Dune nine, checking the gate.", 8.027256235827664, 1.0332879818594105, 22, 177001, 22784], [12, 2, "Void zero, checking the gate.", 9.240544217687075, 1.3583673469387756, 22, 203754, 29952], [12, 2, "Shuttle eight, checking the gate.", 10.77891156462585, 1.1261678004535147, 22, 237675, 24832], [12, 2, "Aurum, checking the gate.", 12.085079365079364, 1.172607709750567, 22, 266476, 25856], [13, 2, "Glacier four, someone is running.", 13.437687074829933, 1.4396371882086167, 22, 296301, 31744], [13, 2, "Myco seven, someone is running.", 15.057324263038549, 1.3583673469387756, 22, 332014, 29952], [13, 2, "Brass twelve, someone is running.", 16.595691609977326, 1.7414965986394557, 22, 365935, 38400], [13, 2, "Dune nine, someone is running.", 18.51718820861678, 1.2654875283446712, 22, 408304, 27904], [13, 2, "Void zero, someone is running.", 19.96267573696145, 1.3119274376417234, 22, 440177, 28928], [13, 2, "Shuttle eight, someone is running.", 21.454603174603175, 1.230657596371882, 22, 473074, 27136], [13, 2, "Aurum, someone is running.", 22.865260770975055, 1.1029478458049886, 22, 504179, 24320], [12, 0, "Glacier four, check the station clock.", 24.148208616780046, 1.811156462585034, 22, 532468, 39936], [12, 0, "Myco seven, check the station clock.", 26.139365079365078, 1.7531065759637188, 22, 576373, 38656], [12, 0, "Brass twelve, check the station clock.", 28.072471655328798, 1.5673469387755101, 22, 618998, 34560], [12, 0, "Dune nine, check the station clock.", 29.81981859410431, 1.4048072562358276, 22, 657527, 30976], [12, 0, "Void zero, check the station clock.", 31.404625850340135, 1.5441269841269842, 22, 692472, 34048], [12, 0, "Shuttle eight, check the station clock.", 33.12875283446712, 1.486077097505669, 22, 730489, 32768], [12, 0, "Aurum, check the station clock.", 34.79482993197279, 1.5441269841269842, 22, 767226, 34048], [13, 0, "Glacier four, compare ticket times.", 36.518956916099775, 1.7647165532879818, 22, 805243, 38912], [13, 0, "Myco seven, compare ticket times.", 38.46367346938776, 1.7763265306122449, 22, 848124, 39168], [13, 0, "Brass twelve, compare ticket times.", 40.42, 1.7066666666666668, 22, 891261, 37632], [13, 0, "Dune nine, compare ticket times.", 42.306666666666665, 1.555736961451247, 22, 932862, 34304], [13, 0, "Void zero, compare ticket times.", 44.04240362811792, 1.6950566893424037, 22, 971135, 37376], [13, 0, "Shuttle eight, compare ticket times.", 45.91746031746032, 1.5789569160997732, 22, 1012480, 34816], [13, 0, "Aurum, compare ticket times.", 47.67641723356009, 1.4628571428571429, 22, 1051265, 32256], [14, 0, "Glacier four, one minute missing.", 49.31927437641723, 1.474467120181406, 22, 1087490, 32512], [14, 0, "Myco seven, one minute missing.", 50.97374149659864, 1.509297052154195, 22, 1123971, 33280], [14, 0, "Brass twelve, one minute missing.", 0.08, 1.4396371882086167, 23, 1764, 31744], [14, 0, "Dune nine, one minute missing.", 1.6996371882086168, 1.18421768707483, 23, 37477, 26112], [14, 0, "Void zero, one minute missing.", 3.0638548752834467, 1.4164172335600906, 23, 67558, 31232], [14, 0, "Shuttle eight, one minute missing.", 4.660272108843538, 1.2770975056689342, 23, 102759, 28160], [14, 0, "Aurum, one minute missing.", 6.117369614512472, 1.207437641723356, 23, 134888, 26624], [13, 1, "Glacier four, look at the reservoir.", 7.504807256235828, 1.5789569160997732, 23, 165481, 34816], [13, 1, "Myco seven, look at the reservoir.", 9.2637641723356, 1.6137868480725623, 23, 204266, 35584], [13, 1, "Brass twelve, look at the reservoir.", 11.057551020408162, 1.4628571428571429, 23, 243819, 32256], [13, 1, "Dune nine, look at the reservoir.", 12.700408163265307, 1.2190476190476192, 23, 280044, 26880], [13, 1, "Void zero, look at the reservoir.", 14.099455782312925, 1.474467120181406, 23, 310893, 32512], [13, 1, "Shuttle eight, look at the reservoir.", 15.753922902494331, 1.3699773242630386, 23, 347374, 30208], [13, 1, "Aurum, look at the reservoir.", 17.30390022675737, 1.253877551020408, 23, 381551, 27648], [14, 1, "Glacier four, the lights are upside down.", 18.73777777777778, 1.7763265306122449, 23, 413168, 39168], [14, 1, "Myco seven, the lights are upside down.", 20.694104308390024, 2.124625850340136, 23, 456305, 46848], [14, 1, "Brass twelve, the lights are upside down.", 22.998730158730158, 1.9272562358276644, 23, 507122, 42496], [14, 1, "Dune nine, the lights are upside down.", 25.105986394557824, 1.6021768707482993, 23, 553587, 35328], [14, 1, "Void zero, the lights are upside down.", 26.888163265306122, 1.9853061224489796, 23, 592884, 43776], [14, 1, "Shuttle eight, the lights are upside down.", 29.0534693877551, 1.8343764172335602, 23, 640629, 40448], [14, 1, "Aurum, the lights are upside down.", 31.06784580498866, 1.5209070294784581, 23, 685046, 33536], [15, 1, "Glacier four, get the camera.", 32.76875283446712, 1.207437641723356, 23, 722551, 26624], [15, 1, "Myco seven, get the camera.", 34.156190476190474, 1.2770975056689342, 23, 753144, 28160], [15, 1, "Brass twelve, get the camera.", 35.61328798185941, 1.1493877551020408, 23, 785273, 25344], [15, 1, "Dune nine, get the camera.", 36.94267573696145, 0.9752380952380952, 23, 814586, 21504], [15, 1, "Void zero, get the camera.", 38.097913832199545, 1.3815873015873017, 23, 840059, 30464], [15, 1, "Shuttle eight, get the camera.", 39.65950113378685, 1.0332879818594105, 23, 874492, 22784], [15, 1, "Aurum, get the camera.", 40.872789115646256, 0.9752380952380952, 23, 901245, 21504], [14, 1, "Glacier four, check the drains.", 42.02802721088435, 1.3699773242630386, 23, 926718, 30208], [14, 1, "Myco seven, check the drains.", 43.57800453514739, 1.486077097505669, 23, 960895, 32768], [14, 1, "Brass twelve, check the drains.", 45.244081632653064, 1.3351473922902495, 23, 997632, 29440], [14, 1, "Dune nine, check the drains.", 46.75922902494331, 1.1609977324263039, 23, 1031041, 25600], [14, 1, "Void zero, check the drains.", 48.10022675736961, 1.3699773242630386, 23, 1060610, 30208], [14, 1, "Shuttle eight, check the drains.", 49.65020408163265, 1.2654875283446712, 23, 1094787, 27904], [14, 1, "Aurum, check the drains.", 0.08, 1.2654875283446712, 24, 1764, 27904], [15, 1, "Glacier four, i see a green trail.", 1.5254875283446712, 2.0085260770975055, 24, 33637, 44288], [15, 1, "Myco seven, i see a green trail.", 3.714013605442177, 2.3336054421768706, 24, 81894, 51456], [15, 1, "Brass twelve, i see a green trail.", 6.227619047619048, 1.9040362811791383, 24, 137319, 41984], [15, 1, "Dune nine, i see a green trail.", 8.311655328798185, 2.0085260770975055, 24, 183272, 44288], [15, 1, "Void zero, i see a green trail.", 10.500181405895692, 1.7647165532879818, 24, 231529, 38912], [15, 1, "Shuttle eight, i see a green trail.", 12.444897959183674, 1.4628571428571429, 24, 274410, 32256], [15, 1, "Aurum, i see a green trail.", 14.087755102040816, 1.5905668934240362, 24, 310635, 35072], [8, 1, "Glacier four, we found the crack.", 15.858321995464852, 1.7182766439909296, 24, 349676, 37888], [8, 1, "Myco seven, we found the crack.", 17.75659863945578, 1.6834467120181407, 24, 391533, 37120], [8, 1, "Brass twelve, we found the crack.", 19.620045351473923, 1.5905668934240362, 24, 432622, 35072], [8, 1, "Dune nine, we found the crack.", 21.39061224489796, 1.4164172335600906, 24, 471663, 31232], [8, 1, "Void zero, we found the crack.", 22.98702947845805, 1.7182766439909296, 24, 506864, 37888], [8, 1, "Shuttle eight, we found the crack.", 24.88530612244898, 1.4628571428571429, 24, 548721, 32256], [8, 1, "Aurum, we found the crack.", 26.528163265306123, 1.3699773242630386, 24, 584946, 30208], [15, 0, "Glacier four, find the waybill.", 28.078140589569163, 1.2190476190476192, 24, 619123, 26880], [15, 0, "Myco seven, find the waybill.", 29.47718820861678, 1.3235374149659864, 24, 649972, 29184], [15, 0, "Brass twelve, find the waybill.", 30.980725623582767, 1.3003174603174603, 24, 683125, 28672], [15, 0, "Dune nine, find the waybill.", 32.46104308390023, 1.0448979591836736, 24, 715766, 23040], [15, 0, "Void zero, find the waybill.", 33.6859410430839, 1.242267573696145, 24, 742775, 27392], [15, 0, "Shuttle eight, find the waybill.", 35.10820861678005, 1.0332879818594105, 24, 774136, 22784], [15, 0, "Aurum, find the waybill.", 36.321496598639456, 1.0448979591836736, 24, 800889, 23040], [8, 0, "Glacier four, that crate is singing.", 37.54639455782313, 1.6834467120181407, 24, 827898, 37120], [8, 0, "Myco seven, that crate is singing.", 39.40984126984127, 1.6370068027210884, 24, 868987, 36096], [8, 0, "Brass twelve, that crate is singing.", 41.226848072562355, 1.6370068027210884, 24, 909052, 36096], [8, 0, "Dune nine, that crate is singing.", 43.043854875283444, 1.3467573696145125, 24, 949117, 29696], [8, 0, "Void zero, that crate is singing.", 44.57061224489796, 1.6602267573696146, 24, 982782, 36608], [8, 0, "Shuttle eight, that crate is singing.", 46.41083900226757, 1.6950566893424037, 24, 1023359, 37376], [8, 0, "Aurum, that crate is singing.", 48.28589569160998, 1.3119274376417234, 24, 1064704, 28928], [9, 0, "Glacier four, check the customs stamp.", 49.7778231292517, 1.8343764172335602, 24, 1097601, 40448], [9, 0, "Myco seven, check the customs stamp.", 51.792199546485264, 1.787936507936508, 24, 1142018, 39424], [9, 0, "Brass twelve, check the customs stamp.", 53.76013605442177, 1.6834467120181407, 24, 1185411, 37120], [9, 0, "Dune nine, check the customs stamp.", 0.08, 1.5441269841269842, 25, 1764, 34048], [9, 0, "Void zero, check the customs stamp.", 1.804126984126984, 1.7414965986394557, 25, 39781, 38400], [9, 0, "Shuttle eight, check the customs stamp.", 3.72562358276644, 1.7298866213151927, 25, 82150, 38144], [9, 0, "Aurum, check the customs stamp.", 5.6355102040816325, 1.6137868480725623, 25, 124263, 35584], [8, 3, "Glacier four, frozen points.", 7.429297052154195, 1.5905668934240362, 25, 163816, 35072], [8, 3, "Myco seven, frozen points.", 9.199863945578231, 1.6834467120181407, 25, 202857, 37120], [8, 3, "Brass twelve, frozen points.", 11.063310657596372, 1.509297052154195, 25, 243946, 33280], [8, 3, "Dune nine, frozen points.", 12.752607709750567, 1.3699773242630386, 25, 281195, 30208], [8, 3, "Void zero, frozen points.", 14.302585034013605, 1.5789569160997732, 25, 315372, 34816], [8, 3, "Shuttle eight, frozen points.", 16.06154195011338, 1.474467120181406, 25, 354157, 32512], [8, 3, "Aurum, frozen points.", 17.716009070294785, 1.2654875283446712, 25, 390638, 27904], [9, 3, "Glacier four, heat team dispatched.", 19.161496598639456, 1.6137868480725623, 25, 422511, 35584], [9, 3, "Myco seven, heat team dispatched.", 20.955283446712016, 1.7647165532879818, 25, 462064, 38912], [9, 3, "Brass twelve, heat team dispatched.", 22.9, 1.6021768707482993, 25, 504945, 35328], [9, 3, "Dune nine, heat team dispatched.", 24.6821768707483, 1.4512471655328798, 25, 544242, 32000], [9, 3, "Void zero, heat team dispatched.", 26.31342403628118, 1.6834467120181407, 25, 580211, 37120], [9, 3, "Shuttle eight, heat team dispatched.", 28.17687074829932, 1.4512471655328798, 25, 621300, 32000], [9, 3, "Aurum, heat team dispatched.", 29.8081179138322, 1.3699773242630386, 25, 657269, 30208], [10, 3, "Glacier four, try the motor again.", 31.35809523809524, 1.5325170068027212, 25, 691446, 33792], [10, 3, "Myco seven, try the motor again.", 33.07061224489796, 1.822766439909297, 25, 729207, 40192], [10, 3, "Brass twelve, try the motor again.", 35.07337868480726, 1.787936507936508, 25, 773368, 39424], [10, 3, "Dune nine, try the motor again.", 37.04131519274377, 1.5789569160997732, 25, 816761, 34816], [10, 3, "Void zero, try the motor again.", 38.80027210884354, 1.799546485260771, 25, 855546, 39680], [10, 3, "Shuttle eight, try the motor again.", 40.779818594104306, 1.6834467120181407, 25, 899195, 37120], [10, 3, "Aurum, try the motor again.", 42.64326530612245, 1.509297052154195, 25, 940284, 33280], [9, 1, "Glacier four, relief delayed.", 44.33256235827665, 1.4048072562358276, 25, 977533, 30976], [9, 1, "Myco seven, relief delayed.", 45.917369614512474, 1.6602267573696146, 25, 1012478, 36608], [9, 1, "Brass twelve, relief delayed.", 47.75759637188209, 1.4280272108843537, 25, 1053055, 31488], [9, 1, "Dune nine, relief delayed.", 49.36562358276644, 1.3699773242630386, 25, 1088512, 30208], [9, 1, "Void zero, relief delayed.", 50.91560090702948, 1.3815873015873017, 25, 1122689, 30464], [9, 1, "Shuttle eight, relief delayed.", 52.47718820861678, 1.2654875283446712, 25, 1157122, 27904], [9, 1, "Aurum, relief delayed.", 53.92267573696145, 1.253877551020408, 25, 1188995, 27648], [10, 1, "Glacier four, hold the last bus.", 0.08, 1.822766439909297, 26, 1764, 40192], [10, 1, "Myco seven, hold the last bus.", 2.082766439909297, 1.822766439909297, 26, 45925, 40192], [10, 1, "Brass twelve, hold the last bus.", 4.085532879818594, 1.7414965986394557, 26, 90086, 38400], [10, 1, "Dune nine, hold the last bus.", 6.00702947845805, 1.5673469387755101, 26, 132455, 34560], [10, 1, "Void zero, hold the last bus.", 7.75437641723356, 1.6370068027210884, 26, 170984, 36096], [10, 1, "Shuttle eight, hold the last bus.", 9.57138321995465, 1.6021768707482993, 26, 211049, 35328], [10, 1, "Aurum, hold the last bus.", 11.353560090702947, 1.4396371882086167, 26, 250346, 31744], [11, 1, "Glacier four, i can drive another run.", 12.973197278911565, 1.7414965986394557, 26, 286059, 38400], [11, 1, "Myco seven, i can drive another run.", 14.89469387755102, 1.9156462585034013, 26, 328428, 42240], [11, 1, "Brass twelve, i can drive another run.", 16.99034013605442, 1.8343764172335602, 26, 374637, 40448], [11, 1, "Dune nine, i can drive another run.", 19.00471655328798, 1.6137868480725623, 26, 419054, 35584], [11, 1, "Void zero, i can drive another run.", 20.798503401360545, 1.6718367346938776, 26, 458607, 36864], [11, 1, "Shuttle eight, i can drive another run.", 22.65034013605442, 1.5905668934240362, 26, 499440, 35072], [11, 1, "Aurum, i can drive another run.", 24.420907029478457, 1.497687074829932, 26, 538481, 33024], [10, 2, "Glacier four, two shadows on the platform.", 26.09859410430839, 2.147845804988662, 26, 575474, 47360], [10, 2, "Myco seven, two shadows on the platform.", 28.426439909297052, 2.10140589569161, 26, 626803, 46336], [10, 2, "Brass twelve, two shadows on the platform.", 30.70784580498866, 2.159455782312925, 26, 677108, 47616], [10, 2, "Dune nine, two shadows on the platform.", 33.04730158730159, 1.9504761904761905, 26, 728693, 43008], [10, 2, "Void zero, two shadows on the platform.", 35.17777777777778, 1.9969160997732427, 26, 775670, 44032], [10, 2, "Shuttle eight, two shadows on the platform.", 37.35469387755102, 2.1130158730158732, 26, 823671, 46592], [10, 2, "Aurum, two shadows on the platform.", 39.6477097505669, 1.7531065759637188, 26, 874232, 38656], [11, 2, "Glacier four, check the angle.", 41.58081632653061, 1.4512471655328798, 26, 916857, 32000], [11, 2, "Myco seven, check the angle.", 43.21206349206349, 1.5325170068027212, 26, 952826, 33792], [11, 2, "Brass twelve, check the angle.", 44.92458049886621, 1.3583673469387756, 26, 990587, 29952], [11, 2, "Dune nine, check the angle.", 46.46294784580499, 1.1493877551020408, 26, 1024508, 25344], [11, 2, "Void zero, check the angle.", 47.79233560090703, 1.3119274376417234, 26, 1053821, 28928], [11, 2, "Shuttle eight, check the angle.", 49.28426303854875, 1.2770975056689342, 26, 1086718, 28160], [11, 2, "Aurum, check the angle.", 50.741360544217684, 1.1493877551020408, 26, 1118847, 25344], [12, 2, "Glacier four, watch the sunlight.", 52.070748299319725, 1.2887074829931973, 26, 1148160, 28416], [12, 2, "Myco seven, watch the sunlight.", 53.53945578231293, 1.6950566893424037, 26, 1180545, 37376], [12, 2, "Brass twelve, watch the sunlight.", 55.41451247165533, 1.2770975056689342, 26, 1221890, 28160], [12, 2, "Dune nine, watch the sunlight.", 56.87160997732426, 1.18421768707483, 26, 1254019, 26112], [12, 2, "Void zero, watch the sunlight.", 0.08, 1.4280272108843537, 27, 1764, 31488], [12, 2, "Shuttle eight, watch the sunlight.", 1.6880272108843537, 1.2190476190476192, 27, 37221, 26880], [12, 2, "Aurum, watch the sunlight.", 3.087074829931973, 1.1261678004535147, 27, 68070, 24832], [11, 0, "Glacier four, switch to hand boards.", 4.393242630385488, 1.7647165532879818, 27, 96871, 38912], [11, 0, "Myco seven, switch to hand boards.", 6.337959183673469, 2.089795918367347, 27, 139752, 46080], [11, 0, "Brass twelve, switch to hand boards.", 8.607755102040816, 1.9853061224489796, 27, 189801, 43776], [11, 0, "Dune nine, switch to hand boards.", 10.773061224489796, 1.5441269841269842, 27, 237546, 34048], [11, 0, "Void zero, switch to hand boards.", 12.49718820861678, 1.9040362811791383, 27, 275563, 41984], [11, 0, "Shuttle eight, switch to hand boards.", 14.581224489795918, 1.6602267573696146, 27, 321516, 36608], [11, 0, "Aurum, switch to hand boards.", 16.421451247165532, 1.4280272108843537, 27, 362093, 31488], [12, 0, "Glacier four, the speaker is out.", 18.029478458049887, 1.3699773242630386, 27, 397550, 30208], [12, 0, "Myco seven, the speaker is out.", 19.579455782312927, 1.3931972789115645, 27, 431727, 30720], [12, 0, "Brass twelve, the speaker is out.", 21.15265306122449, 1.4164172335600906, 27, 466416, 31232], [12, 0, "Dune nine, the speaker is out.", 22.74907029478458, 1.230657596371882, 27, 501617, 27136], [12, 0, "Void zero, the speaker is out.", 24.159727891156464, 1.4164172335600906, 27, 532722, 31232], [12, 0, "Shuttle eight, the speaker is out.", 25.756145124716554, 1.253877551020408, 27, 567923, 27648], [12, 0, "Aurum, the speaker is out.", 27.190022675736962, 1.1261678004535147, 27, 599540, 24832], [13, 0, "Glacier four, testing public address.", 28.496190476190478, 1.8692063492063493, 27, 628341, 41216], [13, 0, "Myco seven, testing public address.", 30.545396825396825, 1.7414965986394557, 27, 673526, 38400], [13, 0, "Brass twelve, testing public address.", 32.46689342403628, 1.7414965986394557, 27, 715895, 38400], [13, 0, "Dune nine, testing public address.", 34.388390022675736, 1.6137868480725623, 27, 758264, 35584], [13, 0, "Void zero, testing public address.", 36.1821768707483, 1.7066666666666668, 27, 797817, 37632], [13, 0, "Shuttle eight, testing public address.", 38.06884353741496, 1.6602267573696146, 27, 839418, 36608], [13, 0, "Aurum, testing public address.", 39.90907029478458, 1.5209070294784581, 27, 879995, 33536], [12, 0, "Glacier four, isolate the relay.", 41.60997732426304, 1.5325170068027212, 27, 917500, 33792], [12, 0, "Myco seven, isolate the relay.", 43.32249433106576, 1.6137868480725623, 27, 955261, 35584], [12, 0, "Brass twelve, isolate the relay.", 45.11628117913832, 1.509297052154195, 27, 994814, 33280], [12, 0, "Dune nine, isolate the relay.", 46.805578231292515, 1.242267573696145, 27, 1032063, 27392], [12, 0, "Void zero, isolate the relay.", 48.22784580498866, 1.509297052154195, 27, 1063424, 33280], [12, 0, "Shuttle eight, isolate the relay.", 49.917142857142856, 1.4048072562358276, 27, 1100673, 30976], [12, 0, "Aurum, isolate the relay.", 51.50195011337868, 1.1493877551020408, 27, 1135618, 25344], [13, 0, "Glacier four, i can hear it clicking.", 52.83133786848072, 1.4512471655328798, 27, 1164931, 32000], [13, 0, "Myco seven, i can hear it clicking.", 0.08, 1.4396371882086167, 28, 1764, 31744], [13, 0, "Brass twelve, i can hear it clicking.", 1.6996371882086168, 1.4280272108843537, 28, 37477, 31488], [13, 0, "Dune nine, i can hear it clicking.", 3.3076643990929706, 1.253877551020408, 28, 72934, 27648], [13, 0, "Void zero, i can hear it clicking.", 4.741541950113379, 1.3699773242630386, 28, 104551, 30208], [13, 0, "Shuttle eight, i can hear it clicking.", 6.291519274376418, 1.18421768707483, 28, 138728, 26112], [13, 0, "Aurum, i can hear it clicking.", 7.655736961451248, 1.230657596371882, 28, 168809, 27136], [14, 0, "Glacier four, check the dust filter.", 9.066394557823129, 1.6602267573696146, 28, 199914, 36608], [14, 0, "Myco seven, check the dust filter.", 10.906621315192744, 1.7298866213151927, 28, 240491, 38144], [14, 0, "Brass twelve, check the dust filter.", 12.816507936507936, 1.7414965986394557, 28, 282604, 38400], [14, 0, "Dune nine, check the dust filter.", 14.738004535147393, 1.509297052154195, 28, 324973, 33280], [14, 0, "Void zero, check the dust filter.", 16.42730158730159, 1.5789569160997732, 28, 362222, 34816], [14, 0, "Shuttle eight, check the dust filter.", 18.186258503401362, 1.6021768707482993, 28, 401007, 35328], [14, 0, "Aurum, check the dust filter.", 19.96843537414966, 1.497687074829932, 28, 440304, 33024], [13, 3, "Glacier four, send the relief crew.", 21.646122448979593, 1.555736961451247, 28, 477297, 34304], [13, 3, "Myco seven, send the relief crew.", 23.381859410430838, 1.5325170068027212, 28, 515570, 33792], [13, 3, "Brass twelve, send the relief crew.", 25.09437641723356, 1.6253968253968254, 28, 553331, 35840], [13, 3, "Dune nine, send the relief crew.", 26.899773242630385, 1.3119274376417234, 28, 593140, 28928], [13, 3, "Void zero, send the relief crew.", 28.39170068027211, 1.3815873015873017, 28, 626037, 30464], [13, 3, "Shuttle eight, send the relief crew.", 29.95328798185941, 1.3351473922902495, 28, 660470, 29440], [13, 3, "Aurum, send the relief crew.", 31.46843537414966, 1.2190476190476192, 28, 693879, 26880], [14, 3, "Glacier four, no passengers today.", 32.86748299319728, 1.7414965986394557, 28, 724728, 38400], [14, 3, "Myco seven, no passengers today.", 34.788979591836735, 1.7647165532879818, 28, 767097, 38912], [14, 3, "Brass twelve, no passengers today.", 36.73369614512472, 1.6950566893424037, 28, 809978, 37376], [14, 3, "Dune nine, no passengers today.", 38.60875283446712, 1.486077097505669, 28, 851323, 32768], [14, 3, "Void zero, no passengers today.", 40.27482993197279, 1.6602267573696146, 28, 888060, 36608], [14, 3, "Shuttle eight, no passengers today.", 42.1150566893424, 1.6718367346938776, 28, 928637, 36864], [14, 3, "Aurum, no passengers today.", 43.96689342403628, 1.5209070294784581, 28, 969470, 33536], [15, 3, "Glacier four, unload the supplies.", 45.66780045351474, 1.6834467120181407, 28, 1006975, 37120], [15, 3, "Myco seven, unload the supplies.", 47.53124716553288, 1.6718367346938776, 28, 1048064, 36864], [15, 3, "Brass twelve, unload the supplies.", 49.38308390022676, 1.799546485260771, 28, 1088897, 39680], [15, 3, "Dune nine, unload the supplies.", 51.36263038548753, 1.5905668934240362, 28, 1132546, 35072], [15, 3, "Void zero, unload the supplies.", 53.13319727891157, 1.8575963718820863, 28, 1171587, 40960], [15, 3, "Shuttle eight, unload the supplies.", 0.08, 1.5325170068027212, 29, 1764, 33792], [15, 3, "Aurum, unload the supplies.", 1.7925170068027212, 1.3931972789115645, 29, 39525, 30720], [14, 1, "Glacier four, check the cab.", 3.3657142857142857, 1.253877551020408, 29, 74214, 27648], [14, 1, "Myco seven, check the cab.", 4.7995918367346935, 1.3235374149659864, 29, 105831, 29184], [14, 1, "Brass twelve, check the cab.", 6.30312925170068, 1.2654875283446712, 29, 138984, 27904], [14, 1, "Dune nine, check the cab.", 7.748616780045351, 1.0448979591836736, 29, 170857, 23040], [14, 1, "Void zero, check the cab.", 8.973514739229024, 1.3467573696145125, 29, 197866, 29696], [14, 1, "Shuttle eight, check the cab.", 10.500272108843538, 1.207437641723356, 29, 231531, 26624], [14, 1, "Aurum, check the cab.", 11.887709750566893, 1.0332879818594105, 29, 262124, 22784], [15, 1, "Glacier four, there is a cat in here.", 13.100997732426304, 1.497687074829932, 29, 288877, 33024], [15, 1, "Myco seven, there is a cat in here.", 14.778684807256235, 1.486077097505669, 29, 325870, 32768], [15, 1, "Brass twelve, there is a cat in here.", 16.444761904761904, 1.4048072562358276, 29, 362607, 30976], [15, 1, "Dune nine, there is a cat in here.", 18.02956916099773, 1.3235374149659864, 29, 397552, 29184], [15, 1, "Void zero, there is a cat in here.", 19.533106575963718, 1.509297052154195, 29, 430705, 33280], [15, 1, "Shuttle eight, there is a cat in here.", 21.222403628117913, 1.3467573696145125, 29, 467954, 29696], [15, 1, "Aurum, there is a cat in here.", 22.749160997732428, 1.2190476190476192, 29, 501619, 26880], [8, 1, "Glacier four, check the collar.", 24.148208616780046, 1.5209070294784581, 29, 532468, 33536], [8, 1, "Myco seven, check the collar.", 25.849115646258504, 1.6486167800453515, 29, 569973, 36352], [8, 1, "Brass twelve, check the collar.", 27.677732426303855, 1.5209070294784581, 29, 610294, 33536], [8, 1, "Dune nine, check the collar.", 29.378639455782313, 1.2887074829931973, 29, 647799, 28416], [8, 1, "Void zero, check the collar.", 30.84734693877551, 1.4512471655328798, 29, 680184, 32000], [8, 1, "Shuttle eight, check the collar.", 32.47859410430839, 1.4164172335600906, 29, 716153, 31232], [8, 1, "Aurum, check the collar.", 34.07501133786848, 1.2770975056689342, 29, 751354, 28160], [15, 2, "Glacier four, look across the ring.", 35.532108843537415, 1.5673469387755101, 29, 783483, 34560], [15, 2, "Myco seven, look across the ring.", 37.27945578231292, 1.6137868480725623, 29, 822012, 35584], [15, 2, "Brass twelve, look across the ring.", 39.07324263038549, 1.5905668934240362, 29, 861565, 35072], [15, 2, "Dune nine, look across the ring.", 40.843809523809526, 1.3003174603174603, 29, 900606, 28672], [15, 2, "Void zero, look across the ring.", 42.324126984126984, 1.6370068027210884, 29, 933247, 36096], [15, 2, "Shuttle eight, look across the ring.", 44.14113378684807, 1.3815873015873017, 29, 973312, 30464], [15, 2, "Aurum, look across the ring.", 45.702721088435375, 1.18421768707483, 29, 1007745, 26112], [8, 2, "Glacier four, i see another tower.", 47.0669387755102, 1.9156462585034013, 29, 1037826, 42240], [8, 2, "Myco seven, i see another tower.", 49.1625850340136, 1.9272562358276644, 29, 1084035, 42496], [8, 2, "Brass twelve, i see another tower.", 0.08, 2.066575963718821, 30, 1764, 45568], [8, 2, "Dune nine, i see another tower.", 2.326575963718821, 1.8459863945578232, 30, 51301, 40704], [8, 2, "Void zero, i see another tower.", 4.352562358276644, 1.822766439909297, 30, 95974, 40192], [8, 2, "Shuttle eight, i see another tower.", 6.355328798185941, 2.020136054421769, 30, 140135, 44544], [8, 2, "Aurum, i see another tower.", 8.55546485260771, 1.5905668934240362, 30, 188648, 35072], [9, 2, "Glacier four, somebody waved.", 10.326031746031745, 1.3119274376417234, 30, 227689, 28928], [9, 2, "Myco seven, somebody waved.", 11.81795918367347, 1.3931972789115645, 30, 260586, 30720], [9, 2, "Brass twelve, somebody waved.", 13.391156462585034, 1.2887074829931973, 30, 295275, 28416], [9, 2, "Dune nine, somebody waved.", 14.859863945578232, 1.1493877551020408, 30, 327660, 25344], [9, 2, "Void zero, somebody waved.", 16.189251700680273, 1.4628571428571429, 30, 356973, 32256], [9, 2, "Shuttle eight, somebody waved.", 17.832108843537416, 1.1145578231292517, 30, 393198, 24576], [9, 2, "Aurum, somebody waved.", 19.126666666666665, 1.1261678004535147, 30, 421743, 24832], [1, 1, "Leave the brake on for a second. Hear that?", 20.43283446712018, 1.9736961451247166, 30, 450544, 43520], [1, 1, "Tower, Glacier Four. Rear bogie, platform side. I need a fitter.", 22.586530612244896, 3.5526530612244898, 30, 498033, 78336], [4, 1, "Understood. Two stays closed. Can I use Three?", 26.31918367346939, 2.6238548752834467, 30, 580338, 57856], [2, 1, "Give me a minute. The tanker is still across it.", 29.123038548752834, 1.9969160997732427, 30, 642163, 44032], [2, 1, "Three is clear. Send them through.", 31.29995464852608, 1.497687074829932, 30, 690164, 33024], [5, 1, "Buffers touching. Testing the latch.", 32.97764172335601, 1.6834467120181407, 30, 727157, 37120], [5, 1, "Good pull. We are connected.", 34.84108843537415, 1.2887074829931973, 30, 768246, 28416], [5, 1, "No contact. Backing off for another try.", 36.30979591836735, 1.9853061224489796, 30, 800631, 43776], [2, 1, "First pass complete. I need a second reading.", 38.475102040816324, 1.8924263038548752, 30, 848376, 41728], [9, 1, "I have the rear car. Starting at the axle.", 40.5475283446712, 2.1130158730158732, 30, 894073, 46592], [6, 2, "Last passenger aboard. Clear the step.", 42.840544217687075, 1.822766439909297, 30, 944634, 40192], [10, 1, "Hold position. I am bringing the spare valve.", 44.84331065759637, 2.1130158730158732, 30, 988795, 46592], [10, 1, "Wheel free. Test the brake again.", 47.136326530612244, 1.6950566893424037, 30, 1039356, 37376], [8, 3, "Pump is running. I can see the gauge moving.", 49.011383219954645, 2.043356009070295, 30, 1080701, 45056], [6, 2, "Leave the trolley with me. I know that red scarf.", 51.234739229024946, 2.066575963718821, 30, 1129726, 45568], [7, 0, "Snow is drifting across our points. We will call when ready.", 53.481315192743764, 3.006984126984127, 30, 1179263, 66304], [11, 0, "Filters are clear. Ready to hand over.", 56.66829931972789, 1.811156462585034, 30, 1249536, 39936], [12, 0, "Your clock is a minute ahead of us again.", 58.659455782312925, 1.4048072562358276, 30, 1293441, 30976], [13, 0, "The sand has lifted. You can open the line.", 60.24426303854875, 1.9388662131519274, 30, 1328386, 42752], [14, 0, "Optical signal received. Confirm tail by sight.", 62.36312925170068, 2.461315192743764, 30, 1375107, 54272], [15, 1, "Signal sighted. The last axle is clear.", 0.08, 2.0317460317460316, 31, 1764, 44800], [0, 0, "Stand by. I have a change of route.", 2.291746031746032, 1.6137868480725623, 31, 50533, 35584], [3, 1, "The rear brake is dragging. I can feel it.", 4.085532879818594, 1.811156462585034, 31, 90086, 39936], [5, 1, "Uncoupled. I am clear of the points.", 6.076689342403628, 1.7066666666666668, 31, 133991, 37632], [0, 0, "Junction to all crews. Check your headsets.", 7.963356009070295, 2.043356009070295, 31, 175592, 45056], [4, 0, "Taking over the desk. I have your open work.", 10.18671201814059, 1.9853061224489796, 31, 224617, 43776], [9, 1, "That scanner is offline. I will collect the spare.", 12.35201814058957, 2.2175056689342405, 31, 272362, 48896], [1, 3, "The bearing is knocking again. I marked the housing.", 14.74952380952381, 2.2291156462585033, 31, 325227, 49152], [6, 2, "Aisle clear. All bags accounted for.", 17.158639455782314, 2.124625850340136, 31, 378348, 46848], [8, 3, "Tank full. Closing the valve.", 19.463265306122448, 1.5441269841269842, 31, 429165, 34048], [10, 1, "The switch is clear of ice. Try it now.", 21.187392290249434, 1.9620861678004535, 31, 467182, 43264], [15, 2, "Another bus is on its way. Stay under the canopy.", 23.329478458049888, 2.2987755102040817, 31, 514415, 50688], [0, 2, "Use platform one.", 25.80825396825397, 0.8475283446712019, 31, 569072, 18688], [0, 2, "one is occupied. Keep the signal red.", 26.83578231292517, 1.9040362811791383, 31, 591729, 41984], [6, 2, "Doors open on one.", 28.91981859410431, 0.9636281179138322, 31, 637682, 21248], [6, 2, "one is clear for boarding.", 30.06344671201814, 1.0565079365079366, 31, 662899, 23296], [0, 2, "Use platform two.", 31.29995464852608, 0.9404081632653061, 31, 690164, 20736], [0, 2, "two is occupied. Keep the signal red.", 32.420362811791385, 1.7763265306122449, 31, 714869, 39168], [6, 2, "Doors open on two.", 34.37668934240363, 0.9984580498866213, 31, 758006, 22016], [6, 2, "two is clear for boarding.", 35.55514739229025, 1.0448979591836736, 31, 783991, 23040], [0, 2, "Use platform three.", 36.78004535147392, 1.0565079365079366, 31, 811000, 23296], [0, 2, "three is occupied. Keep the signal red.", 38.01655328798186, 1.9504761904761905, 31, 838265, 43008], [6, 2, "Doors open on three.", 40.14702947845805, 1.0913378684807256, 31, 885242, 24064], [6, 2, "three is clear for boarding.", 41.41836734693877, 1.0913378684807256, 31, 913275, 24064], [0, 0, "I hear you. Go ahead.", 42.6897052154195, 1.1145578231292517, 31, 941308, 24576], [0, 0, "Say again, please. I missed the last part.", 43.984263038548754, 1.9969160997732427, 31, 969853, 44032], [0, 0, "Copy that. Standing by.", 46.161179138322, 1.4048072562358276, 31, 1017854, 30976], [1, 0, "I hear you. Go ahead.", 47.745986394557825, 1.3815873015873017, 31, 1052799, 30464], [1, 0, "Say again, please. I missed the last part.", 49.30757369614513, 2.0549659863945577, 31, 1087232, 45312], [1, 0, "Copy that. Standing by.", 51.54253968253968, 1.555736961451247, 31, 1136513, 34304], [2, 0, "I hear you. Go ahead.", 53.27827664399093, 1.207437641723356, 31, 1174786, 26624], [2, 0, "Say again, please. I missed the last part.", 54.66571428571429, 1.8808163265306121, 31, 1205379, 41472], [2, 0, "Copy that. Standing by.", 0.08, 1.4512471655328798, 32, 1764, 32000], [3, 0, "I hear you. Go ahead.", 1.7112471655328798, 1.1493877551020408, 32, 37733, 25344], [3, 0, "Say again, please. I missed the last part.", 3.0406349206349206, 1.8924263038548752, 32, 67046, 41728], [3, 0, "Copy that. Standing by.", 5.113061224489796, 1.2887074829931973, 32, 112743, 28416], [4, 0, "I hear you. Go ahead.", 6.581768707482993, 1.2770975056689342, 32, 145128, 28160], [4, 0, "Say again, please. I missed the last part.", 8.038866213151927, 2.078185941043084, 32, 177257, 45824], [4, 0, "Copy that. Standing by.", 10.297052154195011, 1.4512471655328798, 32, 227050, 32000], [5, 0, "I hear you. Go ahead.", 11.928299319727891, 1.0565079365079366, 32, 263019, 23296], [5, 0, "Say again, please. I missed the last part.", 13.164807256235827, 1.8575963718820863, 32, 290284, 40960], [5, 0, "Copy that. Standing by.", 15.202403628117914, 1.3467573696145125, 32, 335213, 29696], [6, 0, "I hear you. Go ahead.", 16.729160997732425, 1.253877551020408, 32, 368878, 27648], [6, 0, "Say again, please. I missed the last part.", 18.163038548752834, 1.9272562358276644, 32, 400495, 42496], [6, 0, "Copy that. Standing by.", 20.2702947845805, 1.3467573696145125, 32, 446960, 29696], [7, 0, "I hear you. Go ahead.", 21.79705215419501, 1.4280272108843537, 32, 480625, 31488], [7, 0, "Say again, please. I missed the last part.", 23.405079365079366, 1.9853061224489796, 32, 516082, 43776], [7, 0, "Copy that. Standing by.", 25.570385487528345, 1.6021768707482993, 32, 563827, 35328], [8, 0, "I hear you. Go ahead.", 27.352562358276643, 1.242267573696145, 32, 603124, 27392], [8, 0, "Say again, please. I missed the last part.", 28.77482993197279, 2.136235827664399, 32, 634485, 47104], [8, 0, "Copy that. Standing by.", 31.09106575963719, 1.6137868480725623, 32, 685558, 35584], [9, 0, "I hear you. Go ahead.", 32.88485260770975, 1.230657596371882, 32, 725111, 27136], [9, 0, "Say again, please. I missed the last part.", 34.29551020408163, 2.043356009070295, 32, 756216, 45056], [9, 0, "Copy that. Standing by.", 36.51886621315193, 1.4280272108843537, 32, 805241, 31488], [10, 0, "I hear you. Go ahead.", 38.12689342403628, 1.195827664399093, 32, 840698, 26368], [10, 0, "Say again, please. I missed the last part.", 39.50272108843537, 1.8808163265306121, 32, 871035, 41472], [10, 0, "Copy that. Standing by.", 41.563537414965985, 1.3235374149659864, 32, 916476, 29184], [11, 0, "I hear you. Go ahead.", 43.067074829931975, 1.253877551020408, 32, 949629, 27648], [11, 0, "Say again, please. I missed the last part.", 44.500952380952384, 1.9969160997732427, 32, 981246, 44032], [11, 0, "Copy that. Standing by.", 46.67786848072562, 1.4280272108843537, 32, 1029247, 31488], [12, 0, "I hear you. Go ahead.", 48.28589569160998, 1.1609977324263039, 32, 1064704, 25600], [12, 0, "Say again, please. I missed the last part.", 49.62689342403628, 1.7182766439909296, 32, 1094273, 37888], [12, 0, "Copy that. Standing by.", 51.52517006802721, 1.2654875283446712, 32, 1136130, 27904], [13, 0, "I hear you. Go ahead.", 52.97065759637188, 1.2190476190476192, 32, 1168003, 26880], [13, 0, "Say again, please. I missed the last part.", 0.08, 1.9504761904761905, 33, 1764, 43008], [13, 0, "Copy that. Standing by.", 2.2104761904761903, 1.486077097505669, 33, 48741, 32768], [14, 0, "I hear you. Go ahead.", 3.8765532879818596, 1.2770975056689342, 33, 85478, 28160], [14, 0, "Say again, please. I missed the last part.", 5.3336507936507935, 1.9504761904761905, 33, 117607, 43008], [14, 0, "Copy that. Standing by.", 7.464126984126984, 1.3467573696145125, 33, 164584, 29696], [15, 0, "I hear you. Go ahead.", 8.990884353741496, 1.2190476190476192, 33, 198249, 26880], [15, 0, "Say again, please. I missed the last part.", 10.389931972789116, 1.822766439909297, 33, 229098, 40192], [15, 0, "Copy that. Standing by.", 12.392698412698413, 1.3351473922902495, 33, 273259, 29440]]
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t),t*t*(3-2*t)),sin=Math.sin,cos=Math.cos,PI=Math.PI,step=1/30,
units=['Glacier-4','Myco-7','Brass-12','Dune-9','Void-0','Shuttle-8','Aurum-?','Shunter-X','Probe-3','Crane-5','Haz-2'],
origins=['Boreal-IX','Hypha Prime','Meridian','Ochre Sea','Null Sector','Meridian','Uncharted'],sectors=['4-Frost','7-Spore','12-Gear','9-Silt','0-Void','12-Gear','?-Gold'],hues=[0x52f4ff,0x85ff87,0xffbf44,0xff6d32,0xb477ff,0xffcb6c,0xffdf52],
loads=['Cryogenic samples','Luminous spores','Precision clocks','Oxide slurry','Dark matter','Realm passengers','Sealed bullion','Coupling gear','Flux sensors','Vault transfer','Foam concentrate'],
weather=LW.skies,seasons=['Spring','Summer','Autumn','Winter'],
events=['Aperture power surge','Foreign weather spill','Containment quarantine','Phase-locked stray','Capacitor overheat','Bulk coolant delivery','Open-observation day','Unscheduled mystery consist','Iris seal drill','Magnetic static storm','Track decontamination sweep','Late realm connection'],
jobs=['Wash truck','Vault forklift','Coolant tanker','Baggage tractor','Radiation pickup','Foam tender','Ambulance','Shift bus','Sanding truck','Power van','Sweeper','Coffee van'],
stages=['Charging','Probe clearance','Spin-up','Inbound','Seal check','Coupling','Decontamination','Hull scan','Customs','Loading','Recharging','Outbound lock','Departing','Power down','Track sweep'],
routes=[0,5,1,2,4,3,5,2,0,3,1,4],
crew=['Dispatcher','Ring engineer','Hazmat tech','Customs officer','Traveller','Switcher','Crane operator','Security','Maintenance','Spectator','Barista'],
clock=m=>[Math.floor(m/60)%24,Math.floor(m%60)].map(n=>String(n).padStart(2,'0')).join(':'),
// Arc length along the approach and reverse curves
path=s=>{let t=clamp((s+6)/10);return [s-2*smooth(t),7-5*smooth(t)]},
road=[[17,-9],[18,-6],[18,-2],[16,-1],[-6,-1],[-7,0],[-7,9],[-8,10],[-9.15,10],[-9.64,9],[-9.64,-6],[-8.5,-9],[17,-9]], lengths=road.map(([x,z],i)=>i?Math.hypot(x-road[i-1][0],z-road[i-1][1]):0),total=lengths.reduce((a,b)=>a+b),
roadAt=d=>{d=(d+total)%total;for(let i=1;i<road.length;i++){let l=lengths[i],a=road[i-1],b=road[i];if(d<=l)return [mix(a[0],b[0],d/l),mix(a[1],b[1],d/l),Math.atan2(a[1]-b[1],b[0]-a[0])];d-=l}return [17,-9,0]},
gate=-14, spacing=3.65;
class Legacy{
 constructor(seed=981,replay=false){
 Object.assign(this,{dayRuns:true,wind:270,windAim:270,seed,eta:493,turn:0,t:0,min:493,day:1,season:2,w:1,auto:true,nextWeather:110,phase:3,age:4,u:0,pos:-7.6,vel:.8,shunt:20,iris:1,spin:1,charge:88,dirty:100,bleed:16,wet:0,flash:0,strike:0,evt:-1,ttl:0,nextEvent:70,cooldown:Array(12).fill(0),dir:1,queue:-1,next:1,held:false,role:0,load:1,cycles:0,count:0,coolant:96,foam:98,seen:[0],log:[],history:[],staff:crew.map((role,i)=>({role,shift:(i+2)%3})),cars:jobs.map((name,i)=>({name,d:i<6?i*6:54+(i-6)*6,v:0,wait:0,stop:0,park:i%3?0:i+2})),sweep:-17,watch:0,marked:[],extra:0,wind:1,slack:0,quick:false,interrupt:0,manual:false,call:()=>{}})
 this.note('Glacier-4 entering from Boreal-IX')
 }
 random(){return ((this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0)/4294967296)}
 note(s){this.log.unshift(clock(this.min)+'  '+s);this.log.length=Math.min(32,this.log.length)}
 get passing(){return this.phase===3||this.phase===12}
 get lock(){return [0,3,4,8].includes(this.evt)||this.held||this.interrupt>0}
 get traction(){return 1-this.wet*.31-(this.w===8?.17:0)-(this.u===0&&this.bleed>0?.1:0)}
 get bay(){return this.u===6?3:this.u%3+1}
 get stop(){return 15+this.bay*.95}
 get status(){return this.lock&&!this.passing?'Interlock hold':stages[this.phase]}
 get roadBusy(){return this.cars.some(c=>c.d>36&&c.d<53)}
 change(w){this.w=w;this.nextWeather=this.t+85+this.random()*95;this.history.unshift(clock(this.min)+' '+weather[w]);this.history.length=Math.min(24,this.history.length)}
 flip(){this.dir*=-1;this.note('Phase order reversed');this.call(15)}
}
events.push('The missing minute','The wrong reflection','Night garden','The unclaimed piano','The long thaw','Last bus','Borrowed sunlight','The quiet platform','Foundry dust','The empty return','A visitor in the cab','The second tower')
const traces=['Fuse changed','Drain reopened','Two scans clear','Paw prints at gate','Vent stained','Delivery receipt','Gallery tickets','Brass plate','Blade timings','Ground strap','Clean section','Connection held','Clock reset','Reservoir negative','Luminous drain','Meridian stamp','Switch thawed','Overtime slip','Twin shadow','Speaker repaired','New air filter','Relief supplies','Foreign collar','Return signal']
const teams=[9,0,6,4,5,2,7,4,9,4,10,3,9,4,0,1,8,7,9,9,10,1,3,4],yardZ=b=>2+(b-1)*2.5
function rail(s,b,u){let [x,z]=path(s);return u===6?[s,7]:[x,z+(b-1)*2.5*smooth((x-3.3)/5)]}
const personNames=['Noor','Ira','Sai','Kavi','Tavi','Jin','Alma','Raj','Sol','Lina','Eli','Otto','Sera','Kai','Ren','Rosa','Max','Min','Lee','Ari','Ravi','Kit','Zoe','Mei']
const missions=['Collect runoff','Deliver freight','Transfer coolant','Transfer bags','Survey points','Cool intake','Quarantine check','Relieve shift','Sand switch','Repair power','Sweep road','Restock café']
const driveStops=[28,20,59,23,31,58,16,11,33,56,14,9]
class Terminal extends Legacy{
 constructor(seed=981){
 super(seed)
 Object.assign(this,{version:2,seq:1,lines:[],docks:[],out:false,berth:2,orders:[],cases:[],discover:[],plates:0,blocks:0,signals:[],surface:Array.from({length:36},()=>[0,0,0,0,0,0]),wear:0,service:0,archive:[],lastDay:1,clockwork:0,stepCount:0,users:[],waterUse:0,powerUse:0,port:0,plate:0,manualBay:0,patience:0,policy:0,coat:[100,85,98],stamps:[],incidentNo:0,shift:1,climate:.13,owner:1,goods:[],transcript:[],letter:0,cups:18,scout:0,holdUntil:0,wild:false,delivery:0,eco:false})
 this.cars=jobs.map((name,i)=>({name,d:0,v:0,wait:0,park:1,stop:0,job:'',ticket:0,finish:0,mode:0,load:0}))
 this.realms=origins.slice(0,5).map((name,i)=>({name,offset:[435,-130,75,245,-310][i],sky:[8,3,1,7,5][i],next:30+i*17,waiting:7+i,visits:0,chief:['Anya','Moss','Pavel','Nuri','Echo'][i]}))
 this.people=Array.from({length:64},(_,i)=>({name:personNames[i%24]+(i>23?' '+(i+1):''),r:i%11,shift:Math.floor(i/11)%3,pace:.72+this.random()*.52,friend:(i+11)%64,visits:0,task:'At post'}))
 this.nextShift=42;this.cooldown=Array(24).fill(0);this.nextEvent=43;this.current=this.make(0,2);this.current.actual=this.min;this.current.realm=0;this.current.plan=this.min;this.fill();this.job(7);this.job(11);prepare(this)
 }
 make(u,b){let n=this.seq++;return {id:n,u,b,realm:u===5?(n%5):u%5,plan:this.min,due:this.t,actual:null,crate:'MR-'+String(n).padStart(4,'0'),riders:u===5?22+n%17:3+n%7,where:'Far platform',age:0,dwell:0,stage:7,tag:n===1?'Red scarf':'',checked:0}}
 fill(){
 for(let k=0;k<20&&this.lines.length<4;k++){
 let u=routes[this.next];this.next=(this.next+this.dir+12)%12
 if(this.lines.some(q=>q.u===u))continue
 let q=this.make(u,[2,1,3,1,3,2,3][u]),last=this.lines.at(-1)
 q.due=Math.max(this.t,last?.due||0)+28+Math.round(this.random()*10);q.plan=(this.min+(q.due-this.t))%1440;this.lines.push(q)
 }}
 get bay(){return this.berth||2}
 get stop(){return 19.7}
 get roadBusy(){return this.cars.some(c=>c.mode<4&&c.mode&&c.d>34.8&&c.d<54)}
 get lock(){return this.held||this.cases.some(c=>[0,3,4,8,16].includes(c.i))||this.interrupt>0}
 get reason(){
 if(this.passing)return 'Going through the ring now'
 if(this.held)return 'Dispatcher hold · release interlock'
 let bad=this.cases.find(c=>[0,3,4,8,16].includes(c.i))
 if(bad)return events[bad.i]+' → '+jobs[teams[bad.i]]
 if(this.phase===0&&this.roadBusy)return 'Crossing occupied · waiting for tail'
 if(this.phase===0&&!this.owner)return this.docks.length?'Waiting for a platform or return path':'Awaiting remote clearance'
 if(this.pauseOrders&&!this.owner)return 'New orders paused';if(this.coolant<8)return 'Coolant tanker requested'
 if(this.foam<8)return 'Wash supply requested'
 if(this.charge<100&&[0,10].includes(this.phase))return 'Waiting for capacitor bank'
 return stages[this.phase]+' · '+(this.out?'Outbound':'Arrival')+' X'+this.bay
 }
 get status(){return !this.owner?'Routing':this.lock&&!this.passing?'Interlock hold':stages[this.phase]}
 has(i){return this.cases.some(c=>c.i===i)}
 job(i,urgent=false){
 let c=this.cars[i];if(c.mode||c.job)return c.ticket
 c.ticket++;c.job=missions[i];c.urgent=urgent;c.load=i===2||i===0?80:1;return c.ticket
 }
 say(id){this.call(1000+id)}
 traffic(h){advanceRoutes(this,h)}
 event(i){
 if(this.has(i)||this.cooldown[i]>this.t||this.cases.length>=3||[0,2,3,4,8,9,16].includes(i)&&this.cases.some(c=>[0,2,3,4,8,9,16].includes(c.i)))return false
 let vehicle=teams[i],ticket=this.job(vehicle,true),c={i,vehicle,ticket,age:0,min:[9,17,21,12,19,15,55,12,9,16,15,18,15,17,24,24,18,22,15,19,14,26,17,22][i],alt:this.random()>.5}
 this.incidentNo++;this.cases.push(c);this.cooldown[i]=this.t+166;this.evt=this.cases[0].i
 if(i===7)this.queue=6
 if(i===1)this.bleed=58
 if(i===0)this.charge=Math.min(100,this.charge+14)
 if(i===4){this.coolant=Math.max(0,this.coolant-30);c.tank=this.job(2,true)}
 if(i===10)this.extra=1
 if(i===12)this.realms[2].offset++
 if(i===9&&this.u!==4)this.queue=4
 if(i===11){this.patience=14;this.queue=5}
 if(i===2){c.pickup=this.job(4,true);c.tender=this.job(5,true)}
 if(i===14)this.surface[7][2]=1
 if(i===15)this.current.tag='Piano · unidentified'
 if(i===16)this.surface[1][1]=1
 if(i===17)this.cups=Math.max(0,this.cups-2)
 if(i===19)this.speakerOut=true
 if(i===20){this.wear+=22;this.clogged=true}
 if(i===21)this.aid=true
 if(i===17)this.nextShift=this.t+70
 if(i===21)this.queue=5
 if(i===22)this.catRide=true
 if(i===23)this.mirrored=true
 this.note(events[i]);this.call(20+i);return true
 }
 incident(h){
 if(!this.pauseOrders&&this.t>this.nextEvent){
 let pool=[0,3,4,5,6,7,8,10,15,17,19,21,22]
 if(this.bleed)pool.push(1,2)
 if(this.u===4)pool.push(9,13)
 if(this.u===5)pool.push(11)
 if(this.u===2)pool.push(12)
 if(this.u===1||this.surface[7][2]>.1)pool.push(14)
 if(this.u===0||this.w===8)pool.push(16)
 if(this.u===3)pool.push(20)
 if(this.iris>.5)pool.push(18)
 if(this.plates>=3)pool.push(23)
 this.event(pool[Math.floor(this.random()*pool.length)]);this.nextEvent=this.t+44+this.random()*55
 }
 for(let c of this.cases){
 c.age+=h;let i=c.i,ok=this.cars[c.vehicle].finish>=c.ticket
 if(c.choice)ok=ok&&this.cars[c.alternate].finish>=c.handover
 if(c.tank)ok=ok&&this.cars[2].finish>=c.tank
 if(ok&&i===4)ok=this.coolant>=8&&this.heat<50
 if(ok&&i===16){if(this.surface[1][1]>.22){c.ticket=this.job(8,true);ok=false}else if(!c.signed){this.say(1002);c.signed=true}}
 if(ok&&i===2)ok=this.cars[4].finish>=c.pickup&&this.cars[5].finish>=c.tender
 if(ok&&i===14&&this.surface[7][2]>.35){this.surface[7][2]=Math.max(0,this.surface[7][2]-h*.47);ok=false}
 if(ok&&i===20&&this.surface[2][3]>.3){this.surface[2][3]=Math.max(0,this.surface[2][3]-h*.32);ok=false}
 if(c.age>=c.min&&ok&&(![0,3,8].includes(i)||!this.passing&&this.iris===0)){
 if(c.choice){remember(this,0,c.choice+' · verified');if(i===4||i===0){this.load=1;this.eco=false}if(i===3)this.wild=false;if(i===6)this.patience=0;if(i===7&&this.plates)this.event(23)}
 c.done=true;this.note(traces[i]+(c.alt?' · verified':' · logged'));if(!this.discover.includes(i))this.discover.push(i)
 if(i===12)this.realms[2].offset--
 if(i===19)this.speakerOut=false
 if(i===20){this.clogged=false;this.job(9)}
 if(i===22)this.collar=this.current.realm
 if(i===15){this.note(c.alt?'Piano claimed by Meridian':'Piano retained in customs');this.current.tag=c.alt?'Meridian piano':'Claim filed'}
 if(i===22)this.catRide=false
 if(i===23)this.mirrored=false
 if(i===11)this.patience=0
 if(i===7&&this.u!==6)this.queue=6
 if(i===14)this.surface[7][2]=.05
 }}
 if(this.cases.some(c=>c.done))this.cases=this.cases.filter(c=>!c.done)
 this.evt=this.cases[0]?.i??-1
 }
 climateTick(){
 for(let r of this.realms)if(r.next<=this.t){r.next=this.t+70+this.random()*90;r.sky=Math.floor(this.random()*9);r.closedUntil=this.t+([4,6,8].includes(r.sky)?12:0);r.waiting=Math.min(r.capacity,r.waiting+3)}
 if(!this.pauseOrders&&this.t>this.nextShift){this.nextShift=this.t+158;this.job(7);this.cups-=4;if(this.cups<6)this.job(11)}
 if(!this.pauseOrders&&this.wear>68)this.job(9)
 if(!this.pauseOrders&&this.coolant<36)this.job(2,true)
 if(!this.pauseOrders&&this.foam<34)this.job(0,true)
 for(let i=0;i<36;i++){
 let cell=this.surface[i],shade=i%12<4,heat=.3*sin((this.min-360)*PI/720)+(this.season===3?-.4:.15)+cell[4]
 cell[0]=clamp(cell[0]+(this.wet*(shade?.009:.055)-.014-Math.max(0,heat)*.026))
 if(heat<0){let f=Math.min(cell[0],.035);cell[0]-=f;cell[1]=clamp(cell[1]+f)}
 else{let m=Math.min(cell[1],heat*.06);cell[1]-=m;cell[0]=clamp(cell[0]+m)}
 cell[2]*=shade&&cell[0]>.2?.999:.98;cell[3]*=.99-cell[0]*.16;cell[4]*=.94;cell[5]*=.81
 if(this.bleed>0&&i%12<6&&i%3===this.stepCount/30%3){let k=[1,2,4,3,5,4,5][this.u];cell[k]=clamp(cell[k]+.22)}
 }
 if(!this.pauseOrders&&this.surface[1][1]>.8)this.job(8)
 if(!this.pauseOrders&&this.surface[2][3]>.6)this.job(10)
 if(this.w===8)this.surface[20][1]=clamp(this.surface[20][1]+.05)
 if(this.day!==this.lastDay){this.archive.unshift('Day '+this.lastDay+' · '+this.count+' crossings · '+this.plates+' plates');this.archive.length=Math.min(this.archive.length,30);this.lastDay=this.day}
 }
 pick(){
 let free=b=>!this.docks.some(q=>q.b===b)
 if(this.queue>=0&&!this.docks.some(q=>q.u===this.queue)){
 let idx=this.lines.findIndex(q=>q.u===this.queue),q=idx<0?this.make(this.queue,this.queue===6?3:1):this.lines.splice(idx,1)[0]
 q.due=this.t;q.plan=this.min;this.lines.unshift(q);this.lines.length=Math.min(this.lines.length,5);this.queue=-1
 }
 let r=this.docks.filter(q=>q.stage===10).sort((a,b)=>b.age-a.age)[0],q=this.lines.find(q=>q.due<=this.t&&!(this.realms[q.realm].closedUntil>this.t)&&!this.docks.some(d=>d.u===q.u)&& (q.u!==6||free(3)))
 if(r&&(!q||this.docks.length===3||r.age>90||this.departFirst)){
 this.current=r;this.out=true;this.docks.splice(this.docks.indexOf(r),1);this.departFirst=false
 }else if(q&&!this.pauseOrders&&this.docks.length<3){
 this.lines.splice(this.lines.indexOf(q),1);this.fill();this.out=false
 q.b=q.u===6?3:[this.manualBay,q.b,1,2,3].find(b=>b&&free(b));this.manualBay=0;this.current=q
 }else return
 let a=this.current;this.owner=a.id;this.u=a.u;this.berth=a.b;this.eta=a.plan
 this.pos=this.out?this.stop:-16;this.dirty=this.out?0:[100,100,32,95,45,12,0][a.u];this.coat=[this.dirty,this.dirty*.96,this.dirty*.9]
 this.cycle(this.out?10:0)
 }
 dock(h){dockJobs(this,h)}
 cycle(p){
 let q=this.current;this.phase=p;this.age=0;this.vel=0
 if(p===3){
 q.frozen=q.u===0&&(this.season===3||q.id%3===1);q.physics=trainState(this,q);q.seats=Array.from({length:q.riders},(_,i)=>q.id*100+i);this.eta=q.actual=this.min;this.bleed=this.has(1)?58:35;this.seen.includes(this.u)||this.seen.push(this.u)
 let r=this.realms[q.realm];r.visits++;r.waiting=Math.max(0,r.waiting-q.riders);q.where='Inbound'
 this.history.unshift(clock(this.min)+' '+sectors[this.u]+' bleed');this.history.length=Math.min(24,this.history.length)
 if(q.id===1){q.tag=this.t>=34?'Red scarf aboard':'Left at Boreal';this.note(q.tag);this.lost=q.tag.startsWith("Left");this.passport.claim=this.lost?"Held at Boreal":"With Tavi";remember(this,4,this.passport.claim)}else if(this.lost&&q.realm===0){q.tag="Scarf recovered";this.lost=false;this.note(q.tag)}
 }
 if(p===1)this.say(987+q.realm);if(p===4&&q.frozen)this.say(994);if(p===4)this.charge=Math.max(0,this.charge-42)
 if(p===6){let v=this.policy===1?4:7;this.foam-=v;this.waterUse+=v}
 if(p===7){
 this.call(7,q.u); this.shunterRoute=0;
 if(this.has(11)&&this.patience>0)q.tag='Late connection held'
 if(this.has(21)){q.riders=0;q.seats=[];q.tag='Relief supplies'}
 q.dwell=(this.quick?34:56)+this.patience+(q.u===0?13:0);q.where='Inspection';q.age=0;this.docks.push(q);this.shunt=20;this.owner=0;this.phase=0;this.out=false;this.pick()
 }
 if(p===12){this.call(17,q.u);this.cycles++;this.coolant=Math.max(0,this.coolant-6);this.powerUse+=6}
 if(p===13){this.count++;this.charge=36;this.say(992);this.wear+=6;this.letter++;if(this.u===6)this.plates++
 this.realms[q.realm].last=q.crate;this.journeyLog.unshift({id:q.id,crate:q.crate,t:this.t,realm:q.realm,riders:q.riders,seats:q.seated?.length||0,scans:q.evidence?.length||0,latches:q.corners?.length||0,receipt:q.receipt?.t??null});this.journeyLog.length=Math.min(this.journeyLog.length,12)
 this.goods.unshift(q.crate+' · '+q.where+' · '+q.riders+' riders');this.goods.length=Math.min(22,this.goods.length);this.note(units[this.u]+' departed')}
 if(p===14)this.sweep=17
 if([1,3,6,12].includes(p))this.note(units[this.u]+' · '+stages[p])
 if(p!==7)this.call(p)
 }
 drive(goal,limit,h){return driveTrain(this,goal,limit,h)}
 tick(h=step){
 this.stepCount++;this.t+=h;if(this.dayRuns)this.min+=h;{const d=(this.windAim-this.wind+540)%360-180;this.wind=(this.wind+Math.max(-h*14,Math.min(h*14,d))+360)%360}this.turn+=h*this.spin*.86;if(this.min>=1440){this.min-=1440;this.day++;if(this.day%3===0)this.season=(this.season+1)%4;this.flip()}
 this.bleed=Math.max(0,this.bleed-h);this.interrupt=Math.max(0,this.interrupt-h);this.wet=mix(this.wet,[3,4,6].includes(this.w)?1:0,h*.12);this.flash=Math.max(0,this.flash-h*2.9)
 this.climate=mix(this.climate,[.01,.13,.51,.46,.71,.5,.84,.14,.38][this.w],h*.24)
 if(this.w===6&&this.t>this.strike){this.strike=this.t+16+this.random()*21;this.flash=1;this.call(80);if(this.random()<.24)this.event(0)}
 if(this.auto&&this.t>this.nextWeather)this.change(Math.floor(this.random()*9))
 if(this.stepCount%30===0)this.climateTick()
 plant(this,h);envelope(this,h);if(this.stepCount%6===0)localStep(this);if(this.stepCount%3===0)workStep(this,h*3);this.traffic(h);this.incident(h);this.dock(h);if(this.winter)winterRun(this,h)
 if(!this.owner)this.pick()
 let p=this.phase,halt=this.lock&&!this.passing&&![4,5,6,14].includes(p),open=this.passing||!halt&&[1,2,11].includes(p)&&!this.roadBusy&&this.charge>=99.9
 this.spin=mix(this.spin,open?1:halt?0:.14,h*.88)
 this.iris=clamp(this.iris+(open&&this.spin>.48?h*.52:-h*(halt?2.2:.65)))
 if(this.charge<100&&!halt&&[0,10,1,2,11].includes(p))this.charge=Math.min(100,this.charge+h*7*this.load)
 if(!this.owner)return
 if(halt){if(!this.halted)this.call(16);this.halted=true;this.vel=0;return}this.halted=false
 this.age+=h;let a=this.age
 if(a>90&&!this.recover){this.watch++;this.recover=true;this.note('Priority rescue · '+this.reason);this.job(9,true);this.job(2,true);this.job(0,true)}
 if(a<1)this.recover=false
 switch(p){
 case 0:if(this.charge===100&&!this.roadBusy&&!(this.t<this.giveWay)&&a>2&&this.foam>=8&&this.coolant>=8&&this.t>=this.holdUntil)this.cycle(1);break
 case 1:if(a>6&&this.sensors.probe===1&&this.iris===1&&!this.roadBusy)this.cycle(2);break
 case 2:if(a>2&&this.iris===1&&this.irisParts.every(v=>v>.998)&&this.spin2>.92&&!this.roadBusy)this.cycle(3);break
 case 3:if(this.u===6){if(this.drive(31,3.8,h))this.cycle(13)}
 else if(this.drive(-4.45,1.42,h))this.cycle(4);break
 case 4:if(!this.iris&&a>2)this.cycle(5);break
 case 5:{
 let q=this.current,contact=routeAt(q.physics[0].x+spacing,q.b,q.u),d=this.shunt-contact
 if(q.retryTo){this.shunt+=h*.57;if(this.shunt>=q.retryTo)q.retryTo=0;break}
 if(d>.002)this.shunt-=Math.min(d,h*Math.min(3.32,.14+Math.max(0,d)*1.57))
 else{
 if(!q.coupling){q.coupling=.001;this.knock=this.t;this.say(977)}
 q.coupling+=h
 if(q.coupling>.75&&!q.retry&&q.id%11===0){q.retry=true;q.retryTo=this.shunt+.65;q.coupling=0;this.say(979);break}
 q.airLine=clamp((q.coupling-.4)*1.5);q.pullTest=q.coupling>1.24&&q.airLine===1&&d<=.002;if(q.pullTest&&q.coupling>1.6){q.latched=true;this.say(978);this.cycle(6)}
 }
 break}
 case 6:
 for(let j=0;j<3;j++)this.coat[j]=Math.min(this.coat[j],100*clamp((7+spacing*j-this.pos)/5))
 this.dirty=this.coat.reduce((a,b)=>a+b,0)/3
 this.shunt=Math.min(22,routeAt(this.current.physics[0].x+spacing,this.bay,this.u));if(this.current.latched&&this.shunt>4){this.current.latched=false;this.say(995)}
 if(this.winter&&this.current.id===1&&!this.winter.spotted){
 let w=this.winter
 if(!w.short&&this.drive(this.stop-.63,1.55,h)){w.short=this.t;this.vel=0;this.note('Rear step short · await hand signal');this.people[5].gesture=1}
 if(w.short&&this.t>w.short+2){this.people[5].gesture=0;w.spotted=true;this.note('Jin · creep to marker')}
 break
 }
 if(this.drive(this.stop,this.winter&&this.current.id===1?.39:this.policy===1?1.33:1.76,h)){this.dirty=0;this.shunt=20;this.cycle(7)}
 break
 case 10:if(this.charge===100&&!this.roadBusy&&!(this.t<this.giveWay)&&a>3&&this.coolant>=8)this.cycle(11);break
 case 11:if(a>4&&this.iris===1&&this.irisParts.every(v=>v>.998)&&this.spin2>.92&&!this.roadBusy)this.cycle(12);break
 case 12:if(this.drive(-16,2.85,h))this.cycle(13);break
 case 13:if(!this.iris&&a>2){if((this.extra||this.count%4===0)&&!this.docks.some(d=>d.b===3))this.cycle(14);else {this.owner=0;this.phase=0;this.pos=-16}}break
 case 14:this.sweep-=h*3.55;if(this.sweep< -12){this.owner=0;this.phase=0;this.extra=0;this.pos=-16}break
 }
 }
}

const callname=['Noor','Ira','Sai','Ren','Otto','Jin','Kavi','Anya','Sol','Lea','Mei','Moss','Pavel','Nuri','Echo','Kit']
const crews=['Dispatch','Ring engineer','Inspection','Conductor','Relief desk','Shunter','Customs','Boreal','Power','Verifier','Fitter','Hypha','Meridian','Ochre','Null','Signal']
const tables=[1,2,3].map(b=>{
 let lengths=[0],last=rail(-30,b,0)
 for(let i=1;i<=1300;i++){let n=rail(-30+i*.05,b,0);lengths.push(lengths.at(-1)+Math.hypot(n[0]-last[0],n[1]-last[1]));last=n}
 return lengths
})
function arcAt(s,b,u){if(u===6)return s;let n=clamp((s+30)*20,0,1299),i=n|0,l=tables[b-1];return mix(l[i],l[i+1],n-i)-30}
function routeAt(s,b,u){if(u===6)return s;let l=tables[b-1],a=0,z=1300;while(z-a>1){let k=(z+a)>>1;if(l[k]<s+30)a=k;else z=k}return -30+(a+(s+30-l[a])/(l[z]-l[a]))*.05}
const atRail=(s,b,u)=>rail(routeAt(s,b,u),b,u)
const fleetMass=[[46,34,37],[49,64,56],[51,34,41],[62,84,69],[31,22,23],[39,33,29],[49,46,48]]
function trainState(s,q){
 let start=arcAt(s.pos,q.b,q.u)
 return fleetMass[q.u].map((mass,i)=>({x:start-i*spacing,v:s.vel*(s.out?-1:1),mass:mass*(i&&s.empty?.6:1),pressure:0,turn:0,heat:18,kN:0,slip:0,roll:0,heave:.17,dy:0,drag:q.frozen&&i===2?5:0}))
}
function driveTrain(s,goal,limit,h){
 let q=s.current,w=q.physics??=trainState(s,q),g=arcAt(goal,q.b,q.u),u=q.u
 if(q.target!==goal){q.target=goal;q.stopError=null;q.maxBrake=0;q.brakeFrom=null;q.over=false}
 let lead=w[0],delta=g-lead.x,dir=Math.sign(delta),rem=Math.abs(delta)
 let near=atRail(lead.x,q.b,u),patch=s.patches[tile(...near)],wet=Math.max(s.wet,s.ground[tile(...near)]),ice=patch[1]*.44+s.surface[1][1]+(u===0&&s.bleed>0?.35:0),grip=u===4?1:clamp(1-wet*.32-ice*.36-(s.w===8?.17:0)-s.surface[2][3]*.21-patch[2]*.17+(s.sand?.28:0),.35,1)
 let gross=w[0].mass+w[1].mass+w[2].mass
 let cap=clamp(144/gross,.52,1.11)*grip,distToBrake=lead.v*lead.v/(2*cap)+.31*Math.abs(lead.v)
 let intended=Math.min(limit,Math.sqrt(1.42*cap*rem),rem*1.7)*dir
 let speed=(w[0].mass*w[0].v+w[1].mass*w[1].v+w[2].mass*w[2].v)/gross
 let effort=clamp((intended-speed)*2.85,-1.25,1.25)
 let braking=speed*effort<0&&Math.abs(speed)>.024
 if(braking&&q.brakeFrom==null)q.brakeFrom=rem
 let cmd=braking?clamp(Math.abs(effort)/cap):0
 if(rem<.035&&Math.abs(speed)<.075)cmd=1
 if(rem<.03&&q.stopError==null)q.stopError=delta
 if(q.stopError!=null&&delta*(goal===-16?-1:1)<-.034)q.over=true
 let traction=braking?0:clamp(effort*gross,-157*grip,157*grip)
 if(q.over)traction=clamp(traction,-26,26)
 let joint=h*.5
 for(let sub=0;sub<2;sub++){
 let prev=cmd
 for(let i=0;i<3;i++){
 let c=w[i],next=c.pressure
 c.pressure=mix(next,prev,clamp(joint/(i?.097:.118)));prev=next
 let cl=0
 if(i<2){
 let mate=w[i+1],d=c.x-mate.x-spacing,k=d-clamp(d,-.015,.015)
 cl=clamp(k*5400+(c.v-mate.v)*450,-280,280)
 if(Math.abs(cl)>69&&Math.abs(c.kN)<=69)s.knock=s.t
 }
 c.kN=cl
 let pull=(i===0?traction:0)+(i?w[i-1].kN:0)-cl
 let brake=c.pressure*53*grip*(c.drag?.56:1),resistance=(.012+.003*c.v*c.v)*c.mass+c.drag
 let drag=Math.min(Math.abs(c.v)*c.mass/joint,brake+resistance)
 let accel=(pull-Math.sign(c.v)*drag)/c.mass-s.grade*.00981
 c.acc=accel;c.force=pull;c.slip=u===4?0:Math.max(0,Math.abs(pull)/(c.mass*3.1)-grip)*.26
 c.heat+=joint*(Math.abs(c.v)*brake*.022-(c.heat-18)*.024)
 c.v+=accel*joint;c.x+=c.v*joint
 let rot=c.turn;c.turn+=c.v*joint*(1+c.slip)/.23
 if(u!==4)for(let axle of [-1.16,-.74,.74,1.16])if(Math.floor((c.x+axle)/2.28)!==Math.floor((c.x+axle-c.v*joint)/2.28)){s.joint=s.t;s.jointIndex=i;s.sensors.axle=axle}
 c.roll=mix(c.roll,clamp(accel*.012,-.021,.021),.11)
 if(u===4){c.dy+=joint*(40*((s.has(9)?.54:.18)-c.heave)-6*c.dy+sin(s.t*4+i));c.heave+=c.dy*joint}
 }
 }
 s.pos=routeAt(lead.x,q.b,q.u);s.vel=Math.abs(speed);s.slack=lead.x-w[1].x-spacing
 q.braking=distToBrake;q.grip=grip;q.error=g-lead.x;q.gross=gross;q.maxBrake=Math.max(q.maxBrake,lead.pressure)
 if(Math.abs(q.error)<.049&&w.every(c=>Math.abs(c.v)<.035)){
 for(let c of w)c.v=0
 q.finalError=q.error;s.trainLog.unshift({id:q.id,goal,error:q.error,brake:q.brakeFrom,grip,gross});s.trainLog.length=Math.min(s.trainLog.length,12);return true
 }
 return false
}
const homePos=i=>{
 let j=Math.floor(i/11)
 return [[7.8+j*.79,8.44,-4.6],[-16+j,.07,-2.24],[5.6+j*1.88,.49,.11],[3.22+j*2.7,.1,-2.12],[-5.4+j*.7,.06,-2.42],[-4+j*2.8,.07,9.25],[6+j*1.72,.07,8.87],[-6+j*4,.07,-7.85],[-5.9+j*1.13,.08,-2.3],[-10.76+j*.54,5.93,-10.33],[15.17+j*.48,.09,-3.2]][i%11]
}
const stair=[[12,8.44,-5.1],[16.1,4,-5.1],[16.1,4,-6.58],[12,.1,-6.55],[14,.1,-7.55],[17.76,.1,-7.56],[17.76,.1,-2.66],[15.41,.1,-2.66]]
const toolsByRole=['Headset','Gauge','Wand','Stamp','Trunk','Flags','Pendant','Keys','Kit','Ticket','Cup']
function direct(s,id,points,task,tag){
 let p=s.people[id]
 if(p.tag===tag)return
 p.tag=tag;p.task=task;p.way=points;p.moving=true;p.gesture=0;p.visitAt=null
}
function freeStaff(s,i){let p=s.people[i];p.job=0;direct(s,i,[p.home],'Returning to post','return'+s.stepCount)}
function prepare(s){
 conditions(s);s.version=3;s.turn2=0;s.footprints=[];s.scars=[];s.pauseOrders=false;s.heatLog=0;s.pet={x:-14,z:-4,y:6.4,goal:0,wait:0};s.knock=-1;s.joint=-1;s.jointIndex=0;s.spin2=.92;s.heat=24;s.grade=0;s.empty=false;s.sand=false;s.backup=false;s.exhaust=0;s.overrides={fitter:false,scanner:false,stairs:false,relief:false,door:false};s.repairCount=0;s.air=0;s.stress=0;s.bearing=.14;s.trainLog=[];s.audits=[];s.travelled=0;s.jobCounter=0;s.shunterRoute=0;s.workClock=0;s.irisParts=Array(12).fill(1)
 for(let [i,p] of s.people.entries()){
 p.home=homePos(i);p.xyz=p.home.slice();p.dist=0;p.heading=0;p.way=[];p.moving=false;p.visitAt=0;p.tool=toolsByRole[p.r];p.job=0;p.gesture=0;p.wake=3+i*1.31;p.fatigue=0;p.task='At post';p.tag='';p.voice=[0,1,2,6,12,5,15,4,10,14,9][p.r]
 }
 s.people[13].name='Lea';s.people[8].name='Mei';s.people[8].voice=10;s.people[13].voice=9;s.people[11].voice=4
 s.current.frozen=true;s.current.seats=Array.from({length:s.current.riders},(_,i)=>100+i);s.current.physics=trainState(s,s.current)
 s.ground=Array(22*12).fill(0);s.fieldTick=0;s.tracks=Array(22).fill(0);s.signalAt=0;s.lineHistory=[];s.callHistory=[];s.moveStamp=0
}
function workStep(s,h){
 let t=s.t
 for(let i=0;i<s.people.length;i++){
 let p=s.people[i],r=p.r,j=Math.floor(i/11)
 p.lastX=p.xyz[0];p.lastY=p.xyz[1];p.lastZ=p.xyz[2];p.lastDist=p.dist;p.lastHeading=p.heading
 if(p.pauseEnd>t&&!p.job){p.moving=false;p.state='On break';continue}
 if(p.pauseEnd&&p.pauseEnd<=t){p.pauseEnd=0;if(i===0)p.task='Returning to dispatch'}
 if(!p.job&&!p.way.length&&t>=p.wake&&!(i===11&&s.people[0].way.length)){
 p.wake=t+16+s.random()*43
 let [x,y,z]=p.home,off=sin(t*.145+i)
 if(i===0){
 if(!s.overrides.relief&&!s.overrides.stairs&&!s.people[11].moving){
 let relief=s.people[11]
 if(!p.briefed){
 direct(s,11,[[8.31,8.44,-4.6]],'Taking the handover','brief'+s.stepCount);p.briefed=t+3;p.wake=t+3;p.task='Briefing Otto';continue}
 p.briefed=0;relief.task='Covering the desk';remember(s,11,'Accepted '+s.docks.length+' open platforms');s.say(997);direct(s,0,[...stair,...stair.slice().reverse(),p.home],'Coffee break · Otto covering','coffee'+s.stepCount)
 }else p.task='Waiting for relief'
 }else if(s.wet>.44&&r===4)direct(s,i,[[x,.1,-2.19],[x+1.6,.1,-2.2],p.home],'Waiting under the awning','rain'+s.stepCount)
 else if(r===5)direct(s,i,[[x+off*1.14,y,z],[x+1.15,y,9.1],p.home],s.passing?'Watching last axle':'Proving turnout','rail'+s.stepCount)
 else if(r===9)direct(s,i,[[x,y,s.spin>.4?-9.55:-10.68]],'Watching the crossing','gallery'+s.stepCount)
 else if(r===4)direct(s,i,[[x+.54*off,y,z],[x,y,z]],'Waiting for the next connection','queue'+s.stepCount)
 else if(r===1&&i===1)direct(s,i,[[-15.1,.09,-2.24],[-12.3,.09,-2.3],p.home],'Listening to bearings','bearing'+s.stepCount)
 else if(r!==0||!s.people[0].moving)direct(s,i,[[x+off*(r===10?.15:.68),y,z],p.home],['Checking equipment','Rotating post','Briefing colleague'][i%3],'round'+s.stepCount)
 }
 if(p.way.length&&p.xyz[1]<.55&&p.xyz[2]<.48&&p.xyz[2]>-2.2&&p.r!==0&&p.job){
 let truck=s.cars.find((c,i)=>c.mode===1&&c.v>.6&&Math.abs(parkPose(i,c)[0]-p.xyz[0])<1.23)
 if(truck){p.moving=false;p.state='Waiting for traffic';continue}
 }
 p.state=p.job?'On assignment':p.moving?'Walking':'At post'
 if(!p.way.length){p.fatigue=clamp(p.fatigue-h*.003);continue}
 let a=p.xyz,b=p.way[0],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz)
 if(r===0&&p.tag.startsWith('coffee')&&s.overrides.stairs){p.moving=false;p.task='Waiting on landing';continue}
 let reach=Math.min(d,h*p.pace*(p.tool==='Trunk'?.81:1)*(Math.abs(dy)>.3?.69:1.37)*(1-.21*p.fatigue))
 if(d>.003){
 let yaw=Math.atan2(dx,dz),e=yaw-p.heading;p.heading+=clamp(Math.atan2(sin(e),cos(e)),-h*6,h*6)
 if(Math.abs(Math.atan2(sin(e),cos(e)))>1.3){p.moving=false;continue}
 if(p.job&&r===2&&i>2){let peer=s.people[2];if(peer.job&&peer.moving&&Math.hypot(peer.xyz[0]-a[0],peer.xyz[2]-a[2])<.49){p.moving=false;continue}}
 a[0]+=dx*reach/d;a[1]+=dy*reach/d;a[2]+=dz*reach/d;if(Math.floor(p.dist*2.6)!==Math.floor((p.dist+reach)*2.6)&&s.wet>.21&&a[1]<.54){
 s.footprints.push([a[0],a[1],a[2],s.t]);if(s.footprints.length>90)s.footprints.shift()}
 p.dist+=reach;p.fatigue=clamp(p.fatigue+reach*.008)
 }
 p.moving=true
 if(d-reach<.004){
 p.way.shift()
 if(i===0&&p.tag.startsWith('coffee')&&p.way.length===9){p.pauseEnd=t+5;p.task='Coffee with Eli';p.moving=false}
 if(p.tag.startsWith('rain')&&p.way.length===1){p.pauseEnd=t+9+(i%4)*2;p.moving=false}
 if(!p.way.length){p.moving=false;p.visits++;p.visitAt=t;p.wake=t+9+s.random()*25;if(!p.job){p.task='At post';if(i===0&&p.tag.startsWith('coffee')){s.people[11].task='At post';s.cups=Math.max(0,s.cups-1);s.note('Noor returned · desk handed back')}}}
 }
 }
}
function assign(s,q,i,route,task,label){
 let p=s.people[i];if(p.job&&p.job!==q.id)return false
 p.job=q.id;direct(s,i,route,task,q.id+label)
 return !p.way.length
}
function inspection(s,q,h){
 let z=yardZ(q.b)-1.17
 q.evidence??=[];q.scan??=0;q.fix??=0;q.pass??=0;q.boarded??=0
 const i=q.pass===0?2:13,p=s.people[i]
 if(q.frozen&&q.fix<1){
 if(!q.called){direct(s,1,[[1,.12,-2.2],[3.5,.46,.1],[8.8,.45,.24],[9,.18,z]],'Listening to rear axle','diagnosis'+q.id);q.called=true;s.say(972);s.say(973);if(q.b===2){s.say(974);s.say(s.roadBusy||s.docks.some(o=>o.b===3)?975:976);if(!s.roadBusy&&!s.docks.some(o=>o.b===3)&&!s.manualBay)s.manualBay=3};s.note(q.crate+' · rear brake dragging')}
 let fitter=q.fitter??(s.overrides.fitter?19:8)
 if(!q.fitter&&s.overrides.fitter&&!q.reassigned){s.job(7,true);q.reassigned=s.t;s.note('Mei delayed · requested cover');s.say(1003)}
 if(s.overrides.fitter&&!q.fitter&&s.t-q.reassigned<7){q.where='Fitter on relief bus';return}
 if(!q.fitter){q.fitter=fitter;s.say(983)}
 let m=s.people[fitter]
 if(assign(s,q,fitter,[[1,.12,-2.2],[3.5,.46,.1],[8.8,.45,.24],[9.4,.18,z]],'Thawing brake valve','fix')){
 if(m.tool!=='Kit'||Math.hypot(m.xyz[0]-9.4,m.xyz[2]-z)>.1)return
 m.gesture=1;q.valveTemp=(q.valveTemp??-14)+h*(6.15-.044*((q.valveTemp??-14)+14))
 q.fix=clamp((q.valveTemp+14)/26);q.where='Valve heat '+Math.floor(q.fix*100)+'%'
 if(q.fix>=1){s.say(984);q.physics[2].drag=0;s.repairCount++;freeStaff(s,fitter);remember(s,fitter,'Replaced rear valve · '+q.crate);s.note('Valve replaced · rear car')}
 }else q.where='Awaiting fitter'
 return
 }
 if(s.overrides.scanner&&!q.spare){
 if(!q.report){s.say(998);q.report=true}
 if(assign(s,q,24,[[6,.43,.1],[4,.43,.21]],'Fetching spare scanner','spare')){q.spare=true;freeStaff(s,24)}
 q.where='Spare scanner requested';return
 }
 if(s.has(2)){q.where='Quarantine cordon';return}
 let car=q.pass?q.scan:2-q.scan,body=q.physics[car],centre=atRail(body.x,q.b,q.u)[0]
 let point=centre+(q.pass?.55:-.55)
 if(body.drag>0){q.where='Brake pull test required';return}
 if(assign(s,q,i,[[point,.48,.21],[point,.22,z]],'Inspecting '+q.crate+' · car '+(q.scan+1),'scan'+q.pass+q.scan)){
 if(p.tool!=='Wand'||Math.hypot(p.xyz[0]-point,p.xyz[2]-z)>.08||p.job!==q.id||body.v!==0)return
 p.gesture=1;p.heading=0;q.progress=(q.progress||0)+h
 q.where='Scan '+(q.pass+1)+' / car '+(q.scan+1)
 let f=clamp(q.progress/1.09)
 p.beam=mix(-.59,.59,f)*(q.pass?-1:1)
 q.coverage=(q.coverage||0)|(1<<Math.min(7,Math.floor(f*8)))
 if(q.coverage===255&&f===1){q.evidence.push({id:i,car,mask:q.coverage,tool:p.tool,heat:body.heat,x:p.xyz[0],t:s.t});q.coverage=0;q.progress=0;q.scan++;p.gesture=0
 if(q.scan===3){q.pass++;q.checked=q.pass;remember(s,i,q.crate+' · signed 3 readings');q.scan=0;freeStaff(s,i)
 if(q.pass===1){s.say(980);s.say(981)}
 if(q.checked===2){q.stage=8;q.where='Boarding';s.say(1006+(q.b-1)*4);q.pick=q.u===5?3:1;q.ticket=s.job(q.pick);s.call(8,q.u);s.note(q.crate+' · signed by Sai and '+s.people[13].name)}
 }}
 }
}
function dockJobs(s,h){
 for(let q of s.docks){
 q.age+=h
 if(q.stage===7){inspection(s,q,h);continue}
 if(q.stage===8){
 if(s.overrides.door||s.has(9)){q.where='Door interlock';q.door=0;continue}
 if(!assign(s,q,3,[[4,.1,-1.94],[6,.44,.23],[12,.48,.14]],'Checking tickets · X'+q.b,'gate'))continue
 q.door=clamp((q.door||0)+h*1.7)
 if(q.door<1)continue
 if(q.boarded<q.riders){
 let seat=q.seats[q.boarded],trip=q.crossing??={seat,distance:0,span:Math.max(.73,yardZ(q.b)-1.24),luggage:seat%3===0}
 trip.distance+=h*(trip.luggage?1.12:1.52)
 q.threshold=clamp(trip.distance/trip.span)
 if(q.threshold>=1){q.crossing=null;q.bags=(q.bags||0)+Number(trip.luggage)}
 }
 if(q.threshold>=1){q.threshold=0;q.boarded=Math.min(q.riders,q.boarded+1);q.seated=q.seats.slice(0,q.boarded);q.where=q.boarded+'/'+q.riders+' aboard'}
 if(q.boarded===q.riders&&!s.has(9)&&!s.docks.some(o=>o.stage===9)){q.close=(q.close||0)+h*1.7;if(q.close<1)continue;q.door=0;q.stage=9;freeStaff(s,3);s.say(982);q.lift=0;q.swing=0;q.speed=0;s.call(9,q.u)}
 }
 if(q.stage===9&&!s.has(9)){
 if(!assign(s,q,6,[[6.38,.07,8.94],[12.61,.1,8.96]],'Guiding '+q.crate,'lift'))continue
 let danger=[2,8,13].some(i=>{let p=s.people[i];return Math.abs(p.xyz[0]-13.93)<.6&&p.xyz[2]>.6&&p.xyz[2]<yardZ(q.b)+.31})
 if(danger){q.where='Lift zone occupied';continue}
 q.corners??=[];if(q.lift<1&&q.corners.length<4&&q.lift>=q.corners.length*.22)q.corners.push(q.crate)
 if(q.lift>=1&&q.corners.filter(a=>a===q.crate).length!==4){q.where='Latch fault';continue}
 q.lift=Math.min(9,q.lift+h);q.where=q.lift<1?'Latching':q.lift<8?'On hook':'Lowering'
 q.swing+=h*q.speed;q.speed+=h*(-4*q.swing-1.44*q.speed+(.18+(s.w===7?.08:0))*sin(q.lift*.69)*(q.lift<9?1:0))
 if(q.lift===9&&Math.abs(q.swing)<.029&&s.cars[q.pick].finish>=q.ticket&&q.age>=q.dwell){
 q.receipt={id:q.crate,t:s.t,operator:s.people[6].name};remember(s,6,q.crate+' · vault sealed');q.where='Vault X'+q.b;q.stage=10;freeStaff(s,6);s.note(q.crate+' · receipt X'+q.b)
 }}
 }
}
// Service turnout along the rear wall. The westbound road keeps access to the two protected crossings.
const pads=[[-4.8,-10.8],[-1.9,-10.8],[-8,-10.8],[1,-10.8],[3.9,-10.8],[6.8,-10.8],[9.7,-10.8],[12.66,-10.8],[15.44,-10.83],[-11.1,-10.83],[-14.1,-10.83],[-17.1,-10.83]]
const spur=[false,true,true,true,false,true,true,true,false,true,false,true]
function asphalt(i,d){
 let [x,z,a]=roadAt(d)
 if(spur[i]&&d>8.4&&d<31.8)z-=.47
 return [x,z,a]
}
function parkPose(i,c){
 let [x,z]=pads[i],go=clamp(c.ramp||0),A=asphalt(i,c.d)
 if(!c.mode)return [x,z,0]
 if(c.mode===4||c.mode===5)return [mix(x,17,smooth(go)),mix(z,-9,smooth(go*2)),sin(go*PI)*-.48]
 if(c.mode===6){
 let [a,b]=asphalt(i,driveStops[i]),progress=1-c.ramp
 let route=returnSpurs[i],dist=progress*route.at(-1)[2],j=1
 while(j<route.length-1&&dist>route[j][2])j++
 let [x0,z0,from,r0]=route[j-1],[x1,z1,to,r1]=route[j],f=clamp((dist-from)/Math.max(.001,to-from))
 return [mix(x0,x1,f),mix(z0,z1,f),r0+Math.atan2(sin(r1-r0),cos(r1-r0))*smooth(f)]
 }
 let [px,pz]=asphalt(i,c.d-.57),[nx,nz]=asphalt(i,c.d+.57)
 return [A[0],A[1],Math.atan2(pz-nz,nx-px)]
}
const returnSpurs=pads.map(([x,z],i)=>{
 let [a,b,y]=asphalt(i,driveStops[i])
 let pts=driveStops[i]>54?[[a,b,y],[-9.52,-7.7,1.31],[-8.46,-8.52,0],[x,-9.43,-.21],[x,z,0]]:
 [[a,b,y],[a-.64,b+.49,PI*1.5],[a,-.54,0],[17.9,-.54,0],[19,-1.65,PI/2],[19,-8.68,PI/2],[17.9,-9.85,PI],[x+1.34,-9.85,PI],[x,z,2*PI]]
 let d=0
 return pts.map(([x,z,a],j)=>{if(j)d+=Math.hypot(x-pts[j-1][0],z-pts[j-1][1]);return [x,z,d,a]})
})
function advanceRoutes(s,h){
 let busy=s.passing||[4,5,6,14].includes(s.phase)||s.owner&&!s.lock&&s.foam>=8&&s.coolant>=8&&s.phase!==13
 let start=true,count=0
 for(let c of s.cars)if(c.mode){count++;if(c.mode===4||c.mode===5||c.d<4||c.d>total-6)start=false}
 if(start&&count<4){
 let ready=null
 for(let c of s.cars)if(c.job&&!c.mode&&(!ready||c.urgent&&!ready.urgent))ready=c
 if(ready){ready.haul=ready.load;ready.mode=4;ready.park=0;ready.ramp=0;ready.d=0;ready.progress=0}
 }
 for(let i=0;i<12;i++){
 let c=s.cars[i];if(!c.mode)continue
 if(c.mode===6){
 let length=returnSpurs[i].at(-1)[2];c.v=Math.min(3.5,c.v+1.7*h,Math.sqrt(5*length*c.ramp));c.ramp=clamp(c.ramp-h*c.v/length);if(!c.ramp){c.mode=0;c.d=c.v=0;c.job='';c.park=1;c.urgent=false}
 continue
 }
 if(c.mode>=4){
 let go=c.mode===4;c.ramp=clamp(c.ramp+(go?1:-1)*h*3.7/(Math.abs(pads[i][0]-17)+2))
 if(go&&c.ramp>=1)c.mode=1
 else if(!go&&c.ramp<=0){c.mode=0;c.park=1;c.job='';c.v=c.d=0;c.urgent=false}
 continue
 }
 let gap=200;for(let o of s.cars)if(o!==c&&o.mode&&o.mode<=3)gap=Math.min(gap,(o.d-c.d+total)%total)
 let dest=driveStops[i],stop=busy&&c.d>=33.8&&c.d<=34.75
 if(c.mode===2){
 c.v=0;let active=c.connection=clamp(c.connection+h/1.2)
 if(active<1)continue
 if(i===2||i===0){
 let key=i===2?'coolant':'foam',amount=Math.min(100-s[key],c.load,h*(i===2?16:14))
 s[key]+=amount;c.load-=amount;s.delivery+=amount
 if(c.load>.01&&s[key]<99.99)continue
 }
 if(i===7&&s.overrides.relief)continue
 c.progress+=h
 if(c.progress<1.65)continue
 if(!c.stowing&&i===2)s.say(s.coolant>99?1001:1042)
 c.stowing=true;c.hose=Math.max(0,(c.hose??1)-h)
 if(c.hose>0)continue
 c.mode=3;c.finish=c.ticket;c.stop++;c.wait=0
 if(i===11)s.cups=20;if(i===1||i===3){c.haul=0;c.load=0}
 if(i===7){remember(s,11,'Briefing · '+s.docks.length+' platforms in use');s.shift++;s.note('Relief bus · shift '+s.shift)}
 if(i===9){s.wear=Math.max(0,s.wear-55);s.bearing=.12;s.service++}
 if(i===8)s.sand=true
 if(i===10||i===8||i===0)for(let cell of s.surface){cell[1]*=.15;cell[2]*=.25;cell[3]*=.16}
 continue
 }
 let reverse=spur[i]&&c.mode===3
 if(reverse&&!s.cars.some(o=>o.mode===6)){c.mode=6;c.ramp=1;c.v=0;continue}
 if(reverse&&c.retreat<1.4){
 c.retreat??=0
 c.retreat+=h
 if(c.retreat<1.4)continue
 }
 let top=c.urgent?4.6:3+i%3*.18,limit=c.mode===1?Math.sqrt(5*Math.max(.002,dest-c.d)):top
 if(busy&&c.d<33.8&&s.t>=(s.giveWay||0))limit=Math.min(limit,Math.sqrt(5*(33.96-c.d)))
 if(c.mode===1&&c.d>9&&c.d<32){
 let [x,z]=asphalt(i,c.d)
 for(let p of s.people)if(p.moving&&p.job&&p.xyz[1]<.52&&Math.abs(p.xyz[2]-z)<.65&&x>p.xyz[0]&&x-p.xyz[0]<2.3)limit=0
 }
 c.delay=stop?(c.delay||0)+h:0
 if(c.delay>4&&[0,10,13].includes(s.phase)){s.giveWay=s.t+2.2;c.delay=0}
 c.v=stop&&!(s.t<s.giveWay&&[0,10,13].includes(s.phase))?0:Math.min(limit,top,c.v+h*1.76,Math.max(0,(gap-3.2)*2))
 c.waitingFor=stop?'Crossing':gap<3.6?'Traffic':null
 c.d+=c.v*h;c.miles+=c.v*h
 let [ax,az,heading]=asphalt(i,c.d+.81),[bx,bz,back]=asphalt(i,c.d-.81)
 c.turn=clamp(Math.atan2(sin(heading-back),cos(heading-back)),-.57,.57);c.angle=mix(c.angle,c.turn,h*3)
 if(c.mode===1&&c.d>=dest){Object.assign(c,{mode:2,d:dest,wait:1,v:0,connection:0,stowing:false,hose:1,retreat:0});if(i===2)s.say(985)}
 if(c.d>=total){c.mode=5;c.ramp=1;c.d=0;c.v=0}
 }
}
function plant(s,h){
 s.turn2+=h*s.spin2*1.4;s.spin2+=clamp((s.spin-s.spin2)*1.85-.023*s.bearing*s.spin2,-.57,.78)*h
 s.heat+=h*(s.spin*s.spin*1.6-.065*(s.heat-19)*(s.coolant>8?1:.18));s.bearing=clamp(s.bearing+h*(s.spin*.0007+.0002))
 if(s.bearing>.49&&!s.heatLog){s.heatLog=s.t;s.say(999);s.note('Ira · housing chalked for inspection');s.job(9,true)}
 if(s.heatLog&&s.bearing<.2){s.note('Ira · bearing quiet after service');s.heatLog=0}
 if(s.stepCount%3===0){
 let cat=s.pet,targets=[[-14,6.4,-4],[-15.43,6.4,-4.25],[-13.85,6.4,-4.61],[-12.21,6.4,-4.17]]
 if(s.t>=cat.wait){cat.goal=s.heat>35?3:(cat.goal+1)%4;cat.wait=s.t+11+cat.goal*3}
 let [x,y,z]=targets[cat.goal],dist=Math.max(.001,Math.hypot(x-cat.x,z-cat.z)),v=Math.min(1,.09/dist);cat.x+=(x-cat.x)*v;cat.z+=(z-cat.z)*v
 for(let r of s.realms){
 r.queue??=Array.from({length:54},(_,n)=>({x:-20-n*.57,z:2.9+(n%4)*.51}))
 let n=0;for(let p of r.queue){if(n>=r.waiting)break;let x=-22-(n%12)*1.81,z=4.78-Math.floor(n/12)*.69
 let d=Math.max(1,Math.hypot(x-p.x,z-p.z)*13);p.x+=(x-p.x)/d;p.z+=(z-p.z)/d;n++}
 }
 }
 s.air=mix(s.air,(s.iris-s.irisParts[11])*6+s.sensors.pressure*.54,h*4)
 for(let i=0;i<12;i++)s.irisParts[i]+=clamp(s.iris-s.irisParts[i],-h*(2.23+i*.051),h*(.526+i*.011))
 s.backup=s.has(0)||s.has(20)
 if(s.stepCount%15===0){
 let k=s.fieldTick++%12
 for(let x=0;x<22;x++){
 let n=k*22+x,roof=(k<5&&x>6&&x<20)||(x>9&&x<13&&k===7)
 let a=s.ground[n],front=clamp(s.wet*2-x/24),wet=roof?0:front*.17
 a=clamp(a+wet-(s.season===3?.013:.07))
 if(k<11&&a>.32){let f=.19*a;s.ground[n+22]=clamp(s.ground[n+22]+f);a-=f}
 s.ground[n]=a
 }
 s.sand=s.sand&&s.tracks[2]++<50
 if(!s.sand)s.tracks[2]=0
 }
}
// Local environmental state. One patch per 1.82 × 1.89 m, detailed footprints and axle tracks above it.
function tile(x,z){return clamp(Math.round((z+10)/1.89),0,11)*22+clamp(Math.round((x+19.7)/1.82),0,21)}
function conditions(s){
 s.patches=Array.from({length:264},()=>[8,0,0,0,0,0])
 s.circuits=[1,1,1,1];s.tyres=[];s.front=s.t-24;s.prior=s.w;s.waste=0;s.recovery=[];s.terminalLog=[];s.journeyLog=[];s.valves=0;s.impact=0
 s.sensors={probe:1,pressure:0,reserved:1,seal:1,head:0,tail:0}
 s.passport={letter:'BX-0612',claim:'With Tavi',owner:4}
 for(let [i,p] of s.people.entries()){
 p.cert=crew[p.r];p.underCover=p.r===0||p.r===9;p.memory=[];p.boot=0;p.state='Available';p.reach=0
 }
 for(let [i,r] of s.realms.entries()){
 r.capacity=[30,21,54,33,14][i];r.service=[42,56,37,65,84][i];r.slot=0;r.track='Clear';r.last=null
 }
 for(let [i,c] of s.cars.entries()){c.driver=33+i;c.turn=0;c.angle=0;c.miles=0;c.haul=0;c.waitingFor=null}
}
function remember(s,actor,text){
 let m=s.people[actor].memory;m.unshift('D'+s.day+' '+clock(s.min)+'  '+text);if(m.length>5)m.pop()
 s.terminalLog.unshift(clock(s.min)+'  '+s.people[actor].name+' · '+text);if(s.terminalLog.length>28)s.terminalLog.pop()
}
function localStep(s){
 let t=s.t,u=s.u,ice=s.w===8,air=[14,26,9,-5][s.season]-3*cos(s.min*PI/720)
 if(s.prior!==s.w){s.front=t;s.prior=s.w}
 for(let i=0;i<4;i++){
 let outage=i===0&&s.has(0)||i===1&&s.has(20)||i===2&&s.has(4)||i===3&&s.has(19)
 s.circuits[i]=mix(s.circuits[i],outage?i===0?.54:.14:1,outage?.71:.23)
 }
 let row=(s.stepCount/6|0)%12
 for(let x=0;x<22;x++){
 let n=22*row+x,a=s.patches[n],shade=row<5&&x>2&&x<20,front=clamp((t-s.front-x*.47)*.52),rain=s.ground[n]
 a[0]=mix(a[0],air+(shade?0:3)+a[5]*2,.27)
 if(!shade&&ice)a[1]=clamp(a[1]+.12*front)
 if(a[0]<0&&rain>.09){let f=Math.min(.11,rain);s.ground[n]-=f;a[1]=clamp(a[1]+f)}
 if(a[0]>0){let f=Math.min(a[1],a[0]*.012);s.ground[n]=clamp(s.ground[n]+f);a[1]-=f}
 a[2]*=1-.04*rain;a[3]*=rain>.25?.999:.972;a[4]*=.67
 if(s.clogged&&x===6&&row===7)s.ground[n]=clamp(s.ground[n]+.36)
 }
 if(s.bleed>0){let a=s.patches[tile(-13+Math.floor(t)%10,7)];let k=[1,3,5,2,4,5,4][u];a[k]=clamp(a[k]+.21)}
 if(s.phase===6||s.phase===14){
 let a=s.patches[tile(s.phase===14?s.sweep:1,s.phase===14?7:2)]
 if(s.waste<98){s.waste+=.18*(1+a[1]+a[2]+a[3]);for(let k=1;k<=4;k++)a[k]*=.61}
 if(s.waste>=78)s.job(0,true)
 }
 for(let [i,c] of s.cars.entries()){
 if(!c.mode)continue
 let [x,z,yaw]=parkPose(i,c),n=tile(x,z),a=s.patches[n]
 if(c.mode===2&&i===0&&c.connection===1)s.waste=Math.max(0,s.waste-18)
 if(c.mode===2&&i===8)for(let x=-7;x<8;x+=1.5)s.patches[tile(x,path(x)[1])][1]*=.3
 if(c.mode!==2&&s.ground[n]>.15){s.ground[n]*=.92;s.tyres.push([x,z,yaw,t]);if(s.tyres.length>54)s.tyres.shift()}
 a[5]=clamp(a[5]+.0007)
 }
 for(let r of s.realms){
 if(r.slot<=t){r.slot=t+r.service;r.waiting=Math.min(r.capacity,r.waiting+2);r.track=r.closedUntil>t?'Weather hold':'Accepting traffic'}
 if(r.closedUntil>t)r.track='Weather hold'
 else if(r.track==='Weather hold')r.track='Clear'
 }
 if(s.passport.claim==='Held at Boreal'&&s.current.realm===0&&s.current.id!==1&&s.phase===3){s.passport.claim='Recalled · '+s.current.crate;remember(s,4,s.passport.claim)}
 if(s.passport.claim.startsWith('Recalled')&&s.docks.some(d=>d.realm===0)&&!s.people[4].job){s.passport.claim='Collecting';direct(s,4,[[2,.1,-2.1],[4.5,.5,.12],[9.3,.5,.18]],'Collecting the red trunk','claim')}
 if(s.passport.claim==='Collecting'&&!s.people[4].way.length){s.passport.claim='Returned to Tavi';remember(s,4,'Trunk and letter reunited');s.say(986)}
 for(let i of [0,1,2,3,4,8,13,19]){
 let p=s.people[i];if(!p.moving||p.xyz[1]>.55)continue
 let n=tile(p.xyz[0],p.xyz[2]),a=s.patches[n];p.boot=Math.max(p.boot*.87,a[3]);a[3]=Math.max(a[3],p.boot*.41)
 }
}
function envelope(s,h){
 let sensor=s.sensors,q=s.current,p=s.phase
 sensor.seal=Math.min(...s.irisParts)
 sensor.pressure=mix(sensor.pressure,s.iris*(s.w===7?.94:.47),h*2)
 if(p===1)sensor.probe=smooth((s.age-3)/2.4)
 if(s.passing&&q.physics){
 let w=q.physics,a=w[s.out?2:0],b=w[s.out?0:2],sign=s.out?-1:1
 sensor.head=sign*(a.x-gate)+1.68;sensor.tail=sign*(b.x-gate)-1.68
 sensor.reserved=clamp(-sensor.tail/13)
 if(!q.transfer||q.transfer.out!==s.out)q.transfer={out:s.out,axles:0}
 let n=0;for(let c of w)for(let j of [-1.16,-.74,.74,1.16])if(sign*(c.x+j-gate)>0)n++
 if(q.transfer.axles!==n){q.transfer.axles=n;s.impact=s.t}
 }
}
const actions3=[
 ['Isolate auxiliary bus',9],['Pump out drains',0],['Send a second survey team',4],['Call the animal handler',7],
 ['Shed auxiliary load',9],['Send spare coolant',2],['Open overflow transport',7],['Compare the plate',4],
 ['Check approach by hand',5],['Request grounding crew',9],['Sand the turnout',8],['Reserve a connecting bus',7],
 ['Compare clock signals',4],['Order a reservoir survey',4],['Trace the spore trail',10],['Route the piano to Meridian',3],
 ['Brush and heat points',10],['Arrange relief cover',7],['Measure the second shadow',4],['Send a runner',7],
 ['Brush the intake',10],['Expedite relief supplies',6],['Arrange the cat’s return',7],['Align the remote clock',9]
]
function dispatchAlternative(s){
 let c=s.cases.find(c=>!c.choice)
 if(!c)return
 let [name,i]=actions3[c.i]
 c.choice=name;c.alternate=i;c.handover=s.job(i,true);c.alt=true
 s.cars[i].urgent=true
 switch(c.i){
 case 0:case 4:s.load=.6;s.eco=true;break
 case 1:s.bleed=Math.min(s.bleed,15);break
 case 2:s.manualBay=3;break
 case 3:s.wild=true;break
 case 5:s.queue=5;break
 case 6:case 11:s.patience=22;break
 case 7:if(s.plates){s.realms[2].closedUntil=s.t+6;s.note('Retired switch · drawing located')}break
 case 8:s.scout=s.t+5;break
 case 9:s.departFirst=true;break
 case 10:case 16:case 20:s.extra=1;break
 case 12:case 23:s.manualBay=1;s.queue=2;break
 case 13:s.scout=s.t+5;break
 case 14:for(let p of s.people)if(p.boot>.15){p.task='Changing boots';p.boot=0}break
 case 15:s.queue=2;break
 case 17:s.overrides.relief=false;s.job(11,true);break
 case 18:s.queue=6;break
 case 19:s.say(996);break
 case 21:s.queue=5;break
 case 22:s.queue=0;break
 }
 remember(s,0,name+' · '+jobs[i]+' #'+c.handover)
 s.note(name)
}
function winterRun(s,h){
 let q=s.current,w=s.winter
 if(w.sent&&s.t>w.sent+45&&!w.conducted){w.conducted=true;remember(s,1,'Chalk mark retained for the next shift')}
 if(s.phase===0&&s.t<25&&q.id===1){
 w.trunk=clamp(s.t/17)
 let r=s.realms[0];r.track=w.trunk<1?'Trolley at door':'Door proven'
 if(w.trunk===1&&!w.logged){w.logged=true;remember(s,4,'Trolley clear · seal the doors')}
 }
 if(q.id===1&&s.phase===6&&s.pos>7&&!w.delivery){w.delivery=s.t;s.coolant=Math.max(1,s.coolant-20);s.job(2,true);s.note('Tanker requested · protect crossing')}
 let d=s.docks.find(d=>d.id===1)
 if(!d||!d.called)return
 if(!w.sent){w.sent=s.t;remember(s,1,'Rear axle marked · bay two')}
 if(!w.route&&s.t>w.sent+8){
 let c=s.cars[2],wait=c.mode===2&&c.connection>.02||s.roadBusy||s.docks.some(q=>q.b===3)
 w.route=wait?'Under shelter':'Rerouted to X3'
 if(wait){direct(s,4,[[1,.12,-2.2],[4.2,.17,-2.16]],'Guiding passengers to shelter','underRoof');s.patience+=12;s.say(1003)}
 else{s.manualBay=3;s.say(1012)}
 remember(s,3,w.route)
 }
}

const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),R=new T.WebGLRenderer({canvas:$('screen'),antialias:true,preserveDrawingBuffer:true,alpha:false}),world=new T.Scene(),cube=new T.BoxGeometry(),ortho=new T.OrthographicCamera(-25,25,14,-14,-120,300),persp=new T.PerspectiveCamera(53,1,.16,240),key=new T.DirectionalLight(0xffebc8,2.1),hemi=new T.HemisphereLight(0xfffaff,0x9a90a0,1.9),flux=new T.PointLight(0x42fcff,200,18),lambert=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial(),steel=0x394853,ink=0x1a2934,amber=0xffad26,rust=0xdc5a26,cream=0xf2e7cd,slab=0xb6b5a8,glass=0x255063,white=0xfffcdd,brass=0xb47937
let seed=684,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)],range=(a,b)=>mix(a,b,rand()),repeat=(n,f)=>{for(let i=0;i<n;i++)f(i)}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;key.castShadow=true;Object.assign(key.shadow.camera,{left:-31,right:31,top:28,bottom:-28,near:1,far:108});key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00032;key.shadow.normalBias=.035;world.add(key,hemi,flux);flux.position.set(-11,4,7)
const group=(parent=world,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const tmp=new T.Object3D(),box=(g,c,x,y,z,w,h,d,rz=0,ry=0,rx=0,on=0)=>{
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
 ;(g.batch??=[[],[]])[on].push([tmp.matrix.clone(),c])
},glow=(g,c,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>box(g,c,x,y,z,w,h,d,rz,ry,rx,1)
function bake(g){
 if(g.batch){g.batch.forEach((list,j)=>{if(!list.length)return
 let m=new T.InstancedMesh(cube,j?lit:lambert,list.length);list.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,C(c))});m.castShadow=m.receiveShadow=!j;g.add(m)});delete g.batch}
 g.children.forEach(bake);return g
}
function sign(g,str,x,y,z,w,h,bg=ink,fg=white,rot=0){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128;let ctx=cv.getContext('2d');ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,128);ctx.font='900 100px Arial';ctx.fillStyle='#'+fg.toString(16).padStart(6,'0');ctx.textAlign='center';ctx.fillText(str,256,100,475)
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(cube,new T.MeshBasicMaterial({map}));m.scale.set(w,h,.043);m.position.set(x,y,z);m.rotation.y=rot;g.add(m);return m
}
function beam(g,c,a,b,t,bright=0){
 let v=V(...b).sub(V(...a)),o=V(...a).addScaledVector(v,.5);tmp.position.copy(o);tmp.scale.set(t,t,v.length()+.018);tmp.quaternion.setFromUnitVectors(V(0,0,1),v.normalize());tmp.updateMatrix();(g.batch??=[[],[]])[bright].push([tmp.matrix.clone(),c])
}
function wire(g,a,b,sag=.45){let prev=a;repeat(14,i=>{let u=(i+1)/14,p=a.map((v,j)=>mix(v,b[j],u)-(j===1?sag*sin(u*PI):0));beam(g,ink,prev,p,.042);prev=p})}
function stripe(g,x,y,z,n){repeat(n,i=>box(g,i%2?ink:amber,x+i*.23,y,z,.24,.36,.07,-.29))}
const land=group(),outer=group(),flora=[0,1,2,3].map(()=>group()),lights=group(),red=group(),open=group(),cool=group(),windows=group(),shiny=group(),walls=group()
function deck(c,y,h,w,d,r){
 box(land,c,0,y,0,w,h,d-r*2)
 for(let s of [-1,1])repeat(10,i=>{let t=(i+.5)/10;box(land,c,0,y,s*(d/2-r+r*t),w-r*2+2*r*Math.sqrt(1-t*t),h,r/10+.004)})
}
deck(ink,-3.1,.32,40,22,3);deck(steel,-2.72,.54,41.1,23.2,3);deck(0x685e56,-1.65,1.68,42,24,3);deck(0x293440,-.76,.27,42.16,24.12,3);deck(0xafac99,-.36,.61,42.25,24.18,3);deck(0x828582,-.06,.12,42,24,3)
for(let s of [-1,1]){
 repeat(70,i=>{let x=i*.5-17.25;box(land,pick([0x524c48,0x807467,0x635951,0x443f39]),x,-1.66,12*s,.5,range(.72,1.61),range(.09,.4))})
 repeat(36,i=>{let z=i*.5-8.75;box(land,pick([0x524c48,0x807467,0x635951]),21*s,-1.66,z,range(.1,.36),range(.73,1.58),.5)})
 repeat(17,i=>{let x=i*2.12-17;box(land,steel,x,-.48,12.13*s,.13,.87,.14);box(land,cream,x+.89,-.28,s*12.11,1.59,.26,.05)})
 for(let h of [-1.4,-1.68])box(land,h===-1.4?rust:ink,0,h,s*12.24,31,.14,.16)
 repeat(9,i=>box(land,ink,i*3.6-14.4,-1.53,s*12.32,.14,.68,.22))
}
sign(land,'MIND THE RIFT',9,-1.51,12.48,6.6,1,ink,cream)
for(let [x,z,w,d] of [[0,10.95,35,1.7],[-18,0,5,17],[20,0,1.8,17],[0,-10.6,36,2],[1,10,4,.35]]){
 box(land,0x777d46,x,.018,z,w,.05,d)
 repeat(w*d*1.8,()=>{let h=range(.04,.32);box(land,pick([0xadb650,0x899345,0x676f42,0xbabe79,0x485e43,0xa3844e]),x+range(-w/2,w/2),.04+h/2,z+range(-d/2,d/2),range(.09,.43),h,range(.08,.47))})
}
function tree(x,z,s){
 box(land,0xe6d7ba,x,s*1.6,z,.21*s,s*3.2,.22*s)
 repeat(6,i=>{box(land,ink,x,i*.4*s,z,.23*s,.09,.23*s);beam(land,0x655445,[x,s*(1.3+i*.2),z],[x+cos(i*4)*s*.68,s*(2+i*.25),z+sin(i*4)*s*.6],.09)})
 repeat(26,i=>{let u=range(-1,1),r=(1-Math.abs(u)*.5)*s,a=i*2.4,w=range(.48,1)*s
 flora.forEach((g,j)=>{if(j===3&&i%4)return;box(g,pick([[0x768d44,0xb6bd54,0x709650],[0x35694b,0x748636,0x619a4d],[0xc26420,0xf5aa23,0xe48119,0xffcc48],[0xeaf6fb,0x9fbbce]][j]),x+r*cos(a)*.77,s*(3.08+u*1.33),z+r*sin(a)*.72,w,w*1.3,w)})})
}
;[[-19,-5,1.36],[-17,-9,1],[-19,-1,.9],[-19,4,.66],[-8,-10,1.2],[1,-10,1.24],[4,-11,.75],[16,-10,1.23],[19,-7,.87],[19.95,9.14,.72],[17,10,.65],[14,11,.53],[-15,10,.64],[-4,11,.54]].forEach(a=>tree(...a))
function line(g,x1,z1,x2,z2,w,h,y,c){box(g,c,(x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1)+.03,h,w,0,Math.atan2(z1-z2,x2-x1))}
road.slice(1).forEach(([x,z],i)=>{let [a,b]=road[i],n=Math.floor(Math.hypot(a-x,b-z)/1.5)
 line(land,a,b,x,z,2.04,.035,.023,0x555d60)
 repeat(n,k=>line(land,mix(a,x,k/n),mix(b,z,k/n),mix(a,x,(k+.5)/n),mix(b,z,(k+.5)/n),.064,.012,.051,0xe3d9ad))
})
function track(points){
 points.slice(1).forEach(([x,z],i)=>{let [a,b]=points[i],n=Math.ceil(Math.hypot(x-a,z-b)/.53),angle=Math.atan2(b-z,x-a)
 line(land,a,b,x,z,2.64,.075,.066,0x5e6060)
 repeat(n,k=>{let px=mix(a,x,(k+.5)/n),pz=mix(b,z,(k+.5)/n)
 box(land,0x403a38,px,.148,pz,.22,.098,2.15,0,angle)
 for(let f of [-1,1]){box(land,0x92897d,px+sin(angle)*.81*f,.194,pz+cos(angle)*.81*f,.19,.07,.16,0,angle)
 box(land,pick([0x8e8579,0x414444,0x797371]),px+range(-.21,.21),.126,pz+range(.89,1.28)*f,.17,.08,.18)}})
 for(let s of [-.66,.66])for(let [y,w,c] of [[.222,.136,ink],[.297,.1,0xc0c1b8]])line(land,a+s*sin(angle),b+s*cos(angle),x+s*sin(angle),z+s*cos(angle),w,.084,y,c)
 })
}
track([[-20,7],[20.8,7]]);track([[-10,2],[20.8,2]]);track(Array.from({length:21},(_,i)=>path(-6+i*.5)));track([[8.3,4.5],[20.7,4.5]])
for(let b of [2,3])track(Array.from({length:14},(_,i)=>rail(5.3+i*5/13,b,0)))
track(Array.from({length:24},(_,i)=>[4.31-9.31*i/23,2-1.72*sin(PI*i/23)**2]))
const points=[]
for(let [x,z] of [[-5.9,7],[2,2],[3.3,2],[8.3,4.5]]){
 let g=group(world,x,.33,z);points.push(g);box(g,cream,.75,0,0,1.55,.07,.1)
 box(land,ink,x,.55,z+1.27,.17,1.1,.25);box(land,steel,x,1.26,z+1.27,.27,.75,.38);glow(red,0xff3421,x,1.42,z+1.44,.21,.24,.07);glow(open,0x66ffad,x,1.12,z+1.44,.21,.24,.07)
}
for(let x of [-7,-9.64]){box(land,0x6e6966,x,.29,7,1.85,.054,2.53);for(let z of [5.4,8.6])repeat(7,i=>box(land,i%2?amber:ink,x-.82+i*.26,.15,z,.23,.16,.4))}
repeat(350,()=>{let x=range(-19,19),z=range(-10,10);box(land,0x858883,x,.024,z,range(.06,.46),.028,.085)})
// Containment apron
box(land,slab,10.4,.25,-.25,15.45,.42,1.85);box(land,amber,10.4,.476,.55,15.45,.04,.14)
repeat(32,i=>{box(land,steel,3+i*.477,.47,.24,.27,.025,.12);box(land,ink,3+i*.477,.24,.69,.28,.09,.05)})
function crate(g,x,y,z,c,s=1){
 box(g,c,x,y+.5*s,z,1.42*s,s,s);for(let f of [-1,1]){box(g,steel,x+f*.51*s,y+.51*s,z,.1*s,s*1.05,1.05*s);box(g,ink,x,y+.52*s,z+f*.51*s,.51*s,.44*s,.055);glow(g,amber,x,y+.52*s,z+f*.55*s,.22*s,.15*s,.04)}
}
function building(x,z,w,h,d){
 box(land,ink,x,.24,z,w+.35,.48,d+.3);box(land,slab,x,h/2,z,w,h,d)
 box(land,steel,x,h-.19,z,w+.18,.32,d+.17);box(land,cream,x,h+.05,z,w+.45,.25,d+.45)
 box(land,0x818787,x,h+.2,z,w-.45,.08,d-.44)
 repeat(Math.floor(w/2),i=>box(land,0x88867e,x-w*.5+i*2+.2,h/2,z+d/2,.07,h,.09))
 repeat(Math.floor(w*.83),i=>box(land,0x777972,x-w*.44+i*1.1,h+.33,z-d*.29,.68,.25,.5))
}
const doors=[]
function door(x,z,y,w,h){for(let s of [-1,1]){let g=group(world,x+s*w/4,y+h/2,z);doors.push({g,x,s,w});box(g,glass,0,0,0,w*.48,h,.13);box(g,amber,0,.12,.07,w*.48,.11,.025);box(g,steel,-s*w*.209,0,.1,.093,h,.05)}}
for(let i=0;i<3;i++){
 let x=4.65+i*4.95
 building(x,-4.71,4.74,3.22,4.4);box(land,ink,x,1.52,-2.47,3.46,2.83,.16);door(x,-2.32,0,3.12,2.77)
 sign(land,'X'+(i+1),x,3.1,-2.15,2.18,1,0xe7521a,white);stripe(land,x-1.54,.34,-2.13,14)
}
building(-3.1,-5.24,7.4,3.94,4.65);box(land,glass,-3.1,2.58,-2.85,7.27,1.53,.16)
repeat(9,i=>{box(land,steel,-6.64+i*.88,2.64,-2.69,.093,1.67,.13);glow(windows,0xffbc60,-6.25+i*.86,2.74,-2.752,.73,1.2,.06)})
door(-3,-2.69,0,2.6,2.4);box(land,rust,-3.1,3.64,-2.55,7.72,.2,1.57);sign(land,'CUSTOMS',-3.1,4.47,-2.39,4.94,1.14)
// Cantilevered signal tower
building(10,-5.6,3.62,8.15,3.42)
box(land,rust,11.86,5.75,-5.6,.14,4.6,2.47);sign(land,'X',11.97,5.87,-5.6,2.18,2.48,rust,white,PI/2)
for(let y of [7.85,8.17,10.97,11.29]){
 box(land,y%1>.6?steel:cream,10,y,-5.6,7.45,.34,5.5)
}
for(let f of [-1,1]){
 if(f===-1)box(land,glass,10,9.53,-5.6+f*2.29,6.55,2.48,.1)
 box(land,glass,10+3.3*f,9.53,-5.6,.13,2.5,4.58)
 for(let i=0;i<8;i++){
 let x=6.77+i*.92;box(land,ink,x,9.52,-5.6+f*2.37,.096,2.5,.11)
 if(i<7){box(land,0x4c8996,x+.46,10.15,-5.6+f*2.36,.8,.62,.04);glow(windows,0xffbe60,x+.46,9.54,-5.6+f*2.38,.78,1.97,.03)}
 }
 repeat(6,i=>box(land,ink,10+3.38*f,9.52,-7.89+i*.92,.09,2.48,.1))
 box(land,rust,10,8.56,-5.6+f*2.45,6.89,.5,.22)
}
sign(land,'RIFT DISPATCH',10,8.31,-2.75,5.16,.91,ink,white)
repeat(5,i=>{box(land,ink,7.5+i*1.18,8.98,-4,.93,.81,.34);glow(land,0x4dfadd,7.5+i*1.18,9.08,-4.19,.72,.4,.04)})
for(let [x,z,h] of [[8,-6,4.4],[8.84,-6,2.6],[12,-5,1.8],[-6,-6,2.45],[-17,-4,4.27]]){
 let y=x>0?11.46:x===-6?4.22:0
 repeat(6,i=>box(land,i%2?rust:cream,x,y+(i+.5)*h/6,z,.112,h/6,.112))
 box(land,steel,x,y+h*.74,z,.69,.085,.11);glow(red,0xff3820,x,y+h,z,.18,.22,.18)
}
box(land,steel,10.1,11.72,-5.4,2.55,.65,1.91);repeat(9,i=>box(land,slab,9+i*.27,12.08,-5.41,.12,.2,1.85))
wire(land,[8,14,-6],[-6,6,-6],2.3);wire(land,[-6,6,-6],[-17,4,-4],1.36)
// Wash tunnel
const shutters=[]
for(let x of [-.57,.38,1.33,2.28,3.23]){
 let z=path(x+1.95)[1]
 for(let s of [-1,1]){
 box(land,steel,x,1.59,z+s*1.52,.32,3.1,.32);beam(land,slab,[x,3.06,z+s*1.52],[x,4.16,z+s*.9],.34)
 glow(land,0x9dffff,x,2.49,z+s*1.32,.145,1.14,.13)
 }
 box(land,cream,x,4.17,z,.56,.28,2.21)
 if(x===-.57||x===3.23){let g=group(world,x,0,z);shutters.push(g);repeat(9,i=>box(g,i%2?0x535f66:0x667580,0,i*.37+.58,0,.12,.37,2.8));box(g,amber,0,.47,0,.18,.2,2.83)}
}
box(land,0x537477,1.28,4.36,2.19,4.42,.22,2.27);sign(land,'WASH',1.48,3.77,3.68,3.01,.89,ink,amber)
repeat(23,i=>box(land,ink,-.62+.2*i,.084,4.19,.1,.072,.55))
// crane bridge
let trolley=group(),hook=group(),freight=group(),rope=new T.Mesh(cube,lambert);world.add(rope)
for(let x of [5.35,16.9]){
 for(let z of [-2,8.35]){
 box(land,ink,x,.51,z,.87,1,.82);box(land,0xf3951d,x,3.67,z,.45,6.39,.54)
 box(land,steel,x,6.4,z,.73,.45,.72);stripe(land,x-.28,1.29,z+.31,3)
 }
 box(land,amber,x,6.78,3.16,.63,.47,10.92)
}
const bridge=group()
for(let z of [1.37,2.57]){
 for(let h of [6.89,7.83])box(bridge,0xff9d1c,11.15,h,z,13.43,.2,.22)
 repeat(20,i=>box(bridge,0xffab1e,4.87+i*.66,7.35,z,.13,1.12,.14,i%2?.59:-.59))
}
box(trolley,steel,0,7.25,0,1.86,1.24,1.72);box(trolley,amber,0,6.55,.88,1.64,1.53,1.42);box(trolley,glass,0,6.65,1,1.7,.89,1.35)
box(hook,amber,0,0,0,1.65,.31,1.27);crate(freight,0,-1.12,0,rust)
sign(land,'05',16.81,7.36,2.79,1.21,1.24,ink,amber)
// Capacitor stacks, gallery, cafe
for(let i=0;i<4;i++){
 let x=-16+i*1.64;box(land,ink,x,2.68,-4,1.35,5.25,2.32)
 repeat(10,j=>{box(land,steel,x,.6+j*.47,-4,1.55,.19,2.51);glow(cool,0x56eee7,x,.78+j*.47,-2.82,1.22,.16,.14)})
 box(land,brass,x,5.52,-4,1,1,1.4);box(land,cream,x,6,-4,.71,.57,.84)
 wire(land,[x,6.2,-4],[-14,7,1.6],1.25)
}
building(-14,-7.08,6.63,2.74,1.98)
for(let x of [-18.2,-16,-13.8,-11.6,-9.4]){
 box(land,slab,x,1.28,-10.1,2.12,2.42,.54);box(land,glass,x,2.59,-10.1,2.12,.56,.22);box(land,cream,x,3,-10.1,2.18,.24,.62)}
building(16.14,-5.17,2.67,2.64,2.87);box(land,glass,16.1,1.69,-3.69,2.46,1.24,.23);sign(land,'COFFEE',16.1,2.65,-3.27,2.59,.71,rust,white)
repeat(8,i=>box(land,i%2?cream:rust,15+i*.32,2.25,-3.21,.32,.16,1.25))
repeat(6,i=>crate(land,5.2+1.53*i,0,-7.68,pick([rust,brass,steel]),.82))
repeat(4,i=>box(land,cream,-7.42+i*3.1,.052,-10.65,.09,.07,2.01))
const sock=group(world,18,6.28,.1)
box(land,cream,18,3.12,.1,.11,6.28,.11);repeat(9,i=>box(sock,i%2?white:rust,.17+i*.31,-i*.042,0,.32,.67-.043*i,.66-.042*i));wire(sock,[0,.1,0],[.48,-.3,0],.21)
for(let [x,z] of [[-5,9.65],[7,9.55],[18,9],[-8,-2],[2,-2],[14,-2],[-18,1],[19,-4]]){
 box(land,steel,x,1.94,z,.107,3.82,.12);box(land,steel,x,3.91,z-.39,.15,.13,.95);glow(land,0xffec99,x,3.78,z-.72,.4,.13,.73);box(land,ink,x,.41,z,.34,.82,.31)
}
for(let x of [-3,9,14]){repeat(8,i=>box(land,ink,x+i*.52,.48,10.32,.08,.96,.086));box(land,steel,x+1.81,.86,10.32,3.73,.08,.083)}
// Segmented flywheels and seal
const hub=group(world,gate,5.25,7),rim=group(hub),rotors=[group(hub),group(hub)],pulse=group(hub),blades=[]
function ring(g,r,x,w,h,c,n=56,frac=1,bright=false,offset=0){
 repeat(n,i=>{let a=i*PI*2/n+offset;let b=typeof c==='function'?c(i):c
 box(g,b,x,r*cos(a),r*sin(a),w,h,2*r*Math.tan(PI/n)*frac,0,0,a,bright?1:0)})
}
ring(rim,6.58,0,2.61,1.4,ink)
ring(rim,7.23,0,2.58,.43,i=>i%4?0x616465:0x313d45,56,.96)
ring(rim,6.78,1.32,.52,1.19,i=>i%8<2?rust:i%4?slab:cream,48,.95)
ring(rim,6.83,1.62,.16,.62,i=>i%8<2?0xff7526:steel,48,.77)
ring(rim,6.82,1.73,.09,.14,white,48,.39,true)
ring(rim,6.77,-1.33,.46,1.08,brass,48,.95)
ring(rim,7.56,0,1.24,.38,ink,28,.51)
ring(rim,7.75,.17,.83,.12,amber,28,.31,true)
ring(rim,6.04,1.51,.28,.32,ink)
ring(rotors[0],5.78,.8,1.64,.53,0xb26923,52,.95)
ring(rotors[0],5.79,1.67,.28,.51,i=>i%3?0xf9ad42:0xffda78,52,.69)
ring(rotors[1],5.32,.44,1.73,.51,steel,60,.98)
ring(rotors[1],5.32,1.42,.23,.38,i=>i%6<2?cream:brass,60,.8)
ring(pulse,5.05,1.31,.21,.14,0xffffff,80,1,true)
ring(pulse,6.13,1.62,.11,.079,0xffffff,64,.8,true)
ring(pulse,4.94,-1,.18,.2,0xffffff,80,1,true)
ring(rim,5.05,-.05,2.18,.16,ink)
for(let z of [1.95,11.41]){
 box(land,ink,-14,1.04,z,5.66,2.18,2.74);box(land,slab,-14,2.35,z,4.81,1.55,2.52)
 box(land,steel,-14,3.19,z,3.72,.25,2.65);box(land,rust,-14,1.45,z,5.81,.51,2.91)
 stripe(land,-16.52,1.41,z+1.49,23);box(land,ink,-14,.51,z+1.53,4.44,.84,.29)
 sign(land,'04',-11.54,2.28,z,1.74,1.29,steel,white,PI/2)
 for(let y of [0,.32])wire(land,[-11.4,1+y,z],[-9.4,.13,z-1.4],.32)
}
sign(land,'APERTURE  ACTIVE',-14,2.31,12.72,4.07,.82,ink,amber)
repeat(90,()=>box(land,pick([0x38383a,0x585659]),range(-16,-11),.142,range(4,9.8),.36,.04,.35))
const un={t:{value:0},hue:{value:C(hues[0])},iris:{value:1},spin:{value:1}}
let membrane=new T.Mesh(cube,new T.ShaderMaterial({uniforms:un,vertexShader:`varying vec4 clip; varying vec2 q; void main(){q=position.zy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);clip=gl_Position;}`,fragmentShader:`
varying vec4 clip;uniform sampler2D view; varying vec2 q;uniform float t,iris,spin;uniform vec3 hue;
void main(){
 float r=length(q);if(r>1.01)discard;
 float a=atan(q.y,q.x), b=fract((a+r*.81+iris*1.4)*1.90986);
 vec3 col;
 if(r>iris){
 float edge=smoothstep(.0,.04,b)*(1.-smoothstep(.94,1.,b));
 col=mix(vec3(.012,.022,.036),vec3(.125,.159,.192)*(.5+b*.55),edge);
 if(b<.05&&r>.22&&r<.91)col=hue*.5;
 if(abs(r-.77)<.012||abs(r-.2)<.02)col=hue*.55;
 if(r<.19)col=hue*(.36+.19*sin(t*3.+r*61.))+vec3(.6)*pow(1.-r/.19,2.);
 if(abs(r-.92)<.014&&b>.2)col=hue*.45;
 if(b<.022&&r<.77)col=hue*.59;
 }else{
 float m=r+.045*sin(a*5.+r*11.-t*2.)+.023*sin(a*9.-t+r*17.);
 float k=.13+.31*r+.6*pow(r,4.)+.23*sin(m*33.-3.*t+a*2.)+.14*sin(m*59.-4.*t+a*4.);
 col=hue*max(.025,k)*spin+vec3(.007,.025,.071)+vec3(.74)*pow(r,16.)+hue*.24*sin(a*3.+r*16.-t*3.);
 col=mix(col,texture2D(view,clip.xy/clip.w*.5+.5).rgb,(.61+.31*max(0.,1.-abs(clip.w-12.)/9.))*smoothstep(.53,1.,iris)*(1.-smoothstep(.62,1.,r)));if(iris-r<.026)col=vec3(1.);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`}))
membrane.scale.set(.09,10.05,10.05);hub.add(membrane)
repeat(12,i=>{let g=group(hub);g.rotation.x=i*PI/6;let blade=group(g,.15,0,0);blades.push(blade);box(blade,steel,0,0,0,.18,1,1.05);box(blade,brass,.11,-.39,0,.07,.13,1.03)})
// Rail stock
const trainClip=new T.Plane(V(1,0,0),14),trainMat=lambert.clone(),trainLight=lit.clone()
R.localClippingEnabled=true;trainMat.clippingPlanes=trainLight.clippingPlanes=[trainClip,new T.Plane(V(-1,0,0),20.95)];trainMat.clipShadows=true
function coach(id,k){
 let g=group(),coat=group(g),main=[0xd2edf2,0x52704a,0xcc8536,0xcf4824,0x211f3b,0xf5deb1,0xf6ba35,0xef5622,cream,amber,0xf9bd23][id],trim=[0x07a6be,0x98f69a,0x532b25,amber,0x956aff,0xc54720,0xffe275,ink,ink,ink,0x287c83][id],cab=k!==1
 box(g,ink,0,.7,0,3.39,.43,1.65);box(g,steel,0,.88,0,3.56,.17,1.98)
 if(id!==4)for(let x of [-1.16,-.74,.74,1.16]){
 box(g,ink,x,.57,0,.41,.48,1.68);for(let z of [-.87,.87])box(g,0x898c8a,x,.57,z,.23,.24,.1)}
 if(k===1&&id===1){
 for(let x of [-.86,.86]){crate(g,x,.96,0,main);repeat(7,i=>{let z=range(-.4,.4);glow(g,0x76ff94,x+range(-.49,.49),2.11+rand()*.3,z,.24,.43,.26)})}
 }else if((id===3||id===10)&&k!==0){
 box(g,main,0,1.57,0,3.28,1.25,1.47);box(g,main,0,1.58,0,3.19,.84,1.85)
 for(let x of [-1.14,0,1.14])box(g,steel,x,1.59,0,.13,1.31,1.88)
 }else{
 box(g,main,0,1.29,0,3.45,.76,1.93);box(g,main,cab?-.21:0,1.89,0,cab?2.93:3.45,.71,1.85)
 box(g,ink,cab?-.19:0,2.29,0,cab?2.9:3.28,.18,1.75)
 box(g,main,cab?-.21:0,2.42,0,cab?2.72:3.16,.13,1.64)
 for(let z of [-.98,.98]){
 box(g,trim,0,1.22,z,3.45,.23,.045)
 box(g,glass,cab?-.22:0,1.86,z,cab?2.86:3.29,.51,.047)
 repeat(5,i=>{box(g,main,i*.59-1.45,1.86,z*1.015,.084,.61,.05);if(id===5||id===0)glow(g,id===0?0x8bdfed:0xffc67b,i*.57-1.11,1.96,z*1.03,.36,.19,.025)})
 glow(g,id===4?hues[4]:trim,0,1.49,z,3.33,.084,.089)
 }
 if(cab){
 box(g,glass,1.4,1.92,0,.12,.79,1.79,.47)
 box(g,main,1.53,1.41,0,.43,.45,1.85)
 for(let z of [-.65,.65])glow(g,white,1.761,1.42,z,.08,.23,.36)
 box(g,ink,1.76,1.02,0,.07,.23,1.08)
 }
 if(id===2){box(g,ink,.76,2.77,0,.43,.83,.43);box(g,brass,.76,3.18,0,.66,.17,.66);box(g,brass,-.81,2.65,0,.73,.46,.75)}
 else if(id!==4)repeat(4,i=>box(g,steel,-1.04+i*.37,2.55,0,.24,.19,.92))
 if(id===7||id===10){box(g,main,.89,2.1,0,.82,.9,1.82);glow(g,amber,0,2.75,0,.41,.26,.36);stripe(g,-1.31,1.15,1.04,12)}
 }
 if(id<5)repeat(20,i=>box(coat,[0xb7f5ff,0x7ddf56,brass,0xe98f45,0xb28aff][id],range(-1.44,1.21),range(2.27,2.49),pick([-.91,.9]),range(.13,.48),range(.12,.5),.22))
 bake(g);g.traverse(o=>{if(o.isMesh)o.material=o.material===lit?trainLight:trainMat});g.coat=coat;return g
}
let fleet=origins.map((_,i)=>[coach(i,0),coach(i,1),coach(i,2)]),shunter=coach(7,0),sprayer=coach(10,1),probe=group()
box(probe,rust,0,0,0,.85,.54,.84);glow(probe,0x76fffc,.42,0,0,.09,.25,.55)
for(let f of [-1,1])for(let i of [-1,1]){box(probe,steel,.46*f,0,i*.5,.45,.24,.48);glow(probe,0xabffed,.46*f,-.13,i*.5,.38,.055,.39)}
function moveRail(g,s,reverse=false){let [x,z]=path(s),[a,b]=path(s+.1);g.position.set(x,0,z);g.rotation.y=Math.atan2(z-b,a-x)+(reverse?PI:0)}
let autos=jobs.map((_,i)=>{
 let g=group(),c=[white,amber,0x578999,cream,0xe8a125,rust,white,0xe97923,0xe6a32d,0x40667b,0x72894b,0xa14d35][i]
 box(g,ink,0,.32,0,2.03,.27,.92);box(g,c,0,.58,0,2.07,.37,1.04);box(g,glass,.62,.99,0,.74,.53,.97);box(g,c,.62,1.31,0,.89,.137,1.08)
 box(g,i===2?slab:c,-.44,i===1?.6:.9,0,1.16,i===1?.45:.93,1.02)
 for(let z of [-.54,.54]){
 for(let x of [-.72,.72])box(g,ink,x,.29,z,.39,.44,.17)
 glow(g,white,1.04,.59,z*.71,.048,.15,.19);box(g,i===6?rust:i===7?glass:steel,-.43,1,z,1.17,.24,.048)
 if(i===6)box(g,rust,-.42,1,z,.19,.68,.05)
 }
 if(i===1){box(g,steel,1.1,.92,0,.13,1.62,.86);box(g,ink,1.33,.23,0,.62,.08,.88)}
 if(i===2||i===5)repeat(3,k=>box(g,ink,-.89+k*.4,1.37,0,.09,.13,.96))
 glow(g,i===6?0x56b5ff:amber,.58,1.45,0,.18,.13,.41);return g
})
// Population, fauna, peripheral valley
let people=Array.from({length:64},(_,i)=>{
 let r=i%11,g=group(),c=[cream,0xf06123,0xffc600,steel,pick([0xd64823,0x308781,0x786199,0xddab43,cream]),rust,amber,ink,0xeb7838,pick([0x783955,0x49968c,cream]),white][r]
 box(g,c,0,.61,0,.41,.51,.27);box(g,r===2?amber:pick([0xbf7c56,0x8b5133,0xf5c799]),0,1,0,.31,.31,.31);box(g,r===4?ink:c,0,1.16,0,.35,.13,.35)
 box(g,r===2?ink:white,0,.98,.163,.29,.11,.046)
 if([1,2,5,7,8].includes(r))glow(g,0xffed98,0,.54,0,.42,.087,.28)
 if(r===2){box(g,steel,.29,.64,.23,.08,.09,.44);glow(g,0x87ff98,.29,.66,.5,.11,.15,.12)}
 if(r===4)box(g,brass,.33,.29,0,.24,.51,.35)
 return g
})
const cat=group(),animals=[]
for(let g of [cat,...Array.from({length:29},()=>group())]){
 let i=animals.length,bird=i<14,c=g===cat?rust:bird?ink:i<21?cream:0x7a5131
 box(g,c,0,.22,0,.53,.26,.27);box(g,i>=21?0x338259:c,.24,.37,0,.21,.24,.22)
 if(g===cat)box(g,rust,-.32,.33,0,.12,.42,.12,.29)
 else {if(bird){box(g,ink,0,.24,0,.23,.089,.79)}else if(i<21)box(g,c,.22,.56,0,.16,.38,.15)
 animals.push(g)}
}
const water=new T.Mesh(cube,new T.MeshPhongMaterial({color:0x265367,shininess:85}));water.position.set(2,-3.69,31);water.scale.set(59,.32,26);outer.add(water)
box(outer,0x61765b,0,-4.6,0,190,1.52,190)
for(let s of [-1,1]){
 box(outer,steel,27*s,-3.73,0,4,.19,114)
 repeat(46,i=>box(outer,cream,27*s,-3.62,-56+i*2.5,.09,.09,1.42))
 repeat(44,()=>{let x=range(-80,80),h=range(6,29),z=s*range(49,84);box(outer,pick([0x637f70,0x658081,0x4f6a64]),x,h*.5-4,z,range(6,23),h,range(8,33))})
}
let drivers=[]
repeat(7,i=>{let g=group(outer);drivers.push(g);box(g,pick([rust,cream,amber]),0,.66,0,1.49,1.2,2.8);box(g,glass,0,1.12,0,1.52,.48,2.87);box(g,cream,0,1.49,0,1.59,.19,2.83)})
for(let x of [-28,-13,2,17,32]){
 for(let i of [-1,1]){beam(outer,steel,[x+i*2,-4,-24],[x,13,-24],.25);box(outer,steel,x,9+i*2,-24,6.4,.21,.25);if(x<32)wire(outer,[x,9+i*2,-24],[x+15,9+i*2,-24],1.56)}
}
box(outer,cream,23,-2,-14,3.4,3.6,4.4);box(outer,rust,25,.15,-14,9,.45,5);box(outer,glass,-23,-2.22,2,2.35,3.4,6.37);box(outer,amber,-23,-.41,2,3.57,.26,7)
const clouds=group(outer),rip=group(outer),sky=group(),stars=group(sky),moon=group(sky)
repeat(50,()=>box(clouds,0xe0e2de,range(-80,80),range(19,25),range(-72,-31),range(4,17),range(.6,2.4),range(3,9)))
repeat(29,i=>glow(rip,0x82ffff,i*.25,16+sin(i*.45)*.64,-40,.34,.33,.34))
repeat(1200,()=>{let a=rand()*PI*2,b=rand()*1.4;glow(stars,white,105*cos(a)*cos(b),105*sin(b),105*sin(a)*cos(b),.17,.17,.17)})
repeat(14,i=>glow(moon,white,0,i*.31-2.15,0,Math.sqrt(49-(i-6.5)**2)*.62,.32,.12))
// Observation gallery above the blast wall
box(land,steel,-9.35,5.74,-10.4,4.06,.32,2.22)
for(let x of [-11.13,-7.57]){box(land,slab,x,3.1,-10.4,.41,6.11,.54);box(land,ink,x,6.9,-9.4,.13,2.21,.14)}
box(land,cream,-9.35,8.1,-10.4,4.25,.31,2.39);box(land,glass,-9.35,6.35,-9.36,3.88,.86,.13)
sign(land,'GALLERY',-9.35,5.8,-9.21,3.55,.77)
const arms=[]
for(let [x,z] of [[-7,4.02],[-9.64,9.6]]){
 let arm=group(world,x-.91,.98,z);arms.push(arm);box(land,steel,x-.91,.51,z,.25,1.04,.25)
 repeat(8,i=>box(arm,i%2?white:rust,i*.216+.105,0,0,.22,.135,.125))
}
const pennants=[],monitors=group(),litYard=group()
for(let x of [-9,17.4,4]){
 box(land,ink,x,2.02,9.8,.081,4.04,.08)
 let g=group(world,x,3.65,9.8);pennants.push(g)
 repeat(5,i=>box(g,i===2?white:rust,.124+i*.244,0,0,.26,.48,.067))
}
repeat(5,i=>{box(land,ink,7.4+i*1.14,9,-5.54,1,.81,.74);glow(monitors,0x38ffe6,7.45+i*1.14,9.22,-5.11,.65,.35,.058)})
for(let x of [4.5,9.5,14.5]){glow(litYard,0xffb24c,x,2.73,-2.16,3.6,.12,.11);glow(litYard,0x65eef8,x,.45,.71,2.18,.05,.09)}
for(let x of [-16,-14.36,-12.72,-11.08]){
 repeat(6,i=>box(land,brass,x-.33+i*.13,6.56,-4,.067,1,.73))
}
bake(world)
const orangeLights=[[-5,3.4,9],[7,3.6,8.6],[14,3.6,-1.6]].map(v=>{let l=new T.PointLight(0xff983d,0,10);l.position.set(...v);world.add(l);return l})
const ctrlWindow=new T.MeshLambertMaterial({color:0x85b8c7,transparent:true,opacity:.32,depthWrite:false})
const windowMesh=new T.Mesh(cube,ctrlWindow);windowMesh.position.set(10,9.5,-3.3);windowMesh.scale.set(6.55,2.4,.06);world.add(windowMesh)

const palette='101423 182031 202b36 293545 364551 475661 596673 76818b 929ea6 aebcc5 c7d4d8 d8e3e6 e7eee9 fff9df fffefa 333137 423e3d 544f4b 69625a 82786a 998f7f b0a694 c9beaa e2d6bd f2e8d0 463335 743d30 9b4828 c45525 ed6421 ff8628 ffaa28 ffc84d ffe289 a57436 d09849 444531 606337 81863c a0ac50 b8bf6b 29483f 366956 559460 8edd69 93ffb1 183745 23566a 2d7081 379399 4fbabb 4ce7eb 8bffff cdffff 2a315a 3e5181 5387ac 74b4e5 98d1ed 553c75 8961af c594ee ff6863 ca3431'.split(' ')
const target=new T.WebGLRenderTarget(480,300,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(480,300)}),post=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
function toLab(c){
 let {r,g,b}=C('#'+c), L=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),M=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),N=Math.cbrt(.08830246*r+.28171884*g+.6299787*b)
 return V(.21045425*L+.7936178*M-.00407205*N,1.9779985*L-2.4285922*M+.4505937*N,.02590404*L+.78277177*M-.80867577*N)
}
let postmat=new T.ShaderMaterial({uniforms:{pic:{value:target.texture},dep:{value:target.depthTexture},labs:{value:palette.map(toLab)},pal:{value:palette.map(v=>C('#'+v))},dither:{value:0},pers:{value:0},raw:{value:0},focus:{value:12},sky:{value:new T.Vector3}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
uniform sampler2D pic,dep;
uniform vec3 pal[64],labs[64],sky;uniform float dither,pers,raw,focus;varying vec2 v;
vec3 lab(vec3 c){
 vec3 a=pow(mat3(.41222147,.2119035,.08830246,.53633254,.68069955,.28171884,.05144599,.10739696,.6299787)*max(c,vec3(0.)),vec3(.33333333));
 return mat3(.21045425,1.9779985,.02590404,.7936178,-2.4285922,.78277177,-.00407205,.4505937,-.80867577)*a;
}
float depth(ivec2 p){float z=texelFetch(dep,clamp(p,ivec2(0),textureSize(dep,0)-1),0).x;return pers>0.?38.4/(240.-z*239.84):z*420.-120.;}
void main(){
 ivec2 p=ivec2(v*vec2(textureSize(pic,0)));vec3 c=texelFetch(pic,p,0).rgb;float z=depth(p);
 if(z>298.&&pers<.5){
 float k=floor(v.y*18.+.5*mod(float(p.x+p.y),2.))/18.;c*=mix(1.2,.8,k);vec2 n=vec2(textureSize(pic,0));for(int i=0;i<6;i++){float a=float(i),h=fract(sin(a*78.2+1.7)*43.7),g=fract(sin(a*31.4+4.1)*91.3);vec2 q=(floor(vec2(p)-vec2((fract(h+sky.x*(.002+.002*g))*1.3-.15)*n.x,n.y*(.66+.27*g))))/(.75+h*.7);if(sky.y>.02&&(abs(q.x)<34.&&q.y>=0.&&q.y<5.||abs(q.x-6.)<20.&&q.y>=5.&&q.y<9.||abs(q.x-9.)<9.&&q.y>=9.&&q.y<13.))c=mix(c,vec3(1.),sky.y);}
 }else if(raw>.5){
 float r=clamp(abs(z-focus)*.32,0.,5.);
 for(int i=0;i<12;i++){float a=float(i)*2.4;c+=texture2D(pic,v+vec2(cos(a),sin(a))*r/vec2(textureSize(pic,0))).rgb;} c/=13.;
 }else if(pers<.5||z<190.){
 float e=max(max(z-depth(p+ivec2(1,0)),z-depth(p+ivec2(-1,0))),max(z-depth(p+ivec2(0,1)),z-depth(p+ivec2(0,-1))));
 c*=1.-smoothstep(.35,1.7,e)*.46;
 float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
 vec3 a=lab(c);a.x+=dither*(B[(p.x%4)+(p.y%4)*4]/16.-.47)*.051;float best=99.;
 for(int i=0;i<64;i++){vec3 dx=labs[i]-a;float dd=dot(dx,dx);if(dd<best){c=pal[i];best=dd;}}
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`})
post.add(new T.Mesh(new T.PlaneGeometry(2,2),postmat))
let cam=ortho,angle=.61,tilt=.486,zoom=1,W=0,H=0,free=V(0,3,12),aim=V(),camID=0,cinema=false,cut=0,lastPhase=-1
const roam=V();function resetView(){roam.set(0,0,0);zoom=1;angle=.61;tilt=.486;free.set(0,3,12)}
function size(){
 const box=$('scene');W=box.clientWidth;H=box.clientHeight;const {w,h}=artFit(box,$('screen'),P.raw),d=Math.min(devicePixelRatio||1,1.75)
 R.setPixelRatio(1);R.setSize(P.raw?Math.round(W*d):w,P.raw?Math.round(H*d):h,false);target.setSize(w,h)
 const s=$('screen').getBoundingClientRect();W=s.width||W;H=s.height||H;const ratio=W/H
 persp.aspect=ratio
}
function camera(){
 if(cinema&&P.cuts&&!P.reduce&&!cutLock&&S.t>cut){
 camID=S.passing?(S.age<4?1:4):S.phase===6?5:S.docks.some(q=>q.stage===9)?13:S.phase===1?3:S.phase===11?15:S.wet>.5?7:0
 cut=S.t+(camID?7:15);zoom=1
 if(S.docks.some(d=>d.frozen&&d.fix<1)){camID=7;cut=S.t+14}
 }
 if(camID!==10)$('scene').classList.remove('carriage');foreign=false
 let id=camID,[x,z]=rail(S.pos,S.bay,S.u),[sx,sz]=path(S.shunt),a=angle-.61,b=tilt-.486
 cam=id===0&&!anchor?ortho:persp
 if(id===6){sx=shunter.position.x;sz=shunter.position.z}
 if(id===4&&S.u===6){x=clamp(S.pos,-14,18);z=7}
 if(id===4&&(S.phase<3||S.phase>12)){x=-12;z=7}
 if(anchor&&anchor.visible&&anchor.parent){
 let pos=anchor.getWorldPosition(V());aim.copy(pos);aim.y+=.64;cam.position.copy(aim).add(V(sin(angle)*4.6,Math.max(.74,tilt*5.7),cos(angle)*4.6));if(cam.position.z< -2&&pos.z>=-2)cam.position.z=-1.96;cam.fov=58/zoom;cam.aspect=W/H
 }else if(!id){
 let r=W/H,span=Math.max(50,32.7*r)/zoom*(roaming()?1:1.14)
 Object.assign(cam,{left:-span/2,right:span/2,top:span/r/2,bottom:-span/r/2})
 aim.set(roam.x,2.18,roam.z);cam.position.set(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(67).add(aim)
 }else{
 const views=[null,[-2,4.27,6.85,-14,5.2,7],[-8.86,7.45,-8.98,-8,2.68,6],[9.15,10.29,-2.39,-5,3.8,4],[Math.min(20,x+4.6),5.1,z+6.5,x,1.46,z],[3.88,1.96,3.11,-2.21,1.15,1.8],[sx-1.61,2.11,sz,-10,1.91,6.2],[6.2,2.76,.16,12.6,1.31,yardZ(S.docks[0]?.b||S.bay)],[33,32,38,0,1,0],[free.x,free.y,free.z,free.x-9*sin(angle),free.y+9*Math.tan(-b),free.z-9*cos(angle)]]
 let seat=S.phase===12||S.phase===3?S.pos-spacing:S.phase===13?-20-S.age*2.85:S.phase<=2?-27:S.pos-spacing
 let [cx,cz]=rail(seat,S.bay,S.u)
 if(id===10){
 if(!riding)riding={id:S.current.id,u:S.u,b:S.bay,realm:S.current.realm}
 let inDock=S.docks.find(q=>q.id===riding.id)
 if(inDock){[cx,cz]=atRail(inDock.physics[1].x,riding.b,riding.u)}
 else if(S.current.id!==riding.id||!S.owner){cx=-29;cz=7}
 else if(S.phase<=2){cx=-31-spacing+15*smooth((S.phase===2?6+S.age:S.phase===1?S.age:0)/8);cz=7}
 else if(S.phase===14){cx=-29;cz=7}
 else if(S.current.physics&&S.phase!==13){[cx,cz]=atRail(S.current.physics[1].x,riding.b,riding.u)}
 foreign=cx<gate;viewRealm=riding.realm
 let target=inDock||S.current,seatCar=target.physics?.[1],yaw=0
 if(seatCar&&S.owner&&target.id===riding.id&&S.phase>=3&&S.phase<=12){let [dx,dz]=atRail(seatCar.x+1,target.b,target.u);yaw=Math.atan2(dz-cz,dx-cx)}
 let sway=P.reduce?0:clamp((seatCar?.roll||0)*1.25,-.04,.04)
 views[10]=[cx+1.17*sin(yaw),2.08+sway,cz-1.17*cos(yaw),cx+1.18*cos(yaw)+6*sin(yaw),2.05,cz+1.18*sin(yaw)-6*cos(yaw)]
 }
 $('scene').classList.toggle('carriage',id===10)
 views[11]=[-10.38,7.26,-9.16,-8,1.5,4];views[12]=[6.85,.53,2.48,-1,1.99,2];views[13]=[hook.position.x+.02,hook.position.y-.33,hook.position.z+.42,4,1,4.8];views[14]=[22.45,-1.43,-11.57,27,-2,4]
 if(id===15){foreign=true;views[15]=[-16.4,2.79,9.5,-33,3.82,5.4]}
 let v=views[id];cam.position.set(...v.slice(0,3));aim.set(...v.slice(3))
 if(id!==9){let vec=aim.clone().sub(cam.position).applyAxisAngle(V(0,1,0),a);vec.y-=b*vec.length();aim.copy(cam.position).add(vec)}
 cam.fov=clamp((id===8?44:63)/zoom,18,104)
 }
 cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
let fx=new T.InstancedMesh(cube,lit,1900),nf=0;fx.frustumCulled=false;world.add(fx)
function mote(c,x,y,z,w,h=w,d=w,a=0){
 if(nf>=1900)return
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,a);tmp.updateMatrix();fx.setMatrixAt(nf,tmp.matrix);fx.setColorAt(nf++,C(c))
}
const puddles=new T.Mesh(cube,new T.MeshPhongMaterial({color:0x506878,transparent:true,opacity:.5,shininess:99}));puddles.scale.set(9,.016,1.3);puddles.position.set(-.4,.076,9);world.add(puddles)
// Reflect the world across the water plane, clipping the portion below it.
const reflection=new T.WebGLRenderTarget(320,200),reflectMatrix=new T.Matrix4(),clipFloor=new T.Plane(V(0,1,0),-.08)
let waterFilm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{reflection:{value:reflection.texture},matrix:{value:reflectMatrix},wet:{value:0},time:{value:0}},vertexShader:`
 uniform mat4 matrix;varying vec4 reflected;varying vec2 coord;
 void main(){vec4 w=modelMatrix*vec4(position,1.);reflected=matrix*w;coord=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
 uniform sampler2D reflection;uniform float wet,time;varying vec4 reflected;varying vec2 coord;
 void main(){vec2 uv=reflected.xy/reflected.w*.5+.5;
 float n=sin(coord.x*6.+coord.y*8.)+.35*sin(coord.y*28.);
 vec3 color=texture2D(reflection,uv+vec2(.001,.003)*sin(n+time*6.)).rgb;
 gl_FragColor=vec4(color*.77,wet*(.39+.21*n));
 #include <colorspace_fragment>
 }`})
puddles.material=waterFilm
const pools=[puddles,...[[-9.2,9.11,5.44,1.1],[7.3,5.27,7.39,1.18],[-6.9,4.35,6,1.73],[14.4,8.85,5,1.11]].map(([x,z,w,d])=>{let m=new T.Mesh(cube,waterFilm);m.position.set(x,.077,z);m.scale.set(w,.012,d);world.add(m);return m})]
let previousReflection=-2
function mirror(){
 let wet=S.wet>.04;pools.forEach(o=>o.visible=wet);if(!wet)return
 waterFilm.uniforms.wet.value=S.wet;waterFilm.uniforms.time.value=S.t
 if(Math.abs(S.t-previousReflection)<.13&&rate)return
 previousReflection=S.t
 let reflected=cam.clone(),base=cam.position.clone(),aim2=aim.clone();base.y=.16-base.y;aim2.y=.16-aim2.y
 reflected.position.copy(base);reflected.up.set(0,-1,0);reflected.lookAt(aim2);reflected.updateMatrixWorld()
 reflectMatrix.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
 pools.forEach(o=>o.visible=false);R.shadowMap.autoUpdate=false;R.clippingPlanes=[clipFloor];R.setRenderTarget(reflection);R.render(world,reflected);R.clippingPlanes=[];R.shadowMap.autoUpdate=true;pools.forEach(o=>o.visible=true)
}
const fog=new T.FogExp2(0xcbd7dc,.005),bg=C(0xcbd7dc)
world.background=bg;world.fog=fog
function update(){
 const t=S.t,u=S.u,p=S.phase,a=S.age,w=S.w,m=S.min,hue=hues[u],dark=clamp(.5-sin((m-360)*PI/720)*3.7),sun=sin((m-360)*PI/720),dusk=clamp(1-Math.abs(sun)*4),storm=S.climate,blow=(w===7?2.9:1)*(.72+.27*sin(t*.43))*(S.wind<180?-1:1)
 let [x,z]=S.u===6?[S.pos,7]:path(S.pos),active=p>=3&&p<=12,flash=P.reduce?0:S.flash
 bg.set(0xc8d9df).lerp(C(0x83929e),storm).lerp(C(0xffbe8e),dusk*.74).lerp(C(0x192338),dark).lerp(C(white),flash*.84)
 if(w===5)bg.lerp(C(0xb3bfbe).lerp(C(0x26304a),dark),.54)
 fog.color.copy(bg);fog.density=(w===5?.0085: .002+storm*.005)*(camID&&camID!==8?2.7:1)
 key.position.set(-cos(m*PI/720)*39-17,Math.max(8,Math.abs(sun)*44),14+12*sin(m*PI/720));key.color.set(0xffefcf).lerp(C(0xff984d),dusk).lerp(C(0x93baff),dark);key.intensity=(2.32-1.95*dark)*(1-storm*.89)+flash*4
 hemi.intensity=1.82-.4*storm-.5*dark+flash*3;hemi.color.set(0xf4f9ff).lerp(C(0x6f8fe0),dark)
 flux.color.set(S.evt===0?0xe572ff:hue);flux.intensity=(35+S.spin*202)*(1+dark*.76);flux.position.y=4+sin(t)*.18
 un.t.value=t;un.hue.value.copy(flux.color);un.iris.value=S.iris;un.spin.value=S.spin
 pulse.children[0].material=ringLight;ringLight.color.copy(flux.color).multiplyScalar(.43+S.spin*.83)
 if(!P.reduce){rotors[0].rotation.x=S.turn;rotors[1].rotation.x=-S.turn2}
 blades.forEach((g,i)=>{g.position.y=1.24+S.irisParts[i]*4.19;g.scale.y=1-S.irisParts[i]*.95})
 flora.forEach((g,i)=>{g.visible=S.season===i;g.rotation.z=.003*sin(t*2)*blow})
 windows.visible=dark>.3||storm>.59;red.visible=!S.passing;open.visible=S.passing;cool.scale.y=.08+.92*S.charge/100
 outer.visible=P.extended&&roaming()||camID===8||camID===14;clouds.position.x=sin(t*.016)*16;clouds.visible=w!==0;rip.visible=t%59<1.3;sky.visible=dark>.42;sky.position.copy(cam.position);moon.position.set(-52,26,-66);moon.scale.x=.12+.88*Math.abs(cos(S.day*PI/29))
 if(sky.visible&&t%32<2)mote(white,-25+t%32*12,26-t%32*5,-46,1,.1,.11,-.41)
 drivers.forEach((g,i)=>{g.position.set(i%2?27:-27,-3.6,((t*3+i*14)%110-55)*(i%2?1:-1))})
 arms.forEach(arm=>arm.rotation.z=mix(arm.rotation.z,S.passing||p===14||p>=1&&p<=6?0:1.54,.18))
 points.forEach((g,i)=>g.rotation.y=i<2&&p>=5&&p<=12?.46:0)
 pennants.forEach((g,i)=>{g.rotation.y=sin(t*3+i)*.28*blow+S.air*.18+(blow<0?PI:0);g.rotation.z=.12*sin(t*6+i)-.11})
 litYard.visible=dark>.17||storm>.56;monitors.scale.y=1+sin(t*12)*.007
 orangeLights.forEach(l=>l.intensity=(dark*32+storm*4)*S.circuits[1])
 sock.rotation.y=(S.wind-270)*-PI/180+sin(t*.66)*.2;sock.rotation.z=.25*(Math.abs(blow)-1)
 doors.forEach(({g,x,s,w},i)=>{g.position.x=x+s*w*(.25+.43*clamp(S.docks.some(q=>q.b===Math.floor(i/2)+1)||i>5&&S.docks.length?1:0))})
 shutters.forEach(g=>{let y=([5,6,7,11,12].includes(p)||camID===5||u===6&&active)?1:0;g.scale.y=mix(g.scale.y,y?.06:1,.28);g.position.y=(1-g.scale.y)*3.65})
 stock();routines()
 let q=p===1?sin(clamp((a-2.7)/3.3)*PI):S.scout>t?.52*sin((S.scout-t)*.628):0;probe.position.set(-9-7*q,3.45+sin(t*2)*.33,5.86+q*1.1);probe.rotation.y=t*.8
 if(!S.catRide&&!S.has(3))cat.position.set(S.pet.x,S.pet.y,S.pet.z)
 cat.children[0].material=catMat;catMat.opacity=t%27<.49?.32+.23*sin(t*47):1
 animals.forEach((g,i)=>{let k=i%7,f=clamp(S.spin*1.4-.34+sin(i*7)*.18);g.visible=i>13&&i<21
 if(i<14)g.position.set(-16+k*1.3+f*(9+7*sin(t*.7+i))+smooth((S.cycles%7)/7)*3,3.16+f*(5.1+2*sin(i+t))+sin(f*PI)*3.71, -10+f*(8+cos(i+t*.5)*5))
 else if(i<21)g.position.set(6+k*1.7+sin(t*.41+i),.14+.32*Math.max(0,sin(t*4+i)),10.98+sin(t*.24+i)*.35)
 else g.position.set(k*3+sin(t*.15+i)*3,-3.46,27+cos(i+t*.15)*3)
 if(false){let a=sin(t%84*PI/9);g.position.lerp(V(-12,5,7),a);if(p!==1&&a>.6)probe.position.lerp(g.position.clone().add(V(1,.49,-.68)),(a-.6)*2.5)}
 g.rotation.y=sin(t*.44+i)*PI})
 if(S.evt===6)repeat(17,i=>mote(i%2?amber:rust,-10.87+(i%9)*.34,6.4,-10.11-Math.floor(i/9)*.51,.22,.86,.22))
 // Recycled precipitation, turbulence and rail plumes
 let rain=[3,4,6].includes(w),snow=w===8
 if(rain||snow)repeat(w===3?310:721,i=>{let y=18-(t*(snow?1.5:15)+i*7.83)%18;let px=21*sin(i*34.871)+y*.11*blow,pz=12*cos(i*7.77)
 if(t-S.front<(px+21)*.25||y<3.3&&px>2&&px<17&&pz<-2&&pz>-7)return
 if(y<.64&&!snow){mote(0xbfd8e2,px,.106,pz,.25-y*.28,.019,.043);return}
 mote(snow?white:0xa9c5d1,px,y,pz,snow?.085:.029,snow?.09:.38,.04,-.15*blow)})
 if(S.bleed>0||S.evt===9||p===14||u===2&&active)repeat(112,i=>{let k=(t*.56+i*.393)%1,px=p===14?S.sweep:Math.max(gate,x-4+sin(i)*4)
 mote(p===14||u===2?0xe1edef:hues[u],px+k*blow*2,(u===0?1-k:k)*4+.45,(p===14?7:z)+cos(i*9)*1.7,.087,u===4?.39:.093,.09,u===4?sin(i)*2:0)})
 if(u===6&&x>17&&active)repeat(90,i=>mote(0xffd566,20+sin(i)*.73,1.5+cos(i*8+t)*1.42,7+sin(t+i*3)*1.15,.13))
 if(p===6||S.evt===2)repeat(118,i=>mote(0xc5ebed,range(-.5,3.2),range(.1,3.46),2.2+pick([-1,1])*range(1,1.51),.049,.22,.061))
 if(S.evt===4||rain||S.evt===5)repeat(75,i=>{let v=(i*.34+t*.5)%1;mote(0xcad8df,-16+i%6+v*blow,6+v*2.51,-4+sin(i),.21,.21,.24)})
 if(dark>.4||S.season===2)repeat(42,i=>mote(dark>.4?0xfdf392:0xd18c31,sin(i*29+t*.17)*17,4-(i*.65+t*.62)%4,cos(i*4.93)*10,.104,.06,.1,t))
 repeat(Math.floor(125*S.spin),i=>{let v=t*.46+3.72*i,r=2.4+2.72*sin(i*5.63);mote(i%3?hue:white,-13.8+((t+i*.36)%2)*1.64,5.25+cos(v)*r,7+sin(v)*r,.12,.093,.093)})
 if(!dark&&sun<.55&&(p===6||w===5))repeat(54,i=>{let k=i%18;mote(0xffdfa4,1+Math.floor(i/18)*.76+(k*.07),1.26+k*.23,3.4,.049,.17,.044,-.31)})
 if(dark>.34&&t%63<1.6)mote(white,5+(t%63)*8,13-(t%63)*3,-10,.96,.08,.088,-.4)
 if(S.docks.some(o=>o.stage===7))repeat(24,i=>mote(0x7aff9c,5+((t+i*.043)%1)*10,1.21+.54*sin(t*3),1.03,.054,.19,.038))
 if(p===6)repeat(52,i=>mote(hue,-.5+(i%24)*.19,.17,4.19+sin(i+t)*.12,.091,.073,.054))
 if(S.bleed>0&&[0,1,3].includes(u))repeat(93,i=>mote([0xe5ffff,0x76ed67,0,0xd57832][u],-12+((i*4.177)%9.45),.151,7+sin(i)*1.7,.32,.024,.13))
 if(u===4&&active)repeat(24,i=>mote(0x75caff,Math.max(-13.9,x-(i*.38)),.45+sin(i*13+t*15)*.33,z+cos(i*31)*.96,.027,.34,.028,sin(t*9+i)))
 if(S.evt===3&&p!==3&&p!==12)repeat(3,i=>mote(amber,-5.9,1.38+i*.18,7,.12))
 
 if(flash>.16)repeat(24,i=>mote(white,-14+sin(i*2)*.44,6+i*.57,-4,.22,.84,.23,sin(i)))
 
 if(S.wet>.13)repeat(90,i=>mote(i%4?0x7f9196:hue,-12+(i*1.37)%10,.14,8.77+sin(i)*.52,.32,.025,.064))
 smallWork();localView();fx.count=nf;fx.instanceMatrix.needsUpdate=true;if(nf)fx.instanceColor.needsUpdate=true;nf=0
}
const ringLight=lit.clone(),catMat=lambert.clone();catMat.transparent=true
// The railway town around the platform
const {createMindTheRiftDistrict}=await import('./mind-the-rift-district.js'),{settle}=await import('../shared/season.js'),district=createMindTheRiftDistrict({T,scene:world,mat:lambert,lit}),townSnow=settle(T,district.land,lambert)
const town={train:null},carriage={x:0,z:7,moving:false};let townTime=0
function townFrame(){
 const wide=outer.visible,sun=sin((S.min-360)*PI/720),dt=Math.max(0,S.t-townTime);townTime=S.t
 outer.visible=false;for(const g of animals)g.visible=false
 carriage.x=S.pos;carriage.moving=Math.abs(S.vel)>.01;townSnow(Math.max(S.w===8?.92:0,S.season===3?.62:0),dt)
 Object.assign(town,{t:S.t,dt,dayT:S.min*60,dark:clamp(.5-sun*3.7),dusk:clamp(1-Math.abs(sun)*4),season:S.season,snow:+(S.w===8),rain:S.w===3?.35:+(S.w===4),fog:+(S.w===5),thunder:S.w===6,wx:-sin(S.wind*PI/180),wz:cos(S.wind*PI/180),gate:S.spin,open:S.iris,static:S.evt===9,surge:S.evt===0,nesting:S.wild,hue:hues[S.u],extended:wide,still:P.reduce,train:S.phase>=3&&S.phase<=12?carriage:null})
 district.update(town)
}
function draw(){
 camera();update();townFrame();farView();if(!foreign)mirror()
 const use=!P.raw||P.dof
 R.setRenderTarget(use?target:null);R.render(foreign?across:world,cam);if(camID===10&&!anchor)drawCabin()
 if(use){let v=postmat.uniforms;v.dither.value=+P.dither;v.pers.value=+(cam===persp);v.raw.value=+P.raw;v.sky.value.set(P.reduce?0:S.t,S.w===0?0:.42*(1-S.climate*.6)*clamp(.25+sin((S.min-360)*PI/720)),0);v.focus.value=cam.position.distanceTo(aim);R.setRenderTarget(null);R.render(post,screenCam)}
}

// Both platforms share a centreline. Render the far half of crossing stock against the remote station.
const across=new T.Scene(),awayTarget=new T.WebGLRenderTarget(512,320),remoteTrain=[],distant=new T.HemisphereLight(white,0x71668a,2.1),remoteSun=new T.DirectionalLight(white,2)
remoteSun.position.set(-25,36,15);across.add(distant,remoteSun)
un.view={value:awayTarget.texture}
const farPaint=lambert.clone(),farLamp=lit.clone();farPaint.clippingPlanes=farLamp.clippingPlanes=[new T.Plane(V(-1,0,0),-14)]
for(let row of fleet)remoteTrain.push(row.map(g=>{let dupe=g.clone();dupe.traverse(o=>{if(o.isMesh)o.material=o.material===trainLight?farLamp:farPaint});across.add(dupe);return dupe}))
const farColors=[0xabcddd,0x436758,0xe1a669,0xef925d,0x2a2059],platforms=[]
function station(i){
 let g=group(across),floor=[0xcce9f3,0x45513c,0x886043,0xc88653,0x242345][i],stone=[0x608197,0x35634a,0x94512e,0xa54a31,0x372960][i],accent=hues[i]
 box(g,floor,-59,-.46,0,90,.87,115)
 for(let z of [6.34,7.66])box(g,steel,-49,.26,z,70,.16,.14)
 repeat(97,j=>box(g,ink,-14.3-.6*j,.1,7,.25,.16,2.13))
 for(let z of [2,12]){
 box(g,stone,-34,.29,z,36,.61,6.85)
 glow(g,accent,-34,.615,z===2?5.18:8.82,36,.045,.16)
 repeat(9,k=>{let x=-19-4*k
 box(g,ink,x,3.19,z,.18,5.6,.22);box(g,brass,x,5.58,z,.45,.41,.46)
 beam(g,steel,[x,4,z],[x,6,z+1.82],.15);beam(g,steel,[x,4,z],[x,6,z-1.82],.15)
 glow(g,i===4?accent:white,x,5.85,z,3.06,.13,.29)
 })
 box(g,stone,-35,6.17,z,36,.4,4.79)
 box(g,floor,-35,6.43,z,36,.17,4.93)
 }
 for(let x of [-20,-33,-46]){
 sign(g,origins[i].toUpperCase(),x,4.53,2.2,6.1,1.48,ink,accent)
 sign(g,'0'+(i+1),x+.21,4.5,11.1,2.22,1.41,ink,accent,PI/2)
 }
 for(let n=0;n<42;n++){
 let x=range(-83,-16),z=n%3?range(-30,-5):range(17,35),h=range(6,22)
 if(i===0){for(let j=0;j<5;j++)box(g,j>2?0xf5fdff:0x6e90ac,x,h*(j+.5)/5,z,11-j*2,h/5,9-j*1.65)}
 if(i===1){box(g,0x443348,x,h/2,z,.94,h,1);repeat(4,j=>box(g,j===0?0x98f899:0x398571,x,h-1+j*.64,z,6-j,.67,6-j))}
 if(i===2){box(g,0x6f4431,x,h/2,z,4,h,4);repeat(6,j=>box(g,j%2?brass:cream,x,h+j*.69,z,4-j*.61,.72,4-j*.61));repeat(4,j=>glow(g,0xffba51,x,h*.32+j*1.28,z+2,.87,.82,.07))}
 if(i===3){repeat(6,j=>box(g,j%2?0xdb8747:0xc56d39,x,h*.088*j,z,17-2*j,h*.096,12-j*1.6))}
 if(i===4){box(g,0x10172c,x,h*.5,z,2,h,2);repeat(5,j=>glow(g,accent,x,h*.5+j*.72,z+1,.71,.19,.13))}
 }
 if(i===2)for(let side of [-1,1]){
 let x=-34+side*7;repeat(32,j=>{let a=j*PI/16;box(g,brass,x+4*cos(a),11+4*sin(a),-1,1,.43,.7,a+PI/2);glow(g,white,x+3.55*cos(a),11+3.55*sin(a),-.64,.12,.12,.08)})
 beam(g,cream,[x,11,0],[x+1.83,13,0],.23);beam(g,cream,[x,11,0],[x,8,0],.12)}
 if(i===4)repeat(180,()=>glow(g,0xf8e8ff,range(-95,-20),range(5,48),range(-57,37),.19,.18,.18))
 // Far platforms have distinct weather shelters, trackside equipment and a skyline.
 for(let j=0;j<16;j++){
 let x=-19-j*2.5
 for(let s of [-1,1]){
 let z=7+s*(6.42+j%3)
 if(i===0){
 let h=range(2.1,6.8);box(g,0x614737,x,1.3,z,.24,2.6,.23)
 for(let k=0;k<4;k++){box(g,0x294958,x,1.6+h*k*.17,z,2.04-k*.44,h*.33,2.05-k*.45);box(g,0xeaffff,x,1.64+h*(k*.17+.12),z,2.13-k*.45,h*.124,2.13-k*.45)}
 }
 if(i===1){
 let h=range(1.5,7);box(g,0x794368,x,h*.5,z,.38,h,.42);glow(g,j%2?0x93f385:0xfead7f,x,h,z,2.56,.32,2.42);box(g,0x8a3662,x,h+.49,z,2.12,.67,2.12);box(g,0xb66878,x,h+.91,z,1.39,.41,1.51)
 }
 if(i===2){box(g,brass,x,3,z,1.22,6,1.21);box(g,0xedd087,x,5,z,1.56,.34,1.49);for(let k=0;k<5;k++)box(g,ink,x,k*.6+1,z,1.38,.12,1.37)}
 if(i===3){box(g,0xad6045,x,2.7,z,.34,5.4,.34);repeat(4,k=>box(g,k%2?0xcc4421:0xffdd83,x,5.2,k*.71+z,2.48,.15,.72,0,0,.17))}
 if(i===4)repeat(5,k=>glow(g,k%2?accent:0x503681,x,k*1.1+1.6,z,.53,.16,.15))
 }}
 for(let x of [-31,-43,-55]){
 for(let side of [1,-1]){
 let z=7+side*2.8
 box(g,steel,x,3.91,z,.24,7.72,.24)
 beam(g,stone,[x,5,z],[x,8.1,7],.39);glow(g,accent,x,5.7,z,.35,.19,.34)
 }
 box(g,stone,x,8,7,.72,.57,6.87)
 glow(g,accent,x,7.71,7,.35,.088,4.77)
 }
 if(i===0)for(let j=0;j<5;j++){box(g,0x96b8d3,-67,2+j*3,7,13,4,42-j*7);box(g,white,-67,3.95+j*3,7,13,.61,42-j*7)}
 if(i===2)repeat(24,j=>{let a=j*PI/12;box(g,brass,-33,11+3*cos(a),7+3*sin(a),.5,.52,.91,0,0,a)})
 if(i===4)for(let k=0;k<5;k++)repeat(40,j=>{let a=j*PI/20;glow(g,k%2?accent:0x99bbff,-34-k*4,6+6*cos(a),7+6*sin(a),.11,.17,.85,0,0,a)})
 for(let j=0;j<7;j++){
 let x=-23-j*4
 box(g,steel,x,.96,3,2.13,.17,.59)
 for(let side of [-1,1])box(g,ink,x+side*.69,.79,3,.16,.47,.46)
 box(g,brass,x,1.61,2.71,2.13,.77,.18)
 }
 if(i===0)for(let x=-27;x>-51;x-=3){
 box(g,white,x,8.37,7,3.02,.27,7);glow(g,0xffae50,x,7.98,7,.11,.12,4.89)
 box(g,stone,x,4.25,4.19,.18,8.22,.19)}
 if(i===1)for(let k=0;k<5;k++){let x=-24-k*6;box(g,stone,x,6.72,7,2,.35,13);for(let j of [-1,1])glow(g,accent,x+j,7.42,7,.1,.06,13)}
 if(i===2||i===3)for(let j=0;j<65;j++){let x=-16-j*.73,z=7-(i===2?9:11)*sin(j*PI/64)**2;for(let a of [-.66,.66])box(g,brass,x,.24,z+a,.94,.16,.143,0,-.67*sin(j*PI/32))}
 if(i===3)for(let j=0;j<6;j++){let x=-26-j*5;box(g,cream,x,5,-1,3.63,10,3.48);box(g,rust,x,9,-1,3.78,1.22,3.6);glow(g,amber,x,10.4,-1,.23,.42,.28)}
 if(i===4)for(let a of [-1,1]){box(g,ink,-41,8.84,7+a*4,51,.64,1);glow(g,accent,-41,8.42,7+a*4,51,.16,.42)}
 return bake(g)
}
const commuters=Array.from({length:22},(_,i)=>{let o=people[(i*11+4)%64].clone();across.add(o);return o})
const remoteGate=group(across,-14,5.25,7)
ring(remoteGate,5.65,0,.9,1.22,ink);ring(remoteGate,5,-.5,.2,.18,0x84ffff,64,.95,true);bake(remoteGate)
const flecks=new T.InstancedMesh(cube,lit,460)
flecks.frustumCulled=false;across.add(flecks)
let riding=null,foreign=false,viewRealm=-1,rideID=-1,anchor=null,cutLock=false,viewGoal=null
function farView(){
 if(!foreign&&S.iris<.015)return
 let index=foreign&&viewRealm>=0?viewRealm:S.current.realm,r=S.realms[index],sun=sin((S.min+r.offset-360)*PI/720)
 if(!platforms[index])platforms[index]=station(index)
 platforms.forEach((g,i)=>g.visible=i===index)
 let sky=C(farColors[index]).lerp(C(0x181c3c),clamp(-sun*.92));across.background=sky;across.fog=new T.FogExp2(sky,r.sky===5?.031:.013)
 distant.intensity=1.45+.66*sun;remoteSun.intensity=1.26+sun
 let approach=S.phase<3&&!S.out,ft=S.phase===12?S.pos:S.phase===13?-16-S.age*2.86:approach?-31+15*smooth((S.phase===2?6+S.age:S.phase===1?S.age:0)/8):S.phase===3?S.pos:-34
 remoteTrain.forEach((row,i)=>row.forEach((o,j)=>{
 o.visible=i===S.u&&index===S.current.realm&&S.owner>0&&[0,1,2,3,12,13].includes(S.phase)
 let live=fleet[i][j];o.position.set(ft-j*(spacing+S.slack),0,7);o.rotation.y=j===2?PI:0
 if(S.passing){o.position.copy(live.position);o.rotation.copy(live.rotation)}
 }))
 commuters.forEach((o,i)=>{let p=r.queue?.[i];o.visible=i<r.waiting;o.position.set(p?.x??-20-i*.57,.62,p?.z??3.21);o.rotation.y=sin(i*.7)*.45})
 remoteGate.visible=foreign
 for(let k=0;k<460;k++){
 let h=(k*7.84+S.t*(index===0?1.7:index===1?-.73:2.4)+30000)%14
 tmp.position.set(-14-((k*4.133+S.t*(index===3?5:0))%36),14-h,7+sin(k*49.71)*9+sin(S.t+k))
 tmp.scale.set(index===3?.27:.062,.067,.06);tmp.rotation.set(0,0,0);tmp.updateMatrix();flecks.setMatrixAt(k,tmp.matrix);flecks.setColorAt(k,C(index===0?white:hues[index]))
 }
 flecks.instanceColor.needsUpdate=flecks.instanceMatrix.needsUpdate=true

 if(!foreign){R.setRenderTarget(awayTarget);R.render(across,cam)}
}
const objects=new Map(),details=[]
function register(o,name,why){objects.set(o,{name,why});return o}
const lightPatch=group(),scuffs=group(),plates=group(),fungus=group(),pipes=group(),lugg=group(),ladder=group(),aft=group()
for(let i=0;i<8;i++){
 box(ladder,steel,12.3+i*.53,7.94-i*.54,-5.14,.65,.32,1.34)
 box(ladder,steel,16.16-i*.54,3.71-i*.48,-6.58,.64,.29,1.31)
}
for(let i=0;i<11;i++){box(plates,brass,4+i*.54,.72,-2.17,.37,.48,.084);glow(plates,white,4+i*.54,.8,-2.11,.24,.049,.05)}
repeat(42,i=>{glow(fungus,0x70ffb2,-.55+rand()*4.53,.2+rand()*.3,4.12+sin(i)*.23,.14,.21,.14);box(scuffs,0x402f32,range(-16,-11),.157,range(4,9),.26,.034,.14)})
repeat(17,i=>glow(lightPatch,0xffe791,-8+i*.86,.18,6.3-i*.28,.76,.028,.14))
box(lugg,brass,0,.39,0,.63,.68,.49);box(lugg,rust,0,.8,0,.72,.11,.25);box(lugg,rust,-.33,.59,0,.06,.54,.16)
for(let j of [-1,1])box(lugg,ink,.17*j,.11,0,.18,.22,.54)
repeat(18,i=>box(aft,cream,range(-21,21),-.11,range(-17,-12),.6,.22,.47))
for(let x of [-28,-22,15,28]){
 box(aft,0x65705e,x,-1.4,-32,7,5,6);repeat(8,i=>glow(aft,0xffbf65,x-2.5+(i%4)*1.52,Math.floor(i/4)*1.6-1,-28.96,.72,.83,.07))}
outer.add(aft)
for(let g of [plates,fungus,scuffs,lugg,ladder,aft,lightPatch])bake(g)
const boots=people.map((g,i)=>{let pair=[]
 for(let j of [-1,1]){
 let leg=group(g,j*.115,.39,0),shin=group(leg,0,-.17,0)
 box(leg,ink,0,-.09,0,.154,.215,.18);box(shin,steel,0,-.07,0,.146,.18,.16);box(shin,ink,0,-.169,.05,.166,.116,.27);leg.bend=shin;pair.push(bake(leg))
 let arm=group(g,j*.24,.79,0),elbow=group(arm,0,-.155,0)
 box(arm,i%11===2?amber:steel,0,-.075,0,.13,.182,.156);box(elbow,steel,0,-.07,0,.122,.17,.13);box(elbow,cream,0,-.165,.042,.127,.115,.14);arm.bend=elbow
 if(j===1&&[1,8,3,6].includes(i%11)){box(elbow,i%11===8?rust:ink,0,-.18,.14,.17,.24,.13);glow(elbow,0x8bd9bc,0,-.14,.215,.1,.054,.02)}
 pair.push(bake(arm))}
 register(g,()=>S.people[i].name,()=>crew[i%11]+' · '+S.people[i].task)
 return pair})
function routines(){
 let t=S.t,waiting=S.docks[0],service=S.docks.find(q=>q.stage===9),scan=S.docks.find(q=>q.stage===7),z=scan?yardZ(scan.b):.2
 people.forEach((g,i)=>{
 let p=S.people[i],r=p.r,blend=clamp(((S.stepCount%3)+(carry/step))/3),x=mix(p.lastX??p.xyz[0],p.xyz[0],blend),y=mix(p.lastY??p.xyz[1],p.xyz[1],blend),z=mix(p.lastZ??p.xyz[2],p.xyz[2],blend),phase=mix(p.lastDist??p.dist,p.dist,blend)*8.37,stride=p.moving?sin(phase):0,scan=p.gesture,tilt=scan?.11+.05*sin(t*3):0
 g.visible=i<25||p.job||anchor===g||i<46&&p.shift===Math.floor(S.min/480)||S.has(6)
 if(!g.visible)return
 g.position.set(x,y+.018*Math.abs(stride)+.004*sin(i+t*2.3)-tilt*.63,z)
 g.rotation.set(tilt+.033*Math.abs(stride),mix(p.lastHeading??p.heading,p.heading,blend),0,'YXZ')
 for(let j=0;j<4;j++){
 let o=boots[i][j],side=j<2?1:-1,k=stride*side,leg=j%2===0,bend=p.moving?Math.max(0,cos(phase)*side):0
 o.rotation.x=leg?k*.41-bend*.2-tilt*2:scan?-.81+.18*sin(t*4+i):p.job&&j===3?-.5:-k*.38
 o.bend.rotation.x=leg?bend*.5+tilt*3:scan?-.51:-.24-bend*.25
 }
 if(scan){let z1=z+.62+.21*sin(t*3),bx=r===2?(p.beam||0):.28;mote(r===2?0x5ef6dd:amber,x+bx,.6+y,z1,.07,.045,.78);if(r===2)mote(0xb0ffff,x+bx,y+.69+.25*sin(t*4),z+.93,.52,.026,.036)}
 })
 for(let [x,y,z,at] of S.footprints)if(t-at<19)mote(0x607882,x,y+.016,z,.1,.024,.19)
 for(let n=0;n<S.ground.length;n++){let v=S.ground[n];if(v>.27)mote(0x608393,-19.7+n%22*1.82,.084,-10+(n/22|0)*1.89,.34+v,.013,.3*v)}
 for(let d of S.docks){
 let z=yardZ(d.b)
 if(d.frozen&&d.fix<1)repeat(7,k=>{let v=(k*.17+t*.72)%1;mote(0xdbe7ec,10.26+v*.42,.54+v*1.68,z-.97,.06+.19*v)})
 if(d.stage===8&&d.door){
 let v=d.door*(1-clamp(d.close||0));mote(amber,13.38,.54,z-1.17,1.25,.12,.8*v)
 for(let j=0;j<Math.min(7,d.riders-d.boarded);j++){
 let a=clamp(d.threshold||0),x=13.34-(j+1-a)*.5,b=j?.31:mix(.31,z-1,a)
 let rider=d.seats[d.boarded+j],lift=j?0:sin(b*9)*.025
 mote([0xd58748,0x486e7b,0x986548,0x395650,0xc6aa50][rider%5],x,1.09+lift,b,.33,.45,.32)
 mote(cream,x,1.47+lift,b,.26)
 for(let side of [-1,1])mote(ink,x+.091*side,.69,b+(j?0:.088*side*sin(b*9)),.127,.4,.17)
 if(rider%3===0)mote(brass,x+.23,.71,b-.17,.14,.36,.27)
 }}
 }
 if(S.repairCount)repeat(Math.min(6,S.repairCount),j=>{mote(steel,-6+j*.33,1.11,-2.62,.26,.31,.29);mote(amber,-6+j*.33,1.31,-2.62,.19,.069,.21)})
 let porter=people[4];lugg.visible=!S.lost&&S.passport.claim!=="Collecting";lugg.position.copy(porter.position);lugg.position.x+=.48;lugg.rotation.z=sin(t*7)*.039
 plates.visible=S.plates>0;plates.scale.x=Math.min(1,S.plates/11);fungus.visible=S.has(14)||S.surface[7][2]>.18;scuffs.visible=S.wear>30;lightPatch.visible=S.has(18)
 for(let i=0;i<36;i++){
 let cells=S.surface[i],x=-12+(i%12)*2.53,w=1.48+Math.floor(i/12)*3
 for(let j=0;j<6;j++)if(cells[j]>.094){
 for(let k=0;k<4;k++)mote([0x638ea3,0xd3f5ff,0x69e090,0xc8854c,0xe18c4b,0xc79dff][j],x+sin(k*7+i),.16+j*.005,w+cos(i*k)*.65,cells[j]*.61,.024,.13)
 }}
 if(S.has(13))repeat(15,i=>mote(0xffdfa9,i*.71,-3.37,26+sin(i),.27,.07,.41))
 if(S.catRide){let q=S.docks[0],g=fleet[S.u][1]
 if(q)cat.position.set(14.11,2.48,yardZ(q.b))
 else if(g.visible&&g.position.x>-14)cat.position.copy(g.position).add(V(0,2.57,0))
 else cat.position.set(16.1,.48,.13)}
 if(S.has(3)||S.catRide)repeat(9,k=>mote(0xd5bafe,cat.position.x+.52*sin(k+t),cat.position.y+.81*(t+k*.61)%1,cat.position.z+.52*cos(k+t),.06))
 if(S.has(23))repeat(9,i=>{let y=8.2+i*.86+.08*sin(t*1.3+i),k=i===8?.7:1;mote(i%2?0x8961af:0xc594ee,-17,y,-3,4.4*k,.3,2.9*k);if(i<8)repeat(5,j=>mote((i*3+j)%4?0x553c75:0xfff9df,-18.7+j*.86,y+.42,-1.8,.4,.4,.12));if(i<8)repeat(3,j=>mote((i+j)%3?0x553c75:0xfff9df,-14.95,y+.42,-3.9+j*.86,.12,.4,.4))})
 if(S.has(19)){people[3].rotation.y=PI;mote(white,people[3].position.x,1.45,people[3].position.z,1.1,.54,.07)}
 if(S.has(17))repeat(6,i=>mote(amber,15+i*.22,1.3,-3.1,.09,.16,.12))
 if(S.has(20))repeat(9,i=>mote(0xfc753a,-12+i%3,6.73+sin(i*S.t)*.25,-4,.072,.09,.091))
 if(S.has(16))repeat(12,i=>mote(0xecfaff,-4.23+cos(i),.38,6.2+sin(i)*.42,.33,.11,.25))
 if(S.has(12))mote(0xff6c22,10,9.33,-3.17,.24,.45,.079)
 if(S.collar!=null)mote(hues[S.collar],cat.position.x+.14,cat.position.y+.33,cat.position.z,.12,.14,.32)
 if(S.has(21))repeat(6,i=>mote(0xc98936,3.1+i*.87,.82,-.19,.66,.62,.72))
 if(S.has(15))mote(0x6e4525,12,1,-.17,1.8,1.17,.83)

 if(S.has(6))repeat(8,i=>mote(amber,11+i*.55,.5,-2,.29,.91,.26))
 if(S.has(3)&&!S.passing)cat.position.set(-6,.32,7)
 if(S.has(2))repeat(12,i=>mote(i%2?white:rust,4+i*.48,.56,.6,.55,.15,.1))
 if(S.has(0)||S.has(20))repeat(18,i=>mote(amber,-14+sin(9*t+i),5.7+cos(i*2+t),-4,.09,.18,.11))
 if(S.has(15))crateSound=true;else crateSound=false
 let q=service,progress=q?clamp(q.lift/9):0
 let h=3.66+sin(progress*PI)*2.49-2.65*smooth((progress-.72)/.28)
 trolley.position.set(q?13.93:11,0,q?mix(yardZ(q.b),-1.7,smooth(progress)):2)
 hook.position.copy(trolley.position);hook.position.y=h;hook.position.x+=(q?.swing||0)*3;freight.rotation.z=q?.swing||0;rope.position.copy(hook.position);rope.position.y=(7+h)/2;rope.scale.set(.056,7-h,.056);freight.visible=!!q&&progress<1;freight.position.copy(hook.position)
}
let crateSound=false
register(cat,()=> 'Phase cat',()=>S.catRide?'Travelling with crew':'Looking for warm vents')
register(lugg,()=> 'Red scarf',()=>S.passport.letter+' · '+S.passport.claim)
register(hook,()=> 'Crane-5',()=>S.docks.find(q=>q.stage===9)?.crate||'Standby')
register(probe,()=> 'Probe-3',()=>S.reason);register(shunter,()=> 'Shunter-X',()=>S.reason)
animals.forEach((g,i)=>register(g,()=>i<14?'Crow '+(i+1):i<21?'Rabbit':'Duck',()=>S.spin>.5?'Avoiding the pressure wave':'Foraging'))
autos.forEach((g,i)=>register(g,()=>jobs[i],()=>{let c=S.cars[i];return (c.job||'At depot')+' · '+['Standby','En route','Working','Returning','Leaving depot','Parking','Returning via spur'][c.mode]}))
fleet.forEach((row,i)=>row.forEach((g,j)=>register(g,()=>units[i]+' · car '+(j+1),()=>{let q=S.docks.find(q=>q.u===i);return q?q.crate+' · '+q.where:S.reason})))
function stock(){
 let p=S.phase
 fleet.forEach((cars,u)=>{
 let q=S.docks.find(q=>q.u===u),active=u===S.u&&S.owner&&p>=3&&p<=12
 cars.forEach((g,j)=>{
 g.visible=!!(q||active);if(!g.visible)return
 let body=(q||S.current).physics?.[j],b=q?q.b:S.bay,d=body?.x??arcAt(S.pos,b,u)-j*spacing
 let [x1,z1]=atRail(d-1,b,u),[x2,z2]=atRail(d+1,b,u)
 g.position.set((x1+x2)/2,u===4?body?.heave??.18:0,(z1+z2)/2)
 g.rotation.set(0,Math.atan2(z1-z2,x2-x1)+(j===2?PI:0),(j===2?-1:1)*(body?.roll||0),'YXZ')
 if(u!==4&&body&&g.position.x>-14&&g.position.x<20){
 let a=g.rotation.y,ang=body.turn
 for(let dz of [-.941,.941])for(let k of [-1.16,-.74,.74,1.16]){
 let dx=k+.083*cos(ang)
 mote(brass,g.position.x+cos(a)*dx+sin(a)*dz,.57+.083*sin(ang),g.position.z+cos(a)*dz-sin(a)*dx,.066)
 }
 if(body.slip>.024&&body.v>.19)mote(amber,g.position.x-.87,.29,g.position.z+.83,.18,.068,.09)
 }
 g.coat.visible=!q&&S.coat[j]>1
 if(!q&&Math.abs(g.position.x+14)<1.92)repeat(12,k=>mote(hues[u],-13.92,1.6+cos(k*6+S.t)*1.31,7+sin(k)*1.09,.11))
 })
 })
 let s=S.shunt,contact=S.pos+spacing
 if(p===5){
 if(s>=4)shunter.position.set(mix(-5,2,smooth((20-s)/16)),0,2),shunter.rotation.y=PI
 else moveRail(shunter,s,true)
 }else if(p===6&&s<4)moveRail(shunter,s,true)
 else if(p===6){
 let h=clamp((s-4)/17),u=smooth((h-.23)/.77)
 shunter.position.set(2+2.31*smooth(h/.23)-u*9.31,0,2-1.72*sin(u*PI)**2);shunter.rotation.y=PI-.51*sin(2*PI*u)
 }else{shunter.position.set(-5,0,2);shunter.rotation.y=PI}
 sprayer.visible=p===14;sprayer.position.set(S.sweep,0,7)
 autos.forEach((g,i)=>{let c=S.cars[i],[x,z,r]=parkPose(i,c)
 g.visible=!!c.mode||i!==8||anchor===g
 g.position.set(x,z>5&&z<9?.27:.05,z);g.rotation.set(0,r,c.mode===1&&c.v>.1?.013*sin(S.t*4+i):0,'YXZ')
 if(c.mode&&S.t%1<.49)mote(c.urgent?0xff4b29:amber,x,1.55,z,.23,.12,.14)
 if(c.mode===2){let f=c.stowing?c.hose:c.connection
 repeat(11,j=>{let k=j*.1;mote(j%3?ink:amber,x+k*(i===2?-2.28:.65)*f,.27+.53*(2*k-1)**2,z-.87*k*f,.23,.12,.13)})
 for(let a of [-1,1])mote(amber,x+a*.66,.17,z+.55,.16,.13,.17)
 }})
}

// Working details shared by all camera angles
const dockSigns=group(),garage=group(),pump=group(),ropeTeam=group()
for(let j=0;j<3;j++){
 let z=yardZ(j+1)
 box(dockSigns,ink,20.4,.63,z,.32,.73,1.95)
 for(let side of [-1,1])box(dockSigns,amber,20.39,.71,z+.54*side,.42,.32,.25)
 sign(dockSigns,'X'+(j+1),20.61,.76,z,1.61,.86,ink,amber,PI/2)
 box(dockSigns,cream,9.3,.35,z+1.24,5,.05,.12)
}
box(garage,steel,15.67,.98,-10.84,5.3,1.96,2.11)
box(garage,slab,15.67,2.04,-10.84,5.67,.36,2.4)
box(garage,ink,17.31,.86,-9.72,1.86,1.73,.13)
sign(garage,'DEPOT',15.63,2.4,-9.6,2.65,.71)
for(let i=0;i<6;i++){
 box(pump,steel,-7+i*.41,.73,0,.19,1.49,.22)
 box(pump,cream,-7+i*.41,.85,0,.23,.33,.25)
}
pump.position.set(-5.76,0,-7.67)
bake(garage);bake(dockSigns);bake(pump)
const parcels=[1,2,3].map(b=>{
 let g=group();crate(g,0,0,0,[0x7e843d,brass,rust][b-1],.71);bake(g)
 return register(g,()=>'Bay X'+b,()=>S.docks.find(q=>q.b===b)?.crate||'Sealed goods')
})
function smallWork(){
 let t=S.t
 parcels.forEach((g,i)=>{
 let q=S.docks.find(q=>q.b===i+1);g.visible=!!q&&(!q.lift||q.lift>=9)
 if(g.visible)g.position.set(q.lift?13.93:13.9,q.lift?.09:2.68,q.lift?-1.7:yardZ(q.b))
 })
 bridge.position.z=trolley.position.z-2
 let driver=S.cars[7]
 if(driver.mode===2)repeat(4,k=>mote(k%2?rust:cream,14-k*.47,.61,-2+sin(k+t)*.15,.3,.92,.3))
 if(S.cups>0)repeat(Math.min(5,S.cups),k=>mote(white,15.65+k*.23,1.42,-3.42,.109,.18,.109))
 if(S.holdUntil>t)repeat(3,k=>mote(amber,-6.52,1.38+k*.19,4,.11))
 if(S.has(2)||S.has(10))repeat(7,k=>mote(k%2?amber:ink,10+k*.38,.44,.52,.35,.38,.22))
 if(S.has(4)||S.cars[2].mode===2)repeat(13,k=>mote(0xffa52e,-9.43-k*.26,.38+sin(k*.37)*.21,-3.83,.29,.14,.13))
 for(let i=0;i<4;i++){
 let column=S.surface[i*8]
 if(column[0]>.17)repeat(4,k=>mote(0x96becd,-3+i*5+k*.3,.13,9+sin(t+k)*.2,.26,.026,.053))
 }
 if(S.has(23))repeat(4,k=>mote(0xffb82a,-14,10.31,.43+k*.71,.85,.67,.32))
 if(S.service)repeat(Math.min(6,S.service),k=>mote(cream,-16+.48*k,1.6,-2.69,.34,.28,.12))
 if(S.role===2&&S.wild)repeat(5,k=>mote(amber,10+k,.25,10.41,.1,.5,.1))
 if(S.wild||S.cups<7)animals.slice(3,6).forEach((g,j)=>g.position.lerp(V(14+j*.75,.08,-2.77),clamp(1-S.spin*2)))
 false&&animals.slice(21).forEach(g=>{if(P.extended||camID===8){for(let k=0;k<4;k++)mote(0x659a9d,g.position.x-.33-k*.22,-3.48,g.position.z+.11*k,.24,.022,.11)}})
}

const listeners=['Free camera','Blast-glass gallery','Dispatch tower','Portal ring','Wash shed','Customs platform','Shunter-X cab'],channels=['Auto monitor','Aperture control','Yard & decontam','Customs','Phase / weather','Radio off'],speakers=callname
let speechBus,ceiling,radioMonitor,stepVoice=-1,grind=-1,windowNoise=-1,relay=-1
let A,master,reverb,send,noise,voice,audioOn=false,layers=[],lastBeat=-1,talk=0,captionTimer,voiceSource
function initAudio(){
 A=new (window.AudioContext||window.webkitAudioContext)()
 master=A.createGain();master.gain.value=0;let limit=A.createDynamicsCompressor();limit.threshold.value=-6;limit.ratio.value=18;limit.attack.value=.003;limit.release.value=.16;limit.knee.value=3
 ceiling=A.createWaveShaper();ceiling.curve=Float32Array.from({length:4097},(_,i)=>.88*Math.tanh((i/2048-1)*1.15));ceiling.oversample='2x'
 master.connect(limit).connect(ceiling).connect(LW.output(A))
 speechBus=A.createDynamicsCompressor();speechBus.threshold.value=-16;speechBus.knee.value=9;speechBus.ratio.value=2.1;radioMonitor=A.createGain();speechBus.connect(radioMonitor).connect(master)
 reverb=A.createConvolver();send=A.createGain();send.connect(reverb).connect(master)
 let ir=A.createBuffer(2,A.sampleRate*2,A.sampleRate)
 for(let k=0;k<2;k++){let d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**4}
 reverb.buffer=ir
 noise=A.createBuffer(1,A.sampleRate*4,A.sampleRate);let n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
 for(let [freq,type] of [[44,'sine'],[66.2,'sine'],[132.5,'sine'],[220.8,'sine'],[400,'wind'],[2300,'rain'],[4300,'steam'],[60,'triangle'],[135,'rail'],[7800,'spark']]){
 let tonal=['triangle','sine'].includes(type),o=tonal?A.createOscillator():A.createBufferSource(),filter=A.createBiquadFilter(),g=A.createGain(),pan=A.createStereoPanner()
 if(tonal){o.type=type;o.frequency.value=freq}else{o.buffer=noise;o.loop=true}
 filter.type=tonal?'lowpass':'bandpass';filter.frequency.value=tonal?1200:freq;filter.Q.value=.71;g.gain.value=0;o.connect(filter).connect(g).connect(pan);pan.connect(master);pan.connect(send);o.start(0,tonal?0:Math.random()*3)
 layers.push({o,g,pan,filter,freq})}
}
function soundFX(f,dur,vol,type='sine',delay=0,end=f,pan=0){
 if(!audioOn||!A||!rate||solo||vol<=0)return
 let t=A.currentTime+delay,o=type==='noise'?A.createBufferSource():A.createOscillator(),g=A.createGain(),p=A.createStereoPanner(),filter=A.createBiquadFilter()
 p.pan.value=pan;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.7
 if(type==='noise'){o.buffer=noise;o.loop=true;o.connect(filter).connect(g)}else{o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);o.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 g.connect(p);p.connect(master);p.connect(send);o.start(t);o.stop(t+dur+.03)
}
function radio(i,who=S.u){
 if(i===80){soundFX(75,3.4,.85,'noise',1.2);soundFX(65,2,.34,'sine',1.27,26);return}
 if(i===4||i===13||i===20||i===5){soundFX(118,.85,.38,'triangle',.02,32,-.55);soundFX(1060,.67,.32,'noise',.12)}
 if(!S.speakerOut&&(i===1||i===8||i===11))[523,784,1046].forEach((f,k)=>soundFX(f,1.7,.086,'sine',k*.19))
 enqueue(i,who)
}
function mixAudio(){
 if(!audioOn)return
 let t=A.currentTime,[x,z]=S.u===6?[S.pos,7]:path(S.pos),[sx,sz]=path(S.shunt),[a,b]=[[cam.position.x*(camID?1:.17),cam.position.z*(camID?1:.17)],[-13,-9],[10,-5],[-12,7],[2,2],[8,0],[sx,sz]][P.listen]
 if(!P.listen&&anchor){a=anchor.position.x;b=anchor.position.z}
 if(P.listen===6){a=shunter.position.x;b=shunter.position.z}
 let windowSeat=camID===10&&P.listen===0,nearGlass=P.listen===1||P.listen===2||windowSeat
 let focus=cam.getWorldDirection(V()),az= P.listen?0:Math.atan2(-focus.x,-focus.z)
 radioMonitor.gain.setTargetAtTime(P.speech>0?1:0,t,.019)
 let atten=(x,z)=>1/(1+.082*Math.hypot(x-a,z-b)),r=atten(-14,7),tr=atten(x,z),u=S.u,vol=S.spin*r,inside=[1,2,6].includes(P.listen)||windowSeat
 send.gain.setTargetAtTime([.22,.28,.15,.49,.69,.31,.09][P.listen],t,.2)
 let preview=performance.now()<workshopUntil;if(!preview)solo=false
 if(!solo)soundscape(t,a,b);master.gain.setTargetAtTime(rate||preview?P.volume/95:0,t,.07)
 let levels=[.046+vol*.28,.22*vol,.086*vol,.042*vol,.044+(S.w===7?.12:0),[3,4,6].includes(S.w)?S.w===3?.061:.16:0,(S.phase===6?.29:0)*atten(1,2),u===4?0:S.vel*.083*tr,(u===4?0:S.vel*.094*tr)+(S.phase===5?.16*atten(sx,sz):0),.024*r*S.spin]
 layers.forEach(({o,g,pan,filter,freq},i)=>{
 g.gain.setTargetAtTime((solo?0:performance.now()<talk?.37:1)*levels[i]*(i===4||i===5?P.weatherGain:P.engine)/100*(inside&&i<7?.56:1),t,.11)
 let dx=(i<4||i===9?-14:i===6?1:i>6?x:a)-a,dz=(i<4||i===9?7:i===6?2:i>6?z:b)-b
 pan.pan.setTargetAtTime(clamp((dx*cos(az)-dz*sin(az))/Math.max(8,Math.hypot(dx,dz)),-.85,.85),t,.1)
 if(i<=3||i===7)filter.frequency.setTargetAtTime(nearGlass?265:1250,t,.13)
 if(i===4||i===5||i===6)filter.frequency.setTargetAtTime(freq*(nearGlass?.39:1),t,.13)
 if(i<4)o.frequency.setTargetAtTime(freq*(.79+.22*(i%2?S.spin2:S.spin)+sin(S.t*.8)*.007),t,.13)
 if(i===7)o.frequency.setTargetAtTime([59,44,72,48,88,99,115][u]+S.vel*15,t,.15)
 })
 if(solo||!rate)return
 let beat=Math.floor(S.pos*2),rot=Math.floor(S.turn2/PI)
 if(grind!==rot){grind=rot;if(S.bearing>.19)soundFX(132,.29,.39*r*S.bearing,'triangle',0,62,-.43)}
 if(S.sensors.pressure>.19&&windowNoise!==Math.floor(S.t*3)){
 windowNoise=Math.floor(S.t*3);soundFX(810,.57,.14*S.sensors.pressure*r,'noise',.012)
 }
 if(relay!==S.phase){relay=S.phase
 if(P.listen===2||P.listen===5){soundFX(1490,.061,.094,'noise');soundFX(510,.085,.036,'triangle',.11,524)}
 }
 if(P.listen===6&&S.vel>1.07&&S.vel<1.38&&rot!==lastStep){lastStep=rot;soundFX(252,.32,.034,'triangle',0,236)}
 if(anchor&&people.includes(anchor)){
 let who=S.people[people.indexOf(anchor)],ft=Math.floor(who.dist*2.74)
 if(who.moving&&ft!==stepVoice){stepVoice=ft;soundFX(who.xyz[1]>1?447:S.wet>.4?1491:711,.16,.26*P.life/100,'noise',0)}
 }
 if(S.knock!==knockAt&&S.t-S.knock<.33){knockAt=S.knock;soundFX(183,.27,.32*tr,'triangle',0,55);soundFX(1100,.11,.22*tr,'noise')}
 if(S.joint!==lastJoint&&S.t-S.joint<.36){
 lastJoint=S.joint;let i=S.jointIndex,pan=clamp((x-a-i*3.6)/21,-1,1)
 soundFX(470+60*i,.145,.26*tr,'noise',0,490,pan);soundFX(169+i*15,.16,.14*tr,'triangle',.072,73,pan)
 if(S.current.frozen&&i===2&&S.current.fix!==1)soundFX(1450,.39,.092*tr,'triangle',0,1330,pan)
 }
 if(S.vel&&beat!==lastBeat){lastBeat=beat;let pan=clamp((x-a)/21,-1,1)
 
 if(u===0&&beat%4===0)soundFX(1318+beat%3*147,1.42,.063*tr,'sine',.12)
 if(u===2){soundFX(1820,.43,.19*tr,'noise');if(beat%8===0)soundFX(863,1.9,.13*tr)}
 if(u===1&&beat%3===0)soundFX(445,.55,.079*tr,'sine',0,862)
 if(u===3)soundFX(240,.37,.27*tr,'noise')
 }
}

let calls=[],decoding=false,audioEpoch=0,lastPulse=-1,lastJoint=-1,lastStep=-1,soundCache=new Map(),previousState='',lastClip=-1,workshopUntil=0,solo=false,knockAt=-1,channelLock=-1,queueAge=0,staleBanks=new Set()
function clearCalls(){
 calls.length=0;audioEpoch++;talk=workshopUntil=0;solo=false;voiceSource?.stop();clearTimeout(captionTimer);caption()
}
function enqueue(i,who=S.u){
 if(i===0&&S.charge<100)i=18
 let ids=i>=1000?[i-1000]:i>=20?[468+(i-20)*21+who,475+(i-20)*21+who,482+(i-20)*21+who]:[i*21+3*who+(S.stepCount%3)]
 if(i>=20&&i<32)ids[0]=420+(i-20)*4+S.count%4
 if(i<20&&S.lineHistory.includes(ids[0]))ids[0]=i*21+3*who+((S.stepCount+1)%3)
 for(let id of ids){
 if(!radioBank[id]||i<20&&S.lineHistory.includes(id))continue
 let [speaker,channel,line]=radioBank[id]
 S.lineHistory.unshift(id);S.lineHistory.length=Math.min(14,S.lineHistory.length)
 let record={id,channel,time:S.t,state:'sent',train:who}
 S.callHistory.unshift(record);S.callHistory.length=Math.min(48,S.callHistory.length)
 S.transcript.unshift(clock(S.min)+' '+speakers[speaker]+' · '+line);S.transcript.length=Math.min(30,S.transcript.length)
 if(P.channel&&P.channel!==channel+1||rate>2&&id!==ids[0]||workshopUntil>performance.now()){record.state='missed';continue}
 let urgent=i>=20&&i<32||id>=972&&id<=976
 let entry={id,channel,record,priority:urgent?3:i>=1000?2:1,expiry:S.t+(urgent?19:i>=20?13:7),time:S.t,stage:i<7||i>=10&&i<=14?i:null,train:i<7||i>=10&&i<=14?S.current.id:null,incident:i>=20&&i<44?i-20:null}
 calls.push(entry)
 if(calls.length>12){let k=calls.findIndex(c=>c.priority===1);let lost=calls.splice(k<0?0:k,1)[0];if(lost.record)lost.record.state='missed'}
 }
 dispatchRadio()
}
function stillCurrent(e){
 if(e.preview)return true
 if(S.t>e.expiry||e.train!=null&&(S.current.id!==e.train||e.stage!==S.phase)||e.incident!=null&&!S.has(e.incident))return false
 if(e.id===975||e.id===976)return (e.id===975)===!!(S.roadBusy||S.docks.some(d=>d.b===3))
 if(e.id===974)return S.docks.some(d=>d.b===2&&d.frozen&&d.fix<1)
 if(e.id>=1004&&e.id<=1015&&e.id%4===2)return S.docks.some(d=>d.stage===8&&d.b===1+Math.floor((e.id-1004)/4))&&!S.overrides.door
 if(e.id===985)return S.cars[2].mode===2
 if(e.id===998)return S.overrides.scanner
 if(e.id===977)return S.phase===5
 if(e.id===972||e.id===973||e.id===983)return S.docks.some(q=>q.frozen&&q.fix<1)
 return true
}
async function readBank(n){
 let data=soundCache.get(n)
 if(data||staleBanks.has(n))return data
 data=await A.decodeAudioData(await (await fetch(new URL('voices-'+n+'.mp3',import.meta.url))).arrayBuffer())
 let x=data.getChannelData(0)
 for(let [,,,start,dur,num] of radioBank)if(num===n){
 let first=Math.round(start*data.sampleRate),end=Math.round((start+dur)*data.sampleRate),sum=0,count=0
 if(end>x.length)throw Error('truncated')
 for(let k=first;k<end;k+=7){sum+=x[k]*x[k];count++}
 if(!(sum/count>.00015&&sum/count<.085))throw Error('level')
 }
 soundCache.set(n,data);if(soundCache.size>2)soundCache.delete(soundCache.keys().next().value)
 return data
}
async function dispatchRadio(){
 if(!calls.length||decoding||performance.now()<talk||!rate&&!calls[0].preview)return
 calls.sort((a,b)=>(b.priority||0)-(a.priority||0)||Number(b.channel===channelLock)-Number(a.channel===channelLock))
 let entry=calls.shift(),epoch=audioEpoch,mark=status=>{if(entry.record)entry.record.state=status}
 if(!stillCurrent(entry)){mark('cancelled');return}
 const [v,f,line,start,dur,n]=radioBank[entry.id]
 let data
 if(audioOn&&P.speech>0){
 decoding=true;try{data=await readBank(n)}catch{staleBanks.add(n);toast('Some voices could not load')}finally{decoding=false}
 }
 if(epoch!==audioEpoch&&calls[0]?.preview){dispatchRadio();return}
 if(epoch!==audioEpoch||!rate&&!entry.preview||!stillCurrent(entry)){mark('cancelled');return}
 let mode=2,dry=mode===0,show=speakers[v]+' / '+line
 channelLock=f;talk=performance.now()+(dur+.24)*1000;lastClip=entry.id
 if(entry.preview){workshopUntil=talk;solo=mode!==2}
 if(entry.record)entry.record.aired=S.t
 mark(data?'played':'captioned')
 if(P.subs||staleBanks.has(n)){caption(speakers[v],line);clearTimeout(captionTimer);captionTimer=setTimeout(()=>caption(),1000*(dur+.15))}
 if(!audioOn||!data||P.speech===0)return
 let at=A.currentTime+.045,src=A.createBufferSource(),g=A.createGain(),pf=A.createStereoPanner(),p=A.createBiquadFilter()
 let person=S.people.find(p=>p.name===speakers[v]),distance=person?Math.hypot(person.xyz[0]-cam.position.x,person.xyz[2]-cam.position.z):99
 let local=mode===2&&person&&cam===persp&&distance<6
 pf.pan.value=dry?0:local?clamp((person.xyz[0]-cam.position.x)*.18,-.65,.65):(f-1.5)*.061
 p.type='lowpass';p.Q.value=.37;p.frequency.value=dry?19000:local?14000:6200
 g.gain.value=P.speech/(dry?53:47)
 src.buffer=data;src.connect(p).connect(g).connect(pf).connect(speechBus);if(local)pf.connect(send)
 if(P.listen===5&&!dry&&!entry.preview&&f===2){let delay=A.createDelay(),echo=A.createGain();delay.delayTime.value=.128;echo.gain.value=.117;pf.connect(delay).connect(echo).connect(speechBus)}
 src.start(at,start,dur);voiceSource=src
 if(P.squelch&&!dry&&!local){let n=A.createBufferSource(),v=A.createGain();n.buffer=noise;n.loop=true;v.gain.value=.00017*P.squelch*P.speech/100;n.connect(v).connect(speechBus);n.start(at);n.stop(at+dur);src.onended=()=>{try{n.stop()}catch{}}}
}
function soundscape(t,a,b){
 if(!rate)return
 let pulse=Math.floor(S.t*2),realm=S.current.realm,life=P.life/100,mech=P.engine/100,radioOn=performance.now()<talk
 if(pulse===lastPulse)return
 lastPulse=pulse
 const call=(freq,len,gain,x,z,type='sine',end=freq,delay=0)=>{
 let l=Math.hypot(x-a,z-b),atten=1/(1+l*.14),occluded=(a>2&&b< -3&&z>0||a<0&&z>4&&b<1)
 let pan=clamp(((x-a)*cos(angle)-(z-b)*sin(angle))/Math.max(6,l),-.89,.89)
 soundFX(freq,len,gain*atten*(occluded?.52:1)*(radioOn?.58:1),type,delay+l/340,end,pan)
 }
 if(S.iris>.05||foreign){
 let av=(foreign?1:S.iris)*life
 if(pulse%4===0){
 let f=[1568,743,659,580,63][realm]
 call(f,2.8,.15*av,-13,7,realm===3?'noise':'sine',realm===1?1455:f*.993)
 if(realm===2)call(988,3.2,.12*av,-13,7,'sine',987,.145)
 if(realm===0)call(2349,2,.087*av,-13,7,'sine',2335,.5)
 }}
 if(S.phase===1&&pulse%3===0){call(78,.56,.29*mech,-13,-4,'triangle',40);call(2300,.19,.32*mech,-13,-4,'noise')}
 if(S.phase===6&&pulse%2===0)call(3600,.72,.24*mech,1,2,'noise')
 if(S.docks.some(q=>q.stage===9)&&pulse%3===0)call(243,.47,.12*mech,11,2,'triangle',393)
 if(crateSound)call(329,1.2,.09*life,12,2)
 if(pulse%8===0)call(116,.57,.18*life,16,-3,'noise')
 if(pulse%13===0&&!S.wild)call(815,.42,.15*life,-8,-6,'triangle',425)
 if(pulse%7===0&&S.wet>.15)call(1230,.41,.1*life,3,4,'sine',406)
 for(let p of S.people.slice(0,20)){
 let [x,y,z]=p.xyz
 if(Math.hypot(x-a,z-b)>6.5)continue
 if(p.gesture)call(p.r===2?1674:844,.12,.064*life,x,z,p.r===2?'sine':'noise',p.r===2?1802:833)
 if(p.moving&&!anchor)call(y>1?358:715,.16,.15*life,x,z,'noise')
 }
 if(P.after&&S.spin>.22&&pulse%6===0&&!radioOn){let f=[110,146.83,164.81,220,293.66][(Math.floor(pulse/6)+realm)%5];call(f,5,P.after*.114*life,a,b);call(f*1.501,5,P.after*.058*life,a+4,b)}
 for(let c of S.cars)if(c.mode){
 let [x,z]=parkPose(S.cars.indexOf(c),c)
 if(c.v>.8)call(55+c.v*7,.84,.057*mech,x,z,'triangle',53+c.v*6)
 if(c.mode===2&&pulse%4===0)call(c.urgent?957:460,.24,.124*mech,x,z,c.urgent?'sine':'noise')
 }
}

// A separate near field lets the window and the rack survive the clip at the aperture.
const cabin=new T.Scene(),cabCam=new T.OrthographicCamera(-1,1,1,-1,.01,8),compartment=group(cabin),rider=group(compartment),cabinLight=new T.HemisphereLight(0xfbf2df,0x536375,2.5),lamp=new T.DirectionalLight(0xffe4b9,1.33)
lamp.position.set(3,6,5);cabin.add(cabinLight,lamp);cabCam.position.z=4
for(let j of [-1,1]){
 box(compartment,0x222936,j*.988,0,0,.13,2.34,.35)
 box(compartment,0x4b5452,j*.938,0,.21,.047,2.1,.12)
 box(compartment,0x1e292d,j*.903,0,.19,.026,2,.14)
 box(compartment,0x263239,0,j*.965,0,2.14,.28,.37)
 box(compartment,steel,0,j*.814,.21,1.86,.073,.1)
 box(compartment,0x0c171c,0,j*.77,.15,1.87,.034,.07)
 for(let y of [-.67,.67]){box(compartment,ink,j*.905,y,.13,.06,.11,.12);box(compartment,brass,j*.938,y,.29,.016,.046,.016)}
}
box(compartment,0x645245,0,-.901,.43,2,.086,.6)
box(compartment,0xb98f52,0,-.862,.75,2,.029,.04)
box(compartment,0x3a3f40,0,.857,.22,2.1,.041,.52)
glow(compartment,0xffe5ac,-.24,.821,.36,1.17,.019,.06)
for(let j=0;j<3;j++){
 let x=.16+.31*j
 box(compartment,[0x69453a,0x316369,0xa25638][j],x,1,.23,.294,.23,.21)
 for(let k of [-1,1])box(compartment,ink,x+k*.094,1,.34,.034,.22,.03)
}
box(compartment,0x405059,0,.924,.43,1.94,.031,.036)
for(let x of [-.75,-.12,.75])box(compartment,steel,x,.945,.39,.031,.23,.1)
for(let j of [-1,1])box(compartment,ink,-.531+j*.075,-.81,.52,.018,.102,.063)
box(compartment,0xc76b37,-.531,-.75,.57,.18,.186,.14);box(compartment,ink,-.531,-.655,.57,.2,.032,.16);box(compartment,cream,-.531,-.74,.648,.16,.05,.01)
box(compartment,0x31555d,.983,-.72,.88,.22,1.21,.56);box(compartment,0x608083,.947,-.104,.88,.17,.11,.55)
box(rider,0xab512c,.823,-.677,.93,.265,.59,.29)
box(rider,0xd0945b,.822,-.259,.9,.18,.272,.25)
box(rider,0x322832,.86,-.161,1,.19,.19,.24)
box(rider,0x312831,.909,-.268,1,.129,.265,.24)
box(rider,0xe7bf60,.825,-.427,1,.229,.112,.21)
box(rider,0x412e28,.738,-.226,1,.038,.028,.12)
box(rider,0xb58559,.741,-.301,.99,.063,.047,.1)
box(rider,cream,.711,-.639,1.01,.176,.24,.061,-.3)
box(rider,0x3e5b64,.711,-.611,1.06,.134,.03,.021,-.3)
box(rider,0xdd996c,.75,-.747,1.11,.11,.132,.086)
bake(compartment)
function drawCabin(){
 let light=foreign?distant.intensity*.87:hemi.intensity
 cabinLight.intensity=light+.45;lamp.intensity=.66+.57*S.circuits[0]
 rider.position.y=P.reduce?0:.008*sin(S.t*2)+.009*sin(S.t*7)*S.vel
 compartment.position.y=P.reduce?0:clamp(S.current.physics?.[1]?.roll||0,-.011,.011)
 let ar=W/H
 rider.scale.x=clamp(1.62/ar,.9,1.13);rider.position.x=.824*(1-rider.scale.x)
 R.autoClear=false;R.clearDepth();R.render(cabin,cabCam);R.autoClear=true
}
const gateLamp=new T.PointLight(0xffe2b3,0,8),motorLamp=new T.PointLight(0xffedbe,0,6)
world.add(gateLamp,motorLamp)
const toolBench=group()
box(toolBench,brass,-5, .86,-2.74,3.54,.13,.67)
for(let x of [-6.46,-3.54])box(toolBench,steel,x,.44,-2.74,.15,.88,.44)
for(let i=0;i<9;i++){let x=-17.1+3.02*i;for(let j of [-1,1])box(toolBench,cream,x+j*1.38,.068,-10.71,.052,.051,1.62);box(toolBench,amber,x,.068,-11.47,1.3,.052,.08)}
bake(toolBench)
const carsInTow=autos.map((g,i)=>{
 let rack=group(g,-1.18,.2,0)
 if([2,3,5].includes(i)){
 box(rack,steel,-.29,.16,0,.6,.08,.14)
 box(rack,ink,-.99,.17,0,1.19,.17,.93);for(let s of [-1,1])box(rack,ink,-1.22,.08,s*.52,.36,.39,.19)
 if(i===3)crate(rack,-.96,.29,0,brass,.67)
 else {box(rack,i===2?0x628398:rust,-1,.66,0,1.18,.79,.86);for(let x of [-1.42,-.56])box(rack,steel,x,.65,0,.112,.82,.93)}
 }
 return bake(rack)
})
function localView(){
 let t=S.t,q=S.current,shade=clamp(.6-sin((S.min-360)*PI/720)*2)
 let dock=S.docks.find(d=>d.stage===8)
 gateLamp.position.set(dock?13.42:4.7,2.51,dock?yardZ(dock.b)-1.04:-1.73)
 gateLamp.intensity=(shade*17+(dock?8:0))*S.circuits[2]
 let lead=fleet[S.u][S.out?2:0]
 motorLamp.position.copy(lead.position);motorLamp.position.y=1.38;motorLamp.position.x+=S.out?-2.28:2.28;motorLamp.intensity=lead.visible&&lead.position.x>gate?(shade+.1)*23:0
 for(let [x,z,angle,at] of S.tyres)if(t-at<11)for(let j of [-1,1])mote(0x505e63,x+.44*j*sin(angle),.111,z+.44*j*cos(angle),.29,.021,.17)
 for(let n=0;n<264;n+=2){
 let [temp,ice,dust,spore,volt]=S.patches[n]
 if(Math.max(ice,dust,spore,volt)<.14)continue
 let x=-19.7+n%22*1.82,z=-10+(n/22|0)*1.89
 if(ice>.26)mote(0xe5f4fa,x,.122,z,.47*ice,.025,.36*ice)
 if(spore>.21)mote(0x99d890,x,.135,z,.36*spore,.062,.27*spore)
 if(dust>.21)mote(0xc79462,x,.133,z,.51*dust,.04,.22*dust)
 if(volt>.25)mote(0xd4bdff,x,.16+Math.abs(sin(t*3+n))*.26,z,.053,.13,.06)
 }
 for(let i=0;i<S.cars.length;i++){
 let g=autos[i],c=S.cars[i],rack=carsInTow[i]
 rack.rotation.y=-c.angle;rack.visible=!!c.mode&&(i!==3||!!c.haul)
 if(!c.mode)continue
 let {x,z}=g.position,a=g.rotation.y
 if(Math.abs(c.angle)>.15&&t%1<.5)mote(amber,x+cos(a)-.55*Math.sign(c.angle)*sin(a),.79,z-sin(a)-.55*Math.sign(c.angle)*cos(a),.17,.099,.17)
 if(c.haul&&i===1)mote(brass,x+1.32*cos(a),.56,z-1.32*sin(a),.62,.61,.59)
 if(c.mode===2){
 let progress=c.stowing?c.hose:c.connection
 let x1=x+.54*progress,z1=z-.81*progress
 mote(rust,x1,.65,z1,.36,.48,.28);mote(cream,x1,1.03,z1,.32,.27,.29);mote(amber,x1,1.21,z1,.36,.13,.34)
 }
 }
 if(S.heatLog)for(let k=0;k<3;k++)mote(white,-12.86+.18*k,1.23,-2.86,.043,.27,.04,.36)
 if(S.sensors.pressure>.15)repeat(17,k=>{let f=(t*.71+k*.72)%1;mote(cream,-13+f*8,.29+f*S.sensors.pressure*1.16,6.82+sin(k)*1.25,.19,.029,.12,f*4)})
}

// ---- The interface
const canvas=$('screen'),keys=new Set
let foot=false,resetting=false,storage=true,rate=1,inspecting=null
function confine(){
 let x=clamp(free.x,-19,19),z=clamp(free.z,-10.6,11)
 for(let [l,r,n,s] of [[-17.4,-10,-8.4,-2.45],[-7,.74,-7.5,-2.46],[2,17.5,-7,-2.15],[-16,-12,1,12],[-1,3.7,.52,3.83]]){
 if(x>l&&x<r&&z>n&&z<s){let nearest=Math.min(x-l,r-x,z-n,s-z);if(nearest===x-l)x=l;else if(nearest===r-x)x=r;else z=nearest===z-n?n:s}
 }
 free.set(x,1.42+(z>-.73&&z<.58&&x>2?.46:0),z)
}
const storeKey='mind-the-rift.30',cameraNames=['Isometric','Ring threshold','Observation deck','Dispatch tower','Train chase','Wash shed','Shunter cab','Customs hall','Drone','Free camera','Ride through','Behind glass','Inspection pit','Crane hook','Checkpoint','Far platform'],presets=['Dawn first opening','Cross-realm rush','Golden hour brass','Surge and storm','Midnight violet ring','Open observation day','Glacier bleed winter','The night shift','A day at Mind the Rift','Surprise me','The 06:12 from Boreal','Two suns at midnight','Last bus home','Thirty minutes of rain','The silent arrival','Aurum watch']
let S=new Terminal(),P={engine:88,weatherGain:82,life:72,speech:76,after:0,raw:false,dither:false,extended:true,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,subs:true,dof:false,cuts:true,dark:false,volume:67,listen:0,channel:0,preset:8}
function revive(o){let n=new Terminal();for(let k of Object.keys(o))if(k!=='call'&&!['__proto__','prototype','constructor'].includes(k)&&typeof n[k]!=='function'&&!(k in Terminal.prototype))n[k]=o[k]
 if(!n.owner&&n.docks.some(q=>q.id===n.current.id))n.current=n.docks.find(q=>q.id===n.current.id)
 n.call=radio;return n}
const whole=data=>data&&data.version===3&&data.cars?.length===12&&data.people?.length===64&&data.realms?.length===5&&data.surface?.length===36&&Number.isFinite(data.t)&&data.current?.realm<=4
try{let v=localStorage.getItem(storeKey);if(v){let data=JSON.parse(v);if(!whole(data.sim))throw Error();S=revive(data.sim);Object.assign(P,data.pref)}}catch{storage=false}
P.after=+P.after||0;if(P.channel>4)P.channel=0
P.dof=P.dither=false;S.call=radio
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(()=>JSON.stringify({sim:S,pref:P,time:Date.now()})));if(told)LW.saved(S.day,S.min)}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),4500)

const plain=s=>String(s).replaceAll(' · ',', ').replaceAll(' → ',': ')
const click=(id,f)=>$(id).onclick=f,change=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s},press=(id,v)=>$(id).setAttribute('aria-pressed',!!v),check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,n)=>{if(+$(id).value!==n)$(id).value=n}
function opts(id,a,n){$(id).replaceChildren(...a.map((v,j)=>new Option(v,j)));$(id).value=n}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const callLine=(who,what,at)=>LW.call(who,plain(what).replace(/\bi\b/g,'I'),at)
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
const showing=i=>!$('p'+i).hidden
const pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})
function toast(s){$('note').textContent=plain(s)}
function caption(who,what){const e=$('caption');e.hidden=!who;if(who)e.replaceChildren(...callLine(who,what).childNodes)}

// ---- Cameras
function selectCam(i){riding=null;foot=false;anchor=null;viewRealm=-1;cutLock=false;camID=i;cut=S.t+22;resetView();if(+$('camera').value!==i)$('camera').value=i}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){
 if(foot||foreign||camID===10)return false
 if(camID===8){const a=angle,z=zoom;selectCam(0);angle=a;zoom=z;return true}
 if(cam===ortho||camID===9)return true
 const d=cam.getWorldDirection(V()),at=cam.position.clone(),z=clamp(63/cam.fov,.45,4.5);selectCam(9);free.copy(at);angle=Math.atan2(-d.x,-d.z);tilt=.486-Math.atan(d.y/Math.hypot(d.x,d.z));zoom=z;return true
}
function followGroup(g){selectCam(0);anchor=g;cutLock=true}
const zoomBy=f=>{zoom=clamp(zoom*f,.45,4.5);cut=S.t+24}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>cam===ortho,wake:()=>{cut=S.t+20},
 turn:(x,y)=>{const k=cam===ortho||anchor?1:-.6;angle-=x*.007*k;tilt=clamp(tilt+y*.006*k,cam===ortho?.09:-.72,1.42)},
 move:(x,y)=>{
  if(camID===9){const k=.045/zoom,u=y*k,v=-x*k,b=tilt-.486;free.x=clamp(free.x+v*cos(angle)-u*sin(angle),-60,60);free.z=clamp(free.z-v*sin(angle)-u*cos(angle),-60,60);free.y=clamp(free.y-u*Math.tan(clamp(b,-1,1)),.6,50);return}
  const [a,b]=slide(angle,tilt,(ortho.right-ortho.left)/W,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,62)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>selectCam(0)}))

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(c1),Math.round(d))}}
const hex=c=>'#'+c.toString(16).padStart(6,'0'),shade=(c,k)=>'#'+C(c).lerp(C(k<0?0x142236:0xffffff),Math.abs(k)).getHexString(T.SRGBColorSpace)
// The ring from the track: twelve blades, the light behind them, and the charge below.
function ringView(){
 const w=270,h=150,r=pen('ringArt',w,h),hue=hues[S.u],far=hex(farColors[S.current.realm]),cx=135,cy=68,q=3
 r(0,0,w,h,'#142236');for(let i=0;i<46;i++)r((i*71)%w,(i*37)%118,1,1,i%5?'#33506a':'#8fa9c0')
 const tones=[shade(hue,-.55),shade(hue,-.25),hex(hue),shade(hue,.45)]
 for(let y=-60;y<60;y+=q)for(let x=-60;x<60;x+=q){
  const X=x+1.5,Y=y+1.5,d=Math.hypot(X,Y);if(d>60)continue;const a=(Math.atan2(Y,X)+PI*2)%(PI*2);let c
  if(d>47)c=Math.floor((a+S.turn)/(PI*2)*24)%2?(d>56?'#596673':'#76818b'):(d>56?'#394853':'#475661')
  else if(d>43)c=S.spin>.08?tones[(Math.floor((a-S.turn2)*8/PI)&3)]:'#293545'
  else{const k=Math.floor(a/(PI/6)),o=S.irisParts[k];if(d>43*o+1)c=(a%(PI/6))<.09?'#202b36':k%2?'#aebcc5':'#929ea6';else c=d<14&&S.iris>.9?far:tones[clamp(Math.floor(2+2.1*sin(d*.22-S.t*2.4+a*3)),0,3)]}
  r(cx+x,cy+y,q,q,c)
 }
 const near=S.phase>=3&&S.phase<=12?1-Math.abs(S.pos+14)/9:0
 if(near>0&&S.iris>.5){const s=.5+near*.5,b=[0xd2edf2,0x52704a,0xcc8536,0xcf4824,0x3a3566,0xf5deb1,0xf6ba35][S.u];r(cx-20*s,cy+34-52*s,40*s,50*s,'#1a2432');r(cx-18*s,cy+36-52*s,36*s,46*s,hex(b));r(cx-13*s,cy+42-52*s,26*s,15*s,'#255063');r(cx-14*s,cy+30-10*s,6*s,5*s,'#fff9df');r(cx+8*s,cy+30-10*s,6*s,5*s,'#fff9df')}
 r(cx-74,cy+44,34,16,'#475661');r(cx+40,cy+44,34,16,'#475661');r(cx-74,cy+44,34,3,'#aebcc5');r(cx+40,cy+44,34,3,'#aebcc5')
 for(let i=0;i<20;i++)r(16+i*12,137,10,7,i<S.charge/5?hex(hue):'#2c3c55')
}
// The yard from above: rails, road, trains, trucks and everyone on foot.
function yardView(){
 const w=270,h=136,r=pen('yard',w,h),X=x=>146+x*6.1,Z=z=>74+z*5
 r(0,0,w,h,'#142236');r(X(-19),Z(-11.4),X(19.6)-X(-19),Z(11.2)-Z(-11.4),'#22314a')
 for(let i=1;i<road.length;i++){const [a,b]=road[i-1],[c,d]=road[i];r(Math.min(X(a),X(c))-3,Math.min(Z(b),Z(d))-3,Math.abs(X(a)-X(c))+6,Math.abs(Z(b)-Z(d))+6,'#3c4d66')}
 r(X(2.4),Z(-6.6),X(17.2)-X(2.4),Z(-2.6)-Z(-6.6),'#52607a');r(X(2.4),Z(-6.6),X(17.2)-X(2.4),3,'#7787a2')
 for(let b=1;b<4;b++)for(let s=-22;s<20.4;s+=.32){const [x,z]=rail(s,b,0);r(X(x),Z(z)-1,2,2,b===S.bay&&S.owner?'#e6edf4':'#8b99ab')}
 r(X(-1),Z(.3),X(3.8)-X(-1),Z(3.9)-Z(.3),S.phase===6?'#45cfe6':'#3f6f86')
 const train=(q,u)=>q.physics?.forEach(c=>{const [x,z]=atRail(c.x,q.b,u);if(x>-14&&x<21)r(X(x)-9,Z(z)-4,18,8,hex(hues[u]))})
 S.docks.forEach(q=>train(q,q.u));if(S.phase>=3&&S.phase<=12)train(S.current,S.u)
 {const [x,z]=path(S.shunt);r(X(x)-6,Z(z)-4,12,8,'#ff8628')}
 r(X(-14)-3,Z(7)-22,6,44,'#929ea6');r(X(-14)-1,Z(7)-20,2,40,S.iris>.02?hex(hues[S.u]):'#394853')
 S.cars.forEach((c,i)=>{const [x,z]=parkPose(i,c);r(X(x)-3,Z(z)-3,6,5,c.mode?'#ffc84d':'#8a7440')})
 for(const p of S.people)if(p.xyz[1]<1.5&&Math.abs(p.xyz[0])<20)r(X(p.xyz[0]),Z(p.xyz[2]),2,2,'#fffcdd')
}

// ---- What the panel says
const windKt=()=>(S.w===7?27:S.w===6?21:7)+2*sin(S.t*.21)
const doing=()=>!S.owner?'Waiting for a train':S.lock&&!S.passing?'On hold':stages[S.phase]
const trainsNow=()=>[...(S.owner?[S.current]:[]),...S.docks.filter(q=>q!==S.current),...S.lines].slice(0,7)
const obstructions={scanner:'Scanner out',fitter:'Fitter late',stairs:'Stairs blocked',relief:'Relief late',door:'Platform door stuck'}
function hud(){
 const u=S.u,q=S.current,trouble=S.cases[0]
 text('clock',clock(S.min));text('train',S.owner?units[u]:'Next: '+(S.lines[0]?units[S.lines[0].u]:'to come'));text('ring',Math.round(S.charge)+'%, '+(S.iris>.98?'open':S.iris<.02?'shut':'moving'))
 text('ticker',trouble?events[trouble.i]:S.owner?doing()+(S.phase>=3&&S.phase<=12?', platform '+S.bay:''):doing())
 pickAt('season',S.season);pickAt('weather',S.w)
 if(showing(0))LW.sky({min:S.min,air:S.w===8?'Snow on the rails':S.wet>.3?'Wet rails':'Dry rails',from:S.wind,kt:windKt()})
 if(showing(1)){check('evolve',S.auto);check('clockrun',S.dayRuns);check('extended',P.extended);check('cuts',P.cuts);const open=S.cases.find(c=>!c.choice);$('fix').hidden=!open;if(open)text('fix',actions3[open.i][0]);LW.event(trouble&&events[trouble.i])}
 if(showing(2)){const all=trainsNow(),box=$('trains');while(box.children.length<all.length){const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';const i=box.children.length;e.onclick=()=>{const t=trainsNow()[i];if(!t)return;const g=fleet[t.u][0];if(g.visible&&g.position.x>-14){followGroup(g);toast('Following '+units[t.u])}else toast(units[t.u]+' is not here yet')};box.append(e)}
  while(box.children.length>all.length)box.lastChild.remove()
  all.forEach((t,i)=>{const e=box.children[i],due=Math.max(0,t.due-S.t);[units[t.u],t===q&&S.owner?doing():S.docks.includes(t)?stages[t.stage]:S.realms[t.realm].name,t.actual!=null?clock(t.actual):clock((S.min+due)%1440)].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})})
  text('berthed',3-S.docks.length+(S.docks.length===2?' platform free':' platforms free'));pickAt('destination',S.queue+1)}
 if(showing(3)){ringView();text('ringNow',S.held?'Held shut':doing());check('held',S.held);pressAll('power',[.6,1,1.5].indexOf(S.load));fill('ringRows',[row('Charge',Math.round(S.charge)+'%'),row('Spin',Math.round(S.spin*100)+'%'),row('Leads to',S.realms[q.realm].name),row('Through so far',S.count+(S.count===1?' train':' trains'))])}
 if(showing(4)){yardView();text('roadNow',S.roadBusy?'Truck on the crossing':S.passing?'Crossing shut':'Crossing clear');pressAll('berth',S.manualBay);fill('yardRows',[...[1,2,3].map(b=>{const d=S.docks.find(d=>d.b===b);return row('Platform '+b,d?units[d.u]+', '+stages[d.stage].toLowerCase():S.owner&&S.bay===b&&S.passing?units[u]+' arriving':'Free')}),row('Coolant',Math.round(S.coolant)+'%'),row('Wash water',Math.round(S.foam)+'%')])}
 if(showing(5)){S.realms.forEach((r,i)=>{const e=$('realms').children[i];[r.name,weather[r.sky],clock((S.min+r.offset+1440)%1440)].forEach((v,k)=>{if(e.children[k].textContent!==v)e.children[k].textContent=v})});pressAll('realms',foreign&&camID===15?viewRealm:-1);const r=S.realms[camID===15&&viewRealm>=0?viewRealm:q.realm];text('farName',r.name);fill('farRows',[row('Looked after by',r.chief),row('Track',plain(r.track)),row('Waiting there',r.waiting),row('Ring',S.iris>.8&&q.realm===S.realms.indexOf(r)?'Open to here':'Closed')]);$('homeView').disabled=!foreign}
 if(showing(6)){const p=S.people[+$('person').value||0];fill('personRows',[row('Doing',plain(p.task)),row('Job',crew[p.r]),row('Carrying',p.tool),row('Walked today',p.dist.toFixed(0)+' m'),row('Stops made',p.visits)]);for(const k in obstructions)check('block_'+k,S.overrides[k]);check('sand',S.sand);check('empty',S.empty);if(document.activeElement!==$('grade'))$('grade').value=S.grade;text('gradeNow',S.grade?Math.abs(S.grade)+'‰ '+(S.grade>0?'up':'down'):'Level')}
 if(showing(7)){fill('feed',S.transcript.slice(0,14).map(t=>{const [a,...b]=t.slice(6).split(' · ');return callLine(a,b.join(' '),t.slice(0,5))}))}
 if(showing(8)){press('pixel',!P.raw);press('raw',P.raw);check('gentle',P.reduce)}
 if(showing(9)){fill('history',S.log.slice(0,16).map(t=>callLine(t.slice(0,5),t.slice(5).trim())));fill('stories',S.discover.length?S.discover.slice(-14).reverse().map(i=>row(events[i],traces[i])):[row('Nothing yet','Try an event')]);text('found',S.discover.length+' of 24')}
 if(inspecting)cardText()
}
function cardText(){const m=objects.get(inspecting);text('cardName',m.name().replace(' · ',', '));text('cardText',plain(m.why()).replace(/, ([A-Z])(?=[a-z])/g,(x,a)=>', '+a.toLowerCase()))}
function hideCard(){inspecting=null;$('card').hidden=true}

// ---- Controls
// Pausing drops calls that would arrive late
function setRate(v,off){rate=off?0:v;if(off)clearCalls()}
function requestRing(){
 S.held=false
 if(S.passing)toast('A train is going through now')
 else if(S.phase===0){S.charge=100;S.holdUntil=0;S.age=3;toast(S.owner?'The probe is checking the way':'No train is waiting yet')}
 else if(S.phase===10){S.charge=100;toast('Power is ready for the way out')}
 else{S.scout=S.t+5;S.note('Probe-3 asked for a survey');radio(1);toast('Probe-3 is on its way')}
 hud()
}
function scene(i){
 clearCalls();if(i===9)i=[0,1,2,3,4,5,6,7,8,10,11,12,13,14,15][Math.floor(Math.random()*15)]
 let [min,w,s,u,e]=[[373,5,0,0],[670,0,1,5],[1050,0,2,2],[1017,6,0,3,0],[25,1,3,4,9],[836,0,1,1,6],[525,8,3,0,1],[1360,3,2,5],[493,1,2,0],null,[372,5,3,0],[1431,0,1,2,18],[1340,3,2,5,17],[1132,4,0,0],[98,5,3,4,9],[1004,1,2,6,7]][i]
 const was=S;S=new Terminal(981+i*17);S.log=[];S.seen=[];S.climate=[.01,.13,.51,.46,.71,.5,.84,.14,.38][w]
 Object.assign(S,{min,season:s,u,auto:was.auto,dayRuns:was.dayRuns,quick:i===1,dirty:[100,100,32,95,45,12,0][u],call:radio})
 S.current.u=u;S.current.realm=u%5;S.current.b=S.berth=[2,1,3,1,3,2,3][u];S.current.actual=min;S.current.plan=min;S.coat.fill(S.dirty);S.lines=[];S.fill()
 if(i===10){S.current.tag='Red scarf';Object.assign(S,{phase:0,age:0,iris:0,spin:.08,charge:31,pos:-16,vel:0,bleed:0,holdUntil:26});S.current.actual=null;S.current.plan=min+23}
 if(i===13)S.nextWeather=1800
 if(!S.seen.includes(u))S.seen.push(u)
 S.current.frozen=u===0;S.current.physics=trainState(S,S.current);S.irisParts.fill(S.iris);S.spin2=S.spin
 if(i===10){w=3;S.winter={};S.load=.94;S.note('Tavi, trolley caught on the boarding step')}
 S.eta=S.min;S.change(w);S.nextWeather=Math.max(S.nextWeather,S.t+200);S.wet=[3,4,6].includes(w)?1:0;S.note(presets[i]);if(e!==undefined)S.event(e);P.preset=i
 hideCard();selectCam(i===10?2:0);LW.go(1);radio(S.phase);toast(presets[i]);hud()
}
opts('camera',cameraNames,0);opts('preset',presets,0);opts('event',events,0);opts('weather',weather,S.w);opts('season',seasons,S.season)
opts('destination',['By the timetable',...origins.slice(0,5).map((o,i)=>o+', '+units[i]),'Aurum mystery train'],0)
opts('person',S.people.map(p=>p.name+', '+crew[p.r].toLowerCase()),1);opts('listen',listeners,P.listen);opts('channel',['All','Ring','Yard','Customs','Weather'],P.channel)
change('camera',selectCam);change('weather',i=>{S.change(i);S.nextWeather=S.t+150});change('season',i=>S.season=i)
$('hour').oninput=e=>{const v=+e.target.value;S.eta=(S.eta+1440+v-S.min)%1440;S.min=v;hud()}
click('turnWind',()=>{S.windAim=(S.windAim+90)%360;toast('The wind is turning');hud()})
click('setScene',()=>scene(+$('preset').value));click('trigger',()=>{const i=+$('event').value;toast(S.event(i)?events[i]:'The station is still busy with the last one');hud()})
click('fix',()=>{const c=S.cases.find(c=>!c.choice);if(c)toast(actions3[c.i][0]);dispatchAlternative(S);hud()})
for(const [id,f] of Object.entries({evolve:v=>{S.auto=v;S.nextWeather=S.t+60},clockrun:v=>S.dayRuns=v,extended:v=>P.extended=v,cuts:v=>P.cuts=v,held:v=>{S.held=v;S.note(v?'Ring held shut':'Ring released')},gentle:v=>P.reduce=v,subs:v=>{P.subs=v;if(!v)caption()},sand:v=>S.sand=v,empty:v=>S.empty=v}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=P.subs
for(const k in obstructions)$('block_'+k).onchange=e=>{S.overrides[k]=e.target.checked;S.note(obstructions[k]+(e.target.checked?'':', sorted out'));hud()}
$('grade').oninput=e=>{S.grade=+e.target.value;hud()}
change('destination',i=>{const at=i===6?6:i-1;S.queue=at;S.note(i?'Next: '+units[at]:'Back to the timetable');toast(i?units[at]+' comes next':'Back to the timetable')})
click('ride',()=>{selectCam(10);toast('Riding '+units[S.u]+'. Press 0 to get off.')});click('chase',()=>{selectCam(4)})
click('openRing',requestRing);click('flip',()=>{S.flip();toast('The trains now come in the other order')})
;[...$('power').children].forEach((e,i)=>e.onclick=()=>{S.load=[.6,1,1.5][i];hud()});[...$('berth').children].forEach((e,i)=>e.onclick=()=>{S.manualBay=i;toast(!i?'The station picks the platform':S.docks.some(d=>d.b===i)?'Platform '+i+' is full. The next free one is used.':'The next train goes to platform '+i);hud()})
click('washNext',()=>{S.extra=1;if(S.phase===4)S.age=3;S.job(0,true);S.note('Extra wash and track sweep booked');toast('Extra wash booked')});click('coolantIn',()=>{S.job(2,true);S.note('Coolant tanker called');toast('The coolant tanker is on its way')})
$('realms').replaceChildren(...S.realms.map((r,i)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span><time></time>';e.onclick=()=>{selectCam(15);viewRealm=i;toast('Far platform, '+r.name)};return e}));click('homeView',()=>selectCam(0))
change('person',()=>hud());click('follow',()=>followGroup(people[+$('person').value]));click('walk',()=>{selectCam(9);foot=true;free.set(4,1.42,9.23);toast('Drag to look, W A S D to walk, 0 to stop')})
change('listen',i=>P.listen=i);change('channel',i=>{P.channel=i;clearCalls();radio(S.phase);hud()})
for(const [id,k] of [['vol','volume'],['mix-engine','engine'],['mix-weather','weatherGain'],['mix-life','life'],['mix-speech','speech']])LW.slider(id,()=>P[k]/100,v=>P[k]=v*100)
LW.slider('mix-music',()=>P.after,v=>P.after=v);LW.speakersMenu()
click('left',()=>{if(cam!==ortho)selectCam(0);angle+=PI/4});click('right',()=>{if(cam!==ortho)selectCam(0);angle-=PI/4})
click('pixel',()=>{P.raw=false;size();hud()});click('raw',()=>{P.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',hideCard);click('cardGo',()=>{const g=inspecting;hideCard();followGroup(g)})
click('sound',async()=>{try{if(!A)initAudio();await A.resume();audioOn=!audioOn;clearCalls();if(audioOn){mixAudio();radio(S.phase)}else master.gain.setTargetAtTime(0,A.currentTime,.04)}catch{toast('Sound could not start in this browser')}LW.sound(audioOn)})
document.documentElement.classList.toggle('dark',!!P.dark);click('theme',()=>{P.dark=document.documentElement.classList.toggle('dark');LW.theme(P.dark)})
click('shot',()=>{draw();const a=document.createElement('a');a.download='Mind-the-Rift-'+clock(S.min).replace(':','')+'.png';a.href=artPhoto(canvas);a.click()})
click('save',()=>save(true));LW.fresh('station',()=>{resetting=true;localStorage.removeItem(storeKey)})
LW.files({name:'Mind-the-Rift',place:'station',day:()=>S.day,data:()=>JSON.stringify({sim:S,pref:P}),
 check:d=>{if(!whole(d.sim))return false;const base=new Terminal();return Object.keys(base).every(k=>k==='call'||!(k in d.sim)||typeof base[k]===typeof d.sim[k])},
 take:d=>{clearCalls();S=revive(d.sim);selectCam(0);save();hud();text('saveNote','Opened. Day '+S.day+', '+clock(S.min)+'.')}})
function theater(on){
 cinema=on;cutLock=false;document.body.classList.toggle('cine',on);cut=S.t+6
 if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0)}
}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map;let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=Math.abs(dx)+Math.abs(dy);cut=S.t+20;if(pointers.size>1||moved<4)return
 freeHere()
 const k=cam===ortho||anchor?1:-.6;angle-=dx*.007*k;tilt=clamp(tilt+dy*.006*k,cam===ortho?.09:-.72,1.42)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved>5||foreign)return
 const r=canvas.getBoundingClientRect(),pt=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),ray=new T.Raycaster();ray.setFromCamera(pt,cam)
 for(const h of ray.intersectObjects([...objects.keys()].filter(o=>o.visible))){let g=h.object;while(g&&!objects.has(g))g=g.parent;if(g?.visible&&!animals.includes(g)){inspecting=g;$('card').hidden=false;cardText();return}}
 if(ray.intersectObject(sock,true).length)$('turnWind').click()
 else if(ray.intersectObject(hub).length)requestRing()
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase()
 if(k==='escape'){hideCard();return}
 if(/INPUT|SELECT|BUTTON|A$/.test(document.activeElement?.tagName||''))return
 keys.add({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[k]||k)})
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}[k]||k)});addEventListener('blur',()=>keys.clear())
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();clearCalls();A?.suspend()}else if(audioOn)A?.resume()})
let last=performance.now(),uiAt=0,carry=0,pendingPhase=-1,first=true
function loop(now){
 requestAnimationFrame(loop)
 const dt=clamp((now-last)/1000,0,.25);last=now;carry+=dt*rate
 while(carry>=step){S.tick();carry-=step}
 if(foot){const x=keys.has('d')-keys.has('a'),z=keys.has('s')-keys.has('w');free.x+=dt*5*(x*cos(angle)+z*sin(angle));free.z+=dt*5*(z*cos(angle)-x*sin(angle));confine()}
 if(anchor&&!anchor.visible&&!people.includes(anchor)&&!autos.includes(anchor))anchor=null
 if(pendingPhase!==S.phase){pendingPhase=S.phase;if(cinema&&P.cuts&&!P.reduce&&[3,6,12].includes(S.phase)&&cut<S.t+10)cut=S.t}
 draw();dispatchRadio();mixAudio()
 if(now-uiAt>160){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}
}
LW.speed(setRate);LW.sound(false);LW.theme(P.dark);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>P.raw,k=>P.raw=k],view:[()=>({camID,zoom,angle,tilt,riding,foot,anchor,viewRealm,cutLock,roam:roam.clone(),free:free.clone()}),v=>{({camID,zoom,angle,tilt,riding,foot,anchor,viewRealm,cutLock}=v);roam.copy(v.roam);free.copy(v.free)}],
 front(){camID=0;zoom=1;angle=.61;tilt=.486;riding=anchor=null;foot=false;viewRealm=-1;roam.set(0,0,0);P.raw=false},after(){size()}})
if(!storage)text('saveNote','The last save could not be read, so this is a fresh station.')
hud();requestAnimationFrame(loop)
