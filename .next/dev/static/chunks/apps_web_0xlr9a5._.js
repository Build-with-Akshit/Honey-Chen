(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/app/dashboard/layout.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DashboardLayout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
/**
 * Dashboard layout — v2 responsive (architecture.md §3).
 * BEEKEEPER gets BOTH compositions, same tokens:
 *   < lg  : mobile app shell — 56px header + content + bottom tab bar
 *           with raised center Scan (design.md §4.2)
 *   ≥ lg  : desktop shell — 240px sidebar + topbar (wallet/network/lang)
 *           content up to max-w-[1100px]
 * Other roles keep the desktop sidebar at all sizes until Phase 3.
 * Auth redirect + wallet auto-link behavior unchanged (frozen backend).
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useAuth.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useWallet.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/image.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/icons/AppIcon.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$Footer$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/Footer.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$ui$2f$BeekeeperVoiceButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$wallet$2f$WalletGuideModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/components/wallet/WalletGuideModal.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/house.mjs [app-client] (ecmascript) <export default as House>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$hexagon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Hexagon$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/hexagon.mjs [app-client] (ecmascript) <export default as Hexagon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$droplets$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Droplets$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/droplets.mjs [app-client] (ecmascript) <export default as Droplets>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$cpu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Cpu$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/cpu.mjs [app-client] (ecmascript) <export default as Cpu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/brain.mjs [app-client] (ecmascript) <export default as Brain>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$stethoscope$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Stethoscope$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/stethoscope.mjs [app-client] (ecmascript) <export default as Stethoscope>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/layout-dashboard.mjs [app-client] (ecmascript) <export default as LayoutDashboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$map$2d$pin$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MapPin$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/map-pin.mjs [app-client] (ecmascript) <export default as MapPin>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/users.mjs [app-client] (ecmascript) <export default as Users>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/activity.mjs [app-client] (ecmascript) <export default as Activity>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/package.mjs [app-client] (ecmascript) <export default as Package>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$factory$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Factory$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/factory.mjs [app-client] (ecmascript) <export default as Factory>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flask$2d$conical$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FlaskConical$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/flask-conical.mjs [app-client] (ecmascript) <export default as FlaskConical>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/file-text.mjs [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgeCheck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/badge-check.mjs [app-client] (ecmascript) <export default as BadgeCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/truck.mjs [app-client] (ecmascript) <export default as Truck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/building-2.mjs [app-client] (ecmascript) <export default as Building2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$send$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Send$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/send.mjs [app-client] (ecmascript) <export default as Send>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$basket$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBasket$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/shopping-basket.mjs [app-client] (ecmascript) <export default as ShoppingBasket>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/arrow-right-left.mjs [app-client] (ecmascript) <export default as ArrowRightLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/store.mjs [app-client] (ecmascript) <export default as Store>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevrons$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronsRight$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/chevrons-right.mjs [app-client] (ecmascript) <export default as ChevronsRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/log-out.mjs [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/menu.mjs [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/settings.mjs [app-client] (ecmascript) <export default as Settings>");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
/* ── Beekeeper nav (shared by mobile tabs + desktop sidebar, architecture.md §3) ── */ const BK_TABS = [
    {
        icon: "home",
        path: "/dashboard/beekeeper",
        key: "tab.home"
    },
    {
        icon: "hives",
        path: "/dashboard/beekeeper/hives",
        key: "tab.hives"
    },
    {
        icon: "scan",
        path: "/dashboard/beekeeper/scan",
        key: "tab.scan"
    },
    // mobile: center, raised
    {
        icon: "iot",
        path: "/dashboard/beekeeper/iot",
        key: "tab.iot"
    },
    {
        icon: "profile",
        path: "/dashboard/profile",
        key: "tab.profile"
    }
];
const NAV_ITEMS = {
    ADMIN: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/admin",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Clusters",
            labelKey: "nav.clusters",
            path: "/dashboard/admin/clusters",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$map$2d$pin$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MapPin$3e$__["MapPin"]
        },
        {
            label: "Beekeepers",
            labelKey: "nav.beekeepers",
            path: "/dashboard/admin/beekeepers",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"]
        },
        {
            label: "All Batches",
            labelKey: "nav.allBatches",
            path: "/dashboard/admin/batches",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
        },
        {
            label: "Analytics",
            labelKey: "nav.analytics",
            path: "/dashboard/admin/analytics",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__["Activity"]
        }
    ],
    BEEKEEPER: [
        {
            label: "Home",
            labelKey: "nav.home",
            path: "/dashboard/beekeeper",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__["House"]
        },
        {
            label: "My Hives",
            labelKey: "nav.hives",
            path: "/dashboard/beekeeper/hives",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$hexagon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Hexagon$3e$__["Hexagon"]
        },
        {
            label: "Harvest Honey",
            labelKey: "nav.harvest",
            path: "/dashboard/beekeeper/harvest",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$droplets$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Droplets$3e$__["Droplets"]
        },
        {
            label: "Harvested Batches",
            labelKey: "nav.batches",
            path: "/dashboard/beekeeper/batches",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
        },
        {
            label: "Sensor Data",
            labelKey: "nav.iot",
            path: "/dashboard/beekeeper/iot",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$cpu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Cpu$3e$__["Cpu"]
        },
        {
            label: "AI Advisor",
            labelKey: "nav.ai",
            path: "/dashboard/beekeeper/ai",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__["Brain"]
        },
        {
            label: "Bee Doctor",
            labelKey: "nav.doctor",
            path: "/dashboard/beekeeper/disease-guide",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$stethoscope$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Stethoscope$3e$__["Stethoscope"]
        }
    ],
    PROCESSOR: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/supply-chain",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Incoming Raw Honey",
            labelKey: "nav.incomingRaw",
            path: "/dashboard/supply-chain/incoming",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
        },
        {
            label: "Processing Queue",
            labelKey: "nav.processingQueue",
            path: "/dashboard/supply-chain/processing",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$factory$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Factory$3e$__["Factory"]
        },
        {
            label: "Processed Batches",
            labelKey: "nav.processedBatches",
            path: "/dashboard/supply-chain/processed",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"]
        }
    ],
    LAB: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/supply-chain",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Pending Tests",
            labelKey: "nav.pendingTests",
            path: "/dashboard/supply-chain/pending",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flask$2d$conical$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FlaskConical$3e$__["FlaskConical"]
        },
        {
            label: "Test Results",
            labelKey: "nav.testResults",
            path: "/dashboard/supply-chain/results",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"]
        },
        {
            label: "Certificates",
            labelKey: "nav.certificates",
            path: "/dashboard/supply-chain/certificates",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgeCheck$3e$__["BadgeCheck"]
        }
    ],
    DISTRIBUTOR: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/supply-chain",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Incoming Shipments",
            labelKey: "nav.incomingShipments",
            path: "/dashboard/supply-chain/incoming",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
        },
        {
            label: "Warehouse Stock",
            labelKey: "nav.warehouseStock",
            path: "/dashboard/supply-chain/warehouse",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__["Building2"]
        },
        {
            label: "In Transit",
            labelKey: "nav.inTransit",
            path: "/dashboard/supply-chain/transit",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__["Truck"]
        },
        {
            label: "Dispatch History",
            labelKey: "nav.dispatchHistory",
            path: "/dashboard/supply-chain/dispatch",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$send$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Send$3e$__["Send"]
        }
    ],
    WHOLESALER: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/supply-chain",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Incoming Purchases",
            labelKey: "nav.purchases",
            path: "/dashboard/supply-chain/purchases",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$basket$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBasket$3e$__["ShoppingBasket"]
        },
        {
            label: "Warehouse Inventory",
            labelKey: "nav.warehouseInventory",
            path: "/dashboard/supply-chain/inventory",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$building$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Building2$3e$__["Building2"]
        },
        {
            label: "Retailer Transfers",
            labelKey: "nav.transfers",
            path: "/dashboard/supply-chain/transfers",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"]
        }
    ],
    RETAILER: [
        {
            label: "Overview",
            labelKey: "nav.overview",
            path: "/dashboard/supply-chain",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
        },
        {
            label: "Incoming Shipments",
            labelKey: "nav.receivedShipments",
            path: "/dashboard/supply-chain/received",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"]
        },
        {
            label: "Store Inventory",
            labelKey: "nav.storeInventory",
            path: "/dashboard/supply-chain/inventory",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__["Store"]
        },
        {
            label: "Sold Products",
            labelKey: "nav.soldProducts",
            path: "/dashboard/supply-chain/sold",
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"]
        }
    ],
    NONE: []
};
const ROLE_NAMES = {
    ADMIN: "Admin Console",
    BEEKEEPER: "Beekeeper Portal",
    PROCESSOR: "Factory / Processor",
    LAB: "Quality Lab",
    DISTRIBUTOR: "Distributor",
    WHOLESALER: "Wholesaler",
    RETAILER: "Retailer",
    NONE: ""
};
function DashboardLayout(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(189);
    if ($[0] !== "6ef1dca92ee059736f79251d91a7df13dfafeb189da199b26a9188053b3c5707") {
        for(let $i = 0; $i < 189; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "6ef1dca92ee059736f79251d91a7df13dfafeb189da199b26a9188053b3c5707";
    }
    const { children } = t0;
    const { user, isLoading, logout, linkWallet } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const wallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const { language, cycleLanguage, t } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"])();
    const [sidebarOpen, setSidebarOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [navigatingTo, setNavigatingTo] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    let t1;
    let t2;
    if ($[1] !== navigatingTo || $[2] !== pathname) {
        t1 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if (navigatingTo && pathname === navigatingTo) {
                    setNavigatingTo(null);
                }
            }
        })["DashboardLayout[useEffect()]"];
        t2 = [
            pathname,
            navigatingTo
        ];
        $[1] = navigatingTo;
        $[2] = pathname;
        $[3] = t1;
        $[4] = t2;
    } else {
        t1 = $[3];
        t2 = $[4];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t1, t2);
    let t3;
    let t4;
    if ($[5] !== navigatingTo) {
        t3 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if (!navigatingTo) {
                    return;
                }
                const t_0 = setTimeout({
                    "DashboardLayout[useEffect() > setTimeout()]": ()=>setNavigatingTo(null)
                }["DashboardLayout[useEffect() > setTimeout()]"], 3000);
                return ()=>clearTimeout(t_0);
            }
        })["DashboardLayout[useEffect()]"];
        t4 = [
            navigatingTo
        ];
        $[5] = navigatingTo;
        $[6] = t3;
        $[7] = t4;
    } else {
        t3 = $[6];
        t4 = $[7];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t3, t4);
    const isBeekeeper = user?.role === "BEEKEEPER";
    let t5;
    let t6;
    if ($[8] !== isBeekeeper || $[9] !== router || $[10] !== user) {
        t5 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if ("TURBOPACK compile-time truthy", 1) {
                    return;
                }
                //TURBOPACK unreachable
                ;
                const items = undefined;
                const timeout = undefined;
            }
        })["DashboardLayout[useEffect()]"];
        t6 = [
            user,
            isBeekeeper,
            router
        ];
        $[8] = isBeekeeper;
        $[9] = router;
        $[10] = user;
        $[11] = t5;
        $[12] = t6;
    } else {
        t5 = $[11];
        t6 = $[12];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t5, t6);
    let t7;
    let t8;
    if ($[13] !== isLoading || $[14] !== router || $[15] !== user) {
        t7 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if (!isLoading && !user) {
                    router.push("/login");
                }
            }
        })["DashboardLayout[useEffect()]"];
        t8 = [
            user,
            isLoading,
            router
        ];
        $[13] = isLoading;
        $[14] = router;
        $[15] = user;
        $[16] = t7;
        $[17] = t8;
    } else {
        t7 = $[16];
        t8 = $[17];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t7, t8);
    let t9;
    if ($[18] !== linkWallet || $[19] !== user || $[20] !== wallet.address || $[21] !== wallet.isConnected) {
        t9 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if (wallet.isConnected && wallet.address && user) {
                    if (!user.walletAddress || user.walletAddress.toLowerCase() !== wallet.address.toLowerCase()) {
                        linkWallet(wallet.address).catch(console.error);
                    }
                }
            }
        })["DashboardLayout[useEffect()]"];
        $[18] = linkWallet;
        $[19] = user;
        $[20] = wallet.address;
        $[21] = wallet.isConnected;
        $[22] = t9;
    } else {
        t9 = $[22];
    }
    const t10 = user?.walletAddress;
    let t11;
    if ($[23] !== linkWallet || $[24] !== t10 || $[25] !== wallet.address || $[26] !== wallet.isConnected) {
        t11 = [
            wallet.isConnected,
            wallet.address,
            t10,
            linkWallet
        ];
        $[23] = linkWallet;
        $[24] = t10;
        $[25] = wallet.address;
        $[26] = wallet.isConnected;
        $[27] = t11;
    } else {
        t11 = $[27];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t9, t11);
    let t12;
    let t13;
    if ($[28] !== pathname || $[29] !== router || $[30] !== user) {
        t12 = ({
            "DashboardLayout[useEffect()]": ()=>{
                if (!user) {
                    return;
                }
                const items_0 = (NAV_ITEMS[user.role] || []).filter(_DashboardLayoutUseEffectAnonymous);
                if (items_0.length === 0) {
                    return;
                }
                const handleKeyDown = {
                    "DashboardLayout[useEffect() > handleKeyDown]": (e_2)=>{
                        if (e_2.ctrlKey && !e_2.altKey && !e_2.getModifierState?.("AltGraph") && e_2.key === "\\") {
                            e_2.preventDefault();
                            setSidebarOpen(_DashboardLayoutUseEffectHandleKeyDownSetSidebarOpen);
                            return;
                        }
                        const isAltPressed = e_2.altKey || e_2.getModifierState && e_2.getModifierState("AltGraph") || e_2.getModifierState && e_2.getModifierState("Alt");
                        if (isAltPressed) {
                            if (e_2.key === "`" || e_2.code === "Backquote") {
                                e_2.preventDefault();
                                router.push("/");
                                return;
                            }
                            if (e_2.key === "0" || e_2.code === "Digit0" || e_2.code === "Numpad0") {
                                e_2.preventDefault();
                                router.push("/dashboard/profile");
                                return;
                            }
                            if (e_2.key === "ArrowDown" || e_2.code === "ArrowDown") {
                                e_2.preventDefault();
                                const currentIndex = items_0.findIndex({
                                    "DashboardLayout[useEffect() > handleKeyDown > items_0.findIndex()]": (item_1)=>item_1.path === pathname
                                }["DashboardLayout[useEffect() > handleKeyDown > items_0.findIndex()]"]);
                                const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items_0.length;
                                router.push(items_0[nextIndex].path);
                                return;
                            }
                            if (e_2.key === "ArrowUp" || e_2.code === "ArrowUp") {
                                e_2.preventDefault();
                                const currentIndex_0 = items_0.findIndex({
                                    "DashboardLayout[useEffect() > handleKeyDown > items_0.findIndex()]": (item_2)=>item_2.path === pathname
                                }["DashboardLayout[useEffect() > handleKeyDown > items_0.findIndex()]"]);
                                const prevIndex = currentIndex_0 === -1 ? 0 : (currentIndex_0 - 1 + items_0.length) % items_0.length;
                                router.push(items_0[prevIndex].path);
                                return;
                            }
                            let digit = -1;
                            if (!isNaN(Number(e_2.key)) && e_2.key.trim() !== "") {
                                digit = parseInt(e_2.key);
                            } else {
                                if (e_2.code && e_2.code.startsWith("Digit")) {
                                    digit = parseInt(e_2.code.replace("Digit", ""));
                                } else {
                                    if (e_2.code && e_2.code.startsWith("Numpad")) {
                                        digit = parseInt(e_2.code.replace("Numpad", ""));
                                    }
                                }
                            }
                            if (digit > 0 && digit <= items_0.length) {
                                e_2.preventDefault();
                                router.push(items_0[digit - 1].path);
                            }
                        }
                    }
                }["DashboardLayout[useEffect() > handleKeyDown]"];
                window.addEventListener("keydown", handleKeyDown);
                return ()=>window.removeEventListener("keydown", handleKeyDown);
            }
        })["DashboardLayout[useEffect()]"];
        t13 = [
            user,
            router,
            pathname
        ];
        $[28] = pathname;
        $[29] = router;
        $[30] = user;
        $[31] = t12;
        $[32] = t13;
    } else {
        t12 = $[31];
        t13 = $[32];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t12, t13);
    if (isLoading || !user) {
        let t14;
        if ($[33] === Symbol.for("react.memo_cache_sentinel")) {
            t14 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "skeleton h-8 w-40"
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 512,
                columnNumber: 13
            }, this);
            $[33] = t14;
        } else {
            t14 = $[33];
        }
        let t15;
        if ($[34] === Symbol.for("react.memo_cache_sentinel")) {
            t15 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4",
                "aria-busy": "true",
                children: [
                    t14,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "card mt-4 space-y-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "skeleton h-16 w-full"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 519,
                                columnNumber: 167
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "skeleton h-16 w-full"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 519,
                                columnNumber: 207
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "skeleton h-16 w-2/3"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 519,
                                columnNumber: 247
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 519,
                        columnNumber: 130
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 519,
                columnNumber: 13
            }, this);
            $[34] = t15;
        } else {
            t15 = $[34];
        }
        return t15;
    }
    let t14;
    let t15;
    let t16;
    let t17;
    let t18;
    let t19;
    let t20;
    let t21;
    if ($[35] !== language || $[36] !== navigatingTo || $[37] !== pathname || $[38] !== router || $[39] !== sidebarOpen || $[40] !== t || $[41] !== user.name || $[42] !== user.role || $[43] !== user.walletAddress) {
        const navItems = (NAV_ITEMS[user.role] || []).filter(_DashboardLayoutAnonymous);
        t21 = "min-h-screen flex flex-col bg-[var(--page)]";
        t19 = "flex flex-1 min-w-0";
        if ($[52] !== sidebarOpen) {
            t20 = sidebarOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 z-30 bg-black/20 md:hidden",
                onClick: {
                    "DashboardLayout[<div>.onClick]": ()=>setSidebarOpen(false)
                }["DashboardLayout[<div>.onClick]"]
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 539,
                columnNumber: 28
            }, this);
            $[52] = sidebarOpen;
            $[53] = t20;
        } else {
            t20 = $[53];
        }
        t16 = `${sidebarOpen ? "translate-x-0 w-64" : "-translate-x-full w-64 md:translate-x-0 md:w-[72px]"} sidebar fixed inset-y-0 left-0 z-40 md:sticky md:top-0 md:h-screen flex min-w-0 shrink-0 flex-col transition-[transform,width] duration-300`;
        let t22;
        let t23;
        if ($[54] === Symbol.for("react.memo_cache_sentinel")) {
            t22 = {
                borderColor: "var(--line)",
                cursor: "pointer"
            };
            t23 = ({
                "DashboardLayout[<div>.onClick]": ()=>setSidebarOpen(_DashboardLayoutDivOnClickSetSidebarOpen)
            })["DashboardLayout[<div>.onClick]"];
            $[54] = t22;
            $[55] = t23;
        } else {
            t22 = $[54];
            t23 = $[55];
        }
        const t24 = sidebarOpen ? language === "hi" ? "\u0938\u093E\u0907\u0921\u092C\u093E\u0930 \u091B\u0941\u092A\u093E\u090F\u0902 (Ctrl + \\)" : "Collapse Sidebar (Ctrl + \\)" : language === "hi" ? "\u0938\u093E\u0907\u0921\u092C\u093E\u0930 \u0916\u094B\u0932\u0947\u0902 (Ctrl + \\)" : "Expand Sidebar (Ctrl + \\)";
        let t25;
        if ($[56] === Symbol.for("react.memo_cache_sentinel")) {
            t25 = {
                cursor: "pointer"
            };
            $[56] = t25;
        } else {
            t25 = $[56];
        }
        let t26;
        if ($[57] === Symbol.for("react.memo_cache_sentinel")) {
            t26 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative h-full w-full flex items-center justify-center transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 pointer-events-none select-none",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    src: "/favicon.png",
                    alt: "HoneyChain Logo",
                    width: 36,
                    height: 36,
                    className: "h-full w-full object-cover",
                    priority: true
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 576,
                    columnNumber: 189
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 576,
                columnNumber: 13
            }, this);
            $[57] = t26;
        } else {
            t26 = $[57];
        }
        let t27;
        if ($[58] === Symbol.for("react.memo_cache_sentinel")) {
            t27 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm border border-amber-500/30 bg-amber-500/10 group-hover:border-amber-500 group-hover:bg-amber-100/90 transition-all duration-200",
                style: t25,
                children: [
                    t26,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 pointer-events-none text-[#6c3e1e]",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                            width: "20",
                            height: "20",
                            viewBox: "0 0 20 20",
                            fill: "none",
                            xmlns: "http://www.w3.org/2000/svg",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                                    x: "2.5",
                                    y: "4",
                                    width: "15",
                                    height: "2.5",
                                    rx: "1.25",
                                    fill: "currentColor"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                    lineNumber: 583,
                                    columnNumber: 561
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                                    x: "2.5",
                                    y: "8.75",
                                    width: "15",
                                    height: "2.5",
                                    rx: "1.25",
                                    fill: "currentColor"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                    lineNumber: 583,
                                    columnNumber: 637
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                                    x: "2.5",
                                    y: "13.5",
                                    width: "15",
                                    height: "2.5",
                                    rx: "1.25",
                                    fill: "currentColor"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                    lineNumber: 583,
                                    columnNumber: 716
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 583,
                            columnNumber: 466
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 583,
                        columnNumber: 271
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 583,
                columnNumber: 13
            }, this);
            $[58] = t27;
        } else {
            t27 = $[58];
        }
        let t28;
        if ($[59] !== sidebarOpen || $[60] !== t || $[61] !== user.role) {
            t28 = sidebarOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-w-0 flex-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-lg font-bold leading-tight text-[var(--ink)]",
                        children: t("app.name")
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 590,
                        columnNumber: 60
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "-mt-0.5 text-[10px] font-semibold uppercase tracking-widest",
                        style: {
                            color: "var(--ink-mute)"
                        },
                        children: user.role === "BEEKEEPER" ? t("dashboardTitle") : ROLE_NAMES[user.role]
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 590,
                        columnNumber: 146
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 590,
                columnNumber: 28
            }, this);
            $[59] = sidebarOpen;
            $[60] = t;
            $[61] = user.role;
            $[62] = t28;
        } else {
            t28 = $[62];
        }
        if ($[63] !== t24 || $[64] !== t28) {
            t17 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "group flex items-center gap-3 border-b p-4 transition-colors hover:bg-amber-500/5 select-none",
                style: t22,
                onClick: t23,
                title: t24,
                children: [
                    t27,
                    t28
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 601,
                columnNumber: 13
            }, this);
            $[63] = t24;
            $[64] = t28;
            $[65] = t17;
        } else {
            t17 = $[65];
        }
        let t29;
        if ($[66] === Symbol.for("react.memo_cache_sentinel")) {
            t29 = {
                borderColor: "var(--line)"
            };
            $[66] = t29;
        } else {
            t29 = $[66];
        }
        let t30;
        if ($[67] !== pathname) {
            t30 = ({
                "DashboardLayout[<Link>.onClick]": ()=>{
                    if (pathname !== "/dashboard/profile") {
                        setNavigatingTo("/dashboard/profile");
                    }
                }
            })["DashboardLayout[<Link>.onClick]"];
            $[67] = pathname;
            $[68] = t30;
        } else {
            t30 = $[68];
        }
        const t31 = sidebarOpen ? language === "hi" ? "\u0938\u0947\u091F\u093F\u0902\u0917\u094D\u0938 \u0935 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 (Alt + 0)" : "Settings & Profile (Alt + 0)" : `${user.name} - ${language === "hi" ? "\u0938\u0947\u091F\u093F\u0902\u0917\u094D\u0938 \u0935 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 (Alt + 0)" : "Settings & Profile (Alt + 0)"}`;
        const t32 = `group flex items-center gap-2.5 rounded-xl p-1.5 transition-all duration-200 cursor-pointer ${sidebarOpen ? "w-full hover:bg-[var(--bg-muted)]" : "justify-center w-full hover:bg-[var(--bg-muted)]"} ${(navigatingTo ? navigatingTo === "/dashboard/profile" : pathname === "/dashboard/profile") ? "bg-amber-100/80 border border-amber-300/80 shadow-2xs" : ""}`;
        let t33;
        if ($[69] === Symbol.for("react.memo_cache_sentinel")) {
            t33 = {
                background: "var(--ink)",
                color: "var(--paper)",
                borderRadius: "var(--radius-md)"
            };
            $[69] = t33;
        } else {
            t33 = $[69];
        }
        let t34;
        if ($[70] !== user.name) {
            t34 = user.name.charAt(0).toUpperCase();
            $[70] = user.name;
            $[71] = t34;
        } else {
            t34 = $[71];
        }
        let t35;
        if ($[72] !== t34) {
            t35 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "relative flex items-center justify-center transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 select-none",
                children: t34
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 654,
                columnNumber: 13
            }, this);
            $[72] = t34;
            $[73] = t35;
        } else {
            t35 = $[73];
        }
        let t36;
        if ($[74] === Symbol.for("react.memo_cache_sentinel")) {
            t36 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 text-amber-400",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$settings$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Settings$3e$__["Settings"], {
                    size: 18,
                    className: "transition-transform duration-300 group-hover:rotate-90"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 662,
                    columnNumber: 188
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 662,
                columnNumber: 13
            }, this);
            $[74] = t36;
        } else {
            t36 = $[74];
        }
        let t37;
        if ($[75] !== t35) {
            t37 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden text-sm font-bold shadow-2xs transition-all duration-200 group-hover:scale-105 group-hover:shadow-md group-hover:ring-2 group-hover:ring-amber-500/50",
                style: t33,
                children: [
                    t35,
                    t36
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 669,
                columnNumber: 13
            }, this);
            $[75] = t35;
            $[76] = t37;
        } else {
            t37 = $[76];
        }
        let t38;
        if ($[77] !== language || $[78] !== sidebarOpen || $[79] !== user.name || $[80] !== user.walletAddress) {
            t38 = sidebarOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-w-0 flex-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between gap-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "truncate text-xs font-bold text-[var(--ink)] leading-tight group-hover:text-amber-900 transition-colors",
                                children: user.name
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 677,
                                columnNumber: 117
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "opacity-0 group-hover:opacity-100 text-[10px] text-amber-700 font-semibold transition-opacity duration-200 shrink-0",
                                children: language === "hi" ? "\u0938\u0947\u091F\u093F\u0902\u0917\u094D\u0938" : "Settings"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 677,
                                columnNumber: 251
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 677,
                        columnNumber: 60
                    }, this),
                    user.walletAddress ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold",
                        style: {
                            borderColor: "var(--line)",
                            color: "var(--ink-soft)"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                name: "check",
                                size: 11,
                                ariaLabel: ""
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 680,
                                columnNumber: 12
                            }, this),
                            " On-Chain Linked"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 677,
                        columnNumber: 505
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold",
                        style: {
                            borderColor: "var(--line)",
                            color: "var(--ink-mute)"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                name: "pending",
                                size: 11,
                                ariaLabel: ""
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 683,
                                columnNumber: 12
                            }, this),
                            " No Wallet Linked"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 680,
                        columnNumber: 84
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 677,
                columnNumber: 28
            }, this);
            $[77] = language;
            $[78] = sidebarOpen;
            $[79] = user.name;
            $[80] = user.walletAddress;
            $[81] = t38;
        } else {
            t38 = $[81];
        }
        if ($[82] !== t30 || $[83] !== t31 || $[84] !== t32 || $[85] !== t37 || $[86] !== t38) {
            t18 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "border-b p-3",
                style: t29,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    href: "/dashboard/profile",
                    prefetch: true,
                    onClick: t30,
                    title: t31,
                    className: t32,
                    children: [
                        t37,
                        t38
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 693,
                    columnNumber: 55
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 693,
                columnNumber: 13
            }, this);
            $[82] = t30;
            $[83] = t31;
            $[84] = t32;
            $[85] = t37;
            $[86] = t38;
            $[87] = t18;
        } else {
            t18 = $[87];
        }
        t14 = "flex-1 space-y-1 overflow-y-auto p-3";
        let t39;
        if ($[88] !== navigatingTo || $[89] !== pathname || $[90] !== router || $[91] !== sidebarOpen || $[92] !== t) {
            t39 = ({
                "DashboardLayout[navItems.map()]": (item_4)=>{
                    const isActive = navigatingTo ? navigatingTo === item_4.path : pathname === item_4.path;
                    const label = item_4.labelKey ? t(item_4.labelKey) : item_4.label;
                    const Icon = item_4.icon;
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: item_4.path,
                        prefetch: true,
                        onMouseEnter: {
                            "DashboardLayout[navItems.map() > <Link>.onMouseEnter]": ()=>{
                                ;
                                try {
                                    router.prefetch(item_4.path);
                                } catch (t40) {
                                    const e_3 = t40;
                                }
                            }
                        }["DashboardLayout[navItems.map() > <Link>.onMouseEnter]"],
                        onTouchStart: {
                            "DashboardLayout[navItems.map() > <Link>.onTouchStart]": ()=>{
                                ;
                                try {
                                    router.prefetch(item_4.path);
                                } catch (t41) {
                                    const e_4 = t41;
                                }
                            }
                        }["DashboardLayout[navItems.map() > <Link>.onTouchStart]"],
                        onClick: {
                            "DashboardLayout[navItems.map() > <Link>.onClick]": ()=>{
                                if (item_4.path !== pathname) {
                                    setNavigatingTo(item_4.path);
                                }
                            }
                        }["DashboardLayout[navItems.map() > <Link>.onClick]"],
                        title: !sidebarOpen ? label : undefined,
                        className: `group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-100 ${item_4.hideOnDesktop ? "md:hidden" : ""} ${isActive ? "font-bold shadow-xs" : "font-medium hover:bg-amber-950/5"}`,
                        style: isActive ? {
                            background: "var(--bg-muted)",
                            color: "var(--ink)"
                        } : {
                            color: "var(--ink-soft)"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                size: 19,
                                className: `shrink-0 transition-colors ${isActive ? "text-amber-600" : "text-[var(--ink-mute)] group-hover:text-amber-600"}`,
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 740,
                                columnNumber: 14
                            }, this),
                            sidebarOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "truncate",
                                children: label
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 740,
                                columnNumber: 193
                            }, this)
                        ]
                    }, item_4.path, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 711,
                        columnNumber: 18
                    }, this);
                }
            })["DashboardLayout[navItems.map()]"];
            $[88] = navigatingTo;
            $[89] = pathname;
            $[90] = router;
            $[91] = sidebarOpen;
            $[92] = t;
            $[93] = t39;
        } else {
            t39 = $[93];
        }
        t15 = navItems.map(t39);
        $[35] = language;
        $[36] = navigatingTo;
        $[37] = pathname;
        $[38] = router;
        $[39] = sidebarOpen;
        $[40] = t;
        $[41] = user.name;
        $[42] = user.role;
        $[43] = user.walletAddress;
        $[44] = t14;
        $[45] = t15;
        $[46] = t16;
        $[47] = t17;
        $[48] = t18;
        $[49] = t19;
        $[50] = t20;
        $[51] = t21;
    } else {
        t14 = $[44];
        t15 = $[45];
        t16 = $[46];
        t17 = $[47];
        t18 = $[48];
        t19 = $[49];
        t20 = $[50];
        t21 = $[51];
    }
    let t22;
    if ($[94] !== t14 || $[95] !== t15) {
        t22 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
            className: t14,
            children: t15
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 782,
            columnNumber: 11
        }, this);
        $[94] = t14;
        $[95] = t15;
        $[96] = t22;
    } else {
        t22 = $[96];
    }
    let t23;
    if ($[97] === Symbol.for("react.memo_cache_sentinel")) {
        t23 = {
            borderColor: "var(--line)"
        };
        $[97] = t23;
    } else {
        t23 = $[97];
    }
    let t24;
    if ($[98] !== language || $[99] !== logout || $[100] !== sidebarOpen || $[101] !== t) {
        t24 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "border-t p-3",
            style: t23,
            children: sidebarOpen ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/",
                        className: "group flex flex-1 items-center justify-center gap-2 rounded-xl border py-2 px-2.5 text-xs font-semibold whitespace-nowrap transition-all hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900",
                        style: {
                            borderColor: "var(--line)",
                            color: "var(--ink-soft)"
                        },
                        title: language === "hi" ? "\u092E\u0941\u0916\u094D\u092F \u092A\u0943\u0937\u094D\u0920 (/)" : "Home (/)",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__["House"], {
                                size: 15,
                                className: "shrink-0 text-[var(--ink-mute)] group-hover:text-amber-600 transition-colors"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 803,
                                columnNumber: 121
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: language === "hi" ? "\u0939\u094B\u092E" : "Home"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 803,
                                columnNumber: 229
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 800,
                        columnNumber: 109
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: logout,
                        className: "group flex flex-1 items-center justify-center gap-2 rounded-xl border py-2 px-2.5 text-xs font-semibold whitespace-nowrap transition-all hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700",
                        style: {
                            borderColor: "var(--line-strong)",
                            color: "var(--ink)"
                        },
                        title: t("logout"),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                size: 15,
                                className: "shrink-0 text-[var(--ink-mute)] group-hover:text-rose-600 transition-colors"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 806,
                                columnNumber: 32
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: t("logout")
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 806,
                                columnNumber: 140
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 803,
                        columnNumber: 300
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 800,
                columnNumber: 68
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col items-center gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: {
                            "DashboardLayout[<button>.onClick]": ()=>setSidebarOpen(true)
                        }["DashboardLayout[<button>.onClick]"],
                        className: "group flex h-10 w-10 items-center justify-center rounded-xl border bg-white shadow-2xs hover:bg-[var(--bg-muted)] hover:border-amber-400 text-[var(--ink-soft)] hover:text-amber-700 transition-all cursor-pointer",
                        style: {
                            borderColor: "var(--line)"
                        },
                        title: language === "hi" ? "\u0938\u093E\u0907\u0921\u092C\u093E\u0930 \u0916\u094B\u0932\u0947\u0902 (Ctrl + \\)" : "Expand Sidebar (Ctrl + \\)",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevrons$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronsRight$3e$__["ChevronsRight"], {
                            size: 18,
                            className: "shrink-0 text-[var(--ink-mute)] group-hover:text-amber-600 transition-colors"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 810,
                            columnNumber: 159
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 806,
                        columnNumber: 234
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/",
                        className: "group flex h-9 w-9 items-center justify-center rounded-xl border border-transparent hover:bg-amber-50 hover:border-amber-200 text-[var(--ink-mute)] hover:text-amber-600 transition-all cursor-pointer",
                        title: "Home",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__["House"], {
                            size: 16,
                            className: "shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 810,
                            columnNumber: 523
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 810,
                        columnNumber: 284
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: logout,
                        className: "group flex h-9 w-9 items-center justify-center rounded-xl border border-transparent hover:bg-rose-50 hover:border-rose-200 text-[var(--ink-mute)] hover:text-rose-600 transition-all cursor-pointer",
                        title: t("logout"),
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                            size: 16,
                            className: "shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 810,
                            columnNumber: 837
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 810,
                        columnNumber: 570
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 806,
                columnNumber: 184
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 800,
            columnNumber: 11
        }, this);
        $[98] = language;
        $[99] = logout;
        $[100] = sidebarOpen;
        $[101] = t;
        $[102] = t24;
    } else {
        t24 = $[102];
    }
    let t25;
    if ($[103] !== t16 || $[104] !== t17 || $[105] !== t18 || $[106] !== t22 || $[107] !== t24) {
        t25 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
            className: t16,
            children: [
                t17,
                t18,
                t22,
                t24
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 821,
            columnNumber: 11
        }, this);
        $[103] = t16;
        $[104] = t17;
        $[105] = t18;
        $[106] = t22;
        $[107] = t24;
        $[108] = t25;
    } else {
        t25 = $[108];
    }
    let t26;
    if ($[109] === Symbol.for("react.memo_cache_sentinel")) {
        t26 = {
            borderColor: "var(--line)"
        };
        $[109] = t26;
    } else {
        t26 = $[109];
    }
    let t27;
    if ($[110] !== navigatingTo) {
        t27 = navigatingTo && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "h-[2.5px] w-full bg-gray-100 overflow-hidden",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-300 animate-[navprogress_1.2s_ease-in-out_infinite] rounded-full",
                style: {
                    width: "40%"
                }
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 842,
                columnNumber: 89
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 842,
            columnNumber: 27
        }, this);
        $[110] = navigatingTo;
        $[111] = t27;
    } else {
        t27 = $[111];
    }
    let t28;
    if ($[112] !== sidebarOpen) {
        t28 = ({
            "DashboardLayout[<button>.onClick]": ()=>setSidebarOpen(!sidebarOpen)
        })["DashboardLayout[<button>.onClick]"];
        $[112] = sidebarOpen;
        $[113] = t28;
    } else {
        t28 = $[113];
    }
    let t29;
    if ($[114] === Symbol.for("react.memo_cache_sentinel")) {
        t29 = {
            color: "var(--ink-soft)"
        };
        $[114] = t29;
    } else {
        t29 = $[114];
    }
    let t30;
    if ($[115] !== sidebarOpen) {
        t30 = sidebarOpen ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
            size: 20
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 871,
            columnNumber: 25
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
            size: 20
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 871,
            columnNumber: 43
        }, this);
        $[115] = sidebarOpen;
        $[116] = t30;
    } else {
        t30 = $[116];
    }
    let t31;
    if ($[117] !== t28 || $[118] !== t30) {
        t31 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            onClick: t28,
            className: "rounded-lg p-2 transition-colors hover:bg-gray-100 md:hidden",
            style: t29,
            "aria-label": "Toggle sidebar",
            children: t30
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 879,
            columnNumber: 11
        }, this);
        $[117] = t28;
        $[118] = t30;
        $[119] = t31;
    } else {
        t31 = $[119];
    }
    let t32;
    if ($[120] !== t || $[121] !== user.role) {
        t32 = user.role === "BEEKEEPER" ? t("dashboardTitle") : ROLE_NAMES[user.role];
        $[120] = t;
        $[121] = user.role;
        $[122] = t32;
    } else {
        t32 = $[122];
    }
    let t33;
    if ($[123] !== t32) {
        t33 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
            className: "text-sm sm:text-base font-bold text-gray-900 truncate",
            children: t32
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 897,
            columnNumber: 11
        }, this);
        $[123] = t32;
        $[124] = t33;
    } else {
        t33 = $[124];
    }
    let t34;
    if ($[125] !== t || $[126] !== user.role || $[127] !== wallet.isConnected || $[128] !== wallet.isCorrectNetwork) {
        t34 = user.role === "BEEKEEPER" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 text-xs font-semibold text-emerald-800",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 197
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "KVIC Sonipat Node · Active"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 267
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 905,
            columnNumber: 39
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50/90 text-xs font-medium text-gray-700",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "text-gray-500",
                    children: [
                        t("wallet.network"),
                        ":"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 462
                }, this),
                wallet.isConnected ? wallet.isCorrectNetwork ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "flex items-center gap-1.5 font-semibold text-emerald-700",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 905,
                            columnNumber: 646
                        }, this),
                        "Sepolia"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 571
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "flex items-center gap-1.5 font-semibold text-rose-600",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-2 w-2 rounded-full bg-rose-500"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 905,
                            columnNumber: 805
                        }, this),
                        "Wrong Network"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 733
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "flex items-center gap-1.5 font-medium text-gray-500",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-2 w-2 rounded-full bg-gray-400"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 905,
                            columnNumber: 951
                        }, this),
                        "Disconnected"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 905,
                    columnNumber: 881
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 905,
            columnNumber: 315
        }, this);
        $[125] = t;
        $[126] = user.role;
        $[127] = wallet.isConnected;
        $[128] = wallet.isCorrectNetwork;
        $[129] = t34;
    } else {
        t34 = $[129];
    }
    let t35;
    if ($[130] !== t31 || $[131] !== t33 || $[132] !== t34) {
        t35 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-3 sm:gap-4",
            children: [
                t31,
                t33,
                t34
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 916,
            columnNumber: 11
        }, this);
        $[130] = t31;
        $[131] = t33;
        $[132] = t34;
        $[133] = t35;
    } else {
        t35 = $[133];
    }
    let t36;
    if ($[134] !== isBeekeeper) {
        t36 = isBeekeeper && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$ui$2f$BeekeeperVoiceButton$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 926,
            columnNumber: 26
        }, this);
        $[134] = isBeekeeper;
        $[135] = t36;
    } else {
        t36 = $[135];
    }
    let t37;
    if ($[136] !== cycleLanguage) {
        t37 = ({
            "DashboardLayout[<button>.onClick]": ()=>cycleLanguage()
        })["DashboardLayout[<button>.onClick]"];
        $[136] = cycleLanguage;
        $[137] = t37;
    } else {
        t37 = $[137];
    }
    let t38;
    if ($[138] !== t) {
        t38 = t("language");
        $[138] = t;
        $[139] = t38;
    } else {
        t38 = $[139];
    }
    let t39;
    if ($[140] === Symbol.for("react.memo_cache_sentinel")) {
        t39 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
            name: "language",
            size: 15,
            ariaLabel: ""
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 952,
            columnNumber: 11
        }, this);
        $[140] = t39;
    } else {
        t39 = $[140];
    }
    let t40;
    if ($[141] !== t) {
        t40 = t("lang.toggle");
        $[141] = t;
        $[142] = t40;
    } else {
        t40 = $[142];
    }
    let t41;
    if ($[143] !== t40) {
        t41 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            children: t40
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 967,
            columnNumber: 11
        }, this);
        $[143] = t40;
        $[144] = t41;
    } else {
        t41 = $[144];
    }
    let t42;
    if ($[145] !== t37 || $[146] !== t38 || $[147] !== t41) {
        t42 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            onClick: t37,
            className: "inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs shrink-0",
            "aria-label": t38,
            children: [
                t39,
                t41
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 975,
            columnNumber: 11
        }, this);
        $[145] = t37;
        $[146] = t38;
        $[147] = t41;
        $[148] = t42;
    } else {
        t42 = $[148];
    }
    let t43;
    if ($[149] !== t || $[150] !== wallet) {
        t43 = wallet.isConnected ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-2 shrink-0",
            children: [
                !wallet.isCorrectNetwork && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    onClick: wallet.switchNetwork,
                    className: "inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors shadow-xs cursor-pointer",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            name: "warn",
                            size: 14,
                            ariaLabel: ""
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 985,
                            columnNumber: 346
                        }, this),
                        " Switch Network"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 985,
                    columnNumber: 111
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    onClick: wallet.openModal,
                    className: "inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 px-3 text-xs font-mono font-semibold text-gray-800 shadow-xs transition-colors cursor-pointer",
                    title: "View wallet details",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-2 w-2 rounded-full bg-emerald-500"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 985,
                            columnNumber: 698
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: wallet.shortAddress
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 985,
                            columnNumber: 754
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 985,
                    columnNumber: 417
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 985,
            columnNumber: 32
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-2 shrink-0",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: {
                    "DashboardLayout[<button>.onClick]": ()=>{
                        if (!wallet.hasMetaMask || wallet.isConnecting) {
                            wallet.openModal();
                        } else {
                            wallet.connect();
                        }
                    }
                }["DashboardLayout[<button>.onClick]"],
                className: `inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${wallet.isConnecting ? "bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200 active:scale-[0.98] shadow-xs" : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-sm hover:shadow-md active:scale-[0.98] border-amber-600/30"}`,
                title: wallet.isConnecting ? "Approval pending in MetaMask - Click to view status or cancel" : undefined,
                children: wallet.isConnecting ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "relative flex h-2.5 w-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                    lineNumber: 993,
                                    columnNumber: 671
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-600"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                    lineNumber: 993,
                                    columnNumber: 776
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 993,
                            columnNumber: 627
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: t("wallet.connecting")
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 993,
                            columnNumber: 862
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 993,
                    columnNumber: 625
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            name: "wallet",
                            size: 15,
                            ariaLabel: ""
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 993,
                            columnNumber: 907
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: t("wallet.connect")
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                            lineNumber: 993,
                            columnNumber: 955
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                    lineNumber: 993,
                    columnNumber: 905
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                lineNumber: 985,
                columnNumber: 856
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 985,
            columnNumber: 806
        }, this);
        $[149] = t;
        $[150] = wallet;
        $[151] = t43;
    } else {
        t43 = $[151];
    }
    let t44;
    if ($[152] !== t36 || $[153] !== t42 || $[154] !== t43) {
        t44 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-2 sm:gap-3 shrink-0",
            children: [
                t36,
                t42,
                t43
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1002,
            columnNumber: 11
        }, this);
        $[152] = t36;
        $[153] = t42;
        $[154] = t43;
        $[155] = t44;
    } else {
        t44 = $[155];
    }
    let t45;
    if ($[156] !== t35 || $[157] !== t44) {
        t45 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8",
            children: [
                t35,
                t44
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1012,
            columnNumber: 11
        }, this);
        $[156] = t35;
        $[157] = t44;
        $[158] = t45;
    } else {
        t45 = $[158];
    }
    let t46;
    if ($[159] !== t27 || $[160] !== t45) {
        t46 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
            className: "sticky top-0 z-20 flex flex-col shrink-0 border-b bg-white/95 backdrop-blur-md shadow-xs",
            style: t26,
            children: [
                t27,
                t45
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1021,
            columnNumber: 11
        }, this);
        $[159] = t27;
        $[160] = t45;
        $[161] = t46;
    } else {
        t46 = $[161];
    }
    const t47 = `p-4 sm:p-6 lg:p-8 flex-1 ${isBeekeeper ? "pb-24 md:pb-12" : ""}`;
    let t48;
    if ($[162] !== children) {
        t48 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto max-w-6xl min-w-0",
            children: children
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1031,
            columnNumber: 11
        }, this);
        $[162] = children;
        $[163] = t48;
    } else {
        t48 = $[163];
    }
    let t49;
    if ($[164] !== t47 || $[165] !== t48) {
        t49 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: t47,
            children: t48
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1039,
            columnNumber: 11
        }, this);
        $[164] = t47;
        $[165] = t48;
        $[166] = t49;
    } else {
        t49 = $[166];
    }
    let t50;
    if ($[167] !== t46 || $[168] !== t49) {
        t50 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            className: "flex min-w-0 flex-1 flex-col",
            children: [
                t46,
                t49
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1048,
            columnNumber: 11
        }, this);
        $[167] = t46;
        $[168] = t49;
        $[169] = t50;
    } else {
        t50 = $[169];
    }
    let t51;
    if ($[170] !== t19 || $[171] !== t20 || $[172] !== t25 || $[173] !== t50) {
        t51 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: t19,
            children: [
                t20,
                t25,
                t50
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1057,
            columnNumber: 11
        }, this);
        $[170] = t19;
        $[171] = t20;
        $[172] = t25;
        $[173] = t50;
        $[174] = t51;
    } else {
        t51 = $[174];
    }
    let t52;
    if ($[175] !== isBeekeeper) {
        t52 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$Footer$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
            isBeekeeper: isBeekeeper
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1068,
            columnNumber: 11
        }, this);
        $[175] = isBeekeeper;
        $[176] = t52;
    } else {
        t52 = $[176];
    }
    let t53;
    if ($[177] === Symbol.for("react.memo_cache_sentinel")) {
        t53 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$wallet$2f$WalletGuideModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1076,
            columnNumber: 11
        }, this);
        $[177] = t53;
    } else {
        t53 = $[177];
    }
    let t54;
    if ($[178] !== isBeekeeper || $[179] !== navigatingTo || $[180] !== pathname || $[181] !== router || $[182] !== t) {
        t54 = isBeekeeper && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
            className: "fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-gray-200 bg-white/95 backdrop-blur-md px-2 md:hidden shadow-lg",
            "aria-label": t("dashboardTitle"),
            children: BK_TABS.map({
                "DashboardLayout[BK_TABS.map()]": (tab_0)=>{
                    const effectivePath = navigatingTo || pathname;
                    const isActive_0 = tab_0.path === "/dashboard/beekeeper" ? effectivePath === tab_0.path : effectivePath.startsWith(tab_0.path);
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: tab_0.path,
                        prefetch: true,
                        onMouseEnter: {
                            "DashboardLayout[BK_TABS.map() > <Link>.onMouseEnter]": ()=>{
                                ;
                                try {
                                    router.prefetch(tab_0.path);
                                } catch (t55) {
                                    const e_5 = t55;
                                }
                            }
                        }["DashboardLayout[BK_TABS.map() > <Link>.onMouseEnter]"],
                        onTouchStart: {
                            "DashboardLayout[BK_TABS.map() > <Link>.onTouchStart]": ()=>{
                                ;
                                try {
                                    router.prefetch(tab_0.path);
                                } catch (t56) {
                                    const e_6 = t56;
                                }
                            }
                        }["DashboardLayout[BK_TABS.map() > <Link>.onTouchStart]"],
                        onClick: {
                            "DashboardLayout[BK_TABS.map() > <Link>.onClick]": ()=>{
                                if (tab_0.path !== pathname) {
                                    setNavigatingTo(tab_0.path);
                                }
                            }
                        }["DashboardLayout[BK_TABS.map() > <Link>.onClick]"],
                        className: `flex flex-col items-center justify-center gap-1 flex-1 py-1 text-[11px] font-medium transition-colors duration-100 ${isActive_0 ? "text-gray-900 font-bold" : "text-gray-500 hover:text-gray-800"}`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$components$2f$icons$2f$AppIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                name: tab_0.icon,
                                size: 20,
                                ariaLabel: ""
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 1111,
                                columnNumber: 274
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: t(tab_0.key)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                                lineNumber: 1111,
                                columnNumber: 326
                            }, this)
                        ]
                    }, tab_0.path, true, {
                        fileName: "[project]/apps/web/app/dashboard/layout.tsx",
                        lineNumber: 1087,
                        columnNumber: 18
                    }, this);
                }
            }["DashboardLayout[BK_TABS.map()]"])
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1083,
            columnNumber: 26
        }, this);
        $[178] = isBeekeeper;
        $[179] = navigatingTo;
        $[180] = pathname;
        $[181] = router;
        $[182] = t;
        $[183] = t54;
    } else {
        t54 = $[183];
    }
    let t55;
    if ($[184] !== t21 || $[185] !== t51 || $[186] !== t52 || $[187] !== t54) {
        t55 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: t21,
            children: [
                t51,
                t52,
                t53,
                t54
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/layout.tsx",
            lineNumber: 1125,
            columnNumber: 11
        }, this);
        $[184] = t21;
        $[185] = t51;
        $[186] = t52;
        $[187] = t54;
        $[188] = t55;
    } else {
        t55 = $[188];
    }
    return t55;
}
_s(DashboardLayout, "qREcF8aDQwjY6Wlh98kLuRvpqiA=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"]
    ];
});
_c = DashboardLayout;
function _DashboardLayoutDivOnClickSetSidebarOpen(prev_0) {
    return !prev_0;
}
function _DashboardLayoutAnonymous(item_3) {
    return item_3.path !== "/dashboard/profile";
}
function _DashboardLayoutUseEffectHandleKeyDownSetSidebarOpen(prev) {
    return !prev;
}
function _DashboardLayoutUseEffectAnonymous(item_0) {
    return !item_0.hideOnDesktop;
}
var _c;
__turbopack_context__.k.register(_c, "DashboardLayout");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/Footer.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Footer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$heart$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Heart$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/heart.mjs [app-client] (ecmascript) <export default as Heart>");
"use client";
;
;
;
function Footer(t0) {
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(5);
    if ($[0] !== "4d2458a4661338092e5c57248b5887fc756f607a75b7e62515469ad2d49d41d5") {
        for(let $i = 0; $i < 5; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "4d2458a4661338092e5c57248b5887fc756f607a75b7e62515469ad2d49d41d5";
    }
    const { className: t1, isBeekeeper: t2 } = t0;
    const className = t1 === undefined ? "" : t1;
    const isBeekeeper = t2 === undefined ? false : t2;
    const t3 = `w-full shrink-0 border-t border-amber-400/40 bg-gradient-to-r from-amber-700 via-orange-600 to-amber-700 text-white py-3.5 px-4 sm:px-6 select-none shadow-md ${isBeekeeper ? "mb-16 md:mb-0" : ""} ${className}`;
    let t4;
    if ($[1] === Symbol.for("react.memo_cache_sentinel")) {
        t4 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-white",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "tracking-widest drop-shadow-xs",
                    children: "Honey Traceability & Biosecurity"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 100
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "text-amber-200 hidden sm:inline",
                    children: "·"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 192
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "tracking-wider",
                    children: "Crafted with"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 250
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$heart$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Heart$3e$__["Heart"], {
                    size: 13,
                    className: "fill-white text-white inline-block mx-0.5 animate-pulse"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 302
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "in India"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 389
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "text-sm leading-none ml-0.5",
                    children: "🇮🇳"
                }, void 0, false, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 26,
                    columnNumber: 410
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/Footer.tsx",
            lineNumber: 26,
            columnNumber: 10
        }, this);
        $[1] = t4;
    } else {
        t4 = $[1];
    }
    let t5;
    if ($[2] === Symbol.for("react.memo_cache_sentinel")) {
        t5 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider",
            children: [
                t4,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[10px] sm:text-[11px] font-medium tracking-normal normal-case text-amber-100",
                    children: [
                        "© ",
                        new Date().getFullYear(),
                        " HoneyChain · KVIC Honey Mission · All Rights Reserved"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/components/Footer.tsx",
                    lineNumber: 33,
                    columnNumber: 153
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/Footer.tsx",
            lineNumber: 33,
            columnNumber: 10
        }, this);
        $[2] = t5;
    } else {
        t5 = $[2];
    }
    let t6;
    if ($[3] !== t3) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
            className: t3,
            children: t5
        }, void 0, false, {
            fileName: "[project]/apps/web/components/Footer.tsx",
            lineNumber: 40,
            columnNumber: 10
        }, this);
        $[3] = t3;
        $[4] = t6;
    } else {
        t6 = $[4];
    }
    return t6;
}
_c = Footer;
var _c;
__turbopack_context__.k.register(_c, "Footer");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/icons/AppIcon.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AppIcon",
    ()=>AppIcon,
    "default",
    ()=>__TURBOPACK__default__export__,
    "iconLabel",
    ()=>iconLabel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
