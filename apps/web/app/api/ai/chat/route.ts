import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { encryptChatMessage } from "@/lib/crypto-chat";

type Telemetry = {
  temperature?: number;
  humidity?: number;
  weight?: number;
  beeActivity?: number;
  healthScore?: number;
  location?: string;
  flowerSource?: string;
  voc_ppm?: number;
  acoustic_hz?: number;
  ir_entrance_in?: number;
  ir_entrance_out?: number;
  pir_motion?: number;
  battery_v?: number;
  solar_w?: number;
};

type ChatMessage = { role: "user" | "assistant"; content?: string; text?: string };

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function isHindi(text: string, preferredLanguage?: string) {
  if (preferredLanguage === "en") return false;
  if (preferredLanguage === "hi") return true;
  return /[\u0900-\u097F]|\b(kya|kaise|kab|karein|ilaj|chhatta|madhumakkhi|tapman|nami|batao)\b/i.test(text);
}

function personalizedReply(input: {
  query: string;
  userName: string;
  userRole: string;
  hiveCode: string;
  preferredLanguage?: "en" | "hi";
  telemetry: Required<Pick<Telemetry, "temperature" | "humidity" | "weight" | "beeActivity" | "healthScore" | "voc_ppm" | "acoustic_hz" | "ir_entrance_in" | "ir_entrance_out" | "pir_motion" | "battery_v">>;
}) {
  const { query, userName, userRole, hiveCode, preferredLanguage, telemetry: t } = input;
  const hi = preferredLanguage === "hi" || (preferredLanguage !== "en" && /[\u0900-\u097F]/.test(query));
  const q = query.toLowerCase();
  const surplus = Math.max(0, t.weight - 18.2).toFixed(1);
  const risk = t.healthScore >= 85 ? "LOW" : t.healthScore >= 70 ? "MEDIUM" : "HIGH";
  const urgent = t.voc_ppm > 180 || (t.acoustic_hz >= 400 && t.acoustic_hz <= 600) || Boolean(t.pir_motion);

  if (/button|mic|microphone|source|context|future plan|plus|\+/i.test(q)) {
    return hi
      ? `नमस्ते **${userName}** जी — ${hiveCode} के लिए AI controls:**\n\n• **🎙️ Mic:** Hindi/English speech ko text mein badalta hai. Browser address bar mein microphone **Allow** hona जरूरी है.\n• **➕ Sources & context:** live hive telemetry attach karta hai aur **Future Plan** kholta hai—Phase 2 mein lab PDFs, inspection notes aur FSSAI reports searchable context banenge.\n• **⬆️ Send:** aapke selected hive, role (${userRole}) aur latest telemetry ke saath personalized advisory bhejta hai.\n• **🔊 Suniye / 📋 Copy:** response ko sunna ya copy karna.\n\nAbhi ${hiveCode} health score **${t.healthScore}/100** hai; aap seedha pooch sakte hain: “aaj inspection mein kya check karun?”`
      : `Hello **${userName}** — Bee Bot controls for ${hiveCode}:\n\n• **🎙️ Mic:** converts speech to text; allow microphone permission in the browser address bar.\n• **➕ Sources & context:** attaches the live hive snapshot and opens the **Future Plan**. Phase 2 will add searchable lab PDFs, inspection notes, and FSSAI reports.\n• **⬆️ Send:** asks a personalized question using your ${userRole} role and selected-hive telemetry.\n• **🔊 Listen / 📋 Copy:** speak or copy an answer.\n\nCurrent ${hiveCode} health score is **${t.healthScore}/100**. Ask: “What should I inspect today?”`;
  }

  if (/varroa|warora|mite|might|varroosis|deformed wing|keeda|parasite/i.test(q)) {
    return hi
      ? `नमस्ते **${userName}** जी — **Varroa Mite (वरोआ माइट) प्रबंधन मार्गदर्शिका (${hiveCode}):**\n\n• **निरीक्षण:** ड्रोन ब्रूड और वयस्क मधुमक्खियों पर छोटे लाल-भूरे रंग के माइट्स या पंखों की विकृति (Deformed Wing Virus) की जांच करें।\n• **उपचार विकल्प:**\n  1. **Oxalic Acid:** ड्रिबल या वेपोराइजेशन विधि (ब्रूड-रहित समय में अत्यधिक प्रभावी)।\n  2. **Formic Acid Strips:** सक्रिय सीजन में प्रभावी क्योंकि यह बंद ब्रूड (capped brood) में भी असर करता है।\n  3. **Thymol (Apiguard):** आवश्यक तेल आधारित सुरक्षित उपचार।\n• **मॉनिटरिंग:** स्टिकी बॉटम बोर्ड (Sticky Board) लगाकर 48 घंटे में माइट फॉल काउंट करें।\n• **वर्तमान टेलीमेट्री:** तापमान **${t.temperature.toFixed(1)}°C** और आर्द्रता **${t.humidity.toFixed(1)}%** है — उपचार के दौरान छत्ते का वेंटिलेशन खुला रखें।`
      : `Hello **${userName}** — **Varroa Mite Management Advisory (${hiveCode}):**\n\n• **Diagnosis:** Inspect nurse bees and drone brood for reddish-brown mites, spotty brood patterns, or Deformed Wing Virus (DWV).\n• **Recommended Treatments:**\n  1. **Oxalic Acid:** Vaporization or dribble method (highly effective in low/no brood periods).\n  2. **Formic Acid:** Penetrates capped brood during active season (ensure ambient temp is 15°C–30°C).\n  3. **Thymol (Apiguard/Api Life Var):** Essential oil-based treatment for late summer/autumn.\n• **Monitoring:** Use a screened bottom board with sticky paper or an alcohol wash test (>2–3 mites per 100 bees requires prompt treatment).\n• **Live Hive Context:** Current brood temp is **${t.temperature.toFixed(1)}°C** and humidity is **${t.humidity.toFixed(1)}%**; ensure proper hive ventilation during any organic acid treatments.`;
  }

  const signals = [
    `Temperature **${t.temperature.toFixed(1)}°C**`,
    `humidity **${t.humidity.toFixed(1)}%**`,
    `weight **${t.weight.toFixed(1)} kg** (+${surplus} kg surplus)`,
    `activity **${Math.round(t.beeActivity * 100)}%**`,
  ].join(", ");
  const actions: string[] = [];
  if (t.temperature < 33 || t.temperature > 36.5) actions.push(hi ? "brood temperature aur ventilation ko physical inspection se confirm karein" : "physically confirm brood temperature and ventilation");
  if (t.humidity > 74) actions.push(hi ? "moisture, roof leakage aur bottom-board debris check karein" : "check moisture, roof leakage, and bottom-board debris");
  if (t.voc_ppm > 90) actions.push(hi ? "VOC rise ke liye dead bees, fermentation aur brood odour inspect karein" : "inspect for dead bees, fermentation, and abnormal brood odour behind the VOC rise");
  if (t.acoustic_hz >= 400 && t.acoustic_hz <= 600) actions.push(hi ? "queen status aur emergency queen cells inspect karein" : "inspect queen status and emergency queen cells");
  if (t.pir_motion) actions.push(hi ? "hive entrance ke paas predator/intruder evidence check karein" : "check the entrance for predator or intruder evidence");
  if (!actions.length) actions.push(hi ? "standard inspection schedule follow karein aur next reading trend compare karein" : "keep the standard inspection schedule and compare the next reading trend");

  const caution = urgent
    ? (hi ? "⚠️ Yeh AI-assisted risk indicator hai; treatment se pehle physical hive inspection zaroor karein." : "⚠️ This is an AI-assisted risk indicator; confirm it with a physical hive inspection before treatment.")
    : (hi ? "AI advisory ko field observation ke saath validate karein." : "Validate this AI advisory with field observation.");

  return hi
    ? `नमस्ते **${userName}** जी!\n\nAap ${userRole} hain aur main aapke **${hiveCode}** ki latest context ke saath aapka sawal dekh raha hoon: *“${query.trim()}”*\n\n**Live personalized snapshot:** ${signals}; health score **${t.healthScore}/100** (${risk}).\n\n**Aaj ka action plan:**\n${actions.map((action, index) => `${index + 1}. ${action}.`).join("\n")}\n\n${caution}`
    : `Hello **${userName}**!\n\nAs the ${userRole} for **${hiveCode}**, I am using your latest hive context for: *“${query.trim()}”*\n\n**Personalized live snapshot:** ${signals}; health score **${t.healthScore}/100** (${risk}).\n\n**Recommended next actions:**\n${actions.map((action, index) => `${index + 1}. ${action}.`).join("\n")}\n\n${caution}`;
}

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse || !user) return errorResponse || NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const query = typeof body.query === "string" ? body.query.trim() : "";
    let hiveCode = typeof body.hiveCode === "string" && body.hiveCode.trim() ? body.hiveCode.trim() : "";
    if (!hiveCode) {
      const liveHive = await prisma.hive.findFirst({
        where: { beekeeperId: user.id },
        select: { hiveCode: true },
      }) || await prisma.hive.findFirst({ select: { hiveCode: true } });
      hiveCode = liveHive?.hiveCode || "HONEY-APIARY";
    }
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : undefined;
    const telemetry = (body.telemetry || {}) as Telemetry;
    const history = Array.isArray(body.history) ? body.history as ChatMessage[] : [];
    const preferredLanguage = (body.preferredLanguage === "hi" ? "hi" : "en") as "en" | "hi";
    const isVoiceInput = Boolean(body.isVoiceInput);

    if (!query) return NextResponse.json({ error: "Query is required" }, { status: 400 });
    if (query.length > 3_000) return NextResponse.json({ error: "Query is too long" }, { status: 413 });

    const snapshot = {
      temperature: asNumber(telemetry.temperature, 34.4), humidity: asNumber(telemetry.humidity, 64.2),
      weight: asNumber(telemetry.weight, 38.65), beeActivity: asNumber(telemetry.beeActivity, 0.86),
      healthScore: asNumber(telemetry.healthScore, 95), voc_ppm: asNumber(telemetry.voc_ppm, 52),
      acoustic_hz: asNumber(telemetry.acoustic_hz, 228), ir_entrance_in: asNumber(telemetry.ir_entrance_in, 58),
      ir_entrance_out: asNumber(telemetry.ir_entrance_out, 54), pir_motion: asNumber(telemetry.pir_motion, 0),
      battery_v: asNumber(telemetry.battery_v, 4.08),
    };

    const userWantsHindi = preferredLanguage === "hi";

    let reply = "";
    let provider = "HoneyChain Personalized Agro-Engine";
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const systemText = `You are HoneyChain AI Senior Agronomist & Biosecurity Officer.
Personalize warm, conversational, expert advice directly addressing ${user.name}, who is a ${user.role} managing hive node (${hiveCode}).
Live Multi-Sensor Telemetry Context:
- Temperature: ${snapshot.temperature}°C (Optimal: 33.8°C - 35.2°C)
- Humidity: ${snapshot.humidity}% (Optimal: 55% - 68%)
- Hive Weight: ${snapshot.weight} kg (Net Surplus: ${(Math.max(0, snapshot.weight - 18.2)).toFixed(1)} kg)
- UrBAN Bioacoustics: ${snapshot.acoustic_hz} Hz (200-250 Hz normal queenright; 400-600 Hz queenless distress)
- VOC Air Quality (MQ-135): ${snapshot.voc_ppm} ppm (Optimal: 30-80 ppm; >160 ppm foulbrood decay)
- IR Entrance Traffic: In=${snapshot.ir_entrance_in}/min, Out=${snapshot.ir_entrance_out}/min

${userWantsHindi
            ? `CRITICAL LANGUAGE REQUIREMENT (HINDI MODE):
