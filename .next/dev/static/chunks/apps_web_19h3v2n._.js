(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/components/RouteTracker.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RouteTracker
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
function RouteTracker() {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const prevRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RouteTracker.useEffect": ()=>{
            if (!pathname) return;
            try {
                if (pathname !== "/scan") {
                    sessionStorage.setItem("honeychain_last_page", pathname);
                    if (pathname.startsWith("/dashboard")) {
                        sessionStorage.setItem("honeychain_last_dashboard", pathname);
                    }
                } else if (prevRef.current && prevRef.current !== "/scan") {
                    sessionStorage.setItem("honeychain_last_page", prevRef.current);
                }
            } catch  {
            // Ignore storage errors (private browsing / disabled cookies)
            }
            prevRef.current = pathname;
        }
    }["RouteTracker.useEffect"], [
        pathname
    ]);
    return null;
}
_s(RouteTracker, "UyIhzSUbt0lbCaWphr/Teu4aA/k=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c = RouteTracker;
var _c;
__turbopack_context__.k.register(_c, "RouteTracker");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/context/BeekeeperAudioContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BeekeeperAudioProvider",
    ()=>BeekeeperAudioProvider,
    "useBeekeeperAudio",
    ()=>useBeekeeperAudio,
    "useSetPageAudio",
    ()=>useSetPageAudio
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useAuth.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$speech$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/speech.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
const BeekeeperAudioContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    audioText: null,
    setAudioText: ()=>{},
    isSpeaking: false,
    toggleSpeech: async ()=>{},
    stopSpeech: ()=>{}
});
/**
 * Generates route-contextual smart audio advisory for beekeepers.
 */ function getRouteDefaultSpeech(pathname, language, userName) {
    const isHi = language === "hi";
    if (pathname.includes("/hives")) {
        return isHi ? "छत्ता निगरानी केंद्र। आपके सभी बक्सों का लाइव तापमान, आर्द्रता और वजन यहाँ उपलब्ध है। हरा रंग स्वस्थ और पीला रंग शहद पकने का संकेत है।" : "Hive Monitoring Center. Track real-time temperature, humidity, and weight across all your hive boxes. Green indicates healthy colonies, while amber highlights harvest readiness.";
    }
    if (pathname.includes("/iot")) {
        return isHi ? "लाइव सेंसर डेटा एवं टेलीमेट्री। ईएसपी-32 सेंसर से आपके छत्ते का रियल-टाइम तापमान, आर्द्रता, वजन और मधुमक्खी गतिविधि यहाँ सीधे अपडेट हो रही है।" : "Live Sensor Data and Telemetry. Real-time ESP-32 temperature, humidity, precision hive scale weight, and foraging activity streams are actively updating here.";
    }
    if (pathname.includes("/harvest")) {
        return isHi ? "शहद निकासी पंजीकरण। यहाँ अपने निकाले गए शहद का वजन और स्रोत बक्सा दर्ज करें, जिससे ब्लॉकचेन पर डिजिटल प्रमाण पत्र तैयार होगा।" : "Honey Harvest Registration. Enter harvested quantity and source hive boxes to record genuine batch origin on the blockchain.";
    }
    if (pathname.includes("/processing-van")) {
        return isHi ? "केवीआईसी मोबाइल हनी प्रोसेसिंग वैन। गाँव-खेत पर ही शुद्धिकरण, 20 प्रतिशत से कम नमी नियंत्रण और नि:शुल्क टेस्टिंग के लिए तारीख व स्लॉट बुक करें।" : "KVIC Mobile Processing Van. Book an on-site slot for 300 kg per day processing, moisture control below 20%, and instant purity lab certificates.";
    }
    if (pathname.includes("/flora-calendar")) {
        return isHi ? "भारतीय फूल एवं प्रवास कैलेंडर। सरसों, सफेदा, लीची और जामुन के खिलने का समय देखें और साल भर भरपूर शहद के लिए बक्से प्रवास की योजना बनाएं।" : "Indian Floral and Migration Calendar. Track blooming seasons for mustard, eucalyptus, litchi, and jamun to plan profitable seasonal box migration.";
    }
    if (pathname.includes("/disease-guide")) {
        return isHi ? "मधुमक्खी डॉक्टर। वारोआ माइट, मोम का कीड़ा और सड़न रोग के लक्षण पहचानें और केवीआईसी अनुमोदित जैविक देसी उपचार अपनाएं।" : "Bee Doctor health guide. Identify symptoms of Varroa mites, wax moths, and brood diseases, and apply KVIC-approved organic remedies.";
    }
    if (pathname.includes("/ai")) {
        return isHi ? "बी बॉट एआई सलाहकार। अपने छत्ते की बायो-ध्वनि जांच, रानी मक्खी की स्थिति और स्वास्थ्य के सवाल यहाँ बोलकर या लिखकर पूछें।" : "Bee Bot AI Advisor. Ask questions about colony bioacoustics, queen bee presence, and pest management through voice or chat.";
    }
    if (pathname.includes("/batches")) {
        return isHi ? "शहद बैच और डिजिटल रसीदें। आपके द्वारा निकाले गए शहद के सभी क्यूआर कोड और ब्लॉकचेन सत्यापन रिकॉर्ड यहाँ सुरक्षित हैं।" : "Honey Batch Records. View all your verified harvest batches, QR labels, and immutable blockchain authenticity records.";
    }
    if (pathname.includes("/profile")) {
        return isHi ? "खाता और भाषा सेटिंग्स। यहाँ से आप अपनी पसंदीदा भाषा हिंदी या अंग्रेजी सेट कर सकते हैं और ऑडियो आवाज़ की गति समायोजित कर सकते हैं।" : "Account and Language Settings. Choose your preferred language between Hindi and English, and adjust voice speed.";
    }
    // Home dashboard fallback
    return isHi ? `नमस्ते ${userName ? userName + " जी" : "मधुमक्खी पालक"}। यह आपका हनी-चेन डैशबोर्ड है। आपके सभी बक्से और शहद की स्थिति सुरक्षित है।` : `Welcome to HoneyChain, ${userName || "Beekeeper"}. All your apiary hives and harvest records are secure.`;
}
function BeekeeperAudioProvider(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(18);
    if ($[0] !== "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e") {
        for(let $i = 0; $i < 18; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e";
    }
    const { children } = t0;
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const { language } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [audioText, setAudioText] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isSpeaking, setIsSpeaking] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const cancelRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    let t1;
    if ($[1] === Symbol.for("react.memo_cache_sentinel")) {
        t1 = ({
            "BeekeeperAudioProvider[stopSpeech]": ()=>{
                if (cancelRef.current) {
                    cancelRef.current();
                    cancelRef.current = null;
                }
                setIsSpeaking(false);
            }
        })["BeekeeperAudioProvider[stopSpeech]"];
        $[1] = t1;
    } else {
        t1 = $[1];
    }
    const stopSpeech = t1;
    let t2;
    if ($[2] === Symbol.for("react.memo_cache_sentinel")) {
        t2 = ({
            "BeekeeperAudioProvider[useEffect()]": ()=>{
                stopSpeech();
            }
        })["BeekeeperAudioProvider[useEffect()]"];
        $[2] = t2;
    } else {
        t2 = $[2];
    }
    let t3;
    if ($[3] !== pathname) {
        t3 = [
            pathname,
            stopSpeech
        ];
        $[3] = pathname;
        $[4] = t3;
    } else {
        t3 = $[4];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t2, t3);
    let t4;
    if ($[5] !== audioText || $[6] !== isSpeaking || $[7] !== language || $[8] !== pathname || $[9] !== user?.name) {
        t4 = ({
            "BeekeeperAudioProvider[toggleSpeech]": async (customText)=>{
                if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
                ;
                if (isSpeaking) {
                    stopSpeech();
                    return;
                }
                const textToSpeak = customText || audioText || getRouteDefaultSpeech(pathname, language, user?.name);
                let savedRate = 0.95;
                try {
                    const storedRate = localStorage.getItem("honeychain_voice_rate");
                    if (storedRate) {
                        savedRate = parseFloat(storedRate);
                    }
                } catch  {}
                const cancelFn = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$speech$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["speakSpeechText"])({
                    text: textToSpeak,
                    language: language,
                    rate: savedRate,
                    onStart: ()=>setIsSpeaking(true),
                    onEnd: ()=>{
                        setIsSpeaking(false);
                        cancelRef.current = null;
                    },
                    onError: ()=>{
                        setIsSpeaking(false);
                        cancelRef.current = null;
                    }
                });
                cancelRef.current = cancelFn;
            }
        })["BeekeeperAudioProvider[toggleSpeech]"];
        $[5] = audioText;
        $[6] = isSpeaking;
        $[7] = language;
        $[8] = pathname;
        $[9] = user?.name;
        $[10] = t4;
    } else {
        t4 = $[10];
    }
    user?.name;
    const toggleSpeech = t4;
    let t5;
    if ($[11] !== audioText || $[12] !== isSpeaking || $[13] !== toggleSpeech) {
        t5 = {
            audioText,
            setAudioText,
            isSpeaking,
            toggleSpeech,
            stopSpeech
        };
        $[11] = audioText;
        $[12] = isSpeaking;
        $[13] = toggleSpeech;
        $[14] = t5;
    } else {
        t5 = $[14];
    }
    let t6;
    if ($[15] !== children || $[16] !== t5) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BeekeeperAudioContext.Provider, {
            value: t5,
            children: children
        }, void 0, false, {
            fileName: "[project]/apps/web/context/BeekeeperAudioContext.tsx",
            lineNumber: 182,
            columnNumber: 10
        }, this);
        $[15] = children;
        $[16] = t5;
        $[17] = t6;
    } else {
        t6 = $[17];
    }
    return t6;
}
_s(BeekeeperAudioProvider, "qHzkclrAx+ELMRjndwpZWjqqjU0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = BeekeeperAudioProvider;
function useBeekeeperAudio() {
    _s1();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(1);
    if ($[0] !== "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e") {
        for(let $i = 0; $i < 1; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e";
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(BeekeeperAudioContext);
}
_s1(useBeekeeperAudio, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function useSetPageAudio(text) {
    _s2();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(5);
    if ($[0] !== "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e") {
        for(let $i = 0; $i < 5; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "c7c5cc5bb36724334c60579757dc1f981ce8c85265dfaf7ecda81aba267ebd2e";
    }
    const { setAudioText } = useBeekeeperAudio();
    let t0;
    let t1;
    if ($[1] !== setAudioText || $[2] !== text) {
        t0 = ({
            "useSetPageAudio[useEffect()]": ()=>{
                if (text) {
                    setAudioText(text);
                }
                return ()=>{
                    setAudioText(null);
                };
            }
        })["useSetPageAudio[useEffect()]"];
        t1 = [
            text,
            setAudioText
        ];
        $[1] = setAudioText;
        $[2] = text;
        $[3] = t0;
        $[4] = t1;
    } else {
        t0 = $[3];
        t1 = $[4];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t0, t1);
}
_s2(useSetPageAudio, "dF4g3JYSJdm14Ox7cX4xEIFnIbE=", false, function() {
    return [
        useBeekeeperAudio
    ];
});
var _c;
__turbopack_context__.k.register(_c, "BeekeeperAudioProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LanguageProvider",
    ()=>LanguageProvider,
    "useLanguage",
    ()=>useLanguage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/i18n.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
const LanguageContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    language: "en",
    // English-first by default
    setLanguage: ()=>{},
    cycleLanguage: ()=>{},
    t: (key)=>String(key)
});
function LanguageProvider(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(19);
    if ($[0] !== "30ac399ff94dcf690eff741b667cf03674f837a23eceab758cd638ad5a4b6692") {
        for(let $i = 0; $i < 19; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "30ac399ff94dcf690eff741b667cf03674f837a23eceab758cd638ad5a4b6692";
    }
    const { children } = t0;
    const [language, setLanguageState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("en");
    const [toastMessage, setToastMessage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const toastTimeoutRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    let t1;
    let t2;
    if ($[1] === Symbol.for("react.memo_cache_sentinel")) {
        t1 = ({
            "LanguageProvider[useEffect()]": ()=>{
                const saved = localStorage.getItem("honeychain_lang");
                if (saved && __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUPPORTED_LANGUAGES"].includes(saved)) {
                    setLanguageState(saved);
                    document.documentElement.lang = saved;
                } else {
                    document.documentElement.lang = "en";
                }
            }
        })["LanguageProvider[useEffect()]"];
        t2 = [];
        $[1] = t1;
        $[2] = t2;
    } else {
        t1 = $[1];
        t2 = $[2];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t1, t2);
    let t3;
    if ($[3] === Symbol.for("react.memo_cache_sentinel")) {
        t3 = ({
            "LanguageProvider[showLanguageToast]": (lang)=>{
                const meta = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LANGUAGE_METADATA"][lang];
                const label = meta ? `${meta.nativeName}` : lang.toUpperCase();
                setToastMessage(`🌐 ${label}`);
                if (toastTimeoutRef.current) {
                    clearTimeout(toastTimeoutRef.current);
                }
                toastTimeoutRef.current = setTimeout({
                    "LanguageProvider[showLanguageToast > setTimeout()]": ()=>{
                        setToastMessage(null);
                    }
                }["LanguageProvider[showLanguageToast > setTimeout()]"], 1500);
            }
        })["LanguageProvider[showLanguageToast]"];
        $[3] = t3;
    } else {
        t3 = $[3];
    }
    const showLanguageToast = t3;
    let t4;
    if ($[4] === Symbol.for("react.memo_cache_sentinel")) {
        t4 = ({
            "LanguageProvider[setLanguage]": (lang_0)=>{
                if (!__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUPPORTED_LANGUAGES"].includes(lang_0)) {
                    return;
                }
                setLanguageState(lang_0);
                try {
                    localStorage.setItem("honeychain_lang", lang_0);
                } catch  {}
                if (typeof document !== "undefined") {
                    document.documentElement.lang = lang_0;
                }
            }
        })["LanguageProvider[setLanguage]"];
        $[4] = t4;
    } else {
        t4 = $[4];
    }
    const setLanguage = t4;
    let t5;
    if ($[5] === Symbol.for("react.memo_cache_sentinel")) {
        t5 = ({
            "LanguageProvider[cycleLanguage]": (t6)=>{
                const fromKeyboard = t6 === undefined ? false : t6;
                setLanguageState({
                    "LanguageProvider[cycleLanguage > setLanguageState()]": (curr)=>{
                        const idx = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUPPORTED_LANGUAGES"].indexOf(curr);
                        const nextIdx = idx === -1 ? 0 : (idx + 1) % __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUPPORTED_LANGUAGES"].length;
                        const nextLang = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SUPPORTED_LANGUAGES"][nextIdx];
                        try {
                            localStorage.setItem("honeychain_lang", nextLang);
                        } catch  {}
                        if (typeof document !== "undefined") {
                            document.documentElement.lang = nextLang;
                        }
                        if (fromKeyboard) {
                            showLanguageToast(nextLang);
                        }
                        return nextLang;
                    }
                }["LanguageProvider[cycleLanguage > setLanguageState()]"]);
            }
        })["LanguageProvider[cycleLanguage]"];
        $[5] = t5;
    } else {
        t5 = $[5];
    }
    const cycleLanguage = t5;
    let t6;
    let t7;
    if ($[6] === Symbol.for("react.memo_cache_sentinel")) {
        t6 = ({
            "LanguageProvider[useEffect()]": ()=>{
                const handleKeyDown = {
                    "LanguageProvider[useEffect() > handleKeyDown]": (e)=>{
                        const isAlt = e.altKey;
                        const isT = e.key === "t" || e.key === "T" || e.code === "KeyT" || e.key === "\u2020";
                        if (isAlt && isT && !e.ctrlKey && !e.metaKey) {
                            e.preventDefault();
                            cycleLanguage(true);
                        }
                    }
                }["LanguageProvider[useEffect() > handleKeyDown]"];
                window.addEventListener("keydown", handleKeyDown);
                return ()=>{
                    window.removeEventListener("keydown", handleKeyDown);
                    if (toastTimeoutRef.current) {
                        clearTimeout(toastTimeoutRef.current);
                    }
                };
            }
        })["LanguageProvider[useEffect()]"];
        t7 = [];
        $[6] = t6;
        $[7] = t7;
    } else {
        t6 = $[6];
        t7 = $[7];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t6, t7);
    let t8;
    if ($[8] !== language) {
        t8 = ({
            "LanguageProvider[t]": (key, vars)=>{
                const dict = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["translations"][language] ?? __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["translations"].en;
                const en = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$i18n$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["translations"].en;
                let value = dict[key] ?? en[key] ?? key;
                if (vars) {
                    for (const [k, v] of Object.entries(vars)){
                        value = value.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
                    }
                }
                return value;
            }
        })["LanguageProvider[t]"];
        $[8] = language;
        $[9] = t8;
    } else {
        t8 = $[9];
    }
    const t = t8;
    let t9;
    if ($[10] !== language || $[11] !== t) {
        t9 = {
            language,
            setLanguage,
            cycleLanguage,
            t
        };
        $[10] = language;
        $[11] = t;
        $[12] = t9;
    } else {
        t9 = $[12];
    }
    let t10;
    if ($[13] !== toastMessage) {
        t10 = toastMessage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: "status",
            "aria-live": "polite",
            className: "fixed top-5 left-1/2 -translate-x-1/2 z-[99999] pointer-events-none transition-all duration-200",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-2 px-4 py-2 rounded-full border shadow-xl text-sm font-semibold backdrop-blur-md bg-neutral-900/95 text-white border-neutral-700",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: toastMessage
                    }, void 0, false, {
                        fileName: "[project]/apps/web/context/LanguageContext.tsx",
                        lineNumber: 196,
                        columnNumber: 341
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-[11px] px-1.5 py-0.5 rounded bg-white/20 text-neutral-200 font-mono",
                        children: "Alt + T"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/context/LanguageContext.tsx",
                        lineNumber: 196,
                        columnNumber: 368
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/context/LanguageContext.tsx",
                lineNumber: 196,
                columnNumber: 173
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/context/LanguageContext.tsx",
            lineNumber: 196,
            columnNumber: 27
        }, this);
        $[13] = toastMessage;
        $[14] = t10;
    } else {
        t10 = $[14];
    }
    let t11;
    if ($[15] !== children || $[16] !== t10 || $[17] !== t9) {
        t11 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LanguageContext.Provider, {
            value: t9,
            children: [
                children,
                t10
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/context/LanguageContext.tsx",
            lineNumber: 204,
            columnNumber: 11
        }, this);
        $[15] = children;
        $[16] = t10;
        $[17] = t9;
        $[18] = t11;
    } else {
        t11 = $[18];
    }
    return t11;
}
_s(LanguageProvider, "afSG5oFps7ZxPwYk+WEjZCDst14=");
_c = LanguageProvider;
function useLanguage() {
    _s1();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(1);
    if ($[0] !== "30ac399ff94dcf690eff741b667cf03674f837a23eceab758cd638ad5a4b6692") {
        for(let $i = 0; $i < 1; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "30ac399ff94dcf690eff741b667cf03674f837a23eceab758cd638ad5a4b6692";
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(LanguageContext);
}
_s1(useLanguage, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "LanguageProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/hooks/useAuth.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "DEMO_BEEKEEPER_FALLBACK",
    ()=>DEMO_BEEKEEPER_FALLBACK,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/navigation.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    user: null,
    isLoading: true,
    login: async ()=>{},
    register: async ()=>{},
    logout: async ()=>{},
    linkWallet: async ()=>{},
    checkAuth: async ()=>{}
});
const DEMO_BEEKEEPER_FALLBACK = {
    id: 1,
    email: "ramesh.sonipat@gmail.com",
    name: "Ramesh Kumar",
    role: "BEEKEEPER",
    phone: "+91 98765 43210",
    walletAddress: "0x71C8360f38B6B2ceA6878bB99b109eF14C4F0fD2",
    isVerified: true
};
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const checkAuth = async ()=>{
        try {
            const res = await fetch("/api/auth/me");
            if (res.ok) {
                const data = await res.json();
                if (data.user) {
                    setUser(data.user);
                    try {
                        localStorage.setItem("honeychain_user", JSON.stringify(data.user));
                    } catch (e) {}
                    return;
                }
            }
            // If unauthorized or no session on server, clear state
            setUser(null);
            try {
                localStorage.removeItem("honeychain_user");
            } catch (e_0) {}
        } catch (error) {
        // Retain existing cached state only on network failure / offline
        } finally{
            setIsLoading(false);
        }
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            // Restore cached user immediately on mount (client-side) to eliminate delay
            try {
                const saved = localStorage.getItem("honeychain_user");
                if (saved) {
                    setUser(JSON.parse(saved));
                }
            } catch (e_1) {}
            checkAuth();
        }
    }["AuthProvider.useEffect"], []);
    const login = async (credentials)=>{
        const res_0 = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(credentials)
        });
        const data_0 = await res_0.json();
        if (!res_0.ok) throw new Error(data_0.error);
        setUser(data_0.user);
        try {
            localStorage.setItem("honeychain_user", JSON.stringify(data_0.user));
        } catch (e_2) {}
        if (data_0.user.role === "BEEKEEPER") {
            router.push("/dashboard/beekeeper");
        } else if (data_0.user.role === "ADMIN") {
            router.push("/dashboard/admin");
        } else {
            router.push("/dashboard/supply-chain");
        }
    };
    const register = async (userData)=>{
        const res_1 = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });
        const data_1 = await res_1.json();
        if (!res_1.ok) throw new Error(data_1.error);
        setUser(data_1.user);
        try {
            localStorage.setItem("honeychain_user", JSON.stringify(data_1.user));
        } catch (e_3) {}
        if (data_1.user.role === "BEEKEEPER") {
            router.push("/dashboard/beekeeper");
        } else {
            router.push("/dashboard/supply-chain");
        }
    };
    const logout = async ()=>{
        try {
            localStorage.removeItem("honeychain_user");
        } catch (e_4) {}
        await fetch("/api/auth/logout", {
            method: "POST"
        });
        setUser(null);
        router.push("/");
    };
    const linkWallet = async (walletAddress)=>{
        const res_2 = await fetch("/api/auth/link-wallet", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                walletAddress
            })
        });
        const data_2 = await res_2.json();
        if (!res_2.ok) throw new Error(data_2.error);
        setUser(data_2.user);
        try {
            localStorage.setItem("honeychain_user", JSON.stringify(data_2.user));
        } catch (e_5) {}
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            isLoading,
            login,
            register,
            logout,
            linkWallet,
            checkAuth
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/apps/web/hooks/useAuth.tsx",
        lineNumber: 154,
        columnNumber: 10
    }, this);
}
_s(AuthProvider, "8WEfEbosx3NfLBPRVajZSQS3udc=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = AuthProvider;
const useAuth = ()=>{
    _s1();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(1);
    if ($[0] !== "a874b25a8d4ccf415324b92e487909c3bef8210308f5a64fff1598ca7bdc1315") {
        for(let $i = 0; $i < 1; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "a874b25a8d4ccf415324b92e487909c3bef8210308f5a64fff1598ca7bdc1315";
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
};
_s1(useAuth, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/hooks/useWallet.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WalletProvider",
    ()=>WalletProvider,
    "getEthereumProvider",
    ()=>getEthereumProvider,
    "useWallet",
    ()=>useWallet
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$providers$2f$provider$2d$browser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/providers/provider-browser.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/contract/contract.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/contracts.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const WalletContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function getEthereumProvider() {
    if (("TURBOPACK compile-time value", "object") === "undefined" || !window.ethereum) return null;
    const anyEth = window.ethereum;
    // Handle multi-injected extensions (e.g. Brave Wallet + MetaMask)
    if (Array.isArray(anyEth.providers) && anyEth.providers.length > 0) {
        const mm = anyEth.providers.find((p)=>p.isMetaMask && !p.isBraveWallet);
        if (mm) return mm;
        const anyMetaMask = anyEth.providers.find((p)=>p.isMetaMask);
        if (anyMetaMask) return anyMetaMask;
        return anyEth.providers[0];
    }
    // If Brave Wallet has overridden window.ethereum, check detected array
    if (anyEth.isBraveWallet && Array.isArray(anyEth.detected) && anyEth.detected.length > 0) {
        const mm = anyEth.detected.find((p)=>p.isMetaMask && !p.isBraveWallet);
        if (mm) return mm;
    }
    return window.ethereum;
}
function useWalletValue() {
    _s();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        isConnected: false,
        isConnecting: false,
        address: null,
        shortAddress: null,
        chainId: null,
        isCorrectNetwork: false,
        provider: null,
        signer: null,
        contract: null,
        error: null,
        errorType: null,
        isModalOpen: false
    });
    const [hasMetaMask, setHasMetaMask] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "useWalletValue.useState": ()=>{
            return ("TURBOPACK compile-time value", "object") !== "undefined" && !!getEthereumProvider();
        }
    }["useWalletValue.useState"]);
    const [isBrave, setIsBrave] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWalletValue.useEffect": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                const isBraveBrowser = !!navigator.brave || navigator.userAgent.includes("Brave") || !!window.ethereum?.isBraveWallet;
                setIsBrave(Boolean(isBraveBrowser));
            }
        }
    }["useWalletValue.useEffect"], []);
    const shortenAddress = (addr)=>`${addr.slice(0, 6)}...${addr.slice(-4)}`;
    const checkExtension = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[checkExtension]": ()=>{
            const provider = getEthereumProvider();
            const has = ("TURBOPACK compile-time value", "object") !== "undefined" && !!provider;
            setHasMetaMask(has);
            if (has) {
                setState({
                    "useWalletValue.useCallback[checkExtension]": (s)=>({
                            ...s,
                            error: s.errorType === "NOT_INSTALLED" ? null : s.error,
                            errorType: s.errorType === "NOT_INSTALLED" ? null : s.errorType
                        })
                }["useWalletValue.useCallback[checkExtension]"]);
            }
            return has;
        }
    }["useWalletValue.useCallback[checkExtension]"], []);
    const cancelConnect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[cancelConnect]": ()=>{
            setState({
                "useWalletValue.useCallback[cancelConnect]": (s_0)=>({
                        ...s_0,
                        isConnecting: false,
                        error: null,
                        errorType: null
                    })
            }["useWalletValue.useCallback[cancelConnect]"]);
        }
    }["useWalletValue.useCallback[cancelConnect]"], []);
    const openModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[openModal]": ()=>{
            checkExtension();
            setState({
                "useWalletValue.useCallback[openModal]": (s_1)=>({
                        ...s_1,
                        isModalOpen: true
                    })
            }["useWalletValue.useCallback[openModal]"]);
        }
    }["useWalletValue.useCallback[openModal]"], [
        checkExtension
    ]);
    const closeModal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[closeModal]": ()=>{
            setState({
                "useWalletValue.useCallback[closeModal]": (s_2)=>({
                        ...s_2,
                        isModalOpen: false
                    })
            }["useWalletValue.useCallback[closeModal]"]);
        }
    }["useWalletValue.useCallback[closeModal]"], []);
    /**
   * Helper to set up provider, signer, network and contract once
   * accounts are approved.
   */ const finishConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[finishConnection]": async (eth, account)=>{
            const provider_0 = new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$providers$2f$provider$2d$browser$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BrowserProvider"](eth);
            const signer = await provider_0.getSigner();
            const network = await provider_0.getNetwork();
            const chainId = Number(network.chainId);
            const isCorrectNetwork = chainId === __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].chainId;
            let contract = null;
            if (isCorrectNetwork && __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"] !== "0x0000000000000000000000000000000000000000") {
                contract = new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Contract"](__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"], __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HONEY_CHAIN_ABI"], signer);
            }
            setState({
                isConnected: true,
                isConnecting: false,
                address: account,
                shortAddress: shortenAddress(account),
                chainId,
                isCorrectNetwork,
                provider: provider_0,
                signer,
                contract,
                error: null,
                errorType: null,
                isModalOpen: false
            });
        }
    }["useWalletValue.useCallback[finishConnection]"], []);
    /**
   * Forces MetaMask to open its interactive account permission popup.
   * Useful when standard eth_requestAccounts gets minimized by browser or is pending.
   */ const requestPermissions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[requestPermissions]": async ()=>{
            const eth_0 = getEthereumProvider();
            if (!eth_0) return;
            setState({
                "useWalletValue.useCallback[requestPermissions]": (s_3)=>({
                        ...s_3,
                        isConnecting: true,
                        error: null,
                        errorType: null,
                        isModalOpen: true
                    })
            }["useWalletValue.useCallback[requestPermissions]"]);
            try {
                await eth_0.request({
                    method: "wallet_requestPermissions",
                    params: [
                        {
                            eth_accounts: {}
                        }
                    ]
                });
                const accounts = await eth_0.request({
                    method: "eth_accounts"
                });
                if (accounts && accounts.length > 0) {
                    await finishConnection(eth_0, accounts[0]);
                } else {
                    setState({
                        "useWalletValue.useCallback[requestPermissions]": (s_5)=>({
                                ...s_5,
                                isConnecting: false
                            })
                    }["useWalletValue.useCallback[requestPermissions]"]);
                }
            } catch (err) {
                const lowerMsg = (err?.message || "").toLowerCase();
                let errorType = "UNKNOWN";
                if (err?.code === 4001 || lowerMsg.includes("reject") || lowerMsg.includes("denied")) {
                    errorType = "REJECTED";
                } else if (err?.code === -32002 || lowerMsg.includes("already pending")) {
                    errorType = "ALREADY_PENDING";
                }
                setState({
                    "useWalletValue.useCallback[requestPermissions]": (s_4)=>({
                            ...s_4,
                            isConnecting: false,
                            error: err?.message || "Failed to open permissions dialog",
                            errorType
                        })
                }["useWalletValue.useCallback[requestPermissions]"]);
            }
        }
    }["useWalletValue.useCallback[requestPermissions]"], [
        finishConnection
    ]);
    const connect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[connect]": async ()=>{
            const eth_1 = getEthereumProvider();
            const hasEth = !!eth_1;
            setHasMetaMask(hasEth);
            if (!hasEth) {
                setState({
                    "useWalletValue.useCallback[connect]": (s_6)=>({
                            ...s_6,
                            isConnecting: false,
                            error: "MetaMask not found. Please install MetaMask.",
                            errorType: "NOT_INSTALLED",
                            isModalOpen: true
                        })
                }["useWalletValue.useCallback[connect]"]);
                return;
            }
            setState({
                "useWalletValue.useCallback[connect]": (s_7)=>({
                        ...s_7,
                        isConnecting: true,
                        error: null,
                        errorType: null,
                        isModalOpen: true
                    })
            }["useWalletValue.useCallback[connect]"]);
            try {
                // 1. Check if already authorized (instant connect without popup)
                let accounts_0 = [];
                try {
                    const existing = await eth_1.request({
                        method: "eth_accounts"
                    });
                    if (Array.isArray(existing) && existing.length > 0) {
                        accounts_0 = existing;
                    }
                } catch  {}
                // 2. If not already authorized, request accounts directly
                // Calling eth.request synchronously inside the click handler preserves
                // user activation so Chrome/Brave doesn't suppress the popup!
                if (accounts_0.length === 0) {
                    try {
                        accounts_0 = await eth_1.request({
                            method: "eth_requestAccounts"
                        });
                    } catch (reqErr) {
                        // If a request is already pending (-32002), try wallet_requestPermissions
                        // which prompts MetaMask to foreground its window!
                        if (reqErr?.code === -32002 || reqErr?.message?.includes("already pending")) {
                            try {
                                await eth_1.request({
                                    method: "wallet_requestPermissions",
                                    params: [
                                        {
                                            eth_accounts: {}
                                        }
                                    ]
                                });
                                accounts_0 = await eth_1.request({
                                    method: "eth_accounts"
                                });
                            } catch  {
                                throw reqErr; // Throw the original -32002 if permission fails
                            }
                        } else {
                            throw reqErr;
                        }
                    }
                }
                if (!accounts_0 || accounts_0.length === 0) {
                    throw new Error("No accounts authorized");
                }
                await finishConnection(eth_1, accounts_0[0]);
            } catch (err_0) {
                let errorType_0 = "UNKNOWN";
                let message = err_0 instanceof Error ? err_0.message : "Connection failed";
                const anyErr = err_0;
                const code = anyErr?.code;
                const lowerMsg_0 = (anyErr?.message || message).toLowerCase();
                if (code === 4001 || code === "ACTION_REJECTED" || lowerMsg_0.includes("reject") || lowerMsg_0.includes("denied")) {
                    errorType_0 = "REJECTED";
                    message = "Connection rejected by user in MetaMask.";
                } else if (code === -32002 || lowerMsg_0.includes("already pending") || lowerMsg_0.includes("resource unavailable")) {
                    errorType_0 = "ALREADY_PENDING";
                    message = "Approval request already waiting in MetaMask.";
                } else if (code === -32603 || lowerMsg_0.includes("locked")) {
                    errorType_0 = "LOCKED";
                    message = "MetaMask is locked. Please enter your password to unlock.";
                }
                setState({
                    "useWalletValue.useCallback[connect]": (s_8)=>({
                            ...s_8,
                            isConnecting: false,
                            error: message,
                            errorType: errorType_0,
                            isModalOpen: true
                        })
                }["useWalletValue.useCallback[connect]"]);
            }
        }
    }["useWalletValue.useCallback[connect]"], [
        finishConnection
    ]);
    const disconnect = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[disconnect]": ()=>{
            setState({
                isConnected: false,
                isConnecting: false,
                address: null,
                shortAddress: null,
                chainId: null,
                isCorrectNetwork: false,
                provider: null,
                signer: null,
                contract: null,
                error: null,
                errorType: null,
                isModalOpen: false
            });
        }
    }["useWalletValue.useCallback[disconnect]"], []);
    const switchNetwork = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWalletValue.useCallback[switchNetwork]": async ()=>{
            const eth_2 = getEthereumProvider();
            if (!eth_2) return;
            try {
                await eth_2.request({
                    method: "wallet_switchEthereumChain",
                    params: [
                        {
                            chainId: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].chainIdHex
                        }
                    ]
                });
            } catch (switchError) {
                const err_1 = switchError;
                if (err_1.code === 4902) {
                    try {
                        await eth_2.request({
                            method: "wallet_addEthereumChain",
                            params: [
                                {
                                    chainId: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].chainIdHex,
                                    chainName: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].networkName,
                                    nativeCurrency: {
                                        name: "Ether",
                                        symbol: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].currencySymbol,
                                        decimals: 18
                                    },
                                    rpcUrls: [
                                        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].rpcUrl
                                    ]
                                }
                            ]
                        });
                    } catch (addError) {
                        console.error("Failed to add network:", addError);
                    }
                }
            }
        }
    }["useWalletValue.useCallback[switchNetwork]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWalletValue.useEffect": ()=>{
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const handleEthereumInitialized = {
                "useWalletValue.useEffect.handleEthereumInitialized": ()=>{
                    setHasMetaMask(true);
                }
            }["useWalletValue.useEffect.handleEthereumInitialized"];
            window.addEventListener("ethereum#initialized", handleEthereumInitialized, {
                once: true
            });
            const eth_3 = getEthereumProvider();
            if (!eth_3) return;
            // Auto-connect if already authorized
            eth_3.request({
                method: "eth_accounts"
            }).then({
                "useWalletValue.useEffect": (accounts_1)=>{
                    if (Array.isArray(accounts_1) && accounts_1.length > 0) {
                        connect();
                    }
                }
            }["useWalletValue.useEffect"]).catch(console.error);
            const handleAccountsChanged = {
                "useWalletValue.useEffect.handleAccountsChanged": (...args)=>{
                    const accounts_2 = args[0];
                    if (!accounts_2 || accounts_2.length === 0) {
                        disconnect();
                    } else {
                        connect();
                    }
                }
            }["useWalletValue.useEffect.handleAccountsChanged"];
            const handleChainChanged = {
                "useWalletValue.useEffect.handleChainChanged": ()=>{
                    connect();
                }
            }["useWalletValue.useEffect.handleChainChanged"];
            eth_3.on?.("accountsChanged", handleAccountsChanged);
            eth_3.on?.("chainChanged", handleChainChanged);
            return ({
                "useWalletValue.useEffect": ()=>{
                    window.removeEventListener("ethereum#initialized", handleEthereumInitialized);
                    eth_3.removeListener?.("accountsChanged", handleAccountsChanged);
                    eth_3.removeListener?.("chainChanged", handleChainChanged);
                }
            })["useWalletValue.useEffect"];
        }
    }["useWalletValue.useEffect"], [
        connect,
        disconnect
    ]);
    return {
        ...state,
        connect,
        disconnect,
        switchNetwork,
        cancelConnect,
        openModal,
        closeModal,
        checkExtension,
        requestPermissions,
        hasMetaMask,
        isBrave
    };
}
_s(useWalletValue, "oXf+/JWrwE9e3DSn9jUh0xoh9v4=");
function WalletProvider(t0) {
    _s1();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(4);
    if ($[0] !== "a96a7476034d5e59963a482a019447f6ad7d8ef301405bb88c522bfc40f0a56c") {
        for(let $i = 0; $i < 4; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "a96a7476034d5e59963a482a019447f6ad7d8ef301405bb88c522bfc40f0a56c";
    }
    const { children } = t0;
    const wallet = useWalletValue();
    let t1;
    if ($[1] !== children || $[2] !== wallet) {
        t1 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(WalletContext.Provider, {
            value: wallet,
            children: children
        }, void 0, false, {
            fileName: "[project]/apps/web/hooks/useWallet.tsx",
            lineNumber: 411,
            columnNumber: 10
        }, this);
        $[1] = children;
        $[2] = wallet;
        $[3] = t1;
    } else {
        t1 = $[3];
    }
    return t1;
}
_s1(WalletProvider, "p6XBxof0G8ZMXZzardibsU9qST4=", false, function() {
    return [
        useWalletValue
    ];
});
_c = WalletProvider;
function useWallet() {
    _s2();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(WalletContext);
    if (context) {
        return context;
    }
    return useWalletValue();
}
_s2(useWallet, "G8SXLFBJBMPl5dSWxvXdPPedPgs=", false, function() {
    return [
        useWalletValue
    ];
});
var _c;
__turbopack_context__.k.register(_c, "WalletProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/contractABI.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = JSON.parse("[{\"inputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"constructor\"},{\"inputs\":[],\"name\":\"AccessControlBadConfirmation\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"},{\"internalType\":\"bytes32\",\"name\":\"neededRole\",\"type\":\"bytes32\"}],\"name\":\"AccessControlUnauthorizedAccount\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"BatchAlreadyExists\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"BatchAlreadyPackaged\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"BatchClosed\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"BatchNotFound\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"BatchNotPackaged\",\"type\":\"error\"},{\"inputs\":[],\"name\":\"InvalidBatchId\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"}],\"name\":\"InvalidMerkleProof\",\"type\":\"error\"},{\"inputs\":[],\"name\":\"InvalidQuantity\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"enum HoneyChain.BatchStatus\",\"name\":\"current\",\"type\":\"uint8\"},{\"internalType\":\"enum HoneyChain.BatchStatus\",\"name\":\"target\",\"type\":\"uint8\"}],\"name\":\"InvalidTransition\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"}],\"name\":\"JarAlreadyConsumed\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"NoTransferPending\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"address\",\"name\":\"caller\",\"type\":\"address\"}],\"name\":\"NotAuthorizedProcessor\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"address\",\"name\":\"caller\",\"type\":\"address\"}],\"name\":\"NotBatchOwner\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"address\",\"name\":\"caller\",\"type\":\"address\"}],\"name\":\"NotPendingOwner\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"QualityNotVerified\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"uint256\",\"name\":\"requestedQuantity\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"availableQuantity\",\"type\":\"uint256\"}],\"name\":\"ReconciliationLimitExceeded\",\"type\":\"error\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"TransferAlreadyPending\",\"type\":\"error\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"beekeeper\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"quantity\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"bytes32\",\"name\":\"metadataHash\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"BatchCreated\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"receiver\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"enum HoneyChain.SupplyChainStage\",\"name\":\"stage\",\"type\":\"uint8\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"BatchReceived\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"from\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"to\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"enum HoneyChain.SupplyChainStage\",\"name\":\"stage\",\"type\":\"uint8\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"BatchTransferred\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":false,\"internalType\":\"bytes32\",\"name\":\"billHash\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"ConsumerSaleCompleted\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"quantity\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"HarvestRecorded\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"temperature\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"humidity\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"weight\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"HiveDataRecorded\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":false,\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"consumer\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"JarSealConsumed\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"processor\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"totalUnits\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"bytes32\",\"name\":\"merkleRoot\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"bytes32\",\"name\":\"packagingDataHash\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"PackagingRecorded\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"address\",\"name\":\"participant\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"string\",\"name\":\"name\",\"type\":\"string\"}],\"name\":\"ParticipantRegistered\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"processor\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"ProcessingCompleted\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"lab\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"bool\",\"name\":\"passed\",\"type\":\"bool\"},{\"indexed\":false,\"internalType\":\"bytes32\",\"name\":\"reportHash\",\"type\":\"bytes32\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"QualityVerified\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"previousAdminRole\",\"type\":\"bytes32\"},{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"newAdminRole\",\"type\":\"bytes32\"}],\"name\":\"RoleAdminChanged\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"sender\",\"type\":\"address\"}],\"name\":\"RoleGranted\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"sender\",\"type\":\"address\"}],\"name\":\"RoleRevoked\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"from\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"pendingTo\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"enum HoneyChain.SupplyChainStage\",\"name\":\"pendingStage\",\"type\":\"uint8\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"TransferInitiated\",\"type\":\"event\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"from\",\"type\":\"address\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"pendingTo\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"}],\"name\":\"TransferRejected\",\"type\":\"event\"},{\"inputs\":[],\"name\":\"BEEKEEPER_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"DEFAULT_ADMIN_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"DISTRIBUTOR_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"LAB_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"PROCESSOR_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"RETAILER_ROLE\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"acceptTransfer\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"bytes32\",\"name\":\"billHash\",\"type\":\"bytes32\"}],\"name\":\"completeRetailSale\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"parentMetadataHash\",\"type\":\"bytes32\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"}],\"name\":\"computeJarLeaf\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"pure\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"internalType\":\"bytes32[]\",\"name\":\"merkleProof\",\"type\":\"bytes32[]\"}],\"name\":\"consumeJarSeal\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"\",\"type\":\"string\"}],\"name\":\"consumedJars\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"\",\"type\":\"string\"}],\"name\":\"consumerSales\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"billHash\",\"type\":\"bytes32\"},{\"internalType\":\"uint256\",\"name\":\"saleTimestamp\",\"type\":\"uint256\"},{\"internalType\":\"bool\",\"name\":\"isSold\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"bytes32\",\"name\":\"metadataHash\",\"type\":\"bytes32\"},{\"internalType\":\"uint256\",\"name\":\"quantity\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"harvestTimestamp\",\"type\":\"uint256\"}],\"name\":\"createBatch\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"doesBatchExist\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"getAllBatchIds\",\"outputs\":[{\"internalType\":\"string[]\",\"name\":\"\",\"type\":\"string[]\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"getBatch\",\"outputs\":[{\"internalType\":\"string\",\"name\":\"_batchId\",\"type\":\"string\"},{\"internalType\":\"address\",\"name\":\"beekeeper\",\"type\":\"address\"},{\"internalType\":\"uint256\",\"name\":\"quantity\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"harvestTimestamp\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"metadataHash\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"currentOwner\",\"type\":\"address\"},{\"internalType\":\"enum HoneyChain.BatchStatus\",\"name\":\"status\",\"type\":\"uint8\"},{\"internalType\":\"bytes32\",\"name\":\"qualityReportHash\",\"type\":\"bytes32\"},{\"internalType\":\"bool\",\"name\":\"qualityPassed\",\"type\":\"bool\"},{\"internalType\":\"uint256\",\"name\":\"createdAt\",\"type\":\"uint256\"},{\"internalType\":\"address\",\"name\":\"pendingOwner\",\"type\":\"address\"},{\"internalType\":\"bool\",\"name\":\"isTransferPending\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"getBatchHistory\",\"outputs\":[{\"components\":[{\"internalType\":\"enum HoneyChain.SupplyChainStage\",\"name\":\"stage\",\"type\":\"uint8\"},{\"internalType\":\"address\",\"name\":\"actor\",\"type\":\"address\"},{\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"dataHash\",\"type\":\"bytes32\"}],\"internalType\":\"struct HoneyChain.SupplyChainEvent[]\",\"name\":\"\",\"type\":\"tuple[]\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"getHiveDataHistory\",\"outputs\":[{\"components\":[{\"internalType\":\"uint256\",\"name\":\"temperature\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"humidity\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"weight\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"timestamp\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"dataHash\",\"type\":\"bytes32\"}],\"internalType\":\"struct HoneyChain.HiveDataRecord[]\",\"name\":\"\",\"type\":\"tuple[]\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"getPackagingInfo\",\"outputs\":[{\"internalType\":\"uint256\",\"name\":\"totalUnits\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"merkleRoot\",\"type\":\"bytes32\"},{\"internalType\":\"bytes32\",\"name\":\"packagingDataHash\",\"type\":\"bytes32\"},{\"internalType\":\"uint256\",\"name\":\"packagingTimestamp\",\"type\":\"uint256\"},{\"internalType\":\"address\",\"name\":\"processor\",\"type\":\"address\"},{\"internalType\":\"bool\",\"name\":\"isPackaged\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"address\",\"name\":\"participant\",\"type\":\"address\"}],\"name\":\"getParticipantRole\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"isAdmin\",\"type\":\"bool\"},{\"internalType\":\"bool\",\"name\":\"isBeekeeper\",\"type\":\"bool\"},{\"internalType\":\"bool\",\"name\":\"isProcessor\",\"type\":\"bool\"},{\"internalType\":\"bool\",\"name\":\"isLab\",\"type\":\"bool\"},{\"internalType\":\"bool\",\"name\":\"isDistributor\",\"type\":\"bool\"},{\"internalType\":\"bool\",\"name\":\"isRetailer\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"}],\"name\":\"getRoleAdmin\",\"outputs\":[{\"internalType\":\"bytes32\",\"name\":\"\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"}],\"name\":\"grantRole\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"}],\"name\":\"hasRole\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"address\",\"name\":\"newOwner\",\"type\":\"address\"},{\"internalType\":\"enum HoneyChain.SupplyChainStage\",\"name\":\"stage\",\"type\":\"uint8\"}],\"name\":\"initiateTransfer\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"}],\"name\":\"isJarConsumed\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"\",\"type\":\"string\"}],\"name\":\"packagingRecords\",\"outputs\":[{\"internalType\":\"uint256\",\"name\":\"totalUnits\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"merkleRoot\",\"type\":\"bytes32\"},{\"internalType\":\"bytes32\",\"name\":\"packagingDataHash\",\"type\":\"bytes32\"},{\"internalType\":\"uint256\",\"name\":\"packagingTimestamp\",\"type\":\"uint256\"},{\"internalType\":\"address\",\"name\":\"processor\",\"type\":\"address\"},{\"internalType\":\"bool\",\"name\":\"isPackaged\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"address\",\"name\":\"\",\"type\":\"address\"}],\"name\":\"participantNames\",\"outputs\":[{\"internalType\":\"string\",\"name\":\"\",\"type\":\"string\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"uint256\",\"name\":\"temperature\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"humidity\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"weight\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"dataHash\",\"type\":\"bytes32\"}],\"name\":\"recordHiveData\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"uint256\",\"name\":\"totalUnits\",\"type\":\"uint256\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"internalType\":\"bytes32\",\"name\":\"merkleRoot\",\"type\":\"bytes32\"},{\"internalType\":\"bytes32\",\"name\":\"packagingDataHash\",\"type\":\"bytes32\"}],\"name\":\"recordPackaging\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"address\",\"name\":\"participant\",\"type\":\"address\"},{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"internalType\":\"string\",\"name\":\"name\",\"type\":\"string\"}],\"name\":\"registerParticipant\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"}],\"name\":\"rejectTransfer\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"address\",\"name\":\"participant\",\"type\":\"address\"},{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"}],\"name\":\"removeParticipant\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"callerConfirmation\",\"type\":\"address\"}],\"name\":\"renounceRole\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes32\",\"name\":\"role\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"account\",\"type\":\"address\"}],\"name\":\"revokeRole\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"bytes32\",\"name\":\"reportHash\",\"type\":\"bytes32\"},{\"internalType\":\"bool\",\"name\":\"passed\",\"type\":\"bool\"}],\"name\":\"submitQualityTest\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"bytes4\",\"name\":\"interfaceId\",\"type\":\"bytes4\"}],\"name\":\"supportsInterface\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[],\"name\":\"totalBatches\",\"outputs\":[{\"internalType\":\"uint256\",\"name\":\"\",\"type\":\"uint256\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"bytes32\",\"name\":\"currentHash\",\"type\":\"bytes32\"}],\"name\":\"verifyBatch\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"verified\",\"type\":\"bool\"},{\"internalType\":\"bytes32\",\"name\":\"onChainHash\",\"type\":\"bytes32\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"bytes32\",\"name\":\"leafHash\",\"type\":\"bytes32\"},{\"internalType\":\"bytes32[]\",\"name\":\"merkleProof\",\"type\":\"bytes32[]\"}],\"name\":\"verifyJarLeaf\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"isValid\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"string\",\"name\":\"batchId\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"jarSerial\",\"type\":\"string\"},{\"internalType\":\"uint256\",\"name\":\"unitWeightGrams\",\"type\":\"uint256\"},{\"internalType\":\"bytes32[]\",\"name\":\"merkleProof\",\"type\":\"bytes32[]\"}],\"name\":\"verifyJarUnit\",\"outputs\":[{\"internalType\":\"bool\",\"name\":\"isValid\",\"type\":\"bool\"}],\"stateMutability\":\"view\",\"type\":\"function\"}]");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/contractAddress.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = {
    "HoneyChain": "0x5FbDB2315678afecb367f032d93F642f64180aa3"
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/contracts.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BATCH_STATUS_MAP",
    ()=>BATCH_STATUS_MAP,
    "CONTRACT_ADDRESS",
    ()=>CONTRACT_ADDRESS,
    "HONEY_CHAIN_ABI",
    ()=>HONEY_CHAIN_ABI,
    "NETWORK_CONFIG",
    ()=>NETWORK_CONFIG,
    "SUPPLY_CHAIN_ICONS",
    ()=>SUPPLY_CHAIN_ICONS,
    "SUPPLY_CHAIN_STAGE_MAP",
    ()=>SUPPLY_CHAIN_STAGE_MAP
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contractABI$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/contractABI.json.[json].cjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contractAddress$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/contractAddress.json.[json].cjs [app-client] (ecmascript)");
;
;
const HONEY_CHAIN_ABI = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contractABI$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"];
const CONTRACT_ADDRESS = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_CONTRACT_ADDRESS || __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contractAddress$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].HoneyChain;
const NETWORK_CONFIG = {
    chainId: parseInt(("TURBOPACK compile-time value", "11155111") || "11155111"),
    chainIdHex: `0x${parseInt(("TURBOPACK compile-time value", "11155111") || "11155111").toString(16)}`,
    networkName: "Sepolia",
    rpcUrl: ("TURBOPACK compile-time value", "https://eth-sepolia.g.alchemy.com/v2/alch_NjOgwXx5A-WCqKXRTXSfP") || "https://rpc2.sepolia.org",
    currencySymbol: "ETH",
    blockExplorerUrl: ""
};
const BATCH_STATUS_MAP = {
    0: "Created",
    1: "Harvested",
    2: "Processing",
    3: "Quality Tested",
    4: "Distributed",
    5: "Retail",
    6: "Completed"
};
const SUPPLY_CHAIN_STAGE_MAP = {
    0: "Harvest",
    1: "Collection",
    2: "Processing",
    3: "Lab Testing",
    4: "Distribution",
    5: "Retail"
};
const SUPPLY_CHAIN_ICONS = {
    0: "🐝",
    1: "📦",
    2: "🏭",
    3: "🧪",
    4: "🚚",
    5: "🏪"
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/i18n.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LANGUAGE_METADATA",
    ()=>LANGUAGE_METADATA,
    "SUPPORTED_LANGUAGES",
    ()=>SUPPORTED_LANGUAGES,
    "translations",
    ()=>translations
]);
const SUPPORTED_LANGUAGES = [
    "en",
    "hi"
];
const LANGUAGE_METADATA = {
    en: {
        code: "en",
        name: "English",
        nativeName: "English"
    },
    hi: {
        code: "hi",
        name: "Hindi",
        nativeName: "हिन्दी"
    }
};
const translations = {
    en: {
        /* ── v2 global ── */ "app.name": "HoneyChain",
        "app.tagline": "Every bottle's full truth",
        "action.retry": "Try again",
        "action.next": "Next",
        "action.back": "Back",
        "action.done": "Done",
        "action.details": "Details",
        "jar.warn.title": "Code scanned multiple times",
        "jar.warn.body": "This jar code has been scanned {count} times. {reason}",
        "offline.cached": "Offline — showing the last saved result for this jar",
        "offline.never": "No internet, and this jar was never checked on this phone. Find signal and re-scan.",
        "action.close": "Close",
        "state.loading": "One moment…",
        "state.empty": "Nothing here yet",
        "error.network": "No internet connection",
        "lang.toggle": "EN | हि",
        /* ── v2 landing ── */ "land.title": "The whole truth of honey, in one scan",
        "land.sub": "Hive to bottle — every step recorded",
        "land.tile.verify": "Real or fake?",
        "land.tile.verifySub": "Scan the code",
        "land.tile.beekeeper": "Beekeeper",
        "land.tile.beekeeperSub": "See your hives",
        "land.tile.ai": "Advice",
        "land.tile.aiSub": "Weather and disease guidance",
        "land.cta.scan": "Scan a code",
        "land.badge": "KVIC Honey Mission • Blockchain Verified",
        "land.demo": "Try the demo",
        "land.marketplace": "Marketplace",
        "land.viewPassport": "View Consumer Passport",
        "land.traceBoard": "Trace Board",
        "land.login": "Log in",
        "land.register": "Get started",
        "trust.blockchain": "Blockchain secured",
        "trust.iot": "IoT monitored",
        "trust.ai": "AI insights",
        "trust.qr": "QR verified",
        /* ── v2 beekeeper home ── */ "bk.greeting": "Namaste",
        "bk.node": "KVIC Smart Apiary Node",
        "bk.harvest.cta": "Harvest Honey",
        "bk.harvest.ready": "Harvest window open",
        "bk.harvest.readySub": "Hive {hive} is at {kg} kg — the honey is ripe.",
        "bk.alert.title": "Check this hive",
        "bk.alert.sub": "Hive {hive} is at {temp}°C. Check ventilation.",
        "bk.allGood": "All {n} colonies are healthy.",
        "bk.vitals": "Your apiary",
        "bk.hives.title": "Your hives",
        "bk.hives.sub": "Tap a hive for live readings",
        "bk.batches.title": "Recent batches",
        "bk.batches.sub": "On their way to the shop",
        "bk.advice.title": "Advice for you",
        "bk.advice.body": "Weather is good for honey flow. Check the bottom board weekly for mites.",
        "bk.manage": "Manage",
        "bk.viewAll": "See all",
        "bk.sensors": "Sensors",
        "bk.askAi": "Ask AI",
        "bk.temp": "Temp",
        "bk.humidity": "Humidity",
        "bk.online": "All online",
        /* ── v2 tabs + beekeeper desktop sidebar ── */ "tab.home": "Home",
        "tab.hives": "Hives",
        "tab.scan": "Scan",
        "tab.iot": "Sensors",
        "tab.ai": "Advice",
        "tab.batches": "Batches",
        "tab.profile": "Profile",
        "wallet.connect": "Connect Wallet",
        "wallet.connecting": "Connecting...",
        "wallet.connected": "Connected",
        "wallet.disconnect": "Disconnect",
        "wallet.switchNetwork": "Switch Network",
        "wallet.wrongNetwork": "Wrong Network",
        "wallet.copyAddress": "Copy Address",
        "wallet.copied": "Copied!",
        "wallet.modalTitle": "Web3 Wallet Assistant",
        "wallet.notInstalledTitle": "MetaMask Extension Not Found",
        "wallet.notInstalledDesc": "To access HoneyChain's blockchain verification, you need a Web3 wallet extension like MetaMask.",
        "wallet.step1Title": "1. Install MetaMask",
        "wallet.step1Desc": "Download and install the free browser extension.",
        "wallet.step2Title": "2. Create or Import Wallet",
        "wallet.step2Desc": "Open the extension, create a password, and safely write down your 12-word recovery phrase.",
        "wallet.step3Title": "3. Connect to HoneyChain",
        "wallet.step3Desc": "Return to this window and click 'Connect' to link your identity.",
        "wallet.downloadBtn": "Download MetaMask (Free)",
        "wallet.checkAgain": "I've Installed It / Check Again",
        "wallet.connectingTitle": "Connecting to MetaMask...",
        "wallet.checkExtensionHint": "Please look at your browser toolbar (top-right). Click the MetaMask fox 🦊 or puzzle 🧩 icon to approve the connection.",
        "wallet.unlockHint": "If MetaMask is locked, enter your password to unlock first.",
        "wallet.takingLong": "Taking longer than usual?",
        "wallet.cancel": "Cancel",
        "wallet.retry": "Try Again",
        "wallet.pendingTitle": "Approval Request Already Waiting",
        "wallet.pendingHint": "MetaMask already has a connection request waiting. Click the MetaMask icon in your browser toolbar to approve or reject it.",
        "wallet.rejectedTitle": "Connection Cancelled",
        "wallet.rejectedHint": "You cancelled the connection request in MetaMask. Whenever you are ready, click below to try again.",
        "wallet.generalErrorTitle": "Connection Problem",
        "wallet.network": "Network",
        /* ── navigation items ── */ "nav.home": "Home",
        "nav.hives": "My Hives",
        "nav.harvest": "Harvest Honey",
        "nav.batches": "Harvested Batches",
        "nav.iot": "Sensor Data",
        "nav.ai": "AI Advisor",
        "nav.doctor": "Bee Doctor",
        "nav.scan": "Scan QR",
        "nav.settings": "Settings & Language",
        "nav.overview": "Overview",
        "nav.clusters": "Clusters",
        "nav.beekeepers": "Beekeepers",
        "nav.allBatches": "All Batches",
        "nav.analytics": "Analytics",
        "nav.incomingRaw": "Incoming Raw Honey",
        "nav.processingQueue": "Processing Queue",
        "nav.processedBatches": "Processed Batches",
        "nav.pendingTests": "Pending Tests",
        "nav.testResults": "Test Results",
        "nav.certificates": "Certificates",
        "nav.incomingShipments": "Incoming Shipments",
        "nav.warehouseStock": "Warehouse Stock",
        "nav.inTransit": "In Transit",
        "nav.dispatchHistory": "Dispatch History",
        "nav.purchases": "Incoming Purchases",
        "nav.warehouseInventory": "Warehouse Inventory",
        "nav.transfers": "Retailer Transfers",
        "nav.receivedShipments": "Incoming Shipments",
        "nav.storeInventory": "Store Inventory",
        "nav.soldProducts": "Sold Products",
        /* ── profile & settings ── */ "profile.title": "Account & Settings",
        "profile.sub": "Manage your account language, voice advisory, and blockchain credentials",
        "profile.role": "Account Role",
        "profile.kvicCluster": "KVIC Apiary Cluster",
        "profile.kvicActiveNode": "Sonipat Apiary Node #04 (Active)",
        "profile.details": "Account Details",
        "profile.email": "Email Address",
        "profile.phone": "Mobile Number (SMS / WhatsApp Alerts)",
        "profile.phonePlaceholder": "+91 98765 43210",
        "profile.edit": "Edit Details",
        "profile.save": "Save Changes",
        "profile.cancel": "Cancel",
        "profile.saved": "Profile updated successfully",
        "profile.lang.title": "Language Settings",
        "profile.lang.desc": "Choose your primary language for the portal, voice advice, and IoT alerts.",
        "profile.lang.hiTitle": "Hindi",
        "profile.lang.hiDesc": "Recommended for KVIC rural beekeepers. Complete Hindi audio & AI advisory.",
        "profile.lang.enTitle": "English",
        "profile.lang.enDesc": "Standard English interface for laboratories, processors and export tracking.",
        "profile.lang.activeBadge": "Active Language",
        "profile.lang.saveBtn": "Set as Default Language",
        "profile.voice.title": "Hands-Free Voice Advisory",
        "profile.voice.desc": "Audio assistance for field inspections when gloves are worn or hands are busy.",
        "profile.voice.testBtn": "Test Voice Output",
        "profile.voice.testing": "Speaking...",
        "profile.voice.sampleText": "Namaste. Your hive telemetry is normal. All colonies are healthy.",
        "profile.voice.speed": "Speech Speed",
        "profile.voice.normal": "Normal (1.0x)",
        "profile.voice.slow": "Clear & Slower (0.85x)",
        "profile.web3.title": "Web3 & Blockchain Identity",
        "profile.web3.desc": "Cryptographic signature identity for on-chain honey batch minting and verification.",
        /* ── v2 landing (desktop nav) ── */ "land.nav.verify": "Verify",
        "land.nav.marketplace": "Marketplace",
        "land.nav.advice": "Advice",
        "land.nav.login": "Log in",
        "land.nav.register": "Get started",
        "land.cta.manual": "No camera? Type the batch ID",
        "land.foot.rights": "Blockchain honey traceability for the KVIC Honey Mission",
        /* ── v2 scanner ── */ "scan.badge": "KVIC HONEY MISSION · BLOCKCHAIN VERIFICATION",
        "scan.title": "Scan Honey Jar QR Code",
        "scan.subtitle": "Verify authenticity, hive origin, test reports, and supply chain journey.",
        "scan.tab.camera": "Live Camera",
        "scan.tab.upload": "Upload Image",
        "scan.tab.manual": "Batch ID",
        "scan.cameraReady": "Camera Ready",
        "scan.cameraReadySub": "Position the QR code inside the frame to scan automatically",
        "scan.startCamera": "Start Live Camera",
        "scan.stopCamera": "Stop Camera",
        "scan.flipCamera": "Flip Camera",
        "scan.scanningActive": "Scanning... Hold steady over QR code",
        "scan.uploadPrompt": "Upload Honey Jar QR Code",
        "scan.uploadSub": "Drag & drop jar label photo or click to browse",
        "scan.uploadFormats": "Supports JPG, PNG, WEBP up to 10MB",
        "scan.uploadBrowse": "Select Image",
        "scan.manualTitle": "Enter Batch Identifier",
        "scan.manualDesc": "Find the batch number printed beneath the QR code or on the jar label.",
        "scan.demoBatches": "Or test with verified sample batches:",
        "scan.demo1": "Mustard Honey · Sonipat (Verified 96%)",
        "scan.demo2": "Acacia Honey · Kashmir (Lab Tested)",
        "scan.demo3": "Sundarbans Wild Honey (100% Pure)",
        "scan.guide.title": "How Verification Works",
        "scan.guide.step1.title": "100% On-Chain Seal",
        "scan.guide.step1.desc": "Every harvest batch hash is permanently minted on public blockchain ledger.",
        "scan.guide.step2.title": "Lab Purity Certified",
        "scan.guide.step2.desc": "Tested for moisture (<20%), sucrose, and zero C4 sugar adulteration.",
        "scan.guide.step3.title": "Apiary to Table",
        "scan.guide.step3.desc": "Trace the exact beekeeper cluster, extraction date, and journey stages.",
        "scan.guide.locationTitle": "Where is the QR code located?",
        "scan.guide.locationDesc": "Look for the HoneyChain QR badge on the jar lid, side sticker, or invoice receipt.",
        "scan.hint": "Bring the code into the frame",
        "scan.manual": "Type the code",
        "scan.manualPlaceholder": "Enter batch ID (e.g. HC-2026-963790)",
        "scan.manualSubmit": "Search",
        "scan.notFound": "This code is not in our records",
        "scan.notFoundSub": "Check the code again or ask the seller",
        "scan.cameraDenied": "Camera access was denied or dismissed. Please enable camera access in your browser settings, or enter the batch ID manually below.",
        "scan.cameraNotFound": "No camera detected on this device. You can enter the batch ID manually below or upload an image.",
        "scan.cameraInUse": "Camera is currently in use by another application. Please close other apps and try again.",
        "scan.cameraError": "Could not start the camera. Please check camera permissions or enter the batch ID manually.",
        "scan.cameraRetry": "Try camera again",
        /* ── v2 verdict ── */ "verdict.ok.title": "Genuine honey ✓",
        "verdict.ok.speak": "This honey is genuine. Full details are below.",
        "verdict.trust": "Trust",
        "verdict.trustScore": "{n}/100 points",
        "verdict.mode.onchain": "Verified on blockchain",
        "verdict.mode.dbhash": "Verified against records",
        "verdict.producer": "Beekeeper",
        "verdict.origin": "Village / area",
        "verdict.harvest": "Harvest date",
        "verdict.weight": "Weight",
        "verdict.flower": "Flower source",
        "verdict.lab.pass": "Lab test passed ✓",
        "verdict.lab.moisture": "Moisture",
        "verdict.lab.sugar": "Sugar adulteration",
        "verdict.journey.title": "This honey's journey",
        "verdict.journey.step.harvest": "Harvested from hive",
        "verdict.journey.step.process": "Cleaned at factory",
        "verdict.journey.step.lab": "Tested in lab",
        "verdict.journey.step.distribution": "Sent by truck",
        "verdict.journey.step.retail": "Reached the shop",
        "verdict.tx": "Blockchain receipt",
        /* ── v2 danger ── */ "danger.tamper.title": "Tamper danger",
        "danger.tamper.body": "This honey is not genuine. Records were altered. Do not buy or consume it.",
        "danger.tamper.speak": "Warning. This honey is not genuine. The records were tampered with. Please do not buy or consume it.",
        "danger.recall.title": "Recalled",
        "danger.recall.body": "Authorities have recalled this batch. Reason: {reason}.",
        "danger.recall.speak": "Warning. Authorities have recalled this honey. Please do not use it.",
        "danger.original": "Original record",
        "danger.current": "Altered record",
        "danger.ack": "Understood, close",
        /* ── v2 pending ── */ "verdict.pending.title": "Test in progress",
        "verdict.pending.body": "Waiting for the lab report. Check again in a few days.",
        "verdict.unverified.title": "Could not confirm",
        "verdict.unverified.body": "Could not reach the server. Check your internet and try again.",
        /* ── legacy (existing pages) ── */ appName: "HoneyChain",
        tagline: "Blockchain Honey Traceability & Smart Beekeeping",
        kvicTitle: "KVIC Honey Mission (Meethi Kranti)",
        language: "Language",
        english: "English",
        hindi: "हिंदी (Hindi)",
        logout: "Log Out",
        iotActive: "IoT Active",
        iotSimulated: "Simulated Telemetry",
        verified: "Verified",
        liveTelemetry: "Live Telemetry",
        listenAudio: "Listen Audio Summary",
        speaking: "Playing Audio...",
        stopAudio: "Stop Audio",
        navOverview: "Overview",
        navMyHives: "My Hives",
        navCreateBatch: "Create Batch",
        navMyBatches: "My Batches",
        navIotMonitor: "IoT Monitor",
        navAiInsights: "AI Insights",
        navProcessingVan: "🚚 Mobile Processing Van",
        navFloraCalendar: "🌸 Flora & Migration",
        navBeeDoctor: "🩺 Bee Doctor (Diseases)",
        navFairPricing: "💰 Mandi & Fair Price",
        navKvicSchemes: "🏛️ KVIC Schemes & Subsidies",
        navQrLabels: "🏷️ Print QR Jar Labels",
        navAllBatches: "All Batches",
        navClusters: "Clusters",
        navBeekeepers: "Beekeepers",
        navAnalytics: "Analytics",
        dashboardTitle: "Beekeeper Portal",
        welcomeBeekeeper: "Welcome back, Beekeeper! Monitor your apiary, book mobile processing, and track batches.",
        totalHives: "Total Hives",
        activeBatches: "Active Batches",
        honeyProduced: "Honey Produced",
        avgHiveHealth: "Avg Hive Health",
        quickActions: "Rural Empowerment Quick Actions",
        bookMobileVan: "Book Mobile Processing Van",
        bookMobileVanSub: "On-site 300kg/day filtration & moisture testing by KVIC van at your doorstep",
        checkFloraCalendar: "Flora Bloom Calendar",
        checkFloraCalendarSub: "Check current bloom in Haryana/UP/Bihar & plan box migration",
        openBeeDoctor: "Bee Doctor & Diagnosis",
        openBeeDoctorSub: "Visual symptoms and organic remedies for Varroa, Wax Moth & diseases",
        calcFairPrice: "Fair Price Calculator",
        calcFairPriceSub: "Compare Mandi vs KVIC rate & calculate your extra profit",
        applyKvicSchemes: "KVIC Schemes & Subsidies",
        applyKvicSchemesSub: "10-Box Honey Mission distribution & PMEGP 35% subsidy",
        printStickers: "Print Bottle QR Stickers",
        printStickersSub: "Generate physical labels for selling at local haats & melas",
        audioSummary: "Welcome to HoneyChain Beekeeper Portal. You have 24 hives active in Sonipat cluster. Average hive health is 91 percent, which is excellent."
    },
    hi: {
        /* ── v2 global ── */ "app.name": "हनीचेन",
        "app.tagline": "हर बोतल का पूरा सच",
        "action.retry": "फिर से कोशिश करें",
        "action.next": "आगे",
        "action.back": "पीछे",
        "action.done": "हो गया",
        "action.details": "विवरण",
        "jar.warn.title": "यह कोड कई बार स्कैन हुआ है",
        "jar.warn.body": "यह जार कोड {count} बार स्कैन किया गया है। {reason}",
        "offline.cached": "ऑफ़लाइन — इस जार का पिछला सहेजा हुआ रिज़ल्ट दिखा रहे हैं",
        "offline.never": "इंटरनेट नहीं है और यह जार इस फ़ोन पर पहले जाँचा नहीं गया। नेटवर्क मिलने पर दोबारा स्कैन करें।",
        "action.close": "बंद करें",
        "state.loading": "एक पल…",
        "state.empty": "अभी कुछ नहीं है",
        "error.network": "इंटरनेट नहीं मिल रहा",
        "lang.toggle": "हि | EN",
        /* ── v2 landing ── */ "land.title": "शहद का पूरा सच, एक स्कैन में",
        "land.sub": "छत्ते से बोतल तक — हर कदम दर्ज",
        "land.tile.verify": "असली या नकली?",
        "land.tile.verifySub": "कोड स्कैन करें",
        "land.tile.beekeeper": "मधुमक्खी पालक",
        "land.tile.beekeeperSub": "अपने छत्ते देखें",
        "land.tile.ai": "सलाह",
        "land.tile.aiSub": "मौसम और बीमारी की जानकारी",
        "land.cta.scan": "कोड स्कैन करें",
        "land.badge": "KVIC हनी मिशन • ब्लॉकचेन प्रमाणित",
        "land.demo": "डेमो देखें",
        "land.marketplace": "बाज़ार",
        "land.viewPassport": "उपभोक्ता पासपोर्ट देखें",
        "land.traceBoard": "ट्रेस बोर्ड",
        "land.login": "लॉग इन",
        "land.register": "शुरू करें",
        "trust.blockchain": "ब्लॉकचेन सुरक्षित",
        "trust.iot": "IoT निगरानी",
        "trust.ai": "एआई अनुमान",
        "trust.qr": "क्यूआर जाँच",
        /* ── v2 beekeeper home ── */ "bk.greeting": "नमस्ते",
        "bk.node": "KVIC स्मार्ट एपियरी",
        "bk.harvest.cta": "निकासी दर्ज करें",
        "bk.harvest.ready": "निकासी का समय आ गया",
        "bk.harvest.readySub": "छत्ता {hive} अब {kg} किलो है — शहद पक गया है।",
        "bk.alert.title": "इस छत्ते को देखें",
        "bk.alert.sub": "छत्ता {hive} अब {temp}°C है। हवा का रास्ता जाँचें।",
        "bk.allGood": "आपके सभी {n} छत्ते स्वस्थ हैं।",
        "bk.vitals": "आपका एपियरी",
        "bk.hives.title": "आपके छत्ते",
        "bk.hives.sub": "लाइव रीडिंग के लिए छत्ते पर टैप करें",
        "bk.batches.title": "हाल के बैच",
        "bk.batches.sub": "दुकान की ओर जा रहे हैं",
        "bk.advice.title": "आपके लिए सलाह",
        "bk.advice.body": "मौसम शहद के लिए अच्छा है। हर हफ्ते नीचे की पट्टी पर माइट जाँचें।",
        "bk.manage": "प्रबंधन",
        "bk.viewAll": "सभी देखें",
        "bk.sensors": "सेंसर",
        "bk.askAi": "एआई से पूछें",
        "bk.temp": "ताप",
        "bk.humidity": "नमी",
        "bk.online": "सभी सक्रिय",
        /* ── v2 tabs + beekeeper desktop sidebar ── */ "tab.home": "होम",
        "tab.hives": "छत्ते",
        "tab.scan": "स्कैन",
        "tab.iot": "सेंसर",
        "tab.ai": "सलाह",
        "tab.batches": "बैच",
        "tab.profile": "प्रोफ़ाइल",
        "wallet.connect": "वॉलेट जोड़ें",
        "wallet.connecting": "कनेक्ट हो रहा है...",
        "wallet.connected": "वॉलेट जुड़ा हुआ है",
        "wallet.disconnect": "डिस्कनेक्ट करें",
        "wallet.switchNetwork": "नेटवर्क बदलें",
        "wallet.wrongNetwork": "गलत नेटवर्क",
        "wallet.copyAddress": "पता कॉपी करें",
        "wallet.copied": "कॉपी हो गया!",
        "wallet.modalTitle": "वेब3 वॉलेट सहायक",
        "wallet.notInstalledTitle": "मेटामास्क एक्सटेंशन नहीं मिला",
        "wallet.notInstalledDesc": "हनी-चेन के ब्लॉकचेन सत्यापन और रिकॉर्ड के लिए आपको ब्राउज़र में मेटामास्क (MetaMask) एक्सटेंशन की आवश्यकता है।",
        "wallet.step1Title": "1. मेटामास्क इंस्टॉल करें",
        "wallet.step1Desc": "अपने ब्राउज़र (Chrome/Brave/Edge) में मुफ्त एक्सटेंशन डाउनलोड करें।",
        "wallet.step2Title": "2. नया वॉलेट बनाएं",
        "wallet.step2Desc": "एक्सटेंशन खोलें, पासवर्ड सेट करें और अपनी 12-शब्दों की रिकवरी की को सुरक्षित लिख लें।",
        "wallet.step3Title": "3. हनी-चेन से जोड़ें",
        "wallet.step3Desc": "वापस यहाँ आकर 'वॉलेट जोड़ें' पर क्लिक करें।",
        "wallet.downloadBtn": "मेटामास्क डाउनलोड करें (मुफ्त)",
        "wallet.checkAgain": "मैंने इंस्टॉल कर लिया / दोबारा जांचें",
        "wallet.connectingTitle": "मेटामास्क से जुड़ रहा है...",
        "wallet.checkExtensionHint": "कृपया अपने ब्राउज़र के ऊपरी-दाएं कोने (टूलबार) में मेटामास्क लोमड़ी (🦊) या पहेली (🧩) आइकन पर क्लिक करके अनुमति दें।",
        "wallet.unlockHint": "अगर मेटामास्क लॉक है, तो पहले अपना पासवर्ड डालकर अनलॉक करें।",
        "wallet.takingLong": "ज्यादा समय लग रहा है?",
        "wallet.cancel": "रद्द करें",
        "wallet.retry": "दोबारा कोशिश करें",
        "wallet.pendingTitle": "अनुरोध पहले से खुला है",
        "wallet.pendingHint": "मेटामास्क में कनेक्शन अनुरोध पहले से पेंडिंग है। ब्राउज़र टूलबार में मेटामास्क आइकन खोलकर मंज़ूरी दें।",
        "wallet.rejectedTitle": "कनेक्शन रद्द कर दिया गया",
        "wallet.rejectedHint": "आपने मेटामास्क में अनुरोध अस्वीकार कर दिया। तैयार होने पर नीचे क्लिक करें।",
        "wallet.generalErrorTitle": "कनेक्शन में समस्या आई",
        "wallet.network": "नेटवर्क",
        /* ── navigation items ── */ "nav.home": "होम",
        "nav.hives": "मेरे बक्से",
        "nav.harvest": "शहद निकालें",
        "nav.batches": "निकाले गए बैच",
        "nav.iot": "सेंसर डेटा",
        "nav.ai": "एआई सलाहकार",
        "nav.doctor": "मधुमक्खी डॉक्टर",
        "nav.scan": "स्कैन",
        "nav.settings": "सेटिंग्स व भाषा",
        "nav.overview": "अवलोकन",
        "nav.clusters": "क्लस्टर्स",
        "nav.beekeepers": "पालक सूची",
        "nav.allBatches": "सभी बैच",
        "nav.analytics": "आंकड़े व रिपोर्ट",
        "nav.incomingRaw": "कच्चा शहद प्राप्त",
        "nav.processingQueue": "प्रोसेसिंग कतार",
        "nav.processedBatches": "तैयार शहद बैच",
        "nav.pendingTests": "लंबित जांच",
        "nav.testResults": "जांच रिपोर्ट",
        "nav.certificates": "प्रमाणपत्र",
        "nav.incomingShipments": "प्राप्त शिपमेंट्स",
        "nav.warehouseStock": "गोदाम स्टॉक",
        "nav.inTransit": "रास्ते में (ट्रांजिट)",
        "nav.dispatchHistory": "भेजे गए ऑर्डर",
        "nav.purchases": "खरीद सूची",
        "nav.warehouseInventory": "गोदाम इन्वेंटरी",
        "nav.transfers": "रिटेलर ट्रांसफर",
        "nav.receivedShipments": "प्राप्त माल",
        "nav.storeInventory": "दुकान इन्वेंटरी",
        "nav.soldProducts": "बिक्री रिकॉर्ड",
        /* ── profile & settings ── */ "profile.title": "खाता एवं सेटिंग्स",
        "profile.sub": "अपनी खाता भाषा, आवाज़ मार्गदर्शन, और ब्लॉकचेन पहचान प्रबंधित करें",
        "profile.role": "खाता भूमिका",
        "profile.kvicCluster": "KVIC मधुमक्खी क्लस्टर",
        "profile.kvicActiveNode": "सोनीपत एपियरी नोड #04 (सक्रिय)",
        "profile.details": "खाता विवरण",
        "profile.email": "ईमेल पता",
        "profile.phone": "मोबाइल नंबर (SMS / WhatsApp अलर्ट)",
        "profile.phonePlaceholder": "+91 98765 43210",
        "profile.edit": "विवरण बदलें",
        "profile.save": "सुरक्षित करें",
        "profile.cancel": "रद्द करें",
        "profile.saved": "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई",
        "profile.lang.title": "भाषा सेटिंग्स",
        "profile.lang.desc": "पोर्टल, वॉइस डॉक्टर सलाह और अलर्ट के लिए अपनी पसंदीदा भाषा चुनें।",
        "profile.lang.hiTitle": "हिन्दी",
        "profile.lang.hiDesc": "KVIC ग्रामीण मधुमक्खी पालकों हेतु संस्तुत। संपूर्ण हिन्दी आवाज़ व एआई सलाह।",
        "profile.lang.enTitle": "English",
        "profile.lang.enDesc": "लैब, प्रोसेसर्स और एक्सपोर्ट ट्रैकिंग के लिए अंग्रेजी इंटरफ़ेस।",
        "profile.lang.activeBadge": "सक्रिय भाषा",
        "profile.lang.saveBtn": "डिफ़ॉल्ट भाषा सेट करें",
        "profile.voice.title": "हैंड्स-फ्री वॉइस एडवाइज़री",
        "profile.voice.desc": "खेत में ग्लव्स पहने होने या काम में व्यस्त होने पर बोलकर जानकारी देने की सुविधा।",
        "profile.voice.testBtn": "आवाज़ चलाकर देखें",
        "profile.voice.testing": "बोल रहा है...",
        "profile.voice.sampleText": "नमस्ते! आपके बक्से का तापमान और स्वास्थ्य उत्तम है। सभी मधुमक्खियां सुरक्षित हैं।",
        "profile.voice.speed": "बोलने की गति",
        "profile.voice.normal": "सामान्य (1.0x)",
        "profile.voice.slow": "धीमी व स्पष्ट (0.85x)",
        "profile.web3.title": "वेब3 एवं ब्लॉकचेन पहचान",
        "profile.web3.desc": "शहद बैच की प्रामाणिकता और ऑन-चेन सत्यापन हेतु डिजिटल वॉलेट पहचान।",
        /* ── v2 landing (desktop nav) ── */ "land.nav.verify": "जाँच करें",
        "land.nav.marketplace": "बाज़ार",
        "land.nav.advice": "सलाह",
        "land.nav.login": "लॉग इन",
        "land.nav.register": "शुरू करें",
        "land.cta.manual": "कैमरा नहीं है? बैच नंबर लिखें",
        "land.foot.rights": "केवीआईसी हनी मिशन हेतु ब्लॉकचेन शहद अनुरेखण",
        /* ── v2 scanner ── */ "scan.badge": "केवीआईसी हनी मिशन · ब्लॉकचेन सत्यापन",
        "scan.title": "शहद की बोतल का QR स्कैन करें",
        "scan.subtitle": "शहद की शुद्धता, छत्ते का स्रोत, लैब रिपोर्ट और सप्लाई चेन का पूरा सफ़र जाँचें।",
        "scan.tab.camera": "लाइव कैमरा",
        "scan.tab.upload": "फोटो अपलोड",
        "scan.tab.manual": "बैच नंबर",
        "scan.cameraReady": "कैमरा तैयार है",
        "scan.cameraReadySub": "शहद का QR कोड अपने आप स्कैन करने के लिए फ्रेम में लाएं",
        "scan.startCamera": "कैमरा चालू करें",
        "scan.stopCamera": "कैमरा बंद करें",
        "scan.flipCamera": "कैमरा बदलें",
        "scan.scanningActive": "स्कैनिंग जारी है... QR कोड को फ्रेम में रखें",
        "scan.uploadPrompt": "शहद के डिब्बे का QR अपलोड करें",
        "scan.uploadSub": "लेबल की फोटो यहाँ खींच कर डालें या गैलरी से चुनें",
        "scan.uploadFormats": "JPG, PNG, WEBP समर्थित (10MB तक)",
        "scan.uploadBrowse": "फोटो चुनें",
        "scan.manualTitle": "बैच नंबर दर्ज करें",
        "scan.manualDesc": "QR कोड के नीचे या बिल पर लिखा बैच नंबर यहाँ लिखें।",
        "scan.demoBatches": "या जाँचे गए सैंपल बैच से टेस्ट करें:",
        "scan.demo1": "सरसों का शहद · सोनीपत (सत्यापित)",
        "scan.demo2": "बबूल/अकेशिया शहद · कश्मीर (लैब पास)",
        "scan.demo3": "सुंदरबन जंगली शहद (100% शुद्ध)",
        "scan.guide.title": "सत्यापन कैसे काम करता है",
        "scan.guide.step1.title": "100% ब्लॉकचेन सील",
        "scan.guide.step1.desc": "हर बैच का डिजिटल हैश हमेशा के लिए ब्लॉकचेन पर सुरक्षित दर्ज होता है।",
        "scan.guide.step2.title": "लैब टेस्ट पास",
        "scan.guide.step2.desc": "नमी (20% से कम), सुक्रोज और चीनी मिलावट की संपूर्ण जाँच।",
        "scan.guide.step3.title": "छत्ते से घर तक",
        "scan.guide.step3.desc": "किसान, छत्ता, निकालने की तारीख और दुकान तक का पूरा रास्ता देखें।",
        "scan.guide.locationTitle": "QR कोड कहाँ मिलेगा?",
        "scan.guide.locationDesc": "शहद की शीशी के ढक्कन, साइड लेबल या बिल रसीद पर हनीचेन QR कोड देखें।",
        "scan.hint": "कोड को फ्रेम में लाएँ",
        "scan.manual": "कोड टाइप करें",
        "scan.manualPlaceholder": "बैच नंबर लिखें (जैसे HC-2026-963790)",
        "scan.manualSubmit": "खोजें",
        "scan.notFound": "यह कोड हमारे यहाँ दर्ज नहीं है",
        "scan.notFoundSub": "कोड फिर से देखें या दुकानदार से पूछें",
        "scan.cameraDenied": "कैमरा अनुमति अस्वीकार कर दी गई। कृपया ब्राउज़र सेटिंग में कैमरा चालू करें, या नीचे बैच नंबर लिखें।",
        "scan.cameraNotFound": "इस डिवाइस में कैमरा नहीं मिला। आप नीचे बैच नंबर लिख सकते हैं या फ़ोटो अपलोड कर सकते हैं।",
        "scan.cameraInUse": "कैमरा किसी अन्य ऐप द्वारा उपयोग में है। कृपया अन्य ऐप बंद कर फिर से कोशिश करें।",
        "scan.cameraError": "कैमरा शुरू नहीं हो सका। कृपया अनुमति जाँचें या नीचे बैच नंबर लिखें।",
        "scan.cameraRetry": "कैमरा फिर से चलाएँ",
        /* ── v2 verdict ── */ "verdict.ok.title": "असली शहद ✓",
        "verdict.ok.speak": "यह शहद असली है। इसकी पूरी जानकारी नीचे दी गई है।",
        "verdict.trust": "भरोसा",
        "verdict.trustScore": "{n}/100 अंक",
        "verdict.mode.onchain": "ब्लॉकचेन से जाँचा गया",
        "verdict.mode.dbhash": "रिकॉर्ड से जाँचा गया",
        "verdict.producer": "पालक",
        "verdict.origin": "गाँव / क्षेत्र",
        "verdict.harvest": "निकासी तारीख",
        "verdict.weight": "वज़न",
        "verdict.flower": "फूल का पौधा",
        "verdict.lab.pass": "जाँच पास ✓",
        "verdict.lab.moisture": "नमी",
        "verdict.lab.sugar": "चीनी की मिलावट",
        "verdict.journey.title": "इस शहद का सफ़र",
        "verdict.journey.step.harvest": "छत्ते से निकाला",
        "verdict.journey.step.process": "कारखाने में साफ़ किया",
        "verdict.journey.step.lab": "लैब में जाँची",
        "verdict.journey.step.distribution": "ट्रक से भेजा",
        "verdict.journey.step.retail": "दुकान पर पहुँचा",
        "verdict.tx": "ब्लॉकचेन रसीद",
        /* ── v2 danger ── */ "danger.tamper.title": "छेड़छाड़ का खतरा",
        "danger.tamper.body": "यह शहद असली नहीं है। रिकॉर्ड बदला गया है। इसे न खरीदें, न पीएँ।",
        "danger.tamper.speak": "चेतावनी। यह शहद असली नहीं है। रिकॉर्ड में छेड़छाड़ हुई है। कृपया इसे न खरीदें और न पीएँ।",
        "danger.recall.title": "वापस बुलाया गया",
        "danger.recall.body": "अधिकारियों ने यह बैच वापस लिया है। कारण: {reason}।",
        "danger.recall.speak": "चेतावनी। अधिकारियों ने यह शहद वापस बुलाया है। कृपया इसे इस्तेमाल न करें।",
        "danger.original": "असली रिकॉर्ड",
        "danger.current": "बदला हुआ रिकॉर्ड",
        "danger.ack": "समझ गया, बंद करें",
        /* ── v2 pending ── */ "verdict.pending.title": "जाँच चल रही है",
        "verdict.pending.body": "लैब रिपोर्ट का इंतज़ार है। कुछ दिन में फिर देखें।",
        "verdict.unverified.title": "पुष्टि नहीं हो सकी",
        "verdict.unverified.body": "सर्वर से संपर्क नहीं हो सका। इंटरनेट देखें और फिर से कोशिश करें।",
        /* ── legacy (existing pages) ── */ appName: "हनी-चेन (HoneyChain)",
        tagline: "ब्लॉकचेन शहद प्रमाणीकरण एवं स्मार्ट मधुमक्खी पालन",
        kvicTitle: "केवीआईसी (KVIC) हनी मिशन — मीठी क्रांति",
        language: "भाषा",
        english: "English",
        hindi: "हिंदी (Hindi)",
        logout: "लॉग आउट",
        iotActive: "सक्रिय सेंसर (IoT Active)",
        iotSimulated: "सिम्युलेटेड डेटा",
        verified: "प्रमाणित (Verified)",
        liveTelemetry: "लाइव टेलीमेट्री",
        listenAudio: "आवाज़ में जानकारी सुनें",
        speaking: "ऑडियो चल रहा है...",
        stopAudio: "ऑडियो बंद करें",
        navOverview: "डैशबोर्ड अवलोकन",
        navMyHives: "मेरे बी-बॉक्सेस (Hives)",
        navCreateBatch: "नया बैच दर्ज करें",
        navMyBatches: "शहद के बैच",
        navIotMonitor: "आईओटी सेंसर मॉनिटर",
        navAiInsights: "एआई सलाह एवं अनुमान",
        navProcessingVan: "🚚 मोबाइल प्रोसेसिंग वैन",
        navFloraCalendar: "🌸 फूल एवं प्रवास कैलेंडर",
        navBeeDoctor: "🩺 मधुमक्खी डॉक्टर (रोग निवारण)",
        navFairPricing: "💰 मंडी भाव एवं उचित मूल्य",
        navKvicSchemes: "🏛️ सरकारी योजनाएं एवं सब्सिडी",
        navQrLabels: "🏷️ जार के लिए क्यूआर लेबल",
        navAllBatches: "सभी शहद बैच",
        navClusters: "मधुमक्खी क्लस्टर",
        navBeekeepers: "पालक सूची",
        navAnalytics: "कुल आंकड़े व रिपोर्ट",
        dashboardTitle: "मधुमक्खी पालक सेवा केंद्र",
        welcomeBeekeeper: "स्वागत है! अपने छत्तों की निगरानी करें, मोबाइल प्रोसेसिंग वैन बुक करें और उचित मूल्य पाएं।",
        totalHives: "कुल बक्से (Hives)",
        activeBatches: "सक्रिय शहद बैच",
        honeyProduced: "कुल उत्पादित शहद",
        avgHiveHealth: "औसत छत्ता स्वास्थ्य",
        quickActions: "ग्रामीण पालक विशेष सुविधाएं",
        bookMobileVan: "केवीआईसी मोबाइल प्रोसेसिंग वैन बुक करें",
        bookMobileVanSub: "खेत पर ही 300 किग्रा/दिन फिल्ट्रेशन, नमी नियंत्रण (<20%) और तुरंत लैब टेस्ट",
        checkFloraCalendar: "फूलों का खिलना एवं प्रवास कैलेंडर",
        checkFloraCalendarSub: "सरसों, सफेदा, लीची के फूलों का समय देखें और बक्सों को सही जगह ले जाएं",
        openBeeDoctor: "मधुमक्खी डॉक्टर (रोग व लक्षण)",
        openBeeDoctorSub: "वारोआ माइट, मोम का कीड़ा (वैक्स मॉथ) और बीमारियों के जैविक देसी इलाज",
        calcFairPrice: "उचित मूल्य एवं मुनाफा कैलकुलेटर",
        calcFairPriceSub: "बिचौलियों की सस्ती मंडी दर बनाम केवीआईसी सुनिश्चित मूल्य की तुलना करें",
        applyKvicSchemes: "केवीआईसी योजनाएं एवं 35% सब्सिडी",
        applyKvicSchemesSub: "10-बॉक्स हनी मिशन वितरण एवं PMEGP के तहत ₹25 लाख तक की सब्सिडी",
        printStickers: "शहद की शीशी के क्यूआर स्टीकर",
        printStickersSub: "स्थानीय मेले और हाट में सीधे बेचने के लिए प्रामाणिक क्यूआर लेबल प्रिंट करें",
        audioSummary: "हनी-चेन मधुमक्खी पालक पोर्टल में आपका स्वागत है। सोनीपत क्लस्टर में आपके 24 बक्से सक्रिय हैं। बक्सों का औसत स्वास्थ्य 91 प्रतिशत है, जो बहुत उत्तम है।"
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/speech.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getLoadedVoices",
    ()=>getLoadedVoices,
    "hasDevanagari",
    ()=>hasDevanagari,
    "loadVoices",
    ()=>loadVoices,
    "pickBestVoice",
    ()=>pickBestVoice,
    "speakSpeechText",
    ()=>speakSpeechText,
    "transliterateDevanagariToPhonetic",
    ()=>transliterateDevanagariToPhonetic
]);
"use client";
/**
 * Robust Cross-Browser Web Speech Synthesis Utility
 * Optimized for Windows, Android, and iOS browsers with:
 * 1. Async voice loading (onvoiceschanged + fallback polling)
 * 2. Chromium queue deadlock recovery (speechSynthesis.resume() + cancel debounce)
 * 3. Native Hindi TTS voice detection (Google हिन्दी, Microsoft Swara, Madhur, Hemant, Kalpana)
 * 4. Automatic Devanagari-to-phonetic transliteration fallback when no native Hindi voice is installed on Windows
 * 5. Chromium 14-second pause bug workaround
 */ // Devanagari to Romanized phonetic map for devices without native Hindi TTS pack
