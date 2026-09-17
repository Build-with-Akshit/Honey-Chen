"use client";

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { speakSpeechText } from "@/lib/speech";

interface BeekeeperAudioContextType {
  audioText: string | null;
  setAudioText: (text: string | null) => void;
  isSpeaking: boolean;
  toggleSpeech: (customText?: string) => Promise<void>;
  stopSpeech: () => void;
}

const BeekeeperAudioContext = createContext<BeekeeperAudioContextType>({
  audioText: null,
  setAudioText: () => {},
  isSpeaking: false,
  toggleSpeech: async () => {},
  stopSpeech: () => {},
});

/**
 * Generates route-contextual smart audio advisory for beekeepers.
 */
function getRouteDefaultSpeech(
  pathname: string,
  language: "hi" | "en",
  userName?: string
): string {
  const isHi = language === "hi";

  if (pathname.includes("/hives")) {
    return isHi
      ? "छत्ता निगरानी केंद्र। आपके सभी बक्सों का लाइव तापमान, आर्द्रता और वजन यहाँ उपलब्ध है। हरा रंग स्वस्थ और पीला रंग शहद पकने का संकेत है।"
      : "Hive Monitoring Center. Track real-time temperature, humidity, and weight across all your hive boxes. Green indicates healthy colonies, while amber highlights harvest readiness.";
  }

  if (pathname.includes("/iot")) {
    return isHi
      ? "लाइव सेंसर डेटा एवं टेलीमेट्री। ईएसपी-32 सेंसर से आपके छत्ते का रियल-टाइम तापमान, आर्द्रता, वजन और मधुमक्खी गतिविधि यहाँ सीधे अपडेट हो रही है।"
      : "Live Sensor Data and Telemetry. Real-time ESP-32 temperature, humidity, precision hive scale weight, and foraging activity streams are actively updating here.";
  }

  if (pathname.includes("/harvest")) {
    return isHi
      ? "शहद निकासी पंजीकरण। यहाँ अपने निकाले गए शहद का वजन और स्रोत बक्सा दर्ज करें, जिससे ब्लॉकचेन पर डिजिटल प्रमाण पत्र तैयार होगा।"
      : "Honey Harvest Registration. Enter harvested quantity and source hive boxes to record genuine batch origin on the blockchain.";
  }

  if (pathname.includes("/processing-van")) {
    return isHi
      ? "केवीआईसी मोबाइल हनी प्रोसेसिंग वैन। गाँव-खेत पर ही शुद्धिकरण, 20 प्रतिशत से कम नमी नियंत्रण और नि:शुल्क टेस्टिंग के लिए तारीख व स्लॉट बुक करें।"
      : "KVIC Mobile Processing Van. Book an on-site slot for 300 kg per day processing, moisture control below 20%, and instant purity lab certificates.";
  }

  if (pathname.includes("/flora-calendar")) {
    return isHi
      ? "भारतीय फूल एवं प्रवास कैलेंडर। सरसों, सफेदा, लीची और जामुन के खिलने का समय देखें और साल भर भरपूर शहद के लिए बक्से प्रवास की योजना बनाएं।"
      : "Indian Floral and Migration Calendar. Track blooming seasons for mustard, eucalyptus, litchi, and jamun to plan profitable seasonal box migration.";
  }

  if (pathname.includes("/disease-guide")) {
    return isHi
      ? "मधुमक्खी डॉक्टर। वारोआ माइट, मोम का कीड़ा और सड़न रोग के लक्षण पहचानें और केवीआईसी अनुमोदित जैविक देसी उपचार अपनाएं।"
      : "Bee Doctor health guide. Identify symptoms of Varroa mites, wax moths, and brood diseases, and apply KVIC-approved organic remedies.";
  }

  if (pathname.includes("/ai")) {
    return isHi
      ? "बी बॉट एआई सलाहकार। अपने छत्ते की बायो-ध्वनि जांच, रानी मक्खी की स्थिति और स्वास्थ्य के सवाल यहाँ बोलकर या लिखकर पूछें।"
      : "Bee Bot AI Advisor. Ask questions about colony bioacoustics, queen bee presence, and pest management through voice or chat.";
  }

  if (pathname.includes("/batches")) {
    return isHi
      ? "शहद बैच और डिजिटल रसीदें। आपके द्वारा निकाले गए शहद के सभी क्यूआर कोड और ब्लॉकचेन सत्यापन रिकॉर्ड यहाँ सुरक्षित हैं।"
      : "Honey Batch Records. View all your verified harvest batches, QR labels, and immutable blockchain authenticity records.";
  }

  if (pathname.includes("/profile")) {
    return isHi
      ? "खाता और भाषा सेटिंग्स। यहाँ से आप अपनी पसंदीदा भाषा हिंदी या अंग्रेजी सेट कर सकते हैं और ऑडियो आवाज़ की गति समायोजित कर सकते हैं।"
      : "Account and Language Settings. Choose your preferred language between Hindi and English, and adjust voice speed.";
  }

  // Home dashboard fallback
  return isHi
    ? `नमस्ते ${userName ? userName + " जी" : "मधुमक्खी पालक"}। यह आपका हनी-चेन डैशबोर्ड है। आपके सभी बक्से और शहद की स्थिति सुरक्षित है।`
    : `Welcome to HoneyChain, ${userName || "Beekeeper"}. All your apiary hives and harvest records are secure.`;
}

export function BeekeeperAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { language } = useLanguage();
  const { user } = useAuth();
  const [audioText, setAudioText] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const cancelRef = useRef<(() => void) | null>(null);

  const stopSpeech = useCallback(() => {
    if (cancelRef.current) {
      cancelRef.current();
      cancelRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  // Stop speech automatically when user navigates to a new page
  useEffect(() => {
    stopSpeech();
  }, [pathname, stopSpeech]);

  const toggleSpeech = useCallback(
    async (customText?: string) => {
      if (typeof window === "undefined") return;

      // If already speaking, cancel immediately
      if (isSpeaking) {
        stopSpeech();
        return;
      }

      // Determine text to speak
      const textToSpeak =
        customText ||
        audioText ||
        getRouteDefaultSpeech(
          pathname,
          language as "hi" | "en",
          user?.name
        );

      let savedRate = 0.95;
      try {
        const storedRate = localStorage.getItem("honeychain_voice_rate");
        if (storedRate) savedRate = parseFloat(storedRate);
      } catch {}

      const cancelFn = await speakSpeechText({
        text: textToSpeak,
        language: language as "hi" | "en",
        rate: savedRate,
        onStart: () => setIsSpeaking(true),
        onEnd: () => {
          setIsSpeaking(false);
          cancelRef.current = null;
        },
        onError: () => {
          setIsSpeaking(false);
          cancelRef.current = null;
        },
      });

      cancelRef.current = cancelFn;
    },
    [isSpeaking, audioText, pathname, language, user?.name, stopSpeech]
  );

  return (
    <BeekeeperAudioContext.Provider
      value={{
        audioText,
        setAudioText,
        isSpeaking,
        toggleSpeech,
        stopSpeech,
      }}
    >
      {children}
    </BeekeeperAudioContext.Provider>
  );
}

export function useBeekeeperAudio() {
  return useContext(BeekeeperAudioContext);
}

/**
 * Hook for pages to automatically supply their dynamic live speech summary.
 */
export function useSetPageAudio(text: string | null | undefined) {
  const { setAudioText } = useBeekeeperAudio();

  useEffect(() => {
    if (text) {
      setAudioText(text);
    }
    return () => {
      setAudioText(null);
    };
  }, [text, setAudioText]);
}
