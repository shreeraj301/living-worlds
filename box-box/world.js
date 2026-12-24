// Box Box engine. The interface around it lives in index.html and ../shared.
import * as T from 'three';
import {settle} from '../shared/season.js';
const WORDS=["Track is live","Green flag","Yellow flag","Double yellow","Safety car deployed","Red flag","Track clear","Pit lane open","Pit exit closed","Stand by for restart","Form up","Hold position","Watch the blend line","No overtaking","Return to the garage","Session complete","Final lap","Chequered flag","Prepare for qualifying","Track limits warning","Blue flags","Pit lane speed limit","Radio check","Copy that","Understood","Negative","Stand by","Box this lap","Box now","Stay out","Push this lap","Save fuel","Lift and coast","Mind the traffic","Clear behind","Car approaching","Watch the exit","Rear grip is gone","Brakes are hot","We have a vibration","New fastest lap","Good stop","Release","Hold the car","Ready on the jacks","Left rear","Right rear","Front left","Front right","Wheels on","Tires ready","Fuel connected","Driver change","Engine started","On my way","Back in the garage","Ready for inspection","Medical team standing by","Recovery on scene","Dispatch confirmed","Job complete","Debris at the apex","Clear the racing line","Incident under investigation","Conditions improving","Rain expected","Surface wet","Dry line forming","Watch for standing water","Visibility low","Caution at the hairpin","Track temperature","Degrees","Wind increasing","Clear skies","Broken clouds","Overcast","Light rain","Heavy rain","Fog","Thunderstorm","Strong wind","Snow","Slicks","Intermediates","Full wets","","","","","","","","","","","Race control","Pit wall","Marshal post","Track weather","Ground operations","","Practice","Qualifying","Endurance","Night shift","Test session","Race start","Formation lap","On the outside","Side by side","What a finish","New leader","They are heading into the pits","This is the battle for the lead","On the brakes","Here they come","A clean pass","On the back straight","One second gap","Closing fast","Keep it clean","Tire pressure dropping","Problem with the engine","Wet tires ready","Track inspection","Circuit closed","Waiting for clearance","All crews ready","Gates open","Fastest in sector one","Fastest in sector two","Fastest in sector three","We need a new wing","Battery low","Full power","Check your mirrors","Traffic ahead","Starting the last stint","Welcome back","Take it easy","Box for repairs","We are losing time","Stay on the line","Careful on the kerbs","Track is drying","Rolling out","Garage ready","Excellent work","Finish the lap","Safety car in this lap","0","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33","34","35","36","37","38","39","40","41","42","43","44","45","46","47","48","49","50","51","52","53","54","55","56","57","58","59"],VOICES=[[[0.0,1.285],[1.285,1.065],[2.35,1.145],[3.495,1.21],[4.705,1.625],[6.33,1.005],[7.335,1.11],[8.445,1.315],[9.76,1.32],[11.08,1.85],[12.93,0.95],[13.88,1.44],[15.32,1.515],[16.835,1.505],[18.34,1.515],[19.855,1.315],[21.17,1.045],[22.215,1.24],[23.455,1.995],[25.45,1.615],[27.065,1.01],[28.075,1.45],[29.525,1.26],[30.785,1.145],[31.93,1.075],[33.005,1.06],[34.065,1.075],[35.14,1.355],[36.495,1.165],[37.66,1.02],[38.68,1.205],[39.885,1.3],[41.185,1.31],[42.495,1.34],[43.835,1.285],[45.12,1.45],[46.57,1.335],[47.905,1.405],[49.31,1.185],[50.495,1.58],[52.075,1.44],[53.515,0.985],[54.5,0.92],[55.42,1.33],[56.75,1.475],[58.225,1.125],[59.35,1.035],[60.385,1.105],[61.49,0.98],[62.47,1.15],[63.62,1.225],[64.845,1.455],[66.3,1.37],[67.67,1.48],[69.15,1.16],[70.31,1.375],[71.685,1.8],[73.485,2.03],[75.515,1.665],[77.18,1.67],[78.85,1.255],[80.105,1.43],[81.535,1.725],[83.26,2.34],[85.6,1.74],[87.34,1.505],[88.845,1.085],[89.93,1.62],[91.55,1.865],[93.415,1.47],[94.885,1.745],[96.63,1.33],[97.96,0.985],[98.945,1.505],[100.45,1.11],[101.56,1.455],[103.015,1.135],[104.15,1.055],[105.205,1.01],[106.215,0.59],[106.805,1.5],[108.305,1.205],[109.51,0.96],[110.47,0.695],[111.165,1.115],[112.28,1.02],[113.3,1.375],[114.675,1.45],[116.125,1.295],[117.42,1.21],[118.63,1.005],[119.635,1.465],[121.1,1.225],[122.325,0.985],[123.31,1.17],[124.48,1.335],[125.815,1.4],[127.215,1.055],[128.27,1.235],[129.505,1.105],[130.61,1.67],[132.28,1.94],[134.22,0.925],[135.145,1.32],[136.465,0.935],[137.4,1.065],[138.465,1.31],[139.775,1.19],[140.965,1.36],[142.325,1.45],[143.775,1.275],[145.05,1.15],[146.2,0.935],[147.135,1.565],[148.7,1.775],[150.475,1.17],[151.645,1.195],[152.84,1.17],[154.01,1.28],[155.29,1.42],[156.71,1.275],[157.985,1.255],[159.24,1.755],[160.995,1.69],[162.685,1.425],[164.11,1.695],[165.805,1.395],[167.2,1.395],[168.595,1.27],[169.865,1.21],[171.075,1.785],[172.86,1.905],[174.765,2.03],[176.795,1.405],[178.2,1.345],[179.545,1.205],[180.75,1.28],[182.03,1.165],[183.195,1.9],[185.095,1.04],[186.135,1.16],[187.295,1.545],[188.84,1.7],[190.54,1.265],[191.805,1.635],[193.44,1.395],[194.835,1.05],[195.885,1.125],[197.01,1.245],[198.255,1.245],[199.5,1.765],[201.265,0.765],[202.03,0.795],[202.825,0.755],[203.58,0.925],[204.505,0.715],[205.22,0.775],[205.995,0.62],[206.615,0.785],[207.4,0.64],[208.04,0.8],[208.84,0.795],[209.635,0.985],[210.62,1.005],[211.625,0.91],[212.535,0.945],[213.48,0.9],[214.38,0.96],[215.34,1.05],[216.39,0.9],[217.29,1.045],[218.335,0.94],[219.275,1.07],[220.345,1.215],[221.56,1.27],[222.83,1.095],[223.925,1.195],[225.12,1.08],[226.2,1.255],[227.455,1.055],[228.51,1.215],[229.725,0.765],[230.49,1.06],[231.55,1.155],[232.705,1.205],[233.91,1.03],[234.94,1.13],[236.07,1.02],[237.09,1.145],[238.235,0.94],[239.175,1.15],[240.325,0.84],[241.165,1.065],[242.23,1.21],[243.44,1.26],[244.7,1.09],[245.79,1.185],[246.975,1.07],[248.045,1.2],[249.245,1.045],[250.29,1.205],[251.495,0.85],[252.345,1.065],[253.41,1.21],[254.62,1.26],[255.88,1.085],[256.965,1.185],[258.15,1.07],[259.22,1.2],[260.42,1.11],[261.53,1.205]],[[0.0,1.155],[1.155,1.115],[2.27,1.13],[3.4,1.06],[4.46,1.86],[6.32,1.04],[7.36,0.945],[8.305,1.195],[9.5,1.82],[11.32,1.97],[13.29,1.045],[14.335,1.195],[15.53,1.39],[16.92,1.3],[18.22,1.405],[19.625,1.44],[21.065,1.215],[22.28,1.17],[23.45,1.805],[25.255,1.6],[26.855,1.22],[28.075,1.625],[29.7,1.18],[30.88,1.12],[32.0,0.985],[32.985,0.825],[33.81,1.125],[34.935,1.435],[36.37,0.995],[37.365,0.98],[38.345,1.35],[39.695,1.3],[40.995,1.425],[42.42,1.29],[43.71,1.175],[44.885,1.105],[45.99,1.42],[47.41,1.475],[48.885,1.215],[50.1,1.365],[51.465,1.465],[52.93,1.015],[53.945,1.015],[54.96,1.15],[56.11,1.615],[57.725,1.045],[58.77,0.88],[59.65,1.145],[60.795,1.015],[61.81,1.13],[62.94,1.1],[64.04,1.35],[65.39,1.235],[66.625,1.235],[67.86,1.12],[68.98,1.34],[70.32,1.435],[71.755,1.79],[73.545,1.21],[74.755,1.67],[76.425,1.21],[77.635,1.67],[79.305,1.575],[80.88,1.95],[82.83,1.51],[84.34,1.25],[85.59,1.28],[86.87,1.435],[88.305,1.805],[90.11,1.5],[91.61,1.56],[93.17,1.31],[94.48,0.94],[95.42,1.105],[96.525,1.285],[97.81,1.335],[99.145,1.22],[100.365,0.91],[101.275,1.015],[102.29,0.69],[102.98,1.23],[104.21,1.18],[105.39,0.78],[106.17,0.985],[107.155,1.3],[108.455,1.25],[109.705,1.315],[111.02,1.5],[112.52,1.21],[113.73,1.055],[114.785,1.145],[115.93,1.115],[117.045,1.59],[118.635,1.105],[119.74,0.89],[120.63,1.06],[121.69,1.315],[123.005,1.045],[124.05,1.235],[125.285,0.97],[126.255,1.515],[127.77,1.865],[129.635,0.96],[130.595,0.97],[131.565,0.865],[132.43,1.16],[133.59,1.075],[134.665,1.25],[135.915,1.405],[137.32,1.335],[138.655,1.265],[139.92,1.01],[140.93,0.77],[141.7,1.84],[143.54,1.87],[145.41,1.245],[146.655,1.03],[147.685,1.25],[148.935,1.48],[150.415,1.35],[151.765,1.305],[153.07,1.07],[154.14,1.68],[155.82,1.565],[157.385,1.415],[158.8,1.185],[159.985,1.36],[161.345,1.52],[162.865,1.23],[164.095,1.09],[165.185,1.91],[167.095,1.905],[169.0,1.975],[170.975,1.065],[172.04,1.205],[173.245,0.94],[174.185,1.37],[175.555,1.35],[176.905,1.815],[178.72,1.16],[179.88,1.045],[180.925,1.55],[182.475,1.425],[183.9,1.28],[185.18,1.475],[186.655,1.35],[188.005,1.045],[189.05,1.09],[190.14,1.16],[191.3,1.27],[192.57,2.125],[194.695,0.82],[195.515,0.62],[196.135,0.595],[196.73,0.685],[197.415,0.765],[198.18,0.75],[198.93,0.89],[199.82,0.805],[200.625,0.675],[201.3,0.67],[201.97,0.62],[202.59,0.765],[203.355,0.775],[204.13,0.975],[205.105,1.08],[206.185,0.935],[207.12,1.07],[208.19,0.995],[209.185,0.845],[210.03,1.075],[211.105,0.8],[211.905,1.035],[212.94,1.08],[214.02,0.995],[215.015,1.145],[216.16,1.095],[217.255,1.255],[218.51,1.205],[219.715,1.065],[220.78,1.14],[221.92,0.795],[222.715,0.915],[223.63,0.965],[224.595,0.89],[225.485,1.025],[226.51,0.995],[227.505,1.145],[228.65,1.085],[229.735,0.935],[230.67,1.025],[231.695,0.845],[232.54,0.95],[233.49,1.0],[234.49,0.915],[235.405,1.06],[236.465,1.01],[237.475,1.17],[238.645,1.12],[239.765,0.985],[240.75,1.06],[241.81,0.915],[242.725,1.175],[243.9,1.205],[245.105,1.12],[246.225,1.27],[247.495,1.22],[248.715,1.38],[250.095,1.325],[251.42,1.205],[252.625,1.285]],[[0.0,1.55],[1.55,1.11],[2.66,1.31],[3.97,1.36],[5.33,1.99],[7.32,0.965],[8.285,1.205],[9.49,1.38],[10.87,1.65],[12.52,1.76],[14.28,0.99],[15.27,1.35],[16.62,1.645],[18.265,1.525],[19.79,1.585],[21.375,1.375],[22.75,1.235],[23.985,1.23],[25.215,2.05],[27.265,1.67],[28.935,1.195],[30.13,1.68],[31.81,1.38],[33.19,1.19],[34.38,1.005],[35.385,0.96],[36.345,1.145],[37.49,1.49],[38.98,1.03],[40.01,0.955],[40.965,1.48],[42.445,1.405],[43.85,1.43],[45.28,1.445],[46.725,1.24],[47.965,1.425],[49.39,1.18],[50.57,1.475],[52.045,1.265],[53.31,1.775],[55.085,1.66],[56.745,1.01],[57.755,1.065],[58.82,1.375],[60.195,1.525],[61.72,1.17],[62.89,1.05],[63.94,1.135],[65.075,1.245],[66.32,1.0],[67.32,1.25],[68.57,1.41],[69.98,1.39],[71.37,1.24],[72.61,1.075],[73.685,1.61],[75.295,1.845],[77.14,2.21],[79.35,1.695],[81.045,1.395],[82.44,1.175],[83.615,1.715],[85.33,1.705],[87.035,2.285],[89.32,1.735],[91.055,1.45],[92.505,1.195],[93.7,1.51],[95.21,1.745],[96.955,1.61],[98.565,1.695],[100.26,1.535],[101.795,0.96],[102.755,1.41],[104.165,1.265],[105.43,1.405],[106.835,1.22],[108.055,1.25],[109.305,1.18],[110.485,0.715],[111.2,1.38],[112.58,1.035],[113.615,0.75],[114.365,0.865],[115.23,1.32],[116.55,1.03],[117.58,1.43],[119.01,1.6],[120.61,1.36],[121.97,1.275],[123.245,1.195],[124.44,1.16],[125.6,1.505],[127.105,1.13],[128.235,0.975],[129.21,1.32],[130.53,1.425],[131.955,0.995],[132.95,1.3],[134.25,1.195],[135.445,1.73],[137.175,2.15],[139.325,0.965],[140.29,1.3],[141.59,0.975],[142.565,1.09],[143.655,1.22],[144.875,1.34],[146.215,1.555],[147.77,1.36],[149.13,1.58],[150.71,1.25],[151.96,0.925],[152.885,1.91],[154.795,1.935],[156.73,1.21],[157.94,1.275],[159.215,1.37],[160.585,1.27],[161.855,1.4],[163.255,1.435],[164.69,1.365],[166.055,1.77],[167.825,1.525],[169.35,1.505],[170.855,1.445],[172.3,1.3],[173.6,1.56],[175.16,1.285],[176.445,1.24],[177.685,1.99],[179.675,2.035],[181.71,2.125],[183.835,1.275],[185.11,1.25],[186.36,1.155],[187.515,1.365],[188.88,1.315],[190.195,1.875],[192.07,1.21],[193.28,1.05],[194.33,1.52],[195.85,1.595],[197.445,1.385],[198.83,1.665],[200.495,1.385],[201.88,1.11],[202.99,1.2],[204.19,1.315],[205.505,1.265],[206.77,2.21],[208.98,0.895],[209.875,0.7],[210.575,0.68],[211.255,0.765],[212.02,0.86],[212.88,0.835],[213.715,0.87],[214.585,0.87],[215.455,0.6],[216.055,0.925],[216.98,0.73],[217.71,0.915],[218.625,0.805],[219.43,1.04],[220.47,1.11],[221.58,1.155],[222.735,1.065],[223.8,1.225],[225.025,1.005],[226.03,1.18],[227.21,0.84],[228.05,1.195],[229.245,1.19],[230.435,1.265],[231.7,1.42],[233.12,1.465],[234.585,1.32],[235.905,1.29],[237.195,1.0],[238.195,1.305],[239.5,0.73],[240.23,1.105],[241.335,1.1],[242.435,1.175],[243.61,1.33],[244.94,1.375],[246.315,1.235],[247.55,1.2],[248.75,0.87],[249.62,1.22],[250.84,0.805],[251.645,1.155],[252.8,1.15],[253.95,1.225],[255.175,1.38],[256.555,1.425],[257.98,1.285],[259.265,1.25],[260.515,0.96],[261.475,1.265],[262.74,0.885],[263.625,1.255],[264.88,1.25],[266.13,1.32],[267.45,1.48],[268.93,1.52],[270.45,1.38],[271.83,1.33],[273.16,1.06],[274.22,1.365]],[[0.0,1.19725],[1.19725,1.2146875],[2.4119375,1.233375],[3.6453125,1.054375],[4.6996875,1.617125],[6.3168125,1.070125],[7.3869375,1.0483125],[8.43525,1.3280625],[9.7633125,1.4265],[11.1898125,1.683125],[12.8729375,0.8614375],[13.734375,1.16875],[14.903125,1.396375],[16.2995,1.254625],[17.554125,1.392875],[18.947,1.51275],[20.45975,1.2295625],[21.6893125,1.2958125],[22.985125,1.874875],[24.86,1.5035625],[26.3635625,1.19],[27.5535625,1.610625],[29.1641875,1.3326875],[30.496875,1.0105],[31.507375,0.969],[32.476375,0.881625],[33.358,1.0225625],[34.3805625,1.36125],[35.7418125,1.074875],[36.8166875,1.1360625],[37.95275,1.3515625],[39.3043125,1.1769375],[40.48125,1.4525],[41.93375,1.191875],[43.125625,1.1999375],[44.3255625,1.188],[45.5135625,1.2959375],[46.8095,1.15125],[47.96075,1.306375],[49.267125,1.5401875],[50.8073125,1.3974375],[52.20475,1.0493125],[53.2540625,0.9820625],[54.236125,1.16575],[55.401875,1.3548125],[56.7566875,1.0259375],[57.782625,0.92475],[58.707375,1.2278125],[59.9351875,1.0635],[60.9986875,0.870125],[61.8688125,1.2253125],[63.094125,1.260375],[64.3545,1.3834375],[65.7379375,1.216375],[66.9543125,1.1405],[68.0948125,1.470125],[69.5649375,1.63575],[71.2006875,1.9754375],[73.176125,1.3995],[74.575625,1.45225],[76.027875,1.3105],[77.338375,1.768375],[79.10675,1.4229375],[80.5296875,2.0425],[82.5721875,1.446125],[84.0183125,1.2598125],[85.278125,1.265375],[86.5435,1.38625],[87.92975,1.759875],[89.689625,1.2968125],[90.9864375,1.5013125],[92.48775,1.3895],[93.87725,1.0365],[94.91375,1.1136875],[96.0274375,1.195],[97.2224375,1.4501875],[98.672625,1.266375],[99.939,1.062875],[101.001875,1.0756875],[102.0775625,0.7356875],[102.81325,1.214125],[104.027375,1.13675],[105.164125,0.75375],[105.917875,0.8555],[106.773375,1.2226875],[107.9960625,1.1063125],[109.102375,1.2575],[110.359875,1.41575],[111.775625,1.2219375],[112.9975625,1.1401875],[114.13775,1.215],[115.35275,1.1880625],[116.5408125,1.4460625],[117.986875,1.0554375],[119.0423125,1.1839375],[120.22625,1.19075],[121.417,1.412625],[122.829625,0.8934375],[123.7230625,1.4343125],[125.157375,1.016625],[126.174,1.4855625],[127.6595625,1.872375],[129.5319375,0.97975],[130.5116875,1.118125],[131.6298125,0.884625],[132.5144375,1.158125],[133.6725625,1.2310625],[134.903625,1.3316875],[136.2353125,1.2240625],[137.459375,1.247875],[138.70725,1.334375],[140.041625,0.9915],[141.033125,0.833],[141.866125,1.86325],[143.729375,1.706625],[145.436,1.13725],[146.57325,1.2403125],[147.8135625,1.348375],[149.1619375,1.2381875],[150.400125,1.2995],[151.699625,1.5074375],[153.2070625,1.34525],[154.5523125,1.699625],[156.2519375,1.482875],[157.7348125,1.4090625],[159.143875,1.4520625],[160.5959375,1.4400625],[162.036,1.46275],[163.49875,1.2426875],[164.7414375,1.1619375],[165.903375,1.6383125],[167.5416875,1.71925],[169.2609375,1.8228125],[171.08375,1.0949375],[172.1786875,1.180125],[173.3588125,1.0810625],[174.439875,1.3335625],[175.7734375,1.230625],[177.0040625,1.705125],[178.7091875,1.260125],[179.9693125,1.278625],[181.2479375,1.3324375],[182.580375,1.3645625],[183.9449375,1.2888125],[185.23375,1.3324375],[186.5661875,1.2519375],[187.818125,1.1248125],[188.9429375,1.3860625],[190.329,1.2393125],[191.5683125,1.308875],[192.8771875,1.813625],[194.6908125,0.7013125],[195.392125,0.603],[195.995125,0.6290625],[196.6241875,0.764],[197.3881875,0.677],[198.0651875,0.7178125],[198.783,0.8023125],[199.5853125,0.7198125],[200.305125,0.740625],[201.04575,0.7148125],[201.7605625,0.73675],[202.4973125,0.6435],[203.1408125,0.8769375],[204.01775,0.93925],[204.957,0.91825],[205.87525,0.8845625],[206.7598125,0.9360625],[207.695875,0.990375],[208.68625,0.8031875],[209.4894375,0.927375],[210.4168125,0.877125],[211.2939375,1.086875],[212.3808125,1.1426875],[213.5235,1.2894375],[214.8129375,1.192375],[216.0053125,1.2234375],[217.22875,1.3218125],[218.5505625,1.1755],[219.7260625,1.2913125],[221.017375,1.2104375],[222.2278125,0.8055],[223.0333125,1.046125],[224.0794375,1.09175],[225.1711875,1.2384375],[226.409625,1.141375],[227.551,1.18275],[228.73375,1.2708125],[230.0045625,1.1558125],[231.160375,1.2403125],[232.4006875,1.159375],[233.5600625,0.8459375],[234.406,1.086625],[235.492625,1.1321875],[236.6248125,1.2789375],[237.90375,1.181875],[239.085625,1.2129375],[240.2985625,1.3113125],[241.609875,1.1541875],[242.7640625,1.28075],[244.0448125,1.1998125],[245.244625,0.83525],[246.079875,1.0656875],[247.1455625,1.121375],[248.2669375,1.2681875],[249.535125,1.171125],[250.70625,1.2021875],[251.9084375,1.3005625],[253.209,1.18525],[254.39425,1.27],[255.66425,1.1891875]]]
// ---- The circuit, measured along its middle. s runs from the start line round to the start line again.
const {sin,cos,PI,abs,min,max,sqrt,floor,round,atan2,hypot}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,mod=(x,n)=>(x%n+n)%n,ease=x=>(x=cl(x),x*x*(3-2*x)),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),list=s=>s.split('|')
const LINE=9,HILL=[[26,-14,0],[22,-14,0],[18,-14,0],[12.6,-14.9,.1],[8.8,-18.4,.3],[8.4,-24,.8],[11.5,-30,1.5],[18.5,-34,2.4],[27.5,-35.2,3.2],[36,-34.2,3.8],[44,-35.2,4.4],[48.6,-40.4,5],[47.2,-47.4,5.5],[40,-51.6,6],[30,-51.4,6.5],[21,-51.4,7],[12,-54,7.5],[2,-56.8,7.8],[-8,-55.6,7.2],[-15.6,-50.6,6.2],[-20.4,-44.6,5.2],[-27.4,-41.4,4.2],[-36,-42.2,3.3],[-42.8,-39.4,2.6],[-44.6,-33.2,1.9],[-39.6,-28.4,1.3],[-31,-27.6,.8],[-22.4,-27,.4],[-15.8,-24.2,.15],[-14.2,-19.2,.05],[-17,-15.2,0],[-22,-14,0],[-25,-14,0],[-28,-14,0]]
const TR=(()=>{
 const raw=[];for(let i=0;i<=16;i++)raw.push([LINE+i,14,0]);for(let i=1;i<=60;i++){const a=PI*i/60;raw.push([25+14*sin(a),14*cos(a),0])}
 raw.push([22,-14,0]);const start=raw.length;
 for(let i=2;i<HILL.length-3;i++)for(let k=0;k<24;k++){const t=k/24,[a,b,c,d]=[HILL[i-1],HILL[i],HILL[i+1],HILL[i+2]];raw.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}
 const stop=raw.length;for(let i=0;i<=60;i++){const a=PI*i/60;raw.push([-25-14*sin(a),-14*cos(a),0])}for(let x=-24;x<=LINE;x++)raw.push([x,14,0])
 const at=[0];for(let i=1;i<raw.length;i++)at.push(at[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
 const L=at.at(-1),n=round(L/.5),ds=L/n,q={L,n,ds,JA:at[start],JB:at[stop],x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),a:new Float32Array(n),k:new Float32Array(n),p:new Float32Array(n),line:new Float32Array(n),v:new Float32Array(n)}
 for(let i=0,j=0;i<n;i++){const s=i*ds;while(at[j+1]<s)j++;const t=(s-at[j])/(at[j+1]-at[j]);q.x[i]=mix(raw[j][0],raw[j+1][0],t);q.z[i]=mix(raw[j][1],raw[j+1][1],t);q.y[i]=mix(raw[j][2],raw[j+1][2],t)}
 const I=i=>mod(i,n);for(let i=0;i<n;i++){const a=I(i-2),b=I(i+2);q.a[i]=atan2(q.z[a]-q.z[b],q.x[b]-q.x[a]);q.p[i]=atan2(q.y[b]-q.y[a],4*ds)}
 const raws=arr(n,i=>{let d=q.a[I(i+4)]-q.a[I(i-4)];d=atan2(sin(d),cos(d));return d/(8*ds)})
 for(let i=0;i<n;i++){let k=0,w=0;for(let j=-6;j<=6;j++)k+=raws[I(i+j)];q.k[i]=k/13;for(let j=-24;j<=24;j++)w+=raws[I(i+j)];q.line[i]=-cl(w/49*16,-1,1)*1.15}
 for(let i=0;i<n;i++)q.v[i]=min(17,sqrt(10/max(.001,abs(q.k[i]))))
 for(let g=0;g<2;g++){for(let i=0;i<n*2;i++){const a=I(i),b=I(i+1);q.v[b]=min(q.v[b],sqrt(q.v[a]**2+2*4.2*ds))}for(let i=n*2;i>0;i--){const a=I(i),b=I(i-1);q.v[b]=min(q.v[b],sqrt(q.v[a]**2+2*9*ds))}}
 return q})()
const L=TR.L,JA=TR.JA,JB=TR.JB,HH=JB-JA,LINK=40,ENTRY=L-LINE-24.5,EXIT=24.5-LINE,PIT_V=5.8
const BOXES=[-11,0,11],SPOT=-17.4
function sample(s,out){const u=mod(s,L)/TR.ds,i=floor(u)%TR.n,j=(i+1)%TR.n,t=u-floor(u);let d=TR.a[j]-TR.a[i];d=atan2(sin(d),cos(d));out.x=mix(TR.x[i],TR.x[j],t);out.y=mix(TR.y[i],TR.y[j],t);out.z=mix(TR.z[i],TR.z[j],t);out.a=TR.a[i]+d*t;out.p=mix(TR.p[i],TR.p[j],t);return out}
const lineAt=s=>TR.line[floor(mod(s,L)/TR.ds)%TR.n],paceAt=s=>TR.v[floor(mod(s,L)/TR.ds)%TR.n],bendAt=s=>abs(TR.k[floor(mod(s,L)/TR.ds)%TR.n])
// Across the pit lane: in from the track, along the lane, aside into the box
const laneZ=(x,box)=>14-7*ease((x+24.5)/6.5)*ease((24.5-x)/7)-3.8*ease(1-abs(x-box)/4.6)

// ---- Who races
const CARS=[['Paprika',7,'#e23a2a','#ffd9a0','Ines'],['Bluebell',19,'#2f78dc','#eaf4ff','Arlo'],['Mustard',52,'#f7b81c','#2a3142','Maya'],['Flamingo',36,'#ef6f9d','#fff1e6','Finn'],['Plum',8,'#7d4cc4','#ffd257','Juno'],['Pistachio',64,'#9ac943','#25503a','Ezra'],['Tangerine',90,'#ff7a26','#243246','Lena'],['Glacier',11,'#29b3b8','#fff7df','Otis'],['Old Bess',0,'#6b7684','#ffcb47','Nobody']]
const TYRES=['Dry','Damp','Wet'],WX=LW.skies,PHASES={laps:'Practice',form:'Formation lap',race:'Race',podium:'Podium',walk:'Pit walk',rest:'Quiet night',snow:'Snow stops play',storm:'Storm, all in'}
const EVENTS=['Safety car','Spin at the hairpin','Puncture','Stuck wheel','Cat in the pit lane','Sudden shower','Fog in the hills','Air display','Fireworks','Crowd wave','Balloon morning','Floodlights fail']
const EVLEN=[38,24,30,40,16,60,70,34,40,18,70,26]
const SCENES=['Sunday race','On the grid','Night race','Race in the rain','Fog and safety car','Snow day','Golden hour laps','Pit walk','Storm, all in','A whole day','Surprise me']
let S
const rnd=()=>((S.seed=(Math.imul(1664525,S.seed)+1013904223)>>>0)/4294967296),pick=a=>a[floor(rnd()*a.length)]
const wetWanted=()=>S.wet>.58?2:S.wet>.24?1:0
// What the clock asks for when nothing else is going on
function daily(m=S.m){return m<30||m>=1180&&m<1440?'race':m<180?'laps':m<360?'rest':m<480?'laps':m<720?'laps':m<800?'walk':m<1060?'race':'laps'}
const outNow=(m=S.m)=>S.phase!=='laps'?0:m<180?4:m<480?4:m<720?8:6
function fresh(m=870,w=0,q=1,phase='race',seed=42){
 S={v:5,seed,t:0,day:1,m,w,q,wind:270,kt:9,rain:0,wet:0,snow:0,fog:0,storm:0,cloud:0,clockOn:true,auto:true,next:170,temp:24,phase,goal:5,order:[],over:0,overAt:0,round:1,lights:0,lightAt:0,held:null,due:0,ev:-1,evEnd:0,nextEv:75,sc:0,scEnd:0,stuck:false,cat:0,wave:-99,cheer:-99,boom:-99,log:[],calls:[],serial:0,races:[],stops:[],best:{stop:99,who:'',lap:999,lapWho:'',wins:{},laps:0,raced:0},focus:0,podium:[],drill:0,solo:-1,last:0,window:m<30?0:m>=1180?3:2}
 S.cars=CARS.map((c,i)=>({id:i,box:i%3,slot:floor(i/3)-1,at:0,q:0,s:0,l:0,v:0,a:0,lap:0,px:0,leg:0,link:false,job:'in',call:false,pace:[1.02,1.01,.995,1,1.025,.985,.99,1.005,.7][i],skill:rnd(),tyre:0,next:-1,wear:.05+rnd()*.2,heat:70,brake:200,fuel:62+rnd()*20,mode:0,dent:0,slow:0,spin:0,duel:-1,side:0,duelT:0,st:0,need:0,corner:[0,0,0,0],fuelIn:false,stops:0,plan:2,start:0,lastLap:0,bestLap:0,done:0,slot8:-1,odo:0,clean:false,gap:0,hop:0}))
 S.safety={id:9,at:0,s:0,l:0,v:0,px:SPOT,leg:1,link:false,job:'in',a:0,duel:-1,slow:0,spin:0,box:3}
 S.all=[...S.cars,S.safety];settleSky();if(phase==='race'||phase==='laps')spread()
 if(phase==='form')startRace(5)
 return S}
function settleSky(){S.rain=[0,0,0,.45,1,0,1,0,0][S.w];S.wet=[0,0,0,.42,.9,.15,.9,0,.1][S.w];S.fog=S.w===5?1:0;S.storm=S.w===6?1:0;S.cloud=[0,.35,.85,.8,1,.7,1,.3,.85][S.w];S.snow=S.w===8?.95:0}
// Cars already on their way, so a visitor never waits for the first pass
function spread(){
 const n=S.phase==='race'?8:outNow();let i=0
 for(const c of S.cars.slice(0,8)){if(i>=n)break;c.at=2;c.job='run';c.s=mod(L*.9-i*(S.phase==='race'?17:L/n),L);c.lap=c.s>L*.9-1||S.phase!=='race'?1:c.s<L*.9?1:0;c.v=paceAt(c.s)*.8;c.tyre=wetWanted();c.plan=[2,1,3,2,1,3,2,3][i];c.wear=.3+.05*i;c.start=S.t-c.s/11;c.clean=false;i++}
 S.order=S.cars.slice(0,8).map(c=>c.id)}
const dist=c=>c.lap*L+(c.at===3?mod(c.px-LINE,L):c.s)+(c.done?1e4-c.done*100:0)
const racing=c=>c.at===2||c.at===3
function ranking(){const r=S.cars.slice(0,8);if(S.phase==='race')return r.sort((a,b)=>dist(b)-dist(a));if(S.phase==='podium')return r.sort((a,b)=>S.order.indexOf(a.id)-S.order.indexOf(b.id));return r.sort((a,b)=>(a.bestLap||999)-(b.bestLap||999)||a.id-b.id)}
function note(text){S.log.unshift([S.m,text]);S.log.length=min(40,S.log.length)}
// ch: 0 pit wall, 1 driver, 2 race control, 3 weather. n: which recorded words. who: the car it is about, or a name.
function say(ch,n,who,strong=0){S.calls.unshift({id:++S.serial,ch,n:[n].flat(),who,t:S.t,m:S.m,strong});S.calls.length=min(30,S.calls.length)}

// ---- Weather
function weather(w,held){
 S.w=w;S.next=S.t+(held?150:w===6?50:w===8?90:110+rnd()*120);say(3,[74,75,76,77,78,79,80,81,82][w],'Weather',1)}
const PICKS=[[0,1,3,1,0,5,2,4,7],[0,0,1,1,2,4,6,7,0],[1,2,3,4,5,7,0,6,1],[0,1,2,8,8,5,7,1,0]]
function sky(dt){
 const go=(k,to,r)=>{S[k]+=cl(to-S[k],-dt*r,dt*r)}
 go('rain',[0,0,0,.45,1,0,1,0,0][S.w],.12);go('cloud',[0,.35,.85,.8,1,.7,1,.3,.85][S.w],.12);go('fog',S.w===5?1:0,.09);go('storm',S.w===6?1:0,.12)
 go('wet',S.rain>.1?min(1,.12+S.rain*.9):S.w===5?.15:0,S.rain>.1?.028:.017);go('snow',S.w===8?1:S.phase==='snow'&&S.temp<3?.3:0,S.w===8?.03:.012)
 S.kt+=((S.w===7?31:S.w===6?24:9)+3*sin(S.t*.17)-S.kt)*dt*.2;S.temp=[15,25,12,1][S.q]+7*sin((S.m-540)/1440*TAU)-S.rain*4-(S.w===8?4:0)
 if(S.auto&&S.t>S.next){const a=PICKS[S.q].filter(w=>w!==S.w);weather(pick(a))}}

// ---- The day: practice, races, a pit walk, a quiet night
const inPitArea=c=>c.at===1||c.at===3||c.at===4
const boxBusy=(b,c)=>S.cars.some(o=>o!==c&&o.box===b&&(o.at===1||o.at===4||o.at===3&&o.leg<2||o.at===3&&abs(o.px-BOXES[b])<5||o.booked))
function startRace(goal=5){
 S.phase='form';S.goal=goal;S.over=0;S.lights=0;S.filled=0;S.podium=[];S.due=S.t
 for(const c of S.cars.slice(0,8)){c.job='grid';c.slot8=-1;c.done=0;c.duel=-1;c.call=false;c.bestLap=0;c.stops=0;c.clean=false;c.dent=0;c.slow=0}
 say(2,108,'Race control',2);note('Formation lap')}
function lightsOut(){
 S.phase='race';S.overAt=0;S.cheer=S.t;S.best.raced++;const g=S.cars.slice(0,8).sort((a,b)=>a.slot8-b.slot8);S.order=g.map(c=>c.id)
 g.forEach((c,i)=>{c.job='run';c.lap=-1;c.v=0;c.hop=S.t+.05+rnd()*.35;c.plan=1+floor((i*5%8)/8*max(1,S.goal-1.5));c.start=S.t;c.fuel=max(c.fuel,60);c.tyre=wetWanted();c.wear=.04})
 say(2,107,'Race control',2);note('Race '+S.round+' starts, '+S.goal+' laps')}
function finishRace(){
 const r=ranking();S.phase='podium';S.overAt=S.t;S.order=r.map(c=>c.id);S.podium=S.order.slice(0,3);const w=CARS[S.order[0]][0];S.best.wins[w]=(S.best.wins[w]||0)+1
 S.races.unshift({n:S.round,day:S.day,m:S.m,p:S.podium.map(i=>CARS[i][0])});S.races.length=min(12,S.races.length);S.round++;note('Race '+(S.round-1)+' won by '+w);for(const c of S.cars.slice(0,8)){c.job='in';c.done=0}}
function plan(){
 if(S.w===8&&S.phase!=='snow'){hold();S.phase='snow';note('Snow stops racing');say(2,126,'Race control',2)}
 else if(S.w===6&&S.phase!=='storm'&&S.phase!=='snow'){hold();S.phase='storm';note('Storm. Everybody in');say(2,5,'Race control',2)}
 else if(S.phase==='snow'&&S.w!==8&&S.snow<.35||S.phase==='storm'&&S.w!==6&&S.rain<.7){if(S.held){const h=S.held;S.held=null;startRace(h)}else S.phase=calm()}
 else if(S.phase==='podium'&&S.t-S.overAt>34)S.phase=calm()
 else if(['laps','walk','rest'].includes(S.phase)){
  const d=daily(),k=S.day*2+(S.m>=1180||S.m<30?1:0)-(S.m<30?2:0)
  if(d==='race'){if(S.window!==k){S.window=k;startRace(5)}else if(S.phase!=='laps')S.phase='laps'}
  else if(d!==S.phase){S.phase=d;note(PHASES[d]);if(d==='laps')say(2,102,'Race control',1);if(d==='rest')say(2,105,'Race control',1)}}
 // Who should be out
 const n=S.phase==='laps'?max(outNow(),5-(S.m<480?1:0)):0,first=S.day*3
 if(S.phase==='laps')for(const c of S.cars.slice(0,8)){const out=mod(c.id-first,8)<n;c.job=out?'run':'in'}
 if(['walk','rest','snow','storm'].includes(S.phase))for(const c of S.cars.slice(0,8))c.job=S.solo===c.id&&S.phase!=='snow'&&S.phase!=='storm'?'run':'in'
 if(S.phase==='laps'&&S.solo>=0)S.cars[S.solo].job='run'
 // Never much more than a minute without a stop to look at: the most worn car on the track comes in, or the crew practises
 if(S.t-(S.stopT||0)>58&&S.phase!=='snow'&&!(S.phase==='race'&&S.over)&&!S.all.some(c=>c.call||c.booked||c.at===3&&c.leg<2||c.id===8&&c.at)){const out=S.cars.slice(0,8).filter(c=>c.at===2&&c.job==='run'&&!c.done&&toEntry(c)>13&&toEntry(c)<200&&!boxBusy(c.box,c)&&(S.phase!=='race'||c.lap<S.goal-1)).sort((a,b)=>b.wear-a.wear)[0];if(out)out.call=true;else practise()}
 // Safety car: called by hand, by an accident, or by fog
 const want=S.phase==='race'&&(S.fog>.5||S.sc&&S.t<S.scEnd)
 if(S.sc&&!want){S.sc=0;S.safety.job='in';say(2,150,'Race control',1)}
 if(!S.sc&&want&&S.fog>.5){S.scEnd=S.t+9;callSafety()}}
function calm(){const d=daily();return d==='race'?'laps':d}
function hold(){if(S.phase==='race'||S.phase==='form'){const lead=max(0,...S.cars.slice(0,8).map(c=>c.lap));S.held=S.phase==='form'?S.goal:max(2,S.goal-lead)}S.sc=0;S.safety.job='in';S.lights=0}
function callSafety(){S.sc=1;S.safety.job='run';if(S.safety.at===0){S.safety.at=3;S.safety.leg=2;S.safety.px=SPOT;S.safety.v=0}say(2,4,'Race control',2);note('Safety car out')}

// ---- Things that happen
function event(i,hand){
 if(S.ev>=0)endEvent();S.ev=i;S.evEnd=S.t+EVLEN[i];S.nextEv=S.evEnd+70+rnd()*90;note(EVENTS[i])
 const out=S.cars.slice(0,8).filter(c=>c.at===2&&!c.call&&!c.done)
 if(i===0){S.scEnd=S.t+36;if(S.phase!=='race'&&S.phase!=='form')toastLater('The safety car goes out for practice');S.sc=0;callSafety()}
 if(i===1){const c=out.sort((a,b)=>mod(EXIT+26-a.s,L)-mod(EXIT+26-b.s,L))[0];if(c)c.spin=-1}
 if(i===2){const c=nearest(out);if(c){c.slow=1;c.call=true;c.dent=.4;say(0,122,c.id,2)}}
 if(i===3)S.stuck=true
 if(i===4)S.catAsk=true
 if(i===5){S.back=S.w;weather(4,true)}if(i===6){S.back=S.w;weather(5,true)}
 if(i===8)S.boom=S.t;if(i===9){S.wave=S.t;say(2,116,'Loudspeaker',1)}if(i===10&&!hand)S.evEnd=S.t+50}
function endEvent(){if(S.ev===5||S.ev===6)if(S.w===4||S.w===5)weather(S.back??0);if(S.ev===3)S.stuck=false;S.ev=-1}
const toastLater=s=>{S.toast=s}
const toEntry=c=>{const d=mod(ENTRY-c.s,L);if(c.s>ENTRY||c.s<JA)return c.s>ENTRY||!wantLink(c)?d:d-HH+LINK;if(c.s>=JB)return d;return c.link?(JB-c.s)*LINK/HH+ENTRY-JB:d}
function nearest(a){return a.filter(c=>toEntry(c)>13).sort((x,y)=>toEntry(x)-toEntry(y))[0]||a[0]}
// Call the car in: the chosen one if it can be here soon, otherwise the next one along
function callIn(){
 const me=S.cars[S.focus],out=S.cars.slice(0,8).filter(c=>c.at===2&&c.job==='run'&&!c.done&&!boxBusy(c.box,c));if(me.at===3&&me.leg<2){if(!me.leg)me.wanted=true;return [me,'here']}if(!out.length)return null
 const c=me.at===2&&out.includes(me)&&toEntry(me)>13&&toEntry(me)<120?me:nearest(out);if(toEntry(c)>165&&practise())return [S.cars[8],'old'];c.call=true;c.booked=true;c.wanted=true;if(c.duel>=0){S.cars[c.duel].duel=-1;c.duel=-1}say(0,28,c.id,3);S.focus=c.id;return [c,c===me?'me':'other']}
function practise(){const c=S.cars[8];if(c.at)return false;S.drill=1;return true}

// ---- Driving
const wantLink=c=>c.job==='in'||c.job==='grid'
const onRoad=c=>c.at===2||c.at===3&&(c.leg===2&&c.px>20.5||c.leg===0&&c.px<-20.5&&c.box<3)
const along=c=>c.at===3?mod(c.px-LINE,L):c.s
// How far b is ahead of c along the way c is going. 1e6 when b is on the other branch.
function ahead(c,b){
 const u=along(c),w=along(b),hc=u>=JA&&u<JB,hb=w>=JA&&w<JB,kb=b.link?LINK/HH:1,kc=c.link?LINK/HH:1
 if(hc&&hb){if(c.link!==b.link)return 1e6;const d=(w-u)*kc;return d>=0?d:L}
 if(!hc&&hb){const d=mod(JA-u,L),in1=(w-JA)*kb;return wantLink(c)===b.link||in1<8?d+in1:1e6}
 if(hc&&!hb)return (JB-u)*kc+mod(w-JB,L)
 return w>=u&&!(u<JA&&w>=JB)?w-u:u<JA?JA-u+(wantLink(c)?LINK:HH)+(mod(w-JB,L)):mod(w-u,L)}
const CLEAR=4.75
function track(c,dt){
 const sc=c===S.safety,wet=S.wet,grip=sc?1:(1-abs([0,.42,.9][c.tyre]-wet)*.34-wet*.12-c.wear*.13)*(1-S.snow*.35),was=c.v
 const push=sc?1:[1,1.035,.95][c.mode],inHill=c.s>=JA&&c.s<JB,k=inHill&&c.link?LINK/HH:1
 const room=CLEAR+4.5*max(bendAt(c.s),bendAt(c.s+4))
 let goal=inHill&&c.link?11:paceAt(c.s+c.v*.06);goal*=(sc?.62:c.pace)*grip*push*(c.slow?.52:1)
 if(!sc&&(S.sc||S.fog>.6&&S.phase==='race'))goal=min(goal*.86,11.5)
 if(sc)goal=min(goal,8.6)
 if(!sc&&c.job==='in')goal=min(goal*.88,12.5)
 if(c.done)goal*=.72
 if(S.phase==='race'&&S.t<c.hop)goal=0
 let limit=99
 // Into the pits
 const stopNow=!sc&&(c.call||c.job==='in'),d=mod(ENTRY-c.s,L)
 if(stopNow&&d<26&&d>0&&!c.booked&&c.duel<0&&!(c.s>=JA&&c.s<JB)){if(!boxBusy(c.box,c))c.booked=true}
 if((c.booked||sc&&c.job==='in')&&d<40)goal=min(goal,sqrt(PIT_V*PIT_V+2*7*max(0,d)))
 // To a place on the grid
 let lane=lineAt(c.s)
 if(c.job==='grid'){
  if(c.slot8<0&&!c.booked&&c.s>ENTRY+.5&&c.s<ENTRY+7)c.slot8=S.filled++
  if(c.slot8>=0){const to=L-2.4-c.slot8*2.5-c.s;lane=c.slot8%2?1.6:-1.6;goal=min(goal,sqrt(2*4*max(0,to)));limit=max(0,to/dt);if(to<.02)c.s=L-2.4-c.slot8*2.5}else goal=min(goal,11)}
 // Everybody else
 let near=null,gap=1e6
 for(const b of S.all){
  if(b===c||!onRoad(b))continue;const D=ahead(c,b);if(D>45||D===0&&b.id>c.id)continue
  const off=b.at===3?laneZ(b.px,b.box<3?BOXES[b.box]:SPOT)-14:b.l,side=abs(off-c.l)
  if(abs(off)>4.2)continue
  if(side<2.15){const free=max(0,D-room);limit=min(limit,free/dt);goal=min(goal,b.v*.98+free*1.5);if(D<gap){gap=D;near=b}}
  else if(D<gap&&D<14){near=b;gap=D}}
 // Coming off the short link: wait for the ones who come down the hill
 if(inHill&&c.link){const left=(JB-c.s)*k;if(left>9.5&&left<22&&S.all.some(b=>b!==c&&onRoad(b)&&!(b.link&&b.s>=JA&&b.s<JB)&&(b.at===2&&b.s<JB&&JB-b.s<27||along(b)>=JB&&along(b)-JB<6)))goal=min(goal,sqrt(2*6*max(0,left-10.5)))}
 // Passing: two cars side by side on a straight, one eases off a little
 if(c.duel>=0){const b=S.cars[c.duel],D=b.at===2&&(b.link===c.link)?atan2(sin((along(b)-along(c))/L*TAU),cos((along(b)-along(c))/L*TAU))/TAU*L:99
  c.duelT+=dt;if(abs(D)>CLEAR+.6&&(D<0||c.duelT>2.5&&c.side<0||c.duelT>9)||b.at!==2||c.job!=='run'){c.duel=-1}
  else{lane=1.6*c.side;if(c.side>0)goal*=c.duelT<9?1.2:.86;else if(c.duelT<9)goal*=.9}}
 else if(!sc&&S.phase==='race'&&!S.sc&&c.lap>=0&&near&&near!==S.safety&&near.duel<0&&near.at===2&&!near.done&&!near.booked&&!c.booked&&gap<8.5&&abs(near.l-c.l)<2.2&&c.job==='run'&&straight(c.s)&&(c.pace*(1-c.wear*.13)*push>near.pace*(1-near.wear*.13)*[1,1.035,.95][near.mode]-.004||near.slow)&&!S.all.some(b=>b!==c&&b!==near&&onRoad(b)&&abs(ahead(c,b))<gap+6)&&!S.all.some(b=>b!==c&&b!==near&&onRoad(b)&&ahead(b,c)<6)){c.duel=near.id;c.side=1;c.duelT=0;near.duel=c.id;near.side=-1;near.duelT=0;if(rnd()<.5)say(2,pick([110,115,114]),'Commentary',1)}
 // A spin: off into the gravel, a think, then back when it is clear
 if(c.spin<0&&c.s>EXIT+14&&c.s<EXIT+24){c.spin=.001;c.duel=-1;say(1,37,c.id,2)}
 if(c.spin>0){c.spin+=dt;goal=c.spin<3.4?max(0,8-c.spin*5):min(goal,5);lane=c.spin<3.4?5.6:c.l
  if(c.spin>5.2){const free=!S.all.some(b=>b!==c&&onRoad(b)&&(ahead(b,c)<24||ahead(c,b)<7));if(free){lane=lineAt(c.s);if(abs(c.l)<2)c.spin=0}else goal=0}else if(c.spin>3.4)goal=0}
 // Sideways, but never into somebody
 const step=cl(lane-c.l,-dt*(c.spin?3.2:2.1),dt*(c.spin?3.2:2.1)),to=c.l+step
 if(step&&!S.all.some(b=>{if(b===c||!onRoad(b))return false;const s=abs(b.l-to);return s<2.12&&s<abs(b.l-c.l)&&min(ahead(c,b),ahead(b,c))<CLEAR+.1}))c.l=to
 const up=6.2-c.v*.22,down=11;c.v=min(limit,max(0,c.v+cl(goal-c.v,-down*dt,up*dt)));c.a=(c.v-was)/dt
 const next=c.s+c.v*dt/k;c.odo+=c.v*dt
 if(!inHill&&c.s<JA&&next>=JA)c.link=wantLink(c)
 if(!sc){
  c.wear=cl(c.wear+c.v*dt*(.00052+(c.mode===1?.0003:c.mode===2?-.0002:0)+(c.tyre>wet*2+.7?.0011:0)));c.fuel=max(4,c.fuel-c.v*dt*.041);c.heat+=(48+c.v*3.6+abs(c.a)*1.6-20*wet-S.snow*14+(c.mode===1?12:0)-c.heat)*dt*.12;c.brake+=((c.a<-3?940:120)-c.brake)*dt*(c.a<-3?1.9:.42)
  if(S.phase==='race'?(c.lap>=c.plan&&!c.stops||c.wear>.78||c.fuel<16)&&!c.done&&c.lap<S.goal-(c.stops?1:0):c.job==='run'&&(c.wear>.5||c.fuel<30))c.call=true
  if(c.job==='run'&&!c.done&&abs(c.tyre-wetWanted())>0&&S.phase==='race'&&c.lap<S.goal-1&&c.next!==c.tyre)c.call=true}
 if((c.booked||sc&&c.job==='in')&&c.s<ENTRY&&next>=ENTRY){c.at=3;c.leg=0;c.px=-24.5+(next-ENTRY);c.call=false;c.duel=-1;c.slow=c.slow?1:0;if(!sc&&c.job!=='in')say(2,113,'Commentary',1);return}
 if(next>=L){c.s=next-L;cross(c)}else c.s=next}
const STRAIGHTS=[[L-LINE-24,L-LINE+4],[JA+36,JA+46],[JA+92,JA+100]],straight=s=>STRAIGHTS.some(([a,b])=>s>a&&s<b)
function cross(c){
 if(c.id===9)return;c.lap++;const time=S.t-c.start;c.start=S.t
 if(c.clean&&!c.link&&time>20){c.lastLap=time;if(!c.bestLap||time<c.bestLap)c.bestLap=time;if(time<S.best.lap){S.best.lap=time;S.best.lapWho=CARS[c.id][0];say(2,40,c.id,2);note('Fastest lap, '+CARS[c.id][0])}}
 c.clean=c.at===2&&!S.sc;S.best.laps++
 if(S.phase==='race'){if(!S.over&&c.lap===S.goal-1)say(2,16,'Race control',2);if(c.lap>=S.goal&&!c.done||S.over&&!c.done){S.over++;c.done=S.over;if(S.over===1){S.cheer=S.t;S.overAt=S.t;say(2,[17,111],c.id,3)}
  if(S.over>=S.cars.slice(0,8).filter(racing).length)finishRace()}}}

// ---- The pit lane and the stop
const MARKS=['Stop','Jack','Off','On','Drop','Go']
function mark(c){if(c.at!==3||c.leg!==1)return -1;const t=c.st;return t<.4?0:t<.75?1:t>=c.need?5:t>c.need-.4?4:c.corner.every(k=>t>k*.52+.3)?3:2}
function beginStop(c){
 c.st=0;c.v=0;c.wanted=false;S.stopT=S.t;const drill=c.id===8;c.corner=arr(4,()=>3+rnd()*.95+(drill?.15:0));if(S.stuck){c.corner[floor(rnd()*4)]+=3.6;S.stuck=false;S.stuckNow=c.id}
 c.fuelIn=!drill&&c.fuel<44;c.need=max(...c.corner)+.45+(c.dent?1.6:0);if(c.fuelIn)c.need=max(c.need,5.4);say(0,44,c.id<8?c.id:'Pit wall',2)}
function lane(c,dt){
 const sc=c===S.safety,box=sc?SPOT:BOXES[c.box],was=c.v
 if(c.leg===1){
  c.v=0;c.a=0;if(sc){c.at=0;return}
  if(c.job==='in'&&c.id<8&&!c.st&&!c.wanted){c.at=4;c.q=0;c.booked=false;return}
  if(!c.st&&!c.need)beginStop(c)
  c.st+=dt
  const busy=S.all.some(b=>b!==c&&b.at===3&&b.leg!==1&&b.px>box-8&&b.px<box+5.2)||c.id===8
  if(c.st>=c.need&&!c.told){c.told=true;const time=c.need;S.stops.unshift({who:CARS[c.id][0],id:c.id,time,m:S.m,tyre:c.next>=0?c.next:wetWanted()});S.stops.length=min(14,S.stops.length);if(time<S.best.stop&&c.id<8){S.best.stop=time;S.best.who=CARS[c.id][0]}
   c.tyre=c.next>=0?c.next:wetWanted();c.wear=0;c.heat=58;c.dent=0;c.slow=0;if(c.fuelIn)c.fuel=min(96,c.fuel+46);c.stops++;S.last=time;if(!busy)say(0,42,c.id<8?c.id:'Pit wall',2);note(CARS[c.id][0]+', '+time.toFixed(1)+' s stop')}
  if(c.st>=c.need+(c.id===8?1.2:0)&&c.id===8){c.at=4;c.q=0;c.st=c.need=0;c.told=false;return}
  if(c.st>=c.need&&!busy){c.leg=2;c.told=false;c.st=0;c.need=0;c.booked=false}
  return}
 let goal=PIT_V,limit=99
 if(c.leg===0){const to=box-c.px;goal=min(goal,sqrt(2*7*max(0,to)));limit=max(0,to/dt);if(to<.015){c.px=box;c.leg=1;c.st=0;c.need=0;return}}
 for(const b of S.all){if(b===c||b.at!==3)continue;const D=b.px-c.px;if(D<=0||b.leg===1&&D<12&&abs(laneZ(b.px,b.box<3?BOXES[b.box]:SPOT)-laneZ(b.px-.01,box))>2.4)continue;if(D<14){limit=min(limit,max(0,(D-CLEAR)/dt));goal=min(goal,b.v+max(0,D-CLEAR)*1.4)}}
 if(S.cat&&S.t-S.cat<12&&c.px<3.2&&c.px>-8)goal=min(goal,sqrt(2*7*max(0,2.9-c.px)))
 // The light at the end of the lane
 if(c.leg===2&&c.px>12.5&&c.px<17.2&&S.all.some(b=>b!==c&&b.at===2&&(ahead2(b)<max(13,b.v*2.3)||mod(b.s-EXIT,L)<7))){goal=min(goal,sqrt(2*7*max(0,16.8-c.px)));limit=min(limit,max(0,16.8-c.px)/dt)}
 // Room to rejoin behind somebody already on the track
 if(c.leg===2&&c.px>19)for(const b of S.all)if(b!==c&&b.at===2){const D=mod(b.s-along(c),L);if(D<9){limit=min(limit,max(0,(D-CLEAR)/dt));goal=min(goal,b.v+max(0,D-CLEAR))}}
 c.v=min(limit,max(0,c.v+cl(goal-c.v,-11*dt,5*dt)));c.a=(c.v-was)/dt;const next=c.px+c.v*dt;if(c.px<LINE&&next>=LINE)cross(c);c.px=next;if(c.id<8){c.brake+=(120-c.brake)*dt*.4;c.heat+=(60-c.heat)*dt*.08}
 if(c.px>=24.5){c.at=2;c.s=c.px-LINE;c.l=0;c.link=false;if(c.id<8)c.clean=false}}
const ahead2=b=>mod(EXIT-b.s,L)

function carTick(c,dt){
 if(c.at===2)track(c,dt);else if(c.at===3)lane(c,dt)
 else if(c.at===1){c.q+=dt/3;if(c.q>=1){c.at=3;c.px=BOXES[c.box];c.q=0;c.st=c.need=0;c.told=false;c.leg=c.id===8?1:S.all.some(b=>b!==c&&b.at===3&&b.leg!==1&&b.px>c.px-8&&b.px<c.px+5.2)?1.5:2;c.v=0}}
 else if(c.at===4){c.q+=dt/3.2;if(c.q>=1){c.at=0;c.q=0;c.wear*=.4;c.fuel=max(c.fuel,70);c.tyre=wetWanted();c.dent=0;c.slow=0;c.call=false;c.lap=0;c.booked=false}}
 else if(c.id<8){c.v=0;c.brake+=(40-c.brake)*dt*.2;c.heat+=(40-c.heat)*dt*.1;if(c.job!=='in'&&!boxBusy(c.box,c)&&S.t>(S.gate?.[c.box]||0)&&S.snow<.4){c.at=1;c.q=0;(S.gate??=[0,0,0])[c.box]=S.t+4.4;c.tyre=wetWanted();c.wear=.02}}
 else if(S.drill&&!boxBusy(c.box,c)){S.drill=0;c.at=1;c.q=0}
 if(c.at===3&&c.leg===1.5&&!S.all.some(b=>b!==c&&b.at===3&&b.leg!==1&&b.px>c.px-8&&b.px<c.px+5.2))c.leg=2}
function tick(dt){
 const sec=floor(S.t);S.t+=dt;if(S.clockOn){S.m+=dt;if(S.m>=1440){S.m-=1440;S.day++;if(S.day%4===1)S.q=(S.q+1)%4;note('Day '+S.day)}}
 S.all=[...S.cars,S.safety];sky(dt)
 if(floor(S.t)!==sec){plan();if(S.t>S.nextEv&&S.ev<0){const a=S.phase==='race'?[1,2,3,4,9,0]:S.phase==='laps'?[1,4,9,3]:S.phase==='walk'?[7,9,10]:[4];event(pick(S.m>1200&&S.phase!=='rest'?[...a,8,8]:S.w<2&&S.m>420&&S.m<1100?[...a,7,10]:a))}
  if(sec%23===11&&S.phase==='race'){const c=S.cars[floor(rnd()*8)];if(c.at===2)say(...pick([[1,33,c.id],[1,24,c.id],[0,31,c.id],[0,34,c.id],[2,116,'Commentary'],[2,118,'Commentary'],[1,S.wet>.4?68:35,c.id],[1,c.brake>600?38:23,c.id]]))}
  if(sec%67===40)say(3,[71,151+cl(round(S.temp+(S.m>480&&S.m<1100?9:3)),0,59),72],'Weather')
  if((S.phase==='rest'||S.phase==='walk')&&sec%70===30)practise()}
 if(S.ev>=0&&S.t>S.evEnd)endEvent();if(S.cat&&S.t-S.cat>12.2)S.cat=0;if(S.catAsk&&!S.all.some(c=>c.at===3&&c.px>.5&&c.px<9.5&&!(c.leg===1&&c.px<1))){S.catAsk=false;S.cat=S.t}
 // Five lights, one a second, then out
 if(S.phase==='form'){const all=S.cars.slice(0,8).every(c=>c.at===2&&c.slot8>=0&&c.v<.01&&abs(L-2.4-c.slot8*2.5-c.s)<.05);if(all){if(!S.lightAt)S.lightAt=S.t+1;S.lights=cl(floor((S.t-S.lightAt)/.8)+1,0,5);if(S.t-S.lightAt>5){S.lights=0;S.lightAt=0;lightsOut()}}else{S.lights=0;S.lightAt=0}}
 // Cars nearest their goal move first, so nobody drives into a place that is about to be taken
 for(const c of S.all)if(c.id<9)carTick(c,dt);else if(c.at===2)track(c,dt);else if(c.at===3)lane(c,dt)}
// Where a car is right now
const pushed=(c,out)=>{const back=c.at===4,q=ease(back?c.q:1-c.q),bx=BOXES[c.box],u=ease(q/.5),w=ease((q-.38)/.62);out.x=bx+c.slot*3.02*ease(q/.62);out.z=3.2-4.55*w;out.y=0;out.a=-PI/2*u;out.p=0;return out}
function where(c,out){
 if(c.at===2){sample(c.s,out);if(c.link&&c.s>=JA&&c.s<JB){const q=(c.s-JA)/HH;out.x=18-LINK*q;out.z=-14;out.y=0;out.a=PI;out.p=0}
  const l=c.l;out.x+=l*sin(out.a);out.z+=l*cos(out.a);if(c.spin>0)out.a+=ease(c.spin/3.2)*TAU*1.5*(c.spin<3.2?1:0);return out}
 if(c.at===3){const b=c.box<3?BOXES[c.box]:SPOT,z=laneZ(c.px,b),d=laneZ(c.px+.4,b)-laneZ(c.px-.4,b);out.x=c.px;out.y=0;out.z=z+(c.leg===0?c.l*(1-ease((c.px+24.5)/7)):0);out.a=atan2(-d,.8);out.p=0;return out}
 if(c.id===9){out.x=SPOT;out.y=0;out.z=laneZ(SPOT,SPOT);out.a=0;out.p=0;return out}
 if(c.at===0){out.x=BOXES[c.box]+c.slot*3.02;out.y=0;out.z=-1.35;out.a=-PI/2;out.p=0;return out}
 return pushed(c,out)}

// ---- Light, palette, weather in the air, cameras and the pixel pass
const $=id=>document.getElementById(id),canvas=$('screen')
const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.BasicShadowMap;renderer.shadowMap.autoUpdate=false;renderer.outputColorSpace=T.LinearSRGBColorSpace
const scene=new T.Scene(),cam=new T.OrthographicCamera(-60,60,40,-40,-200,900),persp=new T.PerspectiveCamera(58,1,.12,900),sun=new T.DirectionalLight(0xffffff,3),air=new T.HemisphereLight(0xffffff,0x8899aa,2),V3=(...a)=>new T.Vector3(...a)
scene.add(sun,sun.target,air);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-74,right:74,top:60,bottom:-60,near:1,far:260});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0012;sun.shadow.normalBias=.06;scene.fog=new T.Fog(0xffffff,100,400)
const inks=('101b30 19293b 273950 33455c 46586b 627584 88939c a5afa9 c1c5ba d9d6c3 edead8 fff9e9 '+
// tarmac, steel, stone
'2c3140 3a4150 474e5d 555c6a 666d79 7c828b 9a9d9f b6b4ab '+
// greens from spring to autumn
'1f4638 2b5a43 356d46 468349 5a9649 70a94b 86b94f 9dc858 b7d566 d3dc7c 7d8a42 5f6a37 9a9a48 b7ad53 '+
// earth, wood, skin
'4a3a38 64483e 85614a a37a55 bb9563 cfae78 e0c792 f2dfb2 d9a06e f0bc90 '+
// car and tent colours
'8e2f2f c23a2c e2442f ff6a35 ff9430 ffb52c ffd257 ffe98a f7a6b8 ef6f9d b84a78 5a3a8c 7d4cc4 a57be0 c9b2ee 1f4a8c 2f78dc 5aa2ee 9cc9f2 1f7f86 29b3b8 6fd6cf b4ebdf '+
// water, sky, night land, dusk
'4d8cba 5394bf 599cc4 62a5c9 6badcf 78b8d4 85c2d9 93cbdd a1d4e0 b1dbe3 c2e3e6 d1e9e6 e0f0e6 f4f8fb e8eff5 b9c6cc a9b8c0 cdd8da 95a6b0 123a52 175a72 218297 41a4ac 8accc6 bfe3dc a9d5e0 86bfd6 62a3c6 4683ae 2f5f8c 24466e 1b3256 17284a 22406a 2c5478 2f5f6b 24505a 1c3f4c 3c6f78 4d7f94 6f93b4 98adc9 6e6a8e 9a7a98 c98f92 e8a98c ffc79a dfe7ee c3d3e3 a5bad2 8299ba 3b5c8c 4a6b9a 5a7ba8 6c8bb6 d2dff0 b9cbe4 4c4a5e 5f5a6c 776c7a').split(' ').map(k=>k.match(/../g).map(q=>parseInt(q,16)))
function lab([r,g,b]){[r,g,b]=[r,g,b].map(x=>(x=x/255)<.04045?x/12.92:((x+.055)/1.055)**2.4);const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);return [.210454*l+.793618*m-.004072*s,1.977998*l-2.428592*m+.450594*s,.025904*l+.782772*m-.808676*s]}
const lookup=(()=>{const data=new Uint8Array(32**3*4),c=inks.map(lab);for(let i=0;i<32768;i++){const [r,g,b]=lab([i%32*255/31,(i>>5)%32*255/31,(i>>10)*255/31]);let best=1e8,k=0;for(let j=0;j<c.length;j++){const q=(r-c[j][0])**2+(g-c[j][1])**2*1.25+(b-c[j][2])**2*1.25;if(q<best){best=q;k=j}}data.set(inks[k],4*i);data[i*4+3]=255}const t=new T.DataTexture(data,1024,32);t.needsUpdate=true;return t})()
const v2=()=>new T.Vector2(),uni=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]))
const AIR=uni({uT:0,uDay:1,uDusk:0,uCloud:0,uGloom:0,uShade:0,uClip:0,uFog:v2(),uHaze:new T.Color(),uSun:V3(0,1,0),uMoon:V3(0,1,0),uDrift:v2(),uGlow:null,uGrid:new T.Vector4(0,0,1,1),uLamps:0,uSh:V3(1,1,1),uLi:V3(1,1,1),uSat:1,uMist:0,uDew:0,uRainy:0,uBoom:[0,1,2].map(()=>V3()),uBoomC:[0,1,2].map(()=>new T.Color()),uCoast:null})
// The edge of the floating island, as a small picture of distances: below zero is on the island. land.js draws it.
const COASTAL='uniform sampler2D uCoast;float coast(vec2 p){return (texture2D(uCoast,(p+92.)/vec2(178.,166.)).r-.5)*24.;}\n'
// One haze value for each block, so the small palette never draws steps across a face. Cloud shade, night blue and floodlight join here.
function shape(s,far){
 Object.assign(s.uniforms,AIR)
 s.vertexShader='varying vec3 vWat,vMid;uniform float uT;\n'+s.vertexShader.replace('#include <fog_vertex>',`
 mat4 blk=modelMatrix;
 #ifdef USE_INSTANCING
 blk=modelMatrix*instanceMatrix;
 #endif
 vWat=(blk*vec4(transformed,1.)).xyz;
 #ifdef USE_INSTANCING
 vMid=blk[3].xyz;
 #else
 vMid=vWat;
 #endif
 #ifdef USE_FOG
  #ifdef USE_INSTANCING
  vFogDepth=-(viewMatrix*vec4(blk[3].xyz,1.)).z;
  #else
  vFogDepth=-(viewMatrix*vec4(vWat,1.)).z;
  #endif
 #endif`)
 s.fragmentShader=`varying vec3 vWat,vMid;uniform sampler2D uGlow;uniform vec3 uSh,uLi,uHaze;uniform float uSat,uMist,uDew,uRainy;uniform vec3 uBoom[3],uBoomC[3];uniform vec4 uGrid;uniform vec2 uDrift;uniform float uT,uShade,uDay,uDusk,uLamps,uClip;float veil=0.;${COASTAL} float h7(vec2 p){p=mod(p,vec2(511.,521.));return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float n7(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h7(i),h7(i+vec2(1,0)),f.x),mix(h7(i+vec2(0,1)),h7(i+vec2(1)),f.x),f.y);}
`+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(uShade>.02){float q=n7(floor(vWat.xz*2.5)*.012+uDrift)*.62+n7(floor(vWat.xz*2.5)*.034+uDrift*2.3)*.38;if(q>.57)outgoingLight*=1.-.2*uShade;}
 {float g=dot(outgoingLight,vec3(.28,.56,.16)),up=smoothstep(.04,.50,g);outgoingLight=mix(vec3(g),outgoingLight,uSat)*mix(uSh,uLi,up);
  if(uLamps>.01){vec4 lm=texture2D(uGlow,(floor(vWat.xz)+.5-uGrid.xy)/uGrid.zw);if(vWat.y<-.7||uClip>.5&&length(vWat.xz-vec2(60.,3.))<10.6)lm=vec4(0.);float p=floor(lm.r*6.+.35)/6.*smoothstep(lm.g*.7,lm.g*.7+.12,uLamps)*(.45+.55*uLamps)*max(.25,1.-vWat.y*.03);outgoingLight+=diffuseColor.rgb*vec3(1.02,.84,.56)*p*1.35;}
  // A firework colours the ground and the roofs under it, in rings
  for(int i=0;i<3;i++)if(uBoom[i].z>.02){float r=1.-length(floor(vWat.xz*1.25)/1.25-uBoom[i].xy)/30.;if(r>0.)outgoingLight+=(diffuseColor.rgb+.04)*uBoomC[i]*ceil(r*4.)/4.*uBoom[i].z;}
  // Mist: flat patches in three strengths that drift over the low ground and leave the pits clear
  if(uDew>.02){vec2 q=floor(vMid.xz*1.25)/1.25;float m=n7(q*vec2(.04,.10)+uDrift*9.)-.5,a=1.-length((q-vec2(-66.,-39.))/vec2(17.5,13.)),b=1.-abs(q.y-42.)/12.,k=uDew*(max(a,b*.8)*1.1+m*1.1)-vMid.y*.10;veil=k>.60?.72:k>.40?.54:k>.22?.34:0.;outgoingLight=mix(outgoingLight,vec3(.74,.60,.64)*(.55+.45*uDay),veil);}
  if(uMist>.02){vec2 q=floor(vMid.xz*1.25)/1.25;float far=length(q/vec2(47.,27.)),m=n7(q*vec2(.035,.075)+uDrift*9.)*.62+n7(q*vec2(.09,.19)-uDrift*7.)*.38,k=uMist*(.55+.75*min(far,2.2))-.62+(m-.5)*1.5-vMid.y*.022*(2.-uMist);
   if(far<1.02)k-=(1.02-far)*3.;veil=k>.80?.60:k>.50?.48:k>.24?.35:k>.05?.20:0.;outgoingLight=mix(outgoingLight,uHaze,veil);}}
 #include <opaque_fragment>
 gl_FragColor.a=min(gl_FragColor.a,1.-veil*.034);${far?'':'if(uRainy>.02&&vWat.y<.135&&vWat.y>.05&&(vWat.z>1.3||vWat.z<-4.)){float pud=n7(floor(vWat.xz*2.5)*.13+7.);gl_FragColor.a=1.-uRainy*(pud>.52?.40:.16);gl_FragColor.rgb*=1.-uRainy*(pud>.52?.30:.20);}'}`)
}
// Snow lies in uneven drifts here: thick against walls and on roofs, thin where people walk. This takes the place of the even waves in the shared code.
function drifts(s){const old=/float n=\.5\+\.25\*sin[^;]*;/;if(!old.test(s.fragmentShader))throw Error('snow');s.fragmentShader=s.fragmentShader.replace(old,`vec2 sc=floor(vAt.xz*2.5);float sa=n7(sc*vec2(.075,.12)+11.),sb=n7(sc*.31+70.),n=.40+.62*(sa-.5)+.26*(sb-.5);
   if(vAt.y<.2&&abs(vAt.x)<25.&&vAt.z>-12.&&vAt.z<8.)n+=vAt.z<1.3&&vAt.z>-3.9&&abs(vAt.x)<16.5?2.:vAt.z>1.3&&abs(vAt.x)<16.?.30*smoothstep(1.3,3.2,vAt.z):0.;`)}
// ---- Smoke, spray, dust: one round clump of upright blocks each, lit from above
const puffMat=new T.ShaderMaterial({uniforms:AIR,vertexShader:`attribute vec3 aMid,aSoft;attribute float aLast;attribute float aGone;varying vec3 vN,vC,vP;varying float vD;
void main(){float k=1.-smoothstep(aLast-.22,aLast,aGone);k=floor(k*3.+.5)/3.;vec4 w=instanceMatrix*vec4(aMid+(position-aMid)*k,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*aSoft);vC=instanceColor;vD=-(viewMatrix*vec4(instanceMatrix[3].xyz,1.)).z;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vN,vC,vP;varying float vD;uniform vec3 uHaze,uSun;uniform vec2 uFog;uniform float uDay,uDusk,uGloom,uLamps;uniform sampler2D uGlow;uniform vec4 uGrid;
void main(){float v=vN.y*.7+dot(vN.xz,uSun.xz)*.3*uDay;float s=v>.56?1.:v>.22?.90:v>-.1?.76:.62;vec3 c=vC*s*mix(vec3(.20,.29,.48),mix(vec3(1.),vec3(1.05,.86,.76),uDusk),uDay)*(1.-.25*uGloom*uDay);
 float p=texture2D(uGlow,(floor(vP.xz)+.5-uGrid.xy)/uGrid.zw).r;c+=vC*vec3(1.,.86,.62)*floor(p*5.)/5.*uLamps*s*.6;
 c=mix(c,uHaze,clamp((vD-uFog.x)/(uFog.y-uFog.x),0.,1.));gl_FragColor=vec4(c,1.);}`})
const PUFFS=460,puffs=(()=>{const parts=[[0,0,0,.66,.74,.66,1],[0,-.05,0,.94,.44,.6,.95],[0,-.05,0,.6,.44,.94,.9],[.05,.35,-.04,.42,.24,.42,.8],[.33,.13,.23,.34,.34,.34,.62],[-.31,.17,.25,.36,.32,.32,.7],[-.27,.1,-.31,.34,.36,.32,.55],[.28,.2,-.26,.32,.3,.34,.66]],pos=[],mid=[],soft=[],last=[],idx=[],q=V3()
 for(const [x,y,z,w,h,d,l] of parts){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,at=pos.length/3;for(let i=0;i<p.count;i++){const a=n.getX(i),b=n.getY(i),c=n.getZ(i);pos.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);mid.push(x*.7,y*.7,z*.7);q.set(x+a*w/2,(y+b*h/2)*1.2,z+c*d/2).normalize().multiplyScalar(.7).add(V3(a,b,c).multiplyScalar(.6)).normalize();soft.push(q.x,q.y,q.z);last.push(l)}for(const e of g.index.array)idx.push(e+at)}
 const g=new T.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['aMid',mid,3],['aSoft',soft,3],['aLast',last,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(idx);g.setAttribute('aGone',new T.InstancedBufferAttribute(new Float32Array(PUFFS),1))
 const m=new T.InstancedMesh(g,puffMat,PUFFS);m.frustumCulled=false;m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(PUFFS*3),3);m.count=0;scene.add(m);return m})()
const tintOf=new Map,paint=c=>{let q=tintOf.get(c);if(!q)tintOf.set(c,q=new T.Color(c));return q}
function puff(x,y,z,size,c,i=0,gone=0){const j=puffs.count;if(j>=PUFFS||size<.1||gone>=1)return;const a=puffs.instanceMatrix.array,k=j*16,q=i&3,u=(q===0?1:q===2?-1:0)*size,s=(q===1?1:q===3?-1:0)*size,e=puffs.instanceColor.array,t=paint(c)
 a[k]=u;a[k+1]=0;a[k+2]=-s;a[k+3]=0;a[k+4]=0;a[k+5]=size;a[k+6]=0;a[k+7]=0;a[k+8]=s;a[k+9]=0;a[k+10]=u;a[k+11]=0;a[k+12]=x;a[k+13]=y;a[k+14]=z;a[k+15]=1;e[j*3]=t.r;e[j*3+1]=t.g;e[j*3+2]=t.b;puffs.geometry.attributes.aGone.array[j]=gone;puffs.count++}

// ---- The last pass: sky, wet mirror, ink lines, rain, palette
const post=new T.ShaderMaterial({uniforms:{...AIR,...uni({src:null,depthMap:null,lookup,dims:v2(),raw:0,time:0,scale:1,rain:0,flakes:0,slant:0,stars:0,flash:0,ortho:1,mirror:0,tilt:v2(),lid:1.4,shell:new T.Color(),band:new T.Color(),fwd:V3(),rgt:V3(),upw:V3(),tang:v2(),turn:0,phase:.03,sunAt:v2(),moonAt:v2(),grey:0})},glslVersion:T.GLSL3,depthTest:false,depthWrite:false,vertexShader:'out vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
precision highp float;
uniform sampler2D src,depthMap,lookup;uniform vec2 dims,tang,uFog,sunAt,moonAt,tilt;uniform vec3 fwd,rgt,upw,uSun,uMoon,uHaze;
uniform vec3 shell,band;uniform float lid,raw,time,scale,rain,flakes,slant,stars,flash,ortho,mirror,turn,phase,grey,uDay,uDusk,uCloud,uGloom;
in vec2 uvp;out vec4 outColor;
float h(vec2 a){a=mod(a,vec2(619.,641.));return fract(sin(dot(a,vec2(39.4,73.6)))*14561.93);}
float far(ivec2 p){float z=texelFetch(depthMap,clamp(p,ivec2(0),ivec2(dims)-1),0).x;return ortho<.5?.12*900./(900.-z*899.88):-200.+1100.*z;}
vec3 lin(vec3 c){return max(vec3(0.),1.055*pow(max(c,vec3(0.)),vec3(.4166667))-.055);}
const vec3 DAY[7]=vec3[7](vec3(.88,.94,.90),vec3(.76,.89,.90),vec3(.63,.83,.88),vec3(.52,.76,.85),vec3(.42,.68,.81),vec3(.35,.61,.77),vec3(.30,.55,.73));
const vec3 DUSK[7]=vec3[7](vec3(1.,.85,.62),vec3(1.,.74,.53),vec3(.94,.60,.50),vec3(.78,.49,.55),vec3(.58,.43,.58),vec3(.43,.38,.57),vec3(.33,.33,.53));
const vec3 NIGHT[7]=vec3[7](vec3(.26,.35,.52),vec3(.20,.29,.47),vec3(.165,.245,.41),vec3(.13,.20,.35),vec3(.105,.165,.30),vec3(.085,.135,.26),vec3(.07,.11,.22));
vec2 cloud(vec2 q,float px){float n=4.+8.*uCloud,span=ortho<.5?6.2832:2.1;vec2 o=vec2(0.);
 for(int i=0;i<12;i++){float f=float(i);if(f>=n)break;float w=.10+.20*h(vec2(f,3.)),x=mod(q.x-h(vec2(f,1.))*span-time*(.0016+.0011*h(vec2(f,8.)))+span*.5,span)-span*.5;if(abs(x)>w)continue;
  float base=ortho<.5?.07+.62*h(vec2(f,2.))*h(vec2(f,2.)):-.1+.92*h(vec2(f,2.)),col=floor(x/.021),r=1.-(col*.021/w)*(col*.021/w),top=floor((r*(.35+.65*h(vec2(col,f*7.))))*(.05+.12*h(vec2(f,5.)))/.012)*.012,y=q.y-base;if(y>-px&&y<top)o=vec2(1.,y>top*.45?1.:.55);}
 return o;}
vec3 sky(vec2 uv){vec2 n=uv*2.-1.,way,one;float el,az,px=2.2/dims.y;
 if(ortho<.5){vec3 d=normalize(fwd+rgt*n.x*tang.x+upw*n.y*tang.y),m=normalize(fwd+upw*n.y*tang.y);el=asin(clamp(m.y,-1.,1.));az=atan(fwd.x,-fwd.z)+atan(n.x*tang.x);way=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));one=vec2(1./max(.3,cos(way.y)),1.)*2.*tang.y/dims.y;}
 else{el=mix(-.12,.98,uv.y);az=uv.x*1.15*dims.x/dims.y*.8+turn;way=vec2(az,el);one=vec2(.92,1.1)/dims.y;}
 float kf=clamp(floor((el*7.2+.35)*2.)*.5,0.,6.);int k=int(kf),k2=min(k+1,6);float kr=fract(kf);vec3 day=mix(DAY[k],DAY[k2],kr);float g=dot(day,vec3(.33));day=mix(day,vec3(g)*vec3(.92,.98,1.03)*.97,uCloud*uCloud*.85);
 vec3 c=mix(mix(NIGHT[k],NIGHT[k2],kr),mix(day,mix(DUSK[k],DUSK[k2],kr),uDusk*(1.-uCloud*.5)),uDay);
 if(stars>.02&&way.y>.05){vec2 cell=floor(way*17.),o=vec2(h(cell),h(cell+9.))*.8+.1,e=abs(way*17.-cell-o)/17./one;float m=h(cell+21.),s=(m-mix(.985,.72,smoothstep(.05,.8,way.y)))*8.;if(s>1.-stars&&max(e.x,e.y)<.5)c=s>1.7?vec3(.76,.87,.90):vec3(.54,.61,.77);}
 vec2 sd=ortho<.5?vec2((mod(way.x-atan(uSun.x,-uSun.z)+3.1416,6.2832)-3.1416)*cos(way.y),way.y-asin(uSun.y)):(uv-sunAt)*vec2(dims.x/dims.y,1.)*.95;
 float D=length(floor(sd/px+.5)*px);if(uCloud<.9&&uDay>.05){if(D<(ortho<.5?.058:.038))c=mix(vec3(1.,.96,.80),vec3(1.,.80,.50),uDusk);else if(D<(ortho<.5?.082:.056))c=mix(c,mix(vec3(1.,.97,.86),vec3(1.,.77,.52),uDusk),.45);}
 vec2 md=ortho<.5?vec2((mod(way.x-atan(uMoon.x,-uMoon.z)+3.1416,6.2832)-3.1416)*cos(way.y),way.y-asin(uMoon.y)):(uv-moonAt)*vec2(dims.x/dims.y,1.)*.95;md=floor(md/px+.5)*px;
 if(uDay<.5&&uCloud<.9&&length(md)<.036)c=length(md-vec2(phase,.010))<.033?mix(c,vec3(.36,.44,.60),.5):vec3(.96,.95,.86);
 vec2 q=cloud(vec2(az,el),px);if(q.x>0.){vec3 hi=mix(vec3(.37,.42,.52),mix(vec3(1.,.985,.94),vec3(1.,.83,.68),uDusk),uDay),lo=mix(vec3(.26,.33,.48),mix(vec3(.84,.90,.92),vec3(.86,.60,.62),uDusk),uDay),z=q.y>.9?hi:lo;c=mix(z,vec3(dot(z,vec3(.33)))*.93,uCloud*uCloud*.7);}
 return c*(1.-.3*uGloom*uDay)+flash*.5;}
void main(){ivec2 p=clamp(ivec2(uvp*dims),ivec2(0),ivec2(dims)-1);vec2 uv=(vec2(p)+.5)/dims;float d=far(p);vec3 c;vec4 s=texelFetch(src,p,0);
 if(d>=(ortho<.5?890.:896.))c=sky(uv);
 else{c=lin(s.rgb);
  // Wet tarmac: walk up the picture until something stands in the way of the mirrored ray, and show it there
  if(s.a<.96&&mirror>.02){float wet=(1.-s.a)/.6;int px=max(1,int(scale)),slip=(int(floor(h(vec2(float(p.y/(3*px)),floor(time*1.6)))*3.))-1)*px;vec3 m=mix(mix(vec3(.17,.24,.40),vec3(.60,.72,.79),uDay),vec3(.95,.70,.54),uDusk*uDay*.7);bool hit=false;ivec2 o=p;float e=0.;
   if(ortho<.5){vec2 n=uv*2.-1.;vec3 way=fwd+rgt*n.x*tang.x+upw*n.y*tang.y,P=way*d,R=normalize(vec3(way.x,-way.y,way.z));float t=.22;
    for(int i=0;i<34;i++){t*=1.13;vec3 Q=P+R*t;float z=dot(Q,fwd);if(z<.2)break;vec2 q=vec2(dot(Q,rgt)/tang.x,dot(Q,upw)/tang.y)/z;if(max(abs(q.x),abs(q.y))>.995)break;o=ivec2((q*.5+.5)*dims)+ivec2(slip,0);e=far(o);if(e<z-.05&&e>z-.35-t*.22&&texelFetch(src,o,0).a>.965){hit=true;break;}}}
   else{int leap=max(px,int(ceil(tilt.y)));
    for(int i=1;i<52;i++){int q=i*leap;o=ivec2(p.x+slip,p.y+q);if(o.y>=int(dims.y))break;float want=d+float(q)*tilt.x;e=far(o);
     // A thin pole gives a row of loose dots, so only things at least three squares wide are mirrored
     if(e<want-.15&&e>want-3.4&&texelFetch(src,o,0).a>.965&&abs(far(o+ivec2(px,0))-e)<1.6&&abs(far(o-ivec2(px,0))-e)<1.6){hit=true;break;}}}
   if(hit){vec4 k=vec4(lin(texelFetch(src,o,0).rgb),1.)*1.5;for(int j=0;j<4;j++){ivec2 r=clamp(o+(j==0?ivec2(2,0):j==1?ivec2(-2,0):j==2?ivec2(0,2):ivec2(1,-1))*px,ivec2(0),ivec2(dims)-1);vec4 t=texelFetch(src,r,0);if(t.a>.965&&abs(far(r)-e)<2.5)k+=vec4(lin(t.rgb),1.);}m=k.rgb/k.a;}
   c=mix(c,m,wet*(hit?mix(.80,ortho<.5?.58:.42,uDay):.22));}
  if(raw<.5){float edge=0.;for(int k=0;k<4;k++){ivec2 o=k==0?ivec2(1,0):k==1?ivec2(0,-1):k==2?ivec2(0,1):ivec2(-1,0);float e=far(p+o)-d;edge=max(edge,smoothstep(ortho<.5?max(.15,d*.03):.95,ortho<.5?max(.36,d*.078):2.6,e)*(k<2?1.:.5));}
   edge*=1.-.96*smoothstep(uFog.x,uFog.y,d);if(s.a>.965)edge*=max(0.,1.-(1.-s.a)*36.);c=mix(c,c*vec3(.42,.45,.53)+vec3(.02,.03,.05),edge*.72);}}
 c*=1.-.18*grey;
 vec2 f=floor(vec2(p)/scale);
 if(rain>.03)for(int i=0;i<2;i++){float z=float(i),l=14.+z*9.;vec2 r=vec2(floor(f.x+f.y*slant*(1.+z*.3)),f.y+floor(time*(200.+z*90.)));float a=h(vec2(r.x,z)),k=floor((r.y+a*97.)/(l*5.));if(h(vec2(r.x,k+z*31.))<rain*(.20-z*.07)&&mod(r.y+a*97.,l*5.)<l*.55)c=mix(c,mix(vec3(.45,.55,.72),vec3(.86,.93,.96),uDay),.44);}
 if(flakes>.03)for(int i=0;i<3;i++){float z=float(i),g=17.+z*6.;vec2 r=f+vec2(floor(time*(slant*26.+4.*sin(z*2.))*(1.+z*.4)),floor(time*(16.+z*11.)));r.x+=floor(3.*sin(r.y*.05+z));vec2 q=floor(r/g);float a=h(q+z*7.);vec2 e=r-q*g-floor(vec2(h(q+1.),h(q+2.))*(g-3.));float w=1.+step(1.5,z);if(a<flakes*.7&&e.x>=0.&&e.y>=0.&&e.x<w&&e.y<w)c=mix(c,mix(vec3(.62,.70,.86),vec3(1.),uDay),.9);}
 if(lid<1.35){float x=(uv.x-.5)*2.,y=(uv.y-.5)*2.,sx=floor(abs(x)*28.)/28.,open=lid*(1.-.34*sx*sx*sx)-max(0.,sx-.86)*2.2*(1.3-lid),e=abs(y)-open;
  if(e>0.){c=e<.035?vec3(.86,.90,.94):e<.10?vec3(.10,.12,.17):e<.30?vec3(.17,.20,.27)*(mod(floor(x*26.),4.)<1.?1.25:1.):e<.36?band:e<.62?shell:e<.70?shell*.78:e<.80?band:shell*.7;if(y>0.&&e>.36&&e<.62&&x>-.62&&x<-.2)c=min(vec3(1.),c*1.25+.08);}}
 if(raw<.5){ivec3 v=ivec3(round(clamp(c,0.,1.)*31.));c=texelFetch(lookup,ivec2(v.x+v.y*32,v.z),0).rgb;}
 outColor=vec4(c,1.);}`})