const DEVANAGARI_MAP = {
    'अ': 'a',
    'आ': 'aa',
    'इ': 'i',
    'ई': 'ee',
    'उ': 'u',
    'ऊ': 'oo',
    'ऋ': 'ri',
    'ए': 'e',
    'ऐ': 'ai',
    'ओ': 'o',
    'औ': 'au',
    'क': 'k',
    'ख': 'kh',
    'ग': 'g',
    'घ': 'gh',
    'ङ': 'ng',
    'च': 'ch',
    'छ': 'chh',
    'ज': 'j',
    'झ': 'jh',
    'ञ': 'ny',
    'ट': 't',
    'ठ': 'th',
    'ड': 'd',
    'ढ': 'dh',
    'ण': 'n',
    'त': 't',
    'थ': 'th',
    'द': 'd',
    'ध': 'dh',
    'न': 'n',
    'प': 'p',
    'फ': 'ph',
    'ब': 'b',
    'भ': 'bh',
    'म': 'm',
    'य': 'y',
    'र': 'r',
    'ल': 'l',
    'व': 'v',
    'श': 'sh',
    'ष': 'sh',
    'स': 's',
    'ह': 'h',
    'ा': 'aa',
    'ि': 'i',
    'ी': 'ee',
    'ु': 'u',
    'ू': 'oo',
    'ृ': 'ri',
    'े': 'e',
    'ै': 'ai',
    'ो': 'o',
    'ौ': 'au',
    '्': '',
    'ं': 'n',
    'ँ': 'n',
    'ः': 'h',
    '़': '',
    '०': '0',
    '१': '1',
    '२': '2',
    '३': '3',
    '४': '4',
    '५': '5',
    '६': '6',
    '७': '7',
    '८': '8',
    '९': '9'
};
const CONSONANTS = new Set([
    'क',
    'ख',
    'ग',
    'घ',
    'ङ',
    'च',
    'छ',
    'ज',
    'झ',
    'ञ',
    'ट',
    'ठ',
    'ड',
    'ढ',
    'ण',
    'त',
    'थ',
    'द',
    'ध',
    'न',
    'प',
    'फ',
    'ब',
    'भ',
    'म',
    'य',
    'र',
    'ल',
    'व',
    'श',
    'ष',
    'स',
    'ह'
]);
const MATRAS = new Set([
    'ा',
    'ि',
    'ी',
    'ु',
    'ू',
    'ृ',
    'े',
    'ै',
    'ो',
    'ौ',
    '्',
    'ं',
    'ँ',
    'ः'
]);
function hasDevanagari(text) {
    return /[\u0900-\u097F]/.test(text);
}
function transliterateDevanagariToPhonetic(text) {
    let result = '';
    for(let i = 0; i < text.length; i++){
        const ch = text[i];
        const next = text[i + 1];
        if (CONSONANTS.has(ch)) {
            result += DEVANAGARI_MAP[ch] || ch;
            if (!next || !MATRAS.has(next) && next !== ' ' && next !== '\n' && next !== '.' && next !== ',' && next !== '!' && next !== '?') {
                result += 'a';
            }
        } else if (DEVANAGARI_MAP[ch] !== undefined) {
            result += DEVANAGARI_MAP[ch];
        } else {
            result += ch;
        }
    }
    return result;
}
let cachedVoices = [];
function getLoadedVoices() {
    if (("TURBOPACK compile-time value", "object") === "undefined" || !("speechSynthesis" in window)) return [];
    if (cachedVoices.length > 0) return cachedVoices;
    cachedVoices = window.speechSynthesis.getVoices();
    return cachedVoices;
}
async function loadVoices() {
    if (("TURBOPACK compile-time value", "object") === "undefined" || !("speechSynthesis" in window)) return [];
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
        cachedVoices = existing;
        return existing;
    }
    return new Promise((resolve)=>{
        let resolved = false;
        const onVoices = ()=>{
            if (resolved) return;
            resolved = true;
            cachedVoices = window.speechSynthesis.getVoices();
            resolve(cachedVoices);
        };
        window.speechSynthesis.onvoiceschanged = onVoices;
        // Polling fallback if onvoiceschanged doesn't trigger immediately
        const interval = setInterval(()=>{
            const v = window.speechSynthesis.getVoices();
            if (v.length > 0) {
                clearInterval(interval);
                onVoices();
            }
        }, 100);
        setTimeout(()=>{
            clearInterval(interval);
            if (!resolved) {
                resolved = true;
                cachedVoices = window.speechSynthesis.getVoices();
                resolve(cachedVoices);
            }
        }, 1200);
    });
}
function pickBestVoice(lang, voices) {
    if (lang === "hi") {
        // 1. Look for explicit Hindi voices
        const nativeHindiVoice = voices.find((v)=>{
            const vLang = v.lang.toLowerCase();
            const vName = v.name.toLowerCase();
            return vLang.startsWith("hi") || vLang.includes("hi_in") || vLang.includes("hi-in") || vName.includes("hindi") || vName.includes("हिन्दी") || vName.includes("swara") || vName.includes("madhur") || vName.includes("kalpana") || vName.includes("hemant");
        });
        if (nativeHindiVoice) {
            return {
                voice: nativeHindiVoice,
                isNativeHindi: true
            };
        }
        // 2. Fallback to Indian English voice if available (pronounces phonetic Hindi naturally)
        const indianVoice = voices.find((v)=>{
            const vLang = v.lang.toLowerCase();
            const vName = v.name.toLowerCase();
            return vLang === "en-in" || vName.includes("india") || vName.includes("neerja") || vName.includes("prabhat") || vName.includes("ravi") || vName.includes("heera");
        });
        if (indianVoice) {
            return {
                voice: indianVoice,
                isNativeHindi: false
            };
        }
        // 3. Fallback to default voice
        const defaultVoice = voices.find((v)=>v.default) || voices[0] || null;
        return {
            voice: defaultVoice,
            isNativeHindi: false
        };
    }
    // English requested
    const enVoice = voices.find((v)=>{
        const vLang = v.lang.toLowerCase();
        return vLang.startsWith("en-in") || vLang.startsWith("en");
    });
    return {
        voice: enVoice || voices[0] || null,
        isNativeHindi: false
    };
}
let keepAliveTimer = null;
async function speakSpeechText(options) {
    if (("TURBOPACK compile-time value", "object") === "undefined" || !("speechSynthesis" in window)) {
        options.onError?.("Speech synthesis not supported in this browser");
        return ()=>{};
    }
    // Clear previous keepAlive
    if (keepAliveTimer) {
        clearInterval(keepAliveTimer);
        keepAliveTimer = null;
    }
    // Unstick Chromium synthesis queue
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
    }
    const voices = await loadVoices();
    const { voice, isNativeHindi } = pickBestVoice(options.language, voices);
    let textToSpeak = options.text;
    // If language is Hindi:
    // If native Hindi voice exists -> speak Devanagari directly.
    // If NO native Hindi voice is installed (common on Windows) -> transliterate Devanagari to phonetic
    // so the English/Indian English TTS engine can pronounce it audibly rather than failing silently!
    if (options.language === "hi") {
        if (!isNativeHindi && hasDevanagari(textToSpeak)) {
            textToSpeak = transliterateDevanagariToPhonetic(textToSpeak);
        }
    }
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || (options.language === "hi" ? "hi-IN" : "en-IN");
    } else {
        utterance.lang = options.language === "hi" ? "hi-IN" : "en-IN";
    }
    utterance.rate = options.rate || (options.language === "hi" && !isNativeHindi ? 0.88 : 0.95);
    utterance.pitch = options.pitch || 1.0;
    utterance.onstart = ()=>{
        options.onStart?.();
        // Chrome 14-second pause bug workaround
        keepAliveTimer = setInterval(()=>{
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.pause();
                window.speechSynthesis.resume();
            } else {
                if (keepAliveTimer) clearInterval(keepAliveTimer);
            }
        }, 10000);
    };
    utterance.onend = ()=>{
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        options.onEnd?.();
    };
    utterance.onerror = (e)=>{
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        console.warn("[SpeechSynthesis] Error:", e);
        options.onError?.(e);
    };
    // Chromium debounce: execute speak inside a micro-delay to prevent immediate cancellation
    setTimeout(()=>{
        try {
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.error("[SpeechSynthesis] Failed to call speak():", err);
            options.onError?.(err);
        }
    }, 60);
    return ()=>{
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        window.speechSynthesis.cancel();
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_19h3v2n._.js.map