/**
 * HoneyChain v2 icon registry (content.md §1).
 * One glyph = one meaning, everywhere, forever.
 * Components consume <AppIcon name="key" /> — never inline a Lucide
 * icon for a meaning listed here. Adding a meaning: add it to
 * content.md §1 first, then here.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/house.mjs [app-client] (ecmascript) <export default as House>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$hexagon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Hexagon$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/hexagon.mjs [app-client] (ecmascript) <export default as Hexagon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scan$2d$line$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScanLine$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/scan-line.mjs [app-client] (ecmascript) <export default as ScanLine>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$radio$2d$tower$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RadioTower$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/radio-tower.mjs [app-client] (ecmascript) <export default as RadioTower>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/brain.mjs [app-client] (ecmascript) <export default as Brain>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/package.mjs [app-client] (ecmascript) <export default as Package>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$round$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserRound$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/user-round.mjs [app-client] (ecmascript) <export default as UserRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgeCheck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/badge-check.mjs [app-client] (ecmascript) <export default as BadgeCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleCheck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CircleCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TriangleAlert$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs [app-client] (ecmascript) <export default as TriangleAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$dashed$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleDashed$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-dashed.mjs [app-client] (ecmascript) <export default as CircleDashed>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/arrow-right-left.mjs [app-client] (ecmascript) <export default as ArrowRightLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/download.mjs [app-client] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$basket$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBasket$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/shopping-basket.mjs [app-client] (ecmascript) <export default as ShoppingBasket>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/lock.mjs [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scale$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Scale$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/scale.mjs [app-client] (ecmascript) <export default as Scale>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thermometer$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Thermometer$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/thermometer.mjs [app-client] (ecmascript) <export default as Thermometer>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$droplets$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Droplets$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/droplets.mjs [app-client] (ecmascript) <export default as Droplets>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/activity.mjs [app-client] (ecmascript) <export default as Activity>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$battery$2d$low$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BatteryLow$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/battery-low.mjs [app-client] (ecmascript) <export default as BatteryLow>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$battery$2d$full$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BatteryFull$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/battery-full.mjs [app-client] (ecmascript) <export default as BatteryFull>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flask$2d$conical$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FlaskConical$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/flask-conical.mjs [app-client] (ecmascript) <export default as FlaskConical>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$factory$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Factory$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/factory.mjs [app-client] (ecmascript) <export default as Factory>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/truck.mjs [app-client] (ecmascript) <export default as Truck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/store.mjs [app-client] (ecmascript) <export default as Store>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flower$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flower2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/flower-2.mjs [app-client] (ecmascript) <export default as Flower2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/volume-2.mjs [app-client] (ecmascript) <export default as Volume2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flashlight$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flashlight$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/flashlight.mjs [app-client] (ecmascript) <export default as Flashlight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$keyboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Keyboard$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/keyboard.mjs [app-client] (ecmascript) <export default as Keyboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/arrow-right.mjs [app-client] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/arrow-left.mjs [app-client] (ecmascript) <export default as ArrowLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bell$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/bell.mjs [app-client] (ecmascript) <export default as Bell>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleHelp$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs [app-client] (ecmascript) <export default as CircleHelp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/log-out.mjs [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$languages$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Languages$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/languages.mjs [app-client] (ecmascript) <export default as Languages>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/wallet.mjs [app-client] (ecmascript) <export default as Wallet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs [app-client] (ecmascript) <export default as RefreshCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$camera$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Camera$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/camera.mjs [app-client] (ecmascript) <export default as Camera>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/folder-open.mjs [app-client] (ecmascript) <export default as FolderOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
const ICONS = {
    home: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$house$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__House$3e$__["House"],
    hives: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$hexagon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Hexagon$3e$__["Hexagon"],
    scan: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scan$2d$line$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ScanLine$3e$__["ScanLine"],
    iot: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$radio$2d$tower$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RadioTower$3e$__["RadioTower"],
    ai: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__["Brain"],
    batches: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$package$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Package$3e$__["Package"],
    profile: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$round$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserRound$3e$__["UserRound"],
    verify: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$badge$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BadgeCheck$3e$__["BadgeCheck"],
    check: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleCheck$3e$__["CircleCheck"],
    cross: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"],
    warn: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TriangleAlert$3e$__["TriangleAlert"],
    pending: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$dashed$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleDashed$3e$__["CircleDashed"],
    transfer: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"],
    receive: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"],
    sale: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shopping$2d$basket$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShoppingBasket$3e$__["ShoppingBasket"],
    "sell-done": __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"],
    weight: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$scale$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Scale$3e$__["Scale"],
    temp: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$thermometer$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Thermometer$3e$__["Thermometer"],
    humidity: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$droplets$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Droplets$3e$__["Droplets"],
    activity: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$activity$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Activity$3e$__["Activity"],
    "battery-low": __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$battery$2d$low$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BatteryLow$3e$__["BatteryLow"],
    "battery-full": __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$battery$2d$full$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BatteryFull$3e$__["BatteryFull"],
    lab: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flask$2d$conical$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FlaskConical$3e$__["FlaskConical"],
    factory: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$factory$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Factory$3e$__["Factory"],
    truck: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$truck$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Truck$3e$__["Truck"],
    store: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$store$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Store$3e$__["Store"],
    flower: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flower$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flower2$3e$__["Flower2"],
    listen: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"],
    torch: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$flashlight$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Flashlight$3e$__["Flashlight"],
    keyboard: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$keyboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Keyboard$3e$__["Keyboard"],
    next: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"],
    back: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__["ArrowLeft"],
    bell: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bell$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bell$3e$__["Bell"],
    help: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CircleHelp$3e$__["CircleHelp"],
    logout: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"],
    language: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$languages$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Languages$3e$__["Languages"],
    wallet: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"],
    refresh: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"],
    camera: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$camera$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Camera$3e$__["Camera"],
    folder: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"]
};
/** Hindi/English labels from content.md §1 (for icon+label pairs). */ const LABELS = {
    home: {
        hi: "होम",
        en: "Home"
    },
    hives: {
        hi: "छत्ते",
        en: "Hives"
    },
    scan: {
        hi: "स्कैन",
        en: "Scan"
    },
    iot: {
        hi: "सेंसर",
        en: "Sensors"
    },
    ai: {
        hi: "सलाह",
        en: "Advice"
    },
    batches: {
        hi: "बैच",
        en: "Batches"
    },
    profile: {
        hi: "प्रोफ़ाइल",
        en: "Profile"
    },
    verify: {
        hi: "असली",
        en: "Verify"
    },
    check: {
        hi: "ठीक",
        en: "OK"
    },
    cross: {
        hi: "ग़लत",
        en: "FAIL"
    },
    warn: {
        hi: "चेतावनी",
        en: "Warning"
    },
    pending: {
        hi: "प्रतीक्षा",
        en: "Pending"
    },
    transfer: {
        hi: "भेजें",
        en: "Transfer"
    },
    receive: {
        hi: "स्वीकार",
        en: "Accept"
    },
    sale: {
        hi: "बिक्री",
        en: "Sale"
    },
    "sell-done": {
        hi: "बंद",
        en: "Locked"
    },
    weight: {
        hi: "वज़न",
        en: "Weight"
    },
    temp: {
        hi: "तापमान",
        en: "Temperature"
    },
    humidity: {
        hi: "नमी",
        en: "Humidity"
    },
    activity: {
        hi: "गतिविधि",
        en: "Activity"
    },
    "battery-low": {
        hi: "बैटरी कम",
        en: "Battery low"
    },
    "battery-full": {
        hi: "बैटरी",
        en: "Battery"
    },
    lab: {
        hi: "जाँच",
        en: "Lab"
    },
    factory: {
        hi: "कारखाना",
        en: "Factory"
    },
    truck: {
        hi: "ट्रक",
        en: "Transport"
    },
    store: {
        hi: "दुकान",
        en: "Store"
    },
    flower: {
        hi: "फूल",
        en: "Flower"
    },
    listen: {
        hi: "सुनें",
        en: "Listen"
    },
    torch: {
        hi: "टॉर्च",
        en: "Torch"
    },
    keyboard: {
        hi: "टाइप करें",
        en: "Type"
    },
    next: {
        hi: "आगे",
        en: "Next"
    },
    back: {
        hi: "पीछे",
        en: "Back"
    },
    bell: {
        hi: "सूचना",
        en: "Alerts"
    },
    help: {
        hi: "मदद",
        en: "Help"
    },
    logout: {
        hi: "बाहर",
        en: "Log out"
    },
    language: {
        hi: "भाषा",
        en: "Language"
    },
    wallet: {
        hi: "वॉलेट",
        en: "Wallet"
    },
    refresh: {
        hi: "फिर से",
        en: "Retry"
    },
    camera: {
        hi: "कैमरा",
        en: "Camera"
    },
    folder: {
        hi: "फ़ाइल",
        en: "File"
    }
};
function AppIcon(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(25);
    if ($[0] !== "4ca69138114f0492c7bb60ac6e4438865e16d61eba5a7ae63aff06846a062058") {
        for(let $i = 0; $i < 25; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "4ca69138114f0492c7bb60ac6e4438865e16d61eba5a7ae63aff06846a062058";
    }
    const { name, size: t1, withLabel: t2, labelPosition: t3, className: t4, ariaLabel } = t0;
    const size = t1 === undefined ? 24 : t1;
    const withLabel = t2 === undefined ? false : t2;
    const labelPosition = t3 === undefined ? "right" : t3;
    const className = t4 === undefined ? "" : t4;
    const { language } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"])();
    const Icon = ICONS[name];
    const label = LABELS[name]?.[language] ?? LABELS[name]?.en ?? "";
    if (!Icon) {
        return null;
    }
    if (!withLabel) {
        const t5 = ariaLabel ? undefined : true;
        let t6;
        if ($[1] !== Icon || $[2] !== ariaLabel || $[3] !== className || $[4] !== size || $[5] !== t5) {
            t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                size: size,
                strokeWidth: 2,
                "aria-hidden": t5,
                "aria-label": ariaLabel,
                className: className
            }, void 0, false, {
                fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
                lineNumber: 272,
                columnNumber: 12
            }, this);
            $[1] = Icon;
            $[2] = ariaLabel;
            $[3] = className;
            $[4] = size;
            $[5] = t5;
            $[6] = t6;
        } else {
            t6 = $[6];
        }
        return t6;
    }
    if (labelPosition === "below") {
        const t5 = `inline-flex flex-col items-center gap-1 ${className}`;
        let t6;
        if ($[7] !== Icon || $[8] !== size) {
            t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                size: size,
                strokeWidth: 2,
                "aria-hidden": true
            }, void 0, false, {
                fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
                lineNumber: 288,
                columnNumber: 12
            }, this);
            $[7] = Icon;
            $[8] = size;
            $[9] = t6;
        } else {
            t6 = $[9];
        }
        let t7;
        if ($[10] !== label) {
            t7 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "text-[14px] leading-none",
                children: label
            }, void 0, false, {
                fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
                lineNumber: 297,
                columnNumber: 12
            }, this);
            $[10] = label;
            $[11] = t7;
        } else {
            t7 = $[11];
        }
        let t8;
        if ($[12] !== t5 || $[13] !== t6 || $[14] !== t7) {
            t8 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: t5,
                children: [
                    t6,
                    t7
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
                lineNumber: 305,
                columnNumber: 12
            }, this);
            $[12] = t5;
            $[13] = t6;
            $[14] = t7;
            $[15] = t8;
        } else {
            t8 = $[15];
        }
        return t8;
    }
    const t5 = `inline-flex items-center gap-2 ${className}`;
    let t6;
    if ($[16] !== Icon || $[17] !== size) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
            size: size,
            strokeWidth: 2,
            "aria-hidden": true
        }, void 0, false, {
            fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
            lineNumber: 318,
            columnNumber: 10
        }, this);
        $[16] = Icon;
        $[17] = size;
        $[18] = t6;
    } else {
        t6 = $[18];
    }
    let t7;
    if ($[19] !== label) {
        t7 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: "text-[15px] font-medium",
            children: label
        }, void 0, false, {
            fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
            lineNumber: 327,
            columnNumber: 10
        }, this);
        $[19] = label;
        $[20] = t7;
    } else {
        t7 = $[20];
    }
    let t8;
    if ($[21] !== t5 || $[22] !== t6 || $[23] !== t7) {
        t8 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: t5,
            children: [
                t6,
                t7
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/icons/AppIcon.tsx",
            lineNumber: 335,
            columnNumber: 10
        }, this);
        $[21] = t5;
        $[22] = t6;
        $[23] = t7;
        $[24] = t8;
    } else {
        t8 = $[24];
    }
    return t8;
}
_s(AppIcon, "FlN/ZbmDt9Cr5Bksrso5IP5a1aE=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"]
    ];
});
_c = AppIcon;
function iconLabel(name, language) {
    return LABELS[name][language];
}
const __TURBOPACK__default__export__ = AppIcon;
var _c;
__turbopack_context__.k.register(_c, "AppIcon");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BeekeeperVoiceButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/volume-2.mjs [app-client] (ecmascript) <export default as Volume2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__VolumeX$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/volume-x.mjs [app-client] (ecmascript) <export default as VolumeX>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$BeekeeperAudioContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/BeekeeperAudioContext.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function BeekeeperVoiceButton(t0) {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(14);
    if ($[0] !== "a7b36fb978607e9506ac6b5f7236e6b87423e795805fad2d06516f750cc00663") {
        for(let $i = 0; $i < 14; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "a7b36fb978607e9506ac6b5f7236e6b87423e795805fad2d06516f750cc00663";
    }
    const { className: t1 } = t0;
    const className = t1 === undefined ? "" : t1;
    const { language } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"])();
    const isHi = language === "hi";
    const { isSpeaking, toggleSpeech } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$BeekeeperAudioContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useBeekeeperAudio"])();
    let t2;
    if ($[1] !== toggleSpeech) {
        t2 = ({
            "BeekeeperVoiceButton[<button>.onClick]": ()=>toggleSpeech()
        })["BeekeeperVoiceButton[<button>.onClick]"];
        $[1] = toggleSpeech;
        $[2] = t2;
    } else {
        t2 = $[2];
    }
    const t3 = `inline-flex h-9 items-center gap-1.5 sm:gap-2 rounded-full border px-3 sm:px-3.5 text-xs font-bold transition-all shadow-2xs select-none cursor-pointer shrink-0 active:scale-95 ${isSpeaking ? "border-amber-500 bg-gradient-to-r from-amber-500 to-amber-600 text-white animate-pulse shadow-md ring-2 ring-amber-300" : "border-amber-300/90 bg-amber-50/90 hover:bg-amber-100 text-amber-900 hover:border-amber-400 shadow-xs"} ${className}`;
    const t4 = isSpeaking ? isHi ? "\u0906\u0935\u093E\u091C\u093C \u092C\u0902\u0926 \u0915\u0930\u0947\u0902" : "Stop Audio" : isHi ? "\u092C\u094B\u0932\u0915\u0930 \u0938\u0941\u0928\u0947\u0902" : "Listen Status";
    const t5 = isSpeaking ? isHi ? "\u0906\u0935\u093E\u091C\u093C \u092C\u0902\u0926 \u0915\u0930\u0947\u0902" : "Stop Audio" : isHi ? "\u092C\u094B\u0932\u0915\u0930 \u0938\u0941\u0928\u0947\u0902" : "Listen Status";
    let t6;
    if ($[3] !== isSpeaking) {
        t6 = isSpeaking ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__VolumeX$3e$__["VolumeX"], {
            size: 15,
            className: "text-white shrink-0"
        }, void 0, false, {
            fileName: "[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx",
            lineNumber: 46,
            columnNumber: 23
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
            size: 15,
            className: "text-amber-800 shrink-0"
        }, void 0, false, {
            fileName: "[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx",
            lineNumber: 46,
            columnNumber: 79
        }, this);
        $[3] = isSpeaking;
        $[4] = t6;
    } else {
        t6 = $[4];
    }
    const t7 = isSpeaking ? isHi ? "\u0930\u094B\u0915\u0947\u0902" : "Stop" : isHi ? "\u092C\u094B\u0932\u0915\u0930 \u0938\u0941\u0928\u0947\u0902" : "Listen Status";
    let t8;
    if ($[5] !== t7) {
        t8 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: "hidden sm:inline font-bold tracking-tight",
            children: t7
        }, void 0, false, {
            fileName: "[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx",
            lineNumber: 55,
            columnNumber: 10
        }, this);
        $[5] = t7;
        $[6] = t8;
    } else {
        t8 = $[6];
    }
    let t9;
    if ($[7] !== t2 || $[8] !== t3 || $[9] !== t4 || $[10] !== t5 || $[11] !== t6 || $[12] !== t8) {
        t9 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            type: "button",
            onClick: t2,
            className: t3,
            title: t4,
            "aria-label": t5,
            children: [
                t6,
                t8
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/ui/BeekeeperVoiceButton.tsx",
            lineNumber: 63,
            columnNumber: 10
        }, this);
        $[7] = t2;
        $[8] = t3;
        $[9] = t4;
        $[10] = t5;
        $[11] = t6;
        $[12] = t8;
        $[13] = t9;
    } else {
        t9 = $[13];
    }
    return t9;
}
_s(BeekeeperVoiceButton, "KbE/kbpky2epukpXKnibsFjVDlo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$BeekeeperAudioContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useBeekeeperAudio"]
    ];
});
_c = BeekeeperVoiceButton;
var _c;
__turbopack_context__.k.register(_c, "BeekeeperVoiceButton");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/components/wallet/WalletGuideModal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WalletGuideModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useWallet.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/context/LanguageContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/wallet.mjs [app-client] (ecmascript) <export default as Wallet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/external-link.mjs [app-client] (ecmascript) <export default as ExternalLink>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs [app-client] (ecmascript) <export default as RefreshCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs [app-client] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/copy.mjs [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/check.mjs [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/shield-check.mjs [app-client] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/arrow-right-left.mjs [app-client] (ecmascript) <export default as ArrowRightLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/log-out.mjs [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/clock.mjs [app-client] (ecmascript) <export default as Clock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs [app-client] (ecmascript) <export default as HelpCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$maximize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Maximize2$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/maximize-2.mjs [app-client] (ecmascript) <export default as Maximize2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/contracts.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
function WalletGuideModal() {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(54);
    if ($[0] !== "a5c666d996c6a6f5df6ad754e977d703e5e36f4a7e8b024371cd01c70dc38394") {
        for(let $i = 0; $i < 54; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "a5c666d996c6a6f5df6ad754e977d703e5e36f4a7e8b024371cd01c70dc38394";
    }
    const wallet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"])();
    const { language, t } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"])();
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [showHelperTips, setShowHelperTips] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [recheckCount, setRecheckCount] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    let t0;
    let t1;
    if ($[1] !== wallet) {
        t0 = ({
            "WalletGuideModal[useEffect()]": ()=>{
                const handleKeyDown = {
                    "WalletGuideModal[useEffect() > handleKeyDown]": (e)=>{
                        if (e.key === "Escape" && wallet.isModalOpen) {
                            wallet.closeModal();
                        }
                    }
                }["WalletGuideModal[useEffect() > handleKeyDown]"];
                window.addEventListener("keydown", handleKeyDown);
                return ()=>window.removeEventListener("keydown", handleKeyDown);
            }
        })["WalletGuideModal[useEffect()]"];
        t1 = [
            wallet
        ];
        $[1] = wallet;
        $[2] = t0;
        $[3] = t1;
    } else {
        t0 = $[2];
        t1 = $[3];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t0, t1);
    if (!wallet.isModalOpen) {
        return null;
    }
    let t2;
    if ($[4] !== wallet.address) {
        t2 = ({
            "WalletGuideModal[handleCopy]": ()=>{
                if (!wallet.address) {
                    return;
                }
                navigator.clipboard.writeText(wallet.address);
                setCopied(true);
                setTimeout({
                    "WalletGuideModal[handleCopy > setTimeout()]": ()=>setCopied(false)
                }["WalletGuideModal[handleCopy > setTimeout()]"], 2000);
            }
        })["WalletGuideModal[handleCopy]"];
        $[4] = wallet.address;
        $[5] = t2;
    } else {
        t2 = $[5];
    }
    const handleCopy = t2;
    let t3;
    if ($[6] !== wallet) {
        t3 = ({
            "WalletGuideModal[handleRecheck]": ()=>{
                const detected = wallet.checkExtension();
                setRecheckCount(_WalletGuideModalHandleRecheckSetRecheckCount);
                if (detected) {
                    wallet.connect();
                }
            }
        })["WalletGuideModal[handleRecheck]"];
        $[6] = wallet;
        $[7] = t3;
    } else {
        t3 = $[7];
    }
    const handleRecheck = t3;
    const isHindi = language === "hi";
    let t4;
    if ($[8] !== wallet) {
        t4 = ({
            "WalletGuideModal[<div>.onClick]": (e_0)=>{
                if (e_0.target === e_0.currentTarget) {
                    wallet.closeModal();
                }
            }
        })["WalletGuideModal[<div>.onClick]"];
        $[8] = wallet;
        $[9] = t4;
    } else {
        t4 = $[9];
    }
    let t5;
    if ($[10] === Symbol.for("react.memo_cache_sentinel")) {
        t5 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md shadow-inner text-amber-50",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"], {
                className: "h-5 w-5"
            }, void 0, false, {
                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                lineNumber: 107,
                columnNumber: 135
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 107,
            columnNumber: 10
        }, this);
        $[10] = t5;
    } else {
        t5 = $[10];
    }
    let t6;
    if ($[11] !== t) {
        t6 = t("wallet.modalTitle");
        $[11] = t;
        $[12] = t6;
    } else {
        t6 = $[12];
    }
    let t7;
    if ($[13] !== t6) {
        t7 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
            id: "wallet-modal-title",
            className: "text-base font-bold tracking-tight",
            children: t6
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 122,
            columnNumber: 10
        }, this);
        $[13] = t6;
        $[14] = t7;
    } else {
        t7 = $[14];
    }
    const t8 = isHindi ? "\u0939\u0928\u0940-\u091A\u0947\u0928 \u092C\u094D\u0932\u0949\u0915\u091A\u0947\u0928 \u092A\u0939\u091A\u093E\u0928" : "HoneyChain Web3 Identity";
    let t9;
    if ($[15] !== t8) {
        t9 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-[11px] text-amber-100/90 font-medium",
            children: t8
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 131,
            columnNumber: 10
        }, this);
        $[15] = t8;
        $[16] = t9;
    } else {
        t9 = $[16];
    }
    let t10;
    if ($[17] !== t7 || $[18] !== t9) {
        t10 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-2.5",
            children: [
                t5,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        t7,
                        t9
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                    lineNumber: 139,
                    columnNumber: 58
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 139,
            columnNumber: 11
        }, this);
        $[17] = t7;
        $[18] = t9;
        $[19] = t10;
    } else {
        t10 = $[19];
    }
    let t11;
    if ($[20] === Symbol.for("react.memo_cache_sentinel")) {
        t11 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
            className: "h-5 w-5"
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 148,
            columnNumber: 11
        }, this);
        $[20] = t11;
    } else {
        t11 = $[20];
    }
    let t12;
    if ($[21] !== wallet.closeModal) {
        t12 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
            onClick: wallet.closeModal,
            className: "rounded-lg p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer",
            "aria-label": "Close modal",
            children: t11
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 155,
            columnNumber: 11
        }, this);
        $[21] = wallet.closeModal;
        $[22] = t12;
    } else {
        t12 = $[22];
    }
    let t13;
    if ($[23] !== t10 || $[24] !== t12) {
        t13 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 px-6 py-4 text-white flex items-center justify-between",
            children: [
                t10,
                t12
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 163,
            columnNumber: 11
        }, this);
        $[23] = t10;
        $[24] = t12;
        $[25] = t13;
    } else {
        t13 = $[25];
    }
    let t14;
    if ($[26] !== copied || $[27] !== handleCopy || $[28] !== handleRecheck || $[29] !== isHindi || $[30] !== recheckCount || $[31] !== showHelperTips || $[32] !== t || $[33] !== wallet.address || $[34] !== wallet.cancelConnect || $[35] !== wallet.closeModal || $[36] !== wallet.connect || $[37] !== wallet.disconnect || $[38] !== wallet.error || $[39] !== wallet.errorType || $[40] !== wallet.hasMetaMask || $[41] !== wallet.isBrave || $[42] !== wallet.isConnected || $[43] !== wallet.isConnecting || $[44] !== wallet.isCorrectNetwork || $[45] !== wallet.requestPermissions || $[46] !== wallet.switchNetwork) {
        t14 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-6",
            children: !wallet.hasMetaMask || wallet.errorType === "NOT_INSTALLED" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3.5 rounded-xl bg-amber-50/90 border border-amber-200/70 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white shadow-xs",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                                    className: "h-5 w-5"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 172,
                                    columnNumber: 335
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 223
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-amber-950",
                                        children: t("wallet.notInstalledTitle")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 381
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-0.5 text-xs text-amber-800 leading-relaxed",
                                        children: t("wallet.notInstalledDesc")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 466
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 376
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 122
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-[11px] font-bold uppercase tracking-wider text-stone-500 px-0.5",
                                children: isHindi ? "\u0936\u0941\u0930\u0942 \u0915\u0930\u0928\u0947 \u0915\u0947 3 \u0906\u0938\u093E\u0928 \u0915\u0926\u092E" : "3 Simple Steps to Get Started"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 600
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white",
                                        children: "1"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 942
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "font-bold text-stone-900",
                                                children: t("wallet.step1Title")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1098
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-stone-600 mt-0.5",
                                                children: t("wallet.step1Desc")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1166
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 1073
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 848
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white",
                                        children: "2"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 1336
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "font-bold text-stone-900",
                                                children: t("wallet.step2Title")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1492
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-stone-600 mt-0.5",
                                                children: t("wallet.step2Desc")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1560
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 1467
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 1242
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white",
                                        children: "3"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 1730
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-xs",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "font-bold text-stone-900",
                                                children: t("wallet.step3Title")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1886
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-stone-600 mt-0.5",
                                                children: t("wallet.step3Desc")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 1954
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 1861
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 1636
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 573
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2 flex flex-col sm:flex-row gap-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: "https://metamask.io/download/",
                                target: "_blank",
                                rel: "noopener noreferrer",
                                className: "flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-4 text-xs font-bold text-white shadow-md hover:shadow-lg transition-all active:scale-[0.98] text-center",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__["ExternalLink"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 2449
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: t("wallet.downloadBtn")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 2485
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 2092
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleRecheck,
                                className: "inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-4 text-xs font-semibold text-stone-700 shadow-xs transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 2785
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: t("wallet.checkAgain")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 2822
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 2527
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 2036
                    }, this),
                    recheckCount > 0 && !wallet.hasMetaMask && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-[11px] text-center text-rose-600 font-medium animate-pulse",
                        children: isHindi ? "\u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u0905\u092D\u0940 \u092D\u0940 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964 \u0915\u0943\u092A\u092F\u093E \u090F\u0915\u094D\u0938\u091F\u0947\u0902\u0936\u0928 \u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0915\u0930\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u092A\u0947\u091C \u0930\u093F\u092B\u094D\u0930\u0947\u0936 (F5) \u0915\u0930\u0947\u0902\u0964" : "MetaMask not detected yet. After installing, please refresh the page (F5)."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 2918
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                lineNumber: 172,
                columnNumber: 95
            }, this) : wallet.isConnected ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-xs shrink-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                    className: "h-5 w-5"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 172,
                                    columnNumber: 3790
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 3676
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-emerald-950",
                                        children: t("wallet.connected")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 3837
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-emerald-700",
                                        children: isHindi ? "\u0906\u092A\u0915\u0940 \u092A\u0939\u091A\u093E\u0928 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0942\u092A \u0938\u0947 \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0939\u0948\u0964" : "Your Web3 wallet is active and authenticated."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 3916
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 3832
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 3578
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[11px] font-semibold uppercase tracking-wider text-stone-500",
                                children: isHindi ? "\u0935\u0949\u0932\u0947\u091F \u092A\u0924\u093E" : "Wallet Address"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 4323
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between gap-2 rounded-lg bg-white border border-stone-200/80 px-3 py-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono text-xs font-semibold text-stone-800 break-all select-all",
                                        children: wallet.address
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 4610
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: handleCopy,
                                        className: "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors shrink-0 cursor-pointer",
                                        title: t("wallet.copyAddress"),
                                        children: copied ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                    className: "h-3.5 w-3.5 text-emerald-600"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                    lineNumber: 172,
                                                    columnNumber: 4953
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-emerald-700",
                                                    children: t("wallet.copied")
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                    lineNumber: 172,
                                                    columnNumber: 5003
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 4951
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                    lineNumber: 172,
                                                    columnNumber: 5073
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: t("wallet.copyAddress")
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                    lineNumber: 172,
                                                    columnNumber: 5105
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 5071
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 4719
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 4496
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 4240
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/80 p-3 text-xs",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-stone-600 font-medium",
                                children: [
                                    isHindi ? "\u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0938\u094D\u0925\u093F\u0924\u093F" : "Network Status",
                                    ":"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 5281
                            }, this),
                            wallet.isCorrectNetwork ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-md",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "h-2 w-2 rounded-full bg-emerald-500"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 5596
                                    }, this),
                                    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].networkName
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 5473
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1 font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                className: "h-3 w-3"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 5843
                                            }, this),
                                            t("wallet.wrongNetwork")
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 5731
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: wallet.switchNetwork,
                                        className: "inline-flex items-center gap-1 rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-white transition-colors cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRightLeft$3e$__["ArrowRightLeft"], {
                                                className: "h-3 w-3"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 6110
                                            }, this),
                                            t("wallet.switchNetwork")
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 5913
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 5690
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 5168
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2 flex justify-between items-center gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: wallet.disconnect,
                                className: "inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 6501
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: t("wallet.disconnect")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 6535
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 6259
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: wallet.closeModal,
                                className: "rounded-xl bg-stone-800 hover:bg-stone-900 text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer",
                                children: t("action.close")
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 6581
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 6197
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                lineNumber: 172,
                columnNumber: 3551
            }, this) : wallet.isConnecting ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-4 text-center py-1",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative mx-auto flex h-16 w-16 items-center justify-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-30"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 6944
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute inline-flex h-14 w-14 animate-pulse rounded-full bg-amber-100"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 7049
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-lg",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wallet$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Wallet$3e$__["Wallet"], {
                                    className: "h-6 w-6 animate-bounce"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 172,
                                    columnNumber: 7290
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 7140
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 6867
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-base font-bold text-stone-900",
                                children: t("wallet.connectingTitle")
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 7352
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-0.5 text-xs text-stone-500",
                                children: isHindi ? "\u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u090F\u0915\u094D\u0938\u091F\u0947\u0902\u0936\u0928 \u092E\u0947\u0902 \u0905\u0928\u0941\u092E\u0924\u093F \u0915\u0940 \u092A\u094D\u0930\u0924\u0940\u0915\u094D\u0937\u093E \u0915\u0940 \u091C\u093E \u0930\u0939\u0940 \u0939\u0948\u0964" : "Waiting for approval in your MetaMask browser extension."
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 7437
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 7347
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded-xl border border-amber-300 bg-amber-50/95 p-3.5 text-left space-y-2 shadow-xs",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-2.5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xl select-none",
                                    children: "🦊"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 172,
                                    columnNumber: 8009
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-xs text-amber-950 leading-relaxed font-medium",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "font-bold text-sm text-amber-900",
                                            children: isHindi ? "\u091F\u0942\u0932\u092C\u093E\u0930 \u092E\u0947\u0902 \uD83E\uDD8A \u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u0906\u0907\u0915\u0928 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0915\u0930\u0947\u0902" : "Click the \uD83E\uDD8A MetaMask Icon in Your Toolbar"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 8124
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-stone-700",
                                            children: isHindi ? "\u092C\u094D\u0930\u093E\u0909\u091C\u093C\u0930 (Brave / Chrome) \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u093E\u0930\u0923\u094B\u0902 \u0938\u0947 \u092A\u0949\u092A\u0905\u092A \u0915\u094B \u0938\u094D\u0935\u0924\u0903 \u0928\u0939\u0940\u0902 \u0916\u094B\u0932\u0924\u093E\u0964 \u0915\u0943\u092A\u092F\u093E \u090A\u092A\u0930-\u0926\u093E\u090F\u0902 \u0915\u094B\u0928\u0947 \u092E\u0947\u0902 \uD83E\uDD8A \u0906\u0907\u0915\u0928 \u0926\u092C\u093E\u0915\u0930 \u092E\u0902\u091C\u093C\u0942\u0930\u0940 \u0926\u0947\u0902\u0964" : "Browsers (like Brave or Chrome) often keep the approval popup in the toolbar. Look at the top right of your browser, click the \uD83E\uDD8A icon, and approve."
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 8464
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mt-1 text-[11px] text-amber-800 font-normal",
                                            children: [
                                                "💡 ",
                                                t("wallet.unlockHint")
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 9231
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 172,
                                    columnNumber: 8056
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                            lineNumber: 172,
                            columnNumber: 7967
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 7864
                    }, this),
                    wallet.isBrave && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded-lg bg-orange-50 border border-orange-200 px-3 py-2 text-[11px] text-orange-900 text-left",
                        children: [
                            "🦁 ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: "Brave Browser:"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 9475
                            }, this),
                            " ",
                            isHindi ? "\u092C\u094D\u0930\u0947\u0935 \u0936\u0940\u0932\u094D\u0921\u094D\u0938 \u092A\u0949\u092A\u0905\u092A \u0930\u094B\u0915 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0915\u0943\u092A\u092F\u093E \u091F\u0942\u0932\u092C\u093E\u0930 \u092E\u0947\u0902 \uD83E\uDD8A \u0906\u0907\u0915\u0928 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0915\u0930\u0947\u0902\u0964" : "Brave Shields may block automatic popups. Please click the \uD83E\uDD8A fox icon directly in your top-right toolbar."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 9358
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2 flex flex-col gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-col sm:flex-row gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: wallet.requestPermissions,
                                        className: "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-3 text-xs font-bold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$maximize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Maximize2$3e$__["Maximize2"], {
                                                className: "h-3.5 w-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 10429
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: isHindi ? "\u092A\u0949\u092A\u0905\u092A \u0935\u093F\u0902\u0921\u094B \u0916\u094B\u0932\u0947\u0902" : "Open Popup Window"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 10466
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 10107
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: wallet.connect,
                                        className: "inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50/80 hover:bg-amber-100 py-2.5 px-3 text-xs font-bold text-amber-900 transition-colors cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                className: "h-3.5 w-3.5 text-amber-700"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 10870
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: isHindi ? "\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930 \u0932\u093F\u092F\u093E / \u091A\u0947\u0915 \u0915\u0930\u0947\u0902" : "I've Approved / Check"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 172,
                                                columnNumber: 10925
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 10616
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 10058
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex justify-between items-center pt-1 px-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: {
                                            "WalletGuideModal[<button>.onClick]": ()=>setShowHelperTips(!showHelperTips)
                                        }["WalletGuideModal[<button>.onClick]"],
                                        className: "inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 transition-colors cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__["HelpCircle"], {
                                                className: "h-3 w-3"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 174,
                                                columnNumber: 192
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: showHelperTips ? isHindi ? "\u092E\u0926\u0926 \u091B\u093F\u092A\u093E\u090F\u0902" : "Hide Help" : isHindi ? "\u092A\u0949\u092A\u0905\u092A \u0928\u0939\u0940\u0902 \u0926\u093F\u0916 \u0930\u0939\u093E?" : "Don't see the popup?"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 174,
                                                columnNumber: 226
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 172,
                                        columnNumber: 11180
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: wallet.cancelConnect,
                                        className: "inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 hover:text-stone-800 transition-colors cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                className: "h-3 w-3"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 174,
                                                columnNumber: 669
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: t("wallet.cancel")
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                                lineNumber: 174,
                                                columnNumber: 694
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 482
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 172,
                                columnNumber: 11119
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 172,
                        columnNumber: 10016
                    }, this),
                    showHelperTips && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-left rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-600 space-y-1.5 animate-in fade-in",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "font-bold text-stone-800",
                                children: isHindi ? "\u092A\u0949\u092A\u0905\u092A \u0922\u0942\u0901\u0922\u0928\u0947 \u0915\u093E \u0924\u0930\u0940\u0915\u093E:" : "How to find the popup:"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 899
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                className: "list-disc list-inside space-y-1 text-[11px] text-stone-600",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                        children: isHindi ? "\u092C\u094D\u0930\u093E\u0909\u091C\u093C\u0930 \u0915\u0947 \u090A\u092A\u0930-\u0926\u093E\u090F\u0902 \u0915\u094B\u0928\u0947 \u092E\u0947\u0902 \uD83E\uDD8A \u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u092F\u093E \uD83E\uDDE9 \u090F\u0915\u094D\u0938\u091F\u0947\u0902\u0936\u0928 \u092E\u0947\u0928\u094D\u092F\u0942 \u0926\u0947\u0916\u0947\u0902\u0964" : "Look at the very top right of your browser for the \uD83E\uDD8A fox icon or \uD83E\uDDE9 puzzle piece."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 1171
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                        children: isHindi ? "\u092F\u0926\u093F \uD83E\uDD8A \u0906\u0907\u0915\u0928 \u092A\u0930 \u0928\u0940\u0932\u093E \u092F\u093E \u0932\u093E\u0932 \u092C\u093F\u0902\u0926\u0941 \u0939\u0948, \u0924\u094B \u0909\u0938 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0915\u0930\u0947\u0902\u0964" : "If the \uD83E\uDD8A icon has a blue notification dot, click it to see the waiting request."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 1673
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                        children: isHindi ? "\u0905\u0928\u0932\u0949\u0915 \u0915\u0930\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 '\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930 \u0932\u093F\u092F\u093E / \u091A\u0947\u0915 \u0915\u0930\u0947\u0902' \u0926\u092C\u093E\u090F\u0902\u0964" : "Once unlocked and approved, click 'I've Approved / Check'."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 2063
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 1096
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 767
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                lineNumber: 172,
                columnNumber: 6823
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-4",
                children: [
                    wallet.errorType === "REJECTED" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 174,
                                    columnNumber: 2680
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 2578
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-amber-950",
                                        children: t("wallet.rejectedTitle")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 2728
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-amber-800 mt-0.5 leading-relaxed",
                                        children: t("wallet.rejectedHint")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 2809
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 2723
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 2485
                    }, this) : wallet.errorType === "ALREADY_PENDING" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3 rounded-xl bg-blue-50 border border-blue-200 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white shrink-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$clock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Clock$3e$__["Clock"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 174,
                                    columnNumber: 3148
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 3047
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-blue-950",
                                        children: t("wallet.pendingTitle")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 3210
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-blue-800 leading-relaxed",
                                        children: isHindi ? "\u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u092E\u0947\u0902 \u092A\u0939\u0932\u0947 \u0938\u0947 \u0905\u0928\u0941\u0930\u094B\u0927 \u092A\u0947\u0902\u0921\u093F\u0902\u0917 \u0939\u0948\u0964 \u0905\u092A\u0928\u0947 \u092C\u094D\u0930\u093E\u0909\u091C\u093C\u0930 \u0915\u0947 \u090A\u092A\u0930\u0940-\u0926\u093E\u090F\u0902 \u0915\u094B\u0928\u0947 \u092E\u0947\u0902 \uD83E\uDD8A \u0906\u0907\u0915\u0928 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0915\u0930\u0915\u0947 \u0909\u0938\u0947 \u092E\u0902\u091C\u093C\u0942\u0930\u0940 \u0926\u0947\u0902\u0964" : "A connection request is already waiting in MetaMask. Click the \uD83E\uDD8A fox icon in your top right browser toolbar to approve it."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 3289
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 3183
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 2956
                    }, this) : wallet.errorType === "LOCKED" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 174,
                                    columnNumber: 4325
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 4223
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-amber-950",
                                        children: isHindi ? "\u092E\u0947\u091F\u093E\u092E\u093E\u0938\u094D\u0915 \u0932\u0949\u0915 \u0939\u0948" : "MetaMask is Locked"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 4373
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-amber-800 mt-0.5 leading-relaxed",
                                        children: isHindi ? "\u0915\u0943\u092A\u092F\u093E \u091F\u0942\u0932\u092C\u093E\u0930 \u092E\u0947\u0902 \uD83E\uDD8A \u0906\u0907\u0915\u0928 \u0916\u094B\u0932\u0915\u0930 \u0905\u092A\u0928\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0921\u093E\u0932\u0947\u0902 \u0914\u0930 \u0905\u0928\u0932\u0949\u0915 \u0915\u0930\u0947\u0902\u0964" : "Please open the \uD83E\uDD8A extension icon in your browser toolbar and enter your password to unlock."
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 4550
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 4368
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 4130
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 p-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 text-white shrink-0",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                    lineNumber: 174,
                                    columnNumber: 5272
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 5171
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        className: "text-sm font-bold text-rose-950",
                                        children: t("wallet.generalErrorTitle")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 5320
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs text-rose-800 mt-0.5 leading-relaxed",
                                        children: wallet.error || (isHindi ? "\u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u092E\u0947\u0902 \u0930\u0941\u0915\u093E\u0935\u091F \u0906\u0908\u0964" : "Unable to complete connection.")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 5404
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 5315
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 5080
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2 flex flex-col sm:flex-row gap-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: wallet.requestPermissions,
                                className: "flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-4 text-xs font-bold text-white shadow-md transition-all active:scale-[0.98] cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$maximize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Maximize2$3e$__["Maximize2"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 6041
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: isHindi ? "\u092A\u0949\u092A\u0905\u092A \u0935\u093F\u0902\u0921\u094B \u0916\u094B\u0932\u0947\u0902" : "Open Popup Window"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 6078
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 5721
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: wallet.connect,
                                className: "inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-4 text-xs font-semibold text-stone-700 transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 6479
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: t("wallet.retry")
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                        lineNumber: 174,
                                        columnNumber: 6516
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 6228
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: wallet.cancelConnect,
                                className: "inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-3 text-xs font-semibold text-stone-600 transition-colors cursor-pointer",
                                children: t("action.close")
                            }, void 0, false, {
                                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                                lineNumber: 174,
                                columnNumber: 6557
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                        lineNumber: 174,
                        columnNumber: 5665
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
                lineNumber: 174,
                columnNumber: 2423
            }, this)
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 172,
            columnNumber: 11
        }, this);
        $[26] = copied;
        $[27] = handleCopy;
        $[28] = handleRecheck;
        $[29] = isHindi;
        $[30] = recheckCount;
        $[31] = showHelperTips;
        $[32] = t;
        $[33] = wallet.address;
        $[34] = wallet.cancelConnect;
        $[35] = wallet.closeModal;
        $[36] = wallet.connect;
        $[37] = wallet.disconnect;
        $[38] = wallet.error;
        $[39] = wallet.errorType;
        $[40] = wallet.hasMetaMask;
        $[41] = wallet.isBrave;
        $[42] = wallet.isConnected;
        $[43] = wallet.isConnecting;
        $[44] = wallet.isCorrectNetwork;
        $[45] = wallet.requestPermissions;
        $[46] = wallet.switchNetwork;
        $[47] = t14;
    } else {
        t14 = $[47];
    }
    let t15;
    if ($[48] !== t13 || $[49] !== t14) {
        t15 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl border border-amber-100/80 transition-all",
            children: [
                t13,
                t14
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 202,
            columnNumber: 11
        }, this);
        $[48] = t13;
        $[49] = t14;
        $[50] = t15;
    } else {
        t15 = $[50];
    }
    let t16;
    if ($[51] !== t15 || $[52] !== t4) {
        t16 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": "wallet-modal-title",
            className: "fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200",
            onClick: t4,
            children: t15
        }, void 0, false, {
            fileName: "[project]/apps/web/components/wallet/WalletGuideModal.tsx",
            lineNumber: 211,
            columnNumber: 11
        }, this);
        $[51] = t15;
        $[52] = t4;
        $[53] = t16;
    } else {
        t16 = $[53];
    }
    return t16;
}
_s(WalletGuideModal, "Lp9sRdV1ooF1/CnoO//Wv2pVnQ8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useWallet$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWallet"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$context$2f$LanguageContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLanguage"]
    ];
});
_c = WalletGuideModal;
function _WalletGuideModalHandleRecheckSetRecheckCount(c) {
    return c + 1;
}
var _c;
__turbopack_context__.k.register(_c, "WalletGuideModal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_0xlr9a5._.js.map