const postScene=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1),lens=post.uniforms;postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
let buffer,boxW=1,boxH=1,aspect=1
function size(){const box=$('scene'),d=min(devicePixelRatio||1,1.75);if(!box.clientWidth||!box.clientHeight)return
 const {w,h}=artFit(box,canvas,O.raw),rw=O.raw?round(box.clientWidth*d):w,rh=O.raw?round(box.clientHeight*d):h
 renderer.setPixelRatio(1);renderer.setSize(rw,rh,false);buffer?.dispose();buffer=new T.WebGLRenderTarget(rw,rh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(rw,rh,T.UnsignedIntType),samples:O.raw?4:0})
 lens.src.value=buffer.texture;lens.depthMap.value=buffer.depthTexture;lens.dims.value.set(rw,rh);lens.scale.value=O.raw?max(1,rw/w):1;lens.raw.value=+O.raw;const r=canvas.getBoundingClientRect();boxW=r.width||box.clientWidth;boxH=r.height||box.clientHeight;aspect=rw/rh}

// ---- The hills. One height function makes the ground, the lake bed and what the track lies on.
async function createLand({T,scene,mat,lit,shape,settle,uni}){
 let seed=7291
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),any=a=>a[floor(rand()*a.length)]
 const hash=(x,z)=>{let n=Math.imul(x|0,374761393)+Math.imul(z|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
 const noise=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
 const plate=(x,z,w=92,d=51,r=9)=>{const a=max(abs(x)-w/2+r,0),b=max(abs(z)-d/2+r,0);return hypot(a,b)-r+min(max(abs(x)-w/2+r,abs(z)-d/2+r),0)}

 // The floating island holds the whole circuit. This is its edge, walked once round and rounded off.
 const EDGE=(()=>{let p=[[-48,27.4],[-12,28.4],[42,27],[55,20],[60,4],[59,-22],[61,-44],[53,-61],[34,-66],[8,-67],[-10,-71],[-36,-74],[-55,-71],[-68,-60],[-72,-42],[-70,-20],[-72,0],[-64,16]];for(let k=0;k<3;k++)p=p.flatMap((a,i)=>{const c=p[(i+1)%p.length];return [[mix(a[0],c[0],.25),mix(a[1],c[1],.25)],[mix(a[0],c[0],.75),mix(a[1],c[1],.75)]]});return p.map(([x,z],i)=>{const q=(noise(x*.13+7,z*.13)-.5)*3.2;return [x*(1+q/70),z*(1+q/60)]})})()
 function coast(x,z){let d=1e9,inside=false;for(let i=0,j=EDGE.length-1;i<EDGE.length;j=i++){const [a,b]=EDGE[j],p=EDGE[i][0]-a,q=EDGE[i][1]-b,k=cl(((x-a)*p+(z-b)*q)/(p*p+q*q));d=min(d,(x-a-k*p)**2+(z-b-k*q)**2);if(b>z!==EDGE[i][1]>z&&x<a+(z-b)/q*p)inside=!inside}return sqrt(d)*(inside?-1:1)}
 await breathe()
 const coastMap=(()=>{const w=178,h=166,px=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++)px[(j*w+i)*4]=round(cl(coast(i-91.5,j-91.5)/24+.5)*255);const t=new T.DataTexture(px,w,h);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})()

 // Distance to the track, and how high the track is around there, on a one unit grid
 const G={x0:-76,z0:-84,w:152,h:120},near=new Float32Array(G.w*G.h),high=new Float32Array(G.w*G.h)
 for(let j=0;j<G.h;j++){if(j%40===0)await breathe();for(let i=0;i<G.w;i++){const x=G.x0+i,z=G.z0+j;let best=1e9,sum=0,w=0;for(let k=0;k<TR.n;k+=3){const d=(TR.x[k]-x)**2+(TR.z[k]-z)**2;if(d<best)best=d;const q=1/(d+1.5)**3;w+=q;sum+=q*TR.y[k]}near[j*G.w+i]=sqrt(best);high[j*G.w+i]=sum/w}}
 const read=(a,x,z)=>{const u=cl(x-G.x0,0,G.w-1.01),v=cl(z-G.z0,0,G.h-1.01),i=floor(u),j=floor(v),p=j*G.w+i;return mix(mix(a[p],a[p+1],u-i),mix(a[p+G.w],a[p+G.w+1],u-i),v-j)}
 const inGrid=(x,z)=>x>G.x0&&x<G.x0+G.w-1&&z>G.z0&&z<G.z0+G.h-1
 const toTrack=(x,z)=>inGrid(x,z)?read(near,x,z):40
 const roadZ=x=>34+3*sin(x*.026+.4),WL=.55,river=[[-68,-30],[-82,-20],[-90,0],[-93,24],[-99,46],[-112,80],[-128,140]]
 function toRiver(x,z){let b=1e6;for(let i=1;i<river.length;i++){const [u,v]=river[i-1],p=river[i][0]-u,q=river[i][1]-v,k=cl(((x-u)*p+(z-v)*q)/(p*p+q*q));b=min(b,hypot(x-u-k*p,z-v-k*q))}return b}
 const LANES=[[[60,34],[60,14]],[[31,35],[31,24]],[[-22,-61],[-40,-60],[-58,-62],[-80,-66],[-120,-60]],[[-47,34],[-47,42]]]
 function toLane(x,z){let b=1e6;for(const l of LANES)for(let i=1;i<l.length;i++){const [u,v]=l[i-1],p=l[i][0]-u,q=l[i][1]-v,k=cl(((x-u)*p+(z-v)*q)/(p*p+q*q));b=min(b,hypot(x-u-k*p,z-v-k*q))}return b}
 // Uneven parcels: the nearest of a scattered set of points, and how close the border to the next one is
 function parcel(x,z,out){const s=25,i=floor(x/s),j=floor(z/s);let a=1e9,b=1e9;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const X=(i+p+.15+.7*hash(i+p,j+q))*s,Z=(j+q+.15+.7*hash(i+p+50,j+q))*s,d=hypot(x-X,(z-Z)*1.15);if(d<a){b=a;a=d;out.id=hash(i+p+9,j+q+4);out.x=X;out.z=Z}else if(d<b)b=d}out.edge=b-a;return out}
 const P0={},at={}
 // Kinds of ground: 0 mown, 1 meadow, 2 wood floor, 3 wheat, 4 green rows, 5 hay, 6 vines, 7 gravel, 8 track of earth, 9 camp, 10 shore, 11 village, 12 parking
 function ground(x,z){
  const w1=noise(x*.024+4,z*.024)-.5,w2=noise(x*.07+31,z*.07)-.5,isle=plate(x,z),d=toTrack(x,z)
  let h=ease((-z-23)/36)*(5.4+w1*6+w2*1.6)
  const back=-z-68+w1*26;if(back>0)h+=min(34,back*(.2+.62*noise(x*.017+5,3))+w2*min(5,back*.12))
  const side=max(x-78,-x-104)+w1*20;if(side>0)h+=min(22,side*.3)
  if(z>26)h+=ease((z-26)/26)*(1.2+w1*7+w2*1.2);h*=ease((isle+1)/12)
  let k=1;const e=hypot((x+60)/13,(z+37)/11.5)+w2*.28,rv=toRiver(x,z)-3.4-w2*1.6,shore=min((e-1)*11,rv)
  if(shore<7)h=shore<0?WL-.3+max(-2,shore*.5):mix(WL-.3,max(h,WL+.35),ease(shore/6))
  const T1=d<14?ease((d-4.2)/8):1;if(T1<1)h=mix(read(high,x,z)-.05,h,T1)
  const rd=abs(z-roadZ(x)),ln=toLane(x,z);if(rd<9){const y=max(.02,WL*.6+.3*ease((-x-70)/20));h=mix(y,h,ease((rd-2.6)/6))}
  if(isle<0)h=0
  parcel(x,z,P0)
  if(shore<1.2)k=10
  else if(isle<.2)k=0
  else if(d<8.6)k=0
  else if(rd<2.7||ln<1.7)k=8
  else if(x>51.5&&x<70.5&&z>-8&&z<14.5)k=12
  else if(x>-13&&x<6.5&&z>-46.5&&z<-26&&d>6||x>-66&&x<-36&&z>40&&z<58)k=9
  else if(x>-50&&x<-19&&z<-50&&z>-70&&d>6)k=11
  else if(x>4&&x<48&&z>40&&z<66)k=6
  else if(back>14)k=noise(x*.05,z*.05+8)>.36?2:1
  else if(z<-20||abs(x)<74&&z<24){const f=noise(x*.052+60,z*.052);k=f>.56&&d>11?2:1;if(x>46&&z<-22&&d>9)k=2;if(x>-12&&x<46&&z<-58&&d>9)k=noise(x*.09,z*.09)>.3?2:1}
  else{const q=P0.id;k=q<.2?3:q<.38?4:q<.5?5:q<.64?2:1}
  if(k===1&&(z<-20||abs(x)<74&&z<24))P0.edge=9
  at.h=h;at.k=k;at.d=d;at.isle=isle;at.shore=shore;at.rd=rd;at.ln=ln;at.edge=P0.edge;at.id=P0.id;at.back=back;return at}
 // Gravel on the outside of the tight bends
 const gravel=(x,z,d)=>{if(d>8.2||d<3.7)return false;let best=1e9,k=0;for(let i=0;i<TR.n;i+=6){const q=(TR.x[i]-x)**2+(TR.z[i]-z)**2;if(q<best){best=q;k=i}}const c=TR.k[k],side=(x-TR.x[k])*sin(TR.a[k])+(z-TR.z[k])*cos(TR.a[k]);return abs(c)>.055&&side*c>0&&d<4.1+4.4*cl((abs(c)-.05)/.05)}

 // ---- Boxes
 const land=new T.Group(),isle=new T.Group(),life=new T.Group(),cube=new T.BoxGeometry(),body=new T.Object3D(),colors=new Map(),sets=[]
 scene.add(land,isle,life)
 function batch(group,n,material=mat,moves=false,shadow=true){const b=new T.InstancedMesh(cube,material,n);b.frustumCulled=false;b.count=0;b.receiveShadow=material===mat;b.castShadow=shadow&&material===mat;b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);group.add(b);sets.push(b);if(moves)b.instanceMatrix.setUsage(T.DynamicDrawUsage);return b}
 const tint=c=>{let q=colors.get(c);if(!q){q=new T.Color(c);colors.set(c,q)}return q}
 let b,local=false
 function box(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
  if(b.count>=b.instanceMatrix.count){b.full=true;return}
  const a=b.instanceMatrix.array,j=b.count++*16,cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz),cx=cos(rx),sx=sin(rx)
  const A=cy*cz*w,B=sz*w,C=-sy*cz*w,D=(sy*sx-cy*sz*cx)*h,E=cz*cx*h,F=(sy*sz*cx+cy*sx)*h,H=(cy*sz*sx+sy*cx)*d,I=-cz*sx*d,J=(cy*cx-sy*sz*sx)*d
  if(local){const q=body.matrix.elements;for(let i=0;i<3;i++){const u=q[i],v=q[i+4],l=q[i+8];a[j+i]=u*A+v*B+l*C;a[j+i+4]=u*D+v*E+l*F;a[j+i+8]=u*H+v*I+l*J;a[j+i+12]=u*x+v*y+l*z+q[i+12]}}
  else{a[j]=A;a[j+1]=B;a[j+2]=C;a[j+4]=D;a[j+5]=E;a[j+6]=F;a[j+8]=H;a[j+9]=I;a[j+10]=J;a[j+12]=x;a[j+13]=y;a[j+14]=z}
  a[j+3]=a[j+7]=a[j+11]=0;a[j+15]=1;const q=tint(c),e=b.instanceColor.array,i=(b.count-1)*3;e[i]=q.r;e[i+1]=q.g;e[i+2]=q.b}
 const pose=(x,y,z,yaw=0,roll=0,pitch=0,size=1)=>{body.position.set(x,y,z);body.scale.setScalar(size);body.rotation.set(pitch,yaw,roll,'YXZ');body.updateMatrix();local=true},free=()=>{local=false}
 const world=(x,y,z)=>{if(!local)return [x,y,z];const v=new T.Vector3(x,y,z).applyMatrix4(body.matrix);return [v.x,v.y,v.z]}
 const wild=batch(land,15000),built=batch(land,9000),garden=batch(isle,3200),glow=batch(scene,900,lit,false,false),moving=batch(land,900,mat,true),bright=batch(land,260,lit,true),animals=batch(life,260,mat,true)
 glow.on=new Float32Array(900);glow.geometry=cube.clone();glow.geometry.setAttribute('aOn',new T.InstancedBufferAttribute(glow.on,1))
 const cut={on:false}
 const lamp=(x,y,z,w,h,d,c=0xffc658,on=.25)=>{const was=b;b=glow;if(b.count<900){glow.on[b.count]=on+rand()*.2+(cut.on?10:0);box(x,y,z,w,h,d,c)}b=was}

 const neon=(f,on)=>{const was=b,n=glow.count;b=glow;f();for(let i=n;i<glow.count;i++)glow.on[i]=on+(cut.on?10:0);b=was}
 // Spring, summer, autumn, winter
 const S4=(...r)=>r
 const earth=[/*0 mown*/S4(0x74a44b,0x669946,0x9a9a4a,0x94a282),/*1 meadow*/S4(0x67984a,0x588a46,0x91834a,0x8b957c),/*2 wood floor*/S4(0x437a45,0x3a6d40,0x745f38,0x64745f),/*3 wheat*/S4(0x7fa14e,0xb3a052,0xa3834a,0x9f9a80),/*4 rows*/S4(0x739c4c,0x578545,0x94804a,0x8a8f74),/*5 hay*/S4(0x78a04e,0xa39c55,0xa08a50,0x9c997c),/*6 vines*/S4(0x8d7a5a,0x837356,0x8a6d4c,0x8f8571),/*7 gravel*/S4(0xd9c092,0xdcc395,0xd2b88b,0xc9bfa9),/*8 lane*/S4(0x767d86,0x7a818a,0x777b82,0x7d848c),/*9 camp*/S4(0x7aa850,0x74a04c,0x9b8d4e,0x929a80),/*10 shore*/S4(0xc6b27f,0xcbb783,0xbda877,0xb3ac97),/*11 village*/S4(0xb7b77f,0xbdb57c,0xbba573,0xaaa58c),/*12 parking*/S4(0x7d9850,0x829350,0x978950,0x949a80),/*13 flowers*/S4(0xffe07a,0xf6b85a,0xd98a4a,0xa39a80)]
 const tones=[/*0 grass tuft*/S4(0x74aa42,0x679b3d,0xa58d40,0x8b9672),/*1..3 pine*/S4(0x2f6b4c,0x2b6447,0x2f5f48,0x3a665a),S4(0x3c7d50,0x36754a,0x3d6e46,0x4b7565),S4(0x549152,0x4c8748,0x588147,0x66897a),/*4..6 round*/S4(0x4f8c44,0x3d7a3e,0xa9502c,0x7a7060),S4(0x62a04c,0x4d8b44,0xc87034,0x877c66),S4(0xf3bccb,0x73b04e,0xf0ab44,0xa3967c),/*7 hedge*/S4(0x4f8f46,0x427f3f,0x7f7a3a,0x67755a),/*8 vine*/S4(0x7fb04a,0x5c9440,0xb5472f,0x7b6650),/*9 golden tree*/S4(0x9ac24e,0x7fae46,0xf0b43c,0x9c8d6c)]
 const kinds={wild:[],garden:[]}
 const grown=(x,y,z,w,h,d,t,ry=0)=>{(b===garden?kinds.garden:kinds.wild)[b.count]=t+1;box(x,y,z,w,h,d,tones[t][1],ry)}
 const bark=0x74523c,white=0xfff9e6,cream=0xf6e6c0,red=0xd8432f,ink=0x263247,iron=0x5d6b7a,stone=0xb9b2a0,wood=0x9a6d45,gold=0xffc658,glass=0x3f6f8a,grey=0x8a93a0
 function pine(x,z,h,y=ground(x,z).h){box(x,y+h*.16,z,.14*h**.7,h*.36,.14*h**.7,bark);for(let i=0;i<3;i++){const w=h*(.5-.13*i);grown(x,y+h*(.38+.24*i),z,w,h*.3,w,1+i)}}
 function round1(x,z,h,y=ground(x,z).h){const w=h*.74,t=rand()<.14?9:0;box(x,y+h*.2,z,.17*h**.6,h*.44,.17*h**.6,bark);grown(x,y+h*.55,z,w,h*.42,w*.94,t||4);grown(x+w*.14,y+h*.84,z+w*.1,w*.64,h*.26,w*.62,t||5);grown(x-w*.24,y+h*.70,z+w*.3,w*.44,h*.28,w*.42,h>3.6&&rand()<.3?6:5)}
 const hedge=(x,z,s,y=ground(x,z).h)=>{grown(x,y+s*.34,z,s*1.25,s*.84,s,7);if(rand()<.4)grown(x+.2,y+s*.86,z,s*.7,s*.3,s*.6,5)}
 const tuft=(x,z,y,n=3)=>{for(let j=0;j<n;j++)grown(x+(rand()-.5)*1.3,y+.16,z+(rand()-.5)*1.3,.2,.3+rand()*.24,.2,0)}

 // ---- The ground, one sheet that is fine nearby and coarse far away. It is painted in squares, see EARTH.
 const sheetMat=new T.MeshLambertMaterial(),sheets=[],NEARBY=[-92,86,-92,74]
 async function sheet(x0,x1,z0,z1,step,texel,hole,drop){
  await breathe()
  const nx=round((x1-x0)/step)+1,nz=round((z1-z0)/step)+1,pos=new Float32Array(nx*nz*3),idx=[]
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*step,z=z0+j*step,e=(j*nx+i)*3;pos[e]=x;pos[e+1]=ground(x,z).h-drop;pos[e+2]=z}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,x=x0+i*step,z=z0+j*step;if(hole&&x>hole[0]&&x+step<hole[1]&&z>hole[2]&&z+step<hole[3])continue;idx.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
  const w=Math.ceil((x1-x0)/texel),h=Math.ceil((z1-z0)/texel),px=new Uint8Array(w*h*4);for(let j=0;j<h;j++){if(j%90===0)await breathe();for(let i=0;i<w;i++){const x=x0+(i+.5)*texel,z=z0+(j+.5)*texel,g=ground(x,z);px[(j*w+i)*4]=(!hole&&g.d<8.4&&gravel(x,z,g.d)?7:g.k)*18;px[(j*w+i)*4+1]=cl(g.d/20)*255;px[(j*w+i)*4+2]=g.id*255}}
  const tex=new T.DataTexture(px,w,h);tex.needsUpdate=true;const m=new T.Mesh(geo,sheetMat);m.receiveShadow=true;m.frustumCulled=false
  m.onBeforeRender=()=>{sheetU.uKind.value=tex;sheetU.uSpan.value.set(x0,z0,w*texel,h*texel);sheetMat.uniformsNeedUpdate=true};(hole?land:scene).add(m);sheets.push(m)}
 const sheetU=uni({uKind:null,uSpan:new T.Vector4(),uTone:earth.map(()=>new T.Color()),uSnowed:0,uOnly:0})
 const EARTH=`#include <color_fragment>
 {vec2 cell=floor(vWat.xz*2.5),g=cell/2.5+.2;vec4 q=texture2D(uKind,(g-uSpan.xy)/uSpan.zw);int k=int(q.r*255./18.+.5);float n=n7(g*.07+3.),w=n7(g*.26+40.),f=h7(cell),off=q.g*20.;if(uOnly>.5&&k==12)k=1;if(uOnly>.5&&k==8&&g.x>50.)k=1;vec3 c=uTone[k];
  if(uOnly>.5&&coast(g)>0.)discard;
  if(k==0){float s=sin((g.x*.81+g.y*.59)*1.02);c*=s>0.?1.035:.975;if(f>.975)c*=.94;if(off<4.6&&w>.45)c*=.88;}
  else if(k==1){c*=n>.60?1.09:n<.36?.91:1.;if(w<.30)c*=.94;if(f>.965)c*=.88;else if(f<.007*step(.5,n))c=uTone[13];}
  else if(k==2){c*=w>.55?1.08:.94;if(f>.93)c*=.86;}
  else if(k==3){float a=q.b*3.,r=sin((g.x*cos(a)+g.y*sin(a))*3.9);c*=r>.55?.86:1.03;if(n>.62)c*=1.05;}
  else if(k==4){float a=q.b*7.,r=sin((g.x*cos(a)+g.y*sin(a))*2.6);c*=r>.1?1.10:.80;}
  else if(k==5){float a=q.b*5.,r=sin((g.x*cos(a)+g.y*sin(a))*1.25);c*=r>0.?1.05:.95;if(f>.96)c*=.9;}
  else if(k==6){if(w>.6)c*=.93;if(f>.94)c*=.88;}
  else if(k==7){if(f>.80)c*=.92;if(w>.62)c*=1.05;}
  else if(k==8){if(w>.55)c*=.93;if(f>.94)c*=.9;}
  else if(k==9){c*=n>.55?1.07:.97;if(w>.66)c=mix(c,uTone[8],.45);if(f>.96)c*=.9;}
  else if(k==10){if(w>.55)c*=.92;if(f>.9)c*=.9;}
  else if(k==11){c*=w>.6?.93:1.02;if(f>.95)c*=.9;}
  else if(k==12){float r=mod(g.y+8.,7.4);c=r<2.?mix(c,uTone[8],.7):c*(w>.6?.94:1.03);}
  if(uSnowed>.01){float m=.5+.42*(n-.5)*2.+.24*(w-.5);m=min(m,.76);if(k==0&&off<4.4)m+=.3;if(k==8)m=.62+.5*(w-.5);vec3 snow=n>.60?vec3(.84,.89,.95):n>.44?vec3(.75,.80,.92):vec3(.65,.71,.87);if(w>.66)snow*=.95;if(k==3||k==4||k==6)snow*=.92+.10*step(0.,sin(g.x*2.));if(k==8)snow*=vec3(.80,.84,.88);c=mix(c,snow,smoothstep(m-.10,m+.10,uSnowed*1.2)*.95);}
  diffuseColor.rgb=c;}`
 sheetMat.onBeforeCompile=s=>{Object.assign(s.uniforms,sheetU);shape(s,true);s.fragmentShader='uniform sampler2D uKind;uniform vec4 uSpan;uniform vec3 uTone[14];uniform float uSnowed,uOnly;\n'+s.fragmentShader.replace('#include <color_fragment>',EARTH)};sheetMat.customProgramCacheKey=()=>'bb-sheet'
 await sheet(...NEARBY,1.6,.5,null,0);await sheet(-262,256.4,-262,210,5.4,1.8,[NEARBY[0]+6,NEARBY[1]-6,NEARBY[2]+6,NEARBY[3]-6],.15)
 const under=sheets[0]

 // ---- Tarmac: the lap, the pit lane and the short link, painted along their length
 const tarU=uni({uWet:0,uSnowed:0,uSweep:0,uLapN:L,uBeam:arr(9,()=>new T.Vector4()),uBeams:0}),tarMat=new T.MeshLambertMaterial()
 tarMat.onBeforeCompile=s=>{Object.assign(s.uniforms,tarU);shape(s,true)
  s.vertexShader='attribute vec4 aWay;varying vec4 vWay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWay=aWay;')
  s.fragmentShader='varying vec4 vWay;uniform float uWet,uSnowed,uSweep,uLapN;uniform vec4 uBeam[9];uniform int uBeams;float wetAt;vec3 extra;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float S=vWay.x,l=vWay.y,k=vWay.z,part=vWay.w;vec2 c2=floor(vec2(S,l)*2.5),g=c2/2.5+.2;float f=h7(c2),n=n7(floor(vWat.xz*2.5)*.13),w=n7(floor(vWat.xz*2.5)*.05+9.),e=abs(l);
   vec3 c=vec3(.105,.118,.150);c*=n>.58?1.10:n<.34?.91:1.;if(f>.965)c*=1.14;if(f<.03)c*=.86;
   if(part<.5){
    if(abs(g.y-k*0.)<9.&&e<2.7){float r=abs(g.y-vWay.z*-7.);if(r<1.15)c*=.80;}
    if(e>2.72&&e<2.98)c=vec3(.80,.78,.70);
    if(e>=2.98){float bend=abs(k);if(bend>.042)c=mod(floor(S/1.5),2.)<1.?vec3(.70,.075,.045):vec3(.83,.80,.72);else if(e>3.3)c=vec3(.25,.42,.09);else c*=.8;}
    // The line: two rows of big squares, edge to edge. Behind it eight places, each a plain bar with two short sides.
    float a=S>uLapN*.5?S-uLapN:S;if(abs(a)<1.&&e<3.)c=mod(floor(a+4.)+floor(l+4.),2.)<1.?vec3(.86,.84,.78):vec3(.035,.045,.07);
    if(a<-1.4&&a>-23.){float q=mod(-a-1.8,2.5),i=floor((-a-1.8)/2.5),z=mod(i,2.)<1.?-1.5:1.5,u=abs(l-z);if(i>=0.&&i<8.&&u<1.1&&(q<.34||u>.78&&q<1.2))c=vec3(.80,.78,.70);}
   }else if(part<1.5){ // pit lane
    if(e>1.62&&e<1.86)c=vec3(.80,.78,.70);if(e>=1.86)c*=1.15;if(abs(S+17.)<.24||abs(S-16.9)<.24)c=vec3(.86,.56,.06);
   }else{if(e>2.5&&e<2.72)c=vec3(.62,.61,.56);if(e<.12&&mod(S,3.2)<1.6)c=vec3(.62,.61,.56);}
   float pud=n7(floor(vWat.xz*2.5)*.11+20.);wetAt=uWet*(.55+.45*smoothstep(.45,.6,pud));
   c*=1.-.42*uWet*(pud>.52?1.:.7);
   if(uSnowed>.01){float m=.34+.42*(n7(floor(vec2(S*.9,l*2.5))*vec2(.07,.42)+5.)-.5)*2.+(part<1.5&&part>.5?uSweep*3.:0.)+(e<2.6?.16:0.),rut=min(abs(abs(l)-.8),abs(abs(l+.6)-1.5));vec3 pack=(rut<.34&&n<.62?vec3(.30,.38,.50):w>.5?vec3(.46,.56,.70):vec3(.40,.50,.64));if(e>2.98)pack=mix(c,vec3(.74,.82,.92),.55);c=mix(c,pack,smoothstep(m-.1,m+.1,uSnowed)*.92);wetAt*=1.-uSnowed;}if(e>2.72&&part<.5)wetAt*=.35;
   extra=vec3(0.);if(uLamps>.05){
    if(part<.5&&e>3.12&&e<3.62&&mod(S,3.2)<.62)extra=(l>0.?vec3(.62,.22,1.):vec3(.08,.85,.80))*1.5;else if(part<.5&&e>2.5&&e<3.7){float m=abs(mod(S,3.2)-.3);m=min(m,3.2-m);extra=(l>0.?vec3(.62,.22,1.):vec3(.08,.85,.80))*(m<.9?.13:.05);}
    if(part>.5&&part<1.5&&e>1.62&&e<1.86)extra=vec3(.35,.60,1.);
    for(int i=0;i<uBeams;i++){vec2 q=floor(vWat.xz*2.5)/2.5+.2-uBeam[i].xy;float a=dot(q,uBeam[i].zw),b=abs(dot(q,vec2(-uBeam[i].w,uBeam[i].z)));if(a>1.6&&a<11.&&b<.7+a*.17){float v=1.-(a-1.6)/9.4;extra+=vec3(1.,.90,.64)*(b<.35+a*.09?.34:.16)*(v>.66?1.:v>.33?.7:.35);}}
    extra*=uLamps;}
   diffuseColor.rgb=c;}`).replace('#include <opaque_fragment>','outgoingLight+=extra;\n#include <opaque_fragment>\n if(wetAt>.02)gl_FragColor.a=1.-.6*wetAt;')}
 tarMat.customProgramCacheKey=()=>'bb-tar'
 function ribbon(n,get,half,group){const pos=[],way=[],nor=[],idx=[];for(let i=0;i<=n;i++){const q=get(i);for(const s of [-1,1]){pos.push(q.x+s*half*sin(q.a),q.y,q.z+s*half*cos(q.a));nor.push(-sin(q.p||0)*cos(q.a),cos(q.p||0),sin(q.p||0)*sin(q.a));way.push(q.s,s*half,q.k,q.part)}if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}}
  const g=new T.BufferGeometry();for(const [k,a,m] of [['position',pos,3],['normal',nor,3],['aWay',way,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,m));g.setIndex(idx);const m=new T.Mesh(g,tarMat);m.receiveShadow=true;m.frustumCulled=false;group.add(m)}
 ribbon(TR.n,i=>{const j=i%TR.n;return {x:TR.x[j],y:TR.y[j]+.13,z:TR.z[j],a:TR.a[j],p:TR.p[j],k:TR.k[j],s:i*TR.ds,part:0}},3.7,scene)
 ribbon(16,i=>({x:21-i*2.5,y:.10,z:-14,a:PI,k:0,s:i*2.5,part:2}),2.9,scene)
 ribbon(98,i=>{const x=-24.5+i*.5,z=laneZ(x,99),d=laneZ(x+.3,99)-laneZ(x-.3,99);return {x,y:.115,z,a:atan2(-d,.6),k:0,s:x,part:1}},1.95,scene)

 // ---- The lake and the river. One water, moved in the shader, deep in the middle and pale at the edge.
 await breathe()
 const LB=[-134,-42,-54,142],ltex=(()=>{const w=184,h=392,px=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=ground(LB[0]+(i+.5)*.5,LB[2]+(j+.5)*.5);px[(j*w+i)*4]=g.shore<1.4?cl((WL-g.h)/2.4+.2)*255:0}const t=new T.DataTexture(px,w,h);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})()
 const waterU=uni({uBed:ltex,uBox:new T.Vector4(LB[0],LB[2],92,196),uIce:0,uDrops:0}),waterMat=new T.MeshLambertMaterial()
 waterMat.onBeforeCompile=s=>{Object.assign(s.uniforms,waterU);shape(s,true)
  s.fragmentShader='uniform sampler2D uBed;uniform vec4 uBox;uniform float uIce,uDrops;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 g=(floor(vWat.xz*2.5)+.5)/2.5;if(uClip>.5&&coast(g)>.4)discard;float d=(texture2D(uBed,(g-uBox.xy)/uBox.zw).r-.2)*2.4;if(d<-.02)discard;
   vec3 c=d>1.35?vec3(.028,.150,.245):d>.75?vec3(.035,.220,.310):d>.30?vec3(.055,.330,.390):vec3(.140,.480,.490);
   vec2 p=g+uDrift*30.;float r=n7(vec2(p.x*.20+p.y*.05,p.y*.95-uT*.55)),q=n7(p*.09+uT*.03);
   if(q>.62)c*=1.10;if(r>.76)c=mix(c,vec3(.30,.66,.68),.55);if(r>.90)c=vec3(.80,.92,.90);
   if(d<.13+.10*sin(uT*.9+g.x*.7+g.y*.5))c=mix(c,vec3(.80,.90,.86),.62);
   if(uDrops>.05){vec2 o=floor(g*1.1);float a=fract(uT*1.3+h7(o));vec2 e=fract(g*1.1)-.5;if(h7(o+7.)<uDrops*.5&&abs(length(e)-a*.5)<.12)c+=.12;}
   if(uIce>.02){float z=n7(g*.16+5.);vec3 ice=vec3(.62,.76,.86)*(z>.6?1.08:z<.35?.92:1.);if(abs(n7(g*.22+30.)-.5)<.018)ice*=.8;c=mix(c,ice,smoothstep(d*.55-.1,d*.55+.1,uIce));}
   diffuseColor.rgb=c;}`)};waterMat.customProgramCacheKey=()=>'bb-water'
 {const g=new T.PlaneGeometry(92,196);g.rotateX(-PI/2);const m=new T.Mesh(g,waterMat);m.position.set(LB[0]+46,WL,LB[2]+98);m.receiveShadow=true;land.add(m)}

 // ---- What grows
 b=wild
 const busy=[[-52,-46,-9,9],[13,36,-47,-38],[20,30,-41,-30],[-13,7,-47,-25]],clearAt=(x,z)=>!busy.some(([a,c,d,e])=>x>a&&x<c&&z>d&&z<e)
 await breathe()
 for(let X=NEARBY[0];X<NEARBY[1];X+=1.9)for(let Z=NEARBY[2];Z<NEARBY[3];Z+=1.9){
  const x=X+rand()*1.6,z=Z+rand()*1.6,g=ground(x,z),{h,k,d,edge,shore,rd,ln}=g;if(g.isle<1.4||shore<.5||d<6.6||rd<4||ln<3||!clearAt(x,z))continue
  const q=rand();if(k===2){if(q<.52)(q<.17?round1:pine)(x,z,2.6+rand()*3.2,h)}
  else if(edge<1.5&&k!==11&&k!==9&&k!==12&&k!==6){if(q<.72)hedge(x,z,1.1+rand()*.5,h);else if(q<.8)round1(x,z,2.6+rand()*2,h)}
  else if(k===1){if(q<.022)round1(x,z,2.6+rand()*2.6,h);else if(q<.036)hedge(x,z,.8+rand()*.5,h);else if(q<.12)tuft(x,z,h)}
  else if(k===5&&q<.035){b=built;box(x,h+.42,z,1.15,.84,.9,0xe2c069,rand()*3);box(x,h+.42,z,.3,.88,.94,0xc6a04e,0);b=wild}}
 for(let X=-262;X<256;X+=5.6)for(let Z=-262;Z<210;Z+=5.6){if(X>NEARBY[0]-1&&X<NEARBY[1]&&Z>NEARBY[2]-1&&Z<NEARBY[3]||hypot(X,Z)>250)continue;const x=X+rand()*4,z=Z+rand()*4,g=ground(x,z);if(g.shore<2||g.rd<5||g.ln<4)continue;if(g.k===2){if(rand()<.78)pine(x,z,4.6+rand()*4.4,g.h)}else if(g.edge<2.6&&rand()<.6)round1(x,z,3.2+rand()*2.4,g.h)}
 // Reeds round the lake
 for(let i=0;i<150;i++){const a=rand()*TAU,x=-60+cos(a)*13.2,z=-37+sin(a)*11.8,g=ground(x,z);if(g.shore>-.9&&g.shore<1&&g.d>5)for(let j=0;j<3;j++)grown(x+rand()*.8,WL+.32,z+rand()*.8,.16,.8+rand()*.5,.16,j?0:7)}
 // Vines in rows that follow the slope
 for(let r=0;r<11;r++)for(let i=0;i<20;i++){const x=6+i*2.1,z=42+r*2.15+sin(x*.09)*1.4;if(ground(x,z).k!==6)continue;const y=at.h;grown(x,y+.62,z,1.72,.72,.6,8);if(i%3===0){b=built;box(x-1,y+.6,z,.12,1.2,.12,wood);b=wild}}

 // ---- Letters, five squares high. Read from the front, left to right.
 const F5={A:['.##.','#..#','####','#..#','#..#'],B:['###.','#..#','###.','#..#','###.'],D:['###.','#..#','#..#','#..#','###.'],E:['###','#..','##.','#..','###'],F:['###','#..','##.','#..','#..'],G:['.###','#...','#.##','#..#','.##.'],H:['#..#','#..#','####','#..#','#..#'],I:['#','#','#','#','#'],K:['#..#','#.#.','##..','#.#.','#..#'],L:['#..','#..','#..','#..','###'],M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.##.','#..#','#..#','#..#','.##.'],P:['###.','#..#','###.','#...','#...'],R:['###.','#..#','###.','#.#.','#..#'],S:['.###','#...','.##.','...#','###.'],T:['###','.#.','.#.','.#.','.#.'],U:['#..#','#..#','#..#','#..#','.##.'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#...#','.#.#.','..#..','.#.#.','#...#'],Y:['#.#','#.#','.#.','.#.','.#.'],Z:['####','..#.','.#..','#...','####'],' ':['..','..','..','..','..'],1:['.#','##','.#','.#','.#'],2:['##.','..#','.#.','#..','###'],3:['##.','..#','.#.','..#','##.']}
 const wide=(t,c)=>[...t].reduce((a,k)=>a+(F5[k][0].length+1)*c,-c)
 function letters(t,x,y,z,c,col,deep=.12){let u=x-wide(t,c)/2;for(const k of t){const f=F5[k];f.forEach((row,j)=>{for(let i=0;i<row.length;i++){if(row[i]!=='#')continue;let n=1;while(row[i+n]==='#')n++;box(u+(i+n/2)*c,y+(4.5-j)*c,z,n*c,c,deep,col);i+=n}});u+=(f[0].length+1)*c}}
 const BRANDS=[['FIZZO',0xe23a2a,0xfff9e6],['WOBBLE',0x2f78dc,0xfff9e6],['PLONK',0xffc23a,0x263247],['MOOP',0x31a88b,0xfff9e6],['TWANG',0x7d4cc4,0xffe39a],['HUMBUG',0xfff3d8,0xd8432f],['SNOOZE',0x263247,0xffc658]]
 // A board that stands in the grass and faces yaw
 function board(x,z,yaw,i,c=.3){const [t,bg,fg]=BRANDS[i%7],w=wide(t,c)+c*3,y=ground(x,z).h,H=c*7,up=1.5;pose(x,y,z,yaw);for(const s of [-1,1]){box(s*(w/2-.5),up/2,0,.3,up+.4,.3,0x7a5a3c);box(s*(w/2-.5),up*.6+.4,-.7,.2,up+1.4,.2,0x7a5a3c,0,0,.5)}box(0,up+H/2,-.06,w+.44,H+.44,.3,ink);box(0,up+H/2,.12,w,H,.12,bg);box(0,up+H+.34,0,w+.7,.18,.7,white);letters(t,0,up+c,.2,c,fg,.06);for(const s of [-1,0,1])lamp(...world(s*w*.32,up+H+.18,.36),.5,.12,.3,0xffe2a0,.14);free()}

 // ---- People in the stands. They bob, wave and stand up in the shader, so a full house costs nothing.
 const fansU=uni({uCheer:0,uRoll:-9,uFull:1,uShelter:0}),fanMat=new T.MeshLambertMaterial(),FANS=3600,fanGeo=cube.clone(),aFan=new Float32Array(FANS*3);fanGeo.setAttribute('aFan',new T.InstancedBufferAttribute(aFan,3))
 fanMat.onBeforeCompile=s=>{Object.assign(s.uniforms,fansU);shape(s,true);s.vertexShader='attribute vec3 aFan;uniform float uCheer,uRoll,uFull,uShelter,uClip;uniform sampler2D uCoast;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float here=step(aFan.y,uFull),up=smoothstep(.09,.02,abs(aFan.x-uRoll)),hop=max(up,uCheer*step(.0,sin(uT*9.+aFan.y*40.)));
   if(aFan.z>1.5)here=step(aFan.y,uShelter)*step(aFan.y,uFull);else if(aFan.z>.5)here*=step(.3,hop);
   if(uClip>.5&&(texture2D(uCoast,(instanceMatrix[3].xz+92.)/vec2(178.,166.)).r-.5)*24.>-.4)here=0.;transformed*=here;transformed.y+=hop*(aFan.z>1.5?.12:.42)/max(.05,instanceMatrix[1].y);}`)};fanMat.customProgramCacheKey=()=>'bb-fans'
 const fans=new T.InstancedMesh(fanGeo,fanMat,FANS);fans.count=0;fans.frustumCulled=false;fans.castShadow=false;fans.receiveShadow=true;fans.instanceColor=new T.InstancedBufferAttribute(new Float32Array(FANS*3),3);sets.push(fans)
 const shirts=[0xe23a2a,0x2f78dc,0xf7b81c,0xef6f9d,0x7d4cc4,0x9ac943,0xff7a26,0x29b3b8,0xfff3d8,0x46566b,0xfff3d8],skins=[0xf0b98d,0xd99a6c,0x9c6440,0xf5cda6,0x7a4b32]
 function fan(x,y,z,roll){const was=b;b=fans;const r=rand(),put=(t,...q)=>{if(fans.count<FANS){aFan.set([roll,r,t],fans.count*3);box(...q)}},c=any(shirts);put(0,x,y+.42,z,.48,.72,.4,c);put(0,x,y+.95,z,.36,.36,.36,any(skins));put(1,x,y+1.2,z,.74,.42,.16,c);if(r<.62&&(floor(r*97)%2))put(2,x,y+1.62,z,1.1,.18,1.1,any(shirts));b=was}
 fan.at=fans
 // A stand: steps that rise away from the track, seats, rails, flags, and a roof over the top rows if wanted
 function stand(x,y,z,yaw,w,rows,col,{roof=false,full=.86}={}){pose(x,y,z,yaw)
  for(let i=0;i<rows;i++){const h=.7+i*.62;box(0,h/2,-i*1.02,w,h,1.04,0xb9bfc4);box(0,h+.05,-i*1.02+.12,w-.3,.12,.62,col);for(let u=-w/2+.6;u<w/2-.4;u+=.72){if(abs(mod(u+w/2,7.2)-3.6)>3.2)continue;if(rand()<full)fan(u,h+.1,-i*1.02+.05,(u+w/2)/w)}}
  const H=.7+rows*.62;box(0,H/2,-rows*1.02+.35,w+.3,H+.9,.3,0x53617a);for(let u=-w/2;u<=w/2+.1;u+=w/6)box(u,H/2+.1,-rows*1.02+.12,.24,H+1.1,.2,white);box(0,.8,.62,w,.5,.12,white)
  for(const s of [-1,1])for(let i=0;i<rows;i++)box(s*(w/2+.12),(.7+i*.62)/2+.35,-i*1.02,.16,.7+i*.62+.7,1.04,0x53617a)
  if(roof){for(let u=-w/2+.4;u<=w/2;u+=(w-.8)/4)box(u,H/2+1.6,-rows*1.02+.5,.24,H+3.2,.24,ink);box(0,H+3.2,-rows*1.02+2.1,w+.6,.26,3.8,white,0,0,.1);box(0,H+3.38,-rows*1.02+3.95,w+.6,.5,.2,col);for(let u=-w/2;u<=w/2;u+=2)box(u,H+3.38,-rows*1.02+2.1,.1,.14,3.7,0xd9d5c4,0,0,.1)}
  free()}

 b=built
 // Hill stand, inside the loop, looking down on the climb. Lake stand, outside the west hairpin.
 stand(25,ground(25,-40.4).h-.2,-40,0,20,6,0x2f78dc,{roof:true});stand(-49.4,-.05,0,PI/2,19,6,0xf7b81c)
 for(const s of [-1,1])for(let j=0;j<3;j++)box(25+s*(11+j*.3),ground(25,-42).h+1,-40-j*2,.18,3,.18,wood)
 // People on the grass banks with blankets
 for(const [cx,cz,n,r] of [[-31,-34,34,5],[38,-42,20,4],[-47,-24,16,3.5],[16,-25,16,3.4],[-3,-50.5,16,4],[53,-32,12,3]])for(let i=0;i<n;i++){const x=cx+(rand()-.5)*r*2.4,z=cz+(rand()-.5)*r*1.6,g=ground(x,z);if(g.d<6||g.shore<1)continue;if(i%4===0)box(x,g.h+.05,z,1.7,.08,1.3,any(shirts),rand());fan(x,g.h,z,(x+70)/140)}

 // ---- The village on the hill
 const walls=[0xf5e4bd,0xe9c49a,0xf8efd9,0xdcd3b8,0xf0d3a8],tiles=[0xc2553a,0xa9452f,0xd0693f,0x8f4a3a],pools=[]
 const pool=(x,z,r,k=1)=>pools.push([x,z,r,k])
 function house(x,z,w,d,h,yaw,wall,tile){const y=ground(x,z).h;pose(x,y,z,yaw);box(0,h/2-.3,0,w,h+.6,d,wall);box(0,.12,0,w+.24,.5,d+.24,stone)
  for(let j=0;j<4;j++)box(0,h+.2+j*.42,0,w+.5,.46,(d+.8)*(1-j*.25),j===3?0x8a3a2a:tile);box(w*.28,h+1.5,-d*.12,.5,1.5,.5,0xa06a52)
  box(0,.8,d/2+.05,.8,1.6,.14,any([0x2e5f63,0x9a3f2f,0x4a5d3a]))
  for(const s of [-1,1])for(const q of h>3?[.32,.74]:[.56]){box(s*w*.3,h*q,d/2+.04,.72,.8,.12,white);box(s*w*.3,h*q,d/2+.08,.5,.6,.1,glass);lamp(...world(s*w*.3,h*q,d/2+.16),yaw?.12:.5,.6,yaw?.5:.12)}
  for(const s of [-1,1]){box(w/2+.04,h*.6,s*d*.24,.12,.8,.62,white);box(w/2+.08,h*.6,s*d*.24,.1,.6,.42,glass);lamp(...world(w/2+.16,h*.6,s*d*.24),yaw?.42:.12,.6,yaw?.12:.42)}
  free();pool(x+(yaw?d*.8:0),z+(yaw?0:d*.8),3.2,.8)}
 const plots=[[-46,-53,0],[-41,-55.5,0],[-36,-52.5,0],[-31,-55.5,0],[-26,-53.4,0],[-22,-57,1],[-47,-64.6,0],[-41.6,-65.4,0],[-31,-65,0],[-25.8,-66,0],[-52,-58,1],[-20.6,-65.4,0]]
 plots.forEach(([x,z,t],i)=>house(x,z,3.6+i%3*.5,3.2,2.5+i%4*.55,t?PI/2:0,walls[i%5],tiles[i%4]))
 {const x=-36.3,z=-66.4,y=ground(x,z).h;box(x,y+2,z,3.8,4.6,6.4,cream);for(let j=0;j<4;j++)box(x,y+4.5+j*.5,z,4.4*(1-j*.24),.54,6.8,0x6d4a44);box(x,y+4,z+4.2,2.7,8.6,2.7,cream);box(x,y+8.4,z+4.2,3.1,.4,3.1,white);for(let j=0;j<5;j++)box(x,y+9+j*.82,z+4.2,2.6-j*.52,.86,2.6-j*.52,0x4c6b78);box(x,y+13.4,z+4.2,.14,1,.14,gold);box(x,y+6.6,z+5.6,1.2,1.2,.12,white);box(x,y+6.75,z+5.68,.14,.5,.1,ink);box(x+.14,y+6.6,z+5.68,.42,.14,.1,ink);for(const s of [-1,1]){box(x+1.94,y+2.4,z+s*1.8,.1,1.8,.7,glass);lamp(x+2.02,y+2.4,z+s*1.8,.1,1.7,.6)}box(x,y+1.1,z+5.6,1.1,2.1,.12,wood);lamp(x+1.42,y+6.6,z+4.2,.1,.9,.7);pool(x,z+7,4)}
 for(let i=0;i<9;i++){const x=-49+i*3.6,z=-60.6+(i%2?1.9:-1.9),y=ground(x,z).h;if(i%2){box(x,y+1.4,z,.14,2.8,.14,ink);box(x,y+2.8,z,.5,.4,.5,ink);lamp(x,y+2.6,z,.42,.36,.42);pool(x,z,3.4)}}
 // Market umbrellas on the little square
 for(let i=0;i<4;i++){const x=-34+i*2.5,z=-59.6,y=ground(x,z).h;box(x,y+.9,z,.1,1.8,.1,white);box(x,y+1.9,z,1.9,.2,1.9,[red,0xf7b81c,0x2f78dc,white][i]);box(x,y+2.06,z,1.2,.16,1.2,white)}

 // ---- Camp sites: tents, vans, bunting, fires
 const fires=[]
 function tent(x,z,c,yaw){const y=ground(x,z).h;pose(x,y,z,yaw);for(let j=0;j<4;j++)box(0,.2+j*.36,0,2.2,.4,2-j*.5,j%2?c:new T.Color(c).multiplyScalar(.9).getHex());box(1.12,.42,0,.08,.8,.7,ink);free();lamp(...((yaw=yaw||0),[x+cos(yaw)*1.2,y+.42,z-sin(yaw)*1.2]),.14,.66,.56,0xffb45a,.3)}
 function van(x,z,yaw,c){const y=ground(x,z).h;pose(x,y,z,yaw);box(0,1,0,3.4,1.5,1.6,white);box(0,.74,0,3.44,.5,1.64,c);box(1.5,1.2,0,.5,.6,1.5,glass);box(-.2,1.36,.82,1.6,.46,.06,glass);box(0,1.84,0,3.2,.2,1.5,0xd9d5c4);for(const s of [-1,1])for(const q of [-1,1])box(s*1.05,.32,q*.7,.6,.6,.3,ink);free()}
 const tents=[0xe23a2a,0x2f78dc,0xf7b81c,0xff7a26,0x31a88b,0xef6f9d,0x7d4cc4,0xfff3d8]
 let tn=0;for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=-10.4+i*4.4+(j%2)*1.4,z=-44+j*3.3;if(toTrack(x,z)<7.6||i===1&&j===3)continue;tn++;if(tn%5===2)van(x,z,.3-(tn%3)*.3,tents[tn%8]);else tent(x,z,tents[tn%8],(tn%4)*.45-.6)}
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=-63+i*4.6+(j%2)*1.6,z=43+j*4;if(abs(x+47)<3&&j<1)continue;tn++;if(tn%4===1)van(x,z,(tn%3)*.4-.4,tents[tn%8]);else tent(x,z,tents[tn%8],(tn%5)*.4-.7)}
 for(const [x,z] of [[-5.4,-33.4],[-1,-40.4],[-55,49],[-44.5,53]]){const y=ground(x,z).h;fires.push([x,y,z]);for(let i=0;i<6;i++){const a=i/6*TAU;box(x+cos(a)*.7,y+.12,z+sin(a)*.7,.4,.3,.4,grey)}pool(x,z,4.4,1);for(let i=0;i<4;i++){const a=i/4*TAU+.5;fan(x+cos(a)*1.7,y-.1,z+sin(a)*1.7,.5)}}
 function string(x0,z0,x1,z1,h=2.6){const n=round(hypot(x1-x0,z1-z0)/.9);for(let i=0;i<=n;i++){const t=i/n,x=mix(x0,x1,t),z=mix(z0,z1,t),y=mix(ground(x0,z0).h,ground(x1,z1).h,t)+h-sin(t*PI)*.7;box(x,y,z,.34,.4,.1,tents[i%8]);if(i%2)lamp(x,y-.02,z+.06,.24,.24,.1,0xffd27a,.3);if(i===0||i===n)box(x,y-h/2,z,.14,h+.3,.14,wood)}}
 string(-11,-30,3,-28.4);string(-60,41,-46,56)
 // Car park: rows of ordinary cars, parked in their bays
 const paints=[0xc94a3c,0xe7e2d2,0x47698c,0x2f3a4c,0x8b99a5,0xd9a441,0x5d8a63,0xf0ede2,0x7b4a5a]
 function motor(x,y,z,yaw,c){pose(x,y,z,yaw);box(0,.5,0,2.3,.5,1.12,c);box(-.12,.92,0,1.3,.44,1,glass);box(-.12,1.15,0,1.2,.1,.96,c);for(const s of [-1,1])for(const q of [-1,1])box(s*.72,.26,q*.5,.46,.46,.2,ink);free()}
 for(let r=0;r<3;r++)for(let i=0;i<11;i++){const x=53+i*1.62,z=-5.2+r*7.4;if(abs(x-60)<1.5&&r===2||rand()<.13)continue;motor(x,ground(x,z).h,z+1.6,PI/2,any(paints));if(rand()<.85&&!(abs(x-60)<1.5))motor(x,ground(x,z).h,z-1.4+(r?0:0),PI/2,any(paints))}
 // The country road: posts and a stone bridge over the river
 for(let x=-150;x<=150;x+=3.4){const z=roadZ(x),y=ground(x,z).h;if(abs(x)<130)box(x,y+.03,z,1.4,.05,.14,0xf4e7c0,-atan2(roadZ(x+1)-roadZ(x-1),2))}
 for(const s of [-1,1]){box(-94.6,1.0,roadZ(-94.6)+s*2.7,11,1.1,.5,stone);box(-94.6,1.6,roadZ(-94.6)+s*2.7,11.4,.2,.7,0xd2cbb8)}box(-94.6,.42,roadZ(-94.6),11,.4,5,0xb9a584)

 // ---- Along the track: fences, walls of tyres, boards, marshals, lights
 const posts=[]
 for(let i=0;i<TR.n;i+=3){const s=i*TR.ds,k=TR.k[i],a=TR.a[i];if(TR.z[i]>-17||s<JA+6||s>JB-10)continue
  for(const side of [-1,1]){const tight=abs(k)>.055,out=side*k>0,l=side*(tight&&out?8.4:5),x=TR.x[i]+l*sin(a),z=TR.z[i]+l*cos(a),d=toTrack(x,z);if(d<4.7||plate(x,z)<.6||x>14&&x<36&&z<-39&&z>-47)continue;const y=ground(x,z).h;pose(x,y,z,a)
   if(tight&&out){box(0,.36,0,1.5,.74,.7,i%2?0x2a3346:0x3b465c);box(0,.78,0,1.52,.16,.74,i%4<2?red:white)}else{box(0,.42,0,1.56,.34,.12,0xd5dade);box(0,.3,0,.16,.7,.18,iron)}free()}}
 const spots=[[JA+31,1,0],[JA+75,1,1],[JA+101,-1,2],[JA+150,1,3],[JA+178,1,4],[JA+203,-1,5]]
 for(const [s,side,i] of spots){const q=sample(s,{}),l=side*6.6,x=q.x+l*sin(q.a),z=q.z+l*cos(q.a),y=ground(x,z).h;pose(x,y,z,0);box(0,.8,0,1.9,1.7,1.6,0xffa13a);box(0,1.05,.83,1.2,.6,.06,glass);box(0,1.75,0,2.3,.24,2,white);box(0,2,0,1.5,.24,1.2,0xffa13a);free();posts.push({x:x+1.6,y,z:z+.6,i});pool(x,z,3.4,.7)}
 board(-29.4,-33.6,.55,2,.46);board(40.5,-27.4,.55,3,.52);board(-38.5,27,.55,0,.5)
 // The footbridge over the climb. Its name can be read from the pits.
 {const x=14.6,q=sample(JA+30,{}),X=q.x,Z=q.z,y=q.y;pose(X,y,Z,q.a-PI);const span=5.4
  for(const s of [-1,1]){for(const u of [-1,1])box(u*.9,2.2,s*span,.36,4.9,.36,ink);box(0,2.4,s*span,1.5,.2,.3,iron);for(let j=0;j<8;j++)box(-1.6-j*.55,4.3-j*.56,s*span,.6,.16,1.3,wood)}
  box(0,4.7,0,2.3,.3,span*2+1.4,wood);for(const u of [-1,1])box(u*1.12,5.35,0,.14,1,span*2+1.4,0xc83a2c)
  free();for(const f of [q.a-PI/2,q.a+PI/2]){pose(X,y,Z,f);letters('FIZZO',0,4.93,1.24,.17,white,.08);free()}for(let i=0;i<5;i++){pose(X,y,Z,q.a-PI);const w=world((i%2-.5)*.9,4.8,-3.6+i*1.8);free();fan(...w,.3+i*.1)}}
 // Floodlights: masts beside the track, their pools painted into one small picture that everything reads
 const masts=[]
 for(let i=0;i<9;i++){const s=JA+14+i*25,q=sample(s,{}),side=[1,-1,1,1,-1,1,1,1,-1][i],l=side*7.2,x=q.x+l*sin(q.a),z=q.z+l*cos(q.a);masts.push([x,ground(x,z).h,z]);pool(q.x,q.z,11,1.05)}
 for(const [x,y,z] of masts){box(x,y+4.2,z,.22,8.4,.22,iron);box(x,y+8.4,z,2.3,.9,.3,ink);for(let j=-1;j<=1;j++){box(x+j*.72,y+8.4,z+.18,.56,.6,.1,white);lamp(x+j*.72,y+8.4,z+.26,.56,.6,.08,0xfff3cf,.12)}}
 for(const [x,z,r,k] of [[-28,14,12,1.1],[-14,14,11,1.15],[0,14,11,1.15],[14,14,11,1.15],[28,13,12,1.1],[38,0,12,1.1],[28,-13,12,1.05],[14,-14,10,.9],[0,-14,10,.8],[-14,-14,10,.9],[-28,-13,12,1.05],[-39,0,12,1.1],[-11,4.4,7,1.15],[0,4.4,7,1.15],[11,4.4,7,1.15],[-20,5,5,.9],[20,5,5,1],[-11,-1.2,7,1.05],[0,-1.2,7,1.05],[11,-1.2,7,1.05],[20,0,5.4,1.15],[0,-7,12,.7],[-6,20,9,.8],[-51,0,9,.7],[25,-40,9,.8],[60,3,10,.5]])pool(x,z,r,k)

 // ---- Sheep in the paddock by the lane, cows' place is left to the neighbours
 const flock=arr(11,i=>({x:-66+rand()*11,z:-14+rand()*12,a:rand()*6,p:rand()*9}))
 {const F=[[-69,-17],[-52,-17],[-52,1],[-69,1]];for(let e=0;e<4;e++){const [x0,z0]=F[e],[x1,z1]=F[(e+1)%4],n=round(hypot(x1-x0,z1-z0)/1.7);for(let i=0;i<n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,i/n),y=ground(x,z).h;box(x,y+.45,z,.16,1,.16,wood);box(mix(x0,x1,(i+.5)/n),y+.66,mix(z0,z1,(i+.5)/n),x0===x1?.1:1.7,.12,x0===x1?1.7:.1,wood)}}}

 // ---- The floating island: its slab, seen on the home page, and the trees that stand round the pits
 b=garden
 const slab=(y,h,w,d,r,c)=>{box(0,y,0,w-2*r,h,d,c);for(let i=0;i<r;i++)for(const k of [-1,1])box(k*(w/2-r+i+.5),y,0,1,h,2*(d/2-r+sqrt(r*r-(i+.5)**2)),c)}
 // Turf, earth, clay, then rock that steps in, wanders up and down and breaks off in uneven points
 const falls=[]
 {let run=0;const all=EDGE.map((a,i)=>{const c=EDGE[(i+1)%EDGE.length];return [a,c,hypot(c[0]-a[0],c[1]-a[1])]}),round=all.reduce((a,q)=>a+q[2],0),N=floor(round/1.5);let k=0,past=0
  for(let i=0;i<N;i++){run=i*round/N;while(run>past+all[k][2])past+=all[k++][2];const [a,c,l]=all[k],f=(run-past)/l,x=mix(a[0],c[0],f),z=mix(a[1],c[1],f),yaw=-atan2(c[1]-a[1],c[0]-a[0]),nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,out=coast(x+nx,z+nz)>0?1:-1,g=ground(x-nx*out*.6,z-nz*out*.6),wet=g.shore<.4,top=wet?WL-.9:g.h,wave=noise(run*.07,3)-.5,deep=9.5+7*noise(run*.055,9)+4*noise(run*.31,20)
   if(wet)falls.push([x+nx*out*.6,z+nz*out*.6,yaw])
   const low=min(top,ground(x-nx*out*1.6,z-nz*out*1.6).h,ground(x-nx*out*3,z-nz*out*3).h)-.3,strip=(y0,y1,inset,c2,d=3)=>{if(y0-y1<.05)return;box(x-nx*out*(d/2-.25+inset),(y0+y1)/2,z-nz*out*(d/2-.25+inset),1.72,y0-y1,d,c2,yaw)}
   const e1=min(top-1-wave*.8,low),e2=min(e1-.6,-1.7+wave*1.6),e3=min(e2-.8,-3.6+wave*2.4+noise(run*.4,40)*.8),e4=min(e3-.8,-6+wave*2.2+noise(run*.5,60)*1.2)
   const mid=max(-deep,e4-2.6-noise(run*.4,80)*2);strip(top-.16,e1,0,0xa67f55,.7);strip(e1,e2,.12,0x8a6547);strip(e2,e3,.34,0x74574a);strip(e3,e4,.74,0x655b66);strip(e4,mid,1.3,0x555c74);if(-deep<mid)strip(mid,-deep,2.1,0x434d69)
   if(rand()<.34)box(x+nx*out*.1,mix(e1,e4,rand()),z+nz*out*.1,.8+rand()*1.6,.4+rand()*.7,.7+rand()*.6,[0x8c8378,0x6b5648,0x5b5f70][floor(rand()*3)],yaw)}}
 // The car park is left behind, so a small copse stands there
 for(const [x,z,h] of [[50.5,6,3.6],[53.6,8.4,4.6],[52.4,12.2,3.2],[48.8,15.6,4],[51.8,17.2,2.8],[45.4,19.6,3.4],[55.4,2.6,3],[56,-3.4,3.8],[42.2,22.4,2.6]])(h>3.5?round1:h>3?pine:round1)(x,z,h)
 // Where the lake meets the edge it runs over and falls, breaking up on the way down
 {const pos=[],idx=[],st=[];falls.forEach(([x,z,yaw],i)=>{const c=cos(yaw)*.8,s=-sin(yaw)*.8,a=pos.length/3;for(const [k,y] of [[-1,WL],[1,WL],[-1,-15],[1,-15]]){pos.push(x+c*k,y,z+s*k);st.push(i*1.5+k*.75,WL-y)}idx.push(a,a+2,a+1,a+1,a+2,a+3)})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(st,2));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.MeshLambertMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,waterU);shape(s,true);s.vertexShader='varying vec2 vFall;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFall=uv;');s.fragmentShader='varying vec2 vFall;uniform float uIce;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 q=floor(vFall*2.5)/2.5;float n=n7(vec2(q.x*1.7,q.y*.42-uT*(uIce>.4?0.:3.4))),w=n7(vec2(q.x*.8,4.)),end=6.+8.*w;if(q.y>end*.45&&n<(q.y-end*.45)/(end*.55))discard;
    vec3 c=n>.66?vec3(.80,.92,.92):n>.38?vec3(.30,.66,.70):vec3(.10,.42,.48);if(q.y<.5)c=vec3(.80,.92,.90);if(uIce>.4)c=mix(c,vec3(.70,.82,.90),.7);diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>'bb-fall'
  const f=new T.Mesh(g,m);f.frustumCulled=false;isle.add(f)}
 const inner=batch(scene,700);b=inner;kinds.inner=[];const plant=(f,x,z,h)=>{const k0=kinds.wild;kinds.wild=kinds.inner;f(x,z,h,0);kinds.wild=k0}
 for(let i=0;i<150;i++){const x=-43+rand()*86,z=-24+rand()*48,d=toTrack(x,z);if(plate(x,z)>-1.2||abs(z+14)<4.4&&abs(x)<24||abs(x)<24.5&&z>-11.6&&z<26)continue;const inside=hypot(max(abs(x)-25,0),z)<14;if(d<(inside?5:5.6)||!inside&&d<8.8&&abs(x)>25)continue;plant(rand()<.45?round1:pine,x,z,2+rand()*1.9)}

 // ---- Light at night, as one small picture: 0 dark, 255 full
 await breathe()
 const LM={x0:-92,z0:-92,w:178,h:166},lightMap=(()=>{const px=new Uint8Array(LM.w*LM.h*4);for(let j=0;j<LM.h;j++)for(let i=0;i<LM.w;i++){const x=LM.x0+i+.5,z=LM.z0+j+.5;let v=0,g=0;for(const [n,[u,w,r,k]] of pools.entries()){const d=(u-x)**2+(w-z)**2;if(d<r*r){const q=k*(1-sqrt(d)/r)**.7;if(q>v){v=q;g=hash(n*7,31)}}}px[(j*LM.w+i)*4]=cl(v)*255;px[(j*LM.w+i)*4+1]=g*255}const t=new T.DataTexture(px,LM.w,LM.h);t.needsUpdate=true;return t})()

 // ---- What stands on the island comes first in its set, so the home page draws just that
 const onIsle=new Map()
 await breathe()
 for(const [m,k] of [[wild,'wild'],[built,null]]){const A=m.instanceMatrix.array,C=m.instanceColor.array,n=m.count,at0=arr(n,i=>i),inside=at0.map(i=>{const x=A[i*16+12],z=A[i*16+14];return coast(x,z)<-1.1&&!(x>51&&z>-10&&z<20&&k!=='wild')}),order=[...at0.filter(i=>inside[i]),...at0.filter(i=>!inside[i])],a=A.slice(0,n*16),c=C.slice(0,n*3),was=k&&kinds[k],next=[]
  order.forEach((i,j)=>{A.set(a.subarray(i*16,i*16+16),j*16);C.set(c.subarray(i*3,i*3+3),j*3);if(was&&was[i])next[j]=was[i]});if(k)kinds[k]=next;onIsle.set(m,[inside.filter(Boolean).length,n])}
 // Moving things: whatever is over the edge is dropped before it is drawn
 function trim(m,extra){let n=0;const A=m.instanceMatrix.array,B=m.instanceColor.array;for(let i=0;i<m.count;i++){const q=i*16;if(coastAt(A[q+12],A[q+14])>-.6)continue;if(n!==i){A.copyWithin(n*16,q,q+16);B.copyWithin(n*3,i*3,i*3+3);if(extra)extra[n]=extra[i]}n++}m.count=n}
 const coastPx=coastMap.image.data,coastAt=(x,z)=>{const i=floor(x+92),j=floor(z+92);return i<0||j<0||i>177||j>165?12:(coastPx[(j*178+i)*4]/255-.5)*24}

 // ---- Seasons and snow
 const dry=[];for(const m of [wild,built,inner]){const n=m.count;m.count=max(n,601);dry.push(settle(T,{children:[m]},mat));m.count=n}for(const m of [wild,built,inner]){const g=m.material,snow=g.onBeforeCompile;g.onBeforeCompile=s=>{snow(s);drifts(s);shape(s,true)};g.customProgramCacheKey=()=>'bb-land-snow'}
 let season=-1
 function dress(q){season=q;for(const [m,k] of [[wild,kinds.wild],[inner,kinds.inner],[garden,kinds.garden]]){for(const i in k)if(k[i])m.setColorAt(+i,tint(tones[k[i]-1][q]));m.instanceColor.needsUpdate=true}earth.forEach((c,i)=>sheetU.uTone.value[i].set(c[q]))}

 // ---- Things that move: traffic, boats, balloons, a buzzard, an owl, sheep
 const traffic=arr(9,i=>({u:i/9,dir:i%2?1:-1,c:paints[i%9],v:5.4+i%2*.5,bus:i===4})),boats=[[-62,-37,0xe23a2a],[-56,-41,0xfff3d8]],balloons=[{x:1.5,z:-37.4,c:[0xe23a2a,0xfff3d8],h:0},{x:-8,z:-29.6,c:[0x2f78dc,0xffd257],h:0},{x:-51,z:47,c:[0x7d4cc4,0xffb45a],h:0}]
 function wing(span,flap,c1,c2,roll){for(const s of [-1,1]){const a=s*(flap+.12);box(-.05,.1+sin(abs(a))*span*.13*(flap<0?-1:1),s*span*.14,.62,.1,span*.27,c1,0,0,-a);box(-.16,.1+sin(flap+.12)*span*.33,s*span*.35,.46,.09,span*.2,c2,0,0,-a*1.2)}}
 function buzzard(x,y,z,yaw,bank,flap){pose(x,y,z,yaw,0,bank,1.15);box(0,.05,0,1.1,.3,.34,0x7a5236);box(.62,.16,0,.36,.3,.3,0x5d3d2a);box(.84,.1,0,.16,.1,.1,gold);box(-.72,.06,0,.5,.1,.56,0xa87b52);wing(4,flap,0x7a5236,0x4a3226,0);free()}
 function owl(x,y,z,yaw,flap){pose(x,y,z,yaw,0,0,1.05);box(0,.05,0,.8,.36,.4,0xe9d7b0);box(.42,.2,0,.4,.42,.46,0xfff3d8);box(-.5,.08,0,.4,.1,.44,0xc79a62);wing(3,flap,0xd9b98a,0xc79a62,0);free()}
 function update(s){
  sheets[1].visible=s.extended;isle.visible=!s.extended;for(const [m,n] of onIsle)m.count=n[s.extended?1:0];sheetU.uOnly.value=s.extended?0:1
  if(s.season!==season)dress(s.season)
  const deep=s.deep;for(const f of dry)f(deep,s.jump?9:s.dt);sheetU.uSnowed.value=tarU.uSnowed.value=s.settled;tarU.uSnowed.value=s.onTrack;tarU.uWet.value=s.wet;tarU.uSweep.value=s.sweep;waterU.uIce.value=s.ice;waterU.uDrops.value=s.rain
  fansU.uFull.value=s.crowd;fansU.uCheer.value=s.cheer;fansU.uRoll.value=s.roll;fansU.uShelter.value=s.rain>.2?1:0
  moving.count=bright.count=animals.count=0
  const t=s.time,dark=s.dark;b=moving
  // Everybody keeps to the right-hand lane of the country road
  for(const v of traffic){if(dark>.6&&v.u*9%3<1&&!v.bus)continue;const x=mod(v.dir*t*v.v+v.u*300,300)-150,z=roadZ(x)+v.dir*1.25,a=-atan2(roadZ(x+1)-roadZ(x-1),2)+(v.dir<0?PI:0),y=ground(x,roadZ(x)).h+.04
   if(v.bus){pose(x,y,z,a);box(0,1.15,0,4.6,1.7,1.5,0xd8432f);box(0,1.45,0,4.64,.6,1.54,glass);box(0,2.05,0,4.4,.16,1.4,white);for(const q of [-1.4,1.4])for(const r of [-1,1])box(q,.36,r*.62,.66,.66,.26,ink);free()}else motor(x,y,z,a,v.c)
   if(dark>.35||s.rain>.5){b=bright;pose(x,y,z,a);for(const r of [-1,1]){box(v.bus?2.34:1.18,.56,r*.36,.1,.2,.24,0xfff1bd);box(v.bus?-2.34:-1.18,.56,r*.36,.1,.2,.24,0xff4a38)}free();b=moving}}
  boats.forEach(([x,z,c],i)=>{if(s.ice>.4)return;const a=t*.05+i*2.6,X=x+cos(a)*2.6,Z=z+sin(a)*2;pose(X,WL+.02+sin(t*1.4+i)*.04,Z,-a-PI/2,0,sin(t*1.1+i)*.05);box(0,.16,0,2.4,.36,.96,c);box(0,.36,0,2,.08,.66,wood);if(s.rain<.4&&dark<.8){box(-.2,.72,0,.42,.6,.42,0x2e5f63);box(-.2,1.2,0,.36,.34,.36,0xf0b98d);box(-.2,1.42,0,.6,.1,.6,0xe2c069);box(.5,1,.1,1.5,.06,.06,wood,0,.5)}free()})
  // Balloons: up on calm bright days, packed away in wind, rain and the dark
  balloons.forEach((q,i)=>{const want=s.fly?(8+i*3.4)*(s.festival?1.5:1)*(.8+.2*sin(t*.07+i*2)):0;q.h+=cl(want-q.h,-s.dt*2,s.dt*1.3);if(q.h<.3)return;const y=ground(q.x,q.z).h+q.h,sway=s.still?0:sin(t*.21+i)*.6,x=q.x+sway,z=q.z;pose(x,y,z,.2*i);box(0,.5,0,1.1,.9,1.1,wood);box(0,1,0,1.3,.16,1.3,0x74523c);for(const u of [-1,1])for(const v of [-1,1])box(u*.5,1.9,v*.5,.08,1.8,.08,ink)
   for(let j=0;j<8;j++){const w=[1.6,2.9,4,4.7,4.9,4.5,3.5,2][j];box(0,3+j*.68,0,w,.7,w*.72,q.c[(j>>1)%2]);box(0,3+j*.68,0,w*.72,.7,w,q.c[(j>>1)%2])}
   for(let j=0;j<floor(q.h/1.2);j++)box(0,-j*1.2-.6,0,.07,1.2,.07,ink);free();if(mod(t+i*3,7)<1.3){b=bright;box(x,y+2.5,z,.4,.9,.4,0xffb331);b=moving}})
  if(dark>.12&&s.rain<.4)for(const [i,[x,y,z]] of fires.entries()){b=bright;for(let j=0;j<3;j++)box(x+(j-1)*.24,y+.42+.16*sin(t*8+j*2+i),z+(j%2)*.16,.34,.6+.3*sin(t*9+j*3+i),.34,j===1?0xffe07a:0xff8f2e);b=moving}
  b=animals;for(const [i,f] of flock.entries()){const g=sin(t*.23+f.p)>.2,x=f.x+(s.still?0:sin(t*.05+f.p)*1.4),z=f.z+(s.still?0:cos(t*.043+f.p)*1.2),y=ground(x,z).h;pose(x,y,z,f.a+sin(t*.05+f.p)*.8);box(0,.68,0,1.1,.66,.72,0xf6ecd2);box(.62,g?.42:.86,0,.36,.34,.32,0x3a3440);for(const u of [-.34,.34])for(const v of [-.2,.2])box(u,.2,v,.14,.44,.14,0x3a3440);free()}
  // One buzzard over the hills by day, one owl by night. No others.
  if(dark<.5&&s.rain<.5&&s.fogged<.5){const a=t*.13;buzzard(8+17*cos(a),21+2*sin(t*.2),-46+12*sin(a),-a-PI/2,-.3,sin(t*.5)>.72?sin(t*7)*.5:.1)}
  else if(dark>.6&&s.rain<.5){const a=t*.2;owl(-22+10*cos(a),11+sin(t*.7),-50+7*sin(a),-a-PI/2,sin(t*5)*.45)}
  if(!s.extended)for(const m of [moving,bright,animals])trim(m)
  for(const m of [moving,bright,animals]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
 dress(1);for(const m of sets){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 const counts=()=>Object.entries({wild,built,garden,inner,glow,fans,moving,bright,animals}).map(([k,m])=>k+' '+m.count+'/'+m.instanceMatrix.count+(m.full?' FULL':''))
 return {coastMap,EDGE,trim,ground,toTrack,update,lightMap,LM,posts,box,pose,free,letters,wide,stand,fan,lamp,pool,batch,use:m=>b=m,sets,fans,land,counts,balloons,tarU,noise,hash,shirts,skins,under,motor,flock,traffic,roadZ,glow,neon,cut}
}

// ---- The pits: garages, towers, pit wall, podium, home stand. The building keeps the shape it had, opened up so three cars fit in each garage.
const mat=new T.MeshLambertMaterial(),shine=new T.MeshBasicMaterial();mat.onBeforeCompile=s=>shape(s,false);mat.customProgramCacheKey=()=>'bb-site'
shine.onBeforeCompile=s=>{s.uniforms.uDark=DARK;s.uniforms.uClip=AIR.uClip;s.uniforms.uCoast=AIR.uCoast;s.uniforms.uCut=CUT;s.vertexShader='attribute float aOn;uniform float uDark,uClip,uCut;\n'+COASTAL+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed*=step(mod(aOn,10.),uDark);if(aOn>9.&&uCut>.5)transformed*=0.;if(uClip>.5&&coast(instanceMatrix[3].xz)>-.4)transformed*=0.;\n#endif')};shine.customProgramCacheKey=()=>'bb-lamps'
const DARK={value:0},CUT={value:0},hot=new T.MeshBasicMaterial()
const country=await createLand({T,scene,mat,lit:shine,shape,settle,uni})
AIR.uGlow.value=country.lightMap;AIR.uCoast.value=country.coastMap;AIR.uGrid.value.set(country.LM.x0,country.LM.z0,country.LM.w,country.LM.h)
const {box,pose,free,letters,lamp,stand,fan,batch}=country,cut=country.cut,use=m=>{cut.on=m===tops;country.use(m)}
const wallAt=(x,z)=>[7.55-(z+22)*.021,-(x-1)*.043]
const site=batch(scene,5200),tops=batch(scene,420),actors=batch(scene,3600,mat,true),flares=batch(scene,900,hot,true,false),W=0xfff9e6,RED=0xd8432f,INK=0x263247,IRON=0x5d6b7a,PANE=0x3f6f8a,CREAM=0xe9e2cd,GOLD=0xffb81c
const BOXC=[0xe23a2a,0x2f78dc,0xf7b81c]
{use(site)
 box(0,.03,-.3,50,.07,23.4,0xc3beae);box(0,.045,3.4,33.4,.07,3.3,0xe6dfca)
 BOXES.forEach((x,i)=>{
  box(x,2,-3.66,10.7,4,.24,0xcfd3d0);box(x,.075,-1.2,10.4,.06,4.9,0xf4ecd6);box(x,2.9,-3.5,10.4,.5,.1,BOXC[i])
  for(const k of [-1,1]){box(x+k*5.21,2,-1.3,.23,4,4.9,CREAM);box(x+k*5.12,1.8,1.05,.5,3.6,.5,W);box(x+k*4.62,.55,-2.9,.85,1.1,1,BOXC[i]);box(x+k*4.62,1.2,-2.9,.9,.16,1.05,INK);}
  for(const k of [-1.5,1.5]){box(x+k,1.9,-3.46,1.5,1,.12,INK);box(x+k,1.9,-3.38,1.3,.8,.05,PANE);lamp(x+k,1.9,-3.3,1.2,.7,.06,0x8fe3e6,.12);box(x+k,.42,-3.1,.7,.84,.6,0xc83a2c)}
  // Shelves with helmets, a clock, a spare nose on the wall, a tyre rack on each side wall, the kettle
  for(const k of [-3.6,3.6]){box(x+k,2.05,-3.4,2.1,.08,.36,0x9a6d45);for(let j=0;j<4;j++)box(x+k-.75+j*.5,2.26,-3.38,.32,.32,.32,[RED,0x2f78dc,GOLD,W][(j+i)%4]);box(x+k,1.35,-3.46,1.9,.9,.1,k>0?0x33415c:0x4a5b78);box(x+k-.4,1.4,-3.4,.7,.1,.08,W);box(x+k+.5,1.4,-3.4,.5,.4,.08,GOLD)}
  box(x,2.5,-3.46,.56,.56,.1,W);box(x+.02,2.58,-3.4,.06,.22,.04,INK);box(x+.1,2.5,-3.4,.2,.06,.04,INK)
  box(x-1.5,.95,-3.05,.34,.3,.3,INK);box(x-1.18,.94,-3.05,.16,.18,.16,W);box(x-1.8,.94,-3.05,.16,.18,.16,RED)
  for(const k of [-1,1])for(let r=0;r<2;r++)for(let q=0;q<3;q++){box(x+k*4.86,.46+r*.86,-1.72+q*.74,.42,.66,.66,0x20242f);box(x+k*4.66,.46+r*.86,-1.72+q*.74,.06,.3,.3,[W,0x57cf7a,0x4aa3f0][(q+r)%3])}
  for(const k of [-4,0,4])box(x+k*.75,.115,-1.3,.1,.02,4.4,BOXC[i])
  if(i===2)use(tops);box(x,3.55,1.2,10.74,.9,.42,BOXC[i]);letters(String(i+1),x-4.2,3.14,1.46,.17,i===2?INK:W);box(x+1,3.55,1.44,7,.14,.06,i===2?INK:W)
  cut.on=i===2;for(let j=0;j<4;j++)lamp(x-3.9+j*2.6,3.02,.9,1.7,.14,.16,0xffe2a0,.12);lamp(x,4.04,1.44,10.7,.12,.08,[0xff6a5a,0x5aa2ee,0xffd257][i],.1)
  // The boom over the box: hoses, lamps and the light the driver watches
  for(const k of [-2.5,2.5])box(x+k,3.62,3.3,.14,.14,4.1,IRON);box(x,3.62,5.3,5.2,.16,.16,IRON);for(const k of [-1.1,1.1]){box(x+k,3.1,3.3,.08,1,.08,INK);box(x+k,2.62,3.3,.3,.14,.3,GOLD)}lamp(x,3.5,3.3,3.4,.1,.2,0xfff1c4,.12)
  use(site);for(const [u,v,w,d] of [[0,2.05,5,.12],[0,4.4,5,.12],[-2.5,3.22,.12,2.4],[2.5,3.22,.12,2.4]])box(x+u,.09,v,w,.04,d,GOLD)
  for(const k of [-1,1])for(const v of [-2.4,.4]){box(x+k*5.05,3.5,v,.14,.2,.6,INK);lamp(x+k*4.95,3.45,v,.06,.14,.5,0xfff1c4,.1)}use(tops);box(x,4.16,-1,10.85,.32,5.5,W);for(let k=0;k<9;k++)box(x+k*1.2-4.8,4.36,-1,.14,.14,5.1,0xd9d5c4);if(i!==1)box(x+3,4.56,-1.6,2.2,.6,1.4,0x9aa3a8);use(site)})
 // The terrace on top of the middle garage, and the name
 use(tops);box(0,4.5,-2.6,10.4,.4,2.2,0xb98a5c);box(0,5.5,-3.1,9.6,1.7,1.2,PANE);for(let k=-4;k<=4;k++)box(k*1.18,5.5,-2.46,.12,1.7,.12,W);box(0,6.45,-2.9,10.4,.24,1.9,W);for(let j=0;j<7;j++)lamp(-4.1+j*1.36,5.5,-2.42,.95,1.2,.08,0xffcf7a,.1+j*.03)
 box(0,5.4,.9,16.4,.16,.16,INK);for(let k=-3;k<=3;k++)box(k*2.6,5.1,.8,.14,1.5,.14,INK);box(0,7.15,.86,25.6,4.5,.24,0x4a2f86);box(0,9.4,.86,26,.22,.4,W);box(0,4.9,.86,26,.22,.4,W);letters('BOX BOX',0,5.42,1,.69,W,.08);country.neon(()=>letters('BOX BOX',0,5.42,1.06,.69,0xffe9b0,.06),.1);for(const y of [4.9,9.4])lamp(0,y,1.1,26,.18,.08,0xc77dff,.1);use(site)
 // Two towers
 for(const k of [-1,1]){const x=k*20,h=k>0?8.7:5.2,solid=k>0?6.1:h;box(x,solid/2,0,5.8,solid,5.6,CREAM);if(k>0)controlRoom(x);for(let y=1.9;y<h;y+=2.15){if(y>solid)break;box(x,y,0,6.2,1.5,5.99,PANE);box(x,y+.82,0,6.6,.2,6.4,W);for(let i=-2;i<=2;i++){box(x+i*1.23,y,3,.11,1.6,.15,IRON);box(x+3.12,y,i*1.16,.1,1.6,.12,IRON)}cut.on=k>0&&y>6;for(let i=0;i<4;i++){lamp(x-1.84+i*1.23,y,3.02,.94,1.1,.06,0xffcf7a,.12+.07*((i*3+floor(y))%4));lamp(x+3.12,y,-1.74+i*1.16,.06,1.1,.9,0xffcf7a,.14+.06*((i+floor(y))%4))}}
  use(tops);box(x,h+.12,0,7,.5,6.8,k>0?RED:W);box(x,h+.48,0,6.9,.22,6.7,0x44506a);box(x,h+1.7,0,.16,3.2,.16,IRON);box(x,h+3.2,0,.4,.4,.4,RED);for(let i=0;i<3;i++)box(x+2,h+.95,-1.4+i*1,.9,.7,.6,CREAM);use(site)}
 // Pit wall with three timing stands
 box(0,.62,9.98,31,1.14,.3,W);for(let j=0;j<15;j++)box(-14.4+j*2.06,.62,9.98,1,.5,.34,j%2?RED:0xd9d5c4)
 for(const x of [-12.5,-1.5,13.2]){box(x,.5,9.34,3,.14,.7,INK);box(x,1.25,9.72,2.8,.7,.1,INK);for(let j=-1;j<=1;j++)lamp(x+j*.9,1.28,9.64,.74,.46,.05,0x8fe3e6,.1);for(const k of [-1.4,1.4])box(x+k,1.6,9.34,.1,2.4,.1,IRON);box(x,2.86,9.34,3.4,.16,1.1,W);box(x,2.98,9.34,3,.1,.7,RED)}
 // Start gantry
 for(const z of [9.6,18.25]){box(LINE,2.5,z,.5,5,.4,IRON);box(LINE,.62,z,.8,1.2,.7,RED)}box(LINE,5,13.95,.9,1.15,9.3,INK);box(LINE+.47,5.42,13.95,.06,.22,9,RED);for(let j=0;j<9;j++)box(LINE+.47,4.62,9.95+j,.06,.3,.5,j%2?W:INK);for(let j=0;j<5;j++)box(LINE+.5,5.02,12.35+j*.8,.1,.5,.5,0x101b30)
 // Podium in front of the control tower
 box(20,1.7,3.5,6.4,3.4,.2,0x7d4cc4);for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%2)box(17.2+i*.8,2.6+j*.5,3.62,.8,.5,.06,W);for(const [u,h,n] of [[0,1.2,'1'],[-1.7,.85,'2'],[1.7,.6,'3']]){box(20+u,h/2,4.5,1.6,h,1.3,W);letters(n,20+u,h*.5-.3,5.18,.12,0x7d4cc4,.06)}
 // Behind the garages: transporters, a doctor's car, stalls
 BOXES.forEach((x,i)=>{box(x-.6,1.62,-6.9,7,2.3,2,W);box(x-.6,1.1,-5.88,7,.7,.06,BOXC[i]);box(x-.6,2.86,-6.9,6.8,.18,1.8,0xd9d5c4);box(x+3.9,1.2,-6.9,1.7,1.9,1.9,BOXC[i]);box(x+4.3,1.7,-6.9,.98,.7,1.94,PANE);for(const u of [-3.4,-2.5,1.4,3.9])for(const v of [-1,1])box(x+u,.42,-6.9+v*.85,.76,.76,.3,INK);box(x-5.3,.9,-6.9,1.5,1.7,1.7,0xc2c6c4)})
 for(const x of [-7,-1.6]){box(x,1,-20.4,4.8,2,2.2,CREAM);for(let j=0;j<6;j++)box(x-2+j*.8,2.16,-19.5,.8,.24,2.6,j%2?W:x<-5?RED:0x2f78dc);box(x,1.2,-19.26,3.8,.8,.1,PANE);lamp(x,1.2,-19.18,3.6,.7,.06,0xffcf7a,.14);for(let j=0;j<5;j++)fan(x-2+j*1.1,-.02,-18.5+j%2*.3,.4)}
 // Barriers round both hairpins and along the straights
 for(let i=0;i<TR.n;i+=3){const s=i*TR.ds,hairpin=s>EXIT+.8&&s<JA-7||s>JB+3&&s<ENTRY-1.5;if(!hairpin)continue;const a=TR.a[i],f=(l,y,w,h,d,c)=>box(TR.x[i]+l*sin(a),y,TR.z[i]+l*cos(a),w,h,d,c,a);f(7.3,.42,2.16,.86,.6,i%2?0x2a3346:0x3b465c);f(7.3,.9,2.18,.18,.66,i%4<2?RED:W);if(i%2)f(7.6,1.9,.1,2.4,.1,IRON);f(7.6,2.6,2.2,.07,.06,IRON);f(-4.7,.36,1.02,.7,.6,i%4<2?INK:RED);f(-4.7,.75,1.04,.12,.64,W)}
 for(let j=0;j<25;j++){box(-24+j*2,.5,18.2,1.96,1,.32,j%4<2?RED:W);if(j%2)box(-24+j*2,1.9,18.36,.1,2.6,.1,IRON)}box(0,2.9,18.36,50,.08,.06,IRON)
 for(let j=0;j<6;j++)box(-8.6+j*2,.4,-17.5,1.9,.8,.3,j%2?RED:W)
 // The home stand has its back to us, so its back is a row of food stalls under a mural
 stand(-7,0,19.5,PI,26,5,0xe23a2a,{full:.92});use(site)
 box(-7,3.75,24.62,26.2,2.3,.1,0x33486f);for(let i=0;i<9;i++){const x=-18.6+i*2.9;box(x,3.8,24.7,2.1,1.3,.08,W);box(x,3.8,24.76,1.8,1,.06,PANE);lamp(x,3.8,24.82,1.7,.9,.05,0xffcf7a,.12)}
 for(let i=0;i<6;i++){const x=-17.8+i*4.3;box(x,1.2,24.66,3.1,1.5,.1,INK);lamp(x,1.2,24.76,2.8,1.2,.06,0xffcf7a,.14);for(let j=0;j<5;j++)box(x-1.36+j*.68,2.32,25,.68,.2,.9,j%2?W:[RED,GOLD,0x31a88b][i%3])}
 for(let i=0;i<8;i++){const x=-19.6+i*3.6;box(x,4.9,24.4,.12,2.6,.12,W);box(x+.62,5.9,24.4,1.1,.6,.08,[0xe23a2a,0x2f78dc,0xf7b81c,0x7d4cc4][i%4])}
 for(let i=0;i<4;i++){const x=9.6+i*2.7;box(x,1.2,22.4,.1,2.4,.1,W);box(x,2.4,22.4,2.2,.2,2.2,i%2?RED:W);box(x,2.58,22.4,1.3,.16,1.3,i%2?W:RED);box(x,.5,22.4,1.2,.12,1.2,0xb98a5c);for(let j=0;j<3;j++)fan(x-.8+j*.8,-.02,22.4+(j-1)*1.05,.75)}
 // Floodlights round the oval
 for(const [x,z] of [[-29,-19.6],[28,-19.6],[17.4,-19.4],[-3.6,-23],[-30,19.8],[29,19.8],[15.5,19.6],[-22,19.8]]){box(x,4,z,.22,8,.22,IRON);box(x,8.2,z,2.7,1.3,.36,INK);for(let j=-1;j<=1;j++){box(x+j*.82,8.2,z+.21,.66,.9,.1,W);lamp(x+j*.82,8.2,z+.3,.66,.9,.06,0xfff3cf,.1)}}
 // Windsock
 box(26,3,8.4,.14,6,.14,W)
 // Lamps by the paddock road
 for(let i=0;i<5;i++){const x=-22+i*11;box(x,1.8,-10.7,.14,3.6,.14,INK);box(x,3.6,-10.7,.6,.36,.6,INK);lamp(x,3.4,-10.7,.5,.3,.5,0xffd27a,.16)}}
// Race control: windows all round, a wall with the lap on it, two rows of desks. The roof and the two near walls lift off when you look in.
function controlRoom(x){
 box(x,6.16,0,5.8,.12,5.6,0x55637a);box(x-2.86,7.4,0,.12,2.4,5.6,0x33415c);box(x-.0,6.5,-2.78,5.8,.7,.1,CREAM);box(x,8.35,-2.78,5.8,.5,.1,CREAM);for(let i=0;i<5;i++){box(x-2.3+i*1.15,7.45,-2.78,.12,1.4,.12,W)}
 box(x-2.76,7.55,0,.06,1.9,4.7,0x101b30);for(let i=0;i<TR.n;i+=5){const p=wallAt(TR.x[i],TR.z[i]);box(x-2.71,p[0],p[1],.04,.07,.07,0xa5bad2)}
 for(const [u,n] of [[-.9,3],[1.1,3]]){box(x+u,6.74,0,.66,.1,4.5,0xb98a5c);for(const v of [-2,2])box(x+u,6.45,v,.5,.5,.1,INK);for(let j=0;j<n;j++){const z=-1.5+j*1.5;for(const q of [-.36,.36]){box(x+u-.16,7.06,z+q,.07,.44,.62,INK);box(x+u-.11,7.06,z+q,.03,.34,.52,q>0?0x57cf7a:0x5aa2ee)}box(x+u+.14,6.82,z,.2,.04,.5,0xd9d5c4);box(x+u+.2,6.86,z+.6,.14,.16,.14,RED);box(x+u+.85,6.5,z,.44,.1,.44,INK);box(x+u+.85,6.32,z,.1,.3,.1,INK)}}
 box(x+2.2,6.5,-2.3,.5,.6,.5,0x9a6d45);box(x+2.2,7.05,-2.3,.7,.6,.7,0x4f8c44);box(x+2.2,7.4,-2.3,.4,.3,.4,0x62a04c)
 use(tops);box(x+2.95,6.5,0,.12,.7,5.6,CREAM);box(x,6.5,2.86,5.8,.7,.12,CREAM);box(x+2.95,7.6,0,.1,1.5,5.7,PANE);box(x,7.6,2.86,5.9,1.5,.1,PANE);box(x,7.6,-2.9,5.9,1.5,.06,PANE);box(x,8.55,0,6.6,.3,6.4,W);for(let i=-2;i<=2;i++){box(x+i*1.23,7.6,2.95,.11,1.6,.12,IRON);box(x+3.04,7.6,i*1.16,.1,1.6,.12,IRON)}use(site)}
{const old=[site,tops],w=[];for(const m of old){const n=m.count;m.count=max(n,601);w.push(settle(T,{children:[m]},mat));m.count=n;const g=m.material,snow=g.onBeforeCompile;g.onBeforeCompile=s=>{snow(s);drifts(s);shape(s,false)};g.customProgramCacheKey=()=>'bb-site-snow'}site.snow=(d,dt)=>w.forEach(f=>f(d,dt))}
for(const m of [site,tops,country.glow,country.fans]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
scene.add(country.fans)

// ---- Cars, crew, people and everything that flies about
const P={},Q={},SUIT=[0xa2352b,0x1f4a8c,0xc98d22],HATS=[0xfff3d8,0xfff3d8,0x2a3346],SKIN=country.skins,hsh=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-floor(v)}
const C=CARS.map(c=>[parseInt(c[2].slice(1),16),parseInt(c[3].slice(1),16)]),RIM=[0xfff3d8,0x57cf7a,0x4aa3f0]
function wheel(x,y,z,tyre,hotBrake,turn=0,spin=0){box(x,y,z,.7,.46,.42,0x20242f,turn);box(x,y,z,.46,.7,.42,0x20242f,turn);
 // On the wall of the tyre a band in the colour of its kind, inside it a small rim with one turning spoke
 box(x,y,z,.52,.36,.44,RIM[tyre],turn);box(x,y,z,.36,.52,.44,RIM[tyre],turn);box(x,y,z,.36,.36,.46,0x20242f,turn);box(x,y,z,.22,.22,.48,hotBrake>560?0xff7a2e:0x9aa1ab,turn);box(x,y,z,.26,.06,.50,0x3b465c,turn,spin)}
function racer(c,still){
 where(c,P);const i=c.id,[a,b]=C[i],stop=c.at===3&&c.leg===1&&c.need>0,u=c.st,up=stop?.34*ease((u-.4)/.25)*(1-ease((u-c.need+.38)/.2)):i===8&&!c.at?.42:0,mine=riding===i,buzz=c.v>2&&!still?sin(S.t*31+i*2)*.012:0,D=cl(-c.a*.004,-.02,.05)
 pose(P.x,P.y+.14+up+buzz,P.z,P.a,(P.p||0)-D);c.wx=P.x;c.wy=P.y;c.wz=P.z;c.wa=P.a;c.up=up
 const dark=0x20242f,L1=a
 box(-.1,.2,0,3,.1,1.24,dark)                                   // floor
 box(1.38,.34,0,1.02,.2,.34,L1);box(1.92,.28,0,.24,.16,.3,b)     // nose
 box(.62,.42,0,.86,.36,.62,L1);box(.62,.62,0,.8,.06,.3,b)
 for(const s of [-1,1]){box(-.42,.4,s*.52,1.36,.38,.5,L1);box(.28,.42,s*.55,.1,.3,.38,dark);box(-.5,.6,s*.52,1,.05,.2,b)}
 box(-.72,.62,0,1.3,.5,.46,L1);box(-1.32,.5,0,.5,.36,.36,L1);if(!mine){box(-.42,.98,0,.44,.26,.32,b);box(-.18,1.0,0,.1,.2,.24,dark)}
 box(.12,.64,0,.62,.12,.44,dark);if(mine)cockpit(c,a,b);else{if(i<8||c.at){box(.04,.84,0,.32,.32,.32,b);box(.2,.84,0,.06,.12,.26,dark)}box(.44,.94,0,.08,.08,.5,dark);box(.62,.8,0,.32,.06,.08,dark)}
 if(i===8&&!c.at)for(const s of [-.9,.9]){box(s,-.02,0,.16,.42,.9,0xd8432f);box(s,-.2,0,.4,.08,1.2,0xd8432f)}
 if(!(c.dent>.5)){box(1.94,.2,0,.42,.08,1.78,b);box(1.78,.3,0,.18,.06,1.7,L1);for(const s of [-1,1])box(1.92,.3,s*.88,.5,.24,.07,L1)}
 box(-1.72,.98,0,.44,.09,1.36,L1);box(-1.86,1.06,0,.12,.08,1.36,b);for(const s of [-1,1])box(-1.7,.78,s*.68,.62,.62,.07,b);box(-1.62,.7,0,.12,.5,.12,dark)
 box(-1.94,.46,0,.06,.16,.2,0x5b1f24)
 // Wheels: on the car, or on their way off and on again
 const steer=c.at===2||c.at===3?cl(TR.k[floor(mod(along(c),L)/TR.ds)%TR.n]*2.6*(c.at===2?1:0),-.45,.45):0
 for(let k=0;k<4;k++){const wx=k<2?1.16:-1.14,s=k%2?-1:1,T0=c.corner[k],q=stop?u:-1;let out=0,ty=c.tyre;if(q>.9&&q<T0*.72){out=q<T0*.5?ease((q-.9)/.5):1-ease((q-T0*.5)/(T0*.2));if(q>T0*.45)ty=c.next>=0?c.next:wetWanted();if(q>.9+.5&&q<T0*.5)out=1.1}else if(q>=T0*.72)ty=c.next>=0?c.next:wetWanted();if(i===8&&!c.at&&k===0)out=1.05
  wheel(wx,.36+(out&&stop?.06*sin(out*3):0)-(out>.5?up:0),s*(.78+out*.95),ty,q<.9||q>T0*.72?c.brake:0,k<2?steer:0,still?0:c.odo*2.6)
  if(c.brake>560&&c.at===2&&(1-DAYLIGHT)>.3){use(flares);box(wx,.36,s*1.01,.34,.34,.05,0xff6a28);use(actors)}}
 free()
 // Tail light in the wet and the dark, sparks from the guns, sparks off the floor at speed
 use(flares);if(c.v>.5&&(S.wet>.2||S.fog>.4||DAYLIGHT<.4)&&(S.wet<.2||floor(S.t*5)%2||still)){pose(P.x,P.y+.14,P.z,P.a,P.p);box(-1.99,.46,0,.07,.18,.24,0xff4a38);if(DAYLIGHT<.4)for(const s of [-1,1])box(1.98,.3,s*.3,.06,.1,.16,0xfff1bd);free()}
 if(!still&&stop)for(let k=0;k<4;k++){const T0=c.corner[k];if(u>.42&&u<.95||u>T0*.72&&u<T0)for(let j=0;j<11;j++){const f=S.t*2.6+j/11+k*.37,g=mod(f,1),r=hsh(j*7+k+floor(f)*13),q=hsh(j*3+k*5+floor(f)*7),s=k%2?-1:1,z=.13*(1-g*.5);box(P.x+(k<2?1.16:-1.14)+(r-.5)*2.6*g,P.y+max(.05,.42+q*2.4*g-2.6*g*g),P.z+s*(1.02+1.3*g*(.3+q)),z*1.5,z,z,g<.35?0xfff1bd:j%2?0xffd257:0xff8f2e)}}
 if(!still&&c.at===2&&c.v>15.6&&DAYLIGHT<.8)for(let j=0;j<4;j++){const r=hsh(j+floor(S.t*20)+i*7);pose(P.x,P.y,P.z,P.a,P.p);box(-1.9-j*.5-r*.4,.2+r*.2,(r-.5)*.6,.13,.1,.1,j%2?0xffd77a:0xff9a3c);free()}
 use(actors)
 // Spray, gravel and tyre smoke
 if(still)return
 const wet=S.wet,mv=cl((c.v-3)/9);if(c.at===2&&wet>.3&&S.snow<.3&&mv>0){const N=7;for(let j=0;j<N;j++){const g=mod(S.t*2.1+j/N+hsh(i)*3,1),r=hsh(j+floor(S.t*2.1+j/N+hsh(i)*3)*7+i*31),bx=-2-g*6.4*mv,sz=(r-.5)*(.8+2.2*g);puff(P.x+cos(P.a)*bx+sin(P.a)*sz,P.y+.35+g*1.15*wet,P.z-sin(P.a)*bx+cos(P.a)*sz,(.5+1.15*g)*mv*(.5+wet*.6),0xe3eef2,j,g*g*.95)}}
 if(c.spin>0&&c.spin<4.4)for(let j=0;j<9;j++){const g=mod(S.t*.9+j/9,1),r=hsh(j*3+i);puff(P.x+(r-.5)*3,P.y+.4+g*2.2,P.z+(hsh(j+50)-.5)*3,.8+g*1.6,j%3?0xd9c092:0xf1eee4,j,g*g*(c.spin>3?1.1:.9))}
 if(c.slow)for(let j=0;j<5;j++){const g=mod(S.t*1.1+j/5,1);puff(P.x-cos(P.a)*(1.2+g*2.4),P.y+.4+g*1.1,P.z+sin(P.a)*(1.2+g*2.4)+(j%2-.5)*.6,.45+g*.9,0x9aa1ab,j,g*g)}
 if(S.phase==='race'&&S.t-c.hop<1.1&&c.v<9)for(let j=0;j<4;j++){const g=mod(S.t*1.6+j/4,1);puff(P.x-1.6-g*1.6,.4+g*.8,P.z+(j%2-.5)*1.5,.5+g*.9,0xe9edf0,j,g)}}
// The post in front of the eyes is thin and see through, and leaves the wet mark of the road behind it alone
const strutCar=new T.Object3D(),strut=new T.Mesh(new T.BoxGeometry(.02,.62,.012),new T.MeshBasicMaterial({color:0x101b30,transparent:true,opacity:.42,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));strut.position.set(1.02,1.18,0);strut.visible=false;strutCar.add(strut);scene.add(strutCar)
// From the driver's seat: wheel with a screen, gloves, shift lights, two mirrors, the bar across the eyes
function cockpit(c,a,b){const back=S.all.find(o=>o!==c&&onRoad(o)&&onRoad(c)&&ahead(o,c)<13),sky=DAYLIGHT<.35?0x2a4470:AIR.uDusk.value>.5?0xf0b08e:0x9cc9f2,dark=0x20242f,turn=c.at===2?cl(TR.k[floor(mod(c.s,L)/TR.ds)%TR.n]*5,-.7,.7):0,rev=cl(mod(c.v,2.9)/2.9),glove=b
 box(.80,.70,0,.3,.12,.44,dark);box(.98,.72,0,.08,.14,.42,L2(a));for(const s of [-1,1]){box(.86,.86,s*.80,.08,.14,.28,a);box(.81,.885,s*.80,.03,.05,.23,sky);box(.81,.835,s*.80,.03,.05,.23,0x555c6a);if(back)box(.80,.85,s*(.80-.05*s*back.l/2),.03,.045,.07,C[back.id]?C[back.id][0]:W);box(.86,.74,s*.66,.05,.05,.3,dark)}
 for(const s of [-1,1])box(.34,1.44,s*.40,.8,.06,.06,dark,s*.12);box(.74,1.50,0,.06,.06,.66,dark);strut.visible=true;strutCar.position.set(P.x,P.y+.14+(c.up||0),P.z);strutCar.rotation.set(0,P.a,P.p||0,'YXZ')
 const W1=(u,v,w,h,d,col)=>{const y=.80+v*cos(turn)-u*sin(turn),z=u*cos(turn)+v*sin(turn);box(.60+d,y,z,.05,h,w,col,0,0,turn)}
 W1(0,0,.27,.15,0,dark);W1(0,.015,.16,.08,-.03,0x9dddc8);W1(-.04,.02,.04,.04,-.04,dark);W1(.035,.015,.06,.025,-.04,dark);for(const s of [-1,1]){W1(s*.155,0,.05,.2,-.01,0x3b465c);W1(s*.155,-.01,.085,.11,-.05,glove);W1(s*.095,-.055,.03,.03,-.035,s>0?0xe2442f:0xffcb47)}
 for(let j=0;j<5;j++)W1(-.08+j*.04,.085,.03,.022,-.035,j/5<rev?(j<2?0x57cf7a:j<4?0xffcb47:0xe2442f):0x3b465c)
 for(const s of [-1,1]){const y=.79-s*sin(turn)*.155,z=s*.155*cos(turn);box(.40,y-.11,z*1.5,.36,.08,.08,a,s*.2,.3)}}
const dim=new Map,L2=c=>{let q=dim.get(c);if(!q)dim.set(c,q=new T.Color(c).multiplyScalar(.7).getHex());return q}
function safetyCar(){const c=S.safety;where(c,P);c.wx=P.x;c.wy=P.y;c.wz=P.z;c.wa=P.a;pose(P.x,P.y+.1,P.z,P.a,P.p);box(0,.5,0,3.5,.5,1.62,W);box(0,.44,0,3.52,.2,1.66,0xff8a26);box(-.25,.92,0,1.8,.46,1.4,PANE);box(-.3,1.17,0,1.6,.1,1.34,W);box(-1.6,.92,0,.4,.1,1.5,0xff8a26);for(const u of [-1.1,1.1])for(const v of [-1,1])box(u,.34,v*.72,.66,.66,.26,0x20242f)
 use(flares);if(S.sc||c.at){const f=O.slow?1:floor(S.t*4)%2;box(-.3,1.34,f?.34:-.34,.34,.2,.5,0xffa52a);box(-.3,1.34,f?-.34:.34,.34,.2,.5,f?0xffd77a:0x5aa2ee);box(1.77,.52,-.5,.06,.2,.34,0xfff1bd);box(1.77,.52,.5,.06,.2,.34,0xfff1bd);box(-1.77,.52,.5,.06,.2,.34,0xff4a38);box(-1.77,.52,-.5,.06,.2,.34,0xff4a38)}free();use(actors)}
// act: 0 stand, 1 walk, 2 crouch, 3 arms up, 4 push, 5 shovel, 6 sit
function person(x,y,z,yaw,suit,hat,i,act=0,brolly=0){
 const t=O.slow?0:S.t,st=act===1||act===4?sin(t*11+i)*.17:0,low=act===2?.3:act===6?.34:0,hop=act===3&&!O.slow?abs(sin(t*7+i))*.22:0;pose(x,y+hop-low,z,yaw)
 for(const s of [-1,1])box(s*st+(act===2?.1:0),.24+low*.5,s*.11,.18,.48-low*.6,.17,0x2a3346);box(act===4?.1:0,.72,0,.32,.56,.46,suit);box(0,1.14,0,.32,.32,.32,SKIN[i%5]);box(0,1.32,0,.38,.14,.38,hat);box(.12,1.26,0,.24,.06,.3,hat)
 if(act===3)for(const s of [-1,1])box(0,1.24+(s>0?.12*sin(t*9+i):0),s*.32,.13,.6,.13,suit);else if(act===2||act===4)for(const s of [-1,1])box(.32,.8,s*.2,.5,.13,.13,suit);else if(act===5){box(.3,.78,0,.5,.13,.4,suit);box(.62,.5+.12*sin(t*5+i),0,.1,1.1,.1,0x9a6d45,0,-.6);box(1,.16+.12*sin(t*5+i),0,.4,.1,.46,0x8a93a0)}else for(const s of [-1,1])box(st*s*.8,.74,s*.29,.13,.46,.13,suit)
 if(brolly){box(0,1.7,.1,.06,.9,.06,INK);box(0,2.1,.1,1.24,.16,1.24,brolly);box(0,2.24,.1,.7,.14,.7,W)}free()}

// ---- The crews. Eleven people a box: a gun and a pair of hands for each wheel, two jacks and the one who says go.
const NAMES=[['Mina','Says go'],['Teo','Front jack'],['Sam','Rear jack'],['Rae','Gun, front right'],['Kit','Wheels, front right'],['Ari','Gun, front left'],['Eli','Wheels, front left'],['Mai','Gun, rear right']],JOBS11=[0,1,2,3,4,5,6,7,8,9,10]
const REST=[[4.75,3.7],[4.75,2.3],[-4.75,2.3],[1.5,1.5],[1.5,2.5],[4.7,1.2],[-1.5,1.5],[-1.5,2.5],[-4.7,1.2],[4.72,.2],[-4.72,.2]]
const crew=arr(33,i=>({box:floor(i/11),j:i%11,x:BOXES[floor(i/11)]+REST[i%11][0],z:REST[i%11][1],a:0,act:0}))
// Between stops: what each of them does, where, which way they face
const IDLE=[[0,1.5,-2.5,PI/2,0,'Reading the times'],[1,1.62,-1.1,0,2,'Working on Old Bess'],[2,-3.4,2.75,0,5,'Sweeping the floor'],[3,2.6,1.9,-PI/2,2,'Testing the gun'],[4,4.16,-.6,0,4,'Warming tyres'],[5,-1.5,-2.45,PI/2,0,'Making tea'],[6,-4.16,-.6,PI,4,'Counting tyres'],[7,-1.5,1.2,-PI/2,2,'Cleaning wheel nuts'],[8,4.7,2.7,-PI/2,6,''],[9,-4.7,1.6,-PI/2,0,''],[10,4.7,1.5,-PI/2,6,'']]
let hello=-99,helloWho=-1,riding=-1
function posts(b,c,work,q){
 // Where everybody should be, in the box's own measure
 const j=q.j,u=c?c.st:0,need=c?c.need:9
 if(!work)return null
 if(work==='push'){if(j===1||j===2)return [c.wx-BOXES[b]+(c.at===4?1:-1)*(c.at===4?cos(c.wa)*2.25*1:cos(c.wa)*2.2)+(j===1?.42:-.42)*sin(c.wa),c.wz+(c.at===4?-1:1)*sin(c.wa)*2.25+(j===1?.42:-.42)*cos(c.wa),4];const s=j%2?1:-1;return [s*4.86,-1.5+(j>>1)*.95,0]}
 const over=work==='work'&&u>need-.3||work==='gone',ready=work==='ready'
 if(j===0)return ready||over?[3.3,1.9,ready?0:3]:[3.3,1.9,0]
 if(j===1)return ready||over?[2.7,1.5,0]:[2.32,3.2,u<.8||u>need-.6?4:2]
 if(j===2)return ready?[-2.9,1.6,0]:over?[-2.9,1.8,0]:[-2.4,3.2,u<.8||u>need-.6?4:2]
 const k=j<7?(j-3>>1):2+(j-7>>1),gun=(j-3)%2===0,side=k%2?-1:1,wx=k<2?1.16:-1.14,T0=c?.corner[k]||3
 if(ready)return side>0?[k<2?3.3+(gun?0:.6):-3.0-(gun?0:.6),k<2?4.1-(gun?0:.5):1.5+(gun?.0:.8),0]:[wx+(gun?.35:-.35),1.55,0]
 if(over)return side>0?[-3.1-(k<2?0:.9)-(gun?0:.45),k<2?4.8:4.4,0]:[wx+(gun?.35:-.35),1.45,3]
 const out=u>.85&&u<T0*.72
 // On the near side the two of them stand clear of the hub, so the wheel can be seen between them
 const w=side>0?.80:.42;return gun?[wx+w,3.2+side*(side>0?1.3:1.5),u<T0?2:3]:[wx-w-(out?.1:0),3.2+side*(out?2.02:side>0?1.5:1.75),u<T0?(out?4:0):3]}
function crews(dt){
 const night=S.phase==='rest'||S.phase==='walk'
 for(const q of crew){const bx=BOXES[q.box],c=S.cars.find(o=>o.box===q.box&&(o.at===1||o.at===4||o.at===3&&(o.leg<2||o.px<bx+5)||o.booked))
  let work='';if(c){if(c.at===1||c.at===4)work='push';else if(c.booked&&c.at===2||c.at===3&&c.leg===0||c.at===3&&c.leg===1&&!c.need)work=c.job==='in'?'':'ready';else if(c.leg===1)work='work';else work='gone'}
  let to=c&&posts(q.box,c,work,q),act=0,face=-PI/2
  if(to){face=work==='work'||work==='push'?0:-PI/2;act=to[2]}
  else if(S.phase==='snow'){ // clear the lane, then play
   const s=S.sweepT||0,own=q.j+q.box*11;if(s<46){to=[mod(own*3.1+s*.5*(own%2?1:-1)+5.2,10.4)-5.2,5.4+own%4*.95];act=5;face=own%2?0:PI}
   else{const a=own%11;if(a<4){to=[-3+a*.9,4+a%2*.8];act=mod(S.t+a,3)<.8?3:0;face=0}else if(a<8){to=[1.6+(a-4)*.8,4.6-a%2*.7];act=mod(S.t+a*1.3,2.6)<.7?3:0;face=PI}else{to=[(a-9)*1.1,6.6];act=2;face=a%2?0:PI}}}
  else{const J=IDLE[q.j];to=J[0]===2?[-3.4+2.4*sin(S.t*.22+q.box),2.75]:[J[1],J[2]];face=J[3];act=J[4];if(S.t-S.cheer<6&&S.phase!=='rest')act=3}
  const tx=bx+to[0],tz=to[1],dx=tx-q.x,dz=tz-q.z,d=hypot(dx,dz),sp=min(d,dt*(work?7.6:3));if(d>.03){q.x+=dx/d*sp;q.z+=dz/d*sp}
  const moving=d>.12;q.a=moving?atan2(-dz,dx):work==='work'&&act?atan2(q.z-3.2,-(q.x-bx-(q.j<3?0:(q.x>bx?1.16:-1.14)))):face;if(!moving&&work==='work'&&(q.j===1))q.a=PI;if(!moving&&work==='work'&&q.j===2)q.a=0
  if(work==='push'&&(q.j===1||q.j===2)&&c)q.a=c.at===4?c.wa+PI:c.wa
  if(hello>S.t-3&&helloWho===q.j+q.box*11&&!work)act=3
  q.act=moving?act===4?4:1:act
  person(q.x,.09,q.z,q.a,SUIT[q.box],HATS[q.box],q.j+q.box*11,q.act)
  // A tyre in the arms of whoever carries it, a gun in the hand, a board for the one who says go
  if(!moving&&work==='ready'&&q.j>=4&&q.j%2===0){box(q.x+.4,.55,q.z+.1,.42,.66,.66,0x20242f);box(q.x+.4,.55,q.z+.1,.45,.44,.44,RIM[wetWanted()]);box(q.x+.4,.55,q.z+.1,.47,.3,.3,0x20242f);box(q.x+.4,.55,q.z+.1,.49,.18,.18,0x9aa1ab)}
  if(q.j===0&&work&&work!=='push'){const go=work==='gone'||c.st>=c.need;box(q.x-.35,1.5,q.z,.07,1.5,.07,W);box(q.x-.35,2.2,q.z,.16,.6,.6,go?0x57cf7a:RED)}
  if(work==='work'&&c.st>.4&&(q.j===1||q.j===2)){const s=q.j===1?1:-1;box(bx+s*2.0,.3,3.2,.9,.16,.34,RED);box(bx+s*1.72,.5,3.2,.2,.34,.5,INK)}}
 // Hoses hang from the boom, lights over the box
 use(flares);BOXES.forEach((x,i)=>{if(i===2&&camID===2)return;const c=S.cars.find(o=>o.box===i&&o.at===3&&o.leg===1&&o.need);box(x+2.5,3.36,5.3,.34,.34,.34,c?c.st>=c.need?0x57e08a:0xff4a38:DAYLIGHT<.5?0xffb331:0x57e08a)});use(actors)}

// ---- The people of the circuit. Each has a place, a job and something they do.
const FOLK=[['Lou','Marshal, flags',()=>{const p=country.posts[1];return [p.x,p.y,p.z,-PI/2,flagOut()?3:0,0xff8a26]}],['Sol','Photographer',()=>[-34.6,0,-21.4,.9,2,0x46566b]],['Lin','Race engineer',()=>[.9,0,9.36,-PI/2,0,0x7d4cc4]],['Vera','Race director',()=>[21.85,6.0,-1.5,PI,flagOut()?3:6,0x7d4cc4]],['Tomo','Commentator',()=>[19.85,6.0,1.5,PI,S.t-S.cheer<6||S.cars.some(c=>c.duel>=0)?3:6,0x31a88b]],['Jay','Starter',()=>[10.4,0,9.4,-PI/2,S.phase==='form'||S.t-S.cheer<4?3:0,0xfff3d8]],['Nora','Ice cream',()=>[1.7,0,-19,-PI/2,0,0xef6f9d]],['Biscuit','Paddock cat',()=>[cat.x,cat.y,cat.z,cat.a,cat.walk?1:0,0xec892c]]]
const flagOut=()=>S.sc||S.phase==='storm'||S.cars.some(c=>c.spin>0||c.slow),cat={x:5.4,y:1.19,z:9.98,a:0,walk:false}
function catWalk(){const u=S.cat?S.t-S.cat:-1;if(u>=0){const k=cl(u/5),h=cl((u-7.5)/4.5);cat.walk=k<1||h>0&&h<1;const p=ease(k)*(1-ease(h));cat.x=5.4;cat.z=mix(9.98,4.6,p);cat.y=p<.06?1.19*(1-p/.06)+.09:.09;cat.a=h>0?-PI/2:PI/2}
 else{const p=mod(S.t,64),w=ease((p-10)/9)-ease((p-44)/9);cat.walk=p>10&&p<19||p>44&&p<53;cat.x=5.4-w*4;cat.z=9.98;cat.y=1.19;cat.a=cat.walk?p<30?PI:0:PI/2}
 const t=O.slow?0:S.t,s=cat.walk?sin(t*13):0,fur=0xec892c;pose(cat.x,cat.y,cat.z,cat.a);box(0,.36,0,.72,.32,.32,fur);box(.38,.56,0,.38,.36,.38,fur);box(.52,.48,0,.18,.16,.24,W);for(const k of [-1,1]){box(.38,.8,k*.13,.12,.16,.1,fur);box(.24+s*k*.1,.14,k*.1,.12,.28,.12,W);box(-.26-s*k*.1,.14,k*.1,.12,.28,.12,W)}box(-.42,.62,.06*sin(t*2),.12,.6,.12,0xca6a21);free()}
function folk(dt){
 use(flares);for(const c of S.all){if(!c.at||c.id===8)continue;const p=wallAt(c.wx,c.wz);box(17.34,p[0],p[1],.05,.15,.15,c.id<8?C[c.id][0]:0xfff9e6)}use(actors)
 {let n=0;const B=country.tarU;if(DAYLIGHT<.75||S.rain>.5||S.fog>.4)for(const c of S.all)if((c.at===2||c.at===3)&&n<9)B.uBeam.value[n++].set(c.wx,c.wz,cos(c.wa??0),-sin(c.wa??0));B.uBeams.value=n}
 for(let j=0;j<4;j++)person(20-.05+(j>1?2:0)-.1,6.0,[-1.5,0,0,1.5][j],PI,[0x46566b,0xd8432f,0x46566b,0x2f78dc][j],W,190+j,6)
 for(const [i,[n,job,at]] of FOLK.entries()){if(n==='Biscuit')continue;const [x,y,z,a,act,suit]=at();person(x,y+(z>-30&&abs(x)<46&&y<5?.09:0),z,a,suit,n==='Vera'||n==='Tomo'?INK:n==='Lou'?0xff8a26:INK,40+i,hello>S.t-3&&helloWho===100+i?3:act,S.rain>.3&&i>0&&y<5?[RED,0x2f78dc,GOLD][i%3]:0);if(n==='Sol'){pose(x,y,z,a);box(.62,.95,0,.6,.22,.24,INK);free()}}
 // Marshals at their posts, flags when something is wrong
 country.posts.forEach((p,i)=>{if(i!==1)person(p.x,p.y,p.z,-PI/2,0xff8a26,W,60+i,flagOut()?3:0,0);if(flagOut()){const w=O.slow?0:sin(S.t*6+i)*.3;box(p.x+.3,p.y+1.7,p.z+.3,.07,1.3,.07,W);box(p.x+.86+w*.2,p.y+2.1,p.z+.3,1.1,.72,.08,S.phase==='storm'?RED:0xffd12e,0,w)}})
 // Timing stands on the pit wall
 for(const [k,x] of [-12.5,-1.5,13.2].entries())for(let j=-1;j<=1;j++)person(x+j*.9,.09,9.22,-PI/2,SUIT[k],INK,70+k*3+j,6)
 // Pit walk: visitors stroll in the lane
 const open=S.phase==='walk'&&!S.all.some(c=>c.at===3&&c.id!==8||c.at===2);S.stroll=cl((S.stroll||0)+(open?dt*.3:-dt*.6));if(S.stroll>.02)for(let i=0;i<30;i++){if(i/30>S.stroll)continue;const row=i%3,v=.5+hsh(i)*.4,u=mod(S.t*v+hsh(i+9)*60,60),d=u<30,x=-15+(d?u:60-u),z=5.75+row*1.15;const stop=mod(S.t*.11+hsh(i+3)*9,3)<.7;person(x,.1,z+(d?.3:-.3),d?0:PI,country.shirts[i%11],country.shirts[(i*5+3)%11],100+i,stop?3:1)}
 // Paddock: a buggy and a few people walking to work, each on their own line
 const u=mod(S.t*1.5,84),d=u<42,bx=-21+(d?u:84-u);{pose(bx,.07,-9.6,d?0:PI);box(0,.46,0,1.7,.4,1,GOLD);box(-.2,.9,0,.7,.5,.9,INK);box(0,1.62,0,1.5,.1,1.06,W);for(const p of [-.6,.6])for(const q of [-.44,.44]){box(p,.24,q,.44,.44,.18,0x20242f);box(p,1.2,q,.07,.8,.07,W)}free()}
 for(let i=0;i<6;i++){const v=.7+hsh(i)*.3,w=mod(S.t*v+i*13,80),e=w<40;person(-20+(e?w:80-w),.08,e?-4.5:-5.1,e?0:PI,country.shirts[(i*3)%11],INK,140+i,1,S.rain>.3?[RED,W,0x2f78dc][i%3]:0)}
 // First up at the camp: a stretch, a walk to the fire, smoke from the kettles
 if(S.m>330&&S.m<520&&S.rain<.3)for(let i=0;i<7;i++){const f=[[-5.4,-33.4],[-1,-40.4],[-55,49],[-44.5,53]][i%4],a=i*2.4,w=ease(cl(mod(S.t*.05+hsh(i),1)*2)),r=5.6-3.4*w,x=f[0]+cos(a)*r,z=f[1]+sin(a)*r;person(x,country.ground(x,z).h,z,a,country.shirts[i%11],SKIN[i%5],210+i,w>.98?mod(S.t+i,6)<2?3:0:1);if(!O.slow&&i<4)for(let j=0;j<6;j++){const g=mod(S.t*.12+j/6,1);puff(f[0]+g*2.2,country.ground(f[0],f[1]).h+1+g*6,f[1]-g*.8,.5+g*1.3,0xf4ead8,j,g*g)}}
 // Lights on the start gantry
 use(flares);const lit=S.lights,green=S.phase==='race'&&S.t-S.cheer<4;for(let j=0;j<5;j++)if(green||j<lit||S.sc)box(LINE+.58,5.02,12.35+j*.8,.1,.42,.42,green?0x57e08a:S.sc?(floor(S.t*2)%2||O.slow?0xffb331:0x7a4a1c):0xff4a38);use(actors)
 // Winners
 const w=S.t-S.overAt;if(S.phase==='podium'&&w>6){S.podium.forEach((id,k)=>{const [a,b]=C[id];person(20+[0,-1.7,1.7][k],[1.2,.85,.6][k],4.4,-PI/2,a,b,160+k,3)});if(!O.slow)for(let j=0;j<46;j++){const f=mod(S.t*.28+hsh(j),1);box(17+hsh(j+7)*6+sin(S.t*2+j)*.3,.3+(1-f)*6.4,3.6+hsh(j+3)*2.6,.2,.2,.06,[0xe23a2a,GOLD,0x2f78dc,W,0x7d4cc4][j%5],S.t*3+j,S.t*2+j)}for(let j=0;j<12;j++)person(15.6+j%6*1.5,.09,j<6?6.1:7,PI/2,SUIT[j%3],HATS[j%3],170+j,3)}
 // Snow: people clear the lane, build, throw
 if(S.phase==='snow'){S.sweepT=(S.sweepT||0)+dt;const g=cl((S.sweepT-46)/20);if(g>.05)BOXES.forEach((x,i)=>{const X=x,Z=6.6;box(X,.4*g,Z,1.1*g,.9*g,1.1*g,0xf4f7fa);box(X,1.05*g,Z,.8*g,.7*g,.8*g,0xffffff);if(g>.6){box(X,1.6*g,Z,.56,.52,.56,0xf4f7fa);box(X,1.62*g,Z+.32,.1,.1,.24,0xff8a26);box(X,1.92*g,Z,.6,.14,.6,INK);box(X,2.1*g,Z,.4,.34,.4,INK);box(X,1.34*g,Z,.72,.14,.72,SUIT[i])}});if(S.sweepT>46)for(let i=0;i<9;i++){const f=mod(S.t*.55+hsh(i),1),b=i%3,dir=i%2?1:-1;if(f<.62)box(BOXES[b]-1.6+(dir>0?f:.62-f)*6.6,1.2+4*f*(.62-f)*2.4,4.5+hsh(i)*.4,.26,.26,.26,0xffffff)}}
 else S.sweepT=0}
// ---- Air display and fireworks
function above(){
 if(S.ev===7){const u=EVLEN[7]-(S.evEnd-S.t);for(let k=0;k<3;k++){const x=u*15+(k?-5:0)-130,y=25+3*sin(x*.03)+k*.3,z=-12+[0,4.4,-4.4][k]-x*.16;pose(x,y,z,.16,.1*cos(x*.03));const c=[RED,0x2f78dc,GOLD][k];box(0,0,0,3.4,.62,.62,c);box(.3,.06,0,.86,.14,5,W);box(.3,.1,0,.5,.16,5.1,c);box(-1.5,.4,0,.5,.8,.12,c);box(-1.5,.1,0,.5,.1,1.7,W);box(.5,.42,0,.7,.3,.4,PANE);box(1.76,0,0,.08,1.5,.2,INK,0,0,S.t*30);free()
   if(!O.slow)for(let j=0;j<46;j++){const X=x-3-j*1.55;if(X<-128)break;const g=j/46;puff(X,25+3*sin(X*.03)+k*.3+sin(j*1.7)*.2,-12+[0,4.4,-4.4][k]-X*.16,1+g*2.2,c,j,g*g*.92)}}}
 for(const b of AIR.uBoom.value)b.z=0
 if(S.ev===8&&!O.slow){use(flares);for(let k=0;k<6;k++){const T0=3.6,v=S.t+k*.6,u=mod(v,T0),n=floor(v/T0),cx=-34+hsh(n*5+k)*64,cz=2-hsh(n*3+k)*30,H=21+hsh(n+k*9)*9,c=(n+k)%5,col=BURST[c],big=8.5+hsh(n*7+k)*4
   if(u<.7)for(let j=0;j<5;j++)box(cx,H*(u/.7)-j*1.2,cz,.4,1,.4,j?0xff9a3c:0xfff1bd)
   else{const g=(u-.7)/2.6,open=1-(1-min(1,g*1.7))**3,lit=max(0,1-g*1.15);if(lit>AIR.uBoom.value[k%3].z){AIR.uBoom.value[k%3].set(cx,cz,lit*(1-.75*DAYLIGHT));AIR.uBoomC.value[k%3].copy(paint(col))}
    for(let j=0;j<96;j++){if(g>.55+hsh(j)*.45)continue;const a=j*2.4,e=acos1(1-2*(j+.5)/96),r=(j%3?big:big*.55)*open,s=1.05*(1-g*.55),q=sin(e)*r,y=H+cos(e)*r-g*g*4.5;box(cx+cos(a)*q,y,cz+sin(a)*q,s,s,s,g<.12?0xfff9e6:g>.5&&j%2?0xfff1bd:j%3?col:BURST[(c+2)%5])}}}use(actors)}}
const BURST=[0xff6a5a,0xffd257,0x6fd6cf,0xc99bff,0x8fd66a]
const acos1=Math.acos

// ---- Cameras
const CAMS=['Isometric','In the car','In the garage','Race control','At the box','Pit lane','Follow the car','Home stand','Lake bend','Over the climb','Paddock cat','Drone','Free camera'],FREE=12,RIDE=1
const roam=V3(),free3=V3(-30,16,46),eye=V3(),look=V3(),HOME={az:.55,el:.74};let camID=0,az=HOME.az,el=HOME.el,zoom=1,anchor=null,view=cam,DAYLIGHT=1,roamingNow=true
// How large the floating island is in the flat view, with its cliff, so all of it fits any window
const ISLE=(()=>{let l=1e9,r=-1e9,b=1e9,t=-1e9;const {az,el}=HOME;for(const [x,z] of country.EDGE)for(const y of [country.ground(x*.98,z*.98).h+4,-11]){const u=x*cos(az)-z*sin(az),v=y*cos(el)-(x*sin(az)+z*cos(az))*sin(el);l=min(l,u);r=max(r,u);b=min(b,v);t=max(t,v)}
 const u=(l+r)/2,d=-(b+t)/2/sin(el);return {w:r-l,h:t-b,x:u*cos(az)+d*sin(az),z:d*cos(az)-u*sin(az)}})()
const chosen=()=>S.cars[S.focus]
function aim(){
 const inside=roamingNow,t=O.slow?0:S.t;view=camID?persp:cam
 if(!camID){const h=(inside?max(90,126/aspect):max(ISLE.h*1.15,ISLE.w*1.07/aspect))/zoom,cx=inside?0:ISLE.x,cz=inside?-13:ISLE.z,w=h*aspect
  if(anchor){const q=anchor();if(q){const k=leapView?1:.16;roam.x+=(q.x-cx-roam.x)*k;roam.z+=(q.z-cz-roam.z)*k;roam.y+=((q.y||0)+1-roam.y)*k}else anchor=null}else roam.y*=.9
  Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:-200,far:900});look.set(roam.x+cx+(inside?2.3*cos(az):0),(inside?1:0)+roam.y,roam.z+cz);if(anchor)look.set(roam.x+cx,roam.y,roam.z+cz);eye.set(180*sin(az)*cos(el),180*sin(el),180*cos(az)*cos(el)).add(look);cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix()}
 else{let fov=56;const c=chosen(),a=c.wa??0,x=c.wx??0,y=c.wy??0,z=c.wz??0,car=(u,v,w)=>[x+cos(a)*u+sin(a)*w,y+v,z-sin(a)*u+cos(a)*w]
  const busy=S.cars.find(o=>o.at===3&&o.leg===1&&o.need)||S.cars.find(o=>o.at===3&&o.leg===0||o.booked),bx=BOXES[busy?busy.box:boxAt];if(busy)boxAt=busy.box;boxX+=(bx-boxX)*.12
  if(camID===4){eye.set(boxX+4.4,2.35,8.7);look.set(boxX+.25,.78,3);fov=46}
  else if(camID===2){eye.set(15.6,6.3,7.4);look.set(11.1,.55,-1.2);fov=50}
  else if(camID===3){eye.set(26.4,11.9,5.9);look.set(19.7,6.7,-.3);fov=42}
  else if(camID===5){eye.set(-23.4,2.9,6.2);look.set(0,.6,5.6);fov=52}
  else if(camID===6){const on=c.at===2||c.at===3;eye.set(...(on?car(-8.5,3.4,1.6):[x+5,3.4,z+9]));look.set(...car(on?5:0,.6,0));smooth(eye,look)}
  else if(camID===RIDE){eye.set(...car(-.16,1.30+(c.up||0),0));if(c.at===2)sample(c.s+7,Q);const p=c.at===2?Q.p*7:0,lean=c.at===2&&!O.slow?cl(TR.k[floor(mod(c.s+5,L)/TR.ds)%TR.n]*14,-1.6,1.6):0;look.set(...car(12,.30+p+(c.up||0),-lean));fov=72;if(!O.slow&&c.v>4)eye.y+=.008*sin(S.t*41)}
  else if(camID===7){eye.set(-13.4,6.3,24);look.set(4,.6,6);fov=60}
  else if(camID===8){eye.set(-52.6,5.4,-27);look.set(-38,1.8,-36);fov=58}
  else if(camID===9){eye.set(40,14,-26);look.set(20,2.6,-39);fov=54}
  else if(camID===10){eye.set(cat.x+1.9,cat.y+1.1,cat.z-2.2);look.set(cat.x,cat.y+.5,cat.z);fov=52}
  else if(camID===11){eye.set(4+46*sin(t*.05+.6),33,-14+46*cos(t*.05+.6));look.set(2,1,-14)}
  else{eye.copy(free3);look.set(free3.x-sin(az),free3.y-Math.tan(el),free3.z-cos(az))}
  persp.position.copy(eye);persp.aspect=aspect;persp.fov=cl(fov/zoom,12,92);persp.lookAt(look);persp.updateProjectionMatrix()}
 leapView=false;view.updateMatrixWorld()}
let boxAt=1,boxX=0,leapView=true;const lagE=V3(),lagL=V3();function smooth(e,l){if(leapView||lagE.distanceTo(e)>14){lagE.copy(e);lagL.copy(l)}else{lagE.lerp(e,.3);lagL.lerp(l,.4)}e.copy(lagE);l.copy(lagL)}

// ---- One frame
// Nine moments of the day: the colour of shadows, the colour of light, how strong colours are
const GRADE=[[0,.40,.60,1.22,.46,.66,1.20,.50],[270,.48,.52,1.06,.78,.66,1.06,.62],[352,.62,.56,1.16,1.52,1.00,.80,.98],[405,.66,.68,1.14,1.58,1.22,.72,1.02],[480,.86,.94,1.14,1.06,1.01,.94,.98],[720,.90,1,1.08,1.03,1.02,.95,1.02],[960,.90,.93,1.08,1.08,1,.86,1.03],[1060,.84,.66,1.00,1.56,1.20,.56,1.06],[1115,.74,.50,.98,1.80,1.00,.56,1.06],[1165,.60,.40,1.02,1.34,.66,.72,.94],[1225,.44,.46,1.14,.78,.60,1.10,.74],[1300,.40,.60,1.22,.46,.66,1.20,.50],[1440,.40,.60,1.22,.46,.66,1.20,.50]]
const MOOD={storm:[.56,.80,.86,.60,.80,.80,.56],rain:[.78,.90,1.06,.80,.90,.98,.66],fog:[1,1,1.02,1,1,1,.72],snow:[.92,.99,1.10,1,1.01,1.06,.78],dull:[.94,.97,1.02,.95,.97,1,.84]}
function grade(day){const m=S.m;let i=1;while(GRADE[i][0]<m)i++;const a=GRADE[i-1],b=GRADE[i],t=ease((m-a[0])/(b[0]-a[0])),g=arr(7,k=>mix(a[k+1],b[k+1],t));for(const [k,w] of [['dull',cl(S.cloud)*(1-S.rain)*(1-S.storm)],['rain',S.rain*(1-S.storm)],['storm',S.storm],['fog',S.fog],['snow',S.w===8?S.snow:0]])if(w>0)for(let j=0;j<7;j++)g[j]*=mix(1,MOOD[k][j],w*(.4+.6*day))
 const ns=(1-day)*settled;g[3]*=1-.34*ns;g[4]*=1-.36*ns;g[5]*=1-.46*ns;g[2]*=1-.2*ns;g[6]*=1-.25*ns
 AIR.uSh.value.set(g[0],g[1],g[2]);AIR.uLi.value.set(g[3],g[4],g[5]);AIR.uSat.value=g[6];const early=cl(1-abs(m-375)/85)*(1-S.rain);AIR.uMist.value=S.fog*1.12;AIR.uDew.value=early*(1-S.fog);return early}
const tints=['#e2efff','#ffe2c4','#7f96e0','#fff2d6','#ffa05c','#b4c6fa'].map(c=>new T.Color(c)),hazes=['#c3dfe4','#f0b08e','#2a3a5e','#b7c5cb','#f4cfae'].map(c=>new T.Color(c))
let lidAt=-9,wasCam=0,lidPhase=1;const LID=1.15
let drawnAt=0,shadowAt=-1,jump=true,settled=0,crowdNow=.9
const world={}
function draw(){
 const t=S.t,still=O.slow,dt=jump?3:cl(t-drawnAt,0,1);drawnAt=t;roamingNow=roaming()&&O.ext
 const th=(S.m/60-6)/12*PI,sunY=sin(th)+[.06,.12,.02,-.05][S.q],day=ease((sunY+.34)/.46),dusk=cl(1-abs(sunY-.02)*2.7)*cl(day*3),cloud=S.cloud,gloom=cl(S.rain*.5+S.storm*.45);DAYLIGHT=day
 const burst=S.ev===8&&!still?.22+.18*sin(t*4.1):0,flash=!still&&S.w===6&&S.storm>.6?(q=>q<.12?1:q>.2&&q<.28?.6:0)(mod(t,11.3)):0
 const a=AIR,early=grade(day);a.uT.value=still?0:t;a.uDay.value=day;a.uDusk.value=dusk;a.uCloud.value=cl((cloud-.3)/.65);a.uGloom.value=gloom;a.uShade.value=cl(1-abs(cloud-.42)*3)*day;a.uClip.value=roamingNow?0:1;a.uRainy.value=S.wet*(1-S.snow);if(!still)a.uDrift.value.x+=dt*.012*(S.kt/9)
 const off=S.ev===11;a.uLamps.value=(off?.12:1)*cl((.94-day)*1.25+cl(gloom*1.5-.25)*.72*day);DARK.value=off?.0:cl(1.06-day+cl(gloom*1.5-.25)*.75+S.fog*.3-.06)
 a.uSun.value.set(cos(th),max(.05,sin(th))*1.05,.62*sin(th)+.34).normalize();const mo=th+PI;a.uMoon.value.set(cos(mo)*.8,max(.08,sin(mo)),.55).normalize()
 const d=day>.3?a.uSun.value:a.uMoon.value,k=cl(day*1.4-.2);{const R=camID&&camID!==11?30:74,q=sun.shadow.camera;if(q.right!==R){q.left=-R;q.right=R;q.top=R*.81;q.bottom=-R*.81;q.updateProjectionMatrix();shadowAt=-1}}const sx=camID&&camID!==11?look.x*.8+eye.x*.2:0,sz=camID&&camID!==11?look.z*.8+eye.z*.2:-14;sun.target.position.set(sx,0,sz);sun.position.set(d.x*110+sx,max(.24,d.y)*110,d.z*110+sz);sun.color.copy(tints[5]).lerp(tints[3],k).lerp(tints[4],dusk*.85);sun.intensity=(mix(1.25,3.05,k)+dusk*1.2+1.5*cl(1-abs(sunY-.2)*4))*(1-.6*cloud)*(1-.3*gloom)+flash*3
 air.color.copy(tints[2]).lerp(tints[0],k).lerp(tints[1],dusk*.7);air.groundColor.set('#44528a').lerp(tints[3],k*.55);air.intensity=(mix(2.5,2.25,k)+cloud*.6*day)*(1-.36*gloom*(.35+.65*day))+flash*4+burst*1.4
 const near=camID?mix(80,16,S.fog):mix(260,200,S.fog),end=camID?mix(520,130,S.fog):mix(620,470,S.fog);scene.fog.near=near;scene.fog.far=end;scene.fog.color.copy(hazes[2]).lerp(hazes[0],day).lerp(hazes[1],dusk*.75).lerp(hazes[3],max(cloud*.5,S.fog*.9)*day).multiplyScalar(1-.4*gloom*day).lerp(hazes[4],early*.8);a.uHaze.value.copy(scene.fog.color);a.uFog.value.set(near,end)
 // Snow lies on the land all winter, on the track only while it falls
 const goal=max(S.q===3?.72:0,S.snow>.35?.98:S.snow*1.4);settled=jump?goal:settled+cl(goal-settled,-dt*.06,dt*.07);const sweep=S.phase==='snow'?cl((S.sweepT||0)/46):0
 const full=S.phase==='race'||S.phase==='form'||S.phase==='podium'?1:S.phase==='rest'?.06:S.phase==='snow'?.12:S.phase==='storm'?.34:S.m<180?.35:.62;crowdNow=jump?full:crowdNow+cl(full-crowdNow,-dt*.12,dt*.12)
 const close=!still&&S.phase==='race'&&S.t-S.overAt<6&&S.overAt?1:S.t-S.cheer<5&&!still?1:0,roll=still?-9:S.ev===9?mod((t-S.wave)*.34,1.5)-.2:-9
 actors.count=flares.count=puffs.count=0;use(actors)
 // The helmet: the opening closes over the old view, the view changes, the opening opens again
 const age=(performance.now()-lidAt)/1000/LID;lidPhase=age<.5?-1:1;lens.lid.value=age>=1||still?1.4:age<.5?1.4*(1-ease(age*2)):1.4*ease(age*2-1);if(still)lidPhase=1
 {const n=(lidPhase<0?wasCam:camID)===RIDE;riding=n?S.focus:-1;if(lens.lid.value<1.35){lens.shell.value.set(CARS[S.focus][2]).convertLinearToSRGB();lens.band.value.set(CARS[S.focus][3]).convertLinearToSRGB()}}
 strut.visible=false;for(const c of S.cars)racer(c,still);safetyCar();crews(paused?0:min(dt,.6));catWalk();folk(paused?0:min(dt,.6));above()
 // The windsock follows the wind, flags on the stand are stiff in a gale
 const w=S.wind*PI/180;for(let j=0;j<6;j++)box(26+(j*.4+.3)*sin(w)*-1,5.8-j*.05*(20/S.kt)+(still?0:sin(t*6+j)*.05),8.4+(j*.4+.3)*cos(w),.42,.6-j*.06,.42,j%2?W:RED)
 if(!roamingNow){country.trim(actors);country.trim(flares);country.trim(puffs,puffs.geometry.attributes.aGone.array)}
 for(const m of [actors,flares,puffs]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}puffs.geometry.attributes.aGone.needsUpdate=true
 Object.assign(world,{time:still?0:t,dt,dark:1-day,season:S.q,deep:settled,settled,onTrack:S.snow*(S.phase==='snow'||S.w===8?1:.6),wet:max(S.wet,early*.42)*(1-S.snow),sweep,ice:cl(settled*1.5-.75),rain:S.rain,crowd:crowdNow,cheer:close,roll,extended:roamingNow,still,jump,fly:S.kt<17&&S.rain<.1&&S.fog<.3&&day>.4&&S.snow<.3||S.ev===10,festival:S.ev===10,fogged:S.fog});site.snow(settled*(S.q===3||S.snow>.3?1:.6),jump?9:dt);country.update(world)
 {const q=!camID&&anchor&&anchor();tops.visible=![2,3].includes(lidPhase<0?wasCam:camID)&&!(q&&!(q.y>3)&&q.z<1.6&&q.z>-3.6&&abs(q.x)<16.3)}CUT.value=tops.visible?0:1;if(lidPhase>=0)aim()
 const u=lens;u.time.value=still?0:t;u.ortho.value=camID?0:1;u.rain.value=still?S.rain*.7:S.rain;u.flakes.value=S.w===8?cl(S.snow*2):0;u.slant.value=cl((sin(w)*-cos(az)+cos(w)*sin(az)*-1)*S.kt*.02,-.7,.7);u.stars.value=cl((.5-day)*2.2)*(1-cl((cloud-.35)*2));u.flash.value=flash*.5;u.turn.value=az+.35;u.phase.value=.024+.012*cos((S.day+S.m/1440)*PI/14);u.mirror.value=max(S.wet,early*.42)*(1-S.snow)
 u.tilt.value.set(cos(2*el)/max(.2,2*sin(el)*cos(el))*(boxH?(cam.top-cam.bottom)/lens.dims.value.y:1),19/((cam.top-cam.bottom)/lens.dims.value.y)/52)
 u.sunAt.value.set(.47+.22*cl((S.m/60-5)/14),.74+.17*max(0,sunY));u.moonAt.value.set(.47+.22*cl(mod(S.m/60-17,24)/14),.90-.06*abs(mod(S.m/60-17,24)/7-1))
 if(camID){view.getWorldDirection(u.fwd.value);u.rgt.value.setFromMatrixColumn(view.matrixWorld,0);u.upw.value.setFromMatrixColumn(view.matrixWorld,1);const q=Math.tan(persp.fov*PI/360);u.tang.value.set(q*aspect,q)}
 const now=performance.now();if(now-shadowAt>110||jump){shadowAt=now;renderer.shadowMap.needsUpdate=true}
 jump=false;renderer.setRenderTarget(buffer);renderer.setClearColor(0,0);renderer.render(scene,view);renderer.setRenderTarget(null);renderer.render(postScene,screenCam)}

// ---- Sound. The race is mixed the way T Minus mixes a launch: every source sits in a place, everything moves by slewing and nothing is switched, and
// one set of echoes ties it together. Each engine is a loop of real firing pulses whose speed follows the car. The four recorded voices are kept as files.
const voiceAt=k=>VOICES[k],SAYS=[1,2,0,3],MUTE=new Set([86,87,88,89,90,91,92,93,94,95,101])
// The words as they are shown. Same words as the recording, British spelling.
const wordsOf=n=>{const out=[];for(const i of n){let w=WORDS[i].replace('Tires','Tyres').replace('Tire ','Tyre ');out.push(w)}const s=out.join(' ').replace(/ Degrees$/,' degrees');return s+'.'}
// Bands of noise: middle, width
const TONES={road:[392,313],hum:[165,93],rubber:[1662,530],spray:[3520,2180],wet:[2231,1685],rush:[1350,1500],lake:[370,387],leaves:[4620,3305],gust:[234,183],flags:[1291,120],rain:[2140,2217],roof:[940,831],puddle:[567,443],crowd:[493,270],chat:[1050,620],cheer:[887,471],shriek:[1900,700],insect:[7270,86],air:[4880,3100],electric:[310,39],fan:[112,68],fire:[760,900],prop:[165,70]}
// Single sounds: pitch, length, how pure
const HITS={jack:[110,.34,.45],clunk:[196,.21,.4],ring:[820,.7,.9],drop:[84,.5,.35],hiss:[3100,.75,.06],shift:[142,.11,.3],crackle:[640,.09,.12],chirp:[1050,.3,.3],beep:[842,.34,.96],go:[1263,.95,.97],boom:[56,2.3,.34],crash:[184,1.3,.1],rumble:[48,5.5,.45],whistle:[1500,.8,.93],spark:[2900,1.5,.05],bell:[392,3.2,1],bird:[1700,.32,.98],duck:[574,.28,.59],owl:[330,.6,.98],sheep:[410,.55,.7],cup:[2652,.3,.87],tool:[1480,.4,.8],step:[330,.1,.2],squelch:[1986,.12,.09],close:[993,.07,.21],horn:[311,1.1,.86],splash:[681,.36,.2]}
// Four gears. A car changes up near the top of one and only comes back down well below it, so it never hunts between two.
const GEARS=[5.4,9,13,18.6]
const audio={on:false,ctx:null,bank:[],next:0,last:0,cars:[],busy:false,voices:new Map(),lib:new Map(),ones:new Set(),due:{},at:0,
 slew(p,v,k=.09){if(Number.isFinite(v))p.setTargetAtTime(v,this.ctx.currentTime,k)},
 gain(to,v){const g=this.ctx.createGain();g.gain.value=v;g.connect(to);return g},
 filter(to,type,f,q=.7){const a=this.ctx.createBiquadFilter();a.type=type;a.frequency.value=f;a.Q.value=q;a.connect(to);return a},
 buffer(n,rate,fill){const b=this.ctx.createBuffer(1,n,rate);fill(b.getChannelData(0));return b},
 build(){
  const c=this.ctx=new AudioContext({latencyHint:'balanced'}),out=LW.output(c),clip=c.createWaveShaper(),lim=c.createDynamicsCompressor()
  clip.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh(1.1*(i/1024-1))*.97);clip.connect(out);lim.threshold.value=-7;lim.ratio.value=14;lim.knee.value=6;lim.attack.value=.003;lim.release.value=.34;lim.connect(clip)
  this.master=this.gain(lim,0);this.bed=this.gain(this.master,1);this.bus={};for(const k of ['engines','pit','weather','crowd'])this.bus[k]=this.gain(this.bed,0);this.bus.speech=this.gain(this.master,0)
  this.radio=this.filter(this.filter(this.bus.speech,'highpass',300),'lowpass',3700)
  // Seven echoes, left and right in turn: the garage wall, the stands, the hill
  this.echo=this.gain(this.bed,.8);for(let j=0;j<7;j++){const d=c.createDelay(.7),p=c.createStereoPanner();p.pan.value=sin(j*17)*.89;d.delayTime.value=[.031,.047,.083,.127,.198,.317,.47][j];this.echo.connect(d);d.connect(this.filter(p,'lowpass',4600/(1+j*.71)));p.connect(this.gain(this.bed,.32/(1+.44*j)))}
  // Beds of noise that loop without a seam: white, brown, soft, crackling, uneven, bubbling
  this.beds=arr(6,i=>{const rate=24000,n=round(rate*(3.3+i*.37)),r=roll(90+i*31);return this.buffer(n,rate,a=>{let brown=0;for(let j=0;j<n;j++){const w=r()*2-1;brown=.977*brown+.17*w;const x=j/n;a[j]=cl([w*.8,brown,.4*w+.7*brown,w*(r()>.996?1:.03),w*(.62+.2*sin(TAU*x*5)+.18*sin(TAU*x*11)),(.6*brown+.3*w)*(.25+.75*(.5+.5*sin(TAU*x*43))**3)][i],-1,1)}const f=1200;for(let j=0;j<f;j++){const k=j/f;a[j]=a[j]*sqrt(k)+a[n-f+j]*sqrt(1-k)}})})
  this.beds.forEach(b=>{b.usable=b.duration-1200/24000})
  // Two engines for each of three voices: pulling hard, and coasting with a lazy burble
  this.motors=arr(3,i=>[true,false].map(hard=>this.engine(i,hard)))
  this.cars=arr(8,i=>{const pan=c.createStereoPanner(),g=this.gain(pan,0),f=this.filter(g,'lowpass',2000,.5);pan.connect(this.bus.engines);const send=this.gain(this.echo,.2);g.connect(send);
   const parts=this.motors[i%3].map(b=>{const s=c.createBufferSource(),v=this.gain(f,0);s.buffer=b;s.loop=true;s.connect(v);s.start(0,Math.random()*b.duration);return {s,v}});return {pan,g,f,send,parts,gear:2,rpm:.3,cut:0,load:.5,near:0,was:0}})},
 // One firing pulse rings through the pipe and dies away. Ninety-six of them, a little uneven, make a loop that never sounds like a buzzer.
 engine(i,hard){const rate=32000,P=[288,300,276][i],N=96,n=P*N,r=roll(700+i*13+hard),ring=hard?[[58,.75,34],[116,1.15,62],[236,.8,100],[470,.5,150],[980,.26,240],[1900,.12,420]]:[[58,.8,34],[112,1.1,50],[230,.5,90],[520,.18,180]]
  return this.buffer(n,rate,a=>{const len=P*7;for(let k=0;k<N;k++){const lame=[1,.86,.94,.8,.97,.88][k%6],amp=lame*(1+(r()-.5)*(hard?.10:.4))*(!hard&&r()<.10?1.7:1),at=round(k*P+(r()-.5)*P*(hard?.018:.05)),turn=ring.map(()=>(r()-.5)*.3)
    for(let j=0;j<len;j++){const t=j/rate;let v=0;for(let q=0;q<ring.length;q++){const [f,w,d]=ring[q];v+=w*sin(TAU*f*t+turn[q])*Math.exp(-t*d)}a[mod(at+j,n)]+=amp*v*min(1,j/10)}}
   let e=0,m=0;for(const v of a)m+=v/n;for(let j=0;j<n;j++){a[j]-=m;e+=a[j]**2/n}const k=.2/sqrt(e);for(let j=0;j<n;j++)a[j]=Math.tanh(a[j]*k*(hard?1.9:1.2))/(hard?1.7:1.15)})},
 sample(key){let b=this.lib.get(key);if(b)return b
  const rate=24000
  if(key==='gun'){ // the wheel gun: a whirr that climbs, hammering at the end
   const n=round(rate*.46),r=roll(5);b=this.buffer(n,rate,a=>{let th=0,low=0;for(let j=0;j<n;j++){const t=j/rate,u=j/n,hz=620+1250*ease(u*2.4);th+=TAU*hz/rate;const w=r()*2-1;low+=.34*(w-low);const hammer=u>.42?Math.exp(-mod(t*31,1)*5):.35;a[j]=(.20*sin(th)+.10*sin(th*2.01)+.5*low*(.4+hammer))*cl(t/.012)*cl((1-u)/.18)*.8}})}
  else{const [hz,len,pure]=HITS[key],n=floor(rate*len),r=roll(key.length*97+key.charCodeAt(0)),bell=key==='bell'||key==='ring',calls=['bird','duck','owl','sheep'].includes(key),flat=['beep','go','horn'].includes(key);b=this.buffer(n,rate,a=>{let th=0,s=0;const g=cl(hz*.00061,.011,.82);for(let j=0;j<n;j++){const u=j/n,t=j/rate;th+=TAU*hz/rate*(calls?1+.2*sin(6*u)+.05*sin(38*u):key==='whistle'?.7+.9*u:flat||bell?1:1+.24*Math.exp(-u*8));s+=g*(r()*2-1-s)
   const wave=bell?.4*sin(th)+.24*sin(th*2.76)*Math.exp(-u*4)+.16*sin(th*5.4)*Math.exp(-u*9)+.16*sin(th*.5):.55*sin(th)+.22*sin(th*2.005)+.11*sin(th*3.013)
   a[j]=(wave*pure+cl(s*(hz<200?5:2),-1,1)*(1-pure))*cl(t/.004)*cl((len-t)/.03)*(flat||calls||key==='whistle'?sin(u*PI)**.4:key==='spark'?(r()>.985?2.2:.25)*Math.exp(-3*u):Math.exp(-4.7*u))}})}
  this.lib.set(key,b);return b},
 hit(key,bus,level,{pan=0,delay=0,rate=1}={}){if(!this.on||level<.0004||this.ones.size>36)return;const c=this.ctx,s=c.createBufferSource(),p=c.createStereoPanner(),g=this.gain(this.bus[bus],level);s.buffer=this.sample(key);s.playbackRate.value=rate;p.pan.value=cl(pan,-1,1);s.connect(p);p.connect(g);g.connect(this.echo);this.ones.add(s);s.onended=()=>{p.disconnect();g.disconnect();this.ones.delete(s)};s.start(c.currentTime+max(0,delay))},
 every(k,gap,fn){const t=this.ctx.currentTime;if(!(k in this.due))this.due[k]=t+gap*Math.random();if(t>=this.due[k]){this.due[k]=t+gap;fn()}},
 // Where a sound is for the ear: how far, how loud, left or right, how dull. The garages stand in the way.
 place([x,y,z]){const l=this.ear,dx=x-l.x,dz=z-l.z,d=hypot(dx,(y||0)-l.y,dz);let hid=0;for(let j=1;j<8;j++){const u=j/8,X=l.x+u*dx,Z=l.z+u*dz,Y=mix(l.y,y||0,u);if(abs(X)<16.5&&Z<-3.4&&Z>-6&&Y<6){hid=.55;break}}
  return {d,v:(1-hid)/(1+(d/15)**1.35),pan:cl((dx*this.right[0]+dz*this.right[1])/(d+4),-.9,.9),cut:cl(15000*(1-hid)**2/(1+d*.05),420,15000)}},
 loop(id,tone,bus,amp,{at=null,bed=0,rate=1,pan=0,soft=.12}={}){const c=this.ctx,q=at?this.place(at):{v:1,pan,cut:15000};let v=this.voices.get(id);const [hz,wide]=TONES[tone]
  if(!v){if(amp*q.v<.0004)return;const s=c.createBufferSource(),g=this.gain(this.bus[bus],0),p=c.createStereoPanner(),f=this.filter(p,'lowpass',q.cut,.5),b=this.filter(f,'bandpass',hz,cl(hz/wide,.4,24));p.connect(g);g.connect(this.echoSoft??=this.gain(this.echo,.22));s.buffer=this.beds[bed];s.loop=true;s.loopStart=0;s.loopEnd=this.beds[bed].usable;s.connect(b);s.start(0,Math.random()*3);v={s,g,p,f,b};this.voices.set(id,v)}
  v.live=this.at;this.slew(v.g.gain,amp*q.v,soft);this.slew(v.p.pan,q.pan,.12);this.slew(v.f.frequency,q.cut,.13);this.slew(v.b.frequency,hz*rate,.12)},
 async open(){if(!this.ctx)this.build();this.on=true;await this.ctx.resume();this.last=S.serial;this.step=mark({});this.lit=S.lights},
 close(){this.on=false;if(this.ctx)this.slew(this.master.gain,0,.05);setTimeout(()=>{if(!this.on)this.ctx?.suspend()},260)},
 async talk(r){if(this.busy||r.n.some(i=>MUTE.has(i)))return;this.busy=true
  try{const k=SAYS[r.ch],c=this.ctx,buf=await(this.bank[k]??=fetch(new URL('voices-'+k+'.mp3',import.meta.url)).then(q=>{if(!q.ok)throw Error();return q.arrayBuffer()}).then(b=>c.decodeAudioData(b)));if(!this.on)return
   let t=c.currentTime+.1;this.hit('squelch','speech',.09);for(const i of r.n){const [start,len]=voiceAt(k)[i],s=c.createBufferSource(),g=this.gain(this.radio,0);s.buffer=buf;s.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.7,t+.012);g.gain.setValueAtTime(1.7,t+len-.02);g.gain.linearRampToValueAtTime(0,t+len);s.onended=()=>g.disconnect();s.start(t,start+.075,len);t+=len+.04}this.next=t+.3;this.hit('close','speech',.07,{delay:t-c.currentTime})}
  catch{this.bank[SAYS[r.ch]]=null;toast('Some voices could not load')}finally{this.busy=false}},
 // One car: gear, revs, throttle, then where it is
 car(k,t,dt){const v=this.cars[k.id],on=k.at===2||k.at===3,still=k.v<.3
  let want;if(still){const pit=k.at===3&&k.need,left=pit?k.need-k.st:9;want=pit&&left<.9?.62:.15+.012*sin(t*5+k.id)}
  else{if(t>v.cut+.38){if(k.v>GEARS[v.gear]*.95&&v.gear<3){v.gear++;v.cut=t;v.up=true}else if(v.gear&&k.v<GEARS[v.gear-1]*.72){v.gear--;v.cut=t;v.up=false}}want=.2+.8*k.v/GEARS[v.gear]}
  v.rpm+=(want-v.rpm)*(1-Math.exp(-dt/(still?.22:.07)));v.load+=(cl(still?want>.4?.8:.12:.52+k.a*.13)-v.load)*(1-Math.exp(-dt/.11))
  const q=this.place([k.wx,(k.wy||0)+.4,k.wz]),mine=O.seat===4&&k.id===S.focus,vx=cos(k.wa)*k.v,vz=-sin(k.wa)*k.v,away=((k.wx-this.ear.x)*vx+(k.wz-this.ear.z)*vz)/(q.d+2.5),bend=mine?1:cl(1/(1+away*.0105),.84,1.2),dip=v.up?cl((t-v.cut)/.13):1,rate=(.42+1.75*v.rpm)*bend*(1+(k.id-4)*.013),loud=on?q.v*(still?.45:.62+.38*v.load)*(.55+.45*dip):0
  this.slew(v.g.gain,loud*.62,on?.07:.3);this.slew(v.pan.pan,mine?0:q.pan,.1);this.slew(v.f.frequency,min(q.cut,700+v.load*3000+v.rpm*1900),.09);this.slew(v.send.gain,.16+.3*cl(q.d/60),.2)
  for(const [j,p] of v.parts.entries()){this.slew(p.s.playbackRate,rate,.05);this.slew(p.v.gain,j?1.05*(1-v.load):.95*sqrt(v.load),.08)}
  // Tyres, spray and the rush of air when one goes by close
  const fast=on?k.v/17:0,close=1/(1+(q.d/7)**2);this.loop('road'+k.id,S.wet>.3?'wet':'road','engines',fast*(.075+.3*S.wet)*(mine?.7:1),{at:[k.wx,.2,k.wz],bed:1,rate:.8+fast*.7});if(q.d<26||this.voices.has('rush'+k.id))this.loop('rush'+k.id,S.wet>.3?'spray':'rush','engines',fast*fast*close*(.42+.6*S.wet)*(mine?.5:1),{at:[k.wx,.4,k.wz],bed:4,rate:cl(1.15*bend,.7,1.4)})
  if(q.d<16&&on){if(v.cut!==v.was){this.hit(v.up?'shift':'crackle','engines',q.v*(v.up?.10:.15),{pan:q.pan,rate:v.up?1:.8+Math.random()*.5});if(!v.up&&Math.random()<.6)this.hit('crackle','engines',q.v*.12,{pan:q.pan,delay:.09+Math.random()*.08,rate:.7+Math.random()*.6})}
   if(k.a<-5.5&&k.v>6&&S.wet<.4)this.every('tyre'+k.id,2.2,()=>this.hit('chirp','engines',q.v*.07,{pan:q.pan,rate:.85+Math.random()*.3}))}v.was=v.cut
  return on?cl(1-q.d/24)*fast:0},
 pits(t){const c=S.cars.find(k=>k.at===3&&k.leg===1&&k.need);if(!c){this.step=-1;return}
  const x=BOXES[c.box],q=this.place([x,1,3]),step=mark(c),say=(k,l,o={})=>this.hit(k,'pit',q.v*l,{pan:q.pan,...o}),W=[-.24,.24,-.16,.16]
  if(step!==this.step){if(this.step===-1||step<this.step)this.gun=0
   if(step===1){say('hiss',.16);say('jack',.42,{delay:.04})}if(step===3)say('ring',.05,{rate:1.2})
   if(step===4){say('hiss',.14);say('drop',.5,{delay:.1});say('clunk',.3,{delay:.14})}if(step===5)say('chirp',.16,{delay:.05,rate:.8});this.step=step}
  // Four guns take the nuts off almost together, then each puts its own back as the wheel goes on
  const due=[...W.map((_,i)=>.44+i*.055),...c.corner.map(k=>k*.52+.18)],n=due.filter(d=>c.st>=d).length;for(let i=this.gun||0;i<n;i++)if(c.st-due[i]<.5){this.hit('gun','pit',q.v*.36,{pan:q.pan+W[i%4],rate:(i<4?1.08:.9)+(i%4)*.045});if(i>3)say('clunk',.16,{delay:.3,rate:1.3})}this.gun=n},
 update(){if(!this.on||paused)return
  const c=this.ctx,t=c.currentTime,dt=min(.3,t-this.at);if(dt<.03)return;this.at=t
  const m=O.mix,f=chosen(),spots=[[-7,3,22],[0,1.6,4],[23,6,-37],[-50,3,0],[f.wx,(f.wy||0)+1,f.wz],camID?[eye.x,eye.y,eye.z]:[roam.x+look.x*.4,16/zoom,roam.z+look.z*.4]],[x,y,z]=spots[O.seat],turn=camID&&O.seat===5?atan2(look.x-eye.x,-(look.z-eye.z)):O.seat===5?-az:0
  this.ear={x,y,z};this.right=[cos(turn),sin(turn)]
  this.slew(this.master.gain,m.vol*1.05,.05);this.slew(this.bed.gain,t<this.next?.66:1,.18);for(const k in this.bus)this.slew(this.bus[k].gain,m[k],.1)
  let near=0;for(const k of S.cars.slice(0,8))near+=this.car(k,t,dt)
  this.pits(t)
  const dark=1-DAYLIGHT,wind=S.kt/16,breeze=.7+.2*sin(t*.44)+.1*sin(t*.81),inside=O.seat===1?.5:1,garage=[0,1.8,-1],slow=O.speed<3
  this.loop('hum','hum','pit',.12,{at:garage,bed:1});this.loop('power','electric','pit',.05+.05*dark,{at:[18,1,-8],bed:1});this.loop('fans','fan','pit',.10,{at:garage,bed:1})
  // The three stands, each with its own murmur, and each stirs when cars come by
  const loud=S.t-S.cheer<6||S.phase==='podium'&&S.t-S.overAt<20||S.ev===9
  for(const [i,p] of [[-3,3,24],[25,8,-43],[-53,3,0]].entries()){const by=S.cars.slice(0,8).reduce((a,k)=>a+(k.at===2?k.v/17/(1+(hypot(k.wx-p[0],k.wz-p[2])/11)**2):0),0),up=crowdNow*(loud?1:.16+.42*min(1,by));this.loop('crowd'+i,'crowd','crowd',.55*up,{at:p,bed:4,soft:.5});this.loop('chat'+i,'chat','crowd',.10*crowdNow*(.8+.2*sin(t*.7+i*2)),{at:p,bed:5,soft:.6});this.loop('cheer'+i,'cheer','crowd',crowdNow*(loud?.8:.12*min(1,by)),{at:p,bed:4,rate:1+.12*sin(t*.8+i),soft:.6})}
  if(loud&&crowdNow>.3)this.every('fun',2.6,()=>{const p=this.place(pickAny([[-3,3,24],[25,8,-43]]));Math.random()<.5?this.hit('horn','crowd',p.v*.10,{pan:p.pan,rate:.9+Math.random()*.3}):this.hit('whistle','crowd',p.v*.05,{pan:p.pan})})
  // Weather
  this.loop('wind','gust','weather',.14*(.3+wind)*breeze*inside,{bed:1,rate:.8+.2*wind,pan:.4*sin(t*.18),soft:.4});this.loop('leaves','leaves','weather',.045*(.4+wind)*breeze*(S.q===3?.3:1)*(1-S.rain),{bed:4,pan:-.5,soft:.5});this.loop('flags','flags','weather',.20*cl(wind-.7),{at:[26,6,8],bed:4,rate:breeze})
  for(const k of [-1,1])this.loop('rain'+k,'rain','weather',S.rain*.17*inside,{bed:k>0?0:4,pan:k*.76,rate:1+k*.09,soft:.5});this.loop('roof','roof','weather',S.rain*(O.seat===1?.40:.16),{bed:3,soft:.5});this.loop('drip','puddle','weather',S.rain*.16,{bed:5,soft:.5})
  if(S.rain>.3)this.every('gutter',.9,()=>this.hit('splash','weather',.05*S.rain,{pan:Math.random()*1.4-.7,rate:.7+Math.random()}))
  if(S.w===6&&S.storm>.6&&t>(this.clap||0)&&mod(S.t,11.3)<.3){this.clap=t+5;const p=Math.random()-.5;this.hit('crash','weather',.36,{pan:p,delay:.8});for(let i=0;i<3;i++)this.hit('rumble','weather',.34,{pan:sin(i*2)*.7,delay:.9+.3*i*i,rate:.75+.13*i})}
  // The hills between the cars
  this.loop('lake','lake','weather',.12*(1-S.snow),{at:[-60,.5,-37],bed:2,rate:.9+.1*sin(t*.4),soft:.5});if(S.rain<.2&&S.snow<.3&&S.q<3){this.loop('night','insect','weather',.03*cl(dark*1.6-.6),{bed:0,pan:.6,soft:.8})
   if(slow)this.every('wild',7,()=>{if(near<.25){const [k,p]=dark>.6?['owl',[-22,9,-50]]:pickAny([['bird',[10,5,-30]],['bird',[-30,5,-34]],['duck',[-60,1,-36]],['sheep',[-60,1,-8]]]),q=this.place(p);this.hit(k,'weather',(.05+.16*q.v),{pan:q.pan,rate:.92+Math.random()*.16});if(k==='bird')this.hit(k,'weather',.04+.1*q.v,{pan:q.pan,delay:.36,rate:1.1})}})}
  for(const [i,p] of [[-5.4,1,-33.4],[-1,1,-40.4]].entries())if(dark>.15&&S.rain<.4)this.loop('camp'+i,'fire','weather',.16,{at:p,bed:3})
  // The church on the hill gives the hour
  const hour=floor(S.m/60);if(this.hour!==undefined&&hour!==this.hour&&slow&&S.clockOn){const p=this.place([-36,10,-62]);for(let i=0;i<(hour%12||12)&&i<3;i++)this.hit('bell','weather',.05+.16*p.v,{pan:p.pan,delay:i*1.5})}this.hour=hour
  // Small work in the garages
  this.every('work',2.3,()=>{const x=pickAny(BOXES),p=this.place([x,1,-1]);this.hit(pickAny(['tool','cup','step','clunk','tool']),'pit',p.v*(S.phase==='rest'?.03:.10),{pan:p.pan,rate:.85+Math.random()*.4})})
  // Five lights, then go
  if(S.lights!==this.lit){const p=this.place([9,5,14]);if(S.lights>(this.lit||0))this.hit('beep','pit',.05+.12*p.v,{pan:p.pan});else if(S.phase==='race'){this.hit('go','pit',.06+.14*p.v,{pan:p.pan});this.hit('horn','crowd',.10)}this.lit=S.lights}
  // Fireworks and the three planes sound when and where you see them
  if(S.ev===8&&slow){const n=floor((S.t-.7)/.6);if(n!==this.burst){this.burst=n;const k=mod(-n,6),i=floor((S.t+k*.6)/3.6),p=this.place([-34+hsh(i*5+k)*64,24,2-hsh(i*3+k)*30]),o={pan:p.pan,delay:p.d/170};this.hit('boom','crowd',.12+.5*p.v,{...o,rate:.9+hsh(i+k)*.4});this.hit('spark','crowd',.04+.16*p.v,{...o,delay:o.delay+.16});if(k%2)this.hit('whistle','crowd',.07*p.v,{pan:-p.pan,rate:.9+hsh(i)*.3})}}
  if(S.ev===7){const x=(EVLEN[7]-(S.evEnd-S.t))*15-130;this.loop('planes','prop','crowd',.9,{at:[x,25,-12-x*.16],bed:5,rate:1.1});this.loop('planes2','prop','crowd',.5,{at:[x-5,25,-10-x*.16],bed:1,rate:1.7})}
  // What was not asked for this time fades out, then goes
  for(const [id,v] of this.voices)if(v.live!==t){v.gone??=t;this.slew(v.g.gain,0,.25);if(t-v.gone>2){v.s.stop();for(const k of ['s','g','p','f','b'])v[k].disconnect();this.voices.delete(id)}}else v.gone=undefined}}
const roll=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296),pickAny=a=>a[floor(Math.random()*a.length)]

// ---- The interface
const storeKey='box-box.v5',seats=['Home stand','Garage','Hill stand','Lake stand','Next to the car','Where the camera is'],channels=['All','Pit wall','Driver','Race control','Weather'],callers=['Pit wall','Driver','Race control','Weather']
let O={raw:false,ext:true,slow:matchMedia('(prefers-reduced-motion:reduce)').matches,subs:true,cuts:true,dark:false,seat:0,channel:0,speed:1,mix:{vol:.7,engines:.8,pit:.9,weather:.7,crowd:.7,speech:1}},paused=false,cinema=false,resetting=false,storage=true,inspecting=null,lag=0
const plainState=()=>{const {all,...rest}=S;return rest},data=()=>JSON.stringify({v:5,S:plainState(),O})
const sound=v=>Number.isFinite(v)
function take(d){const a=d?.S;if(d?.v!==5||a?.v!==5||a.cars?.length!==9||!a.cars.every((c,i)=>c.id===i&&[c.s,c.l,c.v,c.px,c.q,c.st,c.lap].every(sound)&&c.at>=0&&c.at<5)||![a.t,a.m,a.kt,a.wind,a.next].every(sound)||!PHASES[a.phase]||!WX[a.w]||!(a.q>=0&&a.q<4)||!a.safety)throw Error()
 S=structuredClone(a);S.all=[...S.cars,S.safety];S.best.stop??=99;S.best.lap??=999;for(const k in O)if(k!=='mix'&&typeof d.O?.[k]===typeof O[k])O[k]=d.O[k];for(const k in O.mix)if(sound(d.O?.mix?.[k]))O.mix[k]=cl(d.O.mix[k])
 O.speed=1;if(!seats[O.seat])O.seat=0;if(!(O.channel<5))O.channel=0}
try{const v=localStorage.getItem(storeKey);if(v)take(JSON.parse(v))}catch{storage=false}
if(!S)fresh()
function save(told){if(resetting)return;try{localStorage.setItem(storeKey,LW.asLeft(data));if(told)LW.saved(S.day,S.m)}catch{if(told)LW.cannotSave()}}
addEventListener('pagehide',()=>save());setInterval(()=>save(),12000)

const click=(id,f)=>$(id).onclick=f,pickOf=(id,f)=>$(id).onchange=e=>f(+e.target.value)
const text=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v},press=(id,v)=>{const s=String(!!v);if($(id).getAttribute('aria-pressed')!==s)$(id).setAttribute('aria-pressed',s)},check=(id,v)=>{if($(id).checked!==!!v)$(id).checked=!!v}
const pickAt=(id,v)=>{if(+$(id).value!==v)$(id).value=v}
function opts(id,a,v){$(id).replaceChildren(...a.map((t,j)=>new Option(t,j)));$(id).value=v}
const row=(a,b)=>{const e=document.createElement('div'),v=document.createElement('b');e.className='data';e.append(a);v.textContent=b;e.append(v);return e}
const fill=(id,rows)=>{const e=$(id),now=rows.map(r=>r.textContent).join('|');if(e.dataset.now===now)return;e.dataset.now=now;e.replaceChildren(...rows)}
// Rows whose names never change only get new values, so nothing is built again each time
const put=(id,l)=>{const e=$(id);if(e.children.length!==l.length){e.replaceChildren(...l.map(([a,b])=>row(a,b)));return}l.forEach(([a,b],i)=>{const c=e.children[i];if(c.firstChild.data!==a)c.firstChild.data=a;if(c.lastChild.textContent!==String(b))c.lastChild.textContent=b})}
const kid=(e,k,v)=>{const c=e.children[k];if(c.textContent!==v)c.textContent=v}
const showing=i=>!$('p'+i).hidden,pressAll=(id,at)=>[...$(id).children].forEach((e,i)=>{const v=String(i===at);if(e.getAttribute('aria-pressed')!==v)e.setAttribute('aria-pressed',v)})
const toast=v=>$('note').textContent=LW.plain(v)
let subUntil=0,shownCall=S.serial
function caption(call,min){if(!call||!O.subs){$('caption').hidden=true;return}$('caption').hidden=false;$('caption').replaceChildren(...LW.call(...call,min).childNodes);subUntil=performance.now()+4600}
// Who is speaking, about which car. The words are exactly the recorded ones.
const callOf=r=>{const car=typeof r.who==='number'?CARS[r.who][0]:'';return [typeof r.who==='string'&&r.who!=='Weather'?r.who:car?r.ch===1?CARS[r.who][4]+' in '+car:callers[r.ch]+' to '+car:callers[r.ch],wordsOf(r.n)]}
const heard=()=>S.calls.filter(r=>!O.channel||r.ch===O.channel-1)
function calls(){const r=heard()[0];if(r&&r.id>shownCall&&S.t-r.t<6){shownCall=r.id;caption(callOf(r),r.m)}
 if(audio.on&&!audio.busy&&!paused&&O.speed<5&&audio.ctx.currentTime>audio.next){const q=heard().filter(k=>k.id>audio.last&&S.t-k.t<8).sort((a,b)=>b.strong-a.strong||b.id-a.id)[0];if(q){audio.last=q.id;audio.talk(q)}}}

// ---- Cameras
const zoomBy=f=>{zoom=cl(zoom*f,camID?.6:.5,camID?4:6)}
function selectCam(i){if(i!==camID&&(i===RIDE||camID===RIDE)&&!O.slow){wasCam=performance.now()-lidAt<LID*500?wasCam:camID;lidAt=performance.now()}if(i===RIDE&&camID!==RIDE)board();camID=i;zoom=1;anchor=null;leapView=true;cutAt=performance.now()+13000;if(!i){roam.set(0,0,0);az=HOME.az;el=HOME.el}if(i===FREE){free3.set(-30,16,46);az=-.62;el=.3}pickAt('camera',i)}
// Moving inside a fixed view hands you the free camera, exactly where that view stood.
function freeHere(){if(!camID||camID===FREE)return true;const d=persp.getWorldDirection(V3()),at=persp.position.clone(),z=cl(56/persp.fov,.6,4);selectCam(FREE);free3.copy(at);az=atan2(-d.x,-d.z);el=Math.asin(cl(-d.y,-.98,.98));zoom=z;return true}
let cutAt=0,rideFrom=0,rideCalled=false
// Get in: the chosen car if it is out, otherwise the next one. On a quiet track the chosen car goes out just for you.
function board(){let c=chosen();if(c.at!==2&&c.at!==3){const on=S.cars.slice(0,8).filter(k=>k.at===2&&!k.done);if(on.length)S.focus=on[0].id;else S.solo=c.id;c=chosen()}rideFrom=c.odo;rideCalled=false}
function rideOn(){if(camID!==RIDE){if(S.solo>=0&&S.phase!=='laps')S.solo=-1;return}const c=chosen();if(!rideCalled&&c.odo-rideFrom>L*.86&&c.at===2&&c.job==='run'){rideCalled=true;if(!c.call){c.call=true;say(0,28,c.id,3);toast('One lap done. Now for new tyres.')}}}
const wake=()=>{cutAt=performance.now()+20000},turnBy=(x,y)=>{const k=camID?-.55:1;az-=x*.007*k;el=cl(el+y*.005*k,camID?-1.4:.2,1.46)}
import('../shared/move.js').then(({steer,slide,within})=>steer({el:canvas,can:freeHere,cursorZoom:()=>!camID,wake,turn:turnBy,
 move:(x,y)=>{if(camID){const k=.07/zoom;free3.x=cl(free3.x-x*k*cos(az)-y*k*sin(az),-110,110);free3.z=cl(free3.z+x*k*sin(az)-y*k*cos(az),-110,110);return}anchor=null;const [a,b]=slide(az,el,(cam.right-cam.left)/boxW,x,y);[roam.x,roam.z]=within(roam.x+a,roam.z+b,85)},
 zoom:k=>{const was=zoom;zoomBy(k);return zoom/was},home:()=>selectCam(0)}))
function follow(name,get,near=2.6){const q=get();if(!q)return toast(name+' is out of sight right now');selectCam(0);zoom=near;anchor=get;toast('Following '+name+'. Press 0 to come back.')}
const carAt=i=>()=>{const c=S.cars[i];return {x:c.wx,y:c.wy,z:c.wz}}
// Cinema goes where the action is
let wasPhase=''
function direct(now){if(!cinema||!O.cuts||O.slow)return
 const busy=S.cars.find(c=>c.at===3&&c.leg<2&&c.job!=='in')
 if(busy&&camID!==4&&now>cutAt-9000&&now>holdCut){S.focus=busy.id<8?busy.id:S.focus;selectCam(4);cutAt=now+8000;holdCut=now+26000;return}
 if(S.phase!==wasPhase){wasPhase=S.phase;if(S.phase==='podium'||S.phase==='form')cutAt=0}
 if(now<cutAt)return;const on=S.cars.filter(c=>c.at===2),race=S.cars.find(c=>c.duel>=0)||on[floor(now/9000)%max(1,on.length)];if(race)S.focus=race.id
 const l=S.phase==='podium'?[0,7]:on.length?[0,6,9,7,8,RIDE,11,6,2]:[0,11,2,5,3,10];selectCam(l[floor(now/11000)%l.length]);cutAt=now+11000}
let holdCut=0

// ---- Small pictures. Every mark is a whole square.
const pen=(id,w,h)=>{const c=$(id);if(c.width!==w){c.width=w;c.height=h}const x=c.getContext('2d');return (a,b,c1,d,col)=>{x.fillStyle=col;x.fillRect(round(a),round(b),round(c1),round(d))}}
const colour=i=>CARS[i][2],flagColour=()=>S.phase==='storm'?'#e2442f':S.sc||flagOut()?'#ffcb47':'#57cf7a'
let chart=null
// The lap from above: the ground once, the cars every time
function mapView(){const w=270,h=138,k=2.02,X=x=>132+x*k,Y=z=>101+z*k*.78,r=pen('lapArt',w,h),g=$('lapArt').getContext('2d')
 if(!chart){chart=document.createElement('canvas');chart.width=w;chart.height=h;const c=chart.getContext('2d'),q=(a,b,e,f,col)=>{c.fillStyle=col;c.fillRect(round(a),round(b),e,f)}
  for(let i=0;i<w;i+=3)for(let j=0;j<h;j+=3){const x=(i-132+1.5)/k,z=(j-101+1.5)/k/.78,p=country.ground(x,z);q(i,j,3,3,p.shore<0?'#2a7f96':p.k===2?'#2b5a43':p.k===6||p.k===3?'#5c7a45':p.h>3.4?'#4a8450':p.h>1.2?'#417848':'#3a6c43')}
  const dot=(s,l,e,col)=>{const p=sample(s,{});q(X(p.x)-e/2,Y(p.z)-e/2,e,e,col)};for(let s=0;s<L;s+=.8)dot(s,0,8,'#1b2738');for(let s=0;s<L;s+=.8)dot(s,0,5,'#c3cbd2');for(let x=18;x>-20;x-=1)q(X(x)-1,Y(-14)-1,3,3,'#8792a0');for(let x=-23;x<24;x+=.8)q(X(x)-1,Y(laneZ(x,99))-1,3,3,'#8792a0')
  q(X(-16),Y(-3),66,8,'#fff9e6');q(X(-16),Y(-3)+6,66,2,'#7d4cc4');for(const x of [-20,20])q(X(x)-5,Y(-1)-4,10,10,'#e9e2cd');for(let j=0;j<4;j++)for(let i=0;i<2;i++)q(X(LINE)-2+i*2,Y(14)-4+j*2,2,2,(i+j)%2?'#1b2738':'#fff9e6')
  for(const [x,z] of [[-46,-53],[-41,-56],[-36,-52],[-31,-55],[-26,-53]])q(X(x)-2,Y(z)-2,5,4,'#c2553a')}
 g.drawImage(chart,0,0);r(6,6,12,8,flagColour());r(4,4,2,20,'#fff9e6')
 const all=[...S.cars.slice(0,8)].sort((a,b)=>(a.id===S.focus)-(b.id===S.focus));if(S.sc||S.safety.at===2){const c=S.safety;r(X(c.wx)-4,Y(c.wz)-4,8,8,'#1b2738');r(X(c.wx)-3,Y(c.wz)-3,6,6,floor(S.t*3)%2?'#ffffff':'#ff8a26')}
 for(const c of all){if(c.at===0)continue;const x=X(c.wx),y=Y(c.wz),me=c.id===S.focus,e=me?5:4;if(me)r(x-e-1,y-e-1,e*2+2,e*2+2,'#ffffff');r(x-e,y-e,e*2,e*2,'#1b2738');r(x-e+1,y-e+1,e*2-2,e*2-2,colour(c.id))}}
// A car seen from above, nose to the right. off: how far each wheel is from its hub.
function carArt(r,x,y,c,q=4,off=[0,0,0,0],ty=[c.tyre,c.tyre,c.tyre,c.tyre],heat=true){const a=colour(c.id),b=CARS[c.id][3],D='#20242f',R=(u,v,w,h,col)=>r(x+u*q,y+v*q,w*q,h*q,col)
 R(-11,-3,20,6,D);R(-9,-4,11,2,a);R(-9,2,11,2,a);R(-10,-2,17,4,a);R(7,-1,6,2,a);R(-3,-1,5,2,D);R(-2,-1,2,2,b);R(-8,-1,4,2,b);R(-14,-5,2,10,a);R(-13,-5,1,10,b);if(!(c.dent>.5&&heat)){R(12,-6,3,12,b);R(11,-5,1,10,a)}else R(11,-2,2,4,'#ff8a26')
 for(let k=0;k<4;k++){const u=k<2?6:-10,s=k%2?-1:1,o=off[k]*4,v=s>0?4+o:-7-o;R(u,v,4,3,D);R(u+1,s>0?v:v+2,2,1,['#fff3d8','#57cf7a','#4aa3f0'][ty[k]])}}
const boxBusyNow=()=>S.cars.find(c=>c.at===3&&c.leg===1&&c.need)||S.cars.find(c=>c.at===3&&c.leg===0&&c.job!=='in')||S.cars.find(c=>c.booked&&c.at===2&&c.job!=='in')||S.cars.find(c=>c.id===8&&c.at)
function stopView(){const w=270,h=148,r=pen('stopArt',w,h),dark=DAYLIGHT<.4,c=boxBusyNow(),cx=137,cy=78,wetty=S.wet>.3
 r(0,0,w,h,dark?'#39435a':wetty?'#5a6474':'#737b88');for(let i=0;i<40;i++)r(hsh(i)*w,hsh(i+60)*h,3,3,dark?'#333c52':wetty?'#657082':'#6b7380');r(0,0,w,20,dark?'#4a4a5a':'#c6c2b2');r(0,18,w,2,'#263247')
 for(let i=0;i<9;i++){r(6+i*30,3,20,12,['#e23a2a','#2f78dc','#f7b81c'][c?c.box:1]);r(9+i*30,6,14,3,'#fff9e6')}
 r(40,32,194,4,'#ffc23a');r(40,122,194,4,'#ffc23a');r(40,32,4,94,'#ffc23a');r(230,32,4,94,'#ffc23a')
 const b=c?.box??1,suit=['#e23a2a','#4a8ae6','#f7b81c'][b],hat=b===2?'#263247':'#fff3d8',man=(x,y)=>{r(x-5,y-4,10,8,'#1b2738');r(x-4,y-3,8,6,suit);r(x-3,y-3,6,6,hat);r(x-1,y-1,4,2,'#1b2738')}
 if(!c){const D=dark?'#56627e':'#949ba5',tyre=['#fff3d8','#57cf7a','#4aa3f0'][wetWanted()];for(let i=0;i<14;i++){r(82+i*8,62,4,2,D);r(82+i*8,94,4,2,D)}for(let i=0;i<4;i++){r(80,64+i*8,2,4,D);r(194,64+i*8,2,4,D)}
  for(const [x,y,s] of [[104,48,-1],[170,48,-1],[104,110,1],[170,110,1]]){r(x-10,y-8,20,16,'#1b2738');r(x-6,y-4,12,8,tyre);r(x-3,y-2,6,4,'#1b2738');man(x-20,y+s*2);man(x+20,y+s*2)}man(66,79);man(212,79);r(218,68,3,22,'#fff9e6');r(214,62,11,10,'#e23a2a');return}
 const on=c.at===3&&c.leg===1&&c.need,u=on?c.st:0,x=c.at===3?cx+(c.leg===1?0:(c.px-BOXES[c.box])*15):c.at===2?-60:cx,y=c.at===3?cy+(c.leg===1?0:(laneZ(c.px,BOXES[c.box])-3.2)*12):c.at===2?cy:cy-(1-(c.at===1?c.q:1-c.q))*110
 const off=[0,0,0,0],ty=[c.tyre,c.tyre,c.tyre,c.tyre],nx=c.next>=0?c.next:wetWanted();if(on)for(let k=0;k<4;k++){const T0=c.corner[k];if(u>.9&&u<T0*.72)off[k]=u<T0*.5?ease((u-.9)/.5):1-ease((u-T0*.5)/(T0*.2));if(u>T0*.47)ty[k]=nx}
 if(on&&u>.6&&u<c.need-.4)r(x-52,y+30,100,4,dark?'#262e42':'#4c5462')
 carArt(r,x,y,c,4,off,ty)
 if(on){const up=u>.55&&u<c.need-.38;man(x+72,y);man(x-70,y);r(x+58,y-3,10,6,up?'#e23a2a':'#8a93a0');r(x-66,y-3,10,6,up?'#e23a2a':'#8a93a0')
  for(let k=0;k<4;k++){const s=k%2?-1:1,X=x+(k<2?32:-32),Y=y+s*(34+off[k]*13);man(X+16,Y);man(X-14,Y+s*off[k]*4);const T0=c.corner[k];if(u>.42&&u<.95||u>T0*.72&&u<T0)for(let j=0;j<5;j++)r(X-2+hsh(j+floor(S.t*20)+k)*16-6,Y-s*8+hsh(j*3+floor(S.t*20)+k)*8-4,3,3,j%2?'#fff1bd':'#ffb331');if(u>=T0){r(X-3,Y+s*12-3,8,8,'#1b2738');r(X-2,Y+s*12-2,6,6,'#57e08a')}}
  if(c.fuelIn&&u>.5&&u<c.need-.4){r(x-30,20,6,y-32,'#ff8a26');man(x-26,y-26)}}
 else for(let i=0;i<8;i++)man(62+i*21,i%2?46:112)
 const T0=on?min(u,c.need).toFixed(1):'';if(T0)digits(r,T0,w-12,130,'#ffcb47')}
const DIG={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001111','.':'000000000000010'}
function digits(r,t,right,y,col){let x=right-t.length*10;r(x-6,y-5,t.length*10+8,20,'#1b2738');for(const d of t){const f=DIG[d];for(let i=0;i<15;i++)if(f[i]==='1')r(x+i%3*2.67,y+floor(i/3)*2,3,2,col);x+=10}}
// The chosen car: each tyre shows its wear as a bar and its heat as a colour
function carView(){const w=270,h=136,r=pen('carArt',w,h),c=chosen(),dark=DAYLIGHT<.4;r(0,0,w,h,dark?'#1f2a40':'#26344a');for(let i=0;i<w;i+=12)r(i,0,1,h,'#2d3d56');for(let i=4;i<h;i+=12)r(0,i,w,1,'#2d3d56')
 carArt(r,135,68,c,5);const hc=c.heat<48?'#5aa2ee':c.heat<96?'#57cf7a':c.heat<112?'#ffcb47':'#ff6a35'
 for(let k=0;k<4;k++){const x=k<2?164:84,y=k%2?8:112,left=cl(1-c.wear*(k%2?1:.92));r(x-2,y,40,14,'#101b30');for(let i=0;i<6;i++)r(x+i*6,y+2,5,10,i<left*6?hc:'#2d3d56')}
 r(12,20,14,96,'#101b30');const F=round(c.fuel/100*15);for(let i=0;i<15;i++)r(14,108-i*6,10,5,i<F?F<4?'#ff6a35':'#c9b2ee':'#2d3d56');r(15,122,8,4,'#c9b2ee')
 if(c.dent)for(let i=0;i<4;i++)r(214+i*6,58+i%2*8,5,5,'#ff6a35')
 if(c.brake>560&&c.at===2)for(let k=0;k<4;k++)r(k<2?170:90,k%2?46:84,10,6,'#ff7a2e')}

// ---- What the panel says
const ground=()=>S.w===6?'Storm on the track':S.fog>.5?'Fog on the track':S.snow>.35?'Snow on the track':S.wet>.58?'Wet track':S.wet>.24?'Damp track':S.kt>24?'Wind on the track':'Dry track'
const carDoing=c=>c.at===0?'In the garage':c.at===1?'Being pushed out':c.at===4?'Being pushed in':c.at===3?c.leg===1?c.job==='in'?'In the box':'In the box, '+c.st.toFixed(1)+' s':'Pit lane':c.spin>0?'In the gravel':c.slow?'Puncture':c.done?'Finished':c.call?'Called in':c.duel>=0?'Side by side':c.job==='grid'?c.slot8>=0?'On the grid':'Formation lap':S.sc?'Behind the safety car':'On track'
function gapOf(c,i,r){if(S.phase==='race'){if(c.at===3)return 'Pits';if(!i)return 'Leads';const d=dist(r[0])-dist(c);return d>L?'+'+floor(d/L)+' lap':'+'+(max(0,d>5e3?S.gap||0:d)/11.4).toFixed(1)}
 if(S.phase==='podium')return ['1st','2nd','3rd'][i]||'';return c.bestLap?c.bestLap.toFixed(1):c.at===0?'':'Out'}
const lapNow=()=>S.phase==='race'?cl(max(...S.cars.slice(0,8).map(c=>c.lap))+1,1,S.goal):0
const STEPS=['stopped','jacks up','wheels off','wheels on','down','go']
const happening=()=>S.ev>=0&&S.ev!==0?EVENTS[S.ev]:S.lights?'Five lights':S.sc?S.fog>.5?'Safety car in the fog':'Safety car':(c=>c?CARS[c.id][0]+', '+STEPS[mark(c)]:null)(S.cars.find(c=>c.at===3&&c.leg===1&&c.need))||(S.phase==='race'?S.over?'Chequered flag':(c=>c?CARS[c.id][0]+' tries to pass':CARS[ranking()[0].id][0]+' leads')(S.cars.find(c=>c.duel>=0&&c.side>0)):PHASES[S.phase])
let crewAt=0,folkAt=0
const crewIndex=()=>[0,1,2,3,4,5,6,7].map(j=>j+22),boxQuiet=q=>S.phase!=='snow'&&S.t-S.cheer>6&&!S.cars.some(o=>o.box===q.box&&(o.at&&o.at!==2||o.booked))
const crewDoing=q=>q.act!==1&&boxQuiet(q)&&IDLE[q.j][5]||['Ready','Walking','Working','Signalling','Pushing','Shovelling','Sitting down'][q.act]
const folkDoing=i=>{const at=FOLK[i][2](),n=FOLK[i][0];return n==='Biscuit'?cat.walk?S.cat?'Crossing the lane':'Going for a walk':'Sitting down':n==='Lou'?flagOut()?'Waving a flag':'Watching the climb':n==='Sol'?'Taking pictures':n==='Lin'?S.phase==='race'?'Reading the screens':'Sitting down':n==='Vera'?flagOut()?'Calling the marshals':'Watching the wall':n==='Tomo'?at[4]===3?'Shouting':'Talking':n==='Jay'?at[4]===3?'Waving':'Waiting':n==='Nora'?S.temp>18?'Very busy':'Waiting for sun':''}
function hud(){
 const r=ranking(),best=S.best.stop<90?S.best.stop.toFixed(1)+' s, '+S.best.who:'None yet',inBox=S.cars.find(c=>c.at===3&&c.leg===1&&c.need)
 text('clock',LW.hm(S.m));text('lapNow',S.phase==='race'?lapNow()+' of '+S.goal:S.phase==='form'?'Lining up':S.phase==='laps'?'Practice':'No race on');text('stopNow',inBox?min(inBox.st,inBox.need).toFixed(1)+' s':S.last?S.last.toFixed(1)+' s':'No stop yet');text('ticker',happening())
 pickAt('season',S.q);pickAt('weather',S.w)
 if(showing(0))LW.sky({min:S.m,air:ground(),from:mod(S.wind,360),kt:S.kt})
 if(showing(1)){check('evolve',S.auto);check('clockrun',S.clockOn);check('extended',O.ext);check('cuts',O.cuts);LW.event(S.ev>=0&&EVENTS[S.ev],S.evEnd-S.t)}
 if(showing(2)){mapView();text('raceNow',S.phase==='race'?'Lap '+lapNow()+' of '+S.goal:PHASES[S.phase]);r.forEach((c,i)=>{const e=$('timing').children[i],n=(i+1)+' '+CARS[c.id][0];if(e.dataset.car!==String(c.id)){e.dataset.car=c.id;e.children[0].style.background=colour(c.id)}kid(e,1,n);kid(e,2,c.at===0?'':c.slow?'Puncture':TYRES[c.tyre]);kid(e,3,gapOf(c,i,r));const p=String(c.id===S.focus);if(e.getAttribute('aria-pressed')!==p)e.setAttribute('aria-pressed',p)});press('safety',S.sc)}
 if(showing(3)){stopView();text('closeUp',camID===4?'Step back':'Watch close');const c=boxBusyNow(),k=c?mark(c):-1;[...$('steps').children].forEach((e,i)=>{const now=String(i===k),done=String(i<k);if(e.dataset.now!==now)e.dataset.now=now;if(e.dataset.done!==done)e.dataset.done=done})
  text('boxNow',c?CARS[c.id][0]:'Nobody here');const u=c?c.st:0,on=k>=0;put('stopRows',[['Wheels done',on?c.corner.filter(t=>u>=t).length+' of 4':'0 of 4'],['Jack',on&&u>.55&&u<c.need-.38?'Up':'Down'],['Fuel',on&&c.fuelIn?'Going in':c&&c.id<8?'Not needed':'None'],['Last stop',S.stops[0]?S.stops[0].time.toFixed(1)+' s, '+S.stops[0].who:'None yet'],['Best stop',best]])}
 if(showing(4)){carView();text('ride',camID===RIDE?'Get out':'Ride along');const c=chosen();pickAt('carPick',S.focus);text('carNow',carDoing(c));put('carRows',[['Speed',round(c.v*17)+' km/h'],['Tyres',TYRES[c.tyre]+', '+round(c.wear*100)+'% worn'],['Heat',round(c.heat)+'°, '+(c.heat<48?'cold':c.heat<96?'good':c.heat<112?'hot':'too hot')],['Fuel',round(c.fuel)+'%'],['Damage',c.slow?'Flat tyre':c.dent?'Front wing':'None']]);pickAt('nextTyre',c.next+1);[...$('mode').children].forEach((e,i)=>e.setAttribute('aria-pressed',[2,0,1][i]===c.mode))}
 if(showing(5)){crewIndex().forEach((q,k)=>kid($('crewList').children[k],1,crewDoing(crew[q])));pressAll('crewList',crewAt);FOLK.forEach((f,k)=>kid($('folkList').children[k],1,folkDoing(k)));pressAll('folkList',folkAt);text('crewJob',NAMES[crewAt][1]);text('folkJob',FOLK[folkAt][1])}
 if(showing(6)){const l=heard();fill('feed',l.length?l.slice(0,16).map(c=>LW.call(...callOf(c),c.m)):[LW.call('Race control','No calls yet.')])}
 if(showing(7)){press('pixel',!O.raw);press('raw',O.raw);check('gentle',O.slow)}
 if(showing(8)){{const won=S.races.slice(0,3).map(q=>LW.call('Race '+q.n,q.p[0]+' won, '+q.p[1]+' second, '+q.p[2]+' third.',q.m));fill('races',[...(S.phase==='race'?[LW.call('Race '+S.round,'Lap '+lapNow()+' of '+S.goal+', '+CARS[r[0].id][0]+' leads.')]:[]),...won,...S.log.filter(q=>!q[1].includes(' won by ')).slice(0,14).map(([m,w])=>LW.call(w.includes(', ')&&w.endsWith('stop')?w.split(', ')[0]:'Track',w.includes(', ')&&w.endsWith('stop')?'In and out, '+w.split(', ')[1].replace(' stop','.'):w+'.',m))])};fill('stopsLog',S.stops.length?S.stops.map(q=>row(LW.hm(q.m)+' '+q.who+', '+TYRES[q.tyre].toLowerCase()+' tyres',q.time.toFixed(1)+' s')):[row('No stops yet','')]);const top=Object.entries(S.best.wins).sort((a,b)=>b[1]-a[1])[0];put('records',[['Fastest lap',S.best.lap<900?S.best.lap.toFixed(1)+' s, '+S.best.lapWho:'None yet'],['Fastest stop',best],['Most wins',top?top[0]+', '+top[1]:'None yet'],['Races started',S.best.raced],['Laps driven',S.best.laps]])}
 if(S.toast){toast(S.toast);S.toast=''}if(inspecting)cardText()}

// ---- The card for whatever you click
function cardText(){const [name,words,act]=inspecting.say();text('cardName',name);text('cardText',words);$('cardDo').hidden=!act;if(act)text('cardDo',act[0])}
function hideCard(){inspecting=null;$('card').hidden=true}
function showCard(o){inspecting=o;$('card').hidden=false;cardText()}
const carCard=i=>({at:carAt(i),near:2.6,say:()=>{const c=S.cars[i];return i===8?['Old Bess','The car the crew practises on. '+carDoing(c)+'.',!c.at&&['Practise a stop',doPractise]]:[CARS[i][0],CARS[i][4]+' drives it. '+carDoing(c)+', '+TYRES[c.tyre].toLowerCase()+' tyres.',c.at===2&&!c.call&&S.phase!=='form'&&['Call it in',()=>{S.focus=i;doCall()}]]}})
const crewCard=k=>({at:()=>crew[k],near:5,say:()=>{const j=k%11,box=floor(k/11);return [box===2&&NAMES[j]?NAMES[j][0]:'Crew, box '+(box+1),(NAMES[j]?.[1]||['','','','','','','','','Wheels, front','Gun, rear left','Wheels, rear left'][j])+'. '+crewDoing(crew[k])+'.',['Say hello',()=>{hello=S.t;helloWho=k}]]}})
const folkCard=i=>({at:()=>{const q=FOLK[i][2]();return {x:q[0],y:q[1],z:q[2]}},near:5,say:()=>[FOLK[i][0],FOLK[i][1]+'. '+folkDoing(i)+'.',i<7&&['Say hello',()=>{hello=S.t;helloWho=100+i}]]})

// ---- Controls
let watchFor=-1
// Once the called car turns into the lane, the picture goes to the box by itself, unless you are looking somewhere else
function goSee(){if(watchFor<0)return;const c=S.cars[watchFor];if(c.at===3&&(c.leg===0&&c.px>-24||c.leg===1)||c.id===8&&c.at===1){if(!camID&&!anchor&&!cinema){boxAt=c.box;boxX=BOXES[c.box];selectCam(4);toast('Right beside the box. Press 0 to come back.')}watchFor=-1}else if(!c.call&&!c.booked)watchFor=-1}
function doCall(){const a=callIn();if(a)watchFor=a[0].id;if(!a){if(practise())toast('No cars are out, so the crew practises on Old Bess');else toast('The crew is busy already')}else if(a[1]==='old')toast('No car is near the pits, so the crew practises on Old Bess');else if(a[1]==='here')toast(CARS[a[0].id][0]+' is in the pit lane already');else toast(a[1]==='me'?CARS[a[0].id][0]+' is coming in':CARS[a[0].id][0]+' is closest, so '+CARS[a[0].id][0]+' comes in');hud()}
function doPractise(){toast(practise()?'Old Bess rolls out to box 3 for practice':'Old Bess is out already');hud()}
function playScene(i){hideCard();const j=i===10?floor(Math.random()*10):i,[m,w,q,phase]=[[870,0,1,'race'],[800,1,1,'form'],[1300,0,1,'race'],[905,4,0,'race'],[560,5,2,'race'],[640,8,3,'snow'],[1112,0,2,'laps'],[735,1,0,'walk'],[930,6,1,'storm'],[372,1,0,'laps']][j],keep=[S.auto,S.clockOn,S.best,S.races,S.stops,S.round,S.day]
 fresh(m,w,q,phase,floor(Math.random()*1e6)+1);[S.auto,S.clockOn,S.best,S.races,S.stops,S.round,S.day]=keep;if(j===1)S.window=S.day*2;if(j===4){S.wet=.2;callSafety();S.safety.at=2;S.safety.s=mod(L*.9+16,L);S.safety.v=6;S.scEnd=S.t+9}if(j===5){S.snow=1;S.sweepT=0}if(j===3)for(const c of S.cars)c.tyre=2
 shownCall=S.serial;audio.last=S.serial;caption();jump=true;selectCam(0);LW.go(1);toast(SCENES[j]);hud()}
opts('camera',CAMS,0);opts('preset',SCENES,0);opts('event',EVENTS,0);opts('weather',LW.skies,S.w);opts('season',LW.seasons,S.q);opts('listen',seats,O.seat);opts('channel',channels,O.channel)
opts('carPick',CARS.slice(0,8).map(c=>c[0]+', number '+c[1]),S.focus);opts('nextTyre',['Auto',...TYRES],0)
$('timing').replaceChildren(...arr(8,()=>{const e=document.createElement('button');e.innerHTML='<i></i><b></b><span></span><time></time>';e.onclick=()=>{S.focus=+e.dataset.car;hud()};return e}))
const people=(id,names,on)=>$(id).replaceChildren(...names.map((n,k)=>{const e=document.createElement('button');e.innerHTML='<b></b><span></span>';e.children[0].textContent=n;e.onclick=()=>{on(k);hud()};return e}))
people('crewList',NAMES.map(n=>n[0]),k=>crewAt=k);people('folkList',FOLK.map(n=>n[0]),k=>folkAt=k)
pickOf('camera',selectCam);pickOf('weather',w=>{weather(w,true);hud()});pickOf('season',i=>{S.q=i});pickOf('carPick',i=>{S.focus=i;hud()});pickOf('nextTyre',i=>{chosen().next=i-1;hud()})
$('hour').oninput=e=>{S.m=+e.target.value;caption();shownCall=S.serial;hud()}
click('turnWind',()=>{S.wind=mod(S.wind+90,360);toast('The wind is turning');hud()})
click('setScene',()=>playScene(+$('preset').value));click('trigger',()=>{const i=+$('event').value;event(i,true);toast(EVENTS[i]);hud()})
for(const [id,f] of Object.entries({evolve:v=>{S.auto=v;S.next=S.t+60},clockrun:v=>S.clockOn=v,extended:v=>O.ext=v,cuts:v=>O.cuts=v,subs:v=>{O.subs=v;if(!v)caption()},gentle:v=>O.slow=v}))$(id).onchange=e=>{f(e.target.checked);hud()}
$('subs').checked=O.subs;$('gentle').checked=O.slow
click('followCar',()=>{const c=chosen();follow(CARS[c.id][0],carAt(c.id))})
click('safety',()=>{if(S.sc){S.scEnd=0;toast(S.fog>.5?'It stays out until the fog lifts':'The safety car comes in this lap')}else if(S.phase!=='race')toast('The safety car waits for a race');else{S.scEnd=S.t+40;callSafety();toast('The safety car is going out. No passing.')}hud()})
click('startRace',()=>{if(S.phase==='race'&&!S.over)toast('They are racing already');else if(S.phase==='form')toast('They are lining up now');else if(['snow','storm'].includes(S.phase))toast('Not in this weather. Pick a drier sky first.');else{startRace(5);toast('One lap to line up, then five red lights')}hud()})
click('callCar',doCall);click('drill',doPractise);click('closeUp',()=>{const c=boxBusyNow();if(c&&c.box<3){boxAt=c.box;boxX=BOXES[c.box]}selectCam(camID===4?0:4);toast(camID===4?'Right beside the box. Press 0 to come back.':'Back to the whole track');hud()})
;[...$('mode').children].forEach((e,i)=>e.onclick=()=>{const c=chosen();c.mode=[2,0,1][i];say(0,[31,25,30][i]===25?23:[31,25,30][i],c.id,1);toast(CARS[c.id][0]+[' saves its tyres and fuel',' drives as normal',' pushes hard'][i]);hud()})
click('followCrew',()=>{const k=crewIndex()[crewAt];follow(NAMES[crewAt][0],()=>crew[k],5)});click('followFolk',()=>{const i=folkAt;if(['Vera','Tomo'].includes(FOLK[i][0]))return $('lookTower').click();follow(FOLK[i][0],folkCard(i).at,5)})
click('lookGarage',()=>{selectCam(2);toast('Inside box 3. Press 0 to come back.')});click('lookTower',()=>{selectCam(3);toast('Up in race control. Press 0 to come back.')})
click('ride',()=>{if(camID===RIDE)return selectCam(0);if(['snow','storm'].includes(S.phase))return toast('Nobody drives in this weather');selectCam(RIDE);toast('Helmet on. You are riding with '+CARS[S.focus][4]+' in '+CARS[S.focus][0]+'.');hud()})
pickOf('listen',i=>O.seat=i);pickOf('channel',i=>{O.channel=i;audio.last=S.serial;hud()})
for(const [id,k] of [['vol','vol'],['mix-engines','engines'],['mix-pit','pit'],['mix-weather','weather'],['mix-crowd','crowd'],['mix-speech','speech']])LW.slider(id,()=>O.mix[k],v=>O.mix[k]=v)
LW.speakersMenu()
click('left',()=>{if(camID)selectCam(0);az+=PI/4});click('right',()=>{if(camID)selectCam(0);az-=PI/4})
click('pixel',()=>{O.raw=false;size();hud()});click('raw',()=>{O.raw=true;size();hud()})
click('plus',()=>zoomBy(1.18));click('minus',()=>zoomBy(1/1.18))
click('cardClose',hideCard);click('cardDo',()=>inspecting?.say()[2]?.[1]());click('cardGo',()=>{const o=inspecting;hideCard();follow(o.say()[0],o.at,o.near)})
click('sound',async()=>{if(audio.on)audio.close();else try{await audio.open();say(2,0,'Race control',1);audio.last=S.serial-1}catch{toast('Sound could not start in this browser')}LW.sound(audio.on)})
document.documentElement.classList.toggle('dark',!!O.dark);click('theme',()=>{O.dark=document.documentElement.classList.toggle('dark');LW.theme(O.dark)})
click('shot',()=>{draw();renderer.setRenderTarget(null);renderer.render(postScene,screenCam);const a=document.createElement('a');a.download='Box-Box-'+LW.hm(S.m).replace(':','')+'.png';a.href=artPhoto(canvas);a.click()})
click('save',()=>save(true));LW.fresh('circuit',()=>{resetting=true;localStorage.removeItem(storeKey)})
LW.files({name:'Box-Box',place:'circuit',day:()=>S.day,data,check:d=>{const was=S,p=JSON.stringify(O);try{take(d);return true}catch{return false}finally{S=was;O=JSON.parse(p)}},take:d=>{take(d);jump=true;LW.go(1);size();selectCam(0);save();hud();text('saveNote','Opened. Day '+S.day+', '+LW.hm(S.m)+'.')}})
function theater(on){cinema=on;cutAt=0;holdCut=0;hideCard();document.body.classList.toggle('cine',on);if(on)document.documentElement.requestFullscreen?.().catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});selectCam(0)}}
click('cinema',()=>theater(true));click('exit',()=>theater(false));document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&cinema)theater(false)})
const pointers=new Map;let moved=0
canvas.onpointerdown=e=>{if(e.button&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?80:0}
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,e);const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY;moved+=abs(dx)+abs(dy);if(pointers.size>1||moved<4)return;wake();freeHere();turnBy(dx,dy)}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{if(!pointers.delete(e.pointerId)||moved>5||cinema)return
 const r=canvas.getBoundingClientRect(),q=V3();let best=1e9,hit=null
 const test=(x,y,z,near,make)=>{q.set(x,y,z).project(view);if(abs(q.z)>1)return;const d=hypot((q.x+1)*r.width/2-e.clientX+r.left,(1-q.y)*r.height/2-e.clientY+r.top);if(d<near&&d<best){best=d;hit=make}}
 test(26,5,8.4,28,'wind');for(const c of S.cars)test(c.wx,c.wy+.5,c.wz,22,()=>{if(c.id<8)S.focus=c.id;return carCard(c.id)});crew.forEach((p,k)=>test(p.x,.9,p.z,9,()=>crewCard(k)));FOLK.forEach((f,i)=>{const p=f[2]();test(p[0],p[1]+.8,p[2],12,()=>folkCard(i))})
 if(hit==='wind'){$('turnWind').click();return}if(hit){showCard(hit());hud()}else hideCard()}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;if(e.key==='Escape')hideCard()})
let last=performance.now(),uiAt=0,first=true,wasM=S.m
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){save();if(audio.on)audio.ctx.suspend()}else if(audio.on&&!paused)audio.ctx.resume()})
const step=1/30
function loop(now){requestAnimationFrame(loop);if(document.hidden)return
 const dt=cl((now-last)/1000,0,.25);last=now
 if(!paused){lag+=dt*O.speed;while(lag>=step){tick(step);lag-=step}}
 if(mod(S.m-wasM+720,1440)-720>8||mod(S.m-wasM+720,1440)-720<-1){caption();shownCall=S.serial}wasM=S.m
 direct(now);rideOn();goSee();draw();calls();audio.update()
 if(now>subUntil&&!$('caption').hidden)$('caption').hidden=true
 if(now-uiAt>160){hud();uiAt=now}
 if(first){first=false;$('loading').hidden=true}}
LW.speed((rate,off)=>{O.speed=rate;paused=off;if(audio.on)off?audio.ctx.suspend():audio.ctx.resume()});LW.sound(false);LW.theme(O.dark);size();new ResizeObserver(size).observe($('scene'));addEventListener('resize',size)
if(!storage)text('saveNote','The last save could not be read, so this is a fresh circuit.')
selectCam(0)
// The whole island on the home page, and your own view back when you step inside
LW.home({kept:[()=>O.raw,k=>O.raw=k],view:[()=>({camID,az,el,zoom,anchor,roam:roam.clone(),free:free3.clone()}),v=>{({camID,az,el,zoom,anchor}=v);roam.copy(v.roam);free3.copy(v.free)}],
 front(){camID=0;az=HOME.az;el=HOME.el;zoom=1;anchor=null;roam.set(0,0,0);O.raw=false},after(){leapView=true;lidAt=-9e9;size()}})
requestAnimationFrame(loop)