The user has selected HINDI mode${isVoiceInput ? " via Voice Microphone (Speech-to-Text)" : ""}.
- Respond in polite, natural, conversational HINDI (हिंदी - Devanagari script).
- Greet respectfully as "नमस्ते ${user.name} जी! 🙏".
- Reference live telemetry values naturally and provide structured beekeeping advice.`
            : `CRITICAL LANGUAGE REQUIREMENT (ENGLISH / HINGLISH MODE):
The user has selected ENGLISH mode.
- You MUST answer in natural conversational ENGLISH or friendly HINGLISH (using ONLY the Latin/Roman alphabet).
- NEVER respond in pure Devanagari Hindi when English mode is active! DO NOT output Devanagari script.
- If the user asks casually (e.g. "what you can do bruh?", "hello", "hi"), reply in a warm, casual, engaging English/Hinglish tone matching their vibe.
- Greet warmly as "Hello ${user.name}!" or "Hey ${user.name}!".
- Reference live telemetry values naturally and provide structured beekeeping advice.`
          }`;

        const contents = history.slice(-4).flatMap((message) => {
          const text = message.text || message.content;
          return text ? [{ role: message.role === "assistant" ? "model" : "user", parts: [{ text }] }] : [];
        });
        contents.push({
          role: "user",
          parts: [
            {
              text: `${query}\n\n[Instruction: Reply strictly in ${userWantsHindi ? "Hindi (हिंदी Devanagari script)" : "English / Hinglish (Latin alphabet only, NO Devanagari)"}.]`
            }
          ]
        });

        const reqBody = {
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig: { maxOutputTokens: 950, temperature: 0.4 },
        };

        let response: Response | null = null;
        try {
          response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${geminiKey}`, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reqBody), signal: AbortSignal.timeout(12000),
          });
          if (!response.ok) {
            const errBody = await response.text().catch(() => "");
            console.warn(`[AI Chat] gemini-3.6-flash returned ${response.status}: ${errBody.slice(0, 150)}`);
          }
        } catch (fetchErr) {
          console.warn("[AI Chat] gemini-3.6-flash fetch failed, attempting fallback:", fetchErr);
        }

        if (!response || !response.ok) {
          try {
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`, {
              method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reqBody), signal: AbortSignal.timeout(12000),
            });
          } catch (fallbackErr) {
            console.warn("[AI Chat] Fallback model fetch failed:", fallbackErr);
          }
        }

        const data = response && response.ok ? await response.json() : null;
        reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (reply) provider = "Google Gemini 3.6 Flash (Personalized Live AI)";
      } catch (error) { console.warn("[AI Chat] Gemini unavailable; using local personalized engine", error); }
    }
    if (!reply) reply = personalizedReply({ query, userName: user.name, userRole: user.role, hiveCode, preferredLanguage, telemetry: snapshot });

    let activeSessionId = sessionId;
    let sessionTitle = "Apiculture Advisory";
    try {
      const existing = activeSessionId ? await prisma.aiChatSession.findFirst({ where: { id: activeSessionId, userId: user.id } }) : null;
      if (existing) {
        sessionTitle = existing.title;
        await prisma.aiChatSession.update({ where: { id: existing.id }, data: { updatedAt: new Date() } });
      } else {
        const title = query.replace(/^[^\w\u0900-\u097F]+/, "").slice(0, 36) || "Apiculture Advisory";
        const session = await prisma.aiChatSession.create({ data: { userId: user.id, title, hiveCode } });
        activeSessionId = session.id; sessionTitle = session.title;
      }
      const encryptedQuestion = encryptChatMessage(query, user.id);
      const encryptedReply = encryptChatMessage(reply, user.id);
      await prisma.aiEncryptedChat.createMany({
        data: [
          { sessionId: activeSessionId, userId: user.id, hiveCode, role: "user", encryptedText: encryptedQuestion.encryptedText, iv: encryptedQuestion.iv, tag: encryptedQuestion.tag },
          { sessionId: activeSessionId, userId: user.id, hiveCode, role: "assistant", encryptedText: encryptedReply.encryptedText, iv: encryptedReply.iv, tag: encryptedReply.tag, provider },
        ]
      });
    } catch (error) { console.error("[AI Chat] Could not persist encrypted conversation", error); }

    return NextResponse.json({ reply, provider, sessionId: activeSessionId, sessionTitle, hiveCode, telemetry: snapshot, encrypted: true });
  } catch (error) {
    console.error("[AI Chat] request failed", error);
    return NextResponse.json({ error: "Failed to generate personalized advisory" }, { status: 500 });
  }
